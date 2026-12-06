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

async function main() {
  const chromePath = findChrome();
  assert.ok(chromePath, "Chrome or Edge is required for headless E2E tests");

  const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve_e2e_v07_"));
  const gameDir = path.join(tmpDir, "game");
  const imgDir = path.join(gameDir, "images");
  const veDir = path.join(tmpDir, "visual_editor");
  fs.mkdirSync(imgDir, { recursive: true });
  fs.mkdirSync(veDir, { recursive: true });

  fs.writeFileSync(path.join(gameDir, "gui.rpy"), "init python:\n    gui.init(1920, 1080)\n", "utf-8");
  fs.writeFileSync(path.join(gameDir, "custom_notes.rpy"), "# handwritten user script\n", "utf-8");
  fs.writeFileSync(path.join(imgDir, "bg_room.png"), makePng(1920, 1080, [42, 56, 82]));
  fs.writeFileSync(path.join(imgDir, "eileen_happy.png"), makePng(480, 900, [242, 109, 91]));
  fs.writeFileSync(path.join(imgDir, "tall_portrait.png"), makePng(640, 960, [96, 180, 140]));

  const initialState = {
    schemaVersion: 2,
    meta: { name: "E2E Stage Test", exportLayout: "multi_file" },
    gui: {
      guiVariables: [
        { name: "textbox_height", value: "210" },
        { name: "dialogue_xpos", value: "300" },
        { name: "text_size", value: "26" },
      ],
    },
    images: [
      { id: "img_bg", name: "bg room", category: "bg", definitionType: "static", sourcePath: "images/bg_room.png" },
      { id: "img_eileen", name: "eileen happy", category: "character", definitionType: "static", sourcePath: "images/eileen_happy.png" },
      { id: "img_tall", name: "tall portrait", category: "character", definitionType: "static", sourcePath: "images/tall_portrait.png" },
    ],
    characters: [
      { id: "char_e", varName: "e", displayName: "Eileen", color: "#f26d5b" },
    ],
    transforms: [],
    graphs: [{
      id: "graph_start",
      label: "start",
      selectedNodeId: "node_show",
      nodes: [
        { id: "start", type: "start", title: "Start", x: 60, y: 80 },
        { id: "node_scene", type: "image", title: "Scene Image", imageMode: "scene", imageDefinitionId: "img_bg", imageName: "bg room", x: 320, y: 80 },
        { id: "node_show", type: "image", title: "Show Image", imageMode: "show", imageDefinitionId: "img_eileen", imageName: "eileen happy", imageAt: "left", x: 600, y: 80 },
        { id: "node_dlg", type: "dialogue", title: "Dialogue", dialogueCharacterId: "char_e", dialogueSpeaker: "Eileen", content: "Welcome to the 16:9 Stage!", x: 900, y: 80 },
        // Disconnected draft subgraph (exact user-reported scenario: NOT wired from start)
        { id: "draft_d1", type: "dialogue", title: "Draft Line 1", content: "Intro draft", x: 100, y: 420 },
        { id: "draft_show", type: "image", title: "Draft Show", imageMode: "show", imageDefinitionId: "img_tall", imageName: "tall portrait", x: 360, y: 420 },
        { id: "draft_d2", type: "dialogue", title: "Draft Line 2", dialogueCharacterId: "char_e", content: "676767", x: 620, y: 420 },
      ],
      edges: [
        { id: "e1", fromNodeId: "start", fromPortId: "out", toNodeId: "node_scene" },
        { id: "e2", fromNodeId: "node_scene", fromPortId: "out", toNodeId: "node_show" },
        { id: "e3", fromNodeId: "node_show", fromPortId: "out", toNodeId: "node_dlg" },
        { id: "ed1", fromNodeId: "draft_d1", fromPortId: "out", toNodeId: "draft_show" },
        { id: "ed2", fromNodeId: "draft_show", fromPortId: "out", toNodeId: "draft_d2" },
      ],
    }],
    activeGraphId: "graph_start",
  };
  fs.writeFileSync(path.join(veDir, "project.json"), JSON.stringify(initialState, null, 2), "utf-8");

  // Start live Python bridge
  const pyCode = `
import sys, json, time
sys.path.insert(0, r'${path.join(ROOT, "launcher", "game")}')
import visual_editor_bridge as veb
class P:
    def __init__(self, path):
        self.path = path
        self.gamedir = path + '/game'
        self.name = 'e2e'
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
  console.log("[e2e] bridge up:", bridgeInfo.url);

  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve_chrome_prof_"));
  const debugPort = 9222 + Math.floor(Math.random() * 500);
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
    console.log("[e2e] chrome target ready");

    cdp = new CdpClient(target.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Network.enable");
    console.log("[e2e] cdp connected");

    const consoleErrors = [];
    const failedHttp = [];
    cdp.on("Runtime.exceptionThrown", (p) => {
      const msg = p.exceptionDetails?.exception?.description || p.exceptionDetails?.text || "Unknown exception";
      console.error("[page exception]", msg);
      consoleErrors.push(msg);
    });
    cdp.on("Runtime.consoleAPICalled", (p) => {
      if (p.type === "error") {
        const msg = p.args.map((a) => a.value ?? a.description ?? "").join(" ");
        console.error("[console.error]", msg);
        consoleErrors.push(msg);
      }
    });
    cdp.on("Network.responseReceived", (p) => {
      if (p.response.status >= 400) {
        const msg = `${p.response.status} ${p.response.url}`;
        console.error("[http error]", msg);
        failedHttp.push(msg);
      }
    });
    cdp.on("Page.javascriptDialogOpening", async (p) => {
      console.log("[dialog auto-accept]", p.type, p.message);
      await cdp.send("Page.handleJavaScriptDialog", { accept: true });
    });

    const editorUrl = `${bridgeInfo.url}editor/index.html?project=${encodeURIComponent(tmpDir)}&bridge=${encodeURIComponent(bridgeInfo.url)}&token=${encodeURIComponent(bridgeInfo.token)}`;
    console.log("[e2e] navigating:", editorUrl);
    await cdp.send("Page.navigate", { url: editorUrl });
    console.log("[e2e] navigate returned");

    // Wait for ES Module Stage Controller + real project images to load in PiP Stage!
    const pipCheck = await waitFor(async () => {
      return await cdp.eval(`(() => {
        if (!window.__renpyStageController) return null;
        const imgs = Array.from(document.querySelectorAll('#stagePipWindow img.ve-stage-img'));
        if (imgs.length < 2) return null;
        if (!imgs.every(i => i.complete && i.naturalWidth > 0)) return null;
        return {
          visible: !document.getElementById('stagePipWindow').classList.contains('is-hidden'),
          widths: imgs.map(i => i.naturalWidth),
          title: document.getElementById('stagePipTitle')?.textContent || '',
        };
      })()`);
    }, 10000);
    console.log("[e2e] pipCheck OK:", JSON.stringify(pipCheck));

    assert.equal(pipCheck.visible, true);
    assert.ok(pipCheck.widths.includes(1920), `Expected 1920px bg loaded, got ${pipCheck.widths}`);
    assert.ok(pipCheck.widths.includes(480), `Expected 480px sprite loaded, got ${pipCheck.widths}`);

    // Verify PiP Stage sits in top-right and NEVER covers Add Block (+) or its open popup menu
    const overlapCheck = await cdp.eval(`(async () => {
      document.getElementById('addBlockToggleButton').click();
      await new Promise((r) => setTimeout(r, 280));
      const pipEl = document.getElementById('stagePipWindow');
      const pip = pipEl.getBoundingClientRect();
      const menu = document.getElementById('addBlockMenu').getBoundingClientRect();
      const dockZ = Number(getComputedStyle(document.getElementById('addBlockDock')).zIndex) || 0;
      const pipZ = Number(getComputedStyle(pipEl).zIndex) || 0;
      const tucked = pipEl.classList.contains('is-tucked');
      const overlaps = !tucked && !(pip.right <= menu.left || pip.left >= menu.right || pip.bottom <= menu.top || pip.top >= menu.bottom);
      document.getElementById('addBlockToggleButton').click();
      return { pipLeft: pip.left, pipRight: pip.right, menuLeft: menu.left, tucked, overlaps, dockZ, pipZ };
    })()`);
    assert.ok(overlapCheck.dockZ > overlapCheck.pipZ, `Add Block dock zIndex (${overlapCheck.dockZ}) must exceed PiP (${overlapCheck.pipZ})`);
    assert.equal(overlapCheck.overlaps, false, `PiP should not overlap Add Block menu: ${JSON.stringify(overlapCheck)}`);

    // Verify disconnected draft chain (draft_d1 -> draft_show -> draft_d2) preserves sprite at exact 640x960 + renders real gui.rpy textbox!
    await cdp.eval(`(() => {
      const g = window.__renpyStudio.getActiveGraph();
      g.selectedNodeId = 'draft_d2';
      window.__renpyStudio.render();
    })()`);
    const draftParityCheck = await waitFor(async () => {
      return await cdp.eval(`(() => {
        const spriteEl = document.querySelector('#stagePipWindow .ve-stage-sprites-layer .ve-stage-sprite');
        const img = spriteEl?.querySelector('img.ve-stage-img');
        const safeZone = document.querySelector('#stagePipWindow .ve-stage-safezone');
        const whatEl = document.querySelector('#stagePipWindow .ve-renpy-what');
        if (!spriteEl || !img || !img.complete || !img.naturalWidth || !safeZone || !whatEl) return null;
        return {
          naturalW: img.naturalWidth,
          naturalH: img.naturalHeight,
          cssW: spriteEl.style.width,
          cssH: spriteEl.style.height,
          textboxH: safeZone.style.height,
          dialogueLeft: whatEl.style.left,
          textSize: whatEl.style.fontSize,
          dialogueText: whatEl.textContent,
          resBadge: document.getElementById('stagePipResBadge')?.textContent || '',
          launchBtnEnabled: !document.getElementById('stagePipLaunchBtn')?.disabled,
        };
      })()`);
    }, 8000);
    console.log("[e2e] draftParityCheck OK:", JSON.stringify(draftParityCheck));
    assert.equal(draftParityCheck.naturalW, 640);
    assert.equal(draftParityCheck.naturalH, 960);
    assert.equal(draftParityCheck.cssW, "640px", `Sprite width must be exact native 640px, got ${draftParityCheck.cssW}`);
    assert.equal(draftParityCheck.cssH, "960px", `Sprite height must be exact native 960px, got ${draftParityCheck.cssH}`);
    assert.equal(draftParityCheck.textboxH, "210px", `Textbox height must match gui.textbox_height (210px), got ${draftParityCheck.textboxH}`);
    assert.equal(draftParityCheck.dialogueLeft, "300px");
    assert.equal(draftParityCheck.textSize, "26px");
    assert.equal(draftParityCheck.dialogueText, "676767");
    assert.equal(draftParityCheck.resBadge, "1920×1080");
    assert.equal(draftParityCheck.launchBtnEnabled, true);

    // Also verify selecting `draft_show` right after `draft_d1 ("Intro draft")` KEEPS previous dialogue visible (Ren'Py 000window.rpy parity!)
    await cdp.eval(`(() => {
      const g = window.__renpyStudio.getActiveGraph();
      g.selectedNodeId = 'draft_show';
      window.__renpyStudio.render();
    })()`);
    const showKeepsPrevDlg = await waitFor(async () => {
      return await cdp.eval(`(() => {
        const spriteEl = document.querySelector('#stagePipWindow .ve-stage-sprites-layer .ve-stage-sprite');
        const safeZone = document.querySelector('#stagePipWindow .ve-stage-safezone');
        const whatEl = document.querySelector('#stagePipWindow .ve-renpy-what');
        if (!spriteEl || !safeZone || safeZone.classList.contains('hidden') || !whatEl) return null;
        return {
          dialogueText: whatEl.textContent,
          cssW: spriteEl.style.width,
        };
      })()`);
    }, 6000);
    assert.equal(showKeepsPrevDlg.dialogueText, "Intro draft", "Selecting Show Image after dialogue must preserve previous dialogue!");
    assert.equal(showKeepsPrevDlg.cssW, "640px");

    // Switch back to node_show and test Fullscreen Stage & Motion Director workflow (opened via PiP expand button)
    await cdp.eval(`(() => {
      const g = window.__renpyStudio.getActiveGraph();
      g.selectedNodeId = 'node_show';
      window.__renpyStudio.render();
    })()`);
    await cdp.eval(`document.getElementById('stagePipExpandBtn').click()`);
    const dirOpen = await waitFor(() => cdp.eval(`window.__renpyStageController.isDirectorOpen()`));
    assert.equal(dirOpen, true);
    const dirLaunchReady = await cdp.eval(`(() => {
      const btn = document.getElementById('directorLaunchBtn');
      return Boolean(btn && !btn.classList.contains('hidden') && !btn.disabled);
    })()`);
    assert.equal(dirLaunchReady, true, "Director Run-in-Ren'Py button must be visible & enabled");

    // Switch to CapCut Animation tab -> Reaction -> click dim_inactive (matrixcolor!) -> edit position & tint -> Save reusable Transform -> Back
    await cdp.eval(`(() => {
      document.querySelector('[data-main-tab="anim"]').click();
      document.querySelector('[data-anim-sub="react"]').click();
      document.querySelector('[data-apply-preset="dim_inactive"]').click();
      document.querySelector('[data-main-tab="visual"]').click();
      document.getElementById('dirXpos').value = '0.62';
      document.getElementById('dirXpos').dispatchEvent(new Event('change', { bubbles: true }));
      document.querySelector('[data-insp-tab="color"]').click();
      document.getElementById('dirMcTint').value = '#ffeed4';
      document.getElementById('dirMcTint').dispatchEvent(new Event('change', { bubbles: true }));
      document.getElementById('dirTransformMenuBtn').click();
      document.getElementById('directorSaveTransformName').value = 'hero_stage_demo';
      document.getElementById('directorSaveTransformBtn').click();
      // Clicking Back to Graph should preserve changes automatically (not discard!)
      document.getElementById('directorBackBtn').click();
    })()`);

    assert.equal(await cdp.eval(`window.__renpyStageController.isDirectorOpen()`), false);
    const savedNodeCheck = await cdp.eval(`(() => {
      const n = window.__renpyStudio.findNode('node_show');
      return { enabled: n?.stageTransform?.enabled, mode: n?.stageMotion?.mode, ref: n?.stageMotion?.transformRef };
    })()`);
    assert.equal(savedNodeCheck.enabled, true, "Back button must persist stageTransform");
    assert.equal(savedNodeCheck.mode, "channels", "Back button must persist unified channels stageMotion");
    assert.equal(savedNodeCheck.ref, "hero_stage_demo", "Back button must persist transformRef");

    // Add Camera & Pause nodes and connect them at end of graph
    await cdp.eval(`(() => {
      const studio = window.__renpyStudio;
      const cam = studio.addNodeOfType('camera');
      studio.updateNodeById(cam.id, {
        cameraPerspective: true,
        stageTransform: { enabled: true, coordMode: 'relative', xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5, zoom: 1.15 }
      });
      const pause = studio.addNodeOfType('pause');
      studio.updateNodeById(pause.id, { pauseWindowAction: 'hide', pauseDuration: '1.0', pauseWait: true, pauseHard: false });
      const graph = studio.getActiveGraph();
      graph.edges.push(
        { id: 'e4', fromNodeId: 'node_dlg', fromPortId: 'out', toNodeId: cam.id },
        { id: 'e5', fromNodeId: cam.id, fromPortId: 'out', toNodeId: pause.id }
      );
      studio.render();
    })()`);

    // Trigger Multi-File Export via UI button!
    await cdp.eval(`window.__renpyStudio.exportGraph()`);

    // Wait for game/ve_generated/10_ve_story_start.rpy to appear on disk
    const storyPath = path.join(gameDir, "ve_generated", "10_ve_story_start.rpy");
    const defsPath = path.join(gameDir, "ve_generated", "01_ve_definitions.rpy");
    await waitFor(() => fs.existsSync(storyPath) && fs.existsSync(defsPath), 6000);

    const defsText = fs.readFileSync(defsPath, "utf-8");
    const storyText = fs.readFileSync(storyPath, "utf-8");

    assert.ok(defsText.includes("transform hero_stage_demo:"), `Missing transform def:\n${defsText}`);
    assert.ok(defsText.includes("BrightnessMatrix(") && defsText.includes('TintMatrix("#ffeed4")'), `Missing matrixcolor:\n${defsText}`);
    assert.ok(storyText.includes("show eileen happy at left, hero_stage_demo"), `Missing show at transform:\n${storyText}`);
    assert.ok(storyText.includes("camera:") && storyText.includes("perspective True") && storyText.includes("zoom 1.15"), `Missing camera:\n${storyText}`);
    assert.ok(storyText.includes("window hide") && storyText.includes("pause 1.0"), `Missing pause:\n${storyText}`);
    assert.ok(fs.existsSync(path.join(gameDir, "custom_notes.rpy")), "Handwritten .rpy must remain untouched");

    assert.deepEqual(consoleErrors, [], `Console/JS errors detected:\n${consoleErrors.join("\n")}`);
    assert.deepEqual(failedHttp, [], `Failed HTTP requests:\n${failedHttp.join("\n")}`);

    console.log("ALL_V07_E2E_BROWSER_TESTS_PASSED");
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
