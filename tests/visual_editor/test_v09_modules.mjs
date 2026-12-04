import assert from "node:assert/strict";
import {
  BUBBLE_TAIL_OPTIONS,
  AUDIO_FILTER_PRESETS,
  normalizeBubbleArea,
  normalizeBubbleTail,
  formatBubbleSetupStatement,
  formatAudioFilterStatement,
  V09_I18N,
} from "../../visual_editor/src/core/v09_features.js";
import { buildStageContextSnapshot } from "../../visual_editor/src/stage/context_replay.js";
import { CORE_GUI_ARTWORK_SLOTS } from "../../visual_editor/src/gui/gui_state_helpers.js";

// 1. Bubble normalization & statement formatting
{
  const a = normalizeBubbleArea({ x: -100, y: 9999, w: 50, h: 10 }, { width: 1920, height: 1080 });
  assert.equal(a.x, 0);
  assert.equal(a.w, 180);
  assert.equal(a.h, 96);
  assert.equal(a.y, 1080 - 96);

  assert.equal(normalizeBubbleTail("thought"), "thought");
  assert.equal(normalizeBubbleTail("bogus"), "bottom_left");
  assert.equal(BUBBLE_TAIL_OPTIONS.length, 5);

  const stmtTagged = formatBubbleSetupStatement("eileen", { x: 700, y: 120, w: 480, h: 170 }, "bottom_right");
  assert.equal(
    stmtTagged,
    '$ bubble.tag_properties["eileen"] = { "area": (700, 120, 480, 170), "properties": "bottom_right" }',
  );

  const stmtNone = formatBubbleSetupStatement("", { x: 700, y: 120, w: 480, h: 170 }, "thought");
  assert.equal(
    stmtNone,
    '$ bubble.tag_properties[None] = { "area": (700, 120, 480, 170), "properties": "thought" }',
  );
}

// 2. AudioFilter presets
{
  assert.equal(AUDIO_FILTER_PRESETS.length, 7);
  assert.equal(formatAudioFilterStatement("music", "", true), "");
  assert.equal(
    formatAudioFilterStatement("music", "clear", true),
    '$ renpy.music.set_audio_filter("music", None, replace=True)',
  );
  assert.equal(
    formatAudioFilterStatement("voice", "phone", false),
    '$ renpy.music.set_audio_filter("voice", [renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)])',
  );
  for (const id of ["reverb", "phone", "muffled", "underwater", "highpass"]) {
    const line = formatAudioFilterStatement("music", id, true);
    assert.ok(line.startsWith('$ renpy.music.set_audio_filter("music", '), `Unexpected line for ${id}: ${line}`);
    assert.ok(line.endsWith(", replace=True)"), `Missing replace=True for ${id}`);
  }
}

// 3. Presplash slot exists in GUI artwork slots
{
  assert.ok(
    CORE_GUI_ARTWORK_SLOTS.some((s) => s.path === "presplash.png"),
    "Expected presplash.png artwork slot in CORE_GUI_ARTWORK_SLOTS",
  );
}

// 4. Context replay: NVL stack + nvl clear before/after, Bubble, Multiple
{
  const state = {
    characters: [
      { id: "e", name: "Eileen", kind: "adv", whoColor: "#8ab8ff" },
      { id: "eb", name: "Eileen", kind: "bubble", retain: true, image: "eileen", whoColor: "#2a5db0" },
      { id: "l", name: "Lucy", kind: "adv", whoColor: "#f09c82" },
      { id: "n", name: "Narrator", kind: "nvl", whoColor: "#ffffff" },
    ],
    images: [],
    transforms: [],
  };
  const graph = {
    id: "g_v09",
    label: "start",
    nodes: [
      { id: "start", type: "start" },
      { id: "n1", type: "dialogue", dialogueCharacterId: "n", content: "First NVL paragraph." },
      { id: "n2", type: "dialogue", dialogueCharacterId: "n", content: "Second NVL paragraph." },
      { id: "n3", type: "dialogue", dialogueCharacterId: "n", dialogueNvlClear: "before", content: "Fresh NVL page." },
      {
        id: "b1",
        type: "dialogue",
        dialogueCharacterId: "eb",
        dialogueBubbleEnabled: true,
        dialogueBubbleArea: { x: 600, y: 150, w: 500, h: 160 },
        dialogueBubbleTail: "top_right",
        content: "Bubble says hi!",
      },
      {
        id: "m1",
        type: "dialogue",
        dialogueCharacterId: "e",
        content: "Left speaker line",
        dialogueMultipleEnabled: true,
        dialogueMultipleSpeakerId: "l",
        dialogueMultipleText: "Right speaker line",
      },
    ],
    edges: [
      { id: "e1", fromNodeId: "start", toNodeId: "n1" },
      { id: "e2", fromNodeId: "n1", toNodeId: "n2" },
      { id: "e3", fromNodeId: "n2", toNodeId: "n3" },
      { id: "e4", fromNodeId: "n3", toNodeId: "b1" },
      { id: "e5", fromNodeId: "b1", toNodeId: "m1" },
    ],
  };

  const snapN2 = buildStageContextSnapshot(state, graph, "n2");
  assert.equal(snapN2.dialogue.mode, "nvl");
  assert.equal(snapN2.dialogue.nvlEntries.length, 2);
  assert.equal(snapN2.dialogue.nvlEntries[0].text, "First NVL paragraph.");
  assert.equal(snapN2.dialogue.nvlEntries[1].text, "Second NVL paragraph.");

  const snapN3 = buildStageContextSnapshot(state, graph, "n3");
  assert.equal(snapN3.dialogue.mode, "nvl");
  assert.equal(snapN3.dialogue.nvlEntries.length, 1);
  assert.equal(snapN3.dialogue.nvlEntries[0].text, "Fresh NVL page.");

  const snapB1 = buildStageContextSnapshot(state, graph, "b1");
  assert.equal(snapB1.dialogue.mode, "bubble");
  assert.equal(snapB1.dialogue.bubbleTail, "top_right");
  assert.deepEqual(snapB1.dialogue.bubbleArea, { x: 600, y: 150, w: 500, h: 160 });

  const snapM1 = buildStageContextSnapshot(state, graph, "m1");
  assert.equal(snapM1.dialogue.mode, "multiple");
  assert.equal(snapM1.dialogue.speaker, "Eileen");
  assert.equal(snapM1.dialogue.text, "Left speaker line");
  assert.equal(snapM1.dialogue.partnerSpeaker, "Lucy");
  assert.equal(snapM1.dialogue.partnerText, "Right speaker line");
}

// 5. V09_I18N parity sanity
{
  const enKeys = Object.keys(V09_I18N.en).sort();
  assert.deepEqual(Object.keys(V09_I18N["zh-CN"]).sort(), enKeys);
  assert.deepEqual(Object.keys(V09_I18N["zh-TW"]).sort(), enKeys);
  assert.deepEqual(Object.keys(V09_I18N.ja).sort(), enKeys);
  assert.ok(enKeys.length >= 25);
}

console.log("[test_v09_modules] ALL PASSED");
