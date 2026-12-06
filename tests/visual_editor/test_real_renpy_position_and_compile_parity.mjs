import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import zlib from "node:zlib";
import { fileURLToPath } from "node:url";

import { computeSpriteRect, normalizeStageTransform } from "../../visual_editor/src/stage/stage_math.js";
import {
  MOTION_PRESETS,
  PARALLEL_TRACK_TEMPLATES,
  WARPER_LIST,
  compileStageMotion,
  convertKeyframesToChannels,
  createParallelTrack,
  evaluateMotionAtTime,
  evaluateWarper,
  generateStageAtlLines,
  normalizeStageMotion,
  upsertChannelKeyframe,
} from "../../visual_editor/src/stage/atl_engine.js";
import {
  PUSHMOVE_MODES,
  QUICK_VFX_PRESETS,
  buildTransitionExpression,
} from "../../visual_editor/src/core/transition_builder.js";
import {
  buildBlinkSequenceSteps,
  formatSingleFrameOrChoiceAtlLines,
} from "../../visual_editor/src/stage/frame_anim_editor.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");
const RENPY_EXE = path.join(ROOT, "renpy_test_runtime", "renpy.exe");

function findChrome() {
  for (const p of [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ]) {
    if (fs.existsSync(p)) return p;
  }
  return null;
}

async function openCdp(port) {
  for (let i = 0; i < 60; i++) {
    try {
      const list = await (await fetch(`http://127.0.0.1:${port}/json/list`)).json();
      const page = list.find((t) => t.type === "page");
      if (page?.webSocketDebuggerUrl) {
        const ws = new WebSocket(page.webSocketDebuggerUrl);
        await new Promise((res, rej) => {
          ws.addEventListener("open", res, { once: true });
          ws.addEventListener("error", rej, { once: true });
        });
        let seq = 0;
        const pending = new Map();
        ws.addEventListener("message", (ev) => {
          const m = JSON.parse(ev.data);
          if (m.id && pending.has(m.id)) {
            const { res, rej } = pending.get(m.id);
            pending.delete(m.id);
            if (m.error) rej(new Error(m.error.message));
            else res(m.result);
          }
        });
        return {
          send(method, params = {}) {
            const id = ++seq;
            return new Promise((res, rej) => {
              pending.set(id, { res, rej });
              ws.send(JSON.stringify({ id, method, params }));
            });
          },
          async evalJson(expr) {
            const r = await this.send("Runtime.evaluate", {
              expression: `(async () => { ${expr} })()`,
              awaitPromise: true,
              returnByValue: true,
            });
            if (r.exceptionDetails) {
              throw new Error(r.exceptionDetails.exception?.description || r.exceptionDetails.text);
            }
            return r.result?.value;
          },
          close() { ws.close(); },
        };
      }
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error("CDP timeout");
}

function runRenpy(args, envExtra = {}) {
  return new Promise((resolve) => {
    const p = spawn(RENPY_EXE, args, {
      env: { ...process.env, SDL_VIDEODRIVER: "dummy", SDL_AUDIODRIVER: "dummy", ...envExtra },
      stdio: ["ignore", "pipe", "pipe"],
    });
    let out = "", err = "";
    p.stdout.on("data", (d) => (out += d.toString()));
    p.stderr.on("data", (d) => (err += d.toString()));
    p.on("exit", (code) => resolve({ code, out, err }));
  });
}

function rotatedRectBBox(rect) {
  const rad = ((rect.rotate || 0) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);
  const ox = rect.anchorStageX;
  const oy = rect.anchorStageY;
  const corners = [
    [-rect.anchorLocalX, -rect.anchorLocalY],
    [rect.width - rect.anchorLocalX, -rect.anchorLocalY],
    [rect.width - rect.anchorLocalX, rect.height - rect.anchorLocalY],
    [-rect.anchorLocalX, rect.height - rect.anchorLocalY],
  ].map(([rx, ry]) => [
    ox + rx * cos - ry * sin,
    oy + rx * sin + ry * cos,
  ]);
  const xs = corners.map((c) => c[0]);
  const ys = corners.map((c) => c[1]);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

function applyCameraToSpriteBBox(spriteRect, camT, W, H) {
  const ax = camT.xanchor * W;
  const ay = camT.yanchor * H;
  const tx = (camT.coordMode === "pixel" ? camT.xpos : camT.xpos * W) + (camT.xoffset || 0);
  const ty = (camT.coordMode === "pixel" ? camT.ypos : camT.ypos * H) + (camT.yoffset || 0);
  const sx = (camT.zoom ?? 1) * (camT.xzoom ?? 1);
  const sy = (camT.zoom ?? 1) * (camT.yzoom ?? 1);
  const rad = ((camT.rotate || 0) * Math.PI) / 180;
  const cos = Math.cos(rad);
  const sin = Math.sin(rad);

  const pts = [
    [spriteRect.left, spriteRect.top],
    [spriteRect.left + spriteRect.width, spriteRect.top],
    [spriteRect.left + spriteRect.width, spriteRect.top + spriteRect.height],
    [spriteRect.left, spriteRect.top + spriteRect.height],
  ].map(([px, py]) => {
    const dx = (px - ax) * sx;
    const dy = (py - ay) * sy;
    return [
      tx + dx * cos - dy * sin,
      ty + dx * sin + dy * cos,
    ];
  });
  const xs = pts.map((p) => p[0]);
  const ys = pts.map((p) => p[1]);
  return {
    left: Math.min(...xs),
    top: Math.min(...ys),
    width: Math.max(...xs) - Math.min(...xs),
    height: Math.max(...ys) - Math.min(...ys),
  };
}

function assertClose(actual, expected, tol, label) {
  const diff = Math.abs(actual - expected);
  assert.ok(
    diff <= tol,
    `${label}: expected ${expected.toFixed(2)}, got ${actual.toFixed(2)} (diff ${diff.toFixed(2)}px > ${tol}px)`,
  );
}

function makeSolidPng(width, height, rgb = [128, 128, 128]) {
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
  ihdr[8] = 8;
  ihdr[9] = 2;
  const rows = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 3);
    row[0] = 0;
    for (let x = 0; x < width; x++) {
      row[1 + x * 3] = rgb[0] === -1 ? Math.floor((x / width) * 255) : rgb[0];
      row[2 + x * 3] = rgb[1] === -1 ? Math.floor((x / width) * 255) : rgb[1];
      row[3 + x * 3] = rgb[2] === -1 ? Math.floor((x / width) * 255) : rgb[2];
    }
    rows.push(row);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk("IHDR", ihdr),
    chunk("IDAT", zlib.deflateSync(Buffer.concat(rows))),
    chunk("IEND", Buffer.alloc(0)),
  ]);
}

const chromeExe = findChrome();
if (!chromeExe || !fs.existsSync(RENPY_EXE)) {
  console.log("SKIPPED_REAL_RENPY_PARITY (Chrome/Edge or renpy.exe not available)");
  process.exit(0);
}

const tmpDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve-real-parity-"));
const projDir = path.join(tmpDir, "showcase");
fs.cpSync(path.join(ROOT, "examples", "visual_editor_showcase"), projDir, { recursive: true });

// 1. Verify ATL generator outputs for rotation (`transform_anchor True`) and camera (`xpos/ypos/xanchor/yanchor`)
const stageCases = [
  { id: "rel_custom", t: { enabled: true, coordMode: "relative", xpos: 0.285, ypos: 0.92, xanchor: 0.5, yanchor: 1.0 } },
  { id: "px_topleft", t: { enabled: true, coordMode: "pixel", xpos: 320, ypos: 180, xanchor: 0.0, yanchor: 0.0 } },
  { id: "offsets", t: { enabled: true, coordMode: "relative", xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, xoffset: -75, yoffset: 40 } },
  { id: "zoom_1_35", t: { enabled: true, coordMode: "relative", xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, zoom: 1.35 } },
  { id: "mirror_neg1", t: { enabled: true, coordMode: "relative", xpos: 0.35, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, xzoom: -1.0 } },
  { id: "nonuniform", t: { enabled: true, coordMode: "relative", xpos: 0.6, ypos: 0.9, xanchor: 0.5, yanchor: 1.0, xzoom: 0.8, yzoom: 1.25 } },
  { id: "rotate25_feet", t: { enabled: true, coordMode: "relative", xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, rotate: 25 } },
  { id: "rotate_neg30_zoom", t: { enabled: true, coordMode: "relative", xpos: 0.35, ypos: 0.95, xanchor: 0.5, yanchor: 1.0, zoom: 1.15, rotate: -30 } },
];

const camCases = [
  { id: "cam_zoom_center", t: { enabled: true, coordMode: "relative", xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5, zoom: 1.4 } },
  { id: "cam_pan_zoom", t: { enabled: true, coordMode: "relative", xpos: 0.35, ypos: 0.6, xanchor: 0.5, yanchor: 0.5, zoom: 1.5 } },
  { id: "cam_offset_zoom", t: { enabled: true, coordMode: "relative", xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5, xoffset: 120, yoffset: -80, zoom: 1.2 } },
  { id: "cam_rotate_zoom", t: { enabled: true, coordMode: "relative", xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5, zoom: 1.2, rotate: 8 } },
];

for (const c of stageCases.filter((x) => x.t.rotate)) {
  const lines = generateStageAtlLines(c.t, null, { isCamera: false });
  assert.ok(lines.includes("transform_anchor True"), `Expected transform_anchor True for rotated sprite ${c.id}`);
}
for (const c of camCases) {
  const lines = generateStageAtlLines(c.t, null, { isCamera: true });
  assert.ok(lines.some((l) => l.includes("xanchor") && l.includes("xpos")), `Expected explicit anchor & pos for camera ${c.id}: ${lines.join(" | ")}`);
  if (c.t.rotate) {
    assert.ok(lines.includes("transform_anchor True"), `Expected transform_anchor True for rotated camera ${c.id}`);
  }
}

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

const bridge = spawn("python", ["-u", "-c", bridgeScript], { cwd: ROOT, stdio: ["ignore", "pipe", "pipe"] });
try {
  const info = await new Promise((resolve, reject) => {
    let buf = "";
    bridge.stdout.on("data", (d) => {
      buf += d.toString();
      const idx = buf.indexOf("\n");
      if (idx >= 0) resolve(JSON.parse(buf.slice(0, idx)));
    });
    bridge.stderr.on("data", (d) => process.stderr.write(d));
    bridge.on("exit", (code) => reject(new Error(`Bridge exited ${code}`)));
  });

  const cdpPort = 19480 + Math.floor(Math.random() * 150);
  const baseQuery = `project=${encodeURIComponent(projDir)}&bridge=${encodeURIComponent(info.url)}&token=${encodeURIComponent(info.token)}`;
  const mainUrl = `${info.url}editor/index.html?${baseQuery}`;
  const guiUrl = `${info.url}editor/gui_editor.html?${baseQuery}`;

  const chrome = spawn(chromeExe, [
    "--headless=new",
    "--disable-gpu",
    "--no-sandbox",
    "--window-size=1440,920",
    `--user-data-dir=${path.join(tmpDir, "profile")}`,
    `--remote-debugging-port=${cdpPort}`,
    "about:blank",
  ], { stdio: "ignore" });

  try {
    const cdp = await openCdp(cdpPort);

    // 2. Browser GUI Editor audit: all 6 templates + centered modal + tag screen + official drag parity!
    await cdp.send("Page.navigate", { url: guiUrl });
    await new Promise((r) => setTimeout(r, 2000));

    const guiBrowser = await cdp.evalJson(`
      const studio = window.__guiStudio;
      const wb = window.__guiWorkbench;
      const unified = wb.getStudio();
      const tplIds = ["status_hud", "character_card", "inventory_grid", "chapter_banner", "quick_bar", "blank"];
      const templates = [];
      for (const tid of tplIds) {
        wb.createFromTemplate(tid);
        await new Promise((r) => setTimeout(r, 100));
        const scr = studio.getState().gui.screens.at(-1);
        const stageB = unified.overlayLayerEl.getBoundingClientRect();
        const rootWidget = document.querySelector("[data-sb-widget-id]");
        let domRect = null;
        if (rootWidget) {
          const rb = rootWidget.getBoundingClientRect();
          domRect = {
            left: Math.round((rb.left - stageB.left) / unified.fitScale),
            top: Math.round((rb.top - stageB.top) / unified.fitScale),
            width: Math.round(rb.width / unified.fitScale),
            height: Math.round(rb.height / unified.fitScale),
          };
        }
        templates.push({ templateId: tid, screenName: scr.name, domRect });
      }

      // Create an aligned modal with tag "menu" (tests unquoted tag compilation + xalign/yalign 0.5 centering + drag!)
      wb.createFromTemplate("blank");
      await new Promise((r) => setTimeout(r, 80));
      const modalScr = studio.getState().gui.screens.at(-1);
      modalScr.name = "ve_test_aligned";
      modalScr.tag = "menu";
      modalScr.nodes = [{
        id: "n_aligned",
        type: "frame",
        title: "Aligned Modal",
        propertiesExpression: "xalign 0.5\\nyalign 0.5\\nxsize 500\\nysize 300",
        children: [],
      }];
      unified.selectCustomScreen(modalScr.id);
      await new Promise((r) => setTimeout(r, 120));
      const alignedEl = document.querySelector('[data-sb-widget-id="n_aligned"]');
      const stageB1 = unified.overlayLayerEl.getBoundingClientRect();
      const rb1 = alignedEl.getBoundingClientRect();
      const alignedBefore = {
        left: Math.round((rb1.left - stageB1.left) / unified.fitScale),
        top: Math.round((rb1.top - stageB1.top) / unified.fitScale),
        width: Math.round(rb1.width / unified.fitScale),
        height: Math.round(rb1.height / unified.fitScale),
      };

      // Drag the aligned modal by (+60, -40) logical px
      const dragScr = studio.getState().gui.screens.at(-1);
      wb.createFromTemplate("blank");
      await new Promise((r) => setTimeout(r, 60));
      const draggedScr = studio.getState().gui.screens.at(-1);
      draggedScr.name = "ve_test_dragged";
      draggedScr.nodes = [{
        id: "n_dragged",
        type: "frame",
        title: "Dragged Modal",
        propertiesExpression: "xalign 0.5\\nyalign 0.5\\nxsize 500\\nysize 300",
        children: [],
      }];
      unified.selectCustomScreen(draggedScr.id);
      await new Promise((r) => setTimeout(r, 100));
      const dragEl = document.querySelector('[data-sb-widget-id="n_dragged"]');
      const db = dragEl.getBoundingClientRect();
      dragEl.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: db.left + 20, clientY: db.top + 20 }));
      window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: db.left + 20 + 60 * unified.fitScale, clientY: db.top + 20 - 40 * unified.fitScale }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      await new Promise((r) => setTimeout(r, 100));
      const dragElAfter = document.querySelector('[data-sb-widget-id="n_dragged"]');
      const stageB2 = unified.overlayLayerEl.getBoundingClientRect();
      const db2 = dragElAfter.getBoundingClientRect();
      const draggedAfter = {
        left: Math.round((db2.left - stageB2.left) / unified.fitScale),
        top: Math.round((db2.top - stageB2.top) / unified.fitScale),
        width: Math.round(db2.width / unified.fitScale),
        height: Math.round(db2.height / unified.fitScale),
        props: draggedScr.nodes[0].propertiesExpression,
      };

      // Official screen test: namebox with name_xalign=0.5 & dialogue_text with dialogue_text_xalign=0.5
      unified.selectOfficialScreen("say");
      await new Promise((r) => setTimeout(r, 100));
      const vars = studio.getState().gui.guiVariables;
      const setVar = (n, v) => {
        const it = vars.find((x) => x.name === n);
        if (it) it.value = v; else vars.push({ id: "v_" + n, name: n, value: v });
      };
      setVar("name_xpos", "600");
      setVar("name_xalign", "0.5");
      setVar("dialogue_xpos", "960");
      setVar("dialogue_text_xalign", "0.5");
      unified.render();
      await new Promise((r) => setTimeout(r, 100));
      const stageSay = unified.overlayLayerEl.getBoundingClientRect();
      const dlgEl = document.querySelector('[data-gui-el="dialogue_text"]');
      const dlgLeft = Math.round((dlgEl.getBoundingClientRect().left - stageSay.left) / unified.fitScale);
      const nbBox = document.querySelector('[data-vc-box-id="namebox"]');
      const nbRect = nbBox.getBoundingClientRect();
      nbBox.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: nbRect.left + 10, clientY: nbRect.top + 10 }));
      window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: nbRect.left + 10 + 10 * unified.fitScale, clientY: nbRect.top + 10 }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      const afterNameX = Number((studio.getState().gui.guiVariables.find((v) => v.name === "name_xpos") || {}).value);

      // Drag dialogue_text (+15px) while dialogue_text_xalign=0.5!
      const dlgBox = document.querySelector('[data-vc-box-id="dialogue_text"]');
      const dRect = dlgBox.getBoundingClientRect();
      dlgBox.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, clientX: dRect.left + 10, clientY: dRect.top + 10 }));
      window.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: dRect.left + 10 + 15 * unified.fitScale, clientY: dRect.top + 10 }));
      window.dispatchEvent(new PointerEvent("pointerup", { bubbles: true }));
      const afterDlgX = Number((studio.getState().gui.guiVariables.find((v) => v.name === "dialogue_xpos") || {}).value);

      // Export 02_ve_gui.rpy!
      await wb.exportGuiDirectly();
      return {
        stageW: unified.stageW,
        stageH: unified.stageH,
        templates,
        alignedBefore,
        draggedAfter,
        dlgLeft,
        afterNameX,
        afterDlgX,
      };
    `);

    // Assert official drag fixes (zero teleport!)
    assertClose(guiBrowser.afterNameX, 610, 1, "namebox drag with name_xalign=0.5");
    assertClose(guiBrowser.afterDlgX, 975, 1, "dialogue_text drag with dialogue_text_xalign=0.5");
    assertClose(guiBrowser.dlgLeft, 960 - Math.round(744 * (guiBrowser.stageW / 1280) * 0.5), 2, "dialogue_text centered left");
    assertClose(guiBrowser.alignedBefore.left, (guiBrowser.stageW - 500) / 2, 1, "aligned modal left");
    assertClose(guiBrowser.alignedBefore.top, (guiBrowser.stageH - 300) / 2, 1, "aligned modal top");
    assert.ok(!guiBrowser.draggedAfter.props.includes("xalign"), "Expected xalign stripped after drag");
    assert.ok(!guiBrowser.draggedAfter.props.includes("yalign"), "Expected yalign stripped after drag");

    // 3. Main Editor audit: multi-file export (bubble retain=True, bubble without image, no fallback confirm clobber)
    await cdp.send("Page.navigate", { url: mainUrl });
    await new Promise((r) => setTimeout(r, 1800));
    const mainCheck = await cdp.evalJson(`
      const api = window.__renpyStudio;
      const st = api.getState();
      // Add a kind=bubble character with empty image tag to verify auto-fallback prevents startup crash!
      st.characters.push({ id: "b_noimg", name: "Ghost", kind: "bubble", retain: true, image: "", whoColor: "#cccccc", whatColor: "", voiceTag: "", dynamic: false });
      const payload = api.getExportPayload();
      const guiArt = (payload.artifacts || []).find((a) => a.path.includes("02_ve_gui.rpy"));
      const defArt = (payload.artifacts || []).find((a) => a.path.includes("01_ve_definitions.rpy"));
      const storyArt = (payload.artifacts || []).find((a) => a.path.includes("10_ve_story_start.rpy"));
      return {
        hasFallbackConfirm: Boolean(guiArt?.code?.includes("screen confirm(")),
        bubbleNoImgHasImageArg: Boolean(defArt?.code?.includes('image="b_noimg"')),
        storyHasBubbleDbUpdate: Boolean(storyArt?.code?.includes('python_dict.update(bubble.db["ve_bubble_label_start_n_bubble"]')),
        storyHasBubbleSayId: Boolean(storyArt?.code?.includes("id ve_bubble_label_start_n_bubble")),
      };
    `);
    assert.equal(mainCheck.hasFallbackConfirm, false, "Must NOT overwrite project's screen confirm when legacy GUI not taken over");
    assert.equal(mainCheck.bubbleNoImgHasImageArg, true, "BubbleCharacter without image must auto-emit image='<id>'");
    assert.equal(mainCheck.storyHasBubbleDbUpdate, true, "Bubble dialogue must emit bubble.db python_dict.update for retain=True + rollback parity");
    assert.equal(mainCheck.storyHasBubbleSayId, true, "Bubble dialogue must emit deterministic say id");

    cdp.close();

    // 4. Write ATL transforms from OUR real `generateStageAtlLines` into a probe .rpy and run REAL Ren'Py 8.5.2!
    fs.writeFileSync(path.join(projDir, "game", "images", "ve_wipe_mask.png"), makeSolidPng(128, 128, [-1, -1, -1]));
    fs.writeFileSync(path.join(projDir, "game", "images", "ve_blink_open.png"), makeSolidPng(400, 800, [200, 120, 100]));
    fs.writeFileSync(path.join(projDir, "game", "images", "ve_blink_half.png"), makeSolidPng(400, 800, [180, 120, 120]));
    fs.writeFileSync(path.join(projDir, "game", "images", "ve_blink_closed.png"), makeSolidPng(400, 800, [160, 100, 140]));

    const cropCases = [
      { id: "crop_cutin", t: normalizeStageTransform({ enabled: true, xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, crop: { x: 0.0, y: 0.14, w: 1.0, h: 0.42 } }) },
      { id: "crop_cutin_zoom", t: normalizeStageTransform({ enabled: true, xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, zoom: 1.5, crop: { x: 0.0, y: 0.14, w: 1.0, h: 0.42 } }) },
      { id: "crop_custom_anchor", t: normalizeStageTransform({ enabled: true, xpos: 0.3, ypos: 0.6, xanchor: 0.25, yanchor: 0.75, zoom: 1.2, crop: { x: 0.1, y: 0.2, w: 0.7, h: 0.5 } }) },
    ];
    const blendModes = ["normal", "add", "multiply", "min", "max"];
    const v10AtlCases = [];
    const addV10Atl = (id, baseRaw, motionRaw, { isCamera = false, sampleTimes = [0.0, 0.25, 0.5, 1.0] } = {}) => {
      const tNorm = normalizeStageTransform(baseRaw, isCamera ? "truecenter" : "center");
      const mNorm = normalizeStageMotion(motionRaw);
      const lines = generateStageAtlLines(tNorm, mNorm, { isCamera });
      v10AtlCases.push({ id, lines, isCamera, sampleTimes, tNorm, mNorm });
    };

    for (const blend of blendModes) {
      addV10Atl(`blend_${blend}`, { enabled: true, xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, blend, alpha: 0.85 }, null, { sampleTimes: [0.0] });
    }
    addV10Atl("sepia_partial", { enabled: true, xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, matrixcolor: { sepia: 0.75, brightness: -0.05 } }, null, { sampleTimes: [0.0] });
    addV10Atl("sepia_full", { enabled: true, xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, matrixcolor: { sepia: 1.0 } }, null, { sampleTimes: [0.0] });

    // Multi-channel NLE + repeat 3 + infinite repeat + sepia + blur + crop + blend
    const multiChBase = normalizeStageTransform({ enabled: true, xpos: 0.3, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, blend: "add" });
    const multiChMotion = normalizeStageMotion({ mode: "channels", repeatCount: 3 });
    upsertChannelKeyframe(multiChMotion, "position", 0, { xpos: 0.2, ypos: 1.0 });
    upsertChannelKeyframe(multiChMotion, "position", 0.6, { xpos: 0.7, ypos: 0.9 }, { warper: "easein_back" });
    upsertChannelKeyframe(multiChMotion, "scale", 0, { zoom: 1.0, xzoom: 1.0, yzoom: 1.0 });
    upsertChannelKeyframe(multiChMotion, "scale", 0.8, { zoom: 1.3, xzoom: -1.0, yzoom: 1.0 }, { warper: "easein_cubic" });
    upsertChannelKeyframe(multiChMotion, "rotate", 0, { rotate: 0 });
    upsertChannelKeyframe(multiChMotion, "rotate", 0.5, { rotate: 15 }, { warper: "ease" });
    upsertChannelKeyframe(multiChMotion, "opacity", 0, { alpha: 0.2 });
    upsertChannelKeyframe(multiChMotion, "opacity", 0.4, { alpha: 1.0 }, { warper: "linear" });
    upsertChannelKeyframe(multiChMotion, "blur", 0, { blur: 10.0 });
    upsertChannelKeyframe(multiChMotion, "blur", 0.7, { blur: 0.0 }, { warper: "easein_quad" });
    upsertChannelKeyframe(multiChMotion, "crop", 0, { crop: { x: 0, y: 0.14, w: 1, h: 0.42 } });
    upsertChannelKeyframe(multiChMotion, "crop", 0.5, { crop: null }, { warper: "easein_cubic" });
    upsertChannelKeyframe(multiChMotion, "color", 0, { matrixcolor: { brightness: -0.2, saturation: 0.7, contrast: 1.1, sepia: 0.5, tint: "#ffeed4" } });
    upsertChannelKeyframe(multiChMotion, "color", 0.6, { matrixcolor: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: "#ffffff" } }, { warper: "ease" });
    addV10Atl("multi_ch_repeat3", multiChBase, multiChMotion, { sampleTimes: [0.0, 0.3, 0.6, 0.8, 1.2] });

    const multiChInf = structuredClone(multiChMotion);
    multiChInf.repeat = true;
    multiChInf.repeatCount = 0;
    addV10Atl("multi_ch_repeat_inf", multiChBase, multiChInf, { sampleTimes: [0.0, 0.4, 1.2] });

    // Bézier knot motion paths (both relative and pixel)
    const bezRelM = normalizeStageMotion({ mode: "channels" });
    upsertChannelKeyframe(bezRelM, "position", 0, { xpos: 0.2, ypos: 0.9 });
    upsertChannelKeyframe(bezRelM, "position", 0.8, { xpos: 0.8, ypos: 0.9 }, { warper: "linear", knot: { x: 0.5, y: 0.3 } });
    addV10Atl("bezier_rel", { enabled: true, coordMode: "relative", xpos: 0.2, ypos: 0.9, xanchor: 0.5, yanchor: 1.0 }, bezRelM, { sampleTimes: [0.0, 0.4, 0.8] });

    const bezPxM = normalizeStageMotion({ mode: "channels" });
    upsertChannelKeyframe(bezPxM, "position", 0, { xpos: 384, ypos: 972 });
    upsertChannelKeyframe(bezPxM, "position", 0.8, { xpos: 1536, ypos: 972 }, { warper: "linear", knot: { x: 960, y: 324 } });
    addV10Atl("bezier_px", { enabled: true, coordMode: "pixel", xpos: 384, ypos: 972, xanchor: 0.5, yanchor: 1.0 }, bezPxM, { sampleTimes: [0.0, 0.4, 0.8] });

    // All 6 parallel track templates & all 18 motion presets via convertKeyframesToChannels
    for (const tpl of PARALLEL_TRACK_TEMPLATES) {
      const b = normalizeStageTransform({ enabled: true, xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0 });
      const m = normalizeStageMotion({ mode: "channels" });
      upsertChannelKeyframe(m, "position", 0, { xpos: 0.3, ypos: 1.0 });
      upsertChannelKeyframe(m, "position", 0.5, { xpos: 0.5, ypos: 1.0 });
      m.parallelTracks.push(createParallelTrack(0, tpl.build(b)));
      addV10Atl(`parallel_${tpl.id}`, b, m, { sampleTimes: [0.0, 0.3, 1.0] });
    }
    for (const preset of MOTION_PRESETS) {
      const isCam = preset.scope === "camera";
      const b = normalizeStageTransform({ enabled: true }, isCam ? "truecenter" : "center");
      const built = preset.build(b, { duration: preset.defaultDuration, intensity: 1.0, warper: preset.defaultWarper });
      const m = normalizeStageMotion({
        mode: "channels",
        presetId: preset.id,
        channels: convertKeyframesToChannels(built.keyframes, b),
        repeat: Boolean(built.repeat),
      });
      addV10Atl(`preset_${preset.id}`, b, m, { isCamera: isCam, sampleTimes: [0.0, 0.2, 0.5, 1.0] });
    }

    // All Custom Transitions & Screen VFX
    const transitionCases = [
      ...QUICK_VFX_PRESETS.map((q) => ({ id: `vfx_${q.id}`, expr: buildTransitionExpression({ transitionMode: "custom", transitionCustom: q.custom }) })),
      { id: "img_dissolve", expr: buildTransitionExpression({ transitionMode: "custom", transitionCustom: { type: "ImageDissolve", duration: 0.6, maskImage: "images/ve_wipe_mask.png", ramplen: 24, reverse: false } }) },
      { id: "img_dissolve_rev", expr: buildTransitionExpression({ transitionMode: "custom", transitionCustom: { type: "ImageDissolve", duration: 0.6, maskImage: "images/ve_wipe_mask.png", ramplen: 16, reverse: true } }) },
      { id: "move_trans", expr: buildTransitionExpression({ transitionMode: "custom", transitionCustom: { type: "MoveTransition", duration: 0.5 } }) },
      ...["wiperight", "irisout", "slideawayleft"].map((cm) => ({ id: `cropmove_${cm}`, expr: buildTransitionExpression({ transitionMode: "custom", transitionCustom: { type: "CropMove", duration: 0.4, mode: cm } }) })),
      ...PUSHMOVE_MODES.map((pm) => ({ id: `pushmove_${pm}`, expr: buildTransitionExpression({ transitionMode: "custom", transitionCustom: { type: "PushMove", duration: 0.4, pushMode: pm } }) })),
    ];

    // Frame-sequence & Random Blink Image ATL
    const blinkAtlLines = [];
    for (const s of buildBlinkSequenceSteps({
      openImage: "images/ve_blink_open.png",
      halfImage: "images/ve_blink_half.png",
      closedImage: "images/ve_blink_closed.png",
      minPause: 2.0,
      midPause: 3.5,
      maxPause: 5.0,
      halfDuration: 0.06,
      closedDuration: 0.12,
      repeat: true,
    })) {
      blinkAtlLines.push(...(s.type === "repeat" ? ["    repeat"] : formatSingleFrameOrChoiceAtlLines(s)));
    }
    const dissolveFrameLines = [
      ...formatSingleFrameOrChoiceAtlLines({ type: "frame", image: "images/ve_blink_open.png", duration: "0.2", transition: "dissolve", transitionDuration: "0.1" }),
      ...formatSingleFrameOrChoiceAtlLines({ type: "frame", image: "images/ve_blink_closed.png", duration: "0.2", transition: "dissolve", transitionDuration: "0.1" }),
      "    repeat",
    ];

    const inlineSpriteLines = generateStageAtlLines(multiChBase, multiChMotion, { isCamera: false });
    const inlineCamBase = normalizeStageTransform({ enabled: true, perspective: true, zpos: -120, zoom: 1.15 }, "truecenter");
    const inlineCamMotion = normalizeStageMotion({ mode: "channels" });
    upsertChannelKeyframe(inlineCamMotion, "position", 0, { xpos: 0.5, ypos: 0.5, zpos: 0 });
    upsertChannelKeyframe(inlineCamMotion, "position", 0.6, { xpos: 0.45, ypos: 0.48, zpos: -120 }, { warper: "easein_cubic" });
    upsertChannelKeyframe(inlineCamMotion, "blur", 0, { blur: 6.0 });
    upsertChannelKeyframe(inlineCamMotion, "blur", 0.6, { blur: 0.0 }, { warper: "easein_quad" });
    const inlineCamLines = generateStageAtlLines(inlineCamBase, inlineCamMotion, { isCamera: true });

    const atlDefs = [
      ...stageCases.map((c) => {
        const lines = generateStageAtlLines(c.t, null, { isCamera: false });
        return `transform ve_test_${c.id}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
      }),
      ...camCases.map((c) => {
        const lines = generateStageAtlLines(c.t, null, { isCamera: true });
        return `transform ve_test_${c.id}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
      }),
      ...cropCases.map((c) => {
        const lines = generateStageAtlLines(c.t, null, { isCamera: false });
        return `transform ve_test_${c.id}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
      }),
      ...v10AtlCases.map((c) => {
        const body = c.lines.length ? c.lines.map((l) => `    ${l}`).join("\n") : "    subpixel True";
        return `transform ve_v10_${c.id}:\n${body}`;
      }),
    ].join("\n\n");

    const transDefs = transitionCases.map((tc) => `define ve_tr_${tc.id} = ${tc.expr}`).join("\n");

    const screenNamesToMeasure = [
      ...guiBrowser.templates.filter((t) => t.domRect).map((t) => t.screenName),
      "ve_test_aligned",
      "ve_test_dragged",
    ];

    const probeRpy = `
${atlDefs}

${transDefs}

image ve_audit_blink:
${blinkAtlLines.join("\n")}

image ve_audit_frames:
${dissolveFrameLines.join("\n")}

define ve_audit_b_noimg = Character(_("Ghost"), kind=bubble, retain=True, image="ve_audit_b_noimg")

label ve_audit_inline_blocks:
    camera:
        perspective True
${inlineCamLines.map((l) => `        ${l}`).join("\n")}
    show ve_audit_blink:
${inlineSpriteLines.map((l) => `        ${l}`).join("\n")}
    with ve_tr_vfx_white_flash
    return

init 999 python:
    import json, os, traceback

    def _bbox(r, ox=0.0, oy=0.0):
        def walk(node):
            children = getattr(node, "children", None) or []
            if (getattr(node, "xclipping", False) or getattr(node, "yclipping", False)) and hasattr(node, "width") and hasattr(node, "height"):
                w, h = float(node.width), float(node.height)
                return [(0.0, 0.0), (w, 0.0), (w, h), (0.0, h)]
            if not children:
                if hasattr(node, "width") and hasattr(node, "height"):
                    w, h = float(node.width), float(node.height)
                elif hasattr(node, "get_size"):
                    w, h = [float(v) for v in node.get_size()]
                else:
                    return []
                return [(0.0, 0.0), (w, 0.0), (w, h), (0.0, h)]
            rev = getattr(node, "reverse", None)
            pts = []
            for ch, cx, cy, _, _ in children:
                for px, py in walk(ch):
                    tx, ty = rev.transform(px, py) if rev is not None else (px, py)
                    pts.append((tx + float(cx), ty + float(cy)))
            return pts
        pts = walk(r)
        xs = [ox + p[0] for p in pts]
        ys = [oy + p[1] for p in pts]
        return {"left": min(xs), "top": min(ys), "width": max(xs) - min(xs), "height": max(ys) - min(ys)}

    def _ve_parity_probe():
        renpy.game.log = renpy.python.RollbackLog()
        renpy.game.contexts = [renpy.execution.Context(True)]
        renpy.game.context().init_phase = False
        renpy.translation.change_language(None, force=True)
        if renpy.display.draw is None:
            renpy.display.interface.start()

        W, H = config.screen_width, config.screen_height
        nat_w, nat_h = 400, 800
        v10_errors = []

        stage_out = {}
        for cid in ${JSON.stringify(stageCases.map((c) => c.id))}:
            tf = globals()["ve_test_" + cid]
            root = Fixed(At(Solid("#fff", xsize=nat_w, ysize=nat_h), tf), xsize=W, ysize=H)
            ren = renpy.display.render.render(root, W, H, 0, 0)
            c_ren, cx, cy, _, _ = ren.children[0]
            stage_out[cid] = _bbox(c_ren, float(cx), float(cy))

        crop_out = {}
        for cid in ${JSON.stringify(cropCases.map((c) => c.id))}:
            tf = globals()["ve_test_" + cid]
            root = Fixed(At(Solid("#fff", xsize=nat_w, ysize=nat_h), tf), xsize=W, ysize=H)
            ren = renpy.display.render.render(root, W, H, 0, 0)
            c_ren, cx, cy, _, _ = ren.children[0]
            crop_out[cid] = _bbox(c_ren, float(cx), float(cy))

        cam_out = {}
        for cid in ${JSON.stringify(camCases.map((c) => c.id))}:
            tf = globals()["ve_test_" + cid]
            layer = Fixed(At(Solid("#fff", xsize=nat_w, ysize=nat_h), center), xsize=W, ysize=H)
            root = Fixed(At(layer, tf), xsize=W, ysize=H)
            ren = renpy.display.render.render(root, W, H, 0, 0)
            cam_out[cid] = _bbox(ren)

        v10_atl_out = {}
        for spec in json.loads(${JSON.stringify(JSON.stringify(v10AtlCases.map((c) => ({ id: c.id, isCamera: c.isCamera, sampleTimes: c.sampleTimes }))))}):
            cid = spec["id"]
            tf = globals()["ve_v10_" + cid]
            v10_atl_out[cid] = {}
            try:
                child = Solid("#ff8844", xsize=nat_w, ysize=nat_h)
                if spec["isCamera"]:
                    layer = Fixed(At(child, center), xsize=W, ysize=H)
                    root = Fixed(At(layer, tf), xsize=W, ysize=H)
                else:
                    root = Fixed(At(child, tf), xsize=W, ysize=H)
                ren0 = renpy.display.render.render(root, W, H, 0.0, 0.0)
                for st in spec["sampleTimes"]:
                    ren = ren0 if float(st) == 0.0 else renpy.display.render.render(root, W, H, float(st), float(st))
                    c_node = ren.children[0][0] if (not spec["isCamera"] and ren.children) else ren
                    box = _bbox(c_node, float(ren.children[0][1]), float(ren.children[0][2])) if (not spec["isCamera"] and ren.children) else _bbox(ren)
                    blend_val = None
                    if not spec["isCamera"] and root.children:
                        st_obj = getattr(root.children[0], "state", None)
                        blend_val = getattr(st_obj, "blend", None) if st_obj is not None else None
                    v10_atl_out[cid][str(st)] = {"ok": True, "box": box, "blend": blend_val}
            except Exception as ex:
                v10_errors.append({"kind": "atl", "id": cid, "error": traceback.format_exc()})

        warper_out = {}
        for wname in ${JSON.stringify(WARPER_LIST)}:
            wfn = renpy.atl.warpers.get(wname)
            if wfn is None:
                v10_errors.append({"kind": "warper", "id": wname, "error": "missing"})
                continue
            warper_out[wname] = {"%.2f" % t: float(wfn(t)) for t in [0.0, 0.15, 0.25, 0.5, 0.75, 0.9, 1.0]}

        old_w = Solid("#223344", xsize=W, ysize=H)
        new_w = Solid("#eeddcc", xsize=W, ysize=H)
        old_layer = Fixed(old_w, xsize=W, ysize=H)
        new_layer = Fixed(new_w, xsize=W, ysize=H)
        trans_ok = {}
        for tid in ${JSON.stringify(transitionCases.map((t) => t.id))}:
            try:
                tr_fn = globals()["ve_tr_" + tid]
                disp = tr_fn(old_widget=old_layer, new_widget=new_layer) if tid == "move_trans" else tr_fn(old_widget=old_w, new_widget=new_w)
                renpy.display.render.render(disp, W, H, 0.0, 0.0)
                renpy.display.render.render(disp, W, H, 0.15, 0.15)
                renpy.display.render.render(disp, W, H, 0.6, 0.6)
                trans_ok[tid] = True
            except Exception:
                v10_errors.append({"kind": "transition", "id": tid, "error": traceback.format_exc()})
                trans_ok[tid] = False

        img_atl_ok = {}
        for img_name in ["ve_audit_blink", "ve_audit_frames"]:
            try:
                d = renpy.display.im.image(img_name)
                for st in [0.0, 0.15, 2.5, 5.5]:
                    renpy.display.render.render(d, W, H, st, st)
                img_atl_ok[img_name] = True
            except Exception:
                v10_errors.append({"kind": "image_atl", "id": img_name, "error": traceback.format_exc()})
                img_atl_ok[img_name] = False

        # Bubble retain=True + config.developer=False + active RollbackLog checkpoint test!
        bubble.tag_properties = {}
        bubble.current_dialogue = []
        orig_dev = config.developer
        config.developer = False
        renpy.game.log.begin(force=True)
        tlid = "ve_bubble_label_start_n_bubble"
        python_dict.update(bubble.db[tlid], {"area": (720, 140, 520, 180), "properties": "bottom_left"})
        captured = []
        orig_super = renpy.character.ADVCharacter.do_show
        orig_get_tlid = renpy.get_translation_identifier
        def spy(self, who, what, multiple=None, extra_properties=None, retain=None):
            captured.append(dict(extra_properties or {}))
            return None
        renpy.character.ADVCharacter.do_show = spy
        renpy.get_translation_identifier = lambda: tlid
        try:
            eb.do_show("Eileen", "Hi", retain=True)
        finally:
            renpy.character.ADVCharacter.do_show = orig_super
            renpy.get_translation_identifier = orig_get_tlid
            config.developer = orig_dev

        # Custom screens
        gui_out = {}
        for sname in ${JSON.stringify(screenNamesToMeasure)}:
            sc = renpy.display.screen.get_screen_variant(sname)
            sd = renpy.display.screen.ScreenDisplayable(sc, None, None, scope={"_args": (), "_kwargs": {}})
            sd.update()
            ren = renpy.display.render.render(sd, W, H, 0, 0)
            first_win = None
            def find_win(r, ax, ay, depth=0):
                nonlocal first_win
                if first_win is not None or depth > 5: return
                for d in (getattr(r, "render_of", None) or []):
                    if depth >= 1 and type(d).__name__ in ("Window", "Frame"):
                        first_win = {"left": ax, "top": ay, "width": float(r.width), "height": float(r.height)}
                        return
                for ch, cx, cy, _, _ in (getattr(r, "children", None) or []):
                    if hasattr(ch, "children"):
                        find_win(ch, ax + float(cx), ay + float(cy), depth + 1)
            find_win(ren, 0.0, 0.0)
            gui_out[sname] = first_win

        with open(os.environ["VE_PARITY_OUT"], "w", encoding="utf-8") as f:
            json.dump({
                "W": W, "H": H,
                "stage": stage_out,
                "crop": crop_out,
                "camera": cam_out,
                "v10_errors": v10_errors,
                "v10_atl": v10_atl_out,
                "warpers": warper_out,
                "transitions_ok": trans_ok,
                "images_ok": img_atl_ok,
                "bubble_retain_dev_false_area": captured[0].get("window_area") if captured else None,
                "gui_custom": gui_out,
            }, f, indent=2)
        return False

    renpy.arguments.register_command("ve_parity_probe", _ve_parity_probe)
`;
    fs.writeFileSync(path.join(projDir, "game", "zz_ve_parity_probe.rpy"), probeRpy, "utf8");

    // 5. Real Ren'Py COMPILE + LINT + GEOMETRY PROBE!
    const compileRes = await runRenpy([projDir, "compile"]);
    assert.equal(compileRes.code, 0, `Real renpy.exe compile FAILED:\n${compileRes.out}\n${compileRes.err}`);

    const lintRes = await runRenpy([projDir, "lint"]);
    assert.equal(lintRes.code, 0, `Real renpy.exe lint FAILED:\n${lintRes.out}\n${lintRes.err}`);
    assert.ok(!lintRes.out.includes("has not been given a parameter list"), `Unexpected parameter-list lint warning:\n${lintRes.out}`);

    const parityOutPath = path.join(tmpDir, "parity.json");
    const probeRes = await runRenpy([projDir, "ve_parity_probe"], { VE_PARITY_OUT: parityOutPath });
    assert.equal(probeRes.code, 0, `Real renpy.exe ve_parity_probe FAILED:\n${probeRes.out}\n${probeRes.err}`);
    const real = JSON.parse(fs.readFileSync(parityOutPath, "utf8"));

    // 6. Assert Stage Sprite 1:1 Pixel Parity (< 0.5px!)
    for (const c of stageCases) {
      const jsRect = computeSpriteRect(c.t, 400, 800, real.W, real.H);
      const jsBox = rotatedRectBBox(jsRect);
      const rBox = real.stage[c.id];
      assertClose(rBox.left, jsBox.left, 0.5, `stage.${c.id}.left`);
      assertClose(rBox.top, jsBox.top, 0.5, `stage.${c.id}.top`);
      assertClose(rBox.width, jsBox.width, 0.5, `stage.${c.id}.width`);
      assertClose(rBox.height, jsBox.height, 0.5, `stage.${c.id}.height`);
    }

    // 7. Assert Camera 1:1 Pixel Parity (< 0.5px!)
    const centerSpriteRect = computeSpriteRect({ coordMode: "relative", xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0 }, 400, 800, real.W, real.H);
    for (const c of camCases) {
      const jsBox = applyCameraToSpriteBBox(centerSpriteRect, c.t, real.W, real.H);
      const rBox = real.camera[c.id];
      assertClose(rBox.left, jsBox.left, 0.5, `camera.${c.id}.left`);
      assertClose(rBox.top, jsBox.top, 0.5, `camera.${c.id}.top`);
      assertClose(rBox.width, jsBox.width, 0.5, `camera.${c.id}.width`);
      assertClose(rBox.height, jsBox.height, 0.5, `camera.${c.id}.height`);
    }

    // 8. Assert Speech Bubble retain=True + config.developer=False exact window_area (ZERO reset to default_area!)
    assert.deepEqual(real.bubble_retain_dev_false_area, [720, 140, 520, 180]);

    // 9. Assert Custom GUI Screens (All Templates + Aligned Modal + Dragged Modal) 1:1 Pixel Parity (<= 1px!)
    for (const tpl of guiBrowser.templates.filter((t) => t.domRect)) {
      const rBox = real.gui_custom[tpl.screenName];
      assert.ok(rBox, `Missing real Ren'Py rect for ${tpl.screenName}`);
      assertClose(rBox.left, tpl.domRect.left, 1.5, `gui.${tpl.screenName}.left`);
      assertClose(rBox.top, tpl.domRect.top, 1.5, `gui.${tpl.screenName}.top`);
      assertClose(rBox.width, tpl.domRect.width, 1.5, `gui.${tpl.screenName}.width`);
      assertClose(rBox.height, tpl.domRect.height, 1.5, `gui.${tpl.screenName}.height`);
    }
    assertClose(real.gui_custom.ve_test_aligned.left, guiBrowser.alignedBefore.left, 1, "gui.ve_test_aligned.left");
    assertClose(real.gui_custom.ve_test_aligned.top, guiBrowser.alignedBefore.top, 1, "gui.ve_test_aligned.top");
    assertClose(real.gui_custom.ve_test_dragged.left, guiBrowser.draggedAfter.left, 1, "gui.ve_test_dragged.left");
    assertClose(real.gui_custom.ve_test_dragged.top, guiBrowser.draggedAfter.top, 1, "gui.ve_test_dragged.top");

    // 10. Assert v1.0 Real-Ren'Py Rendering Parity: 12 Warpers, Crop, 5 Blend Modes, Sepia, Multi-Channel, Bézier Knots, 18 Presets, 6 Parallel Tracks, 17 Transitions, Frame/Blink ATL
    assert.deepEqual(real.v10_errors, [], `v1.0 real Ren'Py render errors:\n${JSON.stringify(real.v10_errors, null, 2)}`);

    for (const wname of WARPER_LIST) {
      for (const t of [0.0, 0.15, 0.25, 0.5, 0.75, 0.9, 1.0]) {
        const jsVal = evaluateWarper(wname, t);
        const rpVal = real.warpers[wname][t.toFixed(2)];
        assert.ok(Number.isFinite(rpVal) && Math.abs(jsVal - rpVal) < 1e-4, `warper.${wname}(${t}): JS=${jsVal} vs RenPy=${rpVal}`);
      }
    }

    for (const c of cropCases) {
      const jsRect = computeSpriteRect(c.t, 400, 800, real.W, real.H);
      const rBox = real.crop[c.id];
      assertClose(rBox.left, jsRect.croppedLeft, 0.5, `crop.${c.id}.left`);
      assertClose(rBox.top, jsRect.croppedTop, 0.5, `crop.${c.id}.top`);
      assertClose(rBox.width, jsRect.croppedWidth, 0.5, `crop.${c.id}.width`);
      assertClose(rBox.height, jsRect.croppedHeight, 0.5, `crop.${c.id}.height`);
    }

    for (const blend of blendModes) {
      const expectedBlend = blend === "normal" ? null : blend;
      assert.equal(real.v10_atl[`blend_${blend}`]?.["0.0"]?.blend ?? real.v10_atl[`blend_${blend}`]?.["0"]?.blend, expectedBlend, `blend_${blend} TransformState.blend`);
    }

    for (const bid of ["bezier_rel", "bezier_px"]) {
      const spec = v10AtlCases.find((c) => c.id === bid);
      const compiled = compileStageMotion(spec.mNorm, spec.tNorm);
      for (const st of [0.0, 0.4, 0.8]) {
        const pose = evaluateMotionAtTime(compiled, spec.tNorm, st);
        const jsRect = computeSpriteRect(pose, 400, 800, real.W, real.H);
        const entry = real.v10_atl[bid][String(st)] || real.v10_atl[bid][st.toFixed(1)];
        const rBox = entry.box;
        assertClose(rBox.left, jsRect.left, 0.5, `${bid}@${st}.left`);
        assertClose(rBox.top, jsRect.top, 0.5, `${bid}@${st}.top`);
      }
    }

    assert.ok(Object.values(real.transitions_ok).every(Boolean), `Some transitions failed: ${JSON.stringify(real.transitions_ok)}`);
    assert.ok(Object.values(real.images_ok).every(Boolean), `Some image ATLs failed: ${JSON.stringify(real.images_ok)}`);

    console.log("ALL_REAL_RENPY_POSITION_AND_COMPILE_PARITY_PASSED", {
      resolution: `${real.W}x${real.H}`,
      stageCases: stageCases.length,
      cropCases: cropCases.length,
      cameraCases: camCases.length,
      v10AtlCases: v10AtlCases.length,
      warpersChecked: WARPER_LIST.length,
      transitionsRendered: transitionCases.length,
      imageAtlsRendered: Object.keys(real.images_ok).length,
      customGuiScreens: screenNamesToMeasure.length,
      bubbleRetainArea: real.bubble_retain_dev_false_area,
      compileExit: compileRes.code,
      lintExit: lintRes.code,
    });
  } finally {
    chrome.kill();
  }
} finally {
  bridge.kill();
  try { fs.rmSync(tmpDir, { recursive: true, force: true }); } catch {}
}
