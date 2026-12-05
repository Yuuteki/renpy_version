import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

import { computeSpriteRect } from "../../visual_editor/src/stage/stage_math.js";
import { generateStageAtlLines } from "../../visual_editor/src/stage/atl_engine.js";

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
        storyHasBubbleDbUpdate: Boolean(storyArt?.code?.includes('dict.update(bubble.db["ve_bubble_label_start_n_bubble"]')),
        storyHasBubbleSayId: Boolean(storyArt?.code?.includes("id ve_bubble_label_start_n_bubble")),
      };
    `);
    assert.equal(mainCheck.hasFallbackConfirm, false, "Must NOT overwrite project's screen confirm when legacy GUI not taken over");
    assert.equal(mainCheck.bubbleNoImgHasImageArg, true, "BubbleCharacter without image must auto-emit image='<id>'");
    assert.equal(mainCheck.storyHasBubbleDbUpdate, true, "Bubble dialogue must emit bubble.db dict.update for retain=True parity");
    assert.equal(mainCheck.storyHasBubbleSayId, true, "Bubble dialogue must emit deterministic say id");

    cdp.close();

    // 4. Write ATL transforms from OUR real `generateStageAtlLines` into a probe .rpy and run REAL Ren'Py 8.5.2!
    const atlDefs = [
      ...stageCases.map((c) => {
        const lines = generateStageAtlLines(c.t, null, { isCamera: false });
        return `transform ve_test_${c.id}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
      }),
      ...camCases.map((c) => {
        const lines = generateStageAtlLines(c.t, null, { isCamera: true });
        return `transform ve_test_${c.id}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
      }),
    ].join("\n\n");

    const screenNamesToMeasure = [
      ...guiBrowser.templates.filter((t) => t.domRect).map((t) => t.screenName),
      "ve_test_aligned",
      "ve_test_dragged",
    ];

    const probeRpy = `
${atlDefs}

define ve_audit_b_noimg = Character(_("Ghost"), kind=bubble, retain=True, image="ve_audit_b_noimg")

init 999 python:
    import json, os

    def _bbox(r, ox=0.0, oy=0.0):
        def walk(node):
            children = getattr(node, "children", None) or []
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

        stage_out = {}
        for cid in ${JSON.stringify(stageCases.map((c) => c.id))}:
            tf = globals()["ve_test_" + cid]
            root = Fixed(At(Solid("#fff", xsize=nat_w, ysize=nat_h), tf), xsize=W, ysize=H)
            ren = renpy.display.render.render(root, W, H, 0, 0)
            c_ren, cx, cy, _, _ = ren.children[0]
            stage_out[cid] = _bbox(c_ren, float(cx), float(cy))

        cam_out = {}
        for cid in ${JSON.stringify(camCases.map((c) => c.id))}:
            tf = globals()["ve_test_" + cid]
            layer = Fixed(At(Solid("#fff", xsize=nat_w, ysize=nat_h), center), xsize=W, ysize=H)
            root = Fixed(At(layer, tf), xsize=W, ysize=H)
            ren = renpy.display.render.render(root, W, H, 0, 0)
            cam_out[cid] = _bbox(ren)

        # Bubble retain=True + config.developer=False test!
        bubble.tag_properties = {}
        bubble.current_dialogue = []
        orig_dev = config.developer
        config.developer = False
        tlid = "ve_bubble_label_start_n_bubble"
        dict.update(bubble.db[tlid], {"area": (720, 140, 520, 180), "properties": "bottom_left"})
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
                "camera": cam_out,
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

    console.log("ALL_REAL_RENPY_POSITION_AND_COMPILE_PARITY_PASSED", {
      resolution: `${real.W}x${real.H}`,
      stageCases: stageCases.length,
      cameraCases: camCases.length,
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
