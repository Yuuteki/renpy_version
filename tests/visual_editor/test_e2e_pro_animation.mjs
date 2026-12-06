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

    // 2. Click prominent CTA button -> opens Stage Director in CapCut Per-Property Channels mode!
    await cdp.eval(`document.getElementById("imageOpenStageDirectorBtn").click()`);
    await waitFor(() => cdp.eval(`window.__renpyStageController.isDirectorOpen()`), 5000);
    await new Promise((r) => setTimeout(r, 250));

    // 2b. Test CapCut-style Per-Property `< ◇ >` Keyframing, Auto-Key, Blend Mode, Uniform Scale Toggle, 6-Way Align & Rotation Dial!
    await cdp.eval(`
      // 1) Click ◇ on Scale at 0.00s
      document.querySelector('[data-kf-channel="scale"] [data-kf-nav="toggle"]').click();
      // 2) Click ◇ on Opacity at 0.00s and set opacity to 20%
      document.querySelector('[data-kf-channel="opacity"] [data-kf-nav="toggle"]').click();
      const aPct = document.getElementById("dirAlphaPct");
      aPct.value = "20";
      aPct.dispatchEvent(new Event("input", { bubbles: true }));
      // 3) Move playhead to 0.80s via scrubber
      const sc = document.getElementById("dirKfScrubber");
      sc.value = "0.8";
      sc.dispatchEvent(new Event("input", { bubbles: true }));
      // 4) Auto-keyframe Scale to 130% and Opacity to 100% at 0.80s!
      const zPct = document.getElementById("dirZoomPct");
      zPct.value = "130";
      zPct.dispatchEvent(new Event("input", { bubbles: true }));
      aPct.value = "100";
      aPct.dispatchEvent(new Event("input", { bubbles: true }));
      // 5) Toggle Uniform Scale OFF to verify X/Y scale rows appear, then back ON
      const uni = document.getElementById("dirUniformScaleToggle");
      uni.click();
      // 6) Change Blend Mode to "add"
      const bm = document.getElementById("dirBlendMode");
      bm.value = "add";
      bm.dispatchEvent(new Event("change", { bubbles: true }));
      // 7) Click Align Center-H icon
      document.querySelector('[data-align="center-h"]').click();
    `);
    await new Promise((r) => setTimeout(r, 220));
    const capcutCheck = await cdp.eval(`({
      scaleOnKf: document.querySelector('[data-kf-channel="scale"] [data-kf-nav="toggle"]').classList.contains("is-on-kf"),
      opacityOnKf: document.querySelector('[data-kf-channel="opacity"] [data-kf-nav="toggle"]').classList.contains("is-on-kf"),
      nonUniformVisible: !document.getElementById("dirNonUniformScaleWrap").classList.contains("hidden"),
      channelLanes: document.querySelectorAll("[data-ch-lane-track]").length,
      channelDiamonds: document.querySelectorAll(".ve-kf-ch-diamond").length,
      blendVal: document.getElementById("dirBlendMode").value,
    })`);
    assert.equal(capcutCheck.scaleOnKf, true, "Scale ◇ must light up solid ◆ at 0.80s");
    assert.equal(capcutCheck.opacityOnKf, true, "Opacity ◇ must light up solid ◆ at 0.80s");
    assert.equal(capcutCheck.nonUniformVisible, true, "Unchecking Uniform Scale must reveal X/Y scale sliders");
    assert.equal(capcutCheck.channelLanes, 2, "Scale + Opacity channel lanes must appear automatically");
    assert.equal(capcutCheck.channelDiamonds, 4, "2 keyframes x 2 channels = 4 diamonds");
    assert.equal(capcutCheck.blendVal, "add");

    if (captureDir) {
      // Capture both with Uniform Scale ON (default CapCut above-the-fold view showing Position+Size+Align+Blend+Opacity)
      await cdp.eval(`document.getElementById("dirUniformScaleToggle").click()`);
      await new Promise((r) => setTimeout(r, 100));
      await cdp.screenshot(path.join(captureDir, "00_capcut_light_property_keyframes.png"));
      await cdp.eval(`document.documentElement.dataset.theme = "dark"`);
      await new Promise((r) => setTimeout(r, 120));
      await cdp.screenshot(path.join(captureDir, "00b_capcut_dark_property_keyframes.png"));
      await cdp.eval(`document.documentElement.dataset.theme = "light"`);
      await new Promise((r) => setTimeout(r, 100));
    }

    // Verify generated ATL in CapCut Channels mode emits blend "add" + parallel channel tracks!
    await cdp.eval(`document.getElementById("directorAtlToggleBtn").click()`);
    await new Promise((r) => setTimeout(r, 120));
    const chAtlText = await cdp.eval(`document.getElementById("directorAtlCode").textContent`);
    assert.ok(chAtlText.includes('blend "add"'), `Expected blend "add" in channels ATL:\n${chAtlText}`);
    assert.ok(chAtlText.includes("parallel:"), `Expected parallel: for independent scale+opacity channels:\n${chAtlText}`);
    assert.ok(chAtlText.includes("zoom 1.3"), `Expected zoom 1.3 in channels ATL:\n${chAtlText}`);
    assert.ok(chAtlText.includes("alpha 0.2"), `Expected alpha 0.2 in channels ATL:\n${chAtlText}`);
    await cdp.eval(`document.getElementById("directorAtlToggleBtn").click()`);

    // 3. Switch to Whole-Frame Keyframes tab -> check 0.00s Start Pose, Time Ruler, Playhead
    await cdp.eval(`document.querySelector('[data-motion-mode="keyframes"]').click()`);
    await new Promise((r) => setTimeout(r, 200));
    const tlInit = await cdp.eval(`({
      hasStart: Boolean(document.getElementById("dirKfStartBtn")),
      hasRuler: Boolean(document.getElementById("dirTimelineRuler")),
      hasPlayhead: Boolean(document.getElementById("dirPlayhead")),
      diamonds: document.querySelectorAll(".ve-kf-diamond").length,
    })`);
    assert.equal(tlInit.hasStart, true, "0.00s Start Pose diamond missing");
    assert.equal(tlInit.hasRuler, true, "Time ruler missing");
    assert.equal(tlInit.hasPlayhead, true, "Playhead missing");
    assert.ok(tlInit.diamonds >= 2, `Expected start + kf1 diamonds, got ${tlInit.diamonds}`);

    // 4. Add a 2nd keyframe, adjust blur & cut-in crop, add a parallel track (hover_bob), pick easeout_back via SVG Curve Picker, set repeat N = 3, enable Onion Skin
    await cdp.eval(`
      document.getElementById("dirKfAddBtn").click();
      document.getElementById("dirCropCutinBtn").click();
      const blur = document.getElementById("dirBlur");
      blur.value = "5.5";
      blur.dispatchEvent(new Event("input", { bubbles: true }));
      const loopSel = document.getElementById("dirLoopModeSelect");
      loopSel.value = "count";
      loopSel.dispatchEvent(new Event("change", { bubbles: true }));
      const cnt = document.getElementById("dirRepeatCountInput");
      cnt.value = "3";
      cnt.dispatchEvent(new Event("change", { bubbles: true }));
      document.getElementById("directorOnionBtn").click();
      document.getElementById("dirWarperCurveBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 200));
    const curveCardsCount = await cdp.eval(`document.querySelectorAll("#dirWarperPopover .ve-curve-card").length`);
    assert.equal(curveCardsCount, 12, "Visual SVG curve picker must render all 12 warpers");

    if (captureDir) {
      await cdp.screenshot(path.join(captureDir, "01_director_timeline_and_curve_picker.png"));
    }

    // Pick easeout_back from curve popover & add parallel track hover_bob + open ATL preview drawer
    await cdp.eval(`
      document.querySelector('#dirWarperPopover [data-pick-warper="easeout_back"]').click();
      document.getElementById("dirAddParallelBtn").click();
      document.querySelector('#dirParallelMenu [data-add-parallel="hover_bob"]').click();
      document.getElementById("directorAtlToggleBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 220));
    const atlText = await cdp.eval(`document.getElementById("directorAtlCode").textContent`);
    assert.ok(atlText.includes("parallel:"), `Expected parallel: in ATL preview:\n${atlText}`);
    assert.ok(atlText.includes("easeout_back"), `Expected easeout_back in ATL preview:\n${atlText}`);
    assert.ok(atlText.includes("blur 5.5"), `Expected blur 5.5 in ATL preview:\n${atlText}`);
    assert.ok(atlText.includes("crop (0.0, 0.14, 1.0, 0.42)"), `Expected cut-in crop in ATL preview:\n${atlText}`);
    assert.ok(atlText.includes("repeat 3"), `Expected repeat 3 in ATL preview:\n${atlText}`);

    if (captureDir) {
      await cdp.screenshot(path.join(captureDir, "02_director_parallel_tracks_and_atl.png"));
    }

    // 5. Module D: Enable Multi-Actor Choreography, switch to Eileen inside Director, add a preset motion on Eileen, Apply & verify BOTH nodes saved atomically!
    await cdp.eval(`
      document.getElementById("directorAtlToggleBtn").click();
      document.getElementById("directorChoreoBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 200));
    const choreoLanes = await cdp.eval(`document.querySelectorAll("[data-choreo-node]").length`);
    assert.ok(choreoLanes >= 3, `Expected BG + Eileen + Lucy choreography lanes, got ${choreoLanes}`);

    // Switch to Eileen via choreography lane button and give her a keyframe
    await cdp.eval(`
      document.querySelector('[data-choreo-select="node_show_e"]').click();
      document.getElementById("dirKfAddBtn").click();
    `);
    await new Promise((r) => setTimeout(r, 200));
    if (captureDir) {
      await cdp.screenshot(path.join(captureDir, "03_director_multi_actor_choreography.png"));
    }
    await cdp.eval(`document.getElementById("directorApplyBtn").click()`);
    await waitFor(() => cdp.eval(`!window.__renpyStageController.isDirectorOpen()`), 5000);

    const committedBoth = await cdp.eval(`
      (() => {
        const g = window.__renpyStudio.getActiveGraph();
        const l = g.nodes.find((n) => n.id === "node_show_l");
        const e = g.nodes.find((n) => n.id === "node_show_e");
        return {
          lucyParallel: l?.stageMotion?.parallelTracks?.length || 0,
          lucyRepeatCount: l?.stageMotion?.repeatCount || 0,
          eileenKfs: e?.stageMotion?.keyframes?.length || 0,
        };
      })()
    `);
    assert.equal(committedBoth.lucyParallel, 1, "Lucy parallel track must persist after Apply");
    assert.equal(committedBoth.lucyRepeatCount, 3, "Lucy repeat 3 must persist after Apply");
    assert.ok(committedBoth.eileenKfs >= 1, "Eileen multi-actor edit must persist atomically on Apply");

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
