<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg" />
  <img alt="Ren'Py Visual Editor" src="docs/assets/banner-dark.svg" width="100%" />
</picture>

<br />

<p>
  <strong>English</strong> &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a> &nbsp;·&nbsp;
  <a href="README.zh-TW.md">繁體中文</a> &nbsp;·&nbsp;
  <a href="README.ja.md">日本語</a>
</p>

<p>
  <strong>A modern visual authoring studio integrated directly into the Ren'Py Launcher.</strong><br />
  Design branching stories on a node graph, direct characters &amp; ATL motion on a live 16:9 stage,<br />
  customize official and custom screens in a unified GUI Studio, and export clean, human-readable <code>.rpy</code> scripts.
</p>

<p>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-v1.0.0-f26d5b?style=flat-square&labelColor=161b26" alt="Version v1.0.0" /></a>
  <a href="https://yuuteki.github.io/renpy_version/"><img src="https://img.shields.io/badge/manual-GitHub_Pages-e55442?style=flat-square&labelColor=161b26" alt="Official Online Manual" /></a>
  <img src="https://img.shields.io/badge/Ren'Py_Base-8.5.2-60a5fa?style=flat-square&labelColor=161b26" alt="Ren'Py 8.5.2" />
  <img src="https://img.shields.io/badge/i18n-EN_%7C_%E7%AE%80%E4%B8%AD_%7C_%E7%B9%81%E4%B8%AD_%7C_%E6%97%A5%E6%9C%AC%E8%AA%9E-94a3b8?style=flat-square&labelColor=161b26" alt="Languages EN zh-CN zh-TW ja" />
  <img src="https://img.shields.io/badge/verified-Unit_%2B_E2E_%2B_Real_Ren'Py_Parity-34d399?style=flat-square&labelColor=161b26" alt="Verified with Unit, E2E and real Ren'Py parity" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT_(Fork)-cbd5e1?style=flat-square&labelColor=161b26" alt="MIT License" /></a>
</p>

<p>
  <a href="https://yuuteki.github.io/renpy_version/"><strong>Online Manual</strong></a> &nbsp;·&nbsp;
  <a href="#showcase">Showcase</a> &nbsp;·&nbsp;
  <a href="#key-capabilities">Capabilities</a> &nbsp;·&nbsp;
  <a href="#installation--downloads">Downloads</a> &nbsp;·&nbsp;
  <a href="#quick-start-for-developers">Quick Start</a> &nbsp;·&nbsp;
  <a href="#architecture">Architecture</a> &nbsp;·&nbsp;
  <a href="#roadmap">Roadmap</a>
</p>

</div>

---

<div align="center">
  <img src="docs/assets/hero-workbench.png" alt="Ren'Py Visual Editor — Node Graph Workbench and Live 16:9 PiP Stage" width="100%" />
  <p><sub><b>Main Workbench</b> — Curved node-graph scripting with floating 16:9 live stage preview, real-time dual simultaneous dialogue, and context-aware inspector.</sub></p>
</div>

## Why This Fork?

Ren'Py is one of the strongest visual novel engines ever built, yet staging sprites, authoring ATL keyframes, wiring GUI screens, and keeping scripts error-free still require constant context-switching between raw code and engine reloads.

**Ren'Py Visual Editor** bridges that gap without locking you into a proprietary runtime:

- **Visual-First, Code-Native** — Every node, transform, speech bubble, and GUI screen compiles down to clean, standard Ren'Py 8.5.2 `.rpy` scripts under `game/ve_generated/`. Your game still runs on vanilla Ren'Py.
- **Engine-True Previews** — The 16:9 stage mirrors real Ren'Py rules (exact `gui.init` pixel ratios, `window auto`, NVL history stack, draggable speech bubbles, `multiple=2` dual dialogue, and ATL easing).
- **Tight Real-Engine Loop** — Run real `renpy.exe lint` with click-to-jump node diagnostics, launch full playtests, or `--warp` directly into the exact node you are editing.

---

## Showcase

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/stage-director.png" alt="16:9 Fullscreen Stage Director & Unified NLE Animation Studio" width="100%" />
      <p align="center"><sub><b>16:9 Stage Director &amp; Unified NLE Animation Studio</b></sub></p>
      <ul>
        <li>Opens in clean full-height <b>Static</b> mode for drag/scale/rotate posing on a zoomable Pasteboard 16:9 stage (<code>35%–250%</code>, offscreen mask, live Drag HUD, 60-step Undo/Redo).</li>
        <li>Switch to <b>Animate</b> mode for a unified fixed-scale multi-actor NLE timeline with silent auto-keyframing, resizable clip bars, per-property channels, <code>parallel:</code> loops, Bézier curved paths, Onion Skin, and a 12-curve SVG Warper picker.</li>
        <li>CapCut-style <b>Visual</b> &amp; <b>Animation</b> inspector featuring scrubbable numbers, 360° dial, 6-way align &amp; flip, native Ren'Py <code>blend</code> (<code>normal/add/multiply/min/max</code>), <code>blur</code>, <code>crop</code> cut-ins, <code>matrixcolor</code>, and 1-click Entrance/Reaction/Loop presets.</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/gui-studio.png" alt="Unified Single-Canvas 3-Column GUI Studio" width="100%" />
      <p align="center"><sub><b>Unified Single-Canvas 3-Column GUI Studio</b></sub></p>
      <ul>
        <li>Edit all <b>10 official Ren'Py screens</b> (Dialogue, Main Menu, Choices, Quick Menu, Save/Load, Preferences, History, Confirm, Skip/Notify, NVL) in one workspace.</li>
        <li>Start custom HUDs, character sheets, or galleries from <b>6 built-in templates</b> with full Undo/Redo, snap guides, and 4 delete paths.</li>
        <li>Includes <b>31 artwork slots</b> (including <code>presplash.png</code>), 1-click PNG theme recoloring, and 4/8-arg <code>Borders(...)</code> 9-slice visual editor.</li>
      </ul>
    </td>
  </tr>
</table>

---

## Key Capabilities

| Area | Highlights |
| :--- | :--- |
| **Node Graph & Narrative** | Multi-label graphs (`start`, `splashscreen`, sub-labels), branching `menu` & `if/elif/else`, `call/jump/return`, multi-select & alignment toolbar, cross-label `Ctrl+C / Ctrl+V`, group comment boxes, 60-step Undo/Redo, Command Palette (`Ctrl+K`), and millisecond batch text/Markdown script import. |
| **Ren'Py Narrative Depth** | Full **NVL** stack with `nvl clear` before/after · **Speech Bubbles** (`kind=bubble`, `retain=True`, live draggable `bubble.tag_properties`) · **Dual Simultaneous Dialogue** (`multiple=2`) · 1-click **`label splashscreen`** starter · Cross-playthrough **`persistent.*`** variables · 5 zero-config **`AudioFilter`** presets (`Reverb`, `Phone`, `Muffled`, `Underwater`, `Highpass`) · `_("...")` translation-ready exports. |
| **16:9 Stage & Pro ATL Studio** | Floating PiP preview + Fullscreen Stage Director (default **Static** mode + 1-click **Animate** unified NLE timeline with silent auto-keyframing) · Zoomable Pasteboard canvas & 60-step Undo/Redo · Per-property channels, `parallel:` loops, Bézier `knot` curves, Onion Skin, 12-curve SVG Warper picker · Native `blend`, `blur`, `crop` cut-ins, `matrixcolor` · Entrance/Reaction/Loop presets · Reusable `transform` library · LayeredImage & Live2D · `camera` + `pause` + `window hide/show/auto`. |
| **Transitions & Frame/Blink VFX** | **Custom Transition & Screen VFX Studio** (18 presets + visual builder for `Dissolve`, colored `Fade`, `ImageDissolve` masks, `CropMove`, `Pixellate`, `AlphaDissolve`, `MultipleTransition` with live preview) · **Visual Frame-Sequence & Blink Studio** inside Image Definitions (batch image picker, per-frame holds, 1-click random `choice: pause` + `repeat` blink generator). |
| **Unified GUI Studio** | Opens directly to **GUI Studio** by default · Strict `init offset = -2 / -1 / 0` export (`02_ve_gui.rpy`) · 10 official screens + 15 WYSIWYG screen widgets + 6 templates · Visual `navigation` & `quick_menu` builders · Outlines editor · Real Ren'Py live screen preview & export. |
| **Real Engine Loop & Safety** | Built-in local bridge with real **`renpy.exe lint`** mapped directly to node IDs (`# @ve:node=...`), 1-click **Play** and **Play from Node (`--warp`)**, legacy `options/gui/screens` importer with automatic backup, atomic writes + timestamped snapshots, **Porcelain Light (default) / Obsidian Dark theme with circular radial transition**, and 100% 4-locale UTF-8 UI (`en` / `zh-CN` / `zh-TW` / `ja`). |

---

## Installation & Downloads

Prebuilt `v1.0.0` Windows packages with `SHA256SUMS.txt` verification are distributed via [GitHub Releases](https://github.com/Yuuteki/renpy_version/releases). For step-by-step guides, see the **[Official Online Manual](https://yuuteki.github.io/renpy_version/)**.

| Distribution | Recommended For | How It Works |
| :--- | :--- | :--- |
| **Standalone Full Build** (`v1.0.0-full.zip` / `v1.0.0-setup.exe`) | **Most users** — quickest, safest way to evaluate or create projects | Self-contained Ren'Py 8.5.2 + Visual Editor bundle with built-in `visual_editor_showcase` project. Installs into its own isolated directory without touching existing Ren'Py installs. |
| **Overlay Patch** (`patch-1.0.0-payload.zip` / `patch-1.0.0-setup.exe`) | Existing Ren'Py 8.5.x users who want to add Visual Editor to their current SDK | Validates your Ren'Py folder, backs up modified files under `_visual_editor_backup/<version>-<timestamp>/`, and generates a **1-click `restore_backup.bat`** rollback script. |

> **Platform Status:** Windows is the primary supported platform with full installer automation. The Python launcher bridge (`launcher/game/visual_editor_bridge.py`) also supports macOS (`.app` / `renpy.sh`) and Linux (`renpy.sh`) execution paths.

---

## Quick Start for Developers

### 1. Try the Built-in Showcase Project

This repository ships with a complete, lint-clean playable project at [`examples/visual_editor_showcase`](examples/visual_editor_showcase/README.md) demonstrating `splashscreen`, `presplash.png`, 16:9 ATL keyframes, Speech Bubbles, Dual `(multiple=2)` dialogue, NVL, `persistent.*`, `AudioFilter`, and a custom `status_hud` screen.

Open the Ren'Py Launcher (`renpy_test_runtime/renpy.exe` on Windows), point Projects Directory to `examples/`, select **`visual_editor_showcase`**, and click **Visual Editor** or **Launch Project**.

### 2. Sync Source to Local Runtime

Root [`visual_editor/`](visual_editor) and [`launcher/game/`](launcher/game) are the source of truth; `renpy_test_runtime/` is the runnable Windows copy.

```powershell
# Sync editor & launcher changes into renpy_test_runtime
python scripts/sync_visual_editor_runtime.py

# Verify source and runtime are identical (CI check)
python scripts/sync_visual_editor_runtime.py --check
```

### 3. Run the Full Verification Suite

```powershell
# 1. Pure UTF-8 & 4-locale i18n parity check (1,930 keys x 4 locales)
python scripts/check_i18n.py

# 2. ESM unit tests (Stage, GUI Studio, Workbench, narrative helpers)
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 3. Python bridge, legacy import regression & real Ren'Py lint golden tests
python -m unittest discover -s tests/visual_editor -v

# 4. Headless Chrome real-browser E2E & real Ren'Py 8.5.2 pixel-parity suites
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_pro_animation.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs
```

### 4. Build Windows Packages

```powershell
# Build overlay patch ZIP + Inno Setup installer + SHA256SUMS.txt
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer

# Build standalone full ZIP + Inno Setup installer + SHA256SUMS.txt
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer
```

---

## Architecture

```mermaid
flowchart LR
  L["Ren'Py Launcher\n(front_page.rpy / project.rpy)"] -->|Starts & Authenticates| B["Local HTTP Bridge\n(visual_editor_bridge.py)"]
  B -->|Serves ES Modules & Media| UI["Visual Editor & GUI Studio\n(visual_editor/)"]
  UI -->|Atomic Save + Snapshots| S[("visual_editor/project.json\nSchema v2")]
  UI -->|Multi-File Export| G["game/ve_generated/\n00_settings · 01_defs · 02_gui · 10_story"]
  B -->|POST /lint · /launch · /preview| E["Real Ren'Py 8.5.2 Engine\n(lint · play · --warp)"]
  E -->|Node-Mapped Diagnostics| UI
```

<details>
<summary><b>Repository Map &amp; Key Documentation</b></summary>

<br />

| Path | Description |
| :--- | :--- |
| [`visual_editor/`](visual_editor) | Frontend source for the Node Graph Workbench, 16:9 Stage Director (`src/stage/`), Unified GUI Studio (`src/gui/`), Workbench Tools (`src/workbench/`), and narrative helpers (`src/core/`). |
| [`docs/`](docs/index.html) | Zero-build 4-locale GitHub Pages interactive user manual (`https://yuuteki.github.io/renpy_version/`). |
| [`launcher/game/visual_editor_bridge.py`](launcher/game/visual_editor_bridge.py) | Local authenticated HTTP bridge, media streaming, atomic snapshots, legacy `.rpy` importer, and real Ren'Py `lint` / `--warp` runner. |
| [`launcher/game/front_page.rpy`](launcher/game/front_page.rpy) & [`project.rpy`](launcher/game/project.rpy) | Ren'Py Launcher entry points and project session hooks. |
| [`examples/visual_editor_showcase/`](examples/visual_editor_showcase/README.md) | Ready-to-play showcase project covering all Visual Editor v1.0 capabilities. |
| [`scripts/`](scripts) | Runtime sync (`sync_visual_editor_runtime.py`), i18n validator (`check_i18n.py`), and Windows full/patch builders. |
| [`packaging/windows/`](packaging/windows) | Inno Setup installer scripts (including 1-click backup rollback) and packaging guides ([Full](packaging/windows/FULL_INSTALLER.md) · [Patch](packaging/windows/PATCH_INSTALLER.md)). |
| [`tests/visual_editor/`](tests/visual_editor) | Unit, bridge, import regression, real `renpy.exe lint` golden tests, and headless Chrome E2E suites. |
| [`visual_editor/README.md`](visual_editor/README.md) & [`CHANGELOG.md`](CHANGELOG.md) | Detailed editor guide and chronological release history. |

</details>

---

## Roadmap

- [x] **v0.7** — Floating 16:9 PiP Stage, Fullscreen Stage Director, ATL Keyframes & `matrixcolor`, Reusable Transforms, Camera & Pause, Multi-File Export, Atomic Snapshots
- [x] **v0.8 / v0.8.2** — Unified Single-Canvas 3-Column GUI Studio (10 Official Screens, 6 Custom Templates, PNG Recolor, 4/8-Arg 9-Slice), Real Ren'Py `lint` Jump-to-Node & 1-Click Play, Multi-Select / Groups / Batch Script Import
- [x] **v0.9 RC** — Speech Bubbles (Stage-Draggable), NVL + `nvl clear`, Dual `(multiple=2)` Dialogue, Splashscreen & Presplash, `persistent.*`, 5 AudioFilter Presets, Pure UTF-8 4-Locale i18n Parity (`en` / `zh-CN` / `zh-TW` / `ja`), Built-in Showcase Project & 1-Click Patch Rollback
- [x] **v1.0.0 GA** — Unified NLE + CapCut-style Stage Director (default Static / 1-click Animate with silent auto-keyframing, zoomable Pasteboard, per-property channels, `parallel:` loops, Bézier curves, `blend`/`blur`/`crop`, 12-curve SVG Warper picker), Custom Transition & Screen VFX Studio, Visual Frame-Sequence & Blink Studio, real Ren'Py 8.5.2 compile & sub-pixel parity verification, 4-locale GitHub Pages interactive manual (`EN / 简中 / 繁中 / 日本語`), unified right-click delete, Porcelain Light / Obsidian Dark animated theme, and stable `v1.0.0` Full & Patch releases with `SHA256SUMS.txt`

---

## Contributing & License

Contributions — bug fixes, import/export improvements, GUI Studio UX polish, macOS/Linux verification, and translations — are warmly welcome. Please see [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

- Fork-specific code authored by `Yuteki` is released under the **[MIT License](LICENSE)**.
- Upstream Ren'Py engine code, runtime files, and bundled third-party components retain their original licenses. See [NOTICE.md](NOTICE.md) for complete attribution when redistributing source, full bundles, or patches.
