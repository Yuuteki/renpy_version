import os
import subprocess
import sys
import unittest
from pathlib import Path
from types import SimpleNamespace

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "launcher" / "game"))

import visual_editor_bridge as bridge  # noqa: E402


def make_project(path: Path):
    return SimpleNamespace(
        path=str(path),
        gamedir=str(path / "game"),
        name=path.name,
    )


class LegacyProjectImportRegressionTests(unittest.TestCase):
    def test_import_official_the_question_project(self):
        project_dir = ROOT / "the_question"
        if not project_dir.is_dir():
            self.skipTest("Official the_question sample not present")

        imported = bridge.build_visual_editor_import_state(make_project(project_dir))
        self.assertIsNotNone(imported)
        self.assertIn("state", imported)
        self.assertIn("summary", imported)

        summary = imported["summary"]
        self.assertGreater(summary.get("guiVariableCount", 0), 10)
        self.assertGreater(summary.get("screenCount", 0), 5)
        self.assertGreater(summary.get("configCount", 0), 0)

    def test_import_built_in_showcase_project(self):
        project_dir = ROOT / "examples" / "visual_editor_showcase"
        self.assertTrue(project_dir.is_dir(), "Built-in showcase project missing")

        imported = bridge.build_visual_editor_import_state(make_project(project_dir))
        self.assertIsNotNone(imported)
        summary = imported["summary"]
        self.assertGreater(summary.get("guiVariableCount", 0), 5)
        self.assertGreater(summary.get("screenCount", 0), 3)

        # Verify visual_editor/project.json loads cleanly & passes health scan
        import json
        proj = make_project(project_dir)
        state_path = Path(bridge.get_visual_editor_state_path(proj))
        self.assertTrue(state_path.is_file())
        state = json.loads(state_path.read_text(encoding="utf-8"))
        self.assertEqual(state.get("schemaVersion"), 2)
        labels = [g.get("label") for g in state.get("graphs", [])]
        self.assertIn("splashscreen", labels)
        self.assertIn("start", labels)
        health = bridge.build_visual_editor_health_snapshot(proj, state)
        self.assertIsInstance(health, dict)

    def test_cross_platform_command_helpers(self):
        cmd_exe = bridge.build_renpy_command("C:/renpy/renpy.exe", "C:/proj", "lint")
        self.assertEqual(cmd_exe, ["C:/renpy/renpy.exe", "C:/proj", "lint"])

        cwd = bridge.get_renpy_working_dir(str(ROOT / "renpy_test_runtime" / "renpy.exe"), str(ROOT))
        self.assertEqual(cwd, str(ROOT))

        kwargs_no_hide = bridge.get_subprocess_extra_kwargs(hide_window=False)
        self.assertEqual(kwargs_no_hide, {})

    def test_i18n_utf8_and_three_locale_parity_script(self):
        proc = subprocess.run(
            [sys.executable, str(ROOT / "scripts" / "check_i18n.py")],
            cwd=str(ROOT),
            capture_output=True,
            text=True,
            encoding="utf-8",
            check=False,
        )
        self.assertEqual(proc.returncode, 0, proc.stdout + "\n" + proc.stderr)
        self.assertIn("[check_i18n] PASS", proc.stdout)


if __name__ == "__main__":
    unittest.main()
