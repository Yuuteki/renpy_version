import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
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

function makePng(width, height, rgb = [80, 120, 180]) {
  const crcTable = new Uint32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    crcTable[n] = c >>> 0;
  }
  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) c = crcTable[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
    return (c ^ 0xffffffff) >>> 0;
  }
  function chunk(tag, data) {
    const tagBuf = Buffer.from(tag, "ascii");
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([tagBuf, data])), 0);
    return Buffer.concat([lenBuf, tagBuf, data, crcBuf]);
  }
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;
  const row = Buffer.alloc(1 + width * 3);
  row[0] = 0;
  for (let x = 0; x < width; x++) {
    row[1 + x * 3] = rgb[0];
    row[2 + x * 3] = rgb[1];
    row[3 + x * 3] = rgb[2];
  }
  const raw = Buffer.concat(Array.from({ length: height }, () => row));
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(raw)),
    chunk("IEND", Buffer.alloc(0)),
  ]);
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
  async eval(expression) {
    const res = await this.send("Runtime.evaluate", {
      expression,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(`Page eval error: ${res.exceptionDetails.exception?.description || res.exceptionDetails.text}`);
    }
    return res.result?.value;
  }
  async screenshot(filePath) {
    if (!filePath) return;
    fs.mkdirSync(path.dirname(filePath), { recursive: true });
    const { data } = await this.send("Page.captureScreenshot", { format: "png" });
    fs.writeFileSync(filePath, Buffer.from(data, "base64"));
  }
  close() {
    this.ws?.close();
  }
}

async function waitFor(fn, timeoutMs = 8000, intervalMs = 100) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error("Timed out waiting for condition");
}

function getArgValue(flag) {
  const idx = process.argv.indexOf(flag);
  return idx >= 0 && process.argv[idx + 1] ? process.argv[idx + 1] : null;
}

async function main() {
  const chromePath = findChrome();
  assert.ok(chromePath, "Chrome or Edge is required for headless E2E tests");
  const captureDir = getArgValue("--capture-dir");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve_e2e_pro_anim_"));
  const gameDir = path.join(tmpDir, "game");
  const imgDir = path.join(gameDir, "images");
  const veDir = path.join(tmpDir, "visual_editor");
  fs.mkdirSync(imgDir, { recursive: true });
  fs.mkdirSync(veDir, { recursive: true });

  fs.writeFileSync(path.join(gameDir, "gui.rpy"), "init python:\n    gui.init(1920, 1080)\n", "utf-8");
  fs.writeFileSync(path.join(imgDir, "bg_sunset.png"), makePng(1920, 1080, [48, 62, 94]));
  fs.writeFileSync(path.join(imgDir, "eileen_open.png"), makePng(480, 900, [235, 118, 96]));
  fs.writeFileSync(path.join(imgDir, "eileen_half.png"), makePng(480, 900, [215, 138, 116]));
  fs.writeFileSync(path.join(imgDir, "eileen_closed.png"), makePng(480, 900, [195, 108, 128]));
  fs.writeFileSync(path.join(imgDir, "lucy_smile.png"), makePng(460, 880, [86, 174, 156]));
  fs.writeFileSync(path.join(imgDir, "wipe_mask.png"), makePng(256, 256, [180, 180, 180]));

  const initialState = {
    schemaVersion: 2,
    meta: { name: "Pro Animation E2E", exportLayout: "multi_file" },
    gui: { guiVariables: [{ name: "textbox_height", value: "210" }] },
    images: [
      { id: "img_bg", name: "bg sunset", category: "bg", definitionType: "static", sourcePath: "images/bg_sunset.png" },
      { id: "img_eileen", name: "eileen open", category: "character", definitionType: "static", sourcePath: "images/eileen_open.png" },
      { id: "img_eileen_closed", name: "eileen closed", category: "character", definitionType: "static", sourcePath: "images/eileen_closed.png" },
      { id: "img_lucy", name: "lucy smile", category: "character", definitionType: "static", sourcePath: "images/lucy_smile.png" },
    ],
    characters: [
      { id: "char_e", varName: "e", displayName: "Eileen", color: "#e55442" },
    ],
    transforms: [],
    graphs: [{
      id: "graph_start",
      label: "start",
      selectedNodeId: "node_show_e",
      nodes: [
        { id: "start", type: "start", title: "Start", x: 60, y: 120 },
        { id: "node_scene", type: "image", title: "Scene BG", imageMode: "scene", imageDefinitionId: "img_bg", imageName: "bg sunset", x: 260, y: 120 },
        { id: "node_show_e", type: "image", title: "Show Eileen", imageMode: "show", imageDefinitionId: "img_eileen", imageName: "eileen open", imageAt: "left", x: 480, y: 120 },
        { id: "node_show_l", type: "image", title: "Show Lucy", imageMode: "show", imageDefinitionId: "img_lucy", imageName: "lucy smile", imageAt: "right", x: 700, y: 120 },
        { id: "node_trans", type: "animation", title: "Transition", animationTransition: "dissolve", x: 920, y: 120 },
        { id: "node_cam", type: "camera", title: "Camera", x: 1120, y: 120 },
      ],
      edges: [
        { id: "e1", fromNodeId: "start", fromPortId: "out", toNodeId: "node_scene" },
        { id: "e2", fromNodeId: "node_scene", fromPortId: "out", toNodeId: "node_show_e" },
        { id: "e3", fromNodeId: "node_show_e", fromPortId: "out", toNodeId: "node_show_l" },
        { id: "e4", fromNodeId: "node_show_l", fromPortId: "out", toNodeId: "node_trans" },
        { id: "e5", fromNodeId: "node_trans", fromPortId: "out", toNodeId: "node_cam" },
      ],
    }],
    activeGraphId: "graph_start",
  };
  fs.writeFileSync(path.join(veDir, "project.json"), JSON.stringify(initialState, null, 2), "utf-8");

  const pyCode = `
import sys, json, time
sys.path.insert(0, r'${path.join(ROOT, "launcher", "game")}')
import visual_editor_bridge as veb
class P:
    def __init__(self, path):
        self.path = path
        self.gamedir = path + '/game'
        self.name = 'pro_anim_e2e'
b = veb.VisualEditorBridge(P(r'${tmpDir}'), renpy_base=r'${ROOT}')
print(json.dumps({'url': b.url, 'token': b.token}), flush=True)
while True:
    time.sleep(1)
`;
  const bridgeProc = spawn("python", ["-u", "-c", pyCode], { stdio: ["ignore", "pipe", "pipe"] });
  const bridgeInfo = await new Promise((resolve, reject) => {
    let buf = "";
    bridgeProc.stdout.on("data", (chunk) => {
      buf += chunk.toString();
      const idx = buf.indexOf("\n");
      if (idx >= 0) resolve(JSON.parse(buf.slice(0, idx)));
    });
    bridgeProc.stderr.on("data", (chunk) => process.stderr.write(chunk));
    bridgeProc.on("exit", (code) => reject(new Error(`Bridge exited early: ${code}`)));
  });

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve_chrome_pro_"));
  const debugPort = 9322 + Math.floor(Math.random() * 400);
  const chromeProc = spawn(chromePath, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=1440,900",
    `--remote-debugging-port=${debugPort}`,
    `--user-data-dir=${userDataDir}`,
    "about:blank",
  ], { stdio: "ignore" });

  let cdp = null;
  const pageErrors = [];
  try {
    const target = await waitFor(async () => {
      try {
        const res = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
        const list = await res.json();
        return list.find((t) => t.type === "page");
      } catch {
        return null;
      }
    }, 10000);

    cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    cdp.on("Runtime.exceptionThrown", (evt) => {
      const msg = evt.exceptionDetails?.exception?.description || evt.exceptionDetails?.text || "Runtime exception";
      console.error("[page exception]", msg);
      pageErrors.push(msg);
    });
    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") {
        const msg = p.args.map((a) => a.value ?? a.description ?? "").join(" ");
        console.error("[console.error]", msg);
        pageErrors.push(msg);
      }
    });
    cdp.on("Network.responseReceived", (p) => {
      if (p.response.status >= 400) {
        const msg = `${p.response.status} ${p.response.url}`;
        console.error("[http error]", msg);
        pageErrors.push(msg);
      }
    });

    const url = `${bridgeInfo.url}editor/index.html?project=${encodeURIComponent(tmpDir)}&bridge=${encodeURIComponent(bridgeInfo.url)}&token=${encodeURIComponent(bridgeInfo.token)}&lang=zh-CN`;
    await cdp.send("Page.navigate", { url });
    await waitFor(
      () => cdp.eval(`Boolean(window.__renpyStudio && window.__renpyStageController && document.getElementById("imageOpenStageDirectorBtn"))`),
      12000,
    );

    // 1. Open Inspector on node_show_l (so BOTH Eileen and Lucy are on stage!) and verify prominent Stage CTA button
    await cdp.eval(`
      window.__renpyStudio.selectNode("node_show_l");
      window.__renpyStudio.setInspectorState(true);
    `);
    await new Promise((r) => setTimeout(r, 250));
    const ctaVisible = await cdp.eval(`
      (() => {
        const cta = document.getElementById("imageStageDirectorCta");
        const btn = document.getElementById("imageOpenStageDirectorBtn");
        return Boolean(cta && !cta.classList.contains("hidden") && btn && btn.offsetHeight > 20);
      })()
    `);
    assert.equal(ctaVisible, true, "Prominent 16:9 Stage CTA button must be visible in Image Inspector");

    // 2. Click prominent CTA button -> opens Unified NLE + CapCut Stage Director!
    await cdp.eval(`document.getElementById("imageOpenStageDirectorBtn").click()`);
    await waitFor(() => cdp.eval(`window.__renpyStageController.isDirectorOpen()`), 5000);
    await new Promise((r) => setTimeout(r, 250));

    // 2a. Verify default STATIC mode on a fresh static node: clean full-height stage, hidden timeline, NO Auto-Key button!
    const staticCheck = await cdp.eval(`(() => {
      const shell = document.querySelector(".ve-director-shell");
      const dock = document.querySelector(".ve-nle-dock");
      const insp = document.getElementById("directorInspector").getBoundingClientRect();
      const blendBox = document.getElementById("dirAlphaSlider").getBoundingClientRect();
      return {
        isStaticMode: shell.classList.contains("is-static-mode"),
        dockHidden: dock.offsetHeight === 0,
        playHidden: document.getElementById("directorPlayBtn").offsetHeight === 0,
        hasAutoKeyBtn: Boolean(document.getElementById("dirAutoKeyBtn")),
        hasPasteboard: Boolean(document.querySelector(".ve-stage-pasteboard-mask")),
        blendAboveFold: blendBox.bottom <= insp.bottom + 8,
      };
    })()`);
    assert.equal(staticCheck.isStaticMode, true, "Fresh static node must default to Static mode");
    assert.equal(staticCheck.dockHidden, true, "Timeline dock must be hidden in Static mode");
    assert.equal(staticCheck.playHidden, true, "Play button must be hidden in Static mode");
    assert.equal(staticCheck.hasAutoKeyBtn, false, "Auto-Key toggle button must NOT exist in the UI");
    assert.equal(staticCheck.hasPasteboard, true, "Zoomable Pasteboard mask must be present");
    assert.equal(staticCheck.blendAboveFold, true, "Blend & Opacity must fit above the fold in Basic tab without scrolling");

    if (captureDir) {
      await cdp.eval(`document.documentElement.dataset.theme = "dark"`);
      await new Promise((r) => setTimeout(r, 140));
      await cdp.screenshot(path.join(captureDir, "00_static_mode_dark.png"));
    }

    // 2b. Switch to Animation mode via topbar toggle -> timeline expands, Auto-Key runs silently in background!
    await cdp.eval(`document.getElementById("directorModeAnimBtn").click()`);
    await new Promise((r) => setTimeout(r, 200));
    const animModeCheck = await cdp.eval(`(() => {
      const shell = document.querySelector(".ve-director-shell");
      const dock = document.querySelector(".ve-nle-dock");
      return {
        isStaticMode: shell.classList.contains("is-static-mode"),
        dockVisible: dock.offsetHeight > 150,
        actorRows: document.querySelectorAll("[data-actor-row]").length,
      };
    })()`);
    assert.equal(animModeCheck.isStaticMode, false, "Clicking Animate must exit Static mode");
    assert.equal(animModeCheck.dockVisible, true, "Timeline dock must open in Animate mode");
    assert.ok(animModeCheck.actorRows >= 3, `Expected BG + Eileen + Lucy rows in unified timeline, got ${animModeCheck.actorRows}`);

    // 3. Click timeline track area at x = 120px (0.80s) -> Silent Auto-Key creates 0.00s anchor + 0.80s keyframe automatically!
    await cdp.eval(`(() => {
      const canvas = document.querySelector(".ve-nle-track-canvas");
      const r = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: r.left + 120, clientY: r.top + 12 }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    })()`);
    await new Promise((r) => setTimeout(r, 120));

    await cdp.eval(`(() => {
      // Silent Auto-Key Scale to 130%, Opacity to 40%, Rotate to 12deg at 0.80s (auto-seeds 0.00s anchors!)
      const zPct = document.getElementById("dirZoomPct");
      zPct.value = "130";
      zPct.dispatchEvent(new Event("change", { bubbles: true }));
      const aPct = document.getElementById("dirAlphaPct");
      aPct.value = "40";
      aPct.dispatchEvent(new Event("change", { bubbles: true }));
      const rot = document.getElementById("dirRotate");
      rot.value = "12";
      rot.dispatchEvent(new Event("change", { bubbles: true }));
      // Set Blend Mode to "add"
      const bm = document.getElementById("dirBlendMode");
      bm.value = "add";
      bm.dispatchEvent(new Event("change", { bubbles: true }));
      // Click Align Center-H
      document.querySelector('[data-align="center-h"]').click();
    })()`);
    await new Promise((r) => setTimeout(r, 200));

    // Verify Static -> Animate stash recovery (zero accidental data loss!)
    await cdp.eval(`document.getElementById("directorModeStaticBtn").click()`);
    await new Promise((r) => setTimeout(r, 120));
    const stashedCheck = await cdp.eval(`({
      isStatic: document.querySelector(".ve-director-shell").classList.contains("is-static-mode"),
      hasStashDot: document.getElementById("directorModeAnimBtn").classList.contains("has-stashed-anim"),
    })`);
    assert.equal(stashedCheck.isStatic, true, "Switching to Static must fold timeline");
    assert.equal(stashedCheck.hasStashDot, true, "Switching to Static must stash existing animation safely");
    await cdp.eval(`document.getElementById("directorModeAnimBtn").click()`);
    await new Promise((r) => setTimeout(r, 160));
    // Re-seek to 0.80s to verify recovered keyframes are intact!
    await cdp.eval(`(() => {
      const canvas = document.querySelector(".ve-nle-track-canvas");
      const r = canvas.getBoundingClientRect();
      canvas.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: r.left + 120, clientY: r.top + 12 }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
    })()`);
    await new Promise((r) => setTimeout(r, 120));

    // Verify Undo & Redo work cleanly!
    const beforeUndo = await cdp.eval(`document.getElementById("dirRotate").value`);
    assert.equal(Number(beforeUndo), 12);
    await cdp.eval(`document.getElementById("directorUndoBtn").click(); document.getElementById("directorUndoBtn").click(); document.getElementById("directorUndoBtn").click(); document.getElementById("directorUndoBtn").click(); document.getElementById("directorUndoBtn").click();`);
    await new Promise((r) => setTimeout(r, 120));
    const afterUndo = await cdp.eval(`Number(document.getElementById("dirRotate").value)`);
    assert.equal(afterUndo, 0, "Undo must revert rotation back to 0");
    await cdp.eval(`document.getElementById("directorRedoBtn").click(); document.getElementById("directorRedoBtn").click(); document.getElementById("directorRedoBtn").click(); document.getElementById("directorRedoBtn").click(); document.getElementById("directorRedoBtn").click();`);
    await new Promise((r) => setTimeout(r, 120));
    const afterRedo = await cdp.eval(`Number(document.getElementById("dirRotate").value)`);
    assert.equal(afterRedo, 12, "Redo must restore rotation back to 12");

    // Capture above-the-fold Dark & Light screenshots matching CapCut reference!
    if (captureDir) {
      await cdp.eval(`document.documentElement.dataset.theme = "dark"`);
      await new Promise((r) => setTimeout(r, 120));
      await cdp.screenshot(path.join(captureDir, "01_nle_dark_basic_above_fold.png"));
      await cdp.eval(`document.documentElement.dataset.theme = "light"`);
      await new Promise((r) => setTimeout(r, 120));
      await cdp.screenshot(path.join(captureDir, "02_nle_light_basic_above_fold.png"));
    }

    // 4. Test Blur & Cut-in Crop in Mask/Blur sub-tab + Segment Click -> 12-Curve SVG Warper Picker + Loop Repeat N = 3
    await cdp.eval(`(() => {
      document.querySelector('[data-insp-tab="fx"]').click();
      document.getElementById("dirCropCutinBtn").click();
      const blur = document.getElementById("dirBlur");
      blur.value = "5.5";
      blur.dispatchEvent(new Event("change", { bubbles: true }));
      const loopSel = document.getElementById("dirLoopModeSelect");
      loopSel.value = "count";
      loopSel.dispatchEvent(new Event("change", { bubbles: true }));
      const cnt = document.getElementById("dirRepeatCountInput");
      cnt.value = "3";
      cnt.dispatchEvent(new Event("change", { bubbles: true }));
      document.getElementById("directorOnionBtn").click();
      // Click segment bar on scale channel -> opens 12-card SVG Warper popover!
      document.querySelector('[data-seg-ch="scale"]').click();
    })()`);
    await new Promise((r) => setTimeout(r, 180));
    const curveCardsCount = await cdp.eval(`document.querySelectorAll("#dirWarperPopover .ve-curve-card").length`);
    assert.equal(curveCardsCount, 12, "Visual SVG curve picker must render all 12 warpers");
    await cdp.eval(`document.querySelector('#dirWarperPopover [data-pick-ch-warper="easeout_back"]').click()`);

    // 5. Switch to CapCut "动画" Main Tab -> Loop sub-tab -> add Hover Bob -> inspect generated ATL!
    await cdp.eval(`(() => {
      document.querySelector('[data-main-tab="anim"]').click();
      document.querySelector('[data-anim-sub="loop"]').click();
      document.querySelector('[data-loop-tpl="hover_bob"]').click();
      document.getElementById("directorAtlToggleBtn").click();
    })()`);
    await new Promise((r) => setTimeout(r, 200));

    const atlText = await cdp.eval(`document.getElementById("directorAtlCode").textContent`);
    assert.ok(atlText.includes('blend "add"'), `Expected blend "add" in ATL:\n${atlText}`);
    assert.ok(atlText.includes("parallel:"), `Expected parallel: in ATL:\n${atlText}`);
    assert.ok(atlText.includes("easeout_back"), `Expected easeout_back in ATL:\n${atlText}`);
    assert.ok(atlText.includes("blur 5.5"), `Expected blur 5.5 in ATL:\n${atlText}`);
    assert.ok(atlText.includes("crop (0.0, 0.14, 1.0, 0.42)"), `Expected cut-in crop in ATL:\n${atlText}`);
    assert.ok(atlText.includes("repeat 3"), `Expected repeat 3 in ATL:\n${atlText}`);

    if (captureDir) {
      await cdp.eval(`document.getElementById("directorAtlToggleBtn").click(); document.querySelector('[data-anim-sub="in"]').click(); document.documentElement.dataset.theme = "dark";`);
      await new Promise((r) => setTimeout(r, 150));
      await cdp.screenshot(path.join(captureDir, "03_nle_dark_anim_presets_tab.png"));
      await cdp.eval(`document.documentElement.dataset.theme = "light"`);
    }

    // 6. Multi-Actor Seamless Editing in Unified Timeline: click Eileen row -> apply Entrance preset "slide_left_in" -> Apply!
    await cdp.eval(`(() => {
      document.querySelector('[data-select-actor="node_show_e"]').click();
      document.querySelector('[data-main-tab="anim"]').click();
      document.querySelector('[data-anim-sub="in"]').click();
      document.querySelector('[data-apply-preset="slide_left_in"]').click();
    })()`);
    await new Promise((r) => setTimeout(r, 180));
    await cdp.eval(`document.getElementById("directorApplyBtn").click()`);
    await waitFor(() => cdp.eval(`!window.__renpyStageController.isDirectorOpen()`), 5000);

    const committedBoth = await cdp.eval(`(() => {
      const g = window.__renpyStudio.getActiveGraph();
      const l = g.nodes.find((n) => n.id === "node_show_l");
      const e = g.nodes.find((n) => n.id === "node_show_e");
      return {
        lucyBlend: l?.stageTransform?.blend,
        lucyParallel: l?.stageMotion?.parallelTracks?.length || 0,
        lucyRepeatCount: l?.stageMotion?.repeatCount || 0,
        lucyScaleKfs: l?.stageMotion?.channels?.scale?.length || 0,
        eileenPosKfs: e?.stageMotion?.channels?.position?.length || 0,
      };
    })()`);
    assert.equal(committedBoth.lucyBlend, "add");
    assert.equal(committedBoth.lucyParallel, 1, "Lucy Hover Bob loop track must persist");
    assert.equal(committedBoth.lucyRepeatCount, 3, "Lucy repeat 3 must persist");
    assert.equal(committedBoth.lucyScaleKfs, 2, "Lucy auto-keyframed scale channel (0.00s + 0.80s) must persist");
    assert.ok(committedBoth.eileenPosKfs >= 2, "Eileen slide_left_in preset channels must persist atomically");

    // 5b. Re-opening an already-animated node must automatically open in Animate mode!
    await cdp.eval(`document.getElementById("imageOpenStageDirectorBtn").click()`);
    await waitFor(() => cdp.eval(`window.__renpyStageController.isDirectorOpen()`), 5000);
    await new Promise((r) => setTimeout(r, 160));
    const reopenAnimCheck = await cdp.eval(`!document.querySelector(".ve-director-shell").classList.contains("is-static-mode")`);
    assert.equal(reopenAnimCheck, true, "Re-opening an already-animated node must automatically open in Animate mode");
    await cdp.eval(`document.getElementById("directorDiscardBtn").click()`);
    await waitFor(() => cdp.eval(`!window.__renpyStageController.isDirectorOpen()`), 5000);

    // 6. Module B: Custom Transition & Screen VFX Studio
    await cdp.eval(`
      window.__renpyStudio.selectNode("node_trans");
      window.__renpyStudio.setInspectorState(true);
    `);
    await new Promise((r) => setTimeout(r, 200));
    await cdp.eval(`
      document.getElementById("animationModeCustomBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.eval(`
      document.querySelector('[data-vfx-preset="flash_white"]').click();
    `);
    await new Promise((r) => setTimeout(r, 200));
    const transCode = await cdp.eval(`document.getElementById("animationTransitionCodePreview").textContent`);
    assert.equal(transCode, 'with Fade(0.1, 0.05, 0.35, color="#ffffff")');
    const exportedCodeWithFlash = await cdp.eval(`window.__renpyStudio.formatGeneratedVisualEditorCode()`);
    assert.ok(
      exportedCodeWithFlash.includes('with Fade(0.1, 0.05, 0.35, color="#ffffff")'),
      "Exported .rpy must emit custom Flash White Fade transition",
    );
    if (captureDir) {
      await cdp.screenshot(path.join(captureDir, "04_custom_transition_vfx_studio.png"));
    }

    // 7. Module C: Visual Frame-Sequence & Blink Studio inside Image Definitions
    await cdp.eval(`
      window.__renpyStudio.setSidebarState(true);
      window.__renpyStudio.setSidebarSection("imagesSection");
    `);
    await new Promise((r) => setTimeout(r, 200));
    await cdp.eval(`
      const cards = Array.from(document.querySelectorAll("#imageDefinitionList .character-card"));
      const eileenCard = cards.find((el) => el.textContent.includes("eileen open")) || cards[0];
      eileenCard.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
    `);
    await new Promise((r) => setTimeout(r, 200));
    await cdp.eval(`
      const cb = document.getElementById("imageDefinitionAtlEnabledInput");
      if (!cb.checked) cb.click();
    `);
    await new Promise((r) => setTimeout(r, 250));
    await cdp.eval(`
      document.getElementById("frameStudioBlinkBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 150));
    await cdp.eval(`
      document.getElementById("blinkOpenInput").value = "images/eileen_open.png";
      document.getElementById("blinkHalfInput").value = "images/eileen_half.png";
      document.getElementById("blinkClosedInput").value = "images/eileen_closed.png";
      document.getElementById("frameStudioBlinkGenerateBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 250));
    const imgAtlCode = await cdp.eval(`document.getElementById("imageDefinitionCodePreview").textContent`);
    assert.ok(imgAtlCode.includes('"images/eileen_open.png"'), imgAtlCode);
    assert.ok(imgAtlCode.includes("choice:\n        pause 2.2"), imgAtlCode);
    assert.ok(imgAtlCode.includes('"images/eileen_closed.png"'), imgAtlCode);
    assert.ok(imgAtlCode.includes("    repeat"), imgAtlCode);
    await cdp.eval(`
      document.getElementById("imageDefinitionAnimationFields")?.scrollIntoView({ behavior: "instant", block: "start" });
    `);
    await new Promise((r) => setTimeout(r, 120));

    if (captureDir) {
      await cdp.screenshot(path.join(captureDir, "05_frame_sequence_blink_studio.png"));
    }

    assert.deepEqual(pageErrors, [], `Unexpected console/page errors: ${pageErrors.join(" | ")}`);
    console.log("ALL_PRO_ANIMATION_E2E_PASSED");
  } finally {
    cdp?.close();
    chromeProc.kill();
    bridgeProc.kill();
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch { /* ignore */ }
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch { /* ignore */ }
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
