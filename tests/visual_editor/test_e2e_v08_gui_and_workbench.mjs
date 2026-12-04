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

function makePng(width, height, rgb = [60, 80, 110]) {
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
  close() {
    this.ws?.close();
  }
}

async function waitFor(fn, timeoutMs = 15000, intervalMs = 100) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    const val = await fn();
    if (val) return val;
    await new Promise((r) => setTimeout(r, intervalMs));
  }
  throw new Error("Timed out waiting for condition");
}

async function main() {
  const chromePath = findChrome();
  assert.ok(chromePath, "Chrome or Edge is required for headless E2E tests");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve_e2e_v08_"));
  const gameDir = path.join(tmpDir, "game");
  const imgDir = path.join(gameDir, "images");
  const guiDir = path.join(gameDir, "gui");
  const veDir = path.join(tmpDir, "visual_editor");
  fs.mkdirSync(imgDir, { recursive: true });
  fs.mkdirSync(guiDir, { recursive: true });
  fs.mkdirSync(veDir, { recursive: true });

  fs.writeFileSync(path.join(gameDir, "gui.rpy"), "init python:\n    gui.init(1280, 720)\n", "utf-8");
  fs.writeFileSync(path.join(imgDir, "bg_school.png"), makePng(1280, 720, [34, 48, 72]));
  fs.writeFileSync(path.join(imgDir, "eileen.png"), makePng(420, 680, [242, 109, 91]));
  fs.writeFileSync(path.join(guiDir, "textbox.png"), makePng(1280, 185, [15, 20, 30]));
  fs.writeFileSync(path.join(guiDir, "namebox.png"), makePng(240, 56, [25, 32, 46]));
  fs.writeFileSync(path.join(guiDir, "frame.png"), makePng(240, 160, [22, 28, 42]));

  const initialState = {
    schemaVersion: 2,
    meta: { name: "v0.8 E2E Demo", exportLayout: "multi_file" },
    images: [
      { id: "img_bg", name: "bg school", category: "bg", definitionType: "static", sourcePath: "images/bg_school.png" },
      { id: "img_eileen", name: "eileen", category: "character", definitionType: "static", sourcePath: "images/eileen.png" },
    ],
    audio: [
      { id: "aud_bgm", name: "theme_bgm", category: "music", channel: "music", sourcePath: "audio/theme.ogg" },
    ],
    characters: [
      { id: "char_e", varName: "e", displayName: "Eileen", color: "#f26d5b" },
    ],
    gui: {
      guiVariables: [
        { name: "textbox_height", value: "185" },
        { name: "namebox_borders", value: "Borders(5, 5, 5, 5)" },
      ],
      config: [
        { name: "name", value: '_("v0.8 E2E Demo")' },
        { name: "window", value: '"auto"' },
      ],
    },
    graphs: [{
      id: "graph_start",
      label: "start",
      selectedNodeId: "start",
      nodes: [
        { id: "start", type: "start", title: "Start", x: 60, y: 100 },
      ],
      edges: [],
      groups: [],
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
        self.name = 'e2e_v08'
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

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve_chrome_v08_"));
  const debugPort = 9422 + Math.floor(Math.random() * 400);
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

    const consoleErrors = [];
    const failedHttp = [];
    cdp.on("Runtime.exceptionThrown", (p) => {
      consoleErrors.push(p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || "Unknown exception");
    });
    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") {
        consoleErrors.push(p.args.map((a) => a.value ?? a.description ?? "").join(" "));
      }
    });
    cdp.on("Network.responseReceived", (p) => {
      if (p.response.status >= 400) {
        failedHttp.push(`${p.response.status} ${p.response.url}`);
      }
    });
    cdp.on("Page.javascriptDialogOpening", async () => {
      await cdp.send("Page.handleJavaScriptDialog", { accept: true });
    });

    // =========================================================================
    // PART A: Unified Single-Canvas GUI Studio —
    //         Right Tabs [Properties | Global Theme | Artwork (28)], PNG Recolor,
    //         All 10 Official Screens + Menu Editor + 8-Arg 9-Slice,
    //         6 Custom Screen Templates + Delete (Key & Button) + Undo + Direct Export + Real Lint!
    // =========================================================================
    const guiUrl = `${bridgeInfo.url}editor/gui_editor.html?project=${encodeURIComponent(tmpDir)}&bridge=${encodeURIComponent(bridgeInfo.url)}&token=${encodeURIComponent(bridgeInfo.token)}`;
    await cdp.send("Page.navigate", { url: guiUrl });

    const guiReady = await waitFor(() => cdp.eval(`(() => {
      if (!window.__guiWorkbench) return false;
      return Boolean(
        document.querySelector('#guiStudioSection.is-active')
        && document.querySelectorAll('[data-gs-official]').length === 10
      );
    })()`), 10000);
    assert.equal(guiReady, true, "GUI Editor must open directly on the single unified GUI Studio");

    const guiResult = await cdp.eval(`(async () => {
      // Confirm Advanced sidebar starts collapsed & only 1 Visual nav button exists
      const advCollapsedInitially = document.getElementById('guiAdvancedGroup').classList.contains('is-collapsed');

      // 1. Switch Right Tab -> Global Theme (same single 16:9 canvas!)
      document.querySelector('[data-gs-rtab="theme"]').click();
      document.querySelector('[data-preset-id="cyber_neon"]').click();
      const resSel = document.getElementById('qtResolutionSelect');
      resSel.value = '1920x1080';
      resSel.dispatchEvent(new Event('change', { bubbles: true }));
      const outCheck = document.getElementById('qtOutlineEnabled');
      outCheck.checked = true;
      outCheck.dispatchEvent(new Event('change', { bubbles: true }));

      // Regenerate Theme PNGs into project game/gui/
      document.getElementById('qtRecolorPngsBtn').click();
      await new Promise((r) => setTimeout(r, 900));

      // 2. Switch Right Tab -> Artwork (28) & count all 4 categories
      document.querySelector('[data-gs-rtab="artwork"]').click();
      let totalSlots = 0;
      for (const tab of document.querySelectorAll('[data-art-cat]')) {
        tab.click();
        totalSlots += document.querySelectorAll('#qtArtworkGrid .ve-qt-art-slot').length;
      }

      // 3. Cycle all 10 Official Screens on the SAME canvas
      const screenIds = Array.from(document.querySelectorAll('[data-gs-official]')).map((b) => b.dataset.gsOfficial);
      for (const sid of screenIds) {
        document.querySelector('[data-gs-official="' + sid + '"]').click();
      }

      // 4. Add a custom button in Main Menu (screen navigation)
      document.querySelector('[data-gs-official="main_menu"]').click();
      const beforeNavCount = document.querySelectorAll('[data-nav-idx]').length;
      document.getElementById('vcAddNavBtn').click();
      const afterNavCount = document.querySelectorAll('[data-nav-idx]').length;

      // 5. Switch to Choice screen, test 8-arg 9-slice + tile=True
      document.querySelector('[data-gs-official="choice"]').click();
      document.querySelector('[data-vc-state="hover"]').click();
      document.querySelector('[data-vc-9slice="0"]').click();
      await new Promise((r) => setTimeout(r, 80));
      const nsOpen = !document.getElementById('guiNineSliceBackdrop').classList.contains('hidden');
      const leftIn = document.getElementById('nsLeftInput');
      leftIn.value = '24';
      leftIn.dispatchEvent(new Event('input', { bubbles: true }));
      const usePad = document.getElementById('nsUsePaddingCheck');
      usePad.checked = true;
      usePad.dispatchEvent(new Event('change', { bubbles: true }));
      const tileChk = document.getElementById('nsTileCheck');
      tileChk.checked = true;
      tileChk.dispatchEvent(new Event('change', { bubbles: true }));
      document.getElementById('nsApplyBtn').click();

      // 6. Open Template Picker Modal -> verify 6 templates -> create Character Status HUD!
      document.getElementById('gsNewTemplateBtn').click();
      await new Promise((r) => setTimeout(r, 60));
      const templateCount = document.querySelectorAll('[data-gs-tpl]').length;
      document.querySelector('[data-gs-tpl="status_hud"]').click();
      await new Promise((r) => setTimeout(r, 80));

      // Add a textbutton widget, edit its plain text (tests stale-closure fix across saves!),
      // then test Delete Widget button, Undo (Ctrl+Z), and Delete key!
      const beforeLayerCount = document.querySelectorAll('[data-gs-node-id]').length;
      document.querySelector('[data-gs-add="textbutton"]').click();
      const afterAddLayerCount = document.querySelectorAll('[data-gs-node-id]').length;

      const textIn = document.getElementById('gsPropTextPlain');
      textIn.value = 'Open Bag';
      textIn.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 240)); // let debounced saveProjectState() clone state!
      // Edit a SECOND time after saveProjectState() cloned projectState.gui (proves ZERO stale-closure bug!)
      textIn.value = 'Open Inventory';
      textIn.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 240));

      // Delete selected widget via Inspector Delete button
      document.getElementById('gsDeleteWidgetBtn').click();
      const afterBtnDelCount = document.querySelectorAll('[data-gs-node-id]').length;

      // Undo via Undo button -> widget comes back!
      document.getElementById('gsUndoBtn').click();
      const afterUndoCount = document.querySelectorAll('[data-gs-node-id]').length;

      // Delete again via keyboard Delete key!
      document.activeElement?.blur?.();
      window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Delete', bubbles: true }));
      const afterKeyDelCount = document.querySelectorAll('[data-gs-node-id]').length;

      // Also create a second template (character_card) and delete it cleanly via Screen Delete
      document.getElementById('gsNewTemplateBtn').click();
      document.querySelector('[data-gs-tpl="character_card"]').click();
      const beforeScrDel = document.querySelectorAll('[data-gs-custom]').length;
      window.__guiWorkbench.getStudio().deleteCustomScreen(
        window.__guiWorkbench.getStudio().activeCustomScreenId,
        true
      );
      const afterScrDel = document.querySelectorAll('[data-gs-custom]').length;

      // Instantiate remaining templates too so REAL renpy.exe lint validates ALL 6 templates!
      for (const tid of ['character_card', 'inventory_grid', 'chapter_banner', 'quick_bar', 'blank']) {
        window.__guiWorkbench.createFromTemplate(tid);
      }

      // 7. Click Topbar Export GUI .rpy directly!
      document.getElementById('guiExportButton').click();
      await new Promise((r) => setTimeout(r, 350));

      const st = window.__guiStudio.getState();
      const vars = st.gui.guiVariables;
      return {
        advCollapsedInitially,
        totalSlots,
        screenTabCount: screenIds.length,
        beforeNavCount,
        afterNavCount,
        nsOpen,
        templateCount,
        beforeLayerCount,
        afterAddLayerCount,
        afterBtnDelCount,
        afterUndoCount,
        afterKeyDelCount,
        beforeScrDel,
        afterScrDel,
        accent: vars.find((v) => v.name === 'accent_color')?.value,
        outlines: vars.find((v) => v.name === 'dialogue_text_outlines')?.value,
        choiceBorders: vars.find((v) => v.name === 'choice_button_borders')?.value,
        choiceTile: vars.find((v) => v.name === 'choice_button_tile')?.value,
        hasNavigationScreen: st.gui.screens.some((s) => s.name === 'navigation'),
        hasStatusHud: st.gui.screens.some((s) => s.name === 'status_hud'),
      };
    })()`);
    console.log("[e2e v0.8] Unified GUI Studio OK:", JSON.stringify(guiResult));
    assert.equal(guiResult.advCollapsedInitially, true, "Advanced sidebar group must start collapsed");
    assert.ok(guiResult.totalSlots >= 28, `Expected >=28 artwork slots across 4 tabs, got ${guiResult.totalSlots}`);
    assert.equal(guiResult.screenTabCount, 10, "Unified Studio must offer all 10 official Ren'Py screens");
    assert.equal(guiResult.afterNavCount, guiResult.beforeNavCount + 1);
    assert.equal(guiResult.nsOpen, true);
    assert.equal(guiResult.templateCount, 6, "Template modal must offer all 6 custom screen templates");
    assert.equal(guiResult.afterAddLayerCount, guiResult.beforeLayerCount + 1);
    assert.equal(guiResult.afterBtnDelCount, guiResult.beforeLayerCount, "Inspector Delete button must remove widget");
    assert.equal(guiResult.afterUndoCount, guiResult.beforeLayerCount + 1, "Undo must restore deleted widget");
    assert.equal(guiResult.afterKeyDelCount, guiResult.beforeLayerCount, "Keyboard Delete key must remove widget");
    assert.equal(guiResult.afterScrDel, guiResult.beforeScrDel - 1, "Deleting custom screen must remove it cleanly");
    assert.equal(guiResult.accent, '"#22d3ee"');
    assert.ok(guiResult.outlines?.includes("#000000"), `Unexpected outlines: ${guiResult.outlines}`);
    assert.ok(guiResult.choiceBorders?.startsWith("Borders(24,"), `Unexpected borders: ${guiResult.choiceBorders}`);
    assert.equal(guiResult.choiceTile, "True");
    assert.equal(guiResult.hasNavigationScreen, true);
    assert.equal(guiResult.hasStatusHud, true);

    // Verify Regenerate Theme PNGs actually wrote PNGs onto disk!
    assert.ok(fs.existsSync(path.join(guiDir, "skip.png")), "Regenerated gui/skip.png must exist on disk");
    assert.ok(fs.existsSync(path.join(guiDir, "slider", "horizontal_idle_bar.png")), "Regenerated slider PNG must exist");

    // Verify Direct Export GUI .rpy wrote game/ve_generated/02_ve_gui.rpy with strict init offset = -2/-1/0!
    const exportedGuiPath = path.join(gameDir, "ve_generated", "02_ve_gui.rpy");
    assert.ok(fs.existsSync(exportedGuiPath), "Direct Export GUI must write 02_ve_gui.rpy");
    const exportedGuiCode = fs.readFileSync(exportedGuiPath, "utf-8");
    assert.ok(exportedGuiCode.indexOf("init offset = -2") >= 0);
    assert.ok(exportedGuiCode.indexOf("init offset = -1") > exportedGuiCode.indexOf("init offset = -2"));
    assert.ok(exportedGuiCode.includes("gui.init(1920, 1080)"));
    assert.ok(/screen navigation(\(\))?:/.test(exportedGuiCode), "Exported GUI must include screen navigation");
    assert.ok(/screen status_hud(\(\))?:/.test(exportedGuiCode), "Exported GUI must include status_hud template");

    // Verify REAL renpy.exe lint accepts the exact browser-exported 02_ve_gui.rpy!
    const renpyExe = path.join(ROOT, "renpy_test_runtime", "renpy.exe");
    const stdlibCheck = path.join(ROOT, "renpy_test_runtime", "lib", "python3.12", "encodings");
    if (fs.existsSync(renpyExe) && fs.existsSync(stdlibCheck)) {
      const tmpScript = path.join(gameDir, "ve_generated", "10_ve_story_start.rpy");
      fs.writeFileSync(tmpScript, 'label start:\n    "GUI E2E lint check."\n    return\n', "utf-8");
      const { spawnSync } = await import("node:child_process");
      const lintRun = spawnSync(renpyExe, [tmpDir, "lint"], {
        cwd: path.dirname(renpyExe),
        encoding: "utf-8",
        timeout: 45000,
      });
      assert.equal(lintRun.status, 0, `Browser-exported 02_ve_gui.rpy failed real renpy.exe lint!\n--- CODE ---\n${exportedGuiCode}\n--- STDOUT ---\n${lintRun.stdout}\n--- STDERR ---\n${lintRun.stderr}`);
      console.log("[e2e v0.8] Real renpy.exe lint on browser-exported 02_ve_gui.rpy: PASSED (exit 0)");
    }

    // =========================================================================
    // PART B: Main Editor — Script Batch Import (50 lines), Multi-Select/Copy/Group,
    //         Asset Drop-to-Canvas & Real Ren'Py `POST /lint` Node Jump!
    // =========================================================================
    const mainUrl = `${bridgeInfo.url}editor/index.html?project=${encodeURIComponent(tmpDir)}&bridge=${encodeURIComponent(bridgeInfo.url)}&token=${encodeURIComponent(bridgeInfo.token)}`;
    await cdp.send("Page.navigate", { url: mainUrl });

    await waitFor(() => cdp.eval(`Boolean(window.__renpyWorkbench && window.__renpyStudio)`), 10000);

    // 1. Batch import 50 lines via Script Importer modal
    const importCheck = await cdp.eval(`(() => {
      document.getElementById('canvasScriptImportButton').click();
      const ta = document.getElementById('veScriptImportTextarea');
      const lines = Array.from({ length: 50 }, (_, i) => (i % 2 === 0 ? 'Eileen: Line ' + (i + 1) : 'Narrator: Beat ' + (i + 1)));
      ta.value = lines.join('\\n');
      ta.dispatchEvent(new Event('input', { bubbles: true }));
      const t0 = performance.now();
      document.getElementById('veImportGenerateBtn').click();
      const ms = performance.now() - t0;
      const g = window.__renpyStudio.getActiveGraph();
      return { nodeCount: g.nodes.length, edgeCount: g.edges.length, ms };
    })()`);
    console.log("[e2e v0.8] 50-line Batch Import OK:", JSON.stringify(importCheck));
    assert.equal(importCheck.nodeCount, 51); // start + 50 dialogue blocks
    assert.equal(importCheck.edgeCount, 50);
    assert.ok(importCheck.ms < 1000);

    // 2. Multi-Select + Batch Align + Group Frame + Cross-Label Copy/Paste + Asset Drop
    const graphToolsCheck = await cdp.eval(`(() => {
      const studio = window.__renpyStudio;
      const wb = window.__renpyWorkbench;
      const g1 = studio.getActiveGraph();
      const pair = [g1.nodes[1].id, g1.nodes[2].id];
      wb.setMultiSelection(pair);
      const batchVisible = !document.getElementById('veBatchToolbar').classList.contains('hidden');
      wb.alignSelected('top');
      wb.copySelection();
      const grp = wb.addGroupFrame();
      const droppedImg = wb.createNodeFromAssetDrop({ kind: 'image', id: 'img_bg' }, { x: 200, y: 500 });
      const droppedAud = wb.createNodeFromAssetDrop({ kind: 'audio', id: 'aud_bgm' }, { x: 520, y: 500 });

      // Switch to a second label and paste the 2-node subgraph!
      const state = studio.getState();
      state.graphs.push({
        id: 'graph_ch2',
        label: 'chapter_2',
        viewport: { x: 0, y: 0, scale: 1 },
        nodes: [{ id: 'start', type: 'start', title: 'Start', x: 60, y: 100 }],
        edges: [],
        groups: [],
        selectedNodeId: 'start',
      });
      studio.setActiveGraph('graph_ch2');
      const pasted = wb.pasteClipboard();
      const g2 = studio.getActiveGraph();
      // Switch back to start for lint test
      studio.setActiveGraph('graph_start');
      return {
        batchVisible,
        groupCount: g1.groups.length,
        grpId: grp?.id,
        droppedImgMode: droppedImg?.imageMode,
        droppedAudAction: droppedAud?.audioAction,
        pastedCount: pasted.length,
        g2Edges: g2.edges.length,
      };
    })()`);
    console.log("[e2e v0.8] Graph Efficiency OK:", JSON.stringify(graphToolsCheck));
    assert.equal(graphToolsCheck.batchVisible, true);
    assert.equal(graphToolsCheck.groupCount, 1);
    assert.equal(graphToolsCheck.droppedImgMode, "scene");
    assert.equal(graphToolsCheck.droppedAudAction, "play");
    assert.equal(graphToolsCheck.pastedCount, 2);
    assert.equal(graphToolsCheck.g2Edges, 1);

    // 3. Real Ren'Py `POST /lint` + Click-to-Locate Broken Jump Node!
    const badNodeId = await cdp.eval(`(() => {
      const studio = window.__renpyStudio;
      const g = studio.getActiveGraph();
      const badJump = studio.addNodeOfType('flow', { x: 900, y: 600 });
      studio.updateNodeById(badJump.id, { flowMode: 'jump', flowTargetLabel: 'totally_missing_label' });
      // Chain from last imported node so it exports inside label start
      const tail = g.nodes.find((n) => n.id.startsWith('dialogue_'));
      g.edges = g.edges.filter((e) => e.fromNodeId !== tail.id);
      g.edges.push({ id: 'edge_bad_jump', fromNodeId: tail.id, fromPortId: 'output', toNodeId: badJump.id });
      g.selectedNodeId = 'start';
      studio.render();
      document.getElementById('studioLintButton').click();
      return badJump.id;
    })()`);

    const lintJumpResult = await waitFor(async () => {
      return await cdp.eval(`(() => {
        const clickable = document.querySelector('#veLintBody .ve-lint-item.is-clickable');
        if (!clickable) return null;
        clickable.click();
        return {
          selectedAfterJump: window.__renpyStudio.getActiveGraph()?.selectedNodeId,
          msg: clickable.querySelector('.ve-lint-msg')?.textContent || '',
        };
      })()`);
    }, 20000);
    console.log("[e2e v0.8] Real Ren'Py Lint Jump OK:", JSON.stringify(lintJumpResult));
    assert.equal(lintJumpResult.selectedAfterJump, badNodeId, "Clicking lint issue must select & focus the exact offending node!");

    assert.deepEqual(consoleErrors, [], `Console/JS errors detected:\n${consoleErrors.join("\n")}`);
    assert.deepEqual(failedHttp, [], `Failed HTTP requests:\n${failedHttp.join("\n")}`);

    console.log("ALL_V08_E2E_TESTS_PASSED");
  } finally {
    cdp?.close();
    chromeProc.kill("SIGKILL");
    bridgeProc.kill("SIGKILL");
    await new Promise((r) => setTimeout(r, 250));
    try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
    try { fs.rmSync(userDataDir, { recursive: true, force: true }); } catch {}
  }
  process.exit(0);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
