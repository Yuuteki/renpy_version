import assert from "node:assert/strict";
import {
  applyDragDeltaToTransform,
  blendToCssMixBlendMode,
  buildCssClipPathFromCrop,
  computeSnapGuides,
  computeSpriteRect,
  convertTransformCoordMode,
  formatRenpyCropExpr,
  formatRenpyMatrixColorExpr,
  normalizeStageCrop,
  reanchorWithoutJump,
} from "../../visual_editor/src/stage/stage_math.js";
import {
  compileStageMotion,
  createParallelTrack,
  evaluateMotionAtTime,
  findChannelKeyframeAtTime,
  formatTransformDefinitionCode,
  generateStageAtlLines,
  getPrevNextChannelKeyframeTime,
  MOTION_PRESETS,
  normalizeStageMotion,
  PARALLEL_TRACK_TEMPLATES,
  removeChannelKeyframe,
  sampleWarperSvgPath,
  upsertChannelKeyframe,
  WARPER_LIST,
} from "../../visual_editor/src/stage/atl_engine.js";
import {
  buildTransitionExpression,
  normalizeTransitionCustom,
  QUICK_VFX_PRESETS,
} from "../../visual_editor/src/core/transition_builder.js";
import {
  buildBlinkSequenceSteps,
  formatSingleFrameOrChoiceAtlLines,
} from "../../visual_editor/src/stage/frame_anim_editor.js";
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

// 14. Pro ATL Workbench: blur, crop cut-in, curved knot, parallel tracks, repeat N, SVG curves
const cutinCrop = normalizeStageCrop({ x: 0, y: 0.2, w: 1, h: 0.42 });
assert.equal(formatRenpyCropExpr(cutinCrop), "(0.0, 0.2, 1.0, 0.42)");
assert.equal(buildCssClipPathFromCrop(cutinCrop), "inset(20% 0% 38% 0%)");
const fxRect = computeSpriteRect({ ...t0, blur: 6.5, crop: cutinCrop }, 500, 900, 1920, 1080);
assert.ok(fxRect.cssFilter.includes("blur(6.5px)"), fxRect.cssFilter);
assert.equal(fxRect.cssClipPath, "inset(20% 0% 38% 0%)");

for (const w of WARPER_LIST) {
  const d = sampleWarperSvgPath(w, 64, 34, 4, 16);
  assert.ok(d.startsWith("M ") && d.includes(" L "), `SVG path invalid for ${w}: ${d}`);
}

const proMotion = {
  mode: "keyframes",
  repeat: false,
  repeatCount: 3,
  keyframes: [
    {
      id: "pk1",
      duration: 0.6,
      warper: "easeout_back",
      pauseBefore: 0,
      knot: { x: 0.35, y: 0.55 },
      props: { xpos: 0.75, ypos: 0.95, xzoom: 1.15, yzoom: 0.9, blur: 4.5, crop: cutinCrop },
    },
    {
      id: "pk2",
      duration: 0.4,
      warper: "ease",
      pauseBefore: 0,
      props: { xpos: 0.5, ypos: 1.0, xzoom: 1, yzoom: 1, blur: 0, crop: null },
    },
  ],
  parallelTracks: [
    createParallelTrack(0, PARALLEL_TRACK_TEMPLATES[0].build(t0)),
  ],
};
const proLines = generateStageAtlLines({ ...t0, blur: 2, crop: cutinCrop }, proMotion);
const proJoined = proLines.join("\n");
assert.ok(proJoined.includes("parallel:"), proJoined);
assert.ok(proJoined.includes("pos (0.75, 0.95) knot (0.35, 0.55)"), proJoined);
assert.ok(proJoined.includes("blur 4.5"), proJoined);
assert.ok(proJoined.includes("crop (0.0, 0.2, 1.0, 0.42)"), proJoined);
assert.ok(proJoined.includes("crop (0.0, 0.0, 1.0, 1.0)"), proJoined);
assert.ok(proJoined.includes("repeat 3"), proJoined);

const proCompiled = compileStageMotion(proMotion, t0);
const proArc = evaluateMotionAtTime(proCompiled, t0, 0.12);
assert.ok(proArc.ypos < 0.88, `Expected curved knot arc to lift ypos above straight line at t=0.12: ${proArc.ypos}`);
assert.ok(proArc.blur > 0, `Expected blur interpolation > 0, got ${proArc.blur}`);
assert.notEqual(proArc.yoffset, 0, "Expected parallel hover_bob track to modulate yoffset");

const linearArcCompiled = compileStageMotion({
  mode: "keyframes",
  keyframes: [{ id: "la", duration: 1.0, warper: "linear", pauseBefore: 0, knot: { x: 0.5, y: 0.4 }, props: { xpos: 0.8, ypos: 1.0 } }],
}, t0);
const linearMid = evaluateMotionAtTime(linearArcCompiled, t0, 0.5);
assert.ok(Math.abs(linearMid.ypos - 0.7) < 0.001, `Exact quadratic Bezier midpoint expected 0.7, got ${linearMid.ypos}`);

// 15. Module B: Custom Transition & Screen VFX Builder
assert.equal(buildTransitionExpression({ animationTransition: "dissolve" }), "dissolve");
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "Fade", outTime: 0.1, holdTime: 0.05, inTime: 0.35, color: "#ffffff" },
  }),
  'Fade(0.1, 0.05, 0.35, color="#ffffff")',
);
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "CropMove", duration: 0.7, mode: "irisout" },
  }),
  'CropMove(0.7, "irisout")',
);
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "PushMove", duration: 0.5, pushMode: "pushleft" },
  }),
  'PushMove(0.5, "pushleft")',
);
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "Pixellate", duration: 0.6, steps: 6 },
  }),
  "Pixellate(0.6, 6)",
);
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "ImageDissolve", maskImage: "images/mask.png", duration: 0.8, ramplen: 24, reverse: true },
  }),
  'ImageDissolve("images/mask.png", 0.8, ramplen=24, reverse=True)',
);
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "ImageDissolve", maskImage: "", duration: 0.8 },
  }),
  "Dissolve(0.8)",
);
assert.equal(
  buildTransitionExpression({
    transitionMode: "custom",
    transitionCustom: { type: "MoveTransition", duration: 0.45 },
  }),
  "MoveTransition(0.45)",
);
assert.ok(QUICK_VFX_PRESETS.length >= 6);
assert.equal(normalizeTransitionCustom({ color: "bad" }).color, "#000000");

// 16. Module C: Visual Frame-Sequence & Blink Studio
const blinkSteps = buildBlinkSequenceSteps({
  openImage: "images/hero_open.png",
  halfImage: "images/hero_half.png",
  closedImage: "images/hero_closed.png",
  minPause: 2.0,
  midPause: 3.5,
  maxPause: 5.0,
});
assert.equal(blinkSteps.length, 6);
assert.equal(blinkSteps[1].type, "choice_pause");
const blinkAtl = blinkSteps.flatMap((s) => (s.type === "repeat" ? ["    repeat"] : formatSingleFrameOrChoiceAtlLines(s))).join("\n");
assert.ok(blinkAtl.includes('"images/hero_open.png"'), blinkAtl);
assert.ok(blinkAtl.includes("choice:\n        pause 2.0"), blinkAtl);
assert.ok(blinkAtl.includes('"images/hero_closed.png"'), blinkAtl);
assert.ok(blinkAtl.includes("    repeat"), blinkAtl);

const crossfadeAtl = formatSingleFrameOrChoiceAtlLines({
  type: "frame",
  image: "images/fire_2.png",
  duration: "0.12",
  transition: "dissolve",
  transitionDuration: "0.08",
}).join("\n");
assert.equal(crossfadeAtl, '    "images/fire_2.png" with Dissolve(0.08)\n    pause 0.12');

// 17. CapCut-style Per-Property Channels & Native Ren'Py Blend Modes
assert.equal(blendToCssMixBlendMode("add"), "screen");
assert.equal(blendToCssMixBlendMode("multiply"), "multiply");
const blendRect = computeSpriteRect({ ...t0, blend: "multiply" }, 500, 900, 1920, 1080);
assert.equal(blendRect.cssBlendMode, "multiply");

const chMotion = normalizeStageMotion(null);
upsertChannelKeyframe(chMotion, "scale", 0.0, { zoom: 1.0, xzoom: 1.0, yzoom: 1.0 });
upsertChannelKeyframe(chMotion, "scale", 0.8, { zoom: 1.3, xzoom: 1.0, yzoom: 1.0 }, { warper: "easeout_back" });
upsertChannelKeyframe(chMotion, "opacity", 0.2, { alpha: 0.0 });
upsertChannelKeyframe(chMotion, "opacity", 0.6, { alpha: 1.0 }, { warper: "ease" });
upsertChannelKeyframe(chMotion, "rotate", 0.0, { rotate: 0 });
upsertChannelKeyframe(chMotion, "rotate", 1.0, { rotate: 18 }, { warper: "linear" });

assert.equal(chMotion.mode, "channels");
assert.ok(findChannelKeyframeAtTime(chMotion, "scale", 0.8));
assert.deepEqual(getPrevNextChannelKeyframeTime(chMotion, "scale", 0.4), { prevTime: 0.0, nextTime: 0.8 });

const chAtl = generateStageAtlLines({ ...t0, enabled: true, blend: "add" }, chMotion).join("\n");
assert.ok(chAtl.includes('blend "add"'), chAtl);
assert.ok(chAtl.includes("transform_anchor True"), chAtl);
assert.ok(chAtl.includes("parallel:"), chAtl);
assert.ok(chAtl.includes("easeout_back 0.8 zoom 1.3"), chAtl);
assert.ok(chAtl.includes("pause 0.2\n    ease 0.4 alpha 1.0"), chAtl);
assert.ok(chAtl.includes("linear 1.0 rotate 18.0"), chAtl);

const chComp = compileStageMotion(chMotion, t0);
const chMid = evaluateMotionAtTime(chComp, t0, 0.5);
assert.ok(chMid.zoom > 1.15, `Expected scale channel > 1.15 at 0.5s, got ${chMid.zoom}`);
assert.ok(chMid.alpha > 0.6 && chMid.alpha < 1.0, `Expected opacity channel easing at 0.5s, got ${chMid.alpha}`);
assert.ok(Math.abs(chMid.rotate - 9.0) < 0.1, `Expected rotate linear 9deg at 0.5s, got ${chMid.rotate}`);

assert.equal(removeChannelKeyframe(chMotion, "rotate", 1.0), true);
assert.equal(chMotion.channels.rotate.length, 1);

console.log("ALL_STAGE_ESM_TESTS_PASSED");
