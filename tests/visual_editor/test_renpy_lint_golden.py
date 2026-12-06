import json
import re
import subprocess
import tempfile
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
RENPY_EXE = ROOT / "renpy_test_runtime" / "renpy.exe"
RENPY_STDLIB_ENCODINGS = ROOT / "renpy_test_runtime" / "lib" / "python3.12" / "encodings"


class RenPyGeneratedAtlGrammarTests(unittest.TestCase):
    def test_v07_generated_atl_camera_pause_transform_grammar(self):
        """Verify ATL, matrixcolor, transform, camera & pause output matches Ren'Py 8.5.2 grammar."""
        node_script = """
import { generateStageAtlLines, formatTransformDefinitionCode } from './visual_editor/src/stage/atl_engine.js';

const reusable = formatTransformDefinitionCode({
  name: 'hero_dim_loop',
  scope: 'sprite',
  stageTransform: {
    enabled: true, coordMode: 'relative', xpos: 0.35, ypos: 1.0, xanchor: 0.5, yanchor: 1.0,
    zoom: 1.0, xzoom: 1.0, yzoom: 1.0, rotate: 0, alpha: 1.0, zpos: 0,
    matrixcolor: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: '#ffffff' }
  },
  stageMotion: {
    mode: 'keyframes',
    repeat: true,
    keyframes: [
      { id: 'k1', duration: 0.4, warper: 'easeout_quad', pauseBefore: 0, props: { xpos: 0.5, matrixcolor: { brightness: -0.28, saturation: 0.78, contrast: 1, sepia: 0, tint: '#ffeed4' } } },
      { id: 'k2', duration: 0.4, warper: 'ease', pauseBefore: 0.1, props: { xpos: 0.35, matrixcolor: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: '#ffffff' } } }
    ]
  }
});

const spriteInline = generateStageAtlLines(
  { enabled: true, coordMode: 'relative', xpos: 0.25, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, zoom: 1.05, alpha: 1.0 },
  { mode: 'preset', presetId: 'slide_left_in', presetDuration: 0.45, presetIntensity: 1.0, presetWarper: 'easeout_quad' },
  { isCamera: false }
);

const camInline = generateStageAtlLines(
  { enabled: true, coordMode: 'relative', xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5, zoom: 1.15 },
  { mode: 'preset', presetId: 'cam_zoom_in', presetDuration: 0.8, presetIntensity: 1.0, presetWarper: 'easeout_cubic' },
  { isCamera: true }
);

console.log(JSON.stringify({ reusable, spriteInline, camInline }));
"""
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", node_script],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        gen = json.loads(proc.stdout)

        # 1. Verify transform block structure & Ren'Py float/matrixcolor syntax
        reusable_lines = gen["reusable"].splitlines()
        self.assertEqual(reusable_lines[0], "transform hero_dim_loop:")
        self.assertEqual(reusable_lines[1], "    subpixel True")
        # Relative coords must carry decimal points so Ren'Py treats them as floats, not pixels
        self.assertRegex(gen["reusable"], r"xpos 0\.35\b")
        self.assertRegex(gen["reusable"], r"ypos 1\.0\b")
        self.assertIn('BrightnessMatrix(-0.28) * SaturationMatrix(0.78) * TintMatrix("#ffeed4")', gen["reusable"])
        self.assertIn("matrixcolor IdentityMatrix()", gen["reusable"])
        self.assertIn("    pause 0.1", gen["reusable"])
        self.assertEqual(reusable_lines[-1], "    repeat")

        # 2. Verify sprite preset ATL
        self.assertEqual(gen["spriteInline"][0], "subpixel True")
        self.assertTrue(any("easeout_quad 0.45" in line for line in gen["spriteInline"]))

        # 3. Verify camera preset ATL
        self.assertEqual(gen["camInline"][0], "subpixel True")
        self.assertTrue(any("easeout_cubic 0.8" in line and "zoom " in line for line in gen["camInline"]))

        # 4. If a full Ren'Py SDK with Python 3.12 stdlib is present, also run live `renpy.exe lint`
        if RENPY_EXE.is_file() and RENPY_STDLIB_ENCODINGS.exists():
            with tempfile.TemporaryDirectory() as tmp:
                ve_dir = Path(tmp) / "game" / "ve_generated"
                ve_dir.mkdir(parents=True)
                (ve_dir / "01_ve_definitions.rpy").write_text(
                    f'define e = Character("Eileen")\n\n{gen["reusable"]}\n',
                    encoding="utf-8",
                )
                story = "\n".join([
                    "label start:",
                    "    camera:",
                    "        perspective True",
                    *[f"        {line}" for line in gen["camInline"]],
                    "    window hide",
                    "    pause 0.5",
                    "    window show",
                    '    e "Hello"',
                    "    return",
                    "",
                ])
                (ve_dir / "10_ve_story_start.rpy").write_text(story, encoding="utf-8")
                lint = subprocess.run(
                    [str(RENPY_EXE), tmp, "lint"],
                    cwd=str(RENPY_EXE.parent),
                    capture_output=True,
                    text=True,
                    timeout=45,
                )
                self.assertEqual(lint.returncode, 0, lint.stdout + "\n" + lint.stderr)

    def test_preview_launcher_script_passes_real_renpy_lint(self):
        """Verify temporary play-from-node preview script passes real Ren'Py lint with zero errors."""
        if not (RENPY_EXE.is_file() and RENPY_STDLIB_ENCODINGS.exists()):
            self.skipTest("Full renpy_test_runtime not present")

        node_script = """
import { buildStageContextSnapshot } from './visual_editor/src/stage/context_replay.js';
import { buildNodePreviewScript } from './visual_editor/src/stage/preview_launcher.js';

const graph = {
  id: 'g1',
  label: 'start',
  nodes: [
    { id: 'start', type: 'start' },
    { id: 'd1', type: 'dialogue', content: 'Skipped draft line' },
    { id: 'sh1', type: 'image', imageMode: 'show', imageName: 'hero smile', stageTransform: { enabled: true, xpos: 0.4, ypos: 1.0, xanchor: 0.5, yanchor: 1.0, zoom: 0.85 } },
    { id: 'd2', type: 'dialogue', dialogueCharacterId: 'c1', content: 'Hello from preview!' }
  ],
  edges: [
    { id: 'e1', fromNodeId: 'd1', toNodeId: 'sh1' },
    { id: 'e2', fromNodeId: 'sh1', toNodeId: 'd2' }
  ]
};
const state = {
  characters: [{ id: 'c1', varName: 'e', displayName: 'Eileen' }],
  images: [{ id: 'i1', name: 'hero smile', definitionType: 'static', sourcePath: 'images/hero.png' }],
  transforms: [],
  graphs: [graph],
};
const snap = buildStageContextSnapshot(state, graph, 'd2', null);
const out = buildNodePreviewScript(
  { buildDefinitionsExportCode: () => 'define e = Character("Eileen")\\nimage hero smile = Solid("#cc6644", xysize=(320, 640))' },
  state,
  snap,
  'd2'
);
console.log(JSON.stringify(out));
"""
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", node_script],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        out = json.loads(proc.stdout)
        self.assertGreater(out["warpLine"], 1)

        with tempfile.TemporaryDirectory() as tmp:
            game_dir = Path(tmp) / "game"
            game_dir.mkdir(parents=True)
            (game_dir / "script.rpy").write_text("label start:\n    return\n", encoding="utf-8")
            (game_dir / "_ve_stage_preview.rpy").write_text(out["previewCode"], encoding="utf-8")
            lint = subprocess.run(
                [str(RENPY_EXE), tmp, "lint"],
                cwd=str(RENPY_EXE.parent),
                capture_output=True,
                text=True,
                timeout=45,
            )
            self.assertEqual(lint.returncode, 0, lint.stdout + "\n" + lint.stderr)

    def test_exported_gui_init_order_and_custom_screens_pass_real_renpy_lint(self):
        """Verify init offset = -2/-1/0 GUI export with 8-arg Borders, outlines, navigation, quick_menu & custom screen passes real Ren'Py lint."""
        if not (RENPY_EXE.is_file() and RENPY_STDLIB_ENCODINGS.exists()):
            self.skipTest("Full renpy_test_runtime not present")

        gui_rpy = "\n".join([
            "# Generated by Ren'Py Visual Editor",
            "init offset = -2",
            "",
            "init python:",
            '    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1280, 720):',
            "        gui.init(1280, 720)",
            "",
            'define gui.accent_color = "#22d3ee"',
            'define gui.dialogue_text_outlines = [ (2, "#000000", 1, 1) ]',
            "define gui.choice_button_borders = Borders(24, 12, 24, 12, -4, 6, -4, 6)",
            "define gui.choice_button_tile = True",
            "define gui.navigation_xpos = 48",
            "define gui.navigation_spacing = 8",
            "",
            "init offset = -1",
            "",
            "style choice_vbox:",
            "    ypos 300",
            "",
            "style quick_menu:",
            "    xalign 0.98",
            "    yalign 0.02",
            "",
            "screen navigation():",
            "    vbox:",
            '        style_prefix "navigation"',
            "        xpos gui.navigation_xpos",
            "        yalign 0.5",
            "        spacing gui.navigation_spacing",
            "        if main_menu:",
            '            textbutton _("Start") action Start()',
            '        textbutton _("Preferences") action ShowMenu("preferences")',
            '        textbutton _("Quit") action Quit(confirm=not main_menu)',
            "",
            "screen quick_menu():",
            "    zorder 100",
            "    if quick_menu:",
            "        hbox:",
            '            style_prefix "quick"',
            "            style 'quick_menu'",
            '            textbutton _("Back") action Rollback()',
            '            textbutton _("Prefs") action ShowMenu("preferences")',
            "",
            "screen status_hud():",
            "    zorder 50",
            "    frame:",
            "        xpos 80",
            "        ypos 80",
            "        xsize 380",
            "        ysize 220",
            "        padding (20, 16)",
            '        background "#141926e6"',
            "        vbox:",
            "            spacing 12",
            '            text _("Status Panel"):',
            "                size 26",
            '                color "#f4f6fb"',
            "            bar:",
            "                value StaticValue(70, 100)",
            "                xsize 240",
            "                ysize 24",
            '            textbutton _("Close"):',
            "                action Return()",
            "",
            "init offset = 0",
            "",
            'define config.name = _("GUI Lint Test")',
            "default quick_menu = True",
            "",
        ])

        with tempfile.TemporaryDirectory() as tmp:
            ve_dir = Path(tmp) / "game" / "ve_generated"
            ve_dir.mkdir(parents=True)
            (ve_dir / "02_ve_gui.rpy").write_text(gui_rpy, encoding="utf-8")
            (ve_dir / "10_ve_story_start.rpy").write_text(
                'label start:\n    call screen status_hud\n    "Done."\n    return\n',
                encoding="utf-8",
            )
            lint = subprocess.run(
                [str(RENPY_EXE), tmp, "lint"],
                cwd=str(RENPY_EXE.parent),
                capture_output=True,
                text=True,
                timeout=45,
            )
            self.assertEqual(lint.returncode, 0, lint.stdout + "\n" + lint.stderr)

    def test_v09_narrative_bubble_nvl_multiple_audio_filter_and_persistent_lint(self):
        """Verify v0.9 RC generated features (NVL, Bubble, Multiple, Splashscreen, Persistent, AudioFilter, _()) pass real Ren'Py lint."""
        if not (RENPY_EXE.is_file() and RENPY_STDLIB_ENCODINGS.exists()):
            self.skipTest("Full renpy_test_runtime not present")

        node_script = """
import { formatBubbleSetupStatement, formatAudioFilterStatement } from './visual_editor/src/core/v09_features.js';
console.log(JSON.stringify({
  bubbleStmt: formatBubbleSetupStatement('eileen', { x: 640, y: 120, w: 500, h: 170 }, 'bottom_left'),
  reverbStmt: formatAudioFilterStatement('music', 'reverb', true),
  phoneStmt: formatAudioFilterStatement('voice', 'phone', true),
  clearStmt: formatAudioFilterStatement('music', 'clear', true),
}));
"""
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", node_script],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        gen = json.loads(proc.stdout)

        with tempfile.TemporaryDirectory() as tmp:
            ve_dir = Path(tmp) / "game" / "ve_generated"
            ve_dir.mkdir(parents=True)
            (ve_dir / "00_ve_settings.rpy").write_text(
                "default persistent.saw_ending = False\ndefault player_name = \"\"\n",
                encoding="utf-8",
            )
            (ve_dir / "01_ve_definitions.rpy").write_text(
                "\n".join([
                    'define e = Character(_("Eileen"), image="eileen")',
                    'define eb = Character(_("Eileen"), kind=bubble, retain=True, image="eileen")',
                    'define l = Character(_("Lucy"))',
                    'define n = Character(None, kind=nvl)',
                    "",
                ]),
                encoding="utf-8",
            )
            (ve_dir / "10_ve_story_splashscreen.rpy").write_text(
                'label splashscreen:\n    scene black\n    pause 0.5\n    "Studio Presents"\n    return\n',
                encoding="utf-8",
            )
            (ve_dir / "10_ve_story_start.rpy").write_text(
                "\n".join([
                    "label start:",
                    f"    {gen['reverbStmt']}",
                    f"    {gen['bubbleStmt']}",
                    '    eb "Testing bubble placement."',
                    f"    {gen['phoneStmt']}",
                    '    e "Simultaneous line one." (multiple=2)',
                    '    l "Simultaneous line two." (multiple=2)',
                    "    nvl clear",
                    '    n "NVL paragraph one."',
                    '    n "NVL paragraph two."',
                    "    nvl clear",
                    '    $ player_name = renpy.input(_("What is your name?")).strip()',
                    "    $ persistent.saw_ending = True",
                    f"    {gen['clearStmt']}",
                    "    return",
                    "",
                ]),
                encoding="utf-8",
            )
            lint = subprocess.run(
                [str(RENPY_EXE), tmp, "lint"],
                cwd=str(RENPY_EXE.parent),
                capture_output=True,
                text=True,
                timeout=45,
            )
            self.assertEqual(lint.returncode, 0, lint.stdout + "\n" + lint.stderr)

    def test_built_in_showcase_project_passes_real_renpy_lint(self):
        """Verify built-in examples/visual_editor_showcase passes real Ren'Py lint with zero issues."""
        if not (RENPY_EXE.is_file() and RENPY_STDLIB_ENCODINGS.exists()):
            self.skipTest("Full renpy_test_runtime not present")

        import shutil
        showcase_src = ROOT / "examples" / "visual_editor_showcase"
        self.assertTrue(showcase_src.is_dir())
        with tempfile.TemporaryDirectory() as tmp:
            dst = Path(tmp) / "visual_editor_showcase"
            shutil.copytree(showcase_src, dst)
            lint = subprocess.run(
                [str(RENPY_EXE), str(dst), "lint"],
                cwd=str(RENPY_EXE.parent),
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=45,
            )
            self.assertEqual(lint.returncode, 0, lint.stdout + "\n" + lint.stderr)
            self.assertIn("The game contains 8 dialogue blocks", lint.stdout)

    def test_pro_animation_workbench_passes_real_renpy_compile_and_lint(self):
        """Verify parallel ATL, curved knot, blur, crop, repeat N, all 7 custom transitions & blink choice: pass real Ren'Py 8.5.2 compile + lint."""
        if not (RENPY_EXE.is_file() and RENPY_STDLIB_ENCODINGS.exists()):
            self.skipTest("Full renpy_test_runtime not present")

        import struct
        import zlib

        def make_tiny_png(w: int, h: int, rgb: tuple[int, int, int]) -> bytes:
            def chunk(tag: bytes, data: bytes) -> bytes:
                return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", zlib.crc32(tag + data) & 0xFFFFFFFF)
            ihdr = struct.pack(">IIBBBBB", w, h, 8, 2, 0, 0, 0)
            row = b"\x00" + bytes(rgb) * w
            raw = row * h
            return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")

        node_script = """
import { formatTransformDefinitionCode, PARALLEL_TRACK_TEMPLATES, createParallelTrack, normalizeStageMotion, upsertChannelKeyframe } from './visual_editor/src/stage/atl_engine.js';
import { buildTransitionExpression } from './visual_editor/src/core/transition_builder.js';
import { buildBlinkSequenceSteps, formatSingleFrameOrChoiceAtlLines } from './visual_editor/src/stage/frame_anim_editor.js';

const baseT = {
  enabled: true, coordMode: 'relative', xpos: 0.25, ypos: 1.0, xanchor: 0.5, yanchor: 1.0,
  zoom: 1.0, xzoom: 1.0, yzoom: 1.0, rotate: 0, alpha: 1.0, blend: 'add', zpos: 0, blur: 0, crop: null,
  matrixcolor: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: '#ffffff' }
};

const chMotion = normalizeStageMotion(null);
upsertChannelKeyframe(chMotion, 'scale', 0.0, { zoom: 1.0, xzoom: 1.0, yzoom: 1.0 });
upsertChannelKeyframe(chMotion, 'scale', 0.8, { zoom: 1.25, xzoom: 1.0, yzoom: 1.0 }, { warper: 'easeout_back' });
upsertChannelKeyframe(chMotion, 'opacity', 0.2, { alpha: 0.0 });
upsertChannelKeyframe(chMotion, 'opacity', 0.7, { alpha: 1.0 }, { warper: 'ease' });
upsertChannelKeyframe(chMotion, 'rotate', 0.0, { rotate: -6 });
upsertChannelKeyframe(chMotion, 'rotate', 0.9, { rotate: 6 }, { warper: 'easeout_quad' });
const capcutChannelsTransform = formatTransformDefinitionCode({
  name: 'capcut_channels_blend_add',
  scope: 'sprite',
  stageTransform: baseT,
  stageMotion: chMotion,
});

const proTransform = formatTransformDefinitionCode({
  name: 'pro_arc_cutin_parallel',
  scope: 'sprite',
  stageTransform: baseT,
  stageMotion: {
    mode: 'keyframes',
    repeat: false,
    repeatCount: 2,
    keyframes: [
      { id: 'k1', duration: 0.5, warper: 'easeout_back', pauseBefore: 0.1, knot: { x: 0.45, y: 0.55 }, props: { xpos: 0.72, ypos: 0.95, xzoom: 1.12, yzoom: 0.9, rotate: 8, blur: 4.5, crop: { x: 0, y: 0.15, w: 1, h: 0.45 } } },
      { id: 'k2', duration: 0.4, warper: 'ease', pauseBefore: 0, props: { xpos: 0.5, ypos: 1.0, xzoom: 1, yzoom: 1, rotate: 0, blur: 0, crop: null } }
    ],
    parallelTracks: [
      createParallelTrack(0, PARALLEL_TRACK_TEMPLATES[0].build(baseT)),
      createParallelTrack(1, PARALLEL_TRACK_TEMPLATES[3].build(baseT))
    ]
  }
});

const transitions = [
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'Dissolve', duration: 0.6 } }),
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'Fade', outTime: 0.1, holdTime: 0.05, inTime: 0.3, color: '#ffffff' } }),
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'CropMove', duration: 0.5, mode: 'irisout' } }),
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'PushMove', duration: 0.5, pushMode: 'pushleft' } }),
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'Pixellate', duration: 0.5, steps: 5 } }),
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'ImageDissolve', maskImage: 'images/mask.png', duration: 0.7, ramplen: 16, reverse: true } }),
  buildTransitionExpression({ transitionMode: 'custom', transitionCustom: { type: 'MoveTransition', duration: 0.4 } }),
];

const blinkSteps = buildBlinkSequenceSteps({
  openImage: 'images/frame_open.png',
  halfImage: 'images/frame_half.png',
  closedImage: 'images/frame_closed.png',
  minPause: 2.0,
  midPause: 3.5,
  maxPause: 5.0,
});
const blinkLines = blinkSteps.flatMap((s) => (s.type === 'repeat' ? ['    repeat'] : formatSingleFrameOrChoiceAtlLines(s)));
const crossfadeLines = [
  ...formatSingleFrameOrChoiceAtlLines({ type: 'frame', image: 'images/frame_open.png', duration: '0.15' }),
  ...formatSingleFrameOrChoiceAtlLines({ type: 'frame', image: 'images/frame_closed.png', duration: '0.15', transition: 'dissolve', transitionDuration: '0.08' }),
  '    repeat',
];

console.log(JSON.stringify({ proTransform, capcutChannelsTransform, transitions, blinkLines, crossfadeLines }));
"""
        proc = subprocess.run(
            ["node", "--input-type=module", "-e", node_script],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            check=True,
        )
        gen = json.loads(proc.stdout)

        with tempfile.TemporaryDirectory() as tmp:
            game_dir = Path(tmp) / "game"
            img_dir = game_dir / "images"
            ve_dir = game_dir / "ve_generated"
            img_dir.mkdir(parents=True)
            ve_dir.mkdir(parents=True)

            (img_dir / "mask.png").write_bytes(make_tiny_png(16, 16, (180, 180, 180)))
            (img_dir / "frame_open.png").write_bytes(make_tiny_png(32, 32, (80, 160, 220)))
            (img_dir / "frame_half.png").write_bytes(make_tiny_png(32, 32, (120, 140, 180)))
            (img_dir / "frame_closed.png").write_bytes(make_tiny_png(32, 32, (160, 100, 140)))

            defs_rpy = "\n".join([
                gen["proTransform"],
                "",
                gen["capcutChannelsTransform"],
                "",
                "image hero blink:",
                *gen["blinkLines"],
                "",
                "image fire loop:",
                *gen["crossfadeLines"],
                "",
            ])
            (ve_dir / "01_ve_definitions.rpy").write_text(defs_rpy, encoding="utf-8")

            story_lines = [
                "label start:",
                "    scene black",
                "    show hero blink at pro_arc_cutin_parallel",
                "    show fire loop at capcut_channels_blend_add",
            ]
            for idx, tr in enumerate(gen["transitions"]):
                story_lines.append(f"    with {tr}")
                story_lines.append(f'    "Transition {idx + 1}: OK"')
            story_lines.extend([
                "    show fire loop at center",
                '    "Animation workbench verified."',
                "    return",
                "",
            ])
            (ve_dir / "10_ve_story_start.rpy").write_text("\n".join(story_lines), encoding="utf-8")

            comp = subprocess.run(
                [str(RENPY_EXE), tmp, "compile"],
                cwd=str(RENPY_EXE.parent),
                capture_output=True,
                text=True,
                timeout=45,
            )
            self.assertEqual(comp.returncode, 0, comp.stdout + "\n" + comp.stderr)

            lint = subprocess.run(
                [str(RENPY_EXE), tmp, "lint"],
                cwd=str(RENPY_EXE.parent),
                capture_output=True,
                text=True,
                timeout=45,
            )
            self.assertEqual(lint.returncode, 0, lint.stdout + "\n" + lint.stderr)


if __name__ == "__main__":
    unittest.main()
