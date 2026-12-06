window.MANUAL_CHAPTERS["en"].push(
  {
    id: "install",
    navTitle: "1. Installation, Layout & Safe Rollback",
    title: "Installation, Directory Layout & Safe Rollback",
    lead: "Built on **Ren'Py 8.5.2**, Ren'Py Visual Editor v1.0.0 integrates an infinite node-graph workbench, a 16:9 Stage Director, and a unified GUI Studio directly into the official Ren'Py launcher. It adds zero proprietary runtime plugins: everything you author compiles to clean, standard `game/ve_generated/*.rpy` scripts, and the Overlay Patch includes one-click lossless rollback.",
    primaryCta: {
      label: "Download v1.0.0 on GitHub Releases",
      href: "https://github.com/Yuuteki/renpy_version/releases",
    },
    metaLine: "Ren'Py 8.5.2 Base · Standalone Full Build & Overlay Patch · 16-Chapter Manual",
    blocks: [
      {
        type: "figure",
        src: "./assets/hero-workbench.png",
        alt: "Ren'Py Visual Editor v1.0.0 main workbench overview",
        caption: "Ren'Py Visual Editor v1.0.0 workbench: central infinite node canvas, lower-left 16:9 live Picture-in-Picture stage, right-hand context Inspector, and top-bar real-engine Check and Run loop.",
      },
      {
        type: "h2",
        id: "install-zero-lockin",
        text: "Why Ren'Py Visual Editor: Zero Runtime Lock-In",
      },
      {
        type: "p",
        text: "Many visual novel authoring tools lock your project inside a proprietary file format or closed player runtime, making it painful to scale once your game needs custom mechanics. Ren'Py Visual Editor v1.0.0 uses a **source-compiling architecture**: the visual editor runs only during development inside your browser via a local bridge (`launcher/game/visual_editor_bridge.py`) built into the launcher, and never injects proprietary runtime libraries into your shipped game.",
      },
      {
        type: "ul",
        items: [
          "**Clean separation between draft and code**: Node coordinates, comment group frames, and editor drafts live in `visual_editor/project.json`. Clicking **Export .rpy** compiles them into standard Ren'Py 8.5.2 text scripts under `game/ve_generated/`.",
          "**Runs and builds without the editor**: Exported scripts contain no encrypted wrappers or custom dependencies. Collaborators who do not have Visual Editor installed can open your project in any vanilla Ren'Py 8.5.2 SDK to run, lint, and package for Windows, macOS, Linux, Android, or Web.",
          "**Visual authoring and handwritten code coexist**: Writers and designers can assemble main story choreography on the node canvas while programmers write custom Python systems or complex screens in separate `.rpy` files inside the same project.",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "Peace of Mind for Teams & Solo Creators",
        text: "Even if you decide later to switch back to pure handwritten code, keeping `game/ve_generated/*.rpy` (and even deleting the `visual_editor/` folder) leaves you with a 100% standard, readable, long-term maintainable Ren'Py project.",
      },
      {
        type: "h2",
        id: "install-packages",
        text: "Choosing Your Package: Standalone Full Build vs. Overlay Patch",
      },
      {
        type: "p",
        text: "GitHub Releases ships v1.0.0 in two editions: the **Standalone Full Build** and the **Overlay Patch**. Compare the options below to pick the right package for your machine:",
      },
      {
        type: "table",
        headers: ["Comparison", "Standalone Full Build (Recommended for Most Users)", "Overlay Patch (Existing Ren'Py 8.5.x SDK)"],
        rows: [
          [
            "Best for",
            "Beginners, creators who want an out-of-the-box setup, or anyone who prefers not to touch an existing Ren'Py installation",
            "Developers who already have Ren'Py 8.5.x installed and want to add Visual Editor to their existing launcher in place",
          ],
          [
            "Release artifacts",
            "`renpy-visual-editor-v1.0.0-setup.exe` (Windows installer) and `renpy-visual-editor-v1.0.0-full.zip` (portable archive)",
            "`renpy-visual-editor-patch-1.0.0-setup.exe` (auto-backup installer) and `renpy-visual-editor-patch-1.0.0-payload.zip` (manual payload)",
          ],
          [
            "Bundled engine & showcase",
            "Includes the complete **Ren'Py 8.5.2** runtime and the official playable showcase `visual_editor_showcase/`",
            "Reuses your existing Ren'Py 8.5.x SDK without duplicating engine binaries, keeping the download lightweight",
          ],
          [
            "Impact on existing SDK",
            "Installs into its own isolated folder and coexists cleanly with any existing Ren'Py SDK on your system",
            "Adds or replaces only 4 launcher targets and automatically backs up every original file first",
          ],
          [
            "Uninstall & restore",
            "Use Windows Uninstall or simply delete the extracted portable folder",
            "Double-click `_visual_editor_patch/restore_latest_backup.bat` for one-click restoration to the pre-patch state",
          ],
        ],
      },
      {
        type: "tabs",
        id: "install-edition-tabs",
        tabs: [
          {
            label: "Standalone Full Build (Recommended)",
            blocks: [
              {
                type: "p",
                text: "The Standalone Full Build bundles a clean **Ren'Py 8.5.2** runtime together with the official showcase project `visual_editor_showcase/` (packaging strips `tmp/`, `saves/`, `cache/`, `__pycache__/`, and stray logs). Choose whichever format suits your workflow:",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "Option A: Windows Installer (`renpy-visual-editor-v1.0.0-setup.exe`)",
                    text: "Double-click to run the Inno Setup 6 wizard. It supports both **system-wide administrator install** (defaulting to `C:\\Program Files\\RenPy Visual Editor\\v1.0.0\\`) and **per-user portable install** (switch to current-user mode at the privilege prompt to install into your user directory without admin rights). If the target folder already contains `renpy.exe`, the installer prompts before overwriting. Optionally create a desktop shortcut, then launch `renpy.exe`.",
                  },
                  {
                    title: "Option B: Portable ZIP (`renpy-visual-editor-v1.0.0-full.zip`)",
                    text: "Extract the ZIP archive to any non-restricted folder (such as `D:\\Tools\\RenPyVisualEditor-1.0.0\\`), avoiding OneDrive live-sync folders or paths with unusual punctuation. Open the extracted directory and double-click `renpy.exe` to start the launcher.",
                  },
                  {
                    title: "Verify your first launch",
                    text: "Once the launcher opens, **`visual_editor_showcase`** appears in the left-hand project list. Select it and click **Visual Editor** in the right-hand actions panel to spin up the local bridge and open the workbench in your default browser.",
                  },
                ],
              },
            ],
          },
          {
            label: "Overlay Patch (Existing Ren'Py 8.5.x)",
            blocks: [
              {
                type: "p",
                text: "The Overlay Patch touches only these **4 exact targets**, leaving your game projects, core engine binaries, and personal save data untouched:",
              },
              {
                type: "ul",
                items: [
                  "`visual_editor/**`: Complete frontend assets for the node workbench, 16:9 Stage Director, and unified GUI Editor.",
                  "`launcher/game/project.rpy`: Registers the Visual Editor entry hook on the launcher's project object.",
                  "`launcher/game/visual_editor_bridge.py`: Local HTTP bridge server, script importer, multi-file exporter, real-engine lint runner, and playtest dispatcher.",
                  "`launcher/game/front_page.rpy`: Adds the **Visual Editor** button to the Ren'Py launcher's main project actions panel.",
                ],
              },
              {
                type: "steps",
                items: [
                  {
                    title: "Recommended: Run the auto-backup installer (`renpy-visual-editor-patch-1.0.0-setup.exe`)",
                    text: "Close any running Ren'Py launcher, double-click the patch installer, and point it to your existing Ren'Py 8.5.x SDK root folder. The installer verifies that `renpy.exe`, `launcher/game/project.rpy`, and `launcher/game/front_page.rpy` all exist in that directory before proceeding.",
                  },
                  {
                    title: "Automatic snapshot & install receipt",
                    text: "Once validated, the installer copies the original launcher files (and any pre-existing `visual_editor/` folder) into `<RenPyRoot>/_visual_editor_backup/1.0.0-<timestamp>/`, writes the patch payload, records `_visual_editor_patch/last_install.txt`, and generates the one-click rollback batch script.",
                  },
                  {
                    title: "Manual overlay (`renpy-visual-editor-patch-1.0.0-payload.zip`)",
                    text: "If you prefer manual deployment (or use macOS or Linux), back up the original files in `launcher/game/` first, extract the payload ZIP over your Ren'Py SDK root, and delete `launcher/game/project.rpyc`, `launcher/game/front_page.rpyc`, and `launcher/game/__pycache__/` before relaunching.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        type: "h2",
        id: "install-checksum",
        text: "Verifying Your Download with SHA-256",
      },
      {
        type: "p",
        text: "Every GitHub release includes a `SHA256SUMS.txt` checksum manifest. To guard against interrupted downloads or tampered archives, verify the file hash in PowerShell using `Get-FileHash` before running the installer:",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. Open your Downloads folder
cd $HOME\\Downloads

# 2. Compute the local SHA-256 hash (example: Standalone Full Build installer)
Get-FileHash .\\renpy-visual-editor-v1.0.0-setup.exe -Algorithm SHA256

# 3. Look up the official checksum and compare (case-insensitive)
Select-String -Path .\\SHA256SUMS.txt -Pattern "renpy-visual-editor-v1.0.0-setup.exe"`,
      },
      {
        type: "p",
        text: "When the two 64-character hexadecimal hashes match, the archive is intact. On macOS, run `shasum -a 256 <filename>`; on Linux, run `sha256sum -c SHA256SUMS.txt`.",
      },
      {
        type: "h2",
        id: "install-directory-tree",
        text: "Installed Directory Layout Overview",
      },
      {
        type: "p",
        text: "Knowing the layout of your installation directory makes it easy to distinguish the engine runtime, editor frontend, backup snapshots, and your own game projects:",
      },
      {
        type: "code",
        lang: "text",
        code: `<RenPyRoot>/
├── renpy.exe                              # Windows launcher executable (renpy.sh on macOS/Linux)
├── visual_editor/                         # Node workbench, 16:9 Stage Director & GUI Studio frontend
├── visual_editor_showcase/                # Built-in playable showcase project (Standalone Full Build)
├── launcher/
│   └── game/
│       ├── front_page.rpy                 # [Patch target] Launcher front-page button hook
│       ├── project.rpy                    # [Patch target] Project object bridge registration
│       └── visual_editor_bridge.py        # [Patch target] Local server, import/export, lint & playtest
├── _visual_editor_bundle/                 # [Standalone Full Build] Bundle metadata folder
│   └── bundle_manifest.json               # Records base Ren'Py version & full-build manifest
├── _visual_editor_patch/                  # [Overlay Patch] Patch metadata & latest rollback entry
│   ├── patch_manifest.json                # Patch payload manifest
│   ├── last_install.txt                   # Most recent install date, path & backup location
│   └── restore_latest_backup.bat          # One-click rollback script for the latest backup
└── _visual_editor_backup/                 # [Overlay Patch] Version- and timestamp-isolated snapshots
    └── 1.0.0-2026-12-06_15-30-00/
        ├── launcher/game/                 # Original project.rpy & front_page.rpy prior to patching
        ├── visual_editor/                 # Previous visual_editor/ snapshot, if one existed
        └── restore_backup.bat             # Pinned rollback script for this specific snapshot`,
      },
      {
        type: "table",
        headers: ["Directory or File", "Edition", "Purpose & Maintenance Notes"],
        rows: [
          ["`_visual_editor_bundle/`", "Standalone Full Build", "Stores `bundle_manifest.json` tracking the release version and Ren'Py 8.5.2 base info. Leave untouched."],
          ["`_visual_editor_patch/`", "Overlay Patch", "Stores `patch_manifest.json`, the `last_install.txt` receipt, and the `restore_latest_backup.bat` shortcut."],
          ["`_visual_editor_backup/<version>-<timestamp>/`", "Overlay Patch", "Each patch install writes an isolated `yyyy-mm-dd_hh-nn-ss` snapshot so you can roll back to any prior upgrade point."],
          ["`visual_editor/`", "Both editions", "Pure static HTML/CSS/JS frontend assets containing zero project data. Each game's visual draft lives inside its own `visual_editor/project.json`."],
        ],
      },
      {
        type: "h2",
        id: "install-rollback",
        text: "One-Click Lossless Rollback for the Overlay Patch",
      },
      {
        type: "p",
        text: "If you patched an existing Ren'Py SDK and later want to restore the completely vanilla launcher (or step back to an earlier patch release), you do not need to redownload Ren'Py. Run the auto-generated rollback script instead:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Close the Ren'Py launcher and editor browser tabs",
            text: "Make sure no running `renpy.exe` or `python.exe` process holds locks on files inside `launcher/game/` or `visual_editor/`, otherwise Windows will refuse to overwrite or delete them.",
          },
          {
            title: "Run the latest rollback script",
            text: "Open `_visual_editor_patch/` in your Ren'Py SDK root and double-click **`restore_latest_backup.bat`**. To revert to an older snapshot instead, open `_visual_editor_backup/<version>-<timestamp>/` and run its `restore_backup.bat`.",
          },
          {
            title: "Unattended or scripted execution (optional `--no-pause`)",
            text: "When invoking the script from a terminal or CI pipeline, pass `--no-pause` to skip the trailing `Press any key to continue` prompt and exit automatically on completion.",
          },
        ],
      },
      {
        type: "code",
        lang: "powershell",
        code: `# Run one-click rollback silently in PowerShell (no manual keypress prompt)
& "C:\\renpy-8.5.2-sdk\\_visual_editor_patch\\restore_latest_backup.bat" --no-pause`,
      },
      {
        type: "h3",
        id: "install-rollback-details",
        text: "What Does the Rollback Script Restore and Clean?",
      },
      {
        type: "ul",
        items: [
          "**Restores launcher scripts**: Copies the backed-up `launcher/game/project.rpy` and `launcher/game/front_page.rpy` straight back into the SDK.",
          "**Smart bridge cleanup**: Restores the previous `launcher/game/visual_editor_bridge.py` if one existed before patching, or cleanly removes it if the SDK was originally vanilla.",
          "**Resets the frontend directory**: Clears the active `visual_editor/` folder completely, then recursively restores the previous `visual_editor/` snapshot if one was present in the backup.",
          "**Purges compiled bytecode caches**: Deletes `launcher/game/project.rpyc`, `launcher/game/front_page.rpyc`, and the entire `launcher/game/__pycache__/` directory so the next `renpy.exe` launch recompiles cleanly from the restored `.rpy` sources without stale bytecode crashes.",
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "Rollback Never Touches Your Game Projects",
        text: "The rollback script modifies only the Ren'Py SDK launcher files. It never deletes or alters any game project folder or any `.rpy` scripts already exported under `game/ve_generated/`.",
      },
      {
        type: "h2",
        id: "install-macos-linux",
        text: "Manual Overlay Installation on macOS & Linux",
      },
      {
        type: "p",
        text: "Because the local bridge uses only the Python standard library and the frontend runs in any modern browser (Chrome, Edge, Safari, or Firefox), **macOS** and **Linux** work seamlessly by applying `renpy-visual-editor-patch-1.0.0-payload.zip` to the official Ren'Py 8.5.2 SDK.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Prepare the official Ren'Py 8.5.2 SDK directory",
            text: "Download and extract `renpy-8.5.2-sdk` from the official Ren'Py website. On Linux, navigate into the extracted SDK root containing `renpy.sh` and `launcher/`. On macOS, navigate into the same SDK root alongside `renpy.app`, `renpy.sh`, and `launcher/` (do not copy patch files inside `renpy.app/Contents/`).",
          },
          {
            title: "Back up original launcher scripts and extract the payload",
            text: "Copy `launcher/game/project.rpy` and `launcher/game/front_page.rpy` into a backup directory, then unzip `renpy-visual-editor-patch-1.0.0-payload.zip` directly into the SDK root.",
          },
          {
            title: "Clear bytecode cache, mark executable, and launch",
            text: "Remove stale `.rpyc` files and `__pycache__/` inside `launcher/game/`, ensure `renpy.sh` is executable, and run it. If macOS Gatekeeper flags an unsigned app, clear the quarantine attribute on the SDK directory before opening `renpy.app` or running `./renpy.sh`.",
          },
        ],
      },
      {
        type: "code",
        lang: "bash",
        code: `# Enter your official Ren'Py 8.5.2 SDK root
cd ~/renpy-8.5.2-sdk

# 1. Back up the original launcher scripts for easy rollback
mkdir -p _manual_backup/launcher/game
cp launcher/game/project.rpy launcher/game/front_page.rpy _manual_backup/launcher/game/

# 2. Extract the overlay payload into the SDK root
unzip -o ~/Downloads/renpy-visual-editor-patch-1.0.0-payload.zip -d .

# 3. Clear old launcher bytecode caches so the new button appears immediately
rm -f launcher/game/project.rpyc launcher/game/front_page.rpyc
rm -rf launcher/game/__pycache__

# 4. Make renpy.sh executable and launch
chmod +x renpy.sh
# On macOS, if Gatekeeper blocks launch, run: xattr -dr com.apple.quarantine .
./renpy.sh`,
      },
      {
        type: "h2",
        id: "install-faq",
        text: "Installation FAQ",
      },
      {
        type: "faq",
        items: [
          {
            q: "Windows SmartScreen says 'Windows protected your PC' when running the .exe installer. Is it safe?",
            a: "Community open-source releases do not yet carry a commercial EV code-signing certificate, so Windows SmartScreen can show a standard warning on fresh releases. Once you confirm the download came from the official GitHub Releases page and passes the **SHA-256 checksum** above, click **More info** -> **Run anyway**, or use the no-installer `renpy-visual-editor-v1.0.0-full.zip` portable archive instead.",
          },
          {
            q: "Will the Standalone Full Build conflict with an existing official Ren'Py 8.x installation?",
            a: "Not at all. The Standalone Full Build installs into its own isolated `RenPy Visual Editor\\v1.0.0\\` directory with its own runtime. Both launchers can even point to the same projects directory, though you should avoid running two editor instances against the exact same project simultaneously.",
          },
          {
            q: "I applied the Overlay Patch, but the Visual Editor button does not appear in the launcher.",
            a: "In 99% of cases, stale `launcher/game/front_page.rpyc` and `launcher/game/project.rpyc` bytecode files were not deleted, so Ren'Py loaded the pre-patch compiled cache. Close the launcher, remove those two `.rpyc` files plus `launcher/game/__pycache__/`, and reopen `renpy.exe`.",
          },
          {
            q: "Why do I get permission or save errors after extracting the portable ZIP into C:\\Program Files?",
            a: "`C:\\Program Files` is read-only for standard Windows user accounts, preventing the portable launcher from writing cache and configuration files. Extract the portable ZIP into your user profile or a non-system drive (such as `D:\\Dev\\RenPyVE\\`), or use the `.exe` installer if you want a `Program Files` install.",
          },
        ],
      },
    ],
  },

  {
    id: "workspace",
    navTitle: "2. Workspace & Core Workflow",
    title: "Workspace Overview & Core Workflow",
    lead: "Launch Visual Editor to enter a five-zone studio workbench built specifically for visual novel production. This chapter walks through the top control bar, left asset rail, infinite node canvas, right context Inspector, and floating 16:9 Picture-in-Picture stage so you can establish a fast, reliable daily workflow.",
    blocks: [
      {
        type: "h2",
        id: "workspace-five-zones",
        text: "The Five Core Zones of the Workbench",
      },
      {
        type: "p",
        text: "The workbench follows a canvas-first philosophy: your node graph stays front and center while surrounding panels collapse on demand. On smaller laptop screens, fold the left sidebar, right Inspector, and PiP stage whenever you want nearly 100% canvas area, then summon them back in one click when fine-tuning parameters or staging scenes.",
      },
      {
        type: "h3",
        id: "workspace-topbar",
        text: "Zone 1: Top Control Bar",
      },
      {
        type: "p",
        text: "The topbar is split into left, center, and right clusters holding your highest-frequency global actions:",
      },
      {
        type: "ul",
        items: [
          "**Left (Graph context & history)**: Active **label graph switcher** dropdown (`start`, `splashscreen`, or any custom scene label; pair it with the **`+ Splashscreen`** button in the `Label Graphs` sidebar panel to scaffold a standard `label splashscreen` flow in one click), plus **Undo** ([[Ctrl+Z]]) and **Redo** ([[Ctrl+Shift+Z]]).",
          "**Center (Command access)**: The **Command Palette** trigger ([[Ctrl+K]]) for instant fuzzy search across every node, label graph, and studio command.",
          "**Right (Build loop & preferences)**: **GUI Editor** (opens the unified GUI Studio), **Save** ([[Ctrl+S]], writes the visual draft), **Export .rpy** (compiles standard Ren'Py scripts), **Check** (runs real Ren'Py lint with one-click jump to offending nodes), and **Run** (auto-saves, exports, and launches the real Ren'Py game window). Past the divider sit the **4-language switcher** (`EN / 简中 / 繁中 / 日本語`), the **Light / Dark theme toggle** (animating a radial transition centered on your click point between `Porcelain Light` and `Obsidian Dark`), and the **Keyboard Shortcuts** reference modal ([[?]]).",
        ],
      },
      {
        type: "h3",
        id: "workspace-rail-sidebar",
        text: "Zone 2: Left Icon Rail & Expandable Sidebar",
      },
      {
        type: "p",
        text: "A fixed `52px` icon rail runs down the far left edge with a smooth sliding active indicator and instant tooltips. Click the top collapse arrow to toggle the detail drawer, or select any icon to manage project resources that map one-to-one onto standard Ren'Py declarations:",
      },
      {
        type: "table",
        headers: ["Sidebar Rail Tab", "What You Manage", "Generated Ren'Py Concept & Syntax", "Deep Dive"],
        rows: [
          ["**Project**", "Project path, block and asset counts, Save / Export, legacy GUI file takeover", "Orchestrates `visual_editor/project.json` and `game/ve_generated/` outputs", "[Chapter 4](#/import-showcase)"],
          ["**Label Graphs**", "Create, rename, and switch story labels, one-click `+ Splashscreen`, label code preview, and Replay settings", "`label start:`, `label splashscreen:`, and `renpy.end_replay()`", "[Chapter 6](#/logic-variables)"],
          ["**Images**", "Browse `game/images/` thumbnails, register static/conditional/layered images, drag directly onto the canvas", "`image bg_rooftop = \"images/...\"`, `LayeredImage`", "[Chapter 7](#/resources-productivity)"],
          ["**Live2D**", "Scan and bind `.model3.json` models, configure expressions and motion mappings", "`image ... = Live2D(...)` and motion attributes", "[Chapter 7](#/resources-productivity)"],
          ["**Audio**", "Browse `game/audio/`, click to audition tracks, register audio aliases, drag onto canvas to create playback blocks", "`define audio.bgm_main = \"audio/...\"`", "[Chapter 7](#/resources-productivity)"],
          ["**Characters**", "Configure character IDs, name colors, narrative kinds (`ADV` / `bubble` / `nvl`), image tags, and dynamic names", "`define e = Character(_(\"Eileen\"), kind=..., who_color=...)`", "[Chapter 5](#/dialogue-narrative)"],
          ["**Variables**", "Declare standard save-scoped variables and cross-playthrough persistent variables with defaults", "`default affection = 0` and `default persistent.saw_ending = False`", "[Chapter 6](#/logic-variables)"],
          ["**Achievements**", "Define achievement IDs, display titles, descriptions, and unlock tracking", "`achievement.register(...)` and `achievement.grant(...)`", "[Chapter 7](#/resources-productivity)"],
          ["**Definitions**", "Manage global constants, `init python` helpers, or imported custom definition blocks", "`define ...` and `init python:` blocks", "[Chapter 7](#/resources-productivity)"],
          ["**Transforms**", "Organize reusable ATL animation snippets saved from Stage Director or custom code", "`transform ve_rooftop_enter:` ATL blocks", "[Chapter 9](#/stage-atl)"],
          ["**Bottom Shortcuts: GUI Editor / Settings**", "Jump into the unified GUI Studio, inspect project health, and switch single-file vs. multi-file export layouts", "`gui.rpy`, `screens.rpy`, `options.rpy`, and `exportLayout`", "[Chapter 11](#/gui-theming)"],
        ],
      },
      {
        type: "h3",
        id: "workspace-canvas-toolbar",
        text: "Zone 3: Infinite Node Canvas & Viewport Toolbar",
      },
      {
        type: "p",
        text: "The center workspace is an infinite pannable, zoomable Bezier node graph. Execution begins at the **`Start`** node and flows from each node's right-hand output port into the next node's left-hand input port. Pan across empty space by dragging with the middle mouse button (or holding [[Space]] + left-drag), and zoom smoothly with the mouse wheel.",
      },
      {
        type: "p",
        text: "A compact **Viewport Toolbar** floats along the bottom edge, paired with the categorized **`+` Add Block Dock** in the lower-right corner:",
      },
      {
        type: "ul",
        items: [
          "**Zoom controls**: Zoom out ([[-]]), reset to `100%` ([[0]]), and zoom in ([[+]]).",
          "**View & organization controls**: **Fit view** ([[F]], centers every node on screen), **Tidy layout** ([[L]], auto-arranges nodes cleanly by execution topology to untangle wires), **Snap to grid** ([[G]], aligns dragged nodes to grid increments), **Toggle minimap** ([[M]], shows a bird's-eye graph overview and viewport frame), and **Toggle 16:9 Stage preview** ([[P]], shows or hides the floating PiP stage).",
          "**Batch & structuring tools**: **Box Select** ([[V]] or hold [[Shift]] and drag; selecting multiple nodes reveals a quick bar for alignment, horizontal distribution, grouping, batch duplication, and deletion), **Add Comment Group Frame** (color-coded translucent regions to label acts like \"Prologue\", \"Route A\", or \"Ending\"), and **Batch Import Script** (paste `Speaker: Line` plain text or Markdown to generate a wired chain of dialogue blocks in seconds).",
          "**`+` Add Block Dock**: Organizes all blocks into **Narrative & Media** (Dialogue, Image, Transition, Camera, Pause, Audio), **Flow & Logic** (Choice, Condition, Flow, Python), and **System & UI** (Screen, Input, Achievement). Click any card to drop and auto-connect a block near your cursor or selection.",
        ],
      },
      {
        type: "h3",
        id: "workspace-inspector-pip",
        text: "Zone 4: Right Context Inspector & Zone 5: Floating 16:9 PiP Stage",
      },
      {
        type: "ul",
        items: [
          "**Right Context Inspector**: Selecting any node on the canvas loads its tailored property form (for instance, a `Dialogue` node reveals the speaker selector, text-tag toolbar, bubble bounds, and dual-speaker toggle; an `Image` node exposes `scene` / `show` / `hide` mode, layer, transition, and the stage positioning button). A pill badge at the top identifies the active block type, and the close button collapses the panel whenever you need extra room.",
          "**Floating 16:9 PiP Stage**: Docked by default in the corner of the canvas, the PiP preview runs a built-in Context Replay pass from `Start` up to your selected node, reconstructing the active background, every onscreen character sprite and transform, dialogue box styling, comic bubble bounds, and NVL prose layout in real time. Click the expand icon in the stage's top-right corner to open the full-screen **16:9 Stage Director** modal for direct mouse dragging and keyframe choreography (covered in [Chapter 8](#/stage-positioning) and [Chapter 9](#/stage-atl)).",
        ],
      },
      {
        type: "h2",
        id: "workspace-save-vs-export",
        text: "Essential Concept: Save Draft vs. Export .rpy",
      },
      {
        type: "p",
        text: "New users often wonder why the topbar has separate **Save** and **Export .rpy** buttons. Keep this mapping in mind to understand exactly where your data flows:",
      },
      {
        type: "table",
        headers: ["Action", "Shortcut", "Files Written to Disk", "Affects Real Ren'Py Execution?", "When to Use It"],
        rows: [
          [
            "**Save (Save Draft)**",
            "[[Ctrl+S]]",
            "`visual_editor/project.json`",
            "**No**. Writes only the visual project state (node positions, comment frames, in-progress edits, stage keyframes, and GUI settings).",
            "Hit frequently while drafting so you never lose work if a browser tab closes, without pushing half-finished edits into `game/`.",
          ],
          [
            "**Export .rpy**",
            "Topbar primary button / [[Ctrl+K]] -> Export",
            "`game/ve_generated/*.rpy` (`game/generated_visual_editor.rpy` on legacy single-file projects)",
            "**Yes**. Saves the draft first, compiles every label graph, character, image, variable, transform, and GUI definition into standard Ren'Py code, and cleans up stale files left by deleted labels.",
            "After finishing a scene you want to launch from the Ren'Py launcher, commit runnable code to Git, or review `.rpy` output in an external IDE.",
          ],
          [
            "**Check / Run**",
            "Topbar buttons / Right-click **Play from this node**",
            "Automatically runs Save + Export first, then invokes the real Ren'Py engine",
            "**Yes**. Guarantees lint checks and playtests always reflect the latest canvas state.",
            "Any time you want to validate script syntax or test real in-engine pacing and feel.",
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "About Multi-File Export Layout",
        text: "All new v1.0.0 projects default to the Schema v2 multi-file layout, splitting output cleanly into `00_ve_settings.rpy`, `01_ve_definitions.rpy`, `02_ve_gui.rpy`, and per-label `10_ve_story_<label>.rpy` files. This improves readability and sharply reduces Git merge conflicts on teams. See [Chapter 14](#/export-i18n) for full details.",
      },
      {
        type: "h2",
        id: "workspace-command-palette",
        text: "Navigating Large Graphs with Command Palette (Ctrl+K)",
      },
      {
        type: "p",
        text: "Once a chapter grows past 50 or 200 nodes, panning around manually to hunt down a single line wastes time. Press [[Ctrl+K]] ([[Cmd+K]] on macOS) to open the **Command Palette** and navigate at keyboard speed:",
      },
      {
        type: "figure",
        src: "./assets/guide/command-palette.png",
        alt: "Ren'Py Visual Editor Command Palette (Ctrl+K) fuzzy search and quick jump",
        caption: "Press Ctrl+K to open the Command Palette: filter by dialogue fragments, node titles, label names, or studio commands in milliseconds and jump directly with the keyboard.",
      },
      {
        type: "ul",
        items: [
          "**Locate any node in seconds**: Type a node title or a few words from a line of dialogue, pick the match with arrow keys, and press [[Enter]]. The camera smoothly flies to center the node, selects it, and opens its Inspector.",
          "**Switch label graphs without touching the sidebar**: Type any `label` name to jump straight into that scene's graph.",
          "**Trigger commands and spawn blocks hands-free**: Type `Export`, `Lint`, `Layout`, or `Dialogue` to tidy the graph, insert new blocks, jump to GUI Editor, or run real-engine checks without leaving the keyboard.",
        ],
      },
      {
        type: "h3",
        id: "workspace-large-graph-tips",
        text: "Four Rules of Thumb for 100+ Node Scripts",
      },
      {
        type: "ul",
        items: [
          "**Split stories across multiple label graphs**: Never cram an entire 100,000-word visual novel into `label start`. Create dedicated graphs by scene or beat (`ch1_rooftop`, `ch1_classroom`) and link them at the end with **Flow (`Jump` / `Call`)** nodes.",
          "**Use Comment Group Frames as visual landmarks**: Click **Add Comment Group Frame** on the bottom toolbar to wrap beats (like \"Dusk Encounter\" or \"Branch A\") in named, color-coded zones that remain legible even when zoomed out or glancing at the minimap ([[M]]).",
          "**Run Tidy layout regularly**: After inserting or deleting branches, press [[L]] to auto-route connections neatly, then press [[F]] to refit the viewport.",
          "**Batch-import raw dialogue drafts**: Write long dialogue scenes in your favorite external prose editor, then click **Batch Import Script** on the bottom toolbar to convert them into a clean connected node chain in seconds (see [Chapter 7](#/resources-productivity)).",
        ],
      },
      {
        type: "h2",
        id: "workspace-golden-loop",
        text: "Recommended Daily Authoring Loop",
      },
      {
        type: "steps",
        items: [
          {
            title: "Register cast & assets in the sidebar first",
            text: "Add the characters, images, audio clips, and variables needed for your scene in the left sidebar panels so every node Inspector offers typo-free dropdown selection.",
          },
          {
            title: "Wire the node chain and verify framing on the 16:9 PiP stage",
            text: "Connect your dialogue, sprite, and branching nodes, then click key moments while watching the PiP stage to verify sprite spacing, bubble placement, and visual transitions.",
          },
          {
            title: "Click Check to run real Ren'Py lint",
            text: "Click **Check** in the topbar to scan the entire project with the real Ren'Py engine. If a missing image or syntax typo slips in, the diagnostics drawer gives you a direct **Locate Node** button that centers the exact block (see [Chapter 15](#/lint-play-build)).",
          },
          {
            title: "Click Run or right-click Play from this node",
            text: "When polishing a late-scene beat, skip clicking through the title menu every time: right-click any node on the canvas and select **Play from this node**. The editor replays prior state automatically and drops you right onto that line.",
          },
        ],
      },
    ],
  },

  {
    id: "first-game",
    navTitle: "3. Build Your First Game in 15 Minutes",
    title: "15-Minute Quickstart: Build Your First Complete Scene",
    lead: "The fastest way to master the workbench is to build a playable scene from scratch. In the next 15 minutes, you will start from a brand-new Ren'Py project and ship \"Rooftop Dusk Encounter\", a runnable 1920x1080 scene complete with a dusk backdrop, fading BGM, a slide-in sprite animation, two-character dialogue, a two-way choice menu, and affection tracking.",
    blocks: [
      {
        type: "h2",
        id: "first-game-goal",
        text: "What You Will Build: Rooftop Dusk Encounter",
      },
      {
        type: "p",
        text: "By the end of these 5 steps, you will have a `1920x1080` visual novel project executing a full dramatic sequence: switch to a sunset rooftop background -> fade in dusk BGM -> bring Eileen onscreen with a Slide In preset -> play 3 opening lines between narrator, Eileen, and Lucy -> present a choice between \"Say hello\" and \"Stay quiet\" -> set `affection = 1` if the player says hello -> return cleanly to the main menu.",
      },
      {
        type: "h2",
        id: "first-game-step-1",
        text: "Step 1: Create a 1920x1080 Project in the Ren'Py Launcher",
      },
      {
        type: "steps",
        items: [
          {
            title: "Open Ren'Py and click Create New Project",
            text: "Launch `renpy.exe` (or `./renpy.sh` on macOS and Linux) from your installation folder and click **Create New Project** at the bottom-left of the launcher.",
          },
          {
            title: "Choose a project name and standard 16:9 resolution",
            text: "Enter an ASCII project name such as `RooftopFirstGame`, select **`1920x1080`** on the resolution screen, and pick any default color theme to finish creation.",
          },
          {
            title: "Open the Visual Editor workbench",
            text: "Back on the launcher front page, select `RooftopFirstGame` on the left and click **Visual Editor** on the right. After 1 to 2 seconds, your browser opens a clean canvas pre-populated with `label start` and its single `Start` node.",
          },
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "Why We Strongly Recommend Starting at 1920x1080",
        text: "The 16:9 Stage Director, official GUI templates, and modern desktop displays all target `1920x1080`. Starting at Full HD avoids blurry upscaling from `1280x720` assets later and lets you adopt official 9-slice GUI skins without rescaling.",
      },
      {
        type: "h2",
        id: "first-game-step-2",
        text: "Step 2: Add Image & Audio Assets and Verify Them in the Browser",
      },
      {
        type: "p",
        text: "In the Ren'Py launcher, click **Open Directory -> game** and place your art and music files into the folders listed below. If you do not have custom assets on hand yet, copy `bg_rooftop.png`, `eileen_smile.png`, and `lucy_calm.png` straight out of `visual_editor_showcase/game/images/` included in the Standalone Full Build:",
      },
      {
        type: "table",
        headers: ["Target Folder", "Recommended Filename", "Usage & Format Tips"],
        rows: [
          ["`game/images/`", "`bg_rooftop.png`", "Sunset rooftop background; `1920x1080` PNG, JPG, or WebP recommended."],
          ["`game/images/`", "`eileen_smile.png`", "Smiling Eileen sprite; transparent PNG (roughly `950px-1080px` tall)."],
          ["`game/images/`", "`lucy_calm.png`", "Optional Lucy sprite for visual variety; transparent PNG."],
          ["`game/audio/`", "`rooftop_dusk.ogg`", "Dusk atmosphere BGM; `.ogg` or `.opus` preferred (`.mp3` and `.wav` also supported)."],
        ],
      },
      {
        type: "p",
        text: "Return to the browser workbench and open the **Images** and **Audio** tabs on the left icon rail (click the refresh icon in the panel header if you just copied new files). Confirm that `bg_rooftop.png` and `eileen_smile.png` render crisp thumbnails, and click the play icon next to `rooftop_dusk.ogg` in the Audio panel to verify playback.",
      },
      {
        type: "callout",
        variant: "warn",
        title: "Golden Asset Naming Rule: Lowercase ASCII + Underscores",
        text: "Keep every filename inside `game/images/` and `game/audio/` restricted to **lowercase English letters, digits, and underscores** (for example, `bg_rooftop.png`). Avoid spaces, non-ASCII characters, or parentheses so packaging across Windows, macOS, Linux, and mobile never trips over case sensitivity or path escaping.",
      },
      {
        type: "h2",
        id: "first-game-step-3",
        text: "Step 3: Register Characters, Image Definitions & Variables",
      },
      {
        type: "p",
        text: "Spend two minutes registering your cast, images, and variables in the left sidebar. From that point on, every node Inspector lets you pick them from dropdowns with zero chance of typos:",
      },
      {
        type: "h3",
        id: "first-game-register-chars",
        text: "1. Create Two Characters in the Characters Panel",
      },
      {
        type: "ul",
        items: [
          "**Character 1 (Eileen)**: Click **New Character**, set variable ID to `e`, display name to `Eileen`, keep dialogue kind as `ADV`, set name color to `#8ab8ff`, set linked image tag to `eileen`, and save.",
          "**Character 2 (Lucy)**: Click **New Character** again, set variable ID to `l`, display name to `Lucy`, keep dialogue kind as `ADV`, set name color to `#f09c82`, set linked image tag to `lucy`, and save.",
        ],
      },
      {
        type: "h3",
        id: "first-game-register-assets",
        text: "2. Register Images and the Affection Variable",
      },
      {
        type: "ul",
        items: [
          "**Register the background**: Open the **Images** panel, click **New Image**, keep type as Static Image, enter name `bg_rooftop`, choose category `background`, and select `images/bg_rooftop.png` as the source path.",
          "**Register the character sprite**: Create another Static Image named `eileen smile` (note the space: Ren'Py treats the first word `eileen` as the image tag and the second word `smile` as the expression attribute), set category to `character`, and select `images/eileen_smile.png`. If you copied Lucy's sprite as well, register `lucy calm` -> `images/lucy_calm.png` the same way.",
          "**Register the affection variable**: Open the **Variables** panel, create a new variable, leave the store scope blank (creating a standard save-tracked `default` variable), set name to `affection`, and set initial value to `0`.",
        ],
      },
      {
        type: "h2",
        id: "first-game-step-4",
        text: "Step 4: Wire Your First Playable Node Chain",
      },
      {
        type: "p",
        text: "Return to the central `label start` canvas and connect the following chain starting from the existing `Start` node:",
      },
      {
        type: "code",
        lang: "text",
        code: `Start
  └─> [Image] Scene: bg_rooftop
        └─> [Audio] Play Music: audio/rooftop_dusk.ogg
              └─> [Image] Show: eileen smile (Stage position + Slide In preset)
                    └─> [Dialogue 1] Narrator: Sunset paints the school rooftop in warm amber.
                          └─> [Dialogue 2] e (Eileen): Finally after school! The evening breeze feels amazing.
                                └─> [Dialogue 3] l (Lucy): What are you looking at over by the railing?
                                      └─> [Choice] What will you do?
                                            ├─ Branch 1 "Say hello" -> [Python] affection = 1 -> [Dialogue] e: Warm reply -> [Flow] Return
                                            └─ Branch 2 "Stay quiet" -> [Dialogue] Narrator: Quiet sunset -> [Flow] Return`,
      },
      {
        type: "steps",
        items: [
          {
            title: "Add the background (Scene) and music (Play BGM)",
            text: "Open the lower-right `+` dock and add an **Image** block. In the Inspector, set mode to **`scene`**, pick **`bg_rooftop`**, and drag a wire from `Start`'s right output port to its left input port. Next, add an **Audio** block, set action to **`play`**, channel to **`music`**, file to `audio/rooftop_dusk.ogg`, fade-in duration to `1.0`, and wire it after the background block.",
          },
          {
            title: "Stage Eileen with 16:9 positioning and the Slide In preset",
            text: "Add a second **Image** block wired after the Audio block, set mode to **`show`**, and pick **`eileen smile`**. Click **Edit on 16:9 Stage** in the Inspector to launch Stage Director: drag Eileen near the left third of the frame (around `xpos 0.34, ypos 1.0`, bottom-center anchor `xanchor 0.5, yanchor 1.0`), choose **Slide In** from the right-hand motion preset dropdown, preview the smooth entrance with the play button, and save back to the canvas.",
          },
          {
            title: "Connect 3 opening dialogue lines",
            text: "Add 3 **Dialogue** blocks in sequence: leave Speaker blank (Narrator) on line 1 with `Sunset paints the school rooftop in warm amber.`; set Speaker to `e` (Eileen) on line 2 with `Finally after school! The evening breeze feels amazing.`; set Speaker to `l` (Lucy) on line 3 with `What are you looking at over by the railing?`. Glance at the lower-left 16:9 PiP stage to see the full scene composition and dialogue box live.",
          },
          {
            title: "Add a two-way Choice (Menu) node",
            text: "Wire a **Choice** block after Dialogue 3. Set the prompt to `Seeing Eileen smile, what do you do?` and add two choices: **`Say hello`** and **`Stay quiet`**. Notice that two separate output ports now appear on the right side of the Choice block.",
          },
          {
            title: "Fill out both branches and converge into Return",
            text: "From the `Say hello` output port, wire a **Python** block containing the single line `affection = 1`, followed by a happy reply Dialogue block from `e`. From the `Stay quiet` output port, wire a single Narrator dialogue block. Finally, add one **Flow** block set to **`return`**, and connect the tail of both branches into that shared `Return` block.",
          },
        ],
      },
      {
        type: "h3",
        id: "first-game-split-stage-dialogue",
        text: "WYSIWYG Breakdown 1: Background, Music, Stage Slide-In & Dialogue",
      },
      {
        type: "split",
        actionTitle: "Visual Authoring Summary (First Half)",
        codeTitle: "Compiled Standard Ren'Py Script",
        actionText: "Wiring `Scene`, `Audio`, `Show` (with stage placement and Slide In), and 3 `Dialogue` blocks automatically emits a dedicated `transform` alongside clean story statements:",
        actionItems: [
          "`Image (scene)` clears prior layers and switches to `bg_rooftop`.",
          "`Audio (play music)` outputs a standard music statement with `fadein 1.0`.",
          "Applying the `Slide In` preset on the 16:9 Stage generates a reusable ATL transform and attaches it via `show eileen smile at ...`.",
          "Leaving Speaker empty emits narration; selecting character IDs `e` or `l` prefixes the line with that speaker.",
        ],
        code: `# 01_ve_definitions.rpy (auto-generated slide-in transform)
transform ve_eileen_slide_in:
    xpos 0.24
    ypos 1.0
    xanchor 0.5
    yanchor 1.0
    alpha 0.0
    easeout_cubic 0.45 xpos 0.34 ypos 1.0 alpha 1.0

# 10_ve_story_start.rpy (opening scene excerpt)
label start:
    scene bg_rooftop
    play music "audio/rooftop_dusk.ogg" fadein 1.0
    show eileen smile at ve_eileen_slide_in
    "Sunset paints the school rooftop in warm amber."
    e "Finally after school! The evening breeze feels amazing."
    l "What are you looking at over by the railing?"`,
      },
      {
        type: "h3",
        id: "first-game-split-menu",
        text: "WYSIWYG Breakdown 2: Two-Choice Menu & Affection Assignment",
      },
      {
        type: "split",
        actionTitle: "Visual Branching Summary",
        codeTitle: "Compiled Standard Ren'Py Script",
        actionText: "A `Choice` block splits execution into two visual paths, sets `affection = 1` on the first branch, and merges both paths into a single `Flow (Return)` block:",
        actionItems: [
          "Each output port on the Choice block compiles into a neatly indented option under `menu:`.",
          "The variable assignment on branch 1 compiles to `$ affection = 1` (paired with `default affection = 0` automatically generated in `00_ve_settings.rpy`).",
          "Merging both branches into the shared `Return` block emits `return`, cleanly exiting back to the game's main menu.",
        ],
        code: `    menu:
        "Seeing Eileen smile, what do you do?"

        "Say hello":
            $ affection = 1
            e "Oh, you came up for the breeze too! Let's hang out again after class tomorrow!"

        "Stay quiet":
            "You offer a quiet nod and watch the sunset fade together in comfortable silence."

    return`,
      },
      {
        type: "h2",
        id: "first-game-step-5",
        text: "Step 5: Export .rpy, Pass Real Engine Lint & Playtest",
      },
      {
        type: "steps",
        items: [
          {
            title: "Save draft and export standard scripts",
            text: "Press [[Ctrl+S]] to save your draft, then click **Export .rpy** in the topbar. Because a freshly created Ren'Py template ships with a placeholder `game/script.rpy` that also defines `label start:`, confirm the legacy script takeover prompt if it appears so Visual Editor cleanly owns the entry point.",
          },
          {
            title: "Click Check and verify 0 errors",
            text: "Click **Check** in the topbar and wait 2 to 3 seconds for the native Ren'Py lint report. A green **0 errors** result confirms every image path, variable reference, and indentation block is 100% valid.",
          },
          {
            title: "Click Run and play your finished scene",
            text: "Click **Run** in the topbar to launch the real Ren'Py game window. Click **Start** on the title screen, watch Eileen glide onto the rooftop over your dusk BGM, and play through both the `Say hello` and `Stay quiet` branches.",
          },
        ],
      },
      {
        type: "h2",
        id: "first-game-troubleshooting",
        text: "First-Project Troubleshooting Checklist",
      },
      {
        type: "p",
        text: "If your first playtest does not behave as expected, run through these 5 quick checks to resolve 95% of beginner snags in under a minute:",
      },
      {
        type: "table",
        headers: ["Symptom", "Most Likely Cause", "Quick Fix"],
        rows: [
          [
            "An image does not appear or Ren'Py reports a missing image",
            "The file was not placed in `game/images/`, the `sourcePath` spelling or case differs from disk, or the `Image` block mode was accidentally set to `hide`.",
            "Confirm a crisp thumbnail appears in the left **Images** panel, then verify the `Image` block mode (`scene` for backgrounds, `show` for sprites) and exact image name.",
          ],
          [
            "Clicking Start returns immediately to the title screen, or later lines never play",
            "A **missing wire** broke the chain on the canvas. Only nodes reachable by wires from `Start` are compiled in sequence; disconnected nodes are ignored.",
            "Press [[F]] to inspect the entire graph and make sure every Bezier connection from `Start` to `Return` (including every choice branch) is connected.",
          ],
          [
            "Edited lines in the browser do not show up when launching from the Ren'Py launcher",
            "You clicked **Save** ([[Ctrl+S]]) without clicking **Export .rpy**. Saving updates only `visual_editor/project.json` and leaves `game/ve_generated/` untouched.",
            "Click **Export .rpy** before launching externally from the Ren'Py launcher, or click **Run** in the workbench topbar (which auto-saves and exports first).",
          ],
          [
            "Check reports `label start is defined twice`",
            "Both the template's original `game/script.rpy` and the newly exported `game/ve_generated/10_ve_story_start.rpy` define `label start:`.",
            "Confirm legacy script takeover in the **Project** sidebar panel, or delete/rename the old `game/script.rpy` and its `.rpyc` cache and re-run **Check**.",
          ],
          [
            "The Play Music node is wired, but no music plays in-game",
            "The file is outside `game/audio/`, the path omits the `audio/` prefix, or in-game Preferences music volume is muted.",
            "Audition the track in the left **Audio** panel first to confirm the file works, re-select it from the node's dropdown, and re-export.",
          ],
        ],
      },
    ],
  },

  {
    id: "import-showcase",
    navTitle: "4. Showcase Project & Importing Existing Games",
    title: "Dissecting the Built-In Showcase & Importing Existing Projects",
    lead: "One of the fastest ways to master every v1.0.0 feature is to dissect the built-in `visual_editor_showcase` project. If you already maintain a handwritten Ren'Py game or an older v0.6 visual project, this chapter also shows how to import, selectively take over legacy files, and upgrade cleanly without risking existing work.",
    blocks: [
      {
        type: "h2",
        id: "import-showcase-overview",
        text: "Inside the Official Showcase Project (visual_editor_showcase)",
      },
      {
        type: "p",
        text: "The Standalone Full Build root (and `examples/visual_editor_showcase/` in the source repository) includes a compact, feature-packed playable demo. Select it in the Ren'Py launcher and click **Launch Project** once to watch the live performance end to end, then click **Visual Editor** to inspect the exact graph behind every effect.",
      },
      {
        type: "p",
        text: "Start by noticing how cleanly its multi-file export splits responsibilities under `game/ve_generated/`:",
      },
      {
        type: "ul",
        items: [
          "`game/ve_generated/00_ve_settings.rpy`: Declares the cross-playthrough persistent flag `default persistent.saw_showcase_ending = False` alongside the regular variable `default showcase_mood = \"dusk\"`.",
          "`game/ve_generated/01_ve_definitions.rpy`: Registers 4 images (`bg_rooftop`, `eileen smile`, `eileen surprised`, `lucy calm`), 4 characters across distinct narrative modes (ADV Eileen `e`, speech-bubble Eileen `eb` with `kind=bubble, retain=True`, ADV Lucy `l`, and full-screen NVL narrator `n` with `kind=nvl`), plus the stage keyframe transform `transform ve_rooftop_enter`.",
          "`game/ve_generated/02_ve_gui.rpy`: Defines the custom HUD overlay `screen status_hud()`, dynamically displaying a header and the live `[showcase_mood]` variable in the top-left corner.",
          "`game/ve_generated/10_ve_story_splashscreen.rpy`: Pairs with `game/presplash.png` to demonstrate a pre-menu startup sequence inside `label splashscreen`.",
          "`game/ve_generated/10_ve_story_start.rpy`: Drives the main `label start` showcase flow, annotating each generated block with `# @ve:node=label_start:<nodeId>` traceability anchors that map script line numbers directly back to canvas nodes.",
        ],
      },
      {
        type: "h2",
        id: "import-showcase-nodes",
        text: "Node-by-Node Walkthrough & Chapter Cross-Reference",
      },
      {
        type: "p",
        text: "The showcase contains two label graphs: **`label splashscreen`** and **`label start`**. Inside `label splashscreen`, execution flows through `start` -> `splash_bg` (`scene black`) -> `splash_pause_in` (`window hide` + `pause 0.6`) -> `splash_title` (typewriter title `{cps=26}Ren'Py Visual Editor Showcase{/cps}`) -> `splash_return`. The table below maps every standout node across both graphs to its generated Ren'Py syntax and dedicated tutorial chapter:",
      },
      {
        type: "table",
        headers: ["Label / Node ID", "Feature Demonstrated", "Core Ren'Py Output", "Recommended Chapter"],
        rows: [
          [
            "`splashscreen` + `presplash.png`",
            "Cold-start presplash image + `0.6s` dark pause with hidden dialogue box + paced typewriter title",
            "`scene black` / `window hide` / `pause 0.6` / `\"{cps=26}...{/cps}\"`",
            "[Chapter 10: Camera & Splashscreen](#/stage-camera-splash)",
          ],
          [
            "`start` -> `n_bg` (`bg_rooftop`)",
            "Switches to the 16:9 dusk rooftop backdrop and clears prior scene layers",
            "`scene bg_rooftop`",
            "[Chapter 8: 16:9 Stage Positioning](#/stage-positioning)",
          ],
          [
            "`n_hud` (`status_hud`)",
            "Displays a custom HUD overlay mid-scene that tracks `[showcase_mood]` live",
            "`show screen status_hud` (paired with `hide screen status_hud` before returning)",
            "[Chapter 13: Building Custom Screens](#/gui-custom-screens)",
          ],
          [
            "`n_eileen_show` (`ve_rooftop_enter`)",
            "Positions Eileen at `xpos 0.34, ypos 1.0` in Stage Director and compiles a multi-keyframe fade-in transform",
            "`show eileen smile at ve_rooftop_enter`",
            "[Chapter 9: ATL Keyframe Motion](#/stage-atl)",
          ],
          [
            "`n_audio_reverb` & `n_audio_clear`",
            "Attaches a live `Reverb(0.65)` audio filter to the `music` channel, then clears it back to dry audio",
            "`$ renpy.music.set_audio_filter(\"music\", renpy.audio.filter.Reverb(0.65), replace=True)` and `None` clear",
            "[Chapter 7: Assets & Audio Filters](#/resources-productivity)",
          ],
          [
            "`n_bubble` (`eb` character)",
            "Comic speech bubble mode: visually drags bubble bounds `(720, 140, 520, 180)` and `bottom_left` tail on the 16:9 stage",
            "`$ bubble.tag_properties[\"eileen\"] = ...` + `eb \"...\" id ve_bubble_label_start_n_bubble`",
            "[Chapter 5: Dialogue & Narrative Modes](#/dialogue-narrative)",
          ],
          [
            "`n_lucy_show` + `n_multiple`",
            "Brings Lucy onto the right side, then has Eileen and Lucy speak simultaneously via `multiple=2` in both preview and engine",
            "`e \"...\" (multiple=2)` and `l \"...\" (multiple=2)`",
            "[Chapter 5: Dialogue & Narrative Modes](#/dialogue-narrative)",
          ],
          [
            "`n_nvl_1` & `n_nvl_2`",
            "Switches to full-screen NVL prose with automatic `before` and `after` screen clears",
            "`nvl clear` + `n \"...\"`",
            "[Chapter 5: Dialogue & Narrative Modes](#/dialogue-narrative)",
          ],
          [
            "`n_choice` (`persistent.*`)",
            "Two-way branch: option 1 records `persistent.saw_showcase_ending = True` across playthroughs; option 2 loops via `jump start`",
            "`menu:` + `$ persistent.saw_showcase_ending = True` / `jump start`",
            "[Chapter 6: Branching & Variables](#/logic-variables)",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "Hidden Gem: # @ve:node=... Traceability Comments",
        text: "Open `examples/visual_editor_showcase/game/ve_generated/10_ve_story_start.rpy` and you will notice annotations like `# @ve:node=label_start:n_bubble` above each block. Keep them intact: those markers power **Check (Lint)** one-click jumps straight back to the faulty node and enable right-click **Play from this node**.",
      },
      {
        type: "h2",
        id: "import-showcase-existing",
        text: "Non-Destructive Import of Handwritten Ren'Py Projects",
      },
      {
        type: "p",
        text: "Already halfway through a handwritten Ren'Py game? You never have to start over. Open your project inside a Visual Editor-enabled launcher and click **Visual Editor**. When the bridge sees that `visual_editor/project.json` does not exist yet, it automatically runs a read-only import scan.",
      },
      {
        type: "h3",
        id: "import-showcase-auto-parse",
        text: "What the Importer Extracts on First Open",
      },
      {
        type: "table",
        headers: ["Scanned Source", "Automatically Extracted Symbols", "How It Appears in Visual Editor"],
        rows: [
          [
            "`game/options.rpy`",
            "Project configuration (`config.*`), default preferences (`preferences.*`), and custom `store` variables",
            "Populates the GUI and project settings model while preserving your existing window title, version, audio, and build configuration.",
          ],
          [
            "`game/gui.rpy`",
            "All `gui.*` color, font, size, and spacing tokens, plus `gui.preference` and style rules",
            "Loads seamlessly into the unified GUI Studio so you immediately inherit your project's palette and typography (see [Chapter 11](#/gui-theming)).",
          ],
          [
            "`game/screens.rpy`",
            "Existing `screen` definitions and `style` declarations",
            "Imported as inspectable and take-over-ready UI blueprints so you do not have to rebuild existing screens from scratch.",
          ],
          [
            "Other handwritten `.rpy` files under `game/`",
            "Scans existing `Character`, `label`, `image`, and `transform` symbols across your codebase",
            "Surfaces them directly inside Inspector dropdowns. Visual nodes can speak with legacy characters and use `Flow (Jump / Call)` to reach handwritten `label` targets.",
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "Read-Only Analysis: Your Existing Code Stays Untouched",
        text: "Opening a legacy project for the first time reads your `.rpy` files into memory to build an initial visual preview **without modifying or deleting any file on disk**. Disk changes happen only when you explicitly click **Save**, **Export .rpy**, or a takeover action.",
      },
      {
        type: "h3",
        id: "import-showcase-takeover",
        text: "Legacy GUI / Script Takeover & Automatic Backup Safety Net",
      },
      {
        type: "p",
        text: "Handwritten `.rpy` scripts and Visual Editor's `game/ve_generated/` directory can coexist indefinitely as long as they do not define duplicate `label` or `screen` names. When you decide to hand full management of `options.rpy`, `gui.rpy`, and `screens.rpy` to GUI Studio, or transfer ownership of `label start:` to the node canvas, the legacy duplicates must be cleared so Ren'Py does not report duplicate definitions. The editor enforces a strict **back up first, take over second** safeguard:",
      },
      {
        type: "ul",
        items: [
          "**Take Over Legacy GUI Files**: Triggering and confirming this action in the left **Project** panel first copies `game/options.rpy`, `game/gui.rpy`, `game/screens.rpy`, and their matching `.rpyc` files into **`visual_editor/backups/takeover_<hash>/`** (preserving relative paths and recording the backup path and manifest inside `project.json` under `meta.legacyGuiTakeover`). Only after the backup succeeds does the bridge remove the legacy files and refresh generated scripts.",
          "**Take Over Legacy Main Script (`game/script.rpy`)**: When a conflicting `game/script.rpy` (and `game/script.rpyc`) is detected, the editor prompts for confirmation before removing the conflicting entry file and recording the action in `meta.legacyScriptTakeover`. If your old `script.rpy` holds substantial handwritten scenes, move those scenes into a dedicated file such as `game/legacy_ch1.rpy` and commit to Git before transferring `label start:` to the visual canvas.",
        ],
      },
      {
        type: "p",
        text: "If you ever want to revert a legacy GUI takeover, copy the original `.rpy` sources back from `visual_editor/backups/takeover_<hash>/` into `game/` and clear any stale `.rpyc` caches:",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# Example: Restore original GUI sources from the latest takeover backup snapshot
cd X:\\MyLegacyGame
$backupDir = Get-ChildItem .\\visual_editor\\backups -Directory -Filter "takeover_*" |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1

# Copy original options.rpy, gui.rpy, and screens.rpy back into game/
Copy-Item "$($backupDir.FullName)\\game\\*.rpy" .\\game\\ -Force
# Clear stale .rpyc caches so Ren'Py recompiles on next launch
Remove-Item .\\game\\options.rpyc, .\\game\\gui.rpyc, .\\game\\screens.rpyc -ErrorAction SilentlyContinue`,
      },
      {
        type: "h2",
        id: "import-showcase-v06-upgrade",
        text: "Smooth Upgrade from v0.6 Single-File Projects to v1.0.0 (Schema v2)",
      },
      {
        type: "p",
        text: "Earlier releases such as v0.6 compiled projects into a single `game/generated_visual_editor.rpy` file. In v1.0.0, the bridge provides **zero-breakage backward compatibility** alongside an optional one-switch migration to the modular multi-file layout:",
      },
      {
        type: "table",
        headers: ["Export Layout (`exportLayout`)", "Output Location", "v1.0.0 Default Behavior", "Best Suited For"],
        rows: [
          [
            "**Single-File (`single_file`)**",
            "`game/generated_visual_editor.rpy`",
            "When opening an existing project that already contains `visual_editor/project.json` and `game/generated_visual_editor.rpy`, the bridge **automatically stays** in `single_file` mode to avoid disrupting established workflows.",
            "Projects close to launch that want v1.0 editor improvements without changing directory layout.",
          ],
          [
            "**Multi-File (`multi_file`)**",
            "`game/ve_generated/` (`00_ve_settings.rpy`, `01_ve_definitions.rpy`, `02_ve_gui.rpy`, `10_ve_story_<label>.rpy`)",
            "Enabled by default for all **new projects**; existing projects can opt in at any time after taking a backup.",
            "Long-running productions, multi-person Git workflows, and clean separation of settings, definitions, GUI, and per-label story scripts.",
          ],
        ],
      },
      {
        type: "steps",
        items: [
          {
            title: "Back up your project and open it in v1.0.0",
            text: "Commit your current state in Git (or copy the project folder as a backup). Open the project in the v1.0.0 launcher and click **Visual Editor**. Your existing `visual_editor/project.json` loads directly and upgrades cleanly to **`\"schemaVersion\": 2`** on the next save while preserving all nodes, characters, and stage positions.",
          },
          {
            title: "Decide between staying single-file or adopting `game/ve_generated/`",
            text: "To keep single-file output, simply keep editing, saving, and exporting as usual (`game/generated_visual_editor.rpy` continues to update normally). To adopt the recommended modular structure, switch export layout to **Multi-File (`multi_file`)** under **Settings / Project** (or ensure `meta.exportLayout` is set to `\"multi_file\"` in `project.json`).",
          },
          {
            title: "Export and remove the old single file to prevent conflicts",
            text: "Click **Export .rpy** in the topbar, verify that `game/ve_generated/` now holds the split script set, and move the legacy `game/generated_visual_editor.rpy` and `game/generated_visual_editor.rpyc` out of `game/` so no duplicate definitions remain.",
          },
          {
            title: "Validate with real-engine Lint and playtest",
            text: "Click **Check** in the topbar, confirm **0 errors**, and click **Run** to verify everything plays smoothly under the v1.0.0 multi-file architecture (see [Chapter 14](#/export-i18n)).",
          },
        ],
      },
      {
        type: "faq",
        items: [
          {
            q: "After upgrading to Schema v2, can legacy single-file projects still use Speech Bubbles, multiple=2, and audio filters?",
            a: "Yes. Whether you remain on `single_file` or migrate to `multi_file`, upgrading to v1.0.0 unlocks every new capability, including Speech Bubbles, `multiple=2`, NVL, AudioFilter nodes, ATL keyframes, and custom screens.",
          },
          {
            q: "Will Visual Editor touch or delete my handwritten battle mini-game in game/battle.rpy?",
            a: "Never. Visual Editor manages only its own generated target (`game/ve_generated/` or legacy `game/generated_visual_editor.rpy`). Your handwritten `game/battle.rpy` remains untouched, and you can even invoke its labels directly from the canvas via `Flow (Call)`.",
          },
          {
            q: "Can I clone visual_editor_showcase and turn it directly into my own game?",
            a: "Absolutely. Duplicate the `visual_editor_showcase` folder, rename the copy for your project, then swap in your own art, add or remove label graphs, and re-theme the GUI to reuse its ready-made splashscreen, HUD, bubble, and NVL patterns right away.",
          },
        ],
      },
    ],
  }
);
