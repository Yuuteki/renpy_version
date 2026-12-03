import assert from "node:assert/strict";
import {
  applyDragDeltaToTransform,
  computeSnapGuides,
  computeSpriteRect,
  convertTransformCoordMode,
  formatRenpyMatrixColorExpr,
  reanchorWithoutJump,
} from "../../visual_editor/src/stage/stage_math.js";
import {
  compileStageMotion,
  evaluateMotionAtTime,
  formatTransformDefinitionCode,
  generateStageAtlLines,
  MOTION_PRESETS,
} from "../../visual_editor/src/stage/atl_engine.js";
import { buildStageContextSnapshot } from "../../visual_editor/src/stage/context_replay.js";
import { StageAssetLoader } from "../../visual_editor/src/stage/asset_loader.js";
import { formatRenpyDialogueToHtml, resolveProjectGuiTheme } from "../../visual_editor/src/stage/gui_theme_resolver.js";
import { buildNodePreviewScript } from "../../visual_editor/src/stage/preview_launcher.js";

// 1. Coordinate math + re-anchor without visual jump
const t0 = {
  enabled: true,
  coordMode: "relative",
  xpos: 0.5,
  ypos: 1.0,
  xanchor: 0.5,
  yanchor: 1.0,
  zoom: 1.0,
};
const r0 = computeSpriteRect(t0, 500, 900, 1920, 1080);
assert.equal(r0.left, 710);
assert.equal(r0.top, 180);

const tRe = reanchorWithoutJump(t0, 0.5, 0.5, 500, 900, 1920, 1080);
const rRe = computeSpriteRect(tRe, 500, 900, 1920, 1080);
assert.ok(Math.abs(rRe.left - r0.left) < 2 && Math.abs(rRe.top - r0.top) < 2, "reanchor should preserve screen rect");

// 2. Coord mode conversion without jump
const tPx = convertTransformCoordMode(t0, "pixel", 1920, 1080);
assert.equal(tPx.xpos, 960);
assert.equal(tPx.ypos, 1080);
const tRel = convertTransformCoordMode(tPx, "relative", 1920, 1080);
assert.equal(tRel.xpos, 0.5);
assert.equal(tRel.ypos, 1.0);

// 3. Drag delta & snap guides
const tMoved = applyDragDeltaToTransform(t0, 192, -108, 1920, 1080);
assert.equal(tMoved.xpos, 0.6);
assert.equal(tMoved.ypos, 0.9);
const nearCenterRect = computeSpriteRect({ ...t0, xpos: 0.504 }, 500, 900, 1920, 1080);
const snapped = computeSnapGuides(nearCenterRect, 1920, 1080, [], 18);
assert.ok(snapped.guides.some((g) => g.axis === "x" && g.label === "Center"));

// 4. MatrixColor expression & ATL codegen with IdentityMatrix reset
const mcExpr = formatRenpyMatrixColorExpr({
  brightness: -0.25,
  saturation: 0.7,
  contrast: 1,
  sepia: 0,
  tint: "#ffeed4",
});
assert.equal(mcExpr, 'BrightnessMatrix(-0.25) * SaturationMatrix(0.7) * TintMatrix("#ffeed4")');

const motion = {
  mode: "keyframes",
  keyframes: [
    {
      id: "k0",
      duration: 0,
      warper: "linear",
      pauseBefore: 0,
      props: {
        xpos: 0.2,
        alpha: 0,
        matrixcolor: { brightness: -0.3, saturation: 0.5, contrast: 1, sepia: 0, tint: "#ffffff" },
      },
    },
    {
      id: "k1",
      duration: 0.5,
      warper: "easeout_quad",
      pauseBefore: 0.1,
      props: {
        xpos: 0.5,
        alpha: 1,
        matrixcolor: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: "#ffffff" },
      },
    },
  ],
};
const lines = generateStageAtlLines(t0, motion);
assert.equal(lines[0], "subpixel True");
assert.ok(lines.some((l) => l.includes("pause 0.1")));
assert.ok(lines.some((l) => l.includes("easeout_quad 0.5") && l.includes("IdentityMatrix()")), lines.join("\n"));

// 5. All built-in presets compile & produce valid ATL
for (const preset of MOTION_PRESETS) {
  const pm = {
    mode: "preset",
    presetId: preset.id,
    presetDuration: preset.defaultDuration,
    presetIntensity: 1.0,
    presetWarper: preset.defaultWarper,
  };
  const atl = generateStageAtlLines(t0, pm, { isCamera: preset.scope === "camera" });
  assert.ok(atl.length >= 2, `Preset ${preset.id} produced too few ATL lines: ${atl.join(" | ")}`);
}

// 6. Motion interpolation
const compiled = compileStageMotion(motion, t0);
const mid = evaluateMotionAtTime(compiled, t0, 0.35);
assert.ok(mid.alpha > 0.5 && mid.alpha < 1, `alpha=${mid.alpha}`);
assert.ok(mid.matrixcolor.brightness > -0.3 && mid.matrixcolor.brightness < 0);

// 7. Transform definition formatting
const defCode = formatTransformDefinitionCode({ name: "hero enter!", stageTransform: t0, stageMotion: motion });
assert.ok(defCode.startsWith("transform hero_enter:\n"));

// 8. Upstream context replay (scene -> show -> camera -> dialogue)
const graph = {
  id: "g1",
  label: "start",
  nodes: [
    { id: "start", type: "start" },
    { id: "n1", type: "image", imageMode: "scene", imageName: "bg room" },
    { id: "n2", type: "image", imageMode: "show", imageName: "eileen happy", imageAt: "left" },
    { id: "n3", type: "camera", cameraPerspective: true, stageTransform: { enabled: true, xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5, zoom: 1.15 } },
    { id: "n4", type: "dialogue", dialogueSpeaker: "Eileen", content: "Hello from the stage!" },
  ],
  edges: [
    { id: "e1", fromNodeId: "start", toNodeId: "n1" },
    { id: "e2", fromNodeId: "n1", toNodeId: "n2" },
    { id: "e3", fromNodeId: "n2", toNodeId: "n3" },
    { id: "e4", fromNodeId: "n3", toNodeId: "n4" },
  ],
};
const snap = buildStageContextSnapshot({ images: [], characters: [], transforms: [] }, graph, "n4", null);
assert.equal(snap.background.name, "bg room");
assert.equal(snap.sprites.length, 1);
assert.equal(snap.sprites[0].key, "eileen");
assert.equal(snap.sprites[0].transform.xpos, 0);
assert.equal(snap.camera.perspective, true);
assert.equal(snap.camera.transform.zoom, 1.15);
assert.equal(snap.dialogue.text, "Hello from the stage!");
assert.equal(snap.windowVisible, true);
assert.equal(snap.background.transform.xpos, 0);
assert.equal(snap.background.transform.ypos, 0);
assert.equal(snap.background.transform.xanchor, 0);
assert.equal(snap.background.transform.yanchor, 0);

// 9. Disconnected draft subgraph replay (dialogue -> show -> dialogue without edge from start)
const draftGraph = {
  id: "g_draft",
  label: "start",
  nodes: [
    { id: "start", type: "start" },
    { id: "d1", type: "dialogue", content: "First line" },
    { id: "img1", type: "image", imageMode: "show", imageName: "hero smile" },
    { id: "d2", type: "dialogue", content: "676767" },
  ],
  edges: [
    { id: "ed1", fromNodeId: "d1", toNodeId: "img1" },
    { id: "ed2", fromNodeId: "img1", toNodeId: "d2" },
  ],
};
const draftState = {
  images: [
    { id: "def_hero", name: "hero smile", definitionType: "static", sourcePath: "images/hero.png", zoom: "0.5", alpha: "0.9" },
  ],
  characters: [],
  transforms: [],
  graphs: [draftGraph],
};
const draftSnap = buildStageContextSnapshot(draftState, draftGraph, "d2", null);
assert.equal(draftSnap.sprites.length, 1, "Sprite shown upstream in disconnected draft chain must persist onto dialogue!");
assert.equal(draftSnap.sprites[0].key, "hero");
assert.equal(draftSnap.sprites[0].defScaleX, 0.5);
assert.equal(draftSnap.sprites[0].defScaleY, 0.5);
assert.equal(draftSnap.dialogue.text, "676767");
assert.equal(draftSnap.windowVisible, true);

// Real Ren'Py 000window.rpy: `show` after `dialogue` MUST keep previous dialogue & window visible!
const showAfterDlgSnap = buildStageContextSnapshot(draftState, draftGraph, "img1", null);
assert.equal(showAfterDlgSnap.windowVisible, true, "Inserting `show` after dialogue must NOT hide previous dialogue!");
assert.equal(showAfterDlgSnap.dialogue?.text, "First line", "Previous dialogue text must persist across `show`!");
assert.equal(showAfterDlgSnap.sprites.length, 1);

// Real Ren'Py 000window.rpy: `scene`, `window hide`, `config.window = "hide"`, `config.window = "show"`, multi-line upstream
const windowRulesGraph = {
  id: "g_win",
  label: "start",
  nodes: [
    { id: "s0", type: "start" },
    { id: "sh0", type: "image", imageMode: "show", imageName: "hero smile" },
    { id: "d_multi", type: "dialogue", dialogueLines: [{ text: "Line 1" }, { text: "Line 2" }] },
    { id: "sh1", type: "image", imageMode: "show", imageName: "hero smile" },
    { id: "sc1", type: "image", imageMode: "scene", imageName: "bg park" },
    { id: "d_after_sc", type: "dialogue", content: "After scene" },
    { id: "p_hide", type: "pause", pauseWindowAction: "hide" },
    { id: "sh_hidden", type: "image", imageMode: "show", imageName: "hero smile" },
    { id: "d_during_hide", type: "dialogue", content: "Spoken while window hide" },
    { id: "sh_after_hide_dlg", type: "image", imageMode: "show", imageName: "hero smile" },
  ],
  edges: [
    { id: "w1", fromNodeId: "s0", toNodeId: "sh0" },
    { id: "w2", fromNodeId: "sh0", toNodeId: "d_multi" },
    { id: "w3", fromNodeId: "d_multi", toNodeId: "sh1" },
    { id: "w4", fromNodeId: "sh1", toNodeId: "sc1" },
    { id: "w5", fromNodeId: "sc1", toNodeId: "d_after_sc" },
    { id: "w6", fromNodeId: "d_after_sc", toNodeId: "p_hide" },
    { id: "w7", fromNodeId: "p_hide", toNodeId: "sh_hidden" },
    { id: "w8", fromNodeId: "sh_hidden", toNodeId: "d_during_hide" },
    { id: "w9", fromNodeId: "d_during_hide", toNodeId: "sh_after_hide_dlg" },
  ],
};
const winStateAuto = { images: draftState.images, characters: [], transforms: [], graphs: [windowRulesGraph] };
// Before any dialogue under `window auto`: hidden
assert.equal(buildStageContextSnapshot(winStateAuto, windowRulesGraph, "sh0", null).windowVisible, false);
// Before any dialogue under `config.window = "show"`: empty window shown
const winStateShow = { ...winStateAuto, gui: { config: [{ name: "window", value: '"show"' }] } };
assert.equal(buildStageContextSnapshot(winStateShow, windowRulesGraph, "sh0", null).windowVisible, true);
// Multi-line dialogue -> `show`: keeps window open with LAST line ("Line 2")
const afterMulti = buildStageContextSnapshot(winStateAuto, windowRulesGraph, "sh1", null);
assert.equal(afterMulti.windowVisible, true);
assert.equal(afterMulti.dialogue?.text, "Line 2");
// `scene` under `window auto`: auto-hides window & clears sprites
const atScene = buildStageContextSnapshot(winStateAuto, windowRulesGraph, "sc1", null);
assert.equal(atScene.windowVisible, false);
assert.equal(atScene.sprites.length, 0);
assert.equal(atScene.dialogue, null);
// `scene` under `config.window = "show"`: keeps window open
assert.equal(buildStageContextSnapshot(winStateShow, windowRulesGraph, "sc1", null).windowVisible, true);
// Explicit `window hide` -> `show`: stays hidden; next `dialogue` still renders while speaking; following `show` stays hidden
assert.equal(buildStageContextSnapshot(winStateAuto, windowRulesGraph, "sh_hidden", null).windowVisible, false);
assert.equal(buildStageContextSnapshot(winStateAuto, windowRulesGraph, "d_during_hide", null).windowVisible, true);
assert.equal(buildStageContextSnapshot(winStateAuto, windowRulesGraph, "sh_after_hide_dlg", null).windowVisible, false);
// Under `config.window = "hide"`: `show` after dialogue hides window
const winStateHide = { ...winStateAuto, gui: { config: [{ name: "window", value: '"hide"' }] } };
assert.equal(buildStageContextSnapshot(winStateHide, windowRulesGraph, "d_multi", null).windowVisible, true);
assert.equal(buildStageContextSnapshot(winStateHide, windowRulesGraph, "sh1", null).windowVisible, false);

// 10. Cross-label jump inheritance + menu choices overlay
const label1 = {
  id: "g_l1",
  label: "start",
  nodes: [
    { id: "s1", type: "start" },
    { id: "bg1", type: "image", imageMode: "scene", imageName: "bg park" },
    { id: "sh1", type: "image", imageMode: "show", imageName: "eileen happy", imageAt: "right" },
    { id: "jp1", type: "flow", flowMode: "jump", flowTargetGraphId: "g_l2", flowTargetLabel: "chapter2" },
  ],
  edges: [
    { id: "el1", fromNodeId: "s1", toNodeId: "bg1" },
    { id: "el2", fromNodeId: "bg1", toNodeId: "sh1" },
    { id: "el3", fromNodeId: "sh1", toNodeId: "jp1" },
  ],
};
const label2 = {
  id: "g_l2",
  label: "chapter2",
  nodes: [
    { id: "s2", type: "start" },
    { id: "m1", type: "menu", menuPrompt: "Where next?", menuChoices: [{ id: "c1", text: "Go left" }, { id: "c2", text: "Go right" }] },
  ],
  edges: [
    { id: "em1", fromNodeId: "s2", toNodeId: "m1" },
  ],
};
const crossSnap = buildStageContextSnapshot({ images: [], characters: [], transforms: [], graphs: [label1, label2] }, label2, "m1", null);
assert.equal(crossSnap.inheritedFromLabel, "start");
assert.equal(crossSnap.background.name, "bg park");
assert.equal(crossSnap.sprites.length, 1);
assert.equal(crossSnap.sprites[0].key, "eileen");
assert.equal(crossSnap.menuOverlay.choices.length, 2);
assert.equal(crossSnap.dialogue.text, "Where next?");

// 11. AssetLoader real app.js image definition schema (layered, composite, static)
const loader = new StageAssetLoader({ bridgeUrl: "http://127.0.0.1:9999/", bridgeToken: "tok" });
loader.loaded = true;
loader.screenSize = { width: 1280, height: 720 };
loader.imageByPath.set("images/hero.png", { path: "images/hero.png", width: 1349, height: 2048 });
const resolvedStatic = loader.resolveImageAsset(draftState.images[0], "hero smile");
assert.equal(resolvedStatic.kind, "image");
assert.equal(resolvedStatic.width, 1349);
assert.equal(resolvedStatic.height, 2048);
assert.equal(resolvedStatic.dimensionsKnown, true);

loader.recordNaturalDimensions("images/newly_imported.jpg", 1349, 2048);
const resolvedAfterOnload = loader.resolveImageAsset({
  name: "newly imported",
  definitionType: "static",
  sourcePath: "images/newly_imported.jpg",
});
assert.equal(resolvedAfterOnload.width, 1349);
assert.equal(resolvedAfterOnload.height, 2048);
assert.equal(resolvedAfterOnload.dimensionsKnown, true);

const resolvedComp = loader.resolveImageAsset({
  name: "hero comp",
  definitionType: "composite",
  compositeSize: "640, 960",
  compositeLayers: [{ x: 0, y: 0, image: "images/hero.png" }],
});
assert.equal(resolvedComp.kind, "composite");
assert.equal(resolvedComp.width, 640);
assert.equal(resolvedComp.height, 960);

// 12. Real gui.rpy theme resolver (1280x720) & Ren'Py dialogue text tags
const guiTheme = resolveProjectGuiTheme({
  gui: {
    guiVariables: [
      { name: "textbox_height", value: "185" },
      { name: "dialogue_xpos", value: "268" },
      { name: "dialogue_ypos", value: "50" },
      { name: "dialogue_width", value: "744" },
      { name: "text_size", value: "22" },
      { name: "name_xpos", value: "240" },
      { name: "name_text_size", value: "30" },
      { name: "accent_color", value: '"#ff5500"' },
    ],
  },
}, { width: 1280, height: 720 }, null);
assert.equal(guiTheme.textboxHeight, 185);
assert.equal(guiTheme.dialogueXpos, 268);
assert.equal(guiTheme.dialogueWidth, 744);
assert.equal(guiTheme.textSize, 22);
assert.equal(guiTheme.accentColor, "#ff5500");

const taggedHtml = formatRenpyDialogueToHtml("Hello {b}bold{/b} {color=#ff0}gold{/color} <script>bad()</script>");
assert.ok(taggedHtml.includes("<strong>bold</strong>"), taggedHtml);
assert.ok(taggedHtml.includes('<span style="color:#ff0">gold</span>'), taggedHtml);
assert.ok(!taggedHtml.includes("<script>"), taggedHtml);

// 13. Real Ren'Py play-from-node preview script builder
const preview = buildNodePreviewScript(
  { buildDefinitionsExportCode: () => 'image hero smile = "images/hero.png"' },
  draftState,
  draftSnap,
  "d2",
);
assert.ok(preview.previewCode.includes("config.developer = True"));
assert.ok(preview.previewCode.includes("label _ve_stage_preview_run:"));
assert.ok(preview.previewCode.includes("    scene black"));
assert.ok(preview.previewCode.includes("    show hero smile"));
assert.ok(preview.previewCode.includes('    "676767"'));
assert.ok(!preview.previewCode.includes('"First line"'), "Upstream blocking dialogue must be skipped before warp target");
const previewLines = preview.previewCode.split("\n");
assert.equal(previewLines[preview.warpLine - 1], '    "676767"');

console.log("ALL_STAGE_ESM_TESTS_PASSED");
