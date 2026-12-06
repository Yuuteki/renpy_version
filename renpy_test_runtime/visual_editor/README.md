# Visual Editor Frontend (`visual_editor/`)

This directory is the source of truth for the browser-based **Ren'Py Visual Editor** and **Unified GUI Studio** launched directly from the Ren'Py Launcher via `launcher/game/visual_editor_bridge.py`.

> **Runtime Sync Rule:** Always edit files here (and in `launcher/game/`), then run `python scripts/sync_visual_editor_runtime.py` to update `renpy_test_runtime/`.

## Module Architecture

- `index.html`, `app.js`, `studio_ux.js`, `styles.css`: Main node-graph storyboard workbench (multi-label graphs, branching `menu` / `if`, variables & `persistent.*`, NVL / Speech Bubbles / Dual `(multiple=2)` dialogue, `AudioFilter`, batch script import, command palette, right-click delete, multi-file `game/ve_generated/` export).
- `gui_editor.html`, `gui_editor.js`, `gui_editor_ux.js`, `gui_editor.css`: GUI Editor shell (opens directly to **GUI Studio** by default, with collapsible Advanced & Code drawers for Styles, Screens, Extras, Config, Python UI, Cursors, Shaders, and Diagnostics).
- `theme.js`: Porcelain Light (default) / Obsidian Dark theme manager with View Transitions radial ripple.
- `i18n.js`: Core pure UTF-8 4-locale dictionary (`en`, `zh-CN`, `zh-TW`, `ja`), validated alongside sub-module dictionaries via `python scripts/check_i18n.py` (1,930 keys × 4 locales).
- `fonts/`: Self-hosted `IBM Plex Sans` and `JetBrains Mono` variable fonts (zero external CDN dependencies).
- `src/stage/`:
  - `bootstrap.js`, `pip_stage.js`, `context_replay.js`, `asset_loader.js`: Floating 16:9 PiP live stage & upstream context replay engine.
  - `director_modal.js`, `stage_renderer.js`, `stage_math.js`, `atl_engine.js`, `panels.js`, `preview_launcher.js`, `stage_i18n.js`: Fullscreen **16:9 Stage Director & Unified NLE Studio** (default Static mode + 1-click Animate mode with silent auto-keyframing, zoomable Pasteboard canvas, 60-step Undo/Redo, CapCut-style `Visual` & `Animation` inspector, native `blend` / `blur` / `crop` / `matrixcolor`, per-property channels, `parallel:` loops, Bézier `knot` paths, Onion Skin, 12-curve SVG Warper picker, and reusable `transform` library).
  - `frame_anim_editor.js`: **Visual Frame-Sequence & Blink Studio** inside Image Definitions (batch image picker, per-frame holds, 1-click random `choice: pause` + `repeat` blink generator).
- `src/gui/`:
  - `gui_bootstrap.js`, `gui_studio.js`, `screen_preview.js`, `official_props_panel.js`, `theme_and_artwork_panels.js`, `screen_templates.js`, `gui_png_generator.js`, `nine_slice.js`, `gui_state_helpers.js`, `gui_preview_launcher.js`, `gui_i18n.js`: Unified single-canvas 3-column GUI Studio (10 official screens, 6 custom templates, 31 artwork slots, 1-click 25-PNG theme recolor, 4/8-arg `Borders(...)` 9-slice editor, strict `init offset = -2 / -1 / 0` `02_ve_gui.rpy` export).
- `src/workbench/`: Graph multi-select/alignment, group comment boxes, batch script importer, lint diagnostics jump drawer, and asset drag-and-drop.
- `src/core/`:
  - `transition_builder.js`: **Custom Transition & Screen VFX Studio** (18 presets + visual builder for `Dissolve`, `Fade`, `ImageDissolve`, `CropMove`, `Pixellate`, `AlphaDissolve`, `MultipleTransition` with live preview).
  - `v09_features.js`: Narrative feature helpers (Speech Bubbles, NVL, Dual dialogue, Splashscreen, `AudioFilter`, `persistent.*`) and 4-locale i18n.
- `styles/`: Modular stylesheets (`stage.css`, `gui_workbench.css`, `workbench.css`).

## Persistence & Export Model

- **Canonical state:** `<project>/visual_editor/project.json` (Schema v2), saved atomically with timestamped snapshots when connected to the local launcher bridge; `localStorage` serves only as an offline fallback draft.
- **Generated output:** Multi-file layout under `<project>/game/ve_generated/` (`00_ve_settings.rpy`, `01_ve_definitions.rpy`, `02_ve_gui.rpy`, `10_ve_story_*.rpy`) or legacy single-file `game/generated_visual_editor.rpy`. All exported scripts are 100% standard Ren'Py 8.5.2 `.rpy` with zero proprietary runtime dependency.
- **History & Docs:** See [`../CHANGELOG.md`](../CHANGELOG.md) and the 4-locale interactive manual in [`../docs/`](../docs/index.html).
