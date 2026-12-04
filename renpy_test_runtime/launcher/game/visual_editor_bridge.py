# Copyright 2026 Ren'Py Visual Editor Contributors
#
# Local HTTP bridge, project importer, asset proxy, and safe persistence layer
# for the embedded Ren'Py Visual Editor.

from __future__ import annotations

import ast
import base64
import datetime
import hashlib
import json
import mimetypes
import os
import os.path
import re
import shutil
import struct
import subprocess
import sys
import tempfile
import threading
import time
import urllib.parse
import uuid

from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

visual_editor_bridge = None

EXPLICIT_MIME_TYPES = {
    ".html": "text/html; charset=utf-8",
    ".htm": "text/html; charset=utf-8",
    ".js": "application/javascript; charset=utf-8",
    ".mjs": "application/javascript; charset=utf-8",
    ".css": "text/css; charset=utf-8",
    ".json": "application/json; charset=utf-8",
    ".svg": "image/svg+xml",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".jpeg": "image/jpeg",
    ".webp": "image/webp",
    ".gif": "image/gif",
    ".avif": "image/avif",
    ".bmp": "image/bmp",
    ".ico": "image/x-icon",
    ".woff2": "font/woff2",
    ".woff": "font/woff",
    ".ttf": "font/ttf",
    ".otf": "font/otf",
    ".ogg": "audio/ogg",
    ".opus": "audio/opus",
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".flac": "audio/flac",
    ".webm": "video/webm",
    ".mp4": "video/mp4",
    ".ogv": "video/ogg",
}

ALLOWED_IMAGE_EXTENSIONS = frozenset({
    ".png", ".webp", ".jpg", ".jpeg", ".gif", ".avif", ".svg", ".bmp",
})
ALLOWED_AUDIO_EXTENSIONS = frozenset({
    ".ogg", ".opus", ".mp3", ".wav", ".flac",
})
ALLOWED_FONT_EXTENSIONS = frozenset({
    ".ttf", ".otf", ".woff", ".woff2",
})
ALLOWED_VIDEO_EXTENSIONS = frozenset({
    ".webm", ".mp4", ".ogv",
})
ALLOWED_PROJECT_MEDIA_EXTENSIONS = (
    ALLOWED_IMAGE_EXTENSIONS
    | ALLOWED_AUDIO_EXTENSIONS
    | ALLOWED_FONT_EXTENSIONS
    | ALLOWED_VIDEO_EXTENSIONS
)

ASSET_SCAN_SKIP_DIRS = frozenset({
    "cache", "saves", "tl", "ve_generated", "visual_editor_generated", "__pycache__",
})


def guess_visual_editor_mime_type(file_path):
    ext = os.path.splitext(file_path)[1].lower()
    if ext in EXPLICIT_MIME_TYPES:
        return EXPLICIT_MIME_TYPES[ext]
    return mimetypes.guess_type(file_path)[0] or "application/octet-stream"


def get_visual_editor_state_path(p):
    return os.path.join(p.path, "visual_editor", "project.json")

def get_visual_editor_export_path(p):
    return os.path.join(p.gamedir, "generated_visual_editor.rpy")

def get_visual_editor_script_path(p):
    return os.path.join(p.gamedir, "script.rpy")

def get_visual_editor_options_path(p):
    return os.path.join(p.gamedir, "options.rpy")

def get_visual_editor_gui_path(p):
    return os.path.join(p.gamedir, "gui.rpy")

def get_visual_editor_screens_path(p):
    return os.path.join(p.gamedir, "screens.rpy")

def get_visual_editor_generated_dir(p):
    return os.path.join(p.gamedir, "visual_editor_generated")

def get_visual_editor_multi_export_dir(p):
    return os.path.join(p.gamedir, "ve_generated")

def get_visual_editor_preview_path(p):
    return os.path.join(p.gamedir, "_ve_stage_preview.rpy")

def cleanup_visual_editor_preview_file(p):
    preview_path = get_visual_editor_preview_path(p)
    for candidate in (preview_path, "{}c".format(preview_path)):
        if os.path.isfile(candidate):
            try:
                os.remove(candidate)
            except OSError:
                pass

def find_renpy_executable(renpy_base):
    if not renpy_base:
        return None
    if sys.platform.startswith("win"):
        candidates = [
            os.path.join(renpy_base, "renpy.exe"),
            os.path.join(renpy_base, "renpy_test_runtime", "renpy.exe"),
        ]
    elif sys.platform == "darwin":
        candidates = [
            os.path.join(renpy_base, "renpy.app", "Contents", "MacOS", "renpy"),
            os.path.join(renpy_base, "renpy.sh"),
            os.path.join(renpy_base, "renpy_test_runtime", "renpy.app", "Contents", "MacOS", "renpy"),
            os.path.join(renpy_base, "renpy_test_runtime", "renpy.sh"),
        ]
    else:
        candidates = [
            os.path.join(renpy_base, "renpy.sh"),
            os.path.join(renpy_base, "renpy_test_runtime", "renpy.sh"),
        ]
    for candidate in candidates:
        if os.path.isfile(candidate):
            return candidate
    return None

def build_renpy_command(renpy_exe, *args):
    """Build cross-platform command list, handling non-executable renpy.sh on POSIX."""
    if (not sys.platform.startswith("win")) and renpy_exe.endswith(".sh") and (not os.access(renpy_exe, os.X_OK)):
        return ["sh", renpy_exe, *args]
    return [renpy_exe, *args]

def get_renpy_working_dir(renpy_exe, renpy_base=None):
    """Return a valid working directory across Windows, macOS (.app bundle), and Linux."""
    if renpy_base and os.path.isdir(renpy_base):
        return renpy_base
    return os.path.dirname(renpy_exe)

def get_subprocess_extra_kwargs(hide_window=False):
    if hide_window and sys.platform.startswith("win"):
        flags = getattr(subprocess, "CREATE_NO_WINDOW", 0)
        if flags:
            return {"creationflags": flags}
    return {}

def get_visual_editor_backup_dir(p):
    return os.path.join(p.path, "visual_editor", "backups")

def get_visual_editor_snapshot_dir(p):
    return os.path.join(get_visual_editor_backup_dir(p), "snapshots")

def ensure_visual_editor_parent_dirs(p):
    visual_editor_dir = os.path.dirname(get_visual_editor_state_path(p))

    if not os.path.isdir(visual_editor_dir):
        os.makedirs(visual_editor_dir)

    if not os.path.isdir(p.gamedir):
        os.makedirs(p.gamedir)


def parse_image_dimensions(file_path):
    """Read (width, height) from PNG, JPEG, WebP, GIF, or BMP headers without Pillow."""
    ext = os.path.splitext(file_path)[1].lower()
    try:
        with open(file_path, "rb") as f:
            head = f.read(32)
            if len(head) < 10:
                return None

            # PNG
            if head[:8] == b"\x89PNG\r\n\x1a\n" and len(head) >= 24:
                w, h = struct.unpack(">II", head[16:24])
                return (w, h) if w > 0 and h > 0 else None

            # GIF
            if head[:6] in (b"GIF87a", b"GIF89a"):
                w, h = struct.unpack("<HH", head[6:10])
                return (w, h) if w > 0 and h > 0 else None

            # BMP
            if head[:2] == b"BM" and len(head) >= 26:
                w, h = struct.unpack("<ii", head[18:26])
                return (abs(w), abs(h)) if w != 0 and h != 0 else None

            # WebP
            if head[:4] == b"RIFF" and head[8:12] == b"WEBP" and len(head) >= 30:
                chunk = head[12:16]
                if chunk == b"VP8X":
                    w = 1 + int.from_bytes(head[24:27], "little")
                    h = 1 + int.from_bytes(head[27:30], "little")
                    return (w, h) if w > 0 and h > 0 else None
                if chunk == b"VP8 " and len(head) >= 30:
                    w, h = struct.unpack("<HH", head[26:30])
                    w &= 0x3FFF
                    h &= 0x3FFF
                    return (w, h) if w > 0 and h > 0 else None
                if chunk == b"VP8L" and len(head) >= 25:
                    bits = struct.unpack("<I", head[21:25])[0]
                    w = (bits & 0x3FFF) + 1
                    h = ((bits >> 14) & 0x3FFF) + 1
                    return (w, h) if w > 0 and h > 0 else None

            # JPEG
            if head[:2] == b"\xff\xd8":
                f.seek(2)
                while True:
                    byte = f.read(1)
                    if not byte:
                        break
                    while byte != b"\xff":
                        byte = f.read(1)
                        if not byte:
                            return None
                    while byte == b"\xff":
                        byte = f.read(1)
                        if not byte:
                            return None
                    marker = byte[0]
                    if marker in (0xD8, 0xD9, 0x01) or (0xD0 <= marker <= 0xD7):
                        continue
                    seg_len_bytes = f.read(2)
                    if len(seg_len_bytes) < 2:
                        break
                    seg_len = struct.unpack(">H", seg_len_bytes)[0]
                    if marker in (0xC0, 0xC1, 0xC2, 0xC3, 0xC5, 0xC6, 0xC7, 0xC9, 0xCA, 0xCB, 0xCD, 0xCE, 0xCF):
                        sof = f.read(5)
                        if len(sof) == 5:
                            h, w = struct.unpack(">HH", sof[1:5])
                            return (w, h) if w > 0 and h > 0 else None
                        break
                    if seg_len < 2:
                        break
                    f.seek(seg_len - 2, os.SEEK_CUR)
    except Exception:
        return None
    return None


def detect_project_screen_size(p):
    """Detect virtual game resolution from gui.rpy (gui.init) or options.rpy; default 1920x1080."""
    width, height = 1920, 1080
    gui_path = get_visual_editor_gui_path(p)
    if os.path.isfile(gui_path):
        try:
            with open(gui_path, "r", encoding="utf-8", errors="ignore") as f:
                text = f.read()
            match = re.search(r"gui\.init\(\s*(\d+)\s*,\s*(\d+)", text)
            if match:
                w, h = int(match.group(1)), int(match.group(2))
                if 320 <= w <= 7680 and 240 <= h <= 4320:
                    return { "width": w, "height": h }
        except Exception:
            pass
    return { "width": width, "height": height }


def resolve_visual_editor_project_media_path(p, relative_path):
    """Strictly sandboxed read-only path resolver under <project>/game/ with extension allowlist."""
    raw = urllib.parse.unquote(relative_path or "").replace("\\", "/").lstrip("/")
    if raw.lower().startswith("game/"):
        raw = raw[5:]
    if not raw or "\x00" in raw:
        return None

    real_gamedir = os.path.realpath(p.gamedir)
    real_candidate = os.path.realpath(os.path.join(real_gamedir, raw))

    try:
        if os.path.commonpath([real_gamedir, real_candidate]) != real_gamedir:
            return None
    except Exception:
        return None

    if not os.path.isfile(real_candidate):
        return None

    ext = os.path.splitext(real_candidate)[1].lower()
    if ext not in ALLOWED_PROJECT_MEDIA_EXTENSIONS:
        return None

    return real_candidate


def scan_visual_editor_project_assets(p):
    """Scan <project>/game/ for real images (with dimensions), audio, and fonts."""
    images = []
    audio = []
    fonts = []

    if os.path.isdir(p.gamedir):
        for root, dirs, files in os.walk(p.gamedir):
            dirs[:] = sorted(d for d in dirs if d.lower() not in ASSET_SCAN_SKIP_DIRS and not d.startswith("."))
            for fn in sorted(files):
                if fn.startswith("."):
                    continue
                ext = os.path.splitext(fn)[1].lower()
                if ext not in ALLOWED_PROJECT_MEDIA_EXTENSIONS:
                    continue
                full_path = os.path.join(root, fn)
                rel_path = os.path.relpath(full_path, p.gamedir).replace("\\", "/")
                try:
                    stat = os.stat(full_path)
                    size = stat.st_size
                    mtime = int(stat.st_mtime)
                except OSError:
                    continue

                entry = {
                    "path": rel_path,
                    "name": os.path.splitext(fn)[0],
                    "ext": ext,
                    "size": size,
                    "mtime": mtime,
                }

                if ext in ALLOWED_IMAGE_EXTENSIONS:
                    dims = parse_image_dimensions(full_path)
                    if dims:
                        entry["width"], entry["height"] = dims
                    images.append(entry)
                elif ext in ALLOWED_AUDIO_EXTENSIONS:
                    audio.append(entry)
                elif ext in ALLOWED_FONT_EXTENSIONS:
                    fonts.append(entry)

    return {
        "screenSize": detect_project_screen_size(p),
        "images": images,
        "audio": audio,
        "fonts": fonts,
    }

def get_visual_editor_imported_expression_info(expression):
    expression = (expression or "").strip()

    try:
        parsed = ast.parse(expression, mode="eval").body
    except SyntaxError:
        return {
            "kind": "raw",
            "value": expression,
        }

    if isinstance(parsed, ast.Constant):
        value = parsed.value

        if isinstance(value, bool):
            return { "kind": "bool", "value": value }

        if value is None:
            return { "kind": "none", "value": None }

        if isinstance(value, (int, float)):
            return { "kind": "number", "value": value }

        if isinstance(value, str):
            return { "kind": "string", "value": value }

    if isinstance(parsed, ast.UnaryOp) and isinstance(parsed.op, ast.USub) and isinstance(parsed.operand, ast.Constant):
        value = parsed.operand.value

        if isinstance(value, (int, float)):
            return { "kind": "number", "value": -value }

    if isinstance(parsed, ast.Call) and isinstance(parsed.func, ast.Name) and parsed.func.id == "_" and len(parsed.args) == 1 and not parsed.keywords:
        if isinstance(parsed.args[0], ast.Constant) and isinstance(parsed.args[0].value, str):
            return { "kind": "string", "value": parsed.args[0].value }

    return {
        "kind": "raw",
        "value": expression,
    }

def is_visual_editor_import_expression_incomplete(error):
    message = "{}".format(error)

    incomplete_markers = [
        "unexpected EOF while parsing",
        "EOF while scanning",
        "unterminated string literal",
        "unterminated triple-quoted string literal",
        "was never closed",
    ]

    return any(marker in message for marker in incomplete_markers)

def collect_visual_editor_import_expression(lines, start_index, initial_expression):
    expression_lines = [ (initial_expression or "").rstrip("\r\n") ]
    index = start_index

    while True:
        expression = "\n".join(expression_lines).strip()

        try:
            ast.parse(expression or "None", mode="eval")
            return expression, index
        except SyntaxError as e:
            if (index + 1 >= len(lines)) or (not is_visual_editor_import_expression_incomplete(e)):
                return expression, index

        index += 1
        expression_lines.append(lines[index].rstrip("\r\n"))

def append_visual_editor_import_config(gui_state, scope, name, value, store_path="", description=""):
    gui_state.setdefault(scope, [ ]).append({
        "name": name,
        "storePath": store_path,
        "value": (value or "").strip(),
        "description": (description or "").strip(),
    })

def append_visual_editor_import_definition(definitions, target, value, operator="=", priority=""):
    definitions.append({
        "mode": "define",
        "target": target,
        "operator": operator,
        "priority": priority,
        "value": (value or "").strip(),
    })

def append_visual_editor_import_python_block(definitions, code, priority="", hide=False, store=""):
    definitions.append({
        "mode": "init_python",
        "initPriority": priority,
        "initHide": hide,
        "initStore": store,
        "code": (code or "").strip(),
    })

def append_visual_editor_import_style(gui_state, name, parent="", variant="", properties_expression="", properties=None):
    properties = properties or [ ]
    category_hints = {
        "button": set([ "child", "hover_sound", "activate_sound", "focus_mask", "keyboard_focus", "mouse" ]),
        "window": set([ "background", "foreground", "padding", "size_group" ]),
        "bar": set([ "bar_vertical", "bar_invert", "left_gutter", "right_gutter", "base_bar", "thumb", "thumb_offset" ]),
        "box": set([ "spacing", "first_spacing", "box_wrap", "box_wrap_spacing", "box_reverse", "box_align", "box_justify" ]),
        "grid": set([ "xspacing", "yspacing" ]),
        "margin": set([ "margin", "xmargin", "ymargin", "left_margin", "right_margin", "top_margin", "bottom_margin" ]),
        "text": set([ "color", "font", "size", "outlines", "line_spacing", "layout", "slow_cps", "textshader" ]),
        "position": set([ "xpos", "ypos", "xalign", "yalign", "xfill", "yfill", "xminimum", "yminimum" ]),
    }
    style_name = (name or "").strip() or "gui_style"
    lowered_name = style_name.lower()
    property_keys = set([ prop.get("key", "") for prop in properties if prop.get("key") ])
    category = "text"

    if "button" in lowered_name:
        category = "button"
    elif any(key in category_hints["button"] for key in property_keys):
        category = "button"
    elif ("window" in lowered_name) or ("frame" in lowered_name):
        category = "window"
    elif any(key in category_hints["window"] for key in property_keys):
        category = "window"
    elif ("bar" in lowered_name) or ("slider" in lowered_name) or ("scrollbar" in lowered_name):
        category = "bar"
    elif any(key in category_hints["bar"] for key in property_keys):
        category = "bar"
    elif ("vbox" in lowered_name) or ("hbox" in lowered_name) or ("box" in lowered_name):
        category = "box"
    elif any(key in category_hints["box"] for key in property_keys):
        category = "box"
    elif "grid" in lowered_name:
        category = "grid"
    elif any(key in category_hints["grid"] for key in property_keys):
        category = "grid"
    elif any(key in category_hints["margin"] for key in property_keys):
        category = "margin"
    elif any(key in category_hints["text"] for key in property_keys):
        category = "text"

    gui_state.setdefault("styles", [ ]).append({
        "name": style_name,
        "parent": (parent or "").strip(),
        "variant": (variant or "").strip(),
        "category": category,
        "propertiesExpression": (properties_expression or "").strip(),
        "properties": properties,
    })

def get_visual_editor_gui_style_prefix(token):
    prefixes = [
        ("selected_insensitive_", "selected_insensitive"),
        ("selected_hover_", "selected_hover"),
        ("selected_idle_", "selected_idle"),
        ("insensitive_", "insensitive"),
        ("selected_", "selected"),
        ("hover_", "hover"),
        ("idle_", "idle"),
    ]

    for code_prefix, prefix_id in prefixes:
        if token.startswith(code_prefix):
            return prefix_id, token[len(code_prefix):]

    return "base", token

def infer_visual_editor_gui_style_property_type(key, value):
    type_hints = {
        "xpos": "position",
        "ypos": "position",
        "xalign": "float",
        "yalign": "float",
        "xfill": "bool",
        "yfill": "bool",
        "xminimum": "int",
        "yminimum": "int",
        "color": "color",
        "font": "string",
        "size": "int",
        "outlines": "tuple",
        "line_spacing": "int",
        "layout": "string",
        "slow_cps": "int",
        "textshader": "string",
        "background": "displayable",
        "foreground": "displayable",
        "padding": "tuple",
        "size_group": "string",
        "child": "displayable",
        "hover_sound": "string",
        "activate_sound": "string",
        "focus_mask": "displayable",
        "keyboard_focus": "bool",
        "mouse": "string",
        "bar_vertical": "bool",
        "bar_invert": "bool",
        "left_gutter": "int",
        "right_gutter": "int",
        "base_bar": "displayable",
        "thumb": "displayable",
        "thumb_offset": "tuple",
        "spacing": "int",
        "first_spacing": "int",
        "box_wrap": "bool",
        "box_wrap_spacing": "int",
        "box_reverse": "bool",
        "box_align": "float",
        "box_justify": "string",
        "xspacing": "int",
        "yspacing": "int",
        "margin": "tuple",
        "xmargin": "int",
        "ymargin": "int",
        "left_margin": "int",
        "right_margin": "int",
        "top_margin": "int",
        "bottom_margin": "int",
    }

    if key in type_hints:
        return type_hints[key]

    info = get_visual_editor_imported_expression_info(value)

    if info["kind"] == "bool":
        return "bool"

    if info["kind"] == "number":
        if isinstance(info["value"], int):
            return "int"

        return "float"

    if info["kind"] == "string":
        stripped_value = (value or "").strip()

        if re.match(r"""^['"]#(?:[0-9a-fA-F]{3,8})['"]$""", stripped_value):
            return "color"

        return "string"

    return "string"

def get_visual_editor_import_line_indent(line):
    indent_match = re.match(r"^([ \t]*)", line or "")
    return len(indent_match.group(1).expandtabs(4))

def trim_visual_editor_import_indent(line, indent_width):
    text = "{}".format(line or "")
    remaining = max(0, int(indent_width or 0))

    while remaining and text:
        if text[0] == " ":
            text = text[1:]
            remaining -= 1
        elif text[0] == "\t":
            text = text[1:]
            remaining = max(0, remaining - 4)
        else:
            break

    return text

def collect_visual_editor_import_indented_block_lines(lines, start_index, parent_indent):
    block_lines = [ ]
    next_index = start_index

    while next_index < len(lines):
        block_line = lines[next_index].rstrip("\r\n")

        if block_line.strip() and (get_visual_editor_import_line_indent(block_line) <= parent_indent):
            break

        block_lines.append(block_line)
        next_index += 1

    return block_lines, next_index

def strip_visual_editor_import_block_lines(block_lines, base_indent=None):
    source_lines = [ "{}".format(line or "").rstrip("\r\n") for line in (block_lines or [ ]) ]

    if base_indent is None:
        indent_candidates = [
            get_visual_editor_import_line_indent(line)
            for line in source_lines
            if line.strip()
        ]
        base_indent = min(indent_candidates) if indent_candidates else 0

    normalized_lines = [ ]

    for line in source_lines:
        if line.strip():
            normalized_lines.append(trim_visual_editor_import_indent(line, base_indent))
        else:
            normalized_lines.append("")

    return "\n".join(normalized_lines).strip("\n")

def strip_visual_editor_import_string_expression(expression):
    info = get_visual_editor_imported_expression_info(expression)

    if info["kind"] == "string":
        return info["value"]

    return (expression or "").strip()

def split_visual_editor_import_screen_expression(source):
    text = "{}".format(source or "").strip()

    if not text:
        return "", ""

    depth = 0
    quote = None
    escaped = False

    for index, char in enumerate(text):
        if quote:
            if escaped:
                escaped = False
                continue

            if char == "\\":
                escaped = True
                continue

            if char == quote:
                quote = None

            continue

        if char in [ "'", '"' ]:
            quote = char
            continue

        if char in [ "(", "[", "{" ]:
            depth += 1
            continue

        if char in [ ")", "]", "}" ]:
            depth = max(0, depth - 1)
            continue

        if (depth == 0) and char.isspace():
            return text[:index].strip(), text[index:].strip()

    return text, ""

def is_visual_editor_import_screen_statement_start(text):
    stripped = "{}".format(text or "").strip()

    if not stripped:
        return False

    return bool(re.match(
        r"""^(?:textbutton|imagebutton|viewport|transclude|transform|showif|default|window|button|frame|vbox|hbox|fixed|vpgrid|grid|null|input|side|text|label|timer|bar|vbar|for\b|if\b|on\b|key\b|use\b|add\b|elif\b|else\b|python\b|pass\b|has\b|\$)""",
        stripped,
    ))

def try_import_visual_editor_project_meta(meta, target, expression):
    info = get_visual_editor_imported_expression_info(expression)

    if target == "config.auto_voice":
        if info["kind"] == "string":
            meta["voiceMode"] = "auto"
            meta["autoVoiceTemplate"] = info["value"]
            return True

        if info["kind"] in [ "bool", "none" ] and (not info["value"]):
            meta["voiceMode"] = "manual"
            return True

        return False

    if target == "config.side_image_tag":
        if info["kind"] == "string":
            meta["sideImageTag"] = info["value"]
            return True

        return False

    if target == "config.side_image_only_not_showing":
        if info["kind"] == "bool":
            meta["sideImageOnlyNotShowing"] = info["value"]
            return True

        return False

    if target == "config.side_image_prefix_tag":
        if info["kind"] == "string":
            meta["sideImagePrefixTag"] = info["value"]
            return True

        return False

    if target == "config.side_image_null":
        meta["sideImageNull"] = (expression or "").strip()
        return True

    if target == "config.side_image_same_transform":
        meta["sideImageSameTransform"] = (expression or "").strip()
        return True

    if target == "config.side_image_change_transform":
        meta["sideImageChangeTransform"] = (expression or "").strip()
        return True

    if target == "config.has_autosave":
        if info["kind"] == "bool":
            meta["hasAutosave"] = info["value"]
            return True

        return False

    if target == "config.autosave_frequency":
        meta["autosaveFrequency"] = "{}".format(info["value"]).strip() if info["kind"] == "number" else (expression or "").strip()
        return True

    if target == "config.has_quicksave":
        if info["kind"] == "bool":
            meta["hasQuicksave"] = info["value"]
            return True

        return False

    if target == "config.rollback_enabled":
        if info["kind"] == "bool":
            meta["rollbackEnabled"] = info["value"]
            return True

        return False

    if target == "config.rollback_length":
        meta["rollbackLength"] = "{}".format(info["value"]).strip() if info["kind"] == "number" else (expression or "").strip()
        return True

    if target == "config.hard_rollback_limit":
        meta["hardRollbackLimit"] = "{}".format(info["value"]).strip() if info["kind"] == "number" else (expression or "").strip()
        return True

    if target == "config.fix_rollback_without_choice":
        if info["kind"] == "bool":
            meta["fixRollbackWithoutChoice"] = info["value"]
            return True

        return False

    return False

def seed_visual_editor_import_meta(meta, target, expression):
    if target != "config.name":
        return

    info = get_visual_editor_imported_expression_info(expression)

    if info["kind"] == "string":
        meta["name"] = info["value"]

def build_visual_editor_import_state_from_options(p):
    options_path = get_visual_editor_options_path(p)

    if not os.path.isfile(options_path):
        return None

    with open(options_path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    imported_state = {
        "meta": { },
        "gui": {
            "config": [ ],
            "guiPreferences": [ ],
            "preferences": [ ],
            "store": [ ],
        },
        "definitions": [ ],
    }

    define_re = re.compile(r"^define(?:\s+(-?\d+))?\s+([A-Za-z_][\w\.]*)\s*(=|\+=|\|=)\s*(.+)$")
    default_re = re.compile(r"^default\s+([A-Za-z_][\w\.]*(?:\.[A-Za-z_][\w\.]*)*)\s*=\s*(.+)$")
    init_python_re = re.compile(r"^init(?:\s+(-?\d+))?\s+python(\s+hide)?(?:\s+in\s+([A-Za-z_][\w\.]*))?\s*:\s*$")

    index = 0

    while index < len(lines):
        raw_line = lines[index].rstrip("\r\n")
        stripped = raw_line.strip()

        if (not stripped) or stripped.startswith("#"):
            index += 1
            continue

        if get_visual_editor_import_line_indent(raw_line) > 0:
            index += 1
            continue

        init_python_match = init_python_re.match(stripped)

        if init_python_match:
            block_lines = [ ]
            next_index = index + 1

            while next_index < len(lines):
                block_line = lines[next_index].rstrip("\r\n")

                if block_line.strip() and (block_line[:1] not in [ " ", "\t" ]):
                    break

                block_lines.append(block_line)
                next_index += 1

            if block_lines:
                minimum_indent = None

                for block_line in block_lines:
                    if not block_line.strip():
                        continue

                    indent_match = re.match(r"^([ \t]+)", block_line)
                    indent_width = len(indent_match.group(1)) if indent_match else 0

                    if minimum_indent is None:
                        minimum_indent = indent_width
                    else:
                        minimum_indent = min(minimum_indent, indent_width)

                if minimum_indent is None:
                    minimum_indent = 0

                code_lines = [ ]

                for block_line in block_lines:
                    if minimum_indent:
                        code_lines.append(block_line[minimum_indent:])
                    else:
                        code_lines.append(block_line)

                code = "\n".join(code_lines).strip("\n")

                if code.strip():
                    append_visual_editor_import_python_block(
                        imported_state["definitions"],
                        code,
                        priority=init_python_match.group(1) or "",
                        hide=bool(init_python_match.group(2)),
                        store=init_python_match.group(3) or "",
                    )

            index = next_index
            continue

        define_match = define_re.match(stripped)

        if define_match:
            priority = define_match.group(1) or ""
            target = define_match.group(2)
            operator = define_match.group(3)
            expression, next_index = collect_visual_editor_import_expression(lines, index, define_match.group(4))

            seed_visual_editor_import_meta(imported_state["meta"], target, expression)

            if target.startswith("config.") and (operator == "=") and try_import_visual_editor_project_meta(imported_state["meta"], target, expression):
                index = next_index + 1
                continue

            if target.startswith("config."):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "config",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            append_visual_editor_import_definition(
                imported_state["definitions"],
                target,
                expression,
                operator=operator,
                priority=priority,
            )
            index = next_index + 1
            continue

        default_match = default_re.match(stripped)

        if default_match:
            target = default_match.group(1)
            expression, next_index = collect_visual_editor_import_expression(lines, index, default_match.group(2))

            if target.startswith("preferences."):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "preferences",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            if "." in target:
                store_path, name = target.rsplit(".", 1)
            else:
                store_path = ""
                name = target

            append_visual_editor_import_config(
                imported_state["gui"],
                "store",
                name,
                expression,
                store_path=store_path,
            )
            index = next_index + 1
            continue

        index += 1

    imported_summary = {
        "sourcePath": get_visual_editor_relative_path(p, options_path),
        "configCount": len(imported_state["gui"]["config"]),
        "guiPreferenceCount": len(imported_state["gui"]["guiPreferences"]),
        "preferenceCount": len(imported_state["gui"]["preferences"]),
        "storeCount": len(imported_state["gui"]["store"]),
        "definitionCount": len(imported_state["definitions"]),
    }

    has_content = any([
        bool(imported_state["meta"]),
        imported_summary["configCount"],
        imported_summary["guiPreferenceCount"],
        imported_summary["preferenceCount"],
        imported_summary["storeCount"],
        imported_summary["definitionCount"],
    ])

    if not has_content:
        return None

    imported_state["meta"]["optionsImportSource"] = imported_summary["sourcePath"]

    return {
        "state": imported_state,
        "summary": imported_summary,
    }

def build_visual_editor_import_state_from_gui(p):
    gui_path = get_visual_editor_gui_path(p)

    if not os.path.isfile(gui_path):
        return None

    with open(gui_path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    imported_state = {
        "meta": { },
        "gui": {
            "styles": [ ],
            "screens": [ ],
            "config": [ ],
            "guiVariables": [ ],
            "guiPreferences": [ ],
            "preferences": [ ],
            "store": [ ],
        },
        "definitions": [ ],
    }

    define_re = re.compile(r"^define(?:\s+(-?\d+))?\s+([A-Za-z_][\w\.]*)\s*(=|\+=|\|=)\s*(.+)$")
    default_re = re.compile(r"^default\s+([A-Za-z_][\w\.]*(?:\.[A-Za-z_][\w\.]*)*)\s*=\s*(.+)$")
    init_python_re = re.compile(r"^init(?:\s+(-?\d+))?\s+python(\s+hide)?(?:\s+in\s+([A-Za-z_][\w\.]*))?\s*:\s*$")
    style_re = re.compile(r"^style\s+([A-Za-z_][\w\.]*)\s*(?:is\s+([A-Za-z_][\w\.]*))?\s*:?\s*$")
    style_variant_re = re.compile(r"^variant\s+(.+)$")
    style_properties_re = re.compile(r"^properties\s+(.+)$")
    style_property_re = re.compile(r"^([A-Za-z_][\w]*)\s+(.+)$")

    index = 0

    while index < len(lines):
        raw_line = lines[index].rstrip("\r\n")
        stripped = raw_line.strip()

        if (not stripped) or stripped.startswith("#"):
            index += 1
            continue

        if get_visual_editor_import_line_indent(raw_line) > 0:
            index += 1
            continue

        init_python_match = init_python_re.match(stripped)

        if init_python_match:
            block_lines = [ ]
            next_index = index + 1

            while next_index < len(lines):
                block_line = lines[next_index].rstrip("\r\n")

                if block_line.strip() and (block_line[:1] not in [ " ", "\t" ]):
                    break

                block_lines.append(block_line)
                next_index += 1

            if block_lines:
                minimum_indent = None

                for block_line in block_lines:
                    if not block_line.strip():
                        continue

                    indent_match = re.match(r"^([ \t]+)", block_line)
                    indent_width = len(indent_match.group(1)) if indent_match else 0

                    if minimum_indent is None:
                        minimum_indent = indent_width
                    else:
                        minimum_indent = min(minimum_indent, indent_width)

                if minimum_indent is None:
                    minimum_indent = 0

                code_lines = [ ]

                for block_line in block_lines:
                    if minimum_indent:
                        code_lines.append(block_line[minimum_indent:])
                    else:
                        code_lines.append(block_line)

                code = "\n".join(code_lines).strip("\n")

                if code.strip():
                    append_visual_editor_import_python_block(
                        imported_state["definitions"],
                        code,
                        priority=init_python_match.group(1) or "",
                        hide=bool(init_python_match.group(2)),
                        store=init_python_match.group(3) or "",
                    )

            index = next_index
            continue

        style_match = style_re.match(stripped)

        if style_match:
            style_name = style_match.group(1)
            style_parent = style_match.group(2) or ""
            style_variant = ""
            style_properties_expression = ""
            style_properties = [ ]
            next_index = index + 1

            if stripped.endswith(":"):
                block_lines = [ ]

                while next_index < len(lines):
                    block_line = lines[next_index].rstrip("\r\n")

                    if block_line.strip() and (block_line[:1] not in [ " ", "\t" ]):
                        break

                    block_lines.append(block_line)
                    next_index += 1

                for block_line in block_lines:
                    block_text = block_line.strip()

                    if (not block_text) or block_text.startswith("#"):
                        continue

                    variant_match = style_variant_re.match(block_text)

                    if variant_match:
                        style_variant = variant_match.group(1).strip()
                        continue

                    properties_match = style_properties_re.match(block_text)

                    if properties_match:
                        style_properties_expression = properties_match.group(1).strip()
                        continue

                    property_match = style_property_re.match(block_text)

                    if not property_match:
                        continue

                    prefix_id, property_key = get_visual_editor_gui_style_prefix(property_match.group(1))

                    style_properties.append({
                        "prefix": prefix_id,
                        "key": property_key,
                        "type": infer_visual_editor_gui_style_property_type(property_key, property_match.group(2)),
                        "value": property_match.group(2).strip(),
                    })

            append_visual_editor_import_style(
                imported_state["gui"],
                style_name,
                parent=style_parent,
                variant=style_variant,
                properties_expression=style_properties_expression,
                properties=style_properties,
            )
            index = next_index
            continue

        define_match = define_re.match(stripped)

        if define_match:
            priority = define_match.group(1) or ""
            target = define_match.group(2)
            operator = define_match.group(3)
            expression, next_index = collect_visual_editor_import_expression(lines, index, define_match.group(4))

            if target.startswith("gui.") and (operator == "="):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "guiVariables",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            if target.startswith("config.") and (operator == "="):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "config",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            append_visual_editor_import_definition(
                imported_state["definitions"],
                target,
                expression,
                operator=operator,
                priority=priority,
            )
            index = next_index + 1
            continue

        default_match = default_re.match(stripped)

        if default_match:
            target = default_match.group(1)
            expression, next_index = collect_visual_editor_import_expression(lines, index, default_match.group(2))

            if target.startswith("preferences."):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "preferences",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            if "." in target:
                store_path, name = target.rsplit(".", 1)
            else:
                store_path = ""
                name = target

            append_visual_editor_import_config(
                imported_state["gui"],
                "store",
                name,
                expression,
                store_path=store_path,
            )
            index = next_index + 1
            continue

        index += 1

    imported_summary = {
        "sourcePath": get_visual_editor_relative_path(p, gui_path),
        "styleCount": len(imported_state["gui"]["styles"]),
        "configCount": len(imported_state["gui"]["config"]),
        "guiVariableCount": len(imported_state["gui"]["guiVariables"]),
        "guiPreferenceCount": len(imported_state["gui"]["guiPreferences"]),
        "preferenceCount": len(imported_state["gui"]["preferences"]),
        "storeCount": len(imported_state["gui"]["store"]),
        "definitionCount": len(imported_state["definitions"]),
    }

    has_content = any([
        imported_summary["styleCount"],
        imported_summary["configCount"],
        imported_summary["guiVariableCount"],
        imported_summary["guiPreferenceCount"],
        imported_summary["preferenceCount"],
        imported_summary["storeCount"],
        imported_summary["definitionCount"],
    ])

    if not has_content:
        return None

    imported_state["meta"]["guiImportSource"] = imported_summary["sourcePath"]

    return {
        "state": imported_state,
        "summary": imported_summary,
    }

def build_visual_editor_import_state_from_screens(p):
    screens_path = get_visual_editor_screens_path(p)

    if not os.path.isfile(screens_path):
        return None

    with open(screens_path, "r", encoding="utf-8") as f:
        lines = f.readlines()

    imported_state = {
        "meta": { },
        "gui": {
            "styles": [ ],
            "screens": [ ],
            "config": [ ],
            "guiVariables": [ ],
            "guiPreferences": [ ],
            "preferences": [ ],
            "store": [ ],
        },
        "definitions": [ ],
    }

    define_re = re.compile(r"^define(?:\s+(-?\d+))?\s+([A-Za-z_][\w\.]*)\s*(=|\+=|\|=)\s*(.+)$")
    default_re = re.compile(r"^default\s+([A-Za-z_][\w\.]*(?:\.[A-Za-z_][\w\.]*)*)\s*=\s*(.+)$")
    init_python_re = re.compile(r"^init(?:\s+(-?\d+))?\s+python(\s+hide)?(?:\s+in\s+([A-Za-z_][\w\.]*))?\s*:\s*$")
    style_re = re.compile(r"^style\s+([A-Za-z_][\w\.]*)\s*(?:is\s+([A-Za-z_][\w\.]*))?\s*:?\s*$")
    style_variant_re = re.compile(r"^variant\s+(.+)$")
    style_properties_re = re.compile(r"^properties\s+(.+)$")
    style_property_re = re.compile(r"^([A-Za-z_][\w]*)\s+(.+)$")
    screen_re = re.compile(r"^screen\s+([A-Za-z_][\w\.]*)\s*(?:\((.*)\))?\s*:\s*$")

    def make_screen_node(node_type, title="", children=None, **fields):
        node = {
            "type": node_type,
            "title": (title or node_type).strip() or node_type,
            "children": children or [ ],
        }

        for key, value in fields.items():
            if value is None:
                continue

            if isinstance(value, str):
                if value.strip():
                    node[key] = value.strip()
                continue

            if isinstance(value, list):
                if value:
                    node[key] = value
                continue

            node[key] = value

        return node

    def shorten_screen_detail(detail, fallback):
        text = "{}".format(detail or "").strip().replace("\n", " ")

        if not text:
            return fallback

        if len(text) > 32:
            text = text[:29] + "..."

        return text

    def append_node_properties(node, text):
        normalized = "{}".format(text or "").strip("\n")

        if not normalized.strip():
            return

        existing = "{}".format(node.get("propertiesExpression") or "").strip("\n")
        node["propertiesExpression"] = ("\n".join([ existing, normalized ]) if existing else normalized).strip("\n")

    def parse_inline_primary(rest):
        return split_visual_editor_import_screen_expression(rest)

    def parse_inline_pair(rest):
        first, remainder = split_visual_editor_import_screen_expression(rest)

        if not remainder:
            return first, "", ""

        second, trailing = split_visual_editor_import_screen_expression(remainder)
        return first, second, trailing

    def parse_screen_node_body(block_lines):
        if not block_lines:
            return "", [ ]

        indent_candidates = [
            get_visual_editor_import_line_indent(line)
            for line in block_lines
            if line.strip()
        ]

        if not indent_candidates:
            return "", [ ]

        base_indent = min(indent_candidates)
        parent_property_groups = [ ]
        children = [ ]
        implicit_container = None
        index = 0

        while index < len(block_lines):
            raw_line = block_lines[index]
            stripped = raw_line.strip()

            if (not stripped) or stripped.startswith("#"):
                index += 1
                continue

            indent = get_visual_editor_import_line_indent(raw_line)

            if indent < base_indent:
                index += 1
                continue

            if (indent == base_indent) and stripped.startswith("has "):
                has_statement = stripped[4:].strip()
                nested_lines, next_index = collect_visual_editor_import_indented_block_lines(block_lines, index + 1, indent)
                container_node = parse_screen_statement(has_statement, nested_lines)

                if container_node is None:
                    container_node = make_screen_node(
                        "raw",
                        "Raw",
                        text=stripped,
                    )

                target_children = implicit_container.setdefault("children", [ ]) if implicit_container is not None else children
                target_children.append(container_node)
                implicit_container = container_node
                index = next_index
                continue

            if (indent == base_indent) and is_visual_editor_import_screen_statement_start(stripped):
                nested_lines, next_index = collect_visual_editor_import_indented_block_lines(block_lines, index + 1, indent)
                child_node = parse_screen_statement(stripped, nested_lines)

                if child_node is not None:
                    target_children = implicit_container.setdefault("children", [ ]) if implicit_container is not None else children
                    target_children.append(child_node)

                index = next_index
                continue

            property_group_lines = [ raw_line ]
            index += 1

            while index < len(block_lines):
                next_line = block_lines[index]
                next_text = next_line.strip()
                next_indent = get_visual_editor_import_line_indent(next_line)

                if next_text and (next_indent == base_indent) and (next_text.startswith("has ") or is_visual_editor_import_screen_statement_start(next_text)):
                    break

                property_group_lines.append(next_line)
                index += 1

            property_text = strip_visual_editor_import_block_lines(property_group_lines, base_indent)

            if not property_text:
                continue

            if implicit_container is not None:
                append_node_properties(implicit_container, property_text)
            else:
                parent_property_groups.append(property_text)

        return "\n".join(parent_property_groups).strip(), children

    def parse_screen_statement(raw_statement, block_lines):
        stripped = "{}".format(raw_statement or "").strip()

        if not stripped:
            return None

        statement = stripped[:-1].rstrip() if stripped.endswith(":") else stripped
        node = None

        if statement.startswith("textbutton "):
            primary, remainder = parse_inline_primary(statement[len("textbutton "):].strip())
            node = make_screen_node("textbutton", shorten_screen_detail(primary, "TextButton"), text=primary)
            append_node_properties(node, remainder)
        elif statement.startswith("imagebutton "):
            image_rest = statement[len("imagebutton "):].strip()
            idle_expression = ""
            hover_expression = ""
            remainder = image_rest

            if image_rest.startswith("idle "):
                idle_expression, remainder = parse_inline_primary(image_rest[len("idle "):].strip())

                if remainder.startswith("hover "):
                    hover_expression, remainder = parse_inline_primary(remainder[len("hover "):].strip())

            node = make_screen_node(
                "imagebutton",
                shorten_screen_detail(idle_expression or hover_expression, "ImageButton"),
                displayable=idle_expression,
                hoverDisplayable=hover_expression,
            )
            append_node_properties(node, remainder)
        elif statement.startswith("text "):
            primary, remainder = parse_inline_primary(statement[len("text "):].strip())
            node = make_screen_node("text", shorten_screen_detail(primary, "Text"), text=primary)
            append_node_properties(node, remainder)
        elif statement.startswith("label "):
            primary, remainder = parse_inline_primary(statement[len("label "):].strip())
            node = make_screen_node("label", shorten_screen_detail(primary, "Label"), text=primary)
            append_node_properties(node, remainder)
        elif statement == "button":
            node = make_screen_node("button", "Button")
        elif statement.startswith("button "):
            node = make_screen_node("button", "Button")
            append_node_properties(node, statement[len("button "):].strip())
        elif statement in [ "frame", "window", "vbox", "hbox", "fixed", "viewport" ]:
            node = make_screen_node(statement, statement.title())
        elif statement.startswith("grid "):
            columns, rows, remainder = parse_inline_pair(statement[len("grid "):].strip())
            node = make_screen_node("grid", "Grid", gridColumns=columns, gridRows=rows)
            append_node_properties(node, remainder)
        elif statement == "grid":
            node = make_screen_node("grid", "Grid")
        elif statement.startswith("vpgrid "):
            columns, rows, remainder = parse_inline_pair(statement[len("vpgrid "):].strip())
            node = make_screen_node("vpgrid", "VPGrid", gridColumns=columns, gridRows=rows)
            append_node_properties(node, remainder)
        elif statement == "vpgrid":
            node = make_screen_node("vpgrid", "VPGrid")
        elif statement.startswith("side "):
            primary, remainder = parse_inline_primary(statement[len("side "):].strip())
            node = make_screen_node("side", "Side", sidePositions=strip_visual_editor_import_string_expression(primary))
            append_node_properties(node, remainder)
        elif statement == "null":
            node = make_screen_node("null", "Null")
        elif statement.startswith("null "):
            node = make_screen_node("null", "Null")
            append_node_properties(node, statement[len("null "):].strip())
        elif statement in [ "bar", "vbar", "input" ]:
            node = make_screen_node(statement, statement.upper() if statement == "vbar" else statement.title())
        elif statement.startswith("bar "):
            node = make_screen_node("bar", "Bar")
            append_node_properties(node, statement[len("bar "):].strip())
        elif statement.startswith("vbar "):
            node = make_screen_node("vbar", "VBar")
            append_node_properties(node, statement[len("vbar "):].strip())
        elif statement.startswith("input "):
            node = make_screen_node("input", "Input")
            append_node_properties(node, statement[len("input "):].strip())
        elif statement.startswith("add "):
            primary, remainder = parse_inline_primary(statement[len("add "):].strip())
            node = make_screen_node("add", shorten_screen_detail(primary, "Add"), displayable=primary)
            append_node_properties(node, remainder)
        elif statement.startswith("if "):
            node = make_screen_node("if", shorten_screen_detail(statement[len("if "):].strip(), "If"), condition=statement[len("if "):].strip())
        elif statement.startswith("showif "):
            node = make_screen_node("showif", shorten_screen_detail(statement[len("showif "):].strip(), "ShowIf"), condition=statement[len("showif "):].strip())
        elif statement.startswith("for "):
            loop_text = statement[len("for "):].strip()
            loop_match = re.match(r"^(.+?)\s+in\s+(.+)$", loop_text)

            if loop_match:
                node = make_screen_node(
                    "for",
                    shorten_screen_detail(loop_text, "For"),
                    variableName=loop_match.group(1).strip(),
                    iterableExpression=loop_match.group(2).strip(),
                )
            else:
                node = make_screen_node("raw", "Raw", text=stripped)
        elif statement.startswith("use "):
            use_target = statement[len("use "):].strip()
            use_match = re.match(r"^([A-Za-z_][\w\.]*)\s*\((.*)\)$", use_target)

            if use_match:
                node = make_screen_node(
                    "use",
                    shorten_screen_detail(use_target, "Use"),
                    targetScreen=use_match.group(1).strip(),
                    targetArguments=use_match.group(2).strip(),
                )
            else:
                node = make_screen_node("use", shorten_screen_detail(use_target, "Use"), targetScreen=use_target)
        elif statement.startswith("default "):
            default_match = re.match(r"^default\s+([A-Za-z_][\w]*)\s*=\s*(.+)$", statement)

            if default_match:
                node = make_screen_node(
                    "default",
                    shorten_screen_detail(default_match.group(1), "Default"),
                    defaultName=default_match.group(1).strip(),
                    defaultValue=default_match.group(2).strip(),
                )
            else:
                node = make_screen_node("raw", "Raw", text=stripped)
        elif statement.startswith("on "):
            node = make_screen_node("on", shorten_screen_detail(statement[len("on "):].strip(), "On"), eventName=strip_visual_editor_import_string_expression(statement[len("on "):].strip()))
        elif statement.startswith("timer "):
            primary, remainder = parse_inline_primary(statement[len("timer "):].strip())
            node = make_screen_node("timer", shorten_screen_detail(primary, "Timer"), delay=primary)
            append_node_properties(node, remainder)
        elif statement.startswith("key "):
            primary, remainder = parse_inline_primary(statement[len("key "):].strip())
            node = make_screen_node("key", shorten_screen_detail(primary, "Key"), keyName=strip_visual_editor_import_string_expression(primary))
            append_node_properties(node, remainder)
        elif statement == "transform":
            node = make_screen_node("transform", "Transform")
        elif statement == "transclude":
            node = make_screen_node("transclude", "Transclude")
        elif statement.startswith("elif ") or (statement == "else") or statement.startswith("$") or statement.startswith("python") or (statement == "pass"):
            node = make_screen_node("raw", shorten_screen_detail(statement, "Raw"), text=stripped)
        else:
            node = make_screen_node("raw", shorten_screen_detail(statement, "Raw"), text=stripped)

        if block_lines:
            if statement.startswith("python"):
                append_node_properties(node, strip_visual_editor_import_block_lines(block_lines))
            else:
                property_text, child_nodes = parse_screen_node_body(block_lines)
                append_node_properties(node, property_text)

                if child_nodes:
                    node["children"] = child_nodes

        return node

    def parse_screen_body(block_lines):
        screen_data = {
            "tag": "",
            "modal": False,
            "zorder": "",
            "variant": "",
            "headStatements": "",
            "nodes": [ ],
        }

        if not block_lines:
            return screen_data

        indent_candidates = [
            get_visual_editor_import_line_indent(line)
            for line in block_lines
            if line.strip()
        ]

        if not indent_candidates:
            return screen_data

        base_indent = min(indent_candidates)
        head_statement_groups = [ ]
        implicit_container = None
        saw_nodes = False
        index = 0

        while index < len(block_lines):
            raw_line = block_lines[index]
            stripped = raw_line.strip()

            if (not stripped) or stripped.startswith("#"):
                index += 1
                continue

            indent = get_visual_editor_import_line_indent(raw_line)

            if indent != base_indent:
                index += 1
                continue

            if stripped.startswith("tag "):
                screen_data["tag"] = strip_visual_editor_import_string_expression(stripped[len("tag "):].strip())
                index += 1
                continue

            if stripped.startswith("modal "):
                screen_data["modal"] = stripped[len("modal "):].strip() == "True"
                index += 1
                continue

            if stripped.startswith("zorder "):
                screen_data["zorder"] = stripped[len("zorder "):].strip()
                index += 1
                continue

            if stripped.startswith("variant "):
                screen_data["variant"] = stripped[len("variant "):].strip()
                index += 1
                continue

            if (not saw_nodes) and (not stripped.startswith("has ")) and (not is_visual_editor_import_screen_statement_start(stripped)):
                head_group_lines = [ raw_line ]
                index += 1

                while index < len(block_lines):
                    next_line = block_lines[index]
                    next_text = next_line.strip()
                    next_indent = get_visual_editor_import_line_indent(next_line)

                    if next_text and (next_indent == base_indent) and (next_text.startswith("tag ") or next_text.startswith("modal ") or next_text.startswith("zorder ") or next_text.startswith("variant ") or next_text.startswith("has ") or is_visual_editor_import_screen_statement_start(next_text)):
                        break

                    head_group_lines.append(next_line)
                    index += 1

                head_text = strip_visual_editor_import_block_lines(head_group_lines, base_indent)

                if head_text:
                    head_statement_groups.append(head_text)

                continue

            nested_lines, next_index = collect_visual_editor_import_indented_block_lines(block_lines, index + 1, indent)

            if stripped.startswith("has "):
                container_node = parse_screen_statement(stripped[4:].strip(), nested_lines)

                if container_node is not None:
                    screen_data["nodes"].append(container_node)
                    implicit_container = container_node
                    saw_nodes = True

                index = next_index
                continue

            node = parse_screen_statement(stripped, nested_lines)

            if node is not None:
                target_nodes = implicit_container.setdefault("children", [ ]) if implicit_container is not None else screen_data["nodes"]
                target_nodes.append(node)
                saw_nodes = True

            index = next_index

        screen_data["headStatements"] = "\n".join(head_statement_groups).strip()
        return screen_data

    index = 0

    while index < len(lines):
        raw_line = lines[index].rstrip("\r\n")
        stripped = raw_line.strip()

        if (not stripped) or stripped.startswith("#"):
            index += 1
            continue

        if get_visual_editor_import_line_indent(raw_line) > 0:
            index += 1
            continue

        init_python_match = init_python_re.match(stripped)

        if init_python_match:
            block_lines, next_index = collect_visual_editor_import_indented_block_lines(lines, index + 1, 0)
            code = strip_visual_editor_import_block_lines(block_lines)

            if code.strip():
                append_visual_editor_import_python_block(
                    imported_state["definitions"],
                    code,
                    priority=init_python_match.group(1) or "",
                    hide=bool(init_python_match.group(2)),
                    store=init_python_match.group(3) or "",
                )

            index = next_index
            continue

        style_match = style_re.match(stripped)

        if style_match:
            style_name = style_match.group(1)
            style_parent = style_match.group(2) or ""
            style_variant = ""
            style_properties_expression = ""
            style_properties = [ ]
            next_index = index + 1

            if stripped.endswith(":"):
                block_lines, next_index = collect_visual_editor_import_indented_block_lines(lines, index + 1, 0)

                for block_line in block_lines:
                    block_text = block_line.strip()

                    if (not block_text) or block_text.startswith("#"):
                        continue

                    variant_match = style_variant_re.match(block_text)

                    if variant_match:
                        style_variant = variant_match.group(1).strip()
                        continue

                    properties_match = style_properties_re.match(block_text)

                    if properties_match:
                        style_properties_expression = properties_match.group(1).strip()
                        continue

                    property_match = style_property_re.match(block_text)

                    if not property_match:
                        continue

                    prefix_id, property_key = get_visual_editor_gui_style_prefix(property_match.group(1))
                    style_properties.append({
                        "prefix": prefix_id,
                        "key": property_key,
                        "type": infer_visual_editor_gui_style_property_type(property_key, property_match.group(2)),
                        "value": property_match.group(2).strip(),
                    })

            append_visual_editor_import_style(
                imported_state["gui"],
                style_name,
                parent=style_parent,
                variant=style_variant,
                properties_expression=style_properties_expression,
                properties=style_properties,
            )
            index = next_index
            continue

        screen_match = screen_re.match(stripped)

        if screen_match:
            screen_name = screen_match.group(1)
            screen_parameters = (screen_match.group(2) or "").strip()
            block_lines, next_index = collect_visual_editor_import_indented_block_lines(lines, index + 1, 0)
            screen_data = parse_screen_body(block_lines)
            imported_state["gui"]["screens"].append({
                "name": screen_name,
                "parameters": screen_parameters,
                "tag": screen_data["tag"],
                "modal": screen_data["modal"],
                "zorder": screen_data["zorder"],
                "variant": screen_data["variant"],
                "headStatements": screen_data["headStatements"],
                "nodes": screen_data["nodes"],
            })
            index = next_index
            continue

        define_match = define_re.match(stripped)

        if define_match:
            priority = define_match.group(1) or ""
            target = define_match.group(2)
            operator = define_match.group(3)
            expression, next_index = collect_visual_editor_import_expression(lines, index, define_match.group(4))

            if target.startswith("gui.") and (operator == "="):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "guiVariables",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            if target.startswith("config.") and (operator == "="):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "config",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            append_visual_editor_import_definition(
                imported_state["definitions"],
                target,
                expression,
                operator=operator,
                priority=priority,
            )
            index = next_index + 1
            continue

        default_match = default_re.match(stripped)

        if default_match:
            target = default_match.group(1)
            expression, next_index = collect_visual_editor_import_expression(lines, index, default_match.group(2))

            if target.startswith("preferences."):
                append_visual_editor_import_config(
                    imported_state["gui"],
                    "preferences",
                    target.split(".", 1)[1],
                    expression,
                )
                index = next_index + 1
                continue

            if "." in target:
                store_path, name = target.rsplit(".", 1)
            else:
                store_path = ""
                name = target

            append_visual_editor_import_config(
                imported_state["gui"],
                "store",
                name,
                expression,
                store_path=store_path,
            )
            index = next_index + 1
            continue

        index += 1

    imported_summary = {
        "sourcePath": get_visual_editor_relative_path(p, screens_path),
        "styleCount": len(imported_state["gui"]["styles"]),
        "screenCount": len(imported_state["gui"]["screens"]),
        "configCount": len(imported_state["gui"]["config"]),
        "guiVariableCount": len(imported_state["gui"]["guiVariables"]),
        "guiPreferenceCount": len(imported_state["gui"]["guiPreferences"]),
        "preferenceCount": len(imported_state["gui"]["preferences"]),
        "storeCount": len(imported_state["gui"]["store"]),
        "definitionCount": len(imported_state["definitions"]),
    }

    has_content = any([
        imported_summary["styleCount"],
        imported_summary["screenCount"],
        imported_summary["configCount"],
        imported_summary["guiVariableCount"],
        imported_summary["guiPreferenceCount"],
        imported_summary["preferenceCount"],
        imported_summary["storeCount"],
        imported_summary["definitionCount"],
    ])

    if not has_content:
        return None

    imported_state["meta"]["screensImportSource"] = imported_summary["sourcePath"]

    return {
        "state": imported_state,
        "summary": imported_summary,
    }

def build_visual_editor_import_state(p):
    results = [
        build_visual_editor_import_state_from_options(p),
        build_visual_editor_import_state_from_gui(p),
        build_visual_editor_import_state_from_screens(p),
    ]
    results = [ result for result in results if result is not None ]

    if not results:
        return None

    imported_state = {
        "meta": { },
        "gui": {
            "styles": [ ],
            "config": [ ],
            "guiVariables": [ ],
            "guiPreferences": [ ],
            "preferences": [ ],
            "store": [ ],
        },
        "definitions": [ ],
    }
    imported_summary = {
        "sourcePath": "",
        "sourcePaths": [ ],
        "styleCount": 0,
        "screenCount": 0,
        "configCount": 0,
        "guiVariableCount": 0,
        "guiPreferenceCount": 0,
        "preferenceCount": 0,
        "storeCount": 0,
        "definitionCount": 0,
    }

    for result in results:
        imported_state["meta"].update(result["state"].get("meta", { }))
        gui_state = result["state"].get("gui", { })

        for gui_key in imported_state["gui"].keys():
            imported_state["gui"][gui_key].extend(gui_state.get(gui_key, [ ]))

        imported_state["definitions"].extend(result["state"].get("definitions", [ ]))

        source_path = result["summary"].get("sourcePath", "")

        if source_path and (source_path not in imported_summary["sourcePaths"]):
            imported_summary["sourcePaths"].append(source_path)

        for summary_key in [ "styleCount", "screenCount", "configCount", "guiVariableCount", "guiPreferenceCount", "preferenceCount", "storeCount", "definitionCount" ]:
            imported_summary[summary_key] += int(result["summary"].get(summary_key, 0) or 0)

    imported_summary["sourcePath"] = " + ".join(imported_summary["sourcePaths"])

    return {
        "state": imported_state,
        "summary": imported_summary,
    }

def normalize_visual_editor_relpath(path):
    return os.path.normpath((path or "").replace("/", os.sep).replace("\\", os.sep))

def get_visual_editor_relative_path(p, path):
    return os.path.relpath(path, p.path).replace("\\", "/")

def get_visual_editor_game_relative_path(p, path):
    return os.path.relpath(path, p.gamedir).replace("\\", "/")

def resolve_visual_editor_project_path(p, path):
    if not path:
        raise Exception("Visual editor artifact is missing a target path.")

    normalized = normalize_visual_editor_relpath(path)

    if os.path.isabs(normalized):
        resolved = os.path.normpath(normalized)
    else:
        resolved = os.path.normpath(os.path.join(p.path, normalized))

    project_root = os.path.normpath(p.path)

    try:
        if os.path.commonpath([project_root, resolved]) != project_root:
            raise Exception()
    except Exception:
        raise Exception("Visual editor artifact paths must stay inside the project.")

    return resolved

def resolve_visual_editor_game_path(p, path):
    if not path:
        raise Exception("Visual editor asset path is missing.")

    normalized = normalize_visual_editor_relpath(path)

    if os.path.isabs(normalized):
        resolved = os.path.normpath(normalized)
    else:
        resolved = os.path.normpath(os.path.join(p.gamedir, normalized))

    game_root = os.path.normpath(p.gamedir)

    try:
        if os.path.commonpath([game_root, resolved]) != game_root:
            raise Exception()
    except Exception:
        raise Exception("Visual editor asset paths must stay inside the game directory.")

    return resolved

def is_visual_editor_generated_script_path(p, path):
    normalized_path = os.path.normcase(os.path.normpath(path))
    export_path = os.path.normcase(os.path.normpath(get_visual_editor_export_path(p)))
    preview_path = os.path.normcase(os.path.normpath(get_visual_editor_preview_path(p)))
    generated_dir = os.path.normcase(os.path.normpath(get_visual_editor_generated_dir(p)))
    multi_dir = os.path.normcase(os.path.normpath(get_visual_editor_multi_export_dir(p)))

    if normalized_path in (export_path, preview_path):
        return True

    for managed_dir in (generated_dir, multi_dir):
        try:
            if os.path.commonpath([managed_dir, normalized_path]) == managed_dir:
                return True
        except Exception:
            pass

    return False

def scan_visual_editor_script_symbols(p):
    label_pattern = re.compile(r"^\s*label\s+([A-Za-z_][\w.]*)\s*(?:\([^)]*\))?\s*:")
    screen_pattern = re.compile(r"^\s*screen\s+([A-Za-z_][\w.]*)\s*(?:\([^)]*\))?\s*:")
    define_pattern = re.compile(r"^\s*define\s+([A-Za-z_][\w.]*)\s*=")

    rv = {
        "labels": [],
        "screens": [],
        "defines": [],
    }

    if not os.path.isdir(p.gamedir):
        return rv

    for root, _dirs, files in os.walk(p.gamedir):
        for fn in sorted(files):
            if not fn.lower().endswith(".rpy"):
                continue

            full_path = os.path.join(root, fn)

            if is_visual_editor_generated_script_path(p, full_path):
                continue

            rel_path = get_visual_editor_relative_path(p, full_path)

            with open(full_path, "r", encoding="utf-8") as f:
                for line_number, line in enumerate(f, start=1):
                    if line.lstrip().startswith("#"):
                        continue

                    label_match = label_pattern.match(line)
                    if label_match:
                        rv["labels"].append({
                            "name": label_match.group(1),
                            "path": rel_path,
                            "line": line_number,
                        })
                        continue

                    screen_match = screen_pattern.match(line)
                    if screen_match:
                        rv["screens"].append({
                            "name": screen_match.group(1),
                            "path": rel_path,
                            "line": line_number,
                        })
                        continue

                    define_match = define_pattern.match(line)
                    if define_match:
                        rv["defines"].append({
                            "name": define_match.group(1),
                            "path": rel_path,
                            "line": line_number,
                        })

    return rv

def find_visual_editor_existing_asset_paths(p, file_name):
    basename = os.path.basename(file_name or "").strip()

    if not basename or (not os.path.isdir(p.gamedir)):
        return [ ]

    matches = [ ]
    basename_lower = basename.lower()
    skipped_dirnames = { "cache", "saves" }

    for root, dirnames, files in os.walk(p.gamedir):
        dirnames[:] = [ dirname for dirname in dirnames if dirname.lower() not in skipped_dirnames ]

        for fn in files:
            if fn.lower() != basename_lower:
                continue

            full_path = os.path.join(root, fn)

            if full_path == get_visual_editor_export_path(p):
                continue

            if full_path.startswith(get_visual_editor_generated_dir(p) + os.sep):
                continue

            matches.append(get_visual_editor_game_relative_path(p, full_path))

    return matches

def normalize_visual_editor_asset_reference_path(path):
    raw = "{}".format(path or "").strip().replace("\\", "/")

    if not raw:
        return None

    if (raw[0] in ("'", '"')) and (raw[-1:] == raw[0]):
        raw = raw[1:-1].strip()

    if (not raw) or any(token in raw for token in [ "(", ")", "{", "}", "[", "]", " " ]):
        return None

    if "." not in os.path.basename(raw):
        return None

    return raw

def resolve_visual_editor_asset_reference_path(p, path):
    normalized = normalize_visual_editor_asset_reference_path(path)

    if not normalized:
        return None

    if normalized.startswith("game/"):
        resolved = os.path.normpath(os.path.join(p.path, normalize_visual_editor_relpath(normalized)))
    else:
        resolved = os.path.normpath(os.path.join(p.gamedir, normalize_visual_editor_relpath(normalized)))

    project_root = os.path.normpath(p.path)

    try:
        if os.path.commonpath([project_root, resolved]) != project_root:
            return None
    except Exception:
        return None

    return resolved

def iter_visual_editor_asset_references(state):
    for image in state.get("images", [ ]):
        source_path = "{}".format(image.get("sourcePath", "")).strip()

        if source_path:
            yield {
                "kind": "image",
                "name": "{}".format(image.get("name", "")).strip() or "Unnamed Image",
                "path": source_path,
            }

        movie_path = "{}".format(image.get("moviePlay", "")).strip()

        if movie_path:
            yield {
                "kind": "movie",
                "name": "{}".format(image.get("name", "")).strip() or "Unnamed Movie",
                "path": movie_path,
            }

    for definition in state.get("live2d", [ ]):
        model_path = "{}".format(definition.get("modelPath", "")).strip()

        if model_path:
            yield {
                "kind": "live2d",
                "name": "{}".format(definition.get("name", "")).strip() or "Unnamed Live2D",
                "path": model_path,
            }

    for audio in state.get("audio", [ ]):
        source_path = "{}".format(audio.get("sourcePath", "")).strip()

        if source_path:
            yield {
                "kind": "audio",
                "name": "{}".format(audio.get("name", "")).strip() or "Unnamed Audio",
                "path": source_path,
            }

def build_visual_editor_health_snapshot(p, state):
    state_meta = state.get("meta", { }) if isinstance(state, dict) else { }
    state_path = get_visual_editor_state_path(p)
    export_path = get_visual_editor_export_path(p)
    legacy_gui_targets = get_visual_editor_legacy_takeover_targets(p)
    legacy_script_targets = get_visual_editor_legacy_script_targets(p)
    gui_state = state.get("gui", { }) if isinstance(state, dict) else { }
    screen_names = set()

    if isinstance(gui_state, dict):
        for screen in gui_state.get("screens", [ ]):
            if not isinstance(screen, dict):
                continue

            screen_name = "{}".format(screen.get("name", "")).strip()

            if screen_name:
                screen_names.add(screen_name)

    missing_assets = [ ]

    for reference in iter_visual_editor_asset_references(state if isinstance(state, dict) else { }):
        resolved_path = resolve_visual_editor_asset_reference_path(p, reference["path"])

        if (resolved_path is None) or (not os.path.isfile(resolved_path)):
            missing_assets.append(reference)

    return {
        "stateFile": {
            "path": get_visual_editor_relative_path(p, state_path),
            "exists": os.path.isfile(state_path),
            "modifiedAt": int(os.path.getmtime(state_path) * 1000) if os.path.isfile(state_path) else None,
        },
        "exportFile": {
            "path": get_visual_editor_relative_path(p, export_path),
            "exists": os.path.isfile(export_path),
            "modifiedAt": int(os.path.getmtime(export_path) * 1000) if os.path.isfile(export_path) else None,
        },
        "legacyGuiFiles": legacy_gui_targets,
        "legacyScriptFiles": legacy_script_targets,
        "takeover": {
            "guiTakenOver": bool(isinstance(state_meta.get("legacyGuiTakeover"), dict) and state_meta.get("legacyGuiTakeover", { }).get("takenOver")),
            "scriptTakenOver": bool(isinstance(state_meta.get("legacyScriptTakeover"), dict) and state_meta.get("legacyScriptTakeover", { }).get("takenOver")),
        },
        "confirmScreen": {
            "mode": "project" if ("confirm" in screen_names or "yesno_prompt" in screen_names) else "fallback",
            "hasProjectScreen": ("confirm" in screen_names) or ("yesno_prompt" in screen_names),
        },
        "missingAssets": missing_assets,
    }

def import_visual_editor_asset_file(p, relative_path, file_name, content_b64, match_existing=False, allow_overwrite=False):
    basename = os.path.basename(file_name or "").strip()

    if not basename:
        raise Exception("Imported asset is missing a file name.")

    if match_existing:
        existing_paths = find_visual_editor_existing_asset_paths(p, basename)

        if len(existing_paths) == 1:
            return {
                "path": existing_paths[0],
                "imported": False,
                "matchedExisting": True,
                "overwrote": False,
            }

        if len(existing_paths) > 1:
            raise ValueError(json.dumps({
                "error": "Multiple project files already use this resource name.",
                "conflictType": "ambiguous_existing_asset",
                "matches": existing_paths,
            }))

    if not content_b64:
        raise Exception("Imported asset is missing file content.")

    try:
        decoded = base64.b64decode(content_b64)
    except Exception:
        raise Exception("Imported asset content is not valid base64.")

    target_path = resolve_visual_editor_game_path(p, relative_path)
    target_dir = os.path.dirname(target_path)

    if target_dir and (not os.path.isdir(target_dir)):
        os.makedirs(target_dir)

    overwrote = os.path.isfile(target_path)

    if overwrote and (not allow_overwrite):
        raise ValueError(json.dumps({
            "error": "The destination asset path already exists.",
            "conflictType": "overwrite_asset",
            "path": get_visual_editor_game_relative_path(p, target_path),
        }))

    with open(target_path, "wb") as f:
        f.write(decoded)

    return {
        "path": get_visual_editor_game_relative_path(p, target_path),
        "imported": True,
        "matchedExisting": False,
        "overwrote": overwrote,
    }

def get_visual_editor_artifact_symbols(artifact):
    rv = [ ]

    for symbol in artifact.get("symbols", [ ]):
        symbol_type = symbol.get("type", "").strip()
        symbol_name = symbol.get("name", "").strip()

        if symbol_type and symbol_name:
            rv.append({
                "type": symbol_type,
                "name": symbol_name,
            })

    if rv:
        return rv

    if artifact.get("type") == "managed_label_body":
        label_name = artifact.get("label", "").strip()

        if label_name:
            rv.append({
                "type": "label",
                "name": label_name,
            })

    return rv

def get_visual_editor_symbol_index(entries):
    rv = { }

    for entry in entries:
        rv.setdefault(entry["name"], [ ]).append(entry)

    return rv

def summarize_visual_editor_conflicts(conflicts):
    first = conflicts[0]
    message = first.get("message", "Visual editor export conflict detected.")

    if len(conflicts) > 1:
        message += " {} additional conflict(s) found.".format(len(conflicts) - 1)

    return message

def validate_visual_editor_export_artifacts(p, artifacts):
    symbols = scan_visual_editor_script_symbols(p)
    label_index = get_visual_editor_symbol_index(symbols["labels"])
    conflicts = [ ]
    seen = set()
    managed_targets = { }

    for artifact in artifacts:
        artifact_type = artifact.get("type", "managed_file")
        artifact_path = normalize_visual_editor_relpath(artifact.get("path", "")).replace("\\", "/")

        for symbol in get_visual_editor_artifact_symbols(artifact):
            if symbol["type"] != "label":
                continue

            existing = label_index.get(symbol["name"], [ ])

            if artifact_type == "managed_label_body":
                managed_target_key = "{}::{}".format(artifact_path, symbol["name"])
                previous_target = managed_targets.get(managed_target_key)

                if previous_target is not None:
                    conflicts.append({
                        "type": "label",
                        "name": symbol["name"],
                        "path": artifact_path,
                        "line": 0,
                        "artifactPath": artifact_path,
                        "reason": "managed_label_duplicate_target",
                        "message": "Label \"{}\" in {} is already managed by another visual editor graph. Please adopt or rename before exporting.".format(
                            symbol["name"],
                            artifact_path,
                        ),
                    })
                    continue

                managed_targets[managed_target_key] = artifact
                had_conflict = False
                matching = [ entry for entry in existing if normalize_visual_editor_relpath(entry["path"]).replace("\\", "/") == artifact_path ]
                conflicting = [ entry for entry in existing if normalize_visual_editor_relpath(entry["path"]).replace("\\", "/") != artifact_path ]

                if len(matching) != 1 or conflicting:
                    reference = (conflicting or matching or existing or [ { "path": artifact_path or "(unknown)", "line": 0 } ])[0]
                    key = ("managed_label_body", symbol["name"], reference["path"], reference.get("line", 0))

                    if key in seen:
                        continue

                    seen.add(key)
                    conflicts.append({
                        "type": "label",
                        "name": symbol["name"],
                        "path": reference["path"],
                        "line": reference.get("line", 0),
                        "artifactPath": artifact_path,
                        "reason": "managed_label_target_mismatch",
                        "message": "Label \"{}\" already exists in {}:{}; please adopt or rename before exporting.".format(
                            symbol["name"],
                            reference["path"],
                            reference.get("line", 0),
                        ),
                    })
                    had_conflict = True

                if had_conflict:
                    continue

                try:
                    target_path = resolve_visual_editor_project_path(p, artifact.get("path", ""))
                except Exception as e:
                    conflicts.append({
                        "type": "label",
                        "name": symbol["name"],
                        "path": artifact_path or "(unknown)",
                        "line": 0,
                        "artifactPath": artifact_path,
                        "reason": "managed_label_path_invalid",
                        "message": str(e),
                    })
                    continue

                if not os.path.isfile(target_path):
                    conflicts.append({
                        "type": "label",
                        "name": symbol["name"],
                        "path": artifact_path,
                        "line": 0,
                        "artifactPath": artifact_path,
                        "reason": "managed_label_target_missing",
                        "message": "Managed label target {} was not found. Please adopt or rename before exporting.".format(artifact_path),
                    })
                    continue

                with open(target_path, "r", encoding="utf-8") as f:
                    target_text = f.read()

                marker_id = artifact.get("markerId", "").strip()

                if marker_id and (not has_visual_editor_managed_block(target_text, marker_id)):
                    conflicts.append({
                        "type": "label",
                        "name": symbol["name"],
                        "path": artifact_path,
                        "line": 0,
                        "artifactPath": artifact_path,
                        "reason": "managed_label_marker_missing",
                        "message": "Managed block markers for {} were not found in {}. Please adopt or rename before exporting.".format(
                            marker_id,
                            artifact_path,
                        ),
                    })
                continue

            if not existing:
                continue

            reference = existing[0]
            key = ("managed_file", symbol["name"], reference["path"], reference.get("line", 0))

            if key in seen:
                continue

            seen.add(key)
            conflicts.append({
                "type": "label",
                "name": symbol["name"],
                "path": reference["path"],
                "line": reference.get("line", 0),
                "artifactPath": artifact_path,
                "reason": "label_exists",
                "message": "Label \"{}\" already exists in {}:{}; please adopt or rename before exporting.".format(
                    symbol["name"],
                    reference["path"],
                    reference.get("line", 0),
                ),
            })

    return symbols, conflicts

def get_visual_editor_managed_markers(marker_id):
    return (
        "# >>> {} begin".format(marker_id),
        "# <<< {} end".format(marker_id),
    )

def has_visual_editor_managed_block(text, marker_id):
    begin_marker, end_marker = get_visual_editor_managed_markers(marker_id)
    saw_begin = False

    for line in text.splitlines():
        stripped = line.strip()

        if stripped == begin_marker:
            saw_begin = True
            continue

        if saw_begin and stripped == end_marker:
            return True

    return False

def atomic_write_text(target_path, content):
    target_dir = os.path.dirname(target_path)
    if target_dir and (not os.path.isdir(target_dir)):
        os.makedirs(target_dir)

    tmp_name = ".{}.{}.{}.tmp".format(
        os.path.basename(target_path),
        os.getpid(),
        uuid.uuid4().hex[:8],
    )
    tmp_path = os.path.join(target_dir or ".", tmp_name)
    try:
        with open(tmp_path, "w", encoding="utf-8", newline="\n") as f:
            f.write(content)
            f.flush()
            try:
                os.fsync(f.fileno())
            except OSError:
                pass
        os.replace(tmp_path, target_path)
    finally:
        if os.path.exists(tmp_path):
            try:
                os.remove(tmp_path)
            except OSError:
                pass


def atomic_write_json(target_path, payload):
    serialized = json.dumps(payload, ensure_ascii=False, indent=2) + "\n"
    atomic_write_text(target_path, serialized)


def _sha256_file_bytes(file_path):
    digest = hashlib.sha256()
    with open(file_path, "rb") as f:
        for chunk in iter(lambda: f.read(65536), b""):
            digest.update(chunk)
    return digest.hexdigest()


def snapshot_visual_editor_state_file(p, max_snapshots=20):
    """Save a deduplicated rolling backup snapshot before overwriting project.json."""
    state_path = get_visual_editor_state_path(p)
    if not os.path.isfile(state_path):
        return None

    snap_dir = get_visual_editor_snapshot_dir(p)
    if not os.path.isdir(snap_dir):
        os.makedirs(snap_dir)

    try:
        current_hash = _sha256_file_bytes(state_path)
    except OSError:
        return None

    existing = sorted(
        (fn for fn in os.listdir(snap_dir) if fn.startswith("project_") and fn.endswith(".json")),
        reverse=True,
    )
    if existing:
        latest_path = os.path.join(snap_dir, existing[0])
        try:
            if _sha256_file_bytes(latest_path) == current_hash:
                return latest_path
        except OSError:
            pass

    stamp = datetime.datetime.now().strftime("%Y%m%d_%H%M%S_%f")[:19]
    snap_name = "project_{}.json".format(stamp)
    snap_path = os.path.join(snap_dir, snap_name)
    try:
        shutil.copy2(state_path, snap_path)
    except OSError:
        return None

    # Prune beyond max_snapshots
    all_snaps = sorted(
        (fn for fn in os.listdir(snap_dir) if fn.startswith("project_") and fn.endswith(".json")),
        reverse=True,
    )
    for stale in all_snaps[max_snapshots:]:
        try:
            os.remove(os.path.join(snap_dir, stale))
        except OSError:
            pass

    return snap_path


def list_visual_editor_state_snapshots(p):
    snap_dir = get_visual_editor_snapshot_dir(p)
    if not os.path.isdir(snap_dir):
        return []

    snapshots = []
    for fn in sorted(os.listdir(snap_dir), reverse=True):
        if not (fn.startswith("project_") and fn.endswith(".json")):
            continue
        full_path = os.path.join(snap_dir, fn)
        try:
            stat = os.stat(full_path)
        except OSError:
            continue
        snapshots.append({
            "id": fn,
            "path": get_visual_editor_relative_path(p, full_path),
            "size": stat.st_size,
            "mtime": int(stat.st_mtime),
            "isoTime": datetime.datetime.fromtimestamp(stat.st_mtime).isoformat(timespec="seconds"),
        })
    return snapshots


def restore_visual_editor_state_snapshot(p, snapshot_id):
    if (not snapshot_id) or ("/" in snapshot_id) or ("\\" in snapshot_id) or (".." in snapshot_id):
        raise ValueError("Invalid snapshot identifier.")
    if not (snapshot_id.startswith("project_") and snapshot_id.endswith(".json")):
        raise ValueError("Invalid snapshot filename.")

    snap_dir = get_visual_editor_snapshot_dir(p)
    snap_path = os.path.join(snap_dir, snapshot_id)
    if not os.path.isfile(snap_path):
        raise FileNotFoundError("Backup snapshot not found.")

    with open(snap_path, "r", encoding="utf-8") as f:
        restored_state = json.load(f)

    state_path = write_visual_editor_state_file(p, restored_state, create_snapshot=True)
    return {
        "state": restored_state,
        "statePath": state_path,
        "restoredFrom": snapshot_id,
    }


def write_visual_editor_state_file(p, state, create_snapshot=True):
    state_path = get_visual_editor_state_path(p)
    if create_snapshot:
        snapshot_visual_editor_state_file(p)
    atomic_write_json(state_path, state)
    return state_path


def _remove_file_and_rpyc(rpy_path):
    for candidate in (rpy_path, "{}c".format(rpy_path)):
        if os.path.isfile(candidate):
            try:
                os.remove(candidate)
            except OSError:
                pass


def write_visual_editor_export_file(p, code):
    if not code:
        raise Exception("Missing generated Ren'Py code.")

    cleanup_visual_editor_preview_file(p)
    export_path = get_visual_editor_export_path(p)
    for stale_dir in (get_visual_editor_generated_dir(p), get_visual_editor_multi_export_dir(p)):
        if os.path.isdir(stale_dir):
            shutil.rmtree(stale_dir)

    atomic_write_text(export_path, code.rstrip() + "\n")
    return export_path


def write_visual_editor_multi_file_export(p, artifacts):
    """Write clean multi-file generated scripts into game/ve_generated/ plus any managed label bodies."""
    if not isinstance(artifacts, list) or not artifacts:
        raise Exception("Missing multi-file export artifacts.")

    cleanup_visual_editor_preview_file(p)
    multi_dir = get_visual_editor_multi_export_dir(p)
    legacy_dir = get_visual_editor_generated_dir(p)
    legacy_single = get_visual_editor_export_path(p)

    # Back up and remove legacy single-file export when transitioning to multi-file layout
    if os.path.isfile(legacy_single):
        backup_visual_editor_project_files(p, [legacy_single], backup_prefix="layout_switch")
        _remove_file_and_rpyc(legacy_single)

    if os.path.isdir(legacy_dir):
        shutil.rmtree(legacy_dir)

    if not os.path.isdir(multi_dir):
        os.makedirs(multi_dir)

    manifest_path = os.path.join(multi_dir, ".ve_manifest.json")
    previous_managed = set()
    if os.path.isfile(manifest_path):
        try:
            with open(manifest_path, "r", encoding="utf-8") as f:
                prev_data = json.load(f)
            previous_managed = set(prev_data.get("files") or [])
        except Exception:
            previous_managed = set()

    written_paths = []
    current_managed_in_dir = set()
    real_multi_dir = os.path.realpath(multi_dir)

    for artifact in artifacts:
        written = write_visual_editor_artifact(p, artifact)
        rel_written = get_visual_editor_relative_path(p, written)
        written_paths.append(rel_written)

        real_written = os.path.realpath(written)
        try:
            if os.path.commonpath([real_multi_dir, real_written]) == real_multi_dir:
                current_managed_in_dir.add(os.path.relpath(real_written, real_multi_dir).replace("\\", "/"))
        except Exception:
            pass

    # Clean up stale generated files inside game/ve_generated/ that were removed or renamed
    for stale_rel in previous_managed - current_managed_in_dir:
        stale_full = os.path.normpath(os.path.join(multi_dir, stale_rel))
        try:
            if os.path.commonpath([real_multi_dir, os.path.realpath(stale_full)]) == real_multi_dir:
                _remove_file_and_rpyc(stale_full)
        except Exception:
            pass

    atomic_write_json(manifest_path, {
        "schemaVersion": 2,
        "layout": "multi_file",
        "files": sorted(current_managed_in_dir),
    })

    return {
        "exportDir": multi_dir,
        "writtenPaths": written_paths,
    }

def backup_visual_editor_project_file(p, target_path):
    rel_path = get_visual_editor_relative_path(p, target_path)
    backup_root = os.path.join(get_visual_editor_backup_dir(p), uuid.uuid4().hex)
    backup_path = os.path.join(backup_root, normalize_visual_editor_relpath(rel_path))
    backup_dir = os.path.dirname(backup_path)

    if backup_dir and (not os.path.isdir(backup_dir)):
        os.makedirs(backup_dir)

    shutil.copy2(target_path, backup_path)

    return backup_path

def backup_visual_editor_project_files(p, target_paths, backup_prefix="takeover"):
    existing_paths = [ path for path in target_paths if os.path.isfile(path) ]

    if not existing_paths:
        return None, [ ]

    backup_root = os.path.join(get_visual_editor_backup_dir(p), "{}_{}".format(backup_prefix, uuid.uuid4().hex))
    backed_up = [ ]

    for target_path in existing_paths:
        rel_path = get_visual_editor_relative_path(p, target_path)
        backup_path = os.path.join(backup_root, normalize_visual_editor_relpath(rel_path))
        backup_dir = os.path.dirname(backup_path)

        if backup_dir and (not os.path.isdir(backup_dir)):
            os.makedirs(backup_dir)

        shutil.copy2(target_path, backup_path)
        backed_up.append({
            "path": rel_path,
            "backupPath": get_visual_editor_relative_path(p, backup_path),
        })

    return backup_root, backed_up

def get_visual_editor_legacy_takeover_targets(p):
    targets = [ ]

    for role, source_path in [
        ("options", get_visual_editor_options_path(p)),
        ("gui", get_visual_editor_gui_path(p)),
        ("screens", get_visual_editor_screens_path(p)),
    ]:
        compiled_path = "{}c".format(source_path)
        targets.append({
            "role": role,
            "kind": "source",
            "path": source_path,
            "relativePath": get_visual_editor_relative_path(p, source_path),
            "exists": os.path.isfile(source_path),
        })
        targets.append({
            "role": role,
            "kind": "compiled",
            "path": compiled_path,
            "relativePath": get_visual_editor_relative_path(p, compiled_path),
            "exists": os.path.isfile(compiled_path),
        })

    return targets

def get_visual_editor_legacy_script_targets(p):
    script_path = get_visual_editor_script_path(p)
    compiled_path = "{}c".format(script_path)

    return [
        {
            "kind": "source",
            "path": script_path,
            "relativePath": get_visual_editor_relative_path(p, script_path),
            "exists": os.path.isfile(script_path),
        },
        {
            "kind": "compiled",
            "path": compiled_path,
            "relativePath": get_visual_editor_relative_path(p, compiled_path),
            "exists": os.path.isfile(compiled_path),
        },
    ]

def sync_visual_editor_legacy_script_takeover(p, state):
    script_targets = get_visual_editor_legacy_script_targets(p)
    existing_targets = [ target for target in script_targets if target["exists"] ]
    deleted_paths = [ ]

    for target in existing_targets:
        os.remove(target["path"])
        deleted_paths.append(target["relativePath"])

    meta = state.setdefault("meta", { })
    previous_takeover = meta.get("legacyScriptTakeover", { })

    if not isinstance(previous_takeover, dict):
        previous_takeover = { }

    takeover_meta = {
        "confirmed": True,
        "takenOver": True,
        "targetPaths": [ target["relativePath"] for target in script_targets ],
        "deletedPaths": deleted_paths or previous_takeover.get("deletedPaths", [ ]),
    }

    meta["legacyScriptTakeover"] = takeover_meta
    state_path = write_visual_editor_state_file(p, state)

    return {
        "state": state,
        "statePath": state_path,
        "deletedPaths": deleted_paths,
        "alreadyClean": (not existing_targets),
    }

def take_over_visual_editor_legacy_files(p, state, code, export_layout="", artifacts=None):
    takeover_targets = get_visual_editor_legacy_takeover_targets(p)
    existing_targets = [ target for target in takeover_targets if target["exists"] ]
    existing_paths = [ target["path"] for target in existing_targets ]
    backup_root, backup_entries = backup_visual_editor_project_files(p, existing_paths)
    if export_layout == "multi_file" and isinstance(artifacts, list) and artifacts:
        multi_res = write_visual_editor_multi_file_export(p, artifacts)
        export_path = multi_res["exportDir"]
    else:
        export_path = write_visual_editor_export_file(p, code)

    deleted_paths = [ ]

    for target in existing_targets:
        os.remove(target["path"])
        deleted_paths.append(target["relativePath"])

    meta = state.setdefault("meta", { })
    previous_takeover = meta.get("legacyGuiTakeover", { })

    if not isinstance(previous_takeover, dict):
        previous_takeover = { }

    takeover_meta = {
        "takenOver": True,
        "targetPaths": [ target["relativePath"] for target in takeover_targets if target["kind"] == "source" ],
        "compiledTargetPaths": [ target["relativePath"] for target in takeover_targets if target["kind"] == "compiled" ],
        "deletedPaths": deleted_paths,
        "backupRoot": get_visual_editor_relative_path(p, backup_root) if backup_root else previous_takeover.get("backupRoot", ""),
        "backupFiles": backup_entries or previous_takeover.get("backupFiles", [ ]),
    }

    meta["legacyGuiTakeover"] = takeover_meta
    state_path = write_visual_editor_state_file(p, state)

    return {
        "state": state,
        "statePath": state_path,
        "exportPath": export_path,
        "alreadyTakenOver": (not existing_targets) and bool(previous_takeover.get("takenOver")),
        "deletedPaths": deleted_paths,
        "backupRoot": takeover_meta["backupRoot"],
        "backupFiles": takeover_meta["backupFiles"],
    }

def adopt_visual_editor_label(p, path, label_name, marker_id):
    if not label_name:
        raise Exception("Adopt label request is missing a label name.")

    if not marker_id:
        raise Exception("Adopt label request is missing a markerId.")

    target_path = resolve_visual_editor_project_path(p, path)

    if not os.path.isfile(target_path):
        raise Exception("Adopt label target {} was not found.".format(get_visual_editor_relative_path(p, target_path)))

    with open(target_path, "r", encoding="utf-8") as f:
        existing_text = f.read()

    if has_visual_editor_managed_block(existing_text, marker_id):
        return {
            "path": get_visual_editor_relative_path(p, target_path),
            "backupPath": None,
            "markerId": marker_id,
            "alreadyManaged": True,
        }

    lines = existing_text.splitlines(True)
    label_pattern = re.compile(r"^label\s+{}\s*(?:\([^)]*\))?\s*:".format(re.escape(label_name)))
    label_index = None

    for index, line in enumerate(lines):
        if label_pattern.match(line.strip()):
            label_index = index
            break

    if label_index is None:
        raise Exception("Label {} was not found in {}.".format(label_name, get_visual_editor_relative_path(p, target_path)))

    body_start = label_index + 1
    body_end = len(lines)

    for index in range(body_start, len(lines)):
        line = lines[index]
        stripped = line.strip()

        if not stripped:
            continue

        if line[:1] in (" ", "\t"):
            continue

        body_end = index
        break

    indent = "    "

    for line in lines[body_start:body_end]:
        stripped = line.strip()

        if not stripped:
            continue

        match = re.match(r"^([ \t]+)", line)

        if match:
            indent = match.group(1)
        break

    begin_marker, end_marker = get_visual_editor_managed_markers(marker_id)
    marker_lines = [
        "{}{}\n".format(indent, begin_marker),
        *lines[body_start:body_end],
        "{}{}\n".format(indent, end_marker),
    ]

    backup_path = backup_visual_editor_project_file(p, target_path)
    updated_lines = lines[:body_start] + marker_lines + lines[body_end:]

    with open(target_path, "w", encoding="utf-8") as f:
        f.write("".join(updated_lines).rstrip())
        f.write("\n")

    return {
        "path": get_visual_editor_relative_path(p, target_path),
        "backupPath": get_visual_editor_relative_path(p, backup_path),
        "markerId": marker_id,
        "alreadyManaged": False,
    }

def replace_visual_editor_managed_block(text, marker_id, replacement):
    begin_marker, end_marker = get_visual_editor_managed_markers(marker_id)
    lines = text.splitlines(True)
    begin_index = None
    end_index = None

    for index, line in enumerate(lines):
        if line.strip() == begin_marker:
            begin_index = index
            continue

        if (begin_index is not None) and (line.strip() == end_marker):
            end_index = index
            break

    if (begin_index is None) or (end_index is None) or (end_index <= begin_index):
        raise Exception("Managed block markers for {} were not found. Please adopt or rename before exporting.".format(marker_id))

    body = (replacement or "").rstrip()
    body_text = "{}\n".format(body) if body else ""

    return "".join(lines[:begin_index + 1]) + body_text + "".join(lines[end_index:])

def launch_visual_editor_preview(p, renpy_base, preview_code, warp_line=1, server=None):
    """Write temporary _ve_stage_preview.rpy and launch real Ren'Py warped directly to the selected node."""
    renpy_exe = find_renpy_executable(renpy_base)
    if not renpy_exe:
        raise RuntimeError("Could not locate renpy executable under {}.".format(renpy_base))

    # Terminate any previous preview process cleanly
    prev_proc = getattr(server, "visual_editor_preview_proc", None) if server is not None else None
    if prev_proc is not None and prev_proc.poll() is None:
        try:
            prev_proc.terminate()
        except Exception:
            pass

    preview_path = get_visual_editor_preview_path(p)
    cleanup_visual_editor_preview_file(p)
    atomic_write_text(preview_path, (preview_code or "").rstrip() + "\n")

    safe_line = max(1, int(warp_line or 1))
    cmd = build_renpy_command(
        renpy_exe,
        p.path,
        "--warp",
        "game/_ve_stage_preview.rpy:{}".format(safe_line),
    )

    env = { k: v for k, v in os.environ.items() if not k.startswith("PYTHON") }
    env["RENPY_SKIP_SPLASHSCREEN"] = "1"

    proc = subprocess.Popen(cmd, cwd=get_renpy_working_dir(renpy_exe, renpy_base), env=env)
    if server is not None:
        server.visual_editor_preview_proc = proc

    def _cleanup_after_exit(target_proc, project_obj, srv):
        try:
            target_proc.wait()
        except Exception:
            pass
        # Only remove preview file if another preview hasn't replaced this process
        if srv is None or getattr(srv, "visual_editor_preview_proc", None) is target_proc:
            cleanup_visual_editor_preview_file(project_obj)

    watcher = threading.Thread(target=_cleanup_after_exit, args=(proc, p, server), daemon=True)
    watcher.start()

    return {
        "pid": proc.pid,
        "previewPath": get_visual_editor_relative_path(p, preview_path),
        "warpLine": safe_line,
    }


VE_NODE_ANCHOR_RE = re.compile(r"^\s*#\s*@ve:node=([^:\s]+):([^\s]+)\s*$")
LINT_FILE_LINE_COLON_RE = re.compile(r"^(game[\\/][^:\s]+\.rpy[m]?):(\d+)\s+(.+)$")
LINT_PY_FILE_LINE_RE = re.compile(r'File\s+"([^"]+\.rpy[m]?)",\s+line\s+(\d+)(?::\s*(.*))?')


def build_ve_node_line_index(p):
    """Build per-file list of (line_no, graph_id, node_id) anchors from generated .rpy files."""
    index = {}
    if not p or not getattr(p, "gamedir", None) or not os.path.isdir(p.gamedir):
        return index

    for root, _dirs, files in os.walk(p.gamedir):
        for fname in files:
            if not fname.endswith(".rpy"):
                continue
            full_path = os.path.join(root, fname)
            rel_path = get_visual_editor_relative_path(p, full_path).replace("\\", "/")
            anchors = []
            try:
                with open(full_path, "r", encoding="utf-8", errors="replace") as f:
                    for line_no, raw_line in enumerate(f, 1):
                        m = VE_NODE_ANCHOR_RE.match(raw_line)
                        if m:
                            anchors.append((line_no, m.group(1), m.group(2)))
            except OSError:
                continue
            if anchors:
                index[rel_path.lower()] = anchors
    return index


def resolve_ve_node_for_line(line_index, rel_file, line_no):
    if not rel_file or not line_no:
        return None, None
    norm = rel_file.replace("\\", "/").lstrip("./").lower()
    anchors = line_index.get(norm)
    if not anchors and not norm.startswith("game/"):
        anchors = line_index.get("game/" + norm)
    if not anchors:
        return None, None

    best = None
    for anchor_line, graph_id, node_id in anchors:
        if anchor_line <= line_no:
            best = (anchor_line, graph_id, node_id)
        else:
            break
    if best and (line_no - best[0]) <= 45:
        return best[1], best[2]
    return None, None


def parse_renpy_lint_output(stdout_text, stderr_text, line_index):
    issues = []
    seen = set()
    combined_lines = []
    if stderr_text:
        combined_lines.extend([("stderr", l) for l in stderr_text.splitlines()])
    if stdout_text:
        combined_lines.extend([("stdout", l) for l in stdout_text.splitlines()])

    in_statistics = False
    i = 0
    while i < len(combined_lines):
        stream, raw = combined_lines[i]
        line = raw.strip()
        i += 1
        if not line:
            continue

        if stream == "stdout" and line == "Statistics:":
            in_statistics = True
            continue
        if in_statistics and stream == "stdout":
            continue
        if line.startswith("Ren'Py ") and "lint report" in line.lower():
            continue
        if line.startswith("Lint is not a substitute") or line.startswith("The game contains "):
            continue
        if line == "I'm sorry, but errors were detected in your script. Please correct the":
            continue
        if line == "errors listed below, and try again.":
            continue

        m_colon = LINT_FILE_LINE_COLON_RE.match(line)
        if m_colon:
            rel_file = m_colon.group(1).replace("\\", "/")
            line_no = int(m_colon.group(2))
            msg = m_colon.group(3).strip()
            graph_id, node_id = resolve_ve_node_for_line(line_index, rel_file, line_no)
            severity = "warning" if any(k in msg.lower() for k in ("unused", "never reached", "unreachable")) else "error"
            key = (rel_file.lower(), line_no, msg)
            if key not in seen:
                seen.add(key)
                issues.append({
                    "severity": severity,
                    "file": rel_file,
                    "line": line_no,
                    "message": msg,
                    "graphId": graph_id,
                    "nodeId": node_id,
                })
            continue

        m_py = LINT_PY_FILE_LINE_RE.search(line)
        if m_py:
            rel_file = m_py.group(1).replace("\\", "/")
            line_no = int(m_py.group(2))
            msg = (m_py.group(3) or "").strip()
            # Pull following detail line(s) for Ren'Py parse errors
            if not msg and i < len(combined_lines):
                next_line = combined_lines[i][1].strip()
                if next_line and not LINT_PY_FILE_LINE_RE.search(next_line):
                    msg = next_line
                    i += 1
            if not msg:
                msg = line
            graph_id, node_id = resolve_ve_node_for_line(line_index, rel_file, line_no)
            key = (rel_file.lower(), line_no, msg)
            if key not in seen:
                seen.add(key)
                issues.append({
                    "severity": "error",
                    "file": rel_file,
                    "line": line_no,
                    "message": msg,
                    "graphId": graph_id,
                    "nodeId": node_id,
                })
            continue

        # Capture unattributed error lines (e.g. "Could not parse ...", "Exception: ...")
        if (
            stream == "stderr"
            and any(tok in line for tok in ("Error:", "Exception:", "is not defined", "nonexistent"))
        ) or line.startswith(("Could not ", "Error:", "An exception occurred")):
            key = ("", 0, line)
            if key not in seen:
                seen.add(key)
                issues.append({
                    "severity": "error",
                    "file": "",
                    "line": 0,
                    "message": line,
                    "graphId": None,
                    "nodeId": None,
                })

    return issues


def run_visual_editor_lint(p, renpy_base):
    """Run real Ren'Py `lint` on project `p` and map diagnostics back to Visual Editor node IDs."""
    renpy_exe = find_renpy_executable(renpy_base)
    if not renpy_exe:
        raise RuntimeError("Could not locate renpy executable under {}.".format(renpy_base))

    cleanup_visual_editor_preview_file(p)
    line_index = build_ve_node_line_index(p)

    env = { k: v for k, v in os.environ.items() if not k.startswith("PYTHON") }
    env["RENPY_DISABLE_SOUND"] = "1"
    env["PYTHONIOENCODING"] = "utf-8"

    proc = subprocess.run(
        build_renpy_command(renpy_exe, p.path, "lint"),
        cwd=get_renpy_working_dir(renpy_exe, renpy_base),
        env=env,
        capture_output=True,
        text=True,
        encoding="utf-8",
        errors="replace",
        timeout=60,
        **get_subprocess_extra_kwargs(hide_window=True),
    )

    issues = parse_renpy_lint_output(proc.stdout or "", proc.stderr or "", line_index)
    error_count = sum(1 for item in issues if item["severity"] == "error")
    warning_count = sum(1 for item in issues if item["severity"] != "error")
    raw_output = ((proc.stdout or "") + ("\n" + proc.stderr if proc.stderr else "")).strip()

    if proc.returncode != 0 and error_count == 0:
        issues.append({
            "severity": "error",
            "file": "",
            "line": 0,
            "message": raw_output.splitlines()[-1] if raw_output else "Ren'Py lint exited with code {}.".format(proc.returncode),
            "graphId": None,
            "nodeId": None,
        })
        error_count = 1

    return {
        "exitCode": proc.returncode,
        "passed": (proc.returncode == 0 and error_count == 0),
        "errorCount": error_count,
        "warningCount": warning_count,
        "issues": issues,
        "rawOutput": raw_output[-8000:],
    }


def launch_visual_editor_game(p, renpy_base, server=None):
    """Launch the full Ren'Py project directly from the Visual Editor."""
    renpy_exe = find_renpy_executable(renpy_base)
    if not renpy_exe:
        raise RuntimeError("Could not locate renpy executable under {}.".format(renpy_base))

    cleanup_visual_editor_preview_file(p)

    prev_proc = getattr(server, "visual_editor_game_proc", None) if server is not None else None
    if prev_proc is not None and prev_proc.poll() is None:
        try:
            prev_proc.terminate()
        except Exception:
            pass

    env = { k: v for k, v in os.environ.items() if not k.startswith("PYTHON") }
    proc = subprocess.Popen(
        build_renpy_command(renpy_exe, p.path),
        cwd=get_renpy_working_dir(renpy_exe, renpy_base),
        env=env,
    )
    if server is not None:
        server.visual_editor_game_proc = proc

    return {
        "pid": proc.pid,
        "projectPath": p.path,
    }


def write_visual_editor_artifact(p, artifact):
    artifact_type = artifact.get("type", "managed_file")
    target_path = resolve_visual_editor_project_path(p, artifact.get("path", ""))
    target_dir = os.path.dirname(target_path)

    if target_dir and (not os.path.isdir(target_dir)):
        os.makedirs(target_dir)

    if artifact_type == "managed_label_body":
        marker_id = artifact.get("markerId", "").strip()

        if not marker_id:
            raise Exception("Managed label exports require a markerId.")

        with open(target_path, "r", encoding="utf-8") as f:
            existing_text = f.read()

        updated_text = replace_visual_editor_managed_block(existing_text, marker_id, artifact.get("code", ""))
        atomic_write_text(target_path, updated_text.rstrip() + "\n")
        return target_path

    atomic_write_text(target_path, (artifact.get("code", "") or "").rstrip() + "\n")
    return target_path

class VisualEditorBridgeHandler(BaseHTTPRequestHandler):
    server_version = "RenPyVisualEditorBridge/2.0"

    def log_message(self, format, *args):
        return

    def send_cors_headers(self):
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
        self.send_header("Access-Control-Allow-Headers", "Content-Type, X-Visual-Editor-Token, Range, If-None-Match")

    def send_json(self, status, payload):
        encoded = json.dumps(payload, ensure_ascii=False, indent=2).encode("utf-8")
        self.send_response(status)
        self.send_cors_headers()
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Cache-Control", "no-store")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def send_bytes(self, status, data, content_type, extra_headers=None):
        self.send_response(status)
        self.send_cors_headers()
        self.send_header("Content-Type", content_type)
        if not (extra_headers and "Cache-Control" in extra_headers):
            self.send_header("Cache-Control", "no-store")
        if extra_headers:
            for key, value in extra_headers.items():
                self.send_header(key, value)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def send_project_media_file(self, file_path):
        try:
            stat = os.stat(file_path)
        except OSError:
            self.send_json(404, { "ok": False, "error": "Project media file not found." })
            return

        etag = 'W/"{:x}-{:x}"'.format(int(stat.st_mtime_ns), stat.st_size)
        if self.headers.get("If-None-Match") == etag:
            self.send_response(304)
            self.send_cors_headers()
            self.send_header("ETag", etag)
            self.send_header("Cache-Control", "no-cache")
            self.end_headers()
            return

        content_type = guess_visual_editor_mime_type(file_path)
        total_size = stat.st_size
        range_header = self.headers.get("Range")

        if range_header and range_header.startswith("bytes=") and total_size > 0:
            range_spec = range_header[6:].split(",", 1)[0].strip()
            match = re.match(r"^(\d*)-(\d*)$", range_spec)
            if match:
                start_s, end_s = match.group(1), match.group(2)
                if start_s == "" and end_s != "":
                    suffix = int(end_s)
                    start = max(0, total_size - suffix)
                    end = total_size - 1
                else:
                    start = int(start_s) if start_s else 0
                    end = int(end_s) if end_s else (total_size - 1)
                end = min(end, total_size - 1)
                if start <= end < total_size:
                    length = end - start + 1
                    with open(file_path, "rb") as f:
                        f.seek(start)
                        chunk = f.read(length)
                    self.send_bytes(206, chunk, content_type, extra_headers={
                        "ETag": etag,
                        "Cache-Control": "no-cache",
                        "Accept-Ranges": "bytes",
                        "Content-Range": "bytes {}-{}/{}".format(start, end, total_size),
                    })
                    return

        with open(file_path, "rb") as f:
            data = f.read()

        self.send_bytes(200, data, content_type, extra_headers={
            "ETag": etag,
            "Cache-Control": "no-cache",
            "Accept-Ranges": "bytes",
        })

    def get_request_token(self):
        parsed = urllib.parse.urlparse(self.path)
        query = urllib.parse.parse_qs(parsed.query)
        return (query.get("token") or [self.headers.get("X-Visual-Editor-Token", "")])[0]

    def is_authorized(self):
        return self.get_request_token() == self.server.visual_editor_token

    def get_route(self):
        parsed = urllib.parse.urlparse(self.path)
        return parsed.path.strip("/")

    def get_editor_file_path(self, route):
        editor_root = os.path.normpath(os.path.join(self.server.visual_editor_renpy_base, "visual_editor"))
        relative_path = urllib.parse.unquote(route[len("editor"):].lstrip("/"))

        if not relative_path:
            relative_path = "index.html"

        candidate = os.path.normpath(os.path.join(editor_root, relative_path))

        try:
            if os.path.commonpath([editor_root, candidate]) != editor_root:
                return None
        except Exception:
            return None

        if os.path.isdir(candidate):
            candidate = os.path.join(candidate, "index.html")

        return candidate

    def read_payload(self):
        length = int(self.headers.get("Content-Length", "0") or 0)
        if length <= 0:
            return {}

        raw = self.rfile.read(length).decode("utf-8")
        return json.loads(raw)

    def do_OPTIONS(self):
        self.send_response(204)
        self.send_cors_headers()
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        route = self.get_route()

        if route == "state":
            if not self.is_authorized():
                self.send_json(403, { "ok": False, "error": "Invalid visual editor bridge token." })
                return

            p = self.server.visual_editor_project
            state_path = get_visual_editor_state_path(p)
            screen_size = detect_project_screen_size(p)

            if not os.path.exists(state_path):
                imported = build_visual_editor_import_state(p)

                self.send_json(200, {
                    "ok": True,
                    "exists": False,
                    "importedState": imported["state"] if imported else None,
                    "importSummary": imported["summary"] if imported else None,
                    "statePath": state_path,
                    "exportPath": get_visual_editor_export_path(p),
                    "multiExportDir": get_visual_editor_multi_export_dir(p),
                    "defaultExportLayout": "multi_file",
                    "screenSize": screen_size,
                })
                return

            with open(state_path, "r", encoding="utf-8") as f:
                state = json.load(f)

            self.send_json(200, {
                "ok": True,
                "exists": True,
                "state": state,
                "statePath": state_path,
                "exportPath": get_visual_editor_export_path(p),
                "multiExportDir": get_visual_editor_multi_export_dir(p),
                "defaultExportLayout": "single_file" if os.path.isfile(get_visual_editor_export_path(p)) else "multi_file",
                "screenSize": screen_size,
            })
            return

        if route == "symbols":
            if not self.is_authorized():
                self.send_json(403, { "ok": False, "error": "Invalid visual editor bridge token." })
                return

            self.send_json(200, {
                "ok": True,
                "symbols": scan_visual_editor_script_symbols(self.server.visual_editor_project),
            })
            return

        if route == "project_assets":
            if not self.is_authorized():
                self.send_json(403, { "ok": False, "error": "Invalid visual editor bridge token." })
                return

            self.send_json(200, {
                "ok": True,
                "assets": scan_visual_editor_project_assets(self.server.visual_editor_project),
            })
            return

        if route.startswith("project_file/"):
            if not self.is_authorized():
                self.send_json(403, { "ok": False, "error": "Invalid visual editor bridge token." })
                return

            rel_path = route[len("project_file/"):]
            media_path = resolve_visual_editor_project_media_path(self.server.visual_editor_project, rel_path)
            if media_path is None:
                self.send_json(404, { "ok": False, "error": "Project media file not found or disallowed." })
                return

            self.send_project_media_file(media_path)
            return

        if route == "backups":
            if not self.is_authorized():
                self.send_json(403, { "ok": False, "error": "Invalid visual editor bridge token." })
                return

            self.send_json(200, {
                "ok": True,
                "snapshots": list_visual_editor_state_snapshots(self.server.visual_editor_project),
            })
            return

        if route == "editor" or route.startswith("editor/"):
            file_path = self.get_editor_file_path(route)

            if (file_path is None) or (not os.path.isfile(file_path)):
                self.send_json(404, { "ok": False, "error": "Unknown visual editor asset." })
                return

            with open(file_path, "rb") as f:
                data = f.read()

            content_type = guess_visual_editor_mime_type(file_path)
            self.send_bytes(200, data, content_type)
            return

        self.send_json(404, { "ok": False, "error": "Unknown visual editor bridge route." })

    def do_POST(self):
        if not self.is_authorized():
            self.send_json(403, { "ok": False, "error": "Invalid visual editor bridge token." })
            return

        p = self.server.visual_editor_project
        route = self.get_route()

        try:
            payload = self.read_payload()
            ensure_visual_editor_parent_dirs(p)

            if route == "state":
                state = payload.get("state", payload)
                state_path = write_visual_editor_state_file(p, state)

                self.send_json(200, {
                    "ok": True,
                    "statePath": state_path,
                })
                return

            if route == "restore_backup":
                result = restore_visual_editor_state_snapshot(p, payload.get("id", "").strip())
                self.send_json(200, {
                    "ok": True,
                    **result,
                })
                return

            if route == "adopt_label":
                result = adopt_visual_editor_label(
                    p,
                    payload.get("path", ""),
                    payload.get("label", "").strip(),
                    payload.get("markerId", "").strip(),
                )

                self.send_json(200, {
                    "ok": True,
                    "path": result["path"],
                    "backupPath": result["backupPath"],
                    "markerId": result["markerId"],
                    "alreadyManaged": result["alreadyManaged"],
                })
                return

            if route == "takeover_legacy_files":
                state = payload.get("state", {})
                code = payload.get("code", "")
                export_layout = (payload.get("exportLayout") or "").strip()
                artifacts = payload.get("artifacts")

                if (not code) and (not (export_layout == "multi_file" and isinstance(artifacts, list) and artifacts)):
                    self.send_json(400, { "ok": False, "error": "Missing generated Ren'Py code for takeover export." })
                    return

                result = take_over_visual_editor_legacy_files(
                    p,
                    state,
                    code,
                    export_layout=export_layout,
                    artifacts=artifacts,
                )

                self.send_json(200, {
                    "ok": True,
                    "state": result["state"],
                    "statePath": result["statePath"],
                    "exportPath": result["exportPath"],
                    "alreadyTakenOver": result["alreadyTakenOver"],
                    "deletedPaths": result["deletedPaths"],
                    "backupRoot": result["backupRoot"],
                    "backupFiles": result["backupFiles"],
                })
                return

            if route == "cleanup_legacy_script_files":
                state = payload.get("state", {})
                result = sync_visual_editor_legacy_script_takeover(p, state)

                self.send_json(200, {
                    "ok": True,
                    "state": result["state"],
                    "statePath": result["statePath"],
                    "deletedPaths": result["deletedPaths"],
                    "alreadyClean": result["alreadyClean"],
                })
                return

            if route == "health":
                state = payload.get("state", {})
                health = build_visual_editor_health_snapshot(p, state)

                self.send_json(200, {
                    "ok": True,
                    "health": health,
                })
                return

            if route == "import_asset_file":
                result = import_visual_editor_asset_file(
                    p,
                    payload.get("path", "").strip(),
                    payload.get("fileName", "").strip(),
                    payload.get("contentBase64", ""),
                    payload.get("matchExisting", False),
                    payload.get("allowOverwrite", False),
                )

                self.send_json(200, {
                    "ok": True,
                    "path": result["path"],
                    "imported": result["imported"],
                    "matchedExisting": result["matchedExisting"],
                    "overwrote": result["overwrote"],
                })
                return

            if route == "launch_preview":
                state = payload.get("state")
                preview_code = payload.get("previewCode", "")
                warp_line = payload.get("warpLine", 1)

                if not preview_code:
                    self.send_json(400, { "ok": False, "error": "Missing preview Ren'Py script code." })
                    return

                if isinstance(state, dict) and state:
                    write_visual_editor_state_file(p, state)

                result = launch_visual_editor_preview(
                    p,
                    self.server.visual_editor_renpy_base,
                    preview_code,
                    warp_line=warp_line,
                    server=self.server,
                )
                self.send_json(200, {
                    "ok": True,
                    **result,
                })
                return

            if route == "lint":
                state = payload.get("state")
                export_layout = (payload.get("exportLayout") or "").strip()
                artifacts = payload.get("artifacts")
                code = payload.get("code", "")
                export_before = payload.get("exportBeforeLint", True)

                if isinstance(state, dict) and state:
                    write_visual_editor_state_file(p, state)

                if export_before:
                    if export_layout == "multi_file" and isinstance(artifacts, list) and artifacts:
                        write_visual_editor_multi_file_export(p, artifacts)
                    elif code:
                        write_visual_editor_export_file(p, code)

                result = run_visual_editor_lint(p, self.server.visual_editor_renpy_base)
                self.send_json(200, {
                    "ok": True,
                    **result,
                })
                return

            if route == "launch":
                state = payload.get("state")
                export_layout = (payload.get("exportLayout") or "").strip()
                artifacts = payload.get("artifacts")
                code = payload.get("code", "")

                if isinstance(state, dict) and state:
                    write_visual_editor_state_file(p, state)

                if export_layout == "multi_file" and isinstance(artifacts, list) and artifacts:
                    write_visual_editor_multi_file_export(p, artifacts)
                elif code:
                    write_visual_editor_export_file(p, code)

                result = launch_visual_editor_game(
                    p,
                    self.server.visual_editor_renpy_base,
                    server=self.server,
                )
                self.send_json(200, {
                    "ok": True,
                    **result,
                })
                return

            if route == "export_gui":
                state = payload.get("state")
                gui_code = payload.get("guiCode", "")
                if not gui_code:
                    self.send_json(400, { "ok": False, "error": "Missing generated GUI Ren'Py code." })
                    return

                if isinstance(state, dict) and state:
                    write_visual_editor_state_file(p, state)

                cleanup_visual_editor_preview_file(p)
                gui_dir = get_visual_editor_multi_export_dir(p)
                if not os.path.isdir(gui_dir):
                    os.makedirs(gui_dir)
                gui_path = os.path.join(gui_dir, "02_ve_gui.rpy")
                atomic_write_text(gui_path, gui_code.rstrip() + "\n")

                legacy_files = [
                    name for name in ("gui.rpy", "screens.rpy", "options.rpy")
                    if os.path.isfile(os.path.join(p.gamedir, name))
                ]
                self.send_json(200, {
                    "ok": True,
                    "guiExportPath": get_visual_editor_relative_path(p, gui_path),
                    "legacyGuiFiles": legacy_files,
                })
                return

            if route == "export":
                state = payload.get("state", {})
                export_layout = (payload.get("exportLayout") or "").strip()
                artifacts = payload.get("artifacts")
                code = payload.get("code", "")

                if export_layout == "multi_file" and isinstance(artifacts, list) and artifacts:
                    state_path = write_visual_editor_state_file(p, state)
                    multi_result = write_visual_editor_multi_file_export(p, artifacts)
                    self.send_json(200, {
                        "ok": True,
                        "layout": "multi_file",
                        "statePath": state_path,
                        "exportDir": multi_result["exportDir"],
                        "writtenPaths": multi_result["writtenPaths"],
                    })
                    return

                if not code:
                    self.send_json(400, { "ok": False, "error": "Missing generated Ren'Py code." })
                    return

                state_path = write_visual_editor_state_file(p, state)
                export_path = write_visual_editor_export_file(p, code)

                self.send_json(200, {
                    "ok": True,
                    "layout": "single_file",
                    "statePath": state_path,
                    "exportPath": export_path,
                })
                return

            self.send_json(404, { "ok": False, "error": "Unknown visual editor bridge route." })
        except ValueError as e:
            try:
                payload = json.loads(str(e))
            except Exception:
                payload = { "error": str(e) }

            payload["ok"] = False
            self.send_json(409, payload)
        except FileNotFoundError as e:
            self.send_json(404, { "ok": False, "error": str(e) })
        except Exception as e:
            self.send_json(500, { "ok": False, "error": str(e) })

class VisualEditorBridge(object):
    def __init__(self, p, renpy_base=None):
        self.project = p
        self.renpy_base = renpy_base or os.path.abspath(os.path.join(os.path.dirname(__file__), "..", ".."))
        self.token = uuid.uuid4().hex
        self.httpd = ThreadingHTTPServer(("127.0.0.1", 0), VisualEditorBridgeHandler)
        self.httpd.visual_editor_project = p
        self.httpd.visual_editor_token = self.token
        self.httpd.visual_editor_renpy_base = self.renpy_base
        self.httpd.daemon_threads = True
        self.host, self.port = self.httpd.server_address
        self.thread = threading.Thread(target=self.httpd.serve_forever)
        self.thread.daemon = True
        self.thread.start()

    @property
    def url(self):
        return "http://{}:{}/".format(self.host, self.port)

    def stop(self):
        try:
            self.httpd.shutdown()
            self.httpd.server_close()
        except Exception:
            pass

def ensure_visual_editor_bridge(p, renpy_base=None):
    global visual_editor_bridge

    if visual_editor_bridge is not None:
        if visual_editor_bridge.project.path == p.path:
            return visual_editor_bridge

        visual_editor_bridge.stop()

    visual_editor_bridge = VisualEditorBridge(p, renpy_base=renpy_base)
    return visual_editor_bridge

