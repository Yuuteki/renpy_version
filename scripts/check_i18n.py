#!/usr/bin/env python3
"""Validate UTF-8 encoding and 3-locale key parity for all Visual Editor i18n dictionaries.

Checks:
  1. Zero ``\\uXXXX`` unicode escapes in any i18n source file (pure readable UTF-8 only).
  2. 100% key parity across ``en``, ``zh-CN``, and ``zh-TW`` for every dictionary.
  3. Non-empty string values and consistent ``{placeholder}`` variables across locales.
"""

from __future__ import annotations

import json
import pathlib
import re
import subprocess
import sys

REPO_ROOT = pathlib.Path(__file__).resolve().parents[1]
LOCALES = ("en", "zh-CN", "zh-TW", "ja")
ALLOWED_EMPTY_KEYS = {
    "gui.extras-replay-tag-suffix",
    "gui.extras-use-unlock-image-suffix",
}
UNICODE_ESCAPE_RE = re.compile(r"\\u[0-9a-fA-F]{4}")
PLACEHOLDER_RE = re.compile(r"\{([a-zA-Z0-9_]+)\}")

I18N_FILES = [
    REPO_ROOT / "visual_editor" / "i18n.js",
    REPO_ROOT / "visual_editor" / "src" / "stage" / "stage_i18n.js",
    REPO_ROOT / "visual_editor" / "src" / "gui" / "gui_i18n.js",
    REPO_ROOT / "visual_editor" / "src" / "workbench" / "workbench_i18n.js",
    REPO_ROOT / "visual_editor" / "src" / "core" / "v09_features.js",
]

NODE_EXTRACTOR = r"""
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const { pathToFileURL } = require("url");

async function main() {
  const repoRoot = process.argv[1];
  const result = {};

  // 1. Load classic IIFE visual_editor/i18n.js and capture `dictionaries`
  const i18nPath = path.join(repoRoot, "visual_editor", "i18n.js");
  let i18nCode = fs.readFileSync(i18nPath, "utf8");
  const marker = "window.visualEditorI18n = {";
  if (!i18nCode.includes(marker)) {
    throw new Error("Could not locate window.visualEditorI18n marker in i18n.js");
  }
  i18nCode = i18nCode.replace(marker, "globalThis.__capturedDictionaries = dictionaries;\n  " + marker);
  const ctx = {
    URLSearchParams,
    Node: { DOCUMENT_NODE: 9 },
    window: {
      location: { search: "" },
      localStorage: { getItem: () => "en", setItem: () => {} },
      dispatchEvent: () => {},
    },
    document: {
      documentElement: { dataset: {} },
      querySelectorAll: () => [],
      createTreeWalker: () => ({ nextNode: () => null }),
    },
    navigator: { language: "en" },
    CustomEvent: class {},
    NodeFilter: { SHOW_TEXT: 4 },
  };
  vm.runInNewContext(i18nCode, ctx);
  result["visual_editor/i18n.js"] = ctx.__capturedDictionaries;

  // 2. Load ESM i18n modules
  const esmSpecs = [
    ["visual_editor/src/stage/stage_i18n.js", "STAGE_I18N_MESSAGES"],
    ["visual_editor/src/gui/gui_i18n.js", "GUI_WORKBENCH_I18N"],
    ["visual_editor/src/workbench/workbench_i18n.js", "WORKBENCH_I18N"],
    ["visual_editor/src/core/v09_features.js", "V09_I18N"],
  ];
  for (const [relPath, exportName] of esmSpecs) {
    const absPath = path.join(repoRoot, relPath);
    const mod = await import(pathToFileURL(absPath).href);
    if (!mod[exportName]) {
      throw new Error(`Missing export ${exportName} in ${relPath}`);
    }
    result[relPath] = mod[exportName];
  }

  process.stdout.write(JSON.stringify(result));
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
"""


def check_unicode_escapes() -> list[str]:
    errors: list[str] = []
    for path in I18N_FILES:
        rel = path.relative_to(REPO_ROOT).as_posix()
        text = path.read_text("utf-8")
        hits = UNICODE_ESCAPE_RE.findall(text)
        if hits:
            errors.append(f"{rel}: found {len(hits)} \\uXXXX unicode escape(s) (first: {hits[0]})")
    return errors


def load_dictionaries() -> dict[str, dict[str, dict[str, str]]]:
    proc = subprocess.run(
        ["node", "-e", NODE_EXTRACTOR, str(REPO_ROOT)],
        capture_output=True,
        text=True,
        encoding="utf-8",
        check=False,
    )
    if proc.returncode != 0:
        raise RuntimeError(f"Node extractor failed:\n{proc.stderr}\n{proc.stdout}")
    return json.loads(proc.stdout)


def check_parity(all_dicts: dict[str, dict[str, dict[str, str]]]) -> tuple[list[str], dict[str, int]]:
    errors: list[str] = []
    counts: dict[str, int] = {}

    for source_name, locale_map in all_dicts.items():
        for loc in LOCALES:
            if loc not in locale_map or not isinstance(locale_map[loc], dict):
                errors.append(f"{source_name}: missing locale table '{loc}'")
        if any(loc not in locale_map for loc in LOCALES):
            continue

        en_keys = set(locale_map["en"].keys())
        counts[source_name] = len(en_keys)

        for loc in LOCALES:
            loc_keys = set(locale_map[loc].keys())
            missing = sorted(en_keys - loc_keys)
            extra = sorted(loc_keys - en_keys)
            if missing:
                errors.append(
                    f"{source_name} [{loc}]: missing {len(missing)} key(s): {missing[:10]}"
                )
            if extra:
                errors.append(
                    f"{source_name} [{loc}]: extra {len(extra)} key(s) not in en: {extra[:10]}"
                )

            for key, val in locale_map[loc].items():
                if not isinstance(val, str) or (not val.strip() and not (loc != "en" and key in ALLOWED_EMPTY_KEYS)):
                    errors.append(f"{source_name} [{loc}]: empty/non-string value for '{key}'")

        # Placeholder consistency check
        for key in sorted(en_keys):
            en_placeholders = set(PLACEHOLDER_RE.findall(locale_map["en"].get(key, "")))
            for loc in ("zh-CN", "zh-TW", "ja"):
                if key not in locale_map[loc]:
                    continue
                loc_placeholders = set(PLACEHOLDER_RE.findall(locale_map[loc][key]))
                if loc_placeholders != en_placeholders:
                    errors.append(
                        f"{source_name} [{loc}] '{key}': placeholder mismatch "
                        f"(en={sorted(en_placeholders)}, {loc}={sorted(loc_placeholders)})"
                    )

    return errors, counts


def main() -> int:
    errors = check_unicode_escapes()
    all_dicts = load_dictionaries()
    parity_errors, counts = check_parity(all_dicts)
    errors.extend(parity_errors)

    total_keys = sum(counts.values())
    if errors:
        print(f"[check_i18n] FAILED with {len(errors)} issue(s):", file=sys.stderr)
        for err in errors:
            print(f"  - {err}", file=sys.stderr)
        return 1

    print(f"[check_i18n] PASS — pure UTF-8 & 100% 4-locale parity across {len(counts)} files ({total_keys} keys):")
    for src, cnt in counts.items():
        print(f"  - {src}: {cnt} keys x {len(LOCALES)} locales")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
