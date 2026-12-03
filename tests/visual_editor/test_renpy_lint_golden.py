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


if __name__ == "__main__":
    unittest.main()
