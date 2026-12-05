/* Ren'Py Visual Editor v1.0 Manual Content (English) */
window.MANUAL_LOCALES.en = {
  htmlLang: "en",
  pageTitle: "Ren'Py Visual Editor v1.0 Official Manual",
  ui: {
    skipToContent: "Skip to manual content",
    searchPlaceholderShort: "Search manual...",
    searchPlaceholder: "Search chapters, features, shortcuts, commands...",
    manualTitle: "Manual",
    onThisPage: "On this page",
    backToTop: "Back to top",
    copy: "Copy",
    copied: "Copied",
    switchToLight: "Switch to light mode",
    switchToDark: "Switch to dark mode",
    searchEmpty: "No matching sections found. Try another keyword.",
    searchHintNav: "Use Up / Down and Enter to jump",
    searchHintOpen: "Press / or Ctrl+K anywhere",
    footerNote: "Ren'Py Visual Editor v1.0.0 (Base Ren'Py 8.5.2). Visual authoring that compiles to standard .rpy scripts.",
    releasesLink: "GitHub Releases",
  },
  navGroups: [
    { label: "Getting Started", ids: ["overview", "quickstart"] },
    { label: "Authoring Studios", ids: ["workbench", "stage", "gui"] },
    { label: "Engine & Reference", ids: ["advanced", "reference"] },
  ],
  resources: [
    { label: "Download v1.0.0 Releases", href: "https://github.com/Yuuteki/renpy_version/releases" },
    { label: "Showcase Project", href: "https://github.com/Yuuteki/renpy_version/tree/main/examples/visual_editor_showcase" },
    { label: "Report an Issue", href: "https://github.com/Yuuteki/renpy_version/issues" },
  ],
  sections: [
    {
      id: "overview",
      navTitle: "Overview & Downloads",
      title: "Ren'Py Visual Editor v1.0 Manual",
      lead: "Build branching stories on a curved node graph, stage sprites and ATL motion on a 1:1 16:9 canvas, customize official and custom screens in a unified GUI Studio, and export clean standard Ren'Py 8.5.2 `.rpy` scripts with zero runtime lock-in.",
      primaryCta: {
        label: "Download v1.0.0 on GitHub Releases",
        href: "https://github.com/Yuuteki/renpy_version/releases",
      },
      metaLine: "Ren'Py 8.5.2 base · Windows Full & Patch · EN / 简中 / 繁中 / 日本語",
      blocks: [
        {
          type: "figure",
          src: "./assets/hero-workbench.png",
          alt: "Ren'Py Visual Editor main node graph workbench with floating 16:9 live stage preview",
          caption: "Main Workbench: multi-label node graph, live floating 16:9 PiP stage preview, dual dialogue rendering, and context-aware inspector. Click any screenshot to zoom.",
        },
        {
          type: "h3",
          id: "overview-packages",
          text: "Choose your installation package",
        },
        {
          type: "p",
          text: "Every release ships in two Windows distributions with `SHA256SUMS.txt` verification. Pick the Standalone Full Build unless you specifically want to patch an existing Ren'Py 8.5.x SDK directory.",
        },
        {
          type: "tabs",
          id: "install-tabs",
          tabs: [
            {
              label: "Standalone Full Build (Recommended)",
              blocks: [
                {
                  type: "p",
                  text: "Includes a complete Ren'Py 8.5.2 runtime, the Visual Editor, and the playable `visual_editor_showcase` sample project. Installs into its own isolated folder and never modifies existing Ren'Py installations.",
                },
                {
                  type: "ul",
                  items: [
                    "**Installer EXE (`renpy-visual-editor-v1.0.0-setup.exe`)**: Guided Windows setup supporting both per-machine and per-user directories, optional desktop shortcut, and direct launch.",
                    "**Portable ZIP (`renpy-visual-editor-v1.0.0-full.zip`)**: Extract anywhere and run `renpy.exe` immediately without installation.",
                  ],
                },
              ],
            },
            {
              label: "Overlay Patch (Existing Ren'Py 8.5.x)",
              blocks: [
                {
                  type: "p",
                  text: "Adds Visual Editor to your existing Ren'Py 8.5.x SDK by copying only `visual_editor/**`, `launcher/game/project.rpy`, `launcher/game/visual_editor_bridge.py`, and `launcher/game/front_page.rpy`.",
                },
                {
                  type: "ul",
                  items: [
                    "**Patch Installer EXE (`renpy-visual-editor-patch-1.0.0-setup.exe`)**: Validates your selected Ren'Py folder, backs up original files to `_visual_editor_backup/<version>-<timestamp>/`, and generates a one-click `restore_backup.bat` rollback script.",
                    "**Manual Payload ZIP (`renpy-visual-editor-patch-1.0.0-payload.zip`)**: For advanced users or macOS/Linux SDK overlays.",
                  ],
                },
                {
                  type: "callout",
                  variant: "tip",
                  title: "One-click rollback included",
                  text: "If you ever want to return to stock Ren'Py, double-click `_visual_editor_patch/restore_latest_backup.bat` inside your Ren'Py folder. It restores original launcher scripts and removes stale `.rpyc` bytecode automatically.",
                },
              ],
            },
          ],
        },
        {
          type: "h3",
          id: "overview-platforms",
          text: "Platform support",
        },
        {
          type: "p",
          text: "Windows is the primary tested platform with full Inno Setup installers. The local launcher bridge (`launcher/game/visual_editor_bridge.py`) also detects macOS `.app` bundles and Linux `renpy.sh` launchers when overlaid manually.",
        },
      ],
    },
    {
      id: "quickstart",
      navTitle: "5-Minute Quick Start",
      title: "5-Minute Quick Start",
      lead: "Go from launching Ren'Py to editing nodes, staging a character, exporting standard `.rpy` scripts, and running a live playtest.",
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: "Open Ren'Py Launcher and choose a project",
              text: "Launch `renpy.exe`. To explore every v1.0 feature right away, select the built-in **`visual_editor_showcase`** project (or create a brand-new Ren'Py project).",
            },
            {
              title: "Launch Visual Editor from the Launcher",
              text: "Click **Visual Editor** in the right-hand actions panel. The Launcher starts an authenticated localhost bridge (`127.0.0.1`) and opens the studio in your browser automatically.",
            },
            {
              title: "Import existing scripts if opening an older project",
              text: "When opening a handwritten Ren'Py project for the first time, the bridge safely reads existing `options.rpy`, `gui.rpy`, `screens.rpy`, and labels into `visual_editor/project.json` (Schema v2) while keeping timestamped backups.",
            },
            {
              title: "Edit story nodes, stage positions, or GUI themes",
              text: "Add dialogue, choices, or sprite nodes on the canvas. Select any node to preview the live 16:9 stage in the floating PiP window, or click **Expand Stage** to drag sprites and author ATL keyframes.",
            },
            {
              title: "Lint, export, and playtest directly in Ren'Py",
              text: "Click **Export** to write clean multi-file scripts under `game/ve_generated/`, run **Check Script (Lint)** to verify zero errors with click-to-jump diagnostics, and click **Play** or **Play from Node** (`--warp`) to test live.",
            },
          ],
        },
        {
          type: "callout",
          variant: "info",
          title: "Theme and language controls",
          text: "Use the top-right controls in the editor to switch between **Porcelain Light** (default) and **Obsidian Dark** with a smooth radial reveal, or switch UI language live across **English**, **简体中文**, **繁體中文**, and **日本語**.",
        },
      ],
    },
    {
      id: "workbench",
      navTitle: "Node Graph & Narrative",
      title: "Node Graph & Narrative Workflow",
      lead: "Structure branching visual novels cleanly across multiple labels, resources, variables, and batch-imported scripts.",
      blocks: [
        {
          type: "h3",
          id: "workbench-nodes",
          text: "Core node families and multi-label tabs",
        },
        {
          type: "p",
          text: "Manage `start`, `splashscreen`, and arbitrary sub-labels from the top label bar. Connect ports visually to build dialogue sequences, `menu` choices, `if / elif / else` conditions, `call / jump / return` flow control, image/scene changes, transitions (`with`), camera moves, `pause` / `window` control, audio channels, Live2D motions, custom screens, Python blocks, and achievements.",
        },
        {
          type: "h3",
          id: "workbench-resources",
          text: "Resource sidebar and right-click management",
        },
        {
          type: "ul",
          items: [
            "**Characters & Definitions**: Configure standard `adv`, `nvl`, and `bubble` speakers, LayeredImages, Live2D models, reusable `transform` presets, and static image definitions.",
            "**Variables & Persistent State**: Declare regular `default` variables or toggle **Persistent (`persistent.*`)** to persist flags and endings across fresh playthroughs.",
            "**Asset Browser**: Browse real project `game/images/` and `game/audio/` thumbnails, preview audio inline, and drag files directly onto the canvas to spawn nodes.",
            "**Unified Right-Click Delete**: Right-click any Character, Image, Definition, Live2D item, Variable, or Achievement in the sidebar to delete it cleanly via the context menu.",
          ],
        },
        {
          type: "h3",
          id: "workbench-productivity",
          text: "Productivity tools for large scripts",
        },
        {
          type: "ul",
          items: [
            "**Batch Text & Markdown Import**: Paste raw screenplay text (`Speaker: Line`) or Markdown notes to generate linked dialogue and scene nodes in milliseconds.",
            "**Multi-Select & Group Comment Boxes**: Drag a marquee box to select multiple nodes, align horizontally or vertically, copy/paste across different labels (`Ctrl+C` / `Ctrl+V`), or wrap related branches in labeled comment boxes.",
            "**60-Step Undo/Redo & Command Palette**: Press [[Ctrl+Z]] / [[Ctrl+Y]] for full state history, or press [[Ctrl+K]] to jump to nodes, labels, and actions from the keyboard.",
          ],
        },
      ],
    },
    {
      id: "stage",
      navTitle: "16:9 Stage & ATL Motion",
      title: "16:9 Stage Director & ATL Motion",
      lead: "Direct backgrounds, layered sprites, camera moves, speech bubbles, and multi-keyframe ATL animations with verified 1:1 Ren'Py 8.5.2 coordinate parity.",
      blocks: [
        {
          type: "figure",
          src: "./assets/stage-director.png",
          alt: "16:9 Fullscreen Stage Director with ATL keyframe timeline and sprite guides",
          caption: "Fullscreen 16:9 Stage Director: drag, scale, rotate sprites with safe-zone and rule-of-thirds guides, and author Ren'Py ATL keyframe timelines.",
        },
        {
          type: "h3",
          id: "stage-pip",
          text: "Floating PiP context preview",
        },
        {
          type: "p",
          text: "Selecting any node automatically replays the active graph path up to that node, reconstructing the current background, visible characters, transforms, dialogue textbox safe area, NVL stack, dual dialogue columns, or speech bubble placement in under 50ms.",
        },
        {
          type: "h3",
          id: "stage-atl",
          text: "Fullscreen Stage Director and ATL keyframes",
        },
        {
          type: "ul",
          items: [
            "**Direct Manipulation**: Drag sprites to position (`xpos` / `ypos` in relative `0.0-1.0` or absolute pixels), resize proportionally or per-axis (`zoom`, `xzoom`, `yzoom`), flip horizontally, and rotate cleanly (`transform_anchor True` is emitted automatically so visual pivots match Ren'Py down to `0.00px`).",
            "**15 Built-In Motion Presets**: Apply classic visual novel entrances, shakes, hops, fades, and slides with one click, then refine timing on the keyframe timeline.",
            "**Keyframe Timeline & Color Grading**: Chain position, scale, rotation, opacity (`alpha`), pauses, repeat loops, Ren'Py native warpers (`ease`, `easein`, `easeout`, `linear`), and `matrixcolor` mood tints (sepia flashback, night dim, saturation).",
            "**Camera & Reusable Transforms**: Animate `camera` zoom and pan with explicit anchor/position coordinates that match Ren'Py's `master` layer exactly, and save frequent animations into the reusable `Transform` library.",
          ],
        },
        {
          type: "code",
          lang: "renpy",
          code: 'transform ve_rooftop_enter:\n    xpos 0.34 ypos 1.0 xanchor 0.5 yanchor 1.0\n    alpha 0.0\n    linear 0.45 xpos 0.34 ypos 1.0 alpha 1.0\n    ease 0.35 xpos 0.37 ypos 1.0 zoom 1.04',
        },
      ],
    },
    {
      id: "gui",
      navTitle: "Unified GUI Studio",
      title: "Unified Single-Canvas GUI Studio",
      lead: "Theme your entire Ren'Py interface, edit all 10 official screens, slice 9-patch borders, and build custom HUDs or galleries without hand-editing `gui.rpy` or `screens.rpy`.",
      blocks: [
        {
          type: "figure",
          src: "./assets/gui-studio.png",
          alt: "Unified Single-Canvas 3-Column GUI Studio editing official and custom Ren'Py screens",
          caption: "Unified GUI Studio: left screen & layer tree, central 16:9 interactive canvas with snap guides, and right context-aware inspector for Properties, Global Theme, and Artwork.",
        },
        {
          type: "h3",
          id: "gui-theme",
          text: "5-minute theming and 25-PNG auto recoloring",
        },
        {
          type: "p",
          text: "Click empty canvas space or switch to the **Global Theme** tab to adjust game resolution (`gui.init`), 10 global accent/surface colors, 5 font slots (with `.ttf` / `.otf` upload and live browser preview), 6 typography sizes, and dialogue text outlines/shadows (`gui.dialogue_text_outlines`). Click **Recolor Default GUI PNGs** to regenerate all 25 stock Ren'Py UI graphics to match your palette while preserving any custom artwork you uploaded.",
        },
        {
          type: "h3",
          id: "gui-official",
          text: "All 10 official screens and 9-slice Borders editor",
        },
        {
          type: "ul",
          items: [
            "**10 Official Screens**: Visually inspect and reposition regions on `say`, `main_menu`, `choice`, `quick_menu`, `save`, `preferences`, `history`, `confirm`, `skip_notify`, and `nvl`.",
            "**Visual Navigation & Quick Menu Builders**: Add, reorder, hide, or rebind actions on `screen navigation` and `screen quick_menu` (with horizontal/vertical orientation and edge docking).",
            "**31 Artwork Slots & 4/8-Arg 9-Slice Tool**: Replace `textbox.png`, `namebox.png`, `presplash.png`, buttons, scrollbars, and frames; drag cut lines directly over your artwork to author exact `Borders(left, top, right, bottom)` (including 8-argument negative padding and `tile=True/False`).",
          ],
        },
        {
          type: "h3",
          id: "gui-custom",
          text: "Custom Screens and 6 built-in templates",
        },
        {
          type: "p",
          text: "Click **+ New from Template** to start custom screens from 6 lint-verified layouts: **Status HUD**, **Character Profile / Affinity Popup**, **Multi-Slot Inventory / Gallery Grid**, **Chapter Title Banner**, **Bottom Quick Dock**, or **Blank Canvas**. Drag 15 official Ren'Py widget types (`frame`, `window`, `vbox`, `hbox`, `grid`, `fixed`, `viewport`, `text`, `textbutton`, `imagebutton`, `add`, `bar`, `vbar`, `input`, `null`), double-click text to edit inline, and preview directly inside real Ren'Py via **Live Preview Screen**.",
        },
        {
          type: "callout",
          variant: "tip",
          title: "Strict init-phase ordering in 02_ve_gui.rpy",
          text: "GUI exports strictly emit `init offset = -2` (`gui.init` and `define gui.*`), followed by `init offset = -1` (`style` and `screen`), and `init offset = 0` (`config.*` and `default`). Stock `screen confirm` and untouched screens are never overwritten unexpectedly.",
        },
      ],
    },
    {
      id: "advanced",
      navTitle: "Narrative & Real-Engine Loop",
      title: "Advanced Ren'Py Features & Real-Engine Loop",
      lead: "Use modern Ren'Py 8.5.2 narrative syntax visually, coexist cleanly with handwritten `.rpy` files, and validate directly against the real engine.",
      blocks: [
        {
          type: "h3",
          id: "advanced-narrative",
          text: "Modern Ren'Py 8.5.2 narrative capabilities",
        },
        {
          type: "table",
          headers: ["Feature", "Editor Workflow", "Exported Ren'Py Output"],
          rows: [
            [
              "Speech Bubbles",
              "Set character `kind=bubble` (optional `retain=True`), pick one of 5 tail styles, and drag/resize directly on the 16:9 stage.",
              "Deterministic line `id` plus `bubble.tag_properties` and `bubble.db` area sync so runtime matches exact dragged coordinates even with `config.developer = False`.",
            ],
            [
              "NVL Mode",
              "Assign `kind=nvl` speakers and toggle `nvl clear` before or after any line with live multi-line stage stack preview.",
              "Clean `nvl clear` statements paired with standard NVL speaker lines.",
            ],
            [
              "Dual Dialogue",
              "Enable simultaneous speaker mode on a dialogue node to preview two characters talking side by side.",
              "Official paired lines carrying `(multiple=2)`.",
            ],
            [
              "Splashscreen & Presplash",
              "Click `+ Splashscreen` in the label bar to build an opening sequence; upload `presplash.png` in GUI Artwork.",
              "Standard `label splashscreen:` chain plus `game/presplash.png`.",
            ],
            [
              "Audio Filters",
              "Pick from 5 presets (Reverb, Phone, Muffled, Underwater, Highpass) or Clear Filter on any Audio node.",
              "`renpy.music.set_audio_filter(channel, renpy.audio.filter.<Preset>, replace=True)`.",
            ],
            [
              "Translation-Ready Text",
              "Author character display names and `renpy.input(...)` prompts normally.",
              "Automatically wrapped in `_(\"...\")` for Ren'Py's official Generate Translations pipeline.",
            ],
          ],
        },
        {
          type: "h3",
          id: "advanced-files",
          text: "Clean multi-file export and handwritten .rpy coexistence",
        },
        {
          type: "p",
          text: "New projects export into dedicated files under `game/ve_generated/` so your own custom Python modules and handwritten `.rpy` story scripts remain completely untouched:",
        },
        {
          type: "code",
          lang: "text",
          code: "game/ve_generated/\n  00_ve_settings.rpy      # config.*, default, persistent.*\n  01_ve_definitions.rpy   # Characters, images, Live2D, transforms\n  02_ve_gui.rpy           # Strict init offset -2 / -1 / 0 GUI & screens\n  10_ve_story_start.rpy   # Label start & linked nodes (# @ve:node=...)\n  10_ve_story_<label>.rpy # One clean script per additional label",
        },
        {
          type: "h3",
          id: "advanced-loop",
          text: "Real Ren'Py Lint, Jump-to-Node, and Play from Node",
        },
        {
          type: "ul",
          items: [
            "**Check Script (`POST /lint`)**: Invokes real `renpy.exe lint` in the background. Every exported statement carries a `# @ve:node=<graphId>:<nodeId>` anchor comment, so clicking any lint diagnostic jumps straight to the offending label and highlights the exact node.",
            "**Play & Play from Node (`POST /launch`)**: Launch the full game from `start`, or jump directly to the currently selected node using Ren'Py's `--warp` flag.",
            "**Atomic Writes & Rolling Backups**: Every save writes atomically to `visual_editor/project.json` and maintains rolling snapshots under `visual_editor/backups/` so power loss or accidental edits are recoverable.",
          ],
        },
      ],
    },
    {
      id: "reference",
      navTitle: "Shortcuts, Verification & FAQ",
      title: "Shortcuts, Verification & FAQ",
      lead: "Keyboard shortcuts, developer test commands, and answers to the most common installation and migration questions.",
      blocks: [
        {
          type: "h3",
          id: "reference-shortcuts",
          text: "Keyboard shortcuts",
        },
        {
          type: "table",
          headers: ["Shortcut", "Scope", "Action"],
          rows: [
            ["[[Ctrl+K]]", "Workbench / Manual", "Open Command Palette or instant manual search"],
            ["[[Ctrl+S]]", "Workbench / GUI Studio", "Save project snapshot immediately"],
            ["[[Ctrl+Z]] / [[Ctrl+Y]]", "Workbench / GUI Studio", "Undo or Redo (up to 60 steps with selection restore)"],
            ["[[Ctrl+C]] / [[Ctrl+V]]", "Workbench", "Copy and paste selected nodes (works across labels)"],
            ["[[Ctrl+D]]", "GUI Studio", "Duplicate selected custom screen widget"],
            ["[[Delete]] / [[Backspace]]", "Workbench / GUI Studio", "Delete selected node(s) or GUI widget"],
            ["[[Double-Click]]", "GUI Studio Canvas", "Edit widget text inline directly on the 16:9 canvas"],
            ["[[Right-Click]]", "Sidebar / Canvas", "Open unified context menu to delete resources or widgets"],
          ],
        },
        {
          type: "h3",
          id: "reference-verify",
          text: "Developer verification suite",
        },
        {
          type: "p",
          text: "When contributing to the repository, run the full verification matrix before opening a pull request:",
        },
        {
          type: "code",
          lang: "powershell",
          code: "# 1. Verify root visual_editor/ and renpy_test_runtime/ are identical\npython scripts/sync_visual_editor_runtime.py --check\n\n# 2. Verify pure UTF-8 & 4-locale i18n parity (1,800 keys x 4 locales)\npython scripts/check_i18n.py\n\n# 3. Frontend ESM unit tests\nnode tests/visual_editor/test_stage_modules.mjs\nnode tests/visual_editor/test_v08_modules.mjs\nnode tests/visual_editor/test_v09_modules.mjs\n\n# 4. Python bridge, import regression & real Ren'Py lint golden tests\npython -m unittest discover -s tests/visual_editor -v\n\n# 5. Real-browser Playwright E2E + real Ren'Py 8.5.2 pixel-parity suite\nnode tests/visual_editor/test_e2e_stage.mjs\nnode tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs\nnode tests/visual_editor/test_e2e_v09_features.mjs\nnode tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs",
        },
        {
          type: "h3",
          id: "reference-faq",
          text: "Frequently asked questions",
        },
        {
          type: "faq",
          items: [
            {
              q: "Will a game made in Ren'Py Visual Editor run on vanilla Ren'Py?",
              a: "Yes. Visual Editor compiles your graph, stage transforms, speech bubbles, and GUI screens into plain Ren'Py 8.5.2 `.rpy` files under `game/ve_generated/`. You can build, distribute, or hand-edit the game with standard Ren'Py at any time.",
            },
            {
              q: "How do I undo the Overlay Patch and restore stock Ren'Py?",
              a: "Open your Ren'Py SDK root folder and double-click `_visual_editor_patch/restore_latest_backup.bat` (or any timestamped `restore_backup.bat` inside `_visual_editor_backup/`). It restores your original launcher files, removes `visual_editor/`, and clears cached `.rpyc` files.",
            },
            {
              q: "Are v0.6 or older single-file projects compatible with v1.0.0?",
              a: "Yes. Opening a v0.6 project migrates `project.json` cleanly to Schema v2 while preserving existing single-file `generated_visual_editor.rpy` layout unless you opt into multi-file export in Project Settings.",
            },
            {
              q: "Why do stage positions and speech bubbles match real Ren'Py so closely?",
              a: "v1.0.0 is verified by an automated real-engine parity test (`test_real_renpy_position_and_compile_parity.mjs`) that renders actual Ren'Py 8.5.2 display trees and checks sprite rotation pivots (`transform_anchor True`), camera layer transforms, bubble `window_area`, official GUI regions, and custom screen widget coordinates down to sub-pixel precision.",
            },
          ],
        },
      ],
    },
  ],
};
