import json
import os
import struct
import sys
import tempfile
import unittest
import urllib.error
import urllib.request
import zlib
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
sys.path.insert(0, str(ROOT / "launcher" / "game"))

import visual_editor_bridge as veb  # noqa: E402


class DummyProject:
    def __init__(self, path: str):
        self.path = path
        self.gamedir = os.path.join(path, "game")
        self.name = os.path.basename(path)


def make_png(width: int, height: int) -> bytes:
    def chunk(tag: bytes, data: bytes) -> bytes:
        crc = zlib.crc32(tag + data) & 0xFFFFFFFF
        return struct.pack(">I", len(data)) + tag + data + struct.pack(">I", crc)

    ihdr = struct.pack(">IIBBBBB", width, height, 8, 2, 0, 0, 0)
    raw = b"".join(b"\x00" + b"\x00\x00\x00" * width for _ in range(height))
    return b"\x89PNG\r\n\x1a\n" + chunk(b"IHDR", ihdr) + chunk(b"IDAT", zlib.compress(raw)) + chunk(b"IEND", b"")


class VisualEditorBridgeTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.project = DummyProject(self.tmp.name)
        os.makedirs(os.path.join(self.project.gamedir, "images"), exist_ok=True)
        Path(self.project.gamedir, "gui.rpy").write_text("init python:\n    gui.init(1920, 1080)\n", encoding="utf-8")
        Path(self.project.gamedir, "images", "hero.png").write_bytes(make_png(480, 900))
        Path(self.project.gamedir, "secret.rpy").write_text("label start:\n    pass\n", encoding="utf-8")
        self.bridge = veb.VisualEditorBridge(self.project, renpy_base=str(ROOT))
        self.token = self.bridge.token

    def tearDown(self):
        self.bridge.stop()
        self.tmp.cleanup()

    def post_json(self, route: str, body: dict) -> dict:
        req = urllib.request.Request(
            self.bridge.url + route,
            data=json.dumps(body).encode("utf-8"),
            headers={"Content-Type": "application/json", "X-Visual-Editor-Token": self.token},
            method="POST",
        )
        with urllib.request.urlopen(req) as resp:
            return json.loads(resp.read().decode("utf-8"))

    def test_editor_js_mime_type_for_es_modules(self):
        with urllib.request.urlopen(self.bridge.url + "editor/app.js") as resp:
            content_type = resp.headers.get("Content-Type", "")
            self.assertIn("javascript", content_type)

    def test_project_assets_and_dimensions(self):
        with urllib.request.urlopen(self.bridge.url + f"project_assets?token={self.token}") as resp:
            data = json.loads(resp.read().decode("utf-8"))
        self.assertTrue(data["ok"])
        self.assertEqual(data["assets"]["screenSize"], {"width": 1920, "height": 1080})
        imgs = data["assets"]["images"]
        self.assertEqual(len(imgs), 1)
        self.assertEqual(imgs[0]["path"], "images/hero.png")
        self.assertEqual(imgs[0]["width"], 480)
        self.assertEqual(imgs[0]["height"], 900)

    def test_project_media_etag_range_and_sandbox(self):
        media_url = self.bridge.url + f"project_file/images/hero.png?token={self.token}"
        with urllib.request.urlopen(media_url) as resp:
            self.assertEqual(resp.status, 200)
            self.assertEqual(resp.headers.get("Content-Type"), "image/png")
            etag = resp.headers.get("ETag")
            self.assertTrue(etag)

        req_304 = urllib.request.Request(media_url, headers={"If-None-Match": etag})
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(req_304)
        self.assertEqual(ctx.exception.code, 304)

        req_range = urllib.request.Request(media_url, headers={"Range": "bytes=0-7"})
        with urllib.request.urlopen(req_range) as resp:
            self.assertEqual(resp.status, 206)
            self.assertEqual(resp.read(), b"\x89PNG\r\n\x1a\n")

        for disallowed in ("secret.rpy", "../secret.png", "images/../../secret.rpy"):
            with self.assertRaises(urllib.error.HTTPError) as ctx:
                urllib.request.urlopen(self.bridge.url + f"project_file/{disallowed}?token={self.token}")
            self.assertEqual(ctx.exception.code, 404)

    def test_atomic_state_snapshots_and_restore(self):
        self.post_json("state", {"state": {"schemaVersion": 2, "rev": 1}})
        self.post_json("state", {"state": {"schemaVersion": 2, "rev": 2}})
        # First overwrite snapshots rev=1; second overwrite snapshots rev=2; third identical save deduplicates.
        self.post_json("state", {"state": {"schemaVersion": 2, "rev": 2}})
        self.post_json("state", {"state": {"schemaVersion": 2, "rev": 2}})

        with urllib.request.urlopen(self.bridge.url + f"backups?token={self.token}") as resp:
            snaps = json.loads(resp.read().decode("utf-8"))["snapshots"]
        self.assertEqual(len(snaps), 2)

        oldest_snap = snaps[-1]
        restored = self.post_json("restore_backup", {"id": oldest_snap["id"]})
        self.assertTrue(restored["ok"])
        self.assertEqual(restored["state"]["rev"], 1)

    def test_multi_file_export_and_stale_cleanup(self):
        exp1 = self.post_json("export", {
            "state": {"schemaVersion": 2, "rev": 3},
            "exportLayout": "multi_file",
            "artifacts": [
                {"type": "managed_file", "path": "game/ve_generated/00_ve_definitions.rpy", "code": 'define e = Character("E")\n'},
                {"type": "managed_file", "path": "game/ve_generated/10_ve_story_start.rpy", "code": 'label start:\n    e "Hi"\n'},
                {"type": "managed_file", "path": "game/ve_generated/10_ve_story_old.rpy", "code": "label old:\n    return\n"},
            ],
        })
        self.assertTrue(exp1["ok"])
        self.assertEqual(exp1["layout"], "multi_file")
        old_file = Path(self.project.gamedir, "ve_generated", "10_ve_story_old.rpy")
        self.assertTrue(old_file.is_file())

        exp2 = self.post_json("export", {
            "state": {"schemaVersion": 2, "rev": 4},
            "exportLayout": "multi_file",
            "artifacts": [
                {"type": "managed_file", "path": "game/ve_generated/00_ve_definitions.rpy", "code": 'define e = Character("E")\n'},
                {"type": "managed_file", "path": "game/ve_generated/10_ve_story_start.rpy", "code": 'label start:\n    e "Hi"\n'},
            ],
        })
        self.assertTrue(exp2["ok"])
        self.assertFalse(old_file.exists())
        self.assertTrue(Path(self.project.gamedir, "secret.rpy").is_file())

    def test_preview_file_cleanup_and_validation(self):
        preview_path = Path(veb.get_visual_editor_preview_path(self.project))
        preview_path.write_text("label _ve_stage_preview_run:\n    return\n", encoding="utf-8")
        self.assertTrue(veb.is_visual_editor_generated_script_path(self.project, str(preview_path)))

        # Exporting automatically cleans up any leftover temporary preview file
        exp = self.post_json("export", {
            "state": {"schemaVersion": 2, "rev": 5},
            "exportLayout": "multi_file",
            "artifacts": [
                {"type": "managed_file", "path": "game/ve_generated/10_ve_story_start.rpy", "code": "label start:\n    return\n"},
            ],
        })
        self.assertTrue(exp["ok"])
        self.assertFalse(preview_path.exists())

        # Empty previewCode returns 400
        req = urllib.request.Request(
            self.bridge.url + "launch_preview",
            data=json.dumps({"previewCode": ""}).encode("utf-8"),
            headers={"Content-Type": "application/json", "X-Visual-Editor-Token": self.token},
            method="POST",
        )
        with self.assertRaises(urllib.error.HTTPError) as ctx:
            urllib.request.urlopen(req)
        self.assertEqual(ctx.exception.code, 400)

    def test_real_renpy_lint_endpoint_maps_node_errors(self):
        renpy_exe = veb.find_renpy_executable(str(ROOT))
        if not renpy_exe or not (ROOT / "renpy_test_runtime" / "lib" / "python3.12" / "encodings").exists():
            self.skipTest("Full renpy_test_runtime not present")

        # Remove dummy secret.rpy start label so our multi-file start label is canonical
        secret = Path(self.project.gamedir, "secret.rpy")
        if secret.exists():
            secret.unlink()

        # 1. Clean export passes real Ren'Py lint
        clean_res = self.post_json("lint", {
            "state": {"schemaVersion": 2, "rev": 6},
            "exportLayout": "multi_file",
            "exportBeforeLint": True,
            "artifacts": [
                {
                    "type": "managed_file",
                    "path": "game/ve_generated/10_ve_story_start.rpy",
                    "code": 'label start:\n    # @ve:node=graph_start:node_ok\n    "All good."\n    return\n',
                },
            ],
        })
        self.assertTrue(clean_res["ok"])
        self.assertTrue(clean_res["passed"], clean_res.get("rawOutput"))
        self.assertEqual(clean_res["errorCount"], 0)

        # 2. Intentional bad jump maps back to exact graphId & nodeId!
        bad_res = self.post_json("lint", {
            "state": {"schemaVersion": 2, "rev": 7},
            "exportLayout": "multi_file",
            "exportBeforeLint": True,
            "artifacts": [
                {
                    "type": "managed_file",
                    "path": "game/ve_generated/10_ve_story_start.rpy",
                    "code": (
                        "label start:\n"
                        "    # @ve:node=graph_start:node_bad_jump\n"
                        "    jump nonexistent_target_label\n"
                        "    return\n"
                    ),
                },
            ],
        })
        self.assertTrue(bad_res["ok"])
        self.assertFalse(bad_res["passed"])
        self.assertGreaterEqual(bad_res["errorCount"], 1)
        mapped = [
            i for i in bad_res["issues"]
            if i.get("graphId") == "graph_start" and i.get("nodeId") == "node_bad_jump"
        ]
        self.assertTrue(mapped, f"Expected error mapped to node_bad_jump, got: {bad_res['issues']}")

    def test_export_gui_endpoint(self):
        Path(self.project.gamedir, "gui.rpy").write_text("define gui.accent_color = '#0099cc'\n", encoding="utf-8")
        res = self.post_json("export_gui", {
            "state": {"schemaVersion": 2, "rev": 8},
            "guiCode": 'init offset = -2\n\ndefine gui.accent_color = "#22d3ee"\n',
        })
        self.assertTrue(res["ok"])
        self.assertEqual(res["guiExportPath"], "game/ve_generated/02_ve_gui.rpy")
        self.assertIn("gui.rpy", res["legacyGuiFiles"])
        written = Path(self.project.gamedir, "ve_generated", "02_ve_gui.rpy").read_text(encoding="utf-8")
        self.assertIn("init offset = -2", written)
        self.assertIn('#22d3ee', written)


if __name__ == "__main__":
    unittest.main()
