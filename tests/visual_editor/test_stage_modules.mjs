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

console.log("ALL_STAGE_ESM_TESTS_PASSED");
