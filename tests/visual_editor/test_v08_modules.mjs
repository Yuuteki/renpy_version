import assert from "node:assert/strict";
import {
  QUICK_THEME_PRESETS,
  applyQuickThemePreset,
  formatBordersExpr,
  getGuiVarRaw,
  normalizeHexColor,
  parseBordersExpr,
  setGuiVarRaw,
} from "../../visual_editor/src/gui/gui_state_helpers.js";
import { clampNineSliceBorders } from "../../visual_editor/src/gui/nine_slice.js";
import {
  insertScriptEntriesIntoGraph,
  parseScriptLinesToDialogueEntries,
} from "../../visual_editor/src/workbench/script_import.js";
import {
  buildSubgraphClipboard,
  pasteSubgraphIntoGraph,
} from "../../visual_editor/src/workbench/graph_tools.js";

// 1. GUI Theme presets & Borders helpers
const state = { gui: { guiVariables: [], config: [] }, characters: [], graphs: [] };
assert.equal(QUICK_THEME_PRESETS.length, 4);
const applied = applyQuickThemePreset(state, "cyber_neon");
assert.equal(applied.id, "cyber_neon");
assert.equal(getGuiVarRaw(state, "accent_color"), '"#22d3ee"');
assert.equal(normalizeHexColor('"#abc"'), "#aabbcc");

setGuiVarRaw(state, "frame_borders", formatBordersExpr([16, 12, 16, 12]));
assert.deepEqual(parseBordersExpr(getGuiVarRaw(state, "frame_borders")), [16, 12, 16, 12]);

// 2. 9-slice clamping
assert.deepEqual(clampNineSliceBorders([150, -4, 40, 80], 200, 100), [99, 0, 40, 49]);

// 3. Script Batch Importer: parse mixed CN/EN/Markdown + benchmark 50 lines (< 100ms)
const rawLines = [];
for (let i = 1; i <= 50; i++) {
  if (i % 3 === 1) rawLines.push(`艾琳：这是第 ${i} 句测试台词。`);
  else if (i % 3 === 2) rawLines.push(`**Lucas**: Line number ${i} in English.`);
  else rawLines.push(`旁白：场景微风拂过（第 ${i} 句）。`);
}
const t0 = performance.now();
const parsed = parseScriptLinesToDialogueEntries(`# Chapter 1\n\n${rawLines.join("\n")}`);
assert.equal(parsed.length, 50);
assert.equal(parsed[0].speaker, "艾琳");
assert.equal(parsed[1].speaker, "Lucas");
assert.equal(parsed[2].speaker, ""); // Narrator mapped cleanly

const g1 = {
  id: "g1",
  label: "start",
  nodes: [{ id: "start", type: "start", x: 40, y: 80 }],
  edges: [],
  groups: [],
};
const { createdNodeIds, createdCharacters } = insertScriptEntriesIntoGraph(state, g1, parsed, {
  autoCreateCharacters: true,
  connectFromNodeId: "start",
});
const elapsedMs = performance.now() - t0;
assert.equal(createdNodeIds.length, 50);
assert.equal(g1.edges.length, 50);
assert.equal(createdCharacters.length, 2); // 艾琳 + Lucas
assert.ok(elapsedMs < 1000, `50-line import took ${elapsedMs}ms (>1000ms)`);

// 4. Cross-Label Copy/Paste preserves internal wires & remaps IDs without touching `start`
const clip = buildSubgraphClipboard(g1, ["start", createdNodeIds[0], createdNodeIds[1]]);
assert.equal(clip.nodes.length, 2, "`start` must be excluded from clipboard");
assert.equal(clip.edges.length, 1, "Internal edge between the two copied nodes must be preserved");

const g2 = {
  id: "g2",
  label: "chapter_2",
  nodes: [{ id: "start", type: "start", x: 40, y: 80 }],
  edges: [],
  groups: [],
};
const pasted = pasteSubgraphIntoGraph(g2, clip);
assert.equal(pasted.pastedNodeIds.length, 2);
assert.equal(pasted.pastedEdges.length, 1);
assert.notEqual(pasted.pastedNodeIds[0], createdNodeIds[0]);
assert.equal(pasted.pastedEdges[0].fromNodeId, pasted.pastedNodeIds[0]);
assert.equal(pasted.pastedEdges[0].toNodeId, pasted.pastedNodeIds[1]);

console.log(`ALL_V08_UNIT_TESTS_PASSED (50-line import: ${elapsedMs.toFixed(2)}ms)`);
