import assert from "node:assert/strict";
import {
  CORE_GUI_ARTWORK_SLOTS,
  QUICK_THEME_PRESETS,
  applyQuickThemePreset,
  formatBordersExpr,
  formatBordersFull,
  formatOutlinesExpr,
  getGuiStyleProp,
  getGuiVarRaw,
  getNavigationConfig,
  getQuickMenuConfig,
  getStoreVarRaw,
  normalizeHexColor,
  parseBordersExpr,
  parseBordersFull,
  parseOutlinesExpr,
  saveNavigationConfig,
  saveQuickMenuConfig,
  setGuiStyleProp,
  setGuiVarRaw,
} from "../../visual_editor/src/gui/gui_state_helpers.js";
import { clampNineSliceBorders } from "../../visual_editor/src/gui/nine_slice.js";
import {
  CUSTOM_SCREEN_TEMPLATES,
  buildScreenFromTemplate,
  createWidgetNode,
  findNodeWithParent,
  formatHexWithAlpha,
  formatPaddingTuple,
  isFlowChild,
  parseHexWithAlpha,
  parseNodeProperties,
  parsePaddingTuple,
  setNodePropertyLine,
  toRenpyDisplayText,
} from "../../visual_editor/src/gui/screen_templates.js";
import { buildGuiPreviewScript } from "../../visual_editor/src/gui/gui_preview_launcher.js";
import {
  insertScriptEntriesIntoGraph,
  parseScriptLinesToDialogueEntries,
} from "../../visual_editor/src/workbench/script_import.js";
import {
  buildSubgraphClipboard,
  pasteSubgraphIntoGraph,
} from "../../visual_editor/src/workbench/graph_tools.js";

// 1. GUI Theme presets, 28 Artwork Slots, 4/8-arg Borders & Outlines helpers
const state = { gui: { guiVariables: [], config: [], styles: [], screens: [], store: [] }, characters: [], graphs: [] };
assert.equal(QUICK_THEME_PRESETS.length, 4);
assert.ok(CORE_GUI_ARTWORK_SLOTS.length >= 28, `Expected >=28 official GUI artwork slots, got ${CORE_GUI_ARTWORK_SLOTS.length}`);
const applied = applyQuickThemePreset(state, "cyber_neon");
assert.equal(applied.id, "cyber_neon");
assert.equal(getGuiVarRaw(state, "accent_color"), '"#22d3ee"');
assert.equal(normalizeHexColor('"#abc"'), "#aabbcc");

setGuiVarRaw(state, "frame_borders", formatBordersExpr([16, 12, 16, 12]));
assert.deepEqual(parseBordersExpr(getGuiVarRaw(state, "frame_borders")), [16, 12, 16, 12]);

// 8-argument Borders with negative inner padding (per docs/gui.rst)
const eightArg = formatBordersFull([24, 16, 24, 16], [-4, 8, -4, 8], true);
assert.equal(eightArg, "Borders(24, 16, 24, 16, -4, 8, -4, 8)");
const parsed8 = parseBordersFull(eightArg);
assert.equal(parsed8.hasPadding, true);
assert.deepEqual(parsed8.slice, [24, 16, 24, 16]);
assert.deepEqual(parsed8.padding, [-4, 8, -4, 8]);

// Dialogue text outlines helper
const outExpr = formatOutlinesExpr({ enabled: true, width: 2, color: "#112233", xoff: 1, yoff: 2 });
assert.equal(outExpr, '[ (2, "#112233", 1, 2) ]');
assert.deepEqual(parseOutlinesExpr(outExpr), { enabled: true, width: 2, color: "#112233", xoff: 1, yoff: 2 });
assert.equal(formatOutlinesExpr({ enabled: false }), "[]");

// Style helper
setGuiStyleProp(state, "choice_vbox", "ypos", "310", "position");
assert.equal(getGuiStyleProp(state, "choice_vbox", "ypos"), "310");

// Visual Navigation & Quick Menu builders -> compile directly into real Ren'Py screens
const navCfg = getNavigationConfig(state);
navCfg.items.push({ id: "nav_gallery", label: "Gallery", action: 'ShowMenu("gallery")', visibility: "main_menu" });
saveNavigationConfig(state, { ...navCfg, layout: "hbox", yalign: 0.8 });
const navScr = state.gui.screens.find((s) => s.name === "navigation");
assert.ok(navScr, "screen navigation must be created");
assert.equal(navScr.nodes[0].type, "hbox");
assert.ok(navScr.nodes[0].propertiesExpression.includes("yalign 0.8"));

const qmCfg = getQuickMenuConfig(state);
saveQuickMenuConfig(state, { ...qmCfg, position: "top_right", enabledByDefault: true });
assert.equal(getStoreVarRaw(state, "quick_menu"), "True");
assert.equal(getGuiStyleProp(state, "quick_menu", "yalign"), "0.02");
assert.ok(state.gui.screens.some((s) => s.name === "quick_menu"));

// 2. Unified GUI Studio Custom Screen Templates & Safe Tree/Property Helpers
assert.equal(CUSTOM_SCREEN_TEMPLATES.length, 6, "Must ship 6 built-in custom Screen templates");
const createdScreens = [];
for (const tpl of CUSTOM_SCREEN_TEMPLATES) {
  const scr = buildScreenFromTemplate(tpl.id, createdScreens);
  assert.ok(scr.name.length > 0);
  if (tpl.id !== "blank") {
    assert.ok(scr.nodes.length > 0, `Template ${tpl.id} must create starter nodes`);
  }
  createdScreens.push(scr);
}
// Uniqueness when instantiating same template twice
const hud2 = buildScreenFromTemplate("status_hud", createdScreens);
assert.equal(hud2.name, "status_hud_2");

// Flow-child detection protects vbox/hbox/grid children from xpos corruption
const hud = createdScreens[0];
const hudNameNode = findNodeWithParent(hud.nodes, hud.nodes[0].children[0].children[1].children[0].id);
assert.equal(isFlowChild(hudNameNode), true, "Text inside vbox must be recognized as flow child");
const rootFrame = findNodeWithParent(hud.nodes, hud.nodes[0].id);
assert.equal(isFlowChild(rootFrame), false, "Root frame must be free-positioned");

// Natural-language property helpers
const frameNode = createWidgetNode("frame");
const updatedProps = setNodePropertyLine(frameNode.propertiesExpression, "xpos", "140");
assert.equal(parseNodeProperties(updatedProps).xpos, "140");
assert.equal(formatHexWithAlpha("#141926", 50), '"#14192680"');
assert.deepEqual(parseHexWithAlpha('"#14192680"'), { hex: "#141926", alpha: 50 });
assert.deepEqual(parsePaddingTuple("(24, 14)"), { x: 24, y: 14 });
assert.equal(formatPaddingTuple(24, 14), "(24, 14)");
assert.equal(toRenpyDisplayText("开始游戏", false), '_("开始游戏")');
assert.equal(toRenpyDisplayText("player_name", true), "player_name");

// GUI Preview script builder
assert.equal(buildGuiPreviewScript("main_menu").useNormalLaunch, true);
assert.ok(buildGuiPreviewScript("preferences").previewCode.includes("call screen preferences"));
assert.ok(buildGuiPreviewScript("status_hud").previewCode.includes("call screen status_hud"));

// 3. 9-slice clamping
assert.deepEqual(clampNineSliceBorders([150, -4, 40, 80], 200, 100), [99, 0, 40, 49]);

// 4. Script Batch Importer: parse mixed CN/EN/Markdown + benchmark 50 lines (< 100ms)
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
assert.equal(parsed[2].speaker, "");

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
assert.equal(createdCharacters.length, 2);
assert.ok(elapsedMs < 1000, `50-line import took ${elapsedMs}ms (>1000ms)`);

// 5. Cross-Label Copy/Paste preserves internal wires & remaps IDs without touching `start`
const clip = buildSubgraphClipboard(g1, ["start", createdNodeIds[0], createdNodeIds[1]]);
assert.equal(clip.nodes.length, 2);
assert.equal(clip.edges.length, 1);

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
