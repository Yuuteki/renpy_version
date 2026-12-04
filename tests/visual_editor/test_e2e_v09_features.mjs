import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");

function findChrome() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        this.listeners.get(msg.method).forEach((fn) => fn(msg.params));
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJson(expr) {
    const res = await this.send("Runtime.evaluate", {
      expression: `(async () => { ${expr} })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || "JS exception");
    }
    return res.result?.value;
  }
  close() {
    this.ws?.close();
  }
}

async function waitForUrl(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const res = await fetch(url);
      if (res.ok) return res;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

const chromeExe = findChrome();
if (!chromeExe) {
  console.log("SKIPPED_V09_E2E (Chrome/Edge not installed)");
  process.exit(0);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve-v09-e2e-"));
const projDir = path.join(tmpDir, "showcase");
fs.cpSync(path.join(ROOT, "examples", "visual_editor_showcase"), projDir, { recursive: true });
const chromeProfile = path.join(tmpDir, "chrome-profile");

const bridgeScript = `
import json, sys, time, types
sys.path.insert(0, r"${path.join(ROOT, "launcher", "game")}")
import visual_editor_bridge as veb
p = types.SimpleNamespace(path=r"${projDir}", gamedir=r"${path.join(projDir, "game")}", name="showcase")
b = veb.VisualEditorBridge(p, renpy_base=r"${ROOT}")
print(json.dumps({"url": b.url, "token": b.token}), flush=True)
while True:
    time.sleep(1)
`;

const bridgeProc = spawn("python", ["-u", "-c", bridgeScript], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
let bridgeInfo;
try {
  bridgeInfo = await new Promise((resolve, reject) => {
    let buf = "";
    bridgeProc.stdout.on("data", (chunk) => {
      buf += chunk.toString("utf8");
      const nl = buf.indexOf("\n");
      if (nl >= 0) {
        try { resolve(JSON.parse(buf.slice(0, nl))); } catch (e) { reject(e); }
      }
    });
    bridgeProc.stderr.on("data", (d) => process.stderr.write(d));
    bridgeProc.on("exit", (code) => reject(new Error(`Bridge exited early with code ${code}`)));
  });

  const cdpPort = 19430 + Math.floor(Math.random() * 200);
  const chromeProc = spawn(chromeExe, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=1440,920",
    `--user-data-dir=${chromeProfile}`,
    `--remote-debugging-port=${cdpPort}`,
    "about:blank",
  ], { stdio: "ignore" });

  try {
    await waitForUrl(`http://127.0.0.1:${cdpPort}/json/version`);
    const targets = await (await fetch(`http://127.0.0.1:${cdpPort}/json/list`)).json();
    const pageTarget = targets.find((t) => t.type === "page");
    const cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();

    const pageErrors = [];
    await cdp.send("Runtime.enable");
    await cdp.send("Page.enable");
    cdp.on("Runtime.exceptionThrown", (evt) => {
      pageErrors.push(evt.exceptionDetails?.exception?.description || evt.exceptionDetails?.text || "exception");
    });

    const url = `${bridgeInfo.url}editor/index.html?project=${encodeURIComponent(projDir)}&bridge=${encodeURIComponent(bridgeInfo.url)}&token=${encodeURIComponent(bridgeInfo.token)}&lang=zh-CN`;
    await cdp.send("Page.navigate", { url });
    await new Promise((r) => setTimeout(r, 1500));

    // Wait for editor + showcase project to load
    const loaded = await cdp.evalJson(`
      for (let i = 0; i < 40; i++) {
        const api = window.__renpyStudio;
        if (api && window.__renpyStageController && api.getState()?.graphs?.length >= 2) {
          return {
            graphLabels: api.getState().graphs.map((g) => g.label),
            activeGraph: api.getActiveGraph()?.label,
            selectedNodeId: api.getActiveGraph()?.selectedNodeId,
            splashBtnText: document.getElementById("newSplashscreenButton")?.textContent?.trim(),
          };
        }
        await new Promise((r) => setTimeout(r, 120));
      }
      return null;
    `);
    assert.ok(loaded, "Editor failed to load showcase project");
    assert.deepEqual(loaded.graphLabels, ["splashscreen", "start"]);
    assert.equal(loaded.activeGraph, "start");
    assert.equal(loaded.splashBtnText, "+ 开场画面");

    // 1. Speech Bubble renders on the 16:9 stage when n_bubble is selected
    const bubbleCheck = await cdp.evalJson(`
      const api = window.__renpyStudio;
      api.selectNode("n_bubble");
      await new Promise((r) => setTimeout(r, 250));
      const bubbleEl = document.querySelector(".ve-renpy-bubble-window");
      const hasTailBottomLeft = Boolean(bubbleEl?.classList.contains("ve-bubble-tail-bottom_left"));
      const resizeHandle = document.querySelector(".ve-renpy-bubble-resize");
      return {
        hasBubble: Boolean(bubbleEl),
        hasTailBottomLeft,
        hasResize: Boolean(resizeHandle),
        bubbleChecked: document.getElementById("dialogueBubbleEnabledInput")?.checked,
        bubbleX: document.getElementById("dialogueBubbleXInput")?.value,
      };
    `);
    assert.equal(bubbleCheck.hasBubble, true, "Expected .ve-renpy-bubble-window on stage");
    assert.equal(bubbleCheck.hasTailBottomLeft, true, "Expected ve-bubble-tail-bottom_left class");
    assert.equal(bubbleCheck.hasResize, true, "Expected interactive bubble resize handle");
    assert.equal(bubbleCheck.bubbleChecked, true);
    assert.equal(bubbleCheck.bubbleX, "720");

    // 2. Dual Multiple dialogue renders side-by-side on the 16:9 stage
    const multiCheck = await cdp.evalJson(`
      const api = window.__renpyStudio;
      api.selectNode("n_multiple");
      await new Promise((r) => setTimeout(r, 250));
      const wrap = document.querySelector(".ve-renpy-multiple-wrap");
      const panes = document.querySelectorAll(".ve-renpy-multiple-card");
      return {
        hasWrap: Boolean(wrap),
        paneCount: panes.length,
        multipleChecked: document.getElementById("dialogueMultipleEnabledInput")?.checked,
        partnerSpeaker: document.getElementById("dialogueMultipleSpeakerInput")?.value,
      };
    `);
    assert.equal(multiCheck.hasWrap, true, "Expected .ve-renpy-multiple-wrap on stage");
    assert.equal(multiCheck.paneCount, 2, "Expected 2 side-by-side dialogue panes");
    assert.equal(multiCheck.multipleChecked, true);
    assert.equal(multiCheck.partnerSpeaker, "l");

    // 3. NVL stack renders full-screen NVL overlay on the 16:9 stage
    const nvlCheck = await cdp.evalJson(`
      const api = window.__renpyStudio;
      api.selectNode("n_nvl_2");
      await new Promise((r) => setTimeout(r, 250));
      const nvlWin = document.querySelector(".ve-renpy-nvl-window");
      const entries = document.querySelectorAll(".ve-renpy-nvl-entry");
      return {
        hasNvl: Boolean(nvlWin),
        entryCount: entries.length,
        nvlClearVal: document.getElementById("dialogueNvlClearInput")?.value,
      };
    `);
    assert.equal(nvlCheck.hasNvl, true, "Expected .ve-renpy-nvl-window on stage");
    assert.equal(nvlCheck.entryCount, 2, "Expected 2 stacked NVL entries");
    assert.equal(nvlCheck.nvlClearVal, "after");

    // 4. AudioFilter preset syncs cleanly in inspector & generates valid Ren'Py code
    const audioAndCodeCheck = await cdp.evalJson(`
      const api = window.__renpyStudio;
      api.selectNode("n_audio_reverb");
      await new Promise((r) => setTimeout(r, 200));
      const filterVal = document.getElementById("audioNodeFilterInput")?.value;
      const replaceChecked = document.getElementById("audioNodeFilterReplaceInput")?.checked;
      const payload = api.getExportPayload();
      const exportCode = payload.code || "";
      const defCode = api.buildDefinitionsExportCode();
      return { filterVal, replaceChecked, exportCode, defCode };
    `);
    assert.equal(audioAndCodeCheck.filterVal, "reverb");
    assert.equal(audioAndCodeCheck.replaceChecked, true);
    assert.ok(audioAndCodeCheck.exportCode.includes('set_audio_filter("music", renpy.audio.filter.Reverb(0.65), replace=True)'));
    assert.ok(audioAndCodeCheck.exportCode.includes('$ bubble.tag_properties["eileen"] = { "area": (720, 140, 520, 180), "properties": "bottom_left" }'));
    assert.ok(audioAndCodeCheck.exportCode.includes("(multiple=2)"));
    assert.ok(audioAndCodeCheck.exportCode.includes("nvl clear"));
    assert.ok(audioAndCodeCheck.defCode.includes('Character(\n    _("Eileen")'));
    assert.ok(audioAndCodeCheck.defCode.includes("kind=bubble"));
    assert.ok(audioAndCodeCheck.defCode.includes("retain=True"));
    assert.ok(audioAndCodeCheck.defCode.includes("default persistent.saw_showcase_ending = False"));

    // 5. Clicking + Splashscreen switches cleanly to existing splashscreen graph
    const splashClick = await cdp.evalJson(`
      document.getElementById("newSplashscreenButton").click();
      await new Promise((r) => setTimeout(r, 150));
      return window.__renpyStudio.getActiveGraph()?.label;
    `);
    assert.equal(splashClick, "splashscreen");

    // 6. Default Light Mode + animated theme toggle to Dark and back
    const themeToggle = await cdp.evalJson(`
      const initial = document.documentElement.dataset.theme;
      document.getElementById("studioThemeToggleButton").click();
      await new Promise((r) => setTimeout(r, 520));
      const afterDark = document.documentElement.dataset.theme;
      const savedDark = window.localStorage.getItem("renpy-visual-editor:theme");
      document.getElementById("studioThemeToggleButton").click();
      await new Promise((r) => setTimeout(r, 520));
      const backLight = document.documentElement.dataset.theme;
      return { initial, afterDark, savedDark, backLight };
    `);
    assert.equal(themeToggle.initial, "light");
    assert.equal(themeToggle.afterDark, "dark");
    assert.equal(themeToggle.savedDark, "dark");
    assert.equal(themeToggle.backLight, "light");

    // 7. Right-click context menu deletion works for Live2D, Achievements, Variables & Definitions
    const rightClickDelete = await cdp.evalJson(`
      const api = window.__renpyStudio;
      const results = {};
      // Create 1 Live2D, 1 Achievement, 1 Definition (showcase already has 2 Variables)
      api.setSidebarState(true);

      const testPanel = async (sectionId, newBtnId, listId, stateKey) => {
        api.setSidebarSection(sectionId);
        await new Promise((r) => setTimeout(r, 80));
        if (newBtnId) {
          document.getElementById(newBtnId).click();
          await new Promise((r) => setTimeout(r, 80));
          // Return to list view if creating opened detail view
          const backBtn = document.querySelector("#" + sectionId + " .character-back-button");
          if (backBtn && backBtn.offsetParent) {
            backBtn.click();
            await new Promise((r) => setTimeout(r, 80));
          }
        }
        const before = api.getState()[stateKey].length;
        const card = document.querySelector("#" + listId + " .character-card");
        card.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 160, clientY: 220 }));
        await new Promise((r) => setTimeout(r, 60));
        const menuOpen = document.getElementById("resourceContextMenu").classList.contains("is-open");
        const menuLabel = document.getElementById("contextDeleteResourceLabel").textContent.trim();
        document.getElementById("contextDeleteResourceButton").click();
        await new Promise((r) => setTimeout(r, 80));
        const after = api.getState()[stateKey].length;
        return { before, after, menuOpen, menuLabel };
      };

      results.live2d = await testPanel("live2dSection", "newLive2DDefinitionButton", "live2dDefinitionList", "live2d");
      results.variable = await testPanel("variablesSection", null, "variableList", "variables");
      results.achievement = await testPanel("achievementsSection", "newAchievementButton", "achievementList", "achievements");
      results.definition = await testPanel("definitionsSection", "newDefinitionButton", "definitionList", "definitions");
      return results;
    `);
    for (const [key, res] of Object.entries(rightClickDelete)) {
      assert.equal(res.menuOpen, true, `Expected context menu open for ${key}`);
      assert.equal(res.after, res.before - 1, `Expected ${key} count to decrement (${res.before} -> ${res.after})`);
    }
    assert.equal(rightClickDelete.live2d.menuLabel, "删除 Live2D");
    assert.equal(rightClickDelete.variable.menuLabel, "删除变量");
    assert.equal(rightClickDelete.achievement.menuLabel, "删除成就");
    assert.equal(rightClickDelete.definition.menuLabel, "删除定义");

    // 8. Japanese (ja) locale switch updates topbar, HUD, theme tooltip & context menu cleanly
    const jaCheck = await cdp.evalJson(`
      const sel = document.getElementById("studioLocaleSelect");
      sel.value = "ja";
      sel.dispatchEvent(new Event("change", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 200));

      const api = window.__renpyStudio;
      api.setSidebarSection("variablesSection");
      await new Promise((r) => setTimeout(r, 80));
      const varCard = document.querySelector("#variableList .character-card");
      let varMenuLabel = "";
      if (varCard) {
        varCard.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true, clientX: 160, clientY: 220 }));
        await new Promise((r) => setTimeout(r, 60));
        varMenuLabel = document.getElementById("contextDeleteResourceLabel")?.textContent?.trim() || "";
        document.body.click();
      }
      return {
        locale: window.visualEditorI18n?.getLocale?.(),
        docLang: document.documentElement.lang,
        splashBtnText: document.getElementById("newSplashscreenButton")?.textContent?.trim(),
        themeTitle: document.getElementById("studioThemeToggleButton")?.getAttribute("title"),
        lintBtnText: document.getElementById("studioLintButton")?.textContent?.trim(),
        runBtnText: document.getElementById("studioRunGameButton")?.textContent?.trim(),
        varMenuLabel,
      };
    `);
    assert.equal(jaCheck.locale, "ja");
    assert.equal(jaCheck.docLang, "ja");
    assert.equal(jaCheck.splashBtnText, "+ スプラッシュ");
    assert.equal(jaCheck.themeTitle, "ダークモードに切り替え");
    assert.equal(jaCheck.lintBtnText, "構文チェック");
    assert.equal(jaCheck.runBtnText, "テスト実行");
    assert.equal(jaCheck.varMenuLabel, "変数を削除");

    assert.equal(pageErrors.length, 0, `Unexpected browser JS exceptions: ${pageErrors.join(" | ")}`);
    cdp.close();
    console.log("ALL_V09_E2E_PASSED");
  } finally {
    chromeProc.kill();
  }
} finally {
  bridgeProc.kill();
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}
