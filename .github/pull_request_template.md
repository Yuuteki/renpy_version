## Summary

What does this PR change?

## Why

Why is this change needed?

## Verification Checklist

Check the suites you ran (see `CONTRIBUTING.md` for commands):

- [ ] `python scripts/sync_visual_editor_runtime.py --check`
- [ ] `python scripts/check_i18n.py` (required for any UI / locale change)
- [ ] Node ESM unit tests (`test_stage_modules.mjs`, `test_v08_modules.mjs`, `test_v09_modules.mjs`)
- [ ] Python bridge / import / real `renpy.exe lint` tests (`test_bridge.py`, `test_import_regression.py`, `test_renpy_lint_golden.py`)
- [ ] Headless Chrome E2E & real Ren'Py 8.5.2 render parity (`test_e2e_*.mjs`, `test_real_renpy_position_and_compile_parity.mjs`)
- [ ] Docs manual E2E (`test_e2e_docs_manual.mjs`, if touching `docs/`)
- [ ] Manual smoke check in Ren'Py Launcher / `renpy.exe`

## Scope Notes

Please note if this PR touches any of these areas:

- [ ] Node graph / `.rpy` export (`visual_editor/app.js`, `src/core/`, `src/workbench/`)
- [ ] 16:9 Stage Director / ATL / Transitions / Frame-Blink (`src/stage/`)
- [ ] Unified GUI Studio (`src/gui/`, `gui_editor.js`)
- [ ] Launcher bridge / runtime sync (`launcher/game/`, `renpy_test_runtime/`)
- [ ] 4-locale i18n (`EN / zh-CN / zh-TW / ja`) or online manual (`docs/`)
- [ ] Packaging / Windows installers (`scripts/build_*.py`, `packaging/windows/`)

## Screenshots Or Generated `.rpy` Output

If the change affects UI, stage rendering, or exported `.rpy` scripts, include screenshots or a short code diff when helpful.

## Extra Context

Anything reviewers should know before reading this PR.
