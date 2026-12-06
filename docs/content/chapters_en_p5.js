window.MANUAL_CHAPTERS["en"].push(
  {
    id: "export-i18n",
    navTitle: "14. Export, Coexistence & Localization",
    title: "Multi-File Export Architecture, Handwritten .rpy Coexistence & Localization",
    lead: "Ren'Py Visual Editor follows a Visual-First, Code-Native philosophy: every canvas node, stage performance, and GUI screen compiles with zero lock-in into clean, standard Ren'Py 8.5.2 `.rpy` scripts. This chapter breaks down the multi-file export layout, the three-phase `init offset` startup sequence, hybrid workflows with handwritten `.rpy` and Python modules, and end-to-end multilingual publishing.",
    blocks: [
      {
        type: "h2",
        id: "export-i18n-multifile-anatomy",
        text: "Multi-File Export Architecture (game/ve_generated/)",
      },
      {
        type: "p",
        text: "Starting in v0.7, Visual Editor uses an isolated **multi-file export architecture** by default. Your visual project state lives in a single source of truth at `visual_editor/project.json` (Schema v2) in the project root. Whenever you click **Export to .rpy**, **Check**, or **Run** in the top bar, the editor compiles all story graphs and interfaces into the managed `game/ve_generated/` directory, using numeric prefixes to enforce Ren'Py's script discovery and initialization order.",
      },
      {
        type: "table",
        headers: ["Generated File Path", "Core Responsibility & Contents", "Collaboration & Architecture Value"],
        rows: [
          [
            "`game/ve_generated/00_ve_settings.rpy`",
            "Global `default` variables, cross-playthrough `default persistent.*` variables, base project settings, audio configuration, and keymap bindings.",
            "Declares shared global state up front so every downstream story file and handwritten module can read safe defaults.",
          ],
          [
            "`game/ve_generated/01_ve_definitions.rpy`",
            "`image`, `layeredimage`, and `Live2D` declarations; `define` characters (including `kind=nvl`, `kind=bubble`, and `retain=True`); reusable `transform` animations; audio macros; and achievement registrations.",
            "Centralizes all cast, visual, and motion assets in a clean, readable definitions file.",
          ],
          [
            "`game/ve_generated/02_ve_gui.rpy`",
            "Unified GUI Studio output: `gui.init`, palette and typography variables, custom `style` rules, overrides for all 10 official screens, custom `screen` definitions, mouse cursors, shaders, music rooms, and galleries.",
            "Strictly segmented by `init offset = -2 / -1 / 0` to apply theme overrides without breaking native project structure.",
          ],
          [
            "`game/ve_generated/10_ve_story_start.rpy`",
            "Compiled output for the primary `label start:` graph (plus a dedicated `10_ve_story_splashscreen.rpy` when splashscreen staging is enabled).",
            "Main entry script with `# @ve:node=...` anchor comments emitted above every node block for exact Lint navigation.",
          ],
          [
            "`game/ve_generated/10_ve_story_<label>.rpy`",
            "One dedicated script file per child label graph, named after its label (for example, `10_ve_story_chapter_2.rpy` or `10_ve_story_ending_true.rpy`).",
            "Physically separates chapters and endings so Git diffs stay small and teammates editing different scenes rarely conflict.",
          ],
          [
            "`game/ve_generated/.ve_manifest.json`",
            "Managed export manifest recording `schemaVersion: 2`, `layout: \"multi_file\"`, and the exact relative paths generated in the latest export.",
            "Drives incremental diffing and automatic stale file cleanup in the local bridge so orphaned scripts never linger.",
          ],
        ],
      },
      {
        type: "h3",
        id: "export-i18n-stale-cleanup",
        text: "Automatic Stale File Cleanup After Renaming or Deleting Labels",
      },
      {
        type: "p",
        text: "In handwritten Ren'Py projects, deleting or renaming a `.rpy` file while forgetting its compiled `.rpyc` cache often triggers duplicate ghost-label errors or leaves old scenes executing at runtime. Visual Editor prevents this through `.ve_manifest.json`:",
      },
      {
        type: "ul",
        items: [
          "**Diff-Based Automatic Cleanup**: On every multi-file export, the bridge compares the new file list against the previous `.ve_manifest.json` and safely deletes any retired managed `.rpy` file along with its matching `.rpyc` bytecode cache.",
          "**Strict Managed Boundary**: Automatic deletion applies exclusively to paths recorded in `.ve_manifest.json` inside `game/ve_generated/`. Handwritten scripts in `game/` or your own subdirectories are never touched.",
          "**Seamless Legacy Single-File Migration**: When an older project using the single-file `game/generated_visual_editor.rpy` switches to multi-file export for the first time, the bridge backs up the legacy file into `visual_editor/backups/layout_switch_*` before removing the old `.rpy` and `.rpyc` files, preventing label collisions.",
        ],
      },
      {
        type: "code",
        lang: "json",
        code: `{
  "schemaVersion": 2,
  "layout": "multi_file",
  "files": [
    "00_ve_settings.rpy",
    "01_ve_definitions.rpy",
    "02_ve_gui.rpy",
    "10_ve_story_splashscreen.rpy",
    "10_ve_story_start.rpy",
    "10_ve_story_chapter_1.rpy"
  ]
}`,
      },
      {
        type: "callout",
        variant: "warn",
        title: "Never Edit Files Inside game/ve_generated/ Directly",
        text: "`game/ve_generated/` is a pure build output directory. The next time you click **Export to .rpy**, **Check**, or **Run** in Visual Editor, every managed file inside it is regenerated from `visual_editor/project.json`. Always place handwritten scripts and custom Python modules outside `game/ve_generated/`.",
      },
      {
        type: "h2",
        id: "export-i18n-init-offset",
        text: "Inside 02_ve_gui.rpy: Why init offset = -2 / -1 / 0 Matters",
      },
      {
        type: "p",
        text: "At launch, Ren'Py executes `init` blocks in ascending priority order. In a standard Ren'Py project, `game/gui.rpy` runs at `init offset = -2`, `game/screens.rpy` runs at `init offset = -1`, and normal `config.*` settings and story definitions run at `init offset = 0`. If the visual exporter left `define gui.accent_color` at offset `0`, every `style` and `screen` already evaluated at `-1` would miss your updated colors completely.",
      },
      {
        type: "p",
        text: "To align with Ren'Py's engine startup sequence, Visual Editor v1.0 automatically splits `02_ve_gui.rpy` into three ordered initialization phases:",
      },
      {
        type: "table",
        headers: ["Init Phase", "Emitted Statements", "Why This Phase Is Required"],
        rows: [
          [
            "`init offset = -2`",
            "`gui.init(width, height)` (wrapped in a resolution-change guard), all `define gui.*` palette, typography, sizing, and border variables, plus `gui.preference(...)`.",
            "Guarantees that theme colors, fonts, nine-slice margins, and base canvas dimensions are active before stock `screens.rpy` and custom styles evaluate at `-1`.",
          ],
          [
            "`init offset = -1`",
            "All custom `style` declarations, overrides for the 10 official screens, and every custom `screen` authored in Unified GUI Studio.",
            "Evaluates right after `-2` so Screen Language statements can reference up-to-date `gui.*` colors, font sizes, and `Borders(...)` values directly.",
          ],
          [
            "`init offset = 0`",
            "`config.*`, `preferences.*`, custom `store` defaults, Python UI helper classes (`Action`, `BarValue`, `InputValue`, `Displayable`), mouse cursors, custom shaders, music rooms, and galleries.",
            "Runs after screen registration finishes and before the game loop begins, ensuring custom Python classes, shaders, and extension systems can safely inspect initialized GUI resources.",
          ],
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# This file was generated by Ren'Py Visual Editor.
# --- GUI ---
init offset = -2

init python:
    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1920, 1080):
        gui.init(1920, 1080)

define gui.accent_color = u'#e55442'
define gui.text_font = "fonts/SourceHanSansCN-Regular.otf"
define gui.textbox_height = 278

init offset = -1

style say_label is default:
    bold True
    outlines [ (2, "#111927", 0, 0) ]

screen status_hud():
    tag hud
    modal False
    zorder 50
    frame:
        xpos 36
        ypos 32
        padding (20, 12)
        background Solid("#111927cc")
        hbox:
            spacing 16
            text _("Visual Editor Showcase") size 22 color "#8ab8ff"
            text _("Mood: [showcase_mood]") size 22 color "#dce6f7"

init offset = 0

define config.window = "auto"
default preferences.text_cps = 42`,
      },
      {
        type: "h3",
        id: "export-i18n-zero-lint-gui",
        text: "Zero-Lint-Warning Screen Code Guardrails",
      },
      {
        type: "p",
        text: "Ren'Py 8.5.2 enforces strict `lint` rules on Screen Language syntax. Visual Editor builds three silent guardrails into its generator so `02_ve_gui.rpy` passes clean checks out of the box:",
      },
      {
        type: "ul",
        items: [
          "**Preserve Stock `screen confirm` Unless Legacy GUI Files Are Taken Over**: When you only tweak theme colors or add a custom HUD while keeping the project's original `game/screens.rpy`, the exporter does not emit a duplicate `screen confirm` that would shadow the native quit/overwrite dialog. A standard fallback confirm screen is emitted only after you run **Take Over Legacy GUI Files** and no `confirm` or `yesno_prompt` screen exists in the project.",
          "**Always Emit Unquoted `tag menu`**: Ren'Py Screen Language expects a bare identifier after `tag` (such as `tag menu`); writing `tag \"menu\"` triggers a parse error. The exporter automatically strips stray quotes and sanitizes invalid characters.",
          "**Always Emit Parenthesized Screen Signatures (`screen foo():`)**: Modern Ren'Py `lint` warns on legacy parameterless declarations such as `screen status_hud:`. Every screen emitted by Visual Editor uses an explicit parameter list (`screen status_hud():`), keeping builds warning-free.",
        ],
      },
      {
        type: "h2",
        id: "export-i18n-coexistence",
        text: "Coexisting Cleanly with Handwritten .rpy Scripts & Python Modules",
      },
      {
        type: "p",
        text: "For mid-sized and commercial titles, the fastest production model is **hybrid authoring**: build 80% of daily dialogue, branching, sprite staging, ATL camera motion, and standard UI in Visual Editor, while keeping bespoke stat schedulers, turn-based combat, minigames, or third-party Python libraries in separate handwritten `.rpy` files. Both layers share the exact same Ren'Py store and interoperate natively without any bridge plugin.",
      },
      {
        type: "ul",
        items: [
          "**Physical Directory Isolation**: Name handwritten scripts `game/custom_*.rpy` (for example, `game/custom_shop.rpy` or `game/custom_battle.rpy`) or place them under `game/custom/`, completely separate from `game/ve_generated/`.",
          "**Calling Handwritten Logic from Visual Nodes**: Point **Jump** or **Call** nodes directly at handwritten labels (such as `custom_shop_loop`), use **Screen** nodes to `show screen` or `call screen` handwritten screens, and call functions or classes defined in `init python:` from **Python** nodes.",
          "**Calling Back into Visual Graphs & Variables**: Variables created in the visual **Variables** panel (such as `default gold = 100` or `default persistent.saw_showcase_ending = False`) are native Ren'Py variables. Handwritten scripts can read and mutate them directly, `return` control back to the visual node chain, or `jump ending_rich` straight into a visual ending graph.",
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Workbench Setup (Main Story)",
        codeTitle: "Handwritten game/custom_shop.rpy + Generated Story Script",
        actionText: "Consider an item shop driven by handwritten Python logic. Wiring a complete round-trip inside Visual Editor takes just 4 steps:",
        actionItems: [
          "In the left **Variables** panel, add a regular variable `gold = 120` and a persistent variable `persistent.unlocked_vip = False` (exported to `00_ve_settings.rpy`).",
          "Inside `start`, place a **Screen** node to show `status_hud`, followed by a **Call** node targeting the handwritten label `custom_shop_loop`.",
          "Connect a **Condition** node after the Call node with the expression `gold >= 50 and persistent.unlocked_vip`.",
          "Wire the true branch to the visual child label `vip_afterparty` and the false branch to a standard dialogue node.",
        ],
        code: `# === Handwritten file: game/custom_shop.rpy ===
init python:
    def apply_vip_discount(price):
        return int(price * 0.8) if persistent.unlocked_vip else price

label custom_shop_loop:
    # Read and update gold and persistent.* declared in the Variables panel
    $ cost = apply_vip_discount(60)
    menu:
        "Buy commemorative badge ([cost] gold, balance: [gold])" if gold >= cost:
            $ gold -= cost
            $ persistent.unlocked_vip = True
            "Shopkeeper" "Thank you for your patronage. You are now a VIP member!"
        "Leave the shop for now":
            pass
    # Return to the next node after Call in the visual graph
    return

# === Generated file: game/ve_generated/10_ve_story_start.rpy ===
label start:
    # @ve:node=label_start:n_hud
    show screen status_hud
    # @ve:node=label_start:n_call_shop
    call custom_shop_loop
    # @ve:node=label_start:n_branch
    if gold >= 50 and persistent.unlocked_vip:
        jump vip_afterparty
    else:
        e "Let's come back once we have saved up more gold."`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "Advanced Technique: Managed Label Bodies in Existing Handwritten Files",
        text: "If you maintain a large legacy handwritten codebase and prefer not to move certain labels into `game/ve_generated/`, import the existing label and enable **Managed Label Body** takeover. Visual Editor backs up the original file first, then inserts paired managed comment markers inside the target `label`. Subsequent exports rewrite only the lines between those markers, keeping surrounding handwritten comments and script structure intact.",
      },
      {
        type: "h2",
        id: "export-i18n-localization",
        text: "Multilingual Localization & Publishing (Generate Translations)",
      },
      {
        type: "p",
        text: "When shipping English, Chinese, Japanese, or other language editions on Steam, itch.io, or global storefronts, Visual Editor integrates directly with Ren'Py's official translation pipeline. Ren'Py separates localization into two systems: **dialogue translations** (extracted automatically per statement) and **UI/string translations** (which must be marked with `_(\"...\")`).",
      },
      {
        type: "h3",
        id: "export-i18n-auto-wrap",
        text: "Automatic _(\"...\") Wrapping Handled by the Editor",
      },
      {
        type: "ul",
        items: [
          "**Non-Dynamic Character Display Names**: Whenever you create a character in the **Characters** panel without `dynamic=True`, the exporter writes `define e = Character(_(\"Eileen\"), ...)` into `01_ve_definitions.rpy`. Translating the name once in `strings.rpy` updates dialogue boxes, history logs, and speech bubbles across the entire game.",
          "**Smart Exemption for `dynamic=True` Characters**: When `dynamic=True` is enabled for a player-named protagonist, the name field stores a Python variable identifier (such as `\"player_name\"`). The exporter automatically omits `_()` so variable lookup is never broken by translation.",
          "**Input Node Prompts**: Prompts emitted by **Input** nodes (`renpy.input(_(\"Please enter your name:\"), ...)`) are wrapped in `_()` automatically and captured in the string translation table.",
          "**GUI Buttons & Custom Screen Text**: Built-in GUI Studio templates and button labels also emit `_(\"...\")` by default, allowing full menu localization when paired with language-appropriate fonts.",
        ],
      },
      {
        type: "h3",
        id: "export-i18n-workflow",
        text: "5-Step Workflow from Export to Multilingual Verification",
      },
      {
        type: "steps",
        items: [
          {
            title: "Export Scripts and Pass Lint with Zero Errors",
            text: "Click **Export to .rpy** in the Visual Editor top bar, then click **Check** to confirm your multi-file output has no syntax or reference errors. Ren'Py can only extract a complete translation table from scripts that compile cleanly.",
          },
          {
            title: "Run Generate Translations in the Ren'Py Launcher",
            text: "Open your project in the Ren'Py Launcher and click **Generate Translations** in the actions panel. Enter a target language directory name (such as `japanese`, `schinese`, `tchinese`, or `spanish`), check **Generate empty strings for translations**, and confirm.",
          },
          {
            title: "Populate Translation Files Under game/tl/<language>/",
            text: "Open `game/tl/japanese/ve_generated/` (or your chosen language directory). Every chapter's `10_ve_story_*.rpy` mirrors the multi-file structure automatically. Fill in translated dialogue lines in each story file, and translate speaker names, input prompts, and menu labels in `game/tl/<language>/common.rpy` or a dedicated `strings.rpy`.",
          },
          {
            title: "Wire Language Switcher Buttons and Target Fonts",
            text: "In GUI Studio (or the `preferences` screen in `screens.rpy`), add language buttons bound to `Language(None)` (source language) and `Language(\"japanese\")` or `Language(\"schinese\")`. If a target language requires CJK glyphs, declare a dedicated font inside a `translate <lang> style default:` block.",
          },
          {
            title: "Verify Live Switching and Check Text Overflow",
            text: "Launch the game, open Preferences, and switch languages live. Inspect long translated lines for clean wrapping inside dialogue boxes and choice buttons, verify speaker names and `renpy.input` prompts update properly, and confirm `[variable]` interpolations and `{color}` tags remain intact.",
          },
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# Example 1: game/tl/japanese/ve_generated/10_ve_story_start.rpy (dialogue translation)
translate japanese start_a1b2c3d4:
    # e "Welcome to the rooftop. Ready to start today's rehearsal?"
    e "屋上へようこそ。今日のリハーサルを始める準備はできた？"

# Example 2: game/tl/japanese/strings.rpy (auto-captured via _("...") for names, input, and UI)
translate japanese strings:
    old "Eileen"
    new "アイリーン"

    old "Please enter your name:"
    new "名前を入力してください："

    old "Main Menu"
    new "メインメニュー"

# Example 3: Live language switcher buttons inside Preferences
vbox:
    style_prefix "radio"
    label _("Language")
    textbutton "English" action Language(None)
    textbutton "简体中文" action Language("schinese")
    textbutton "日本語" action Language("japanese")`,
      },
      {
        type: "callout",
        variant: "info",
        title: "Keep Interpolation Variables and Text Tags Intact When Translating",
        text: "When source dialogue includes Ren'Py markup such as `[player_name]`, `{b}important{/b}`, or `{w=0.5}`, keep the bracketed variable name verbatim and preserve every matching opening and closing tag pair in the translation. Translating variable identifiers or dropping closing slashes will trigger runtime errors once that locale is selected.",
      },
    ],
  },
  {
    id: "lint-play-build",
    navTitle: "15. Real Lint, Playtesting & Packaging",
    title: "Real-Engine Lint Diagnostics, Node Playtesting & Game Packaging",
    lead: "The biggest hazard in visual tooling is a graph that looks clean on canvas only to fail inside the actual runtime. Ren'Py Visual Editor brings real `renpy.exe lint`, single-node `--warp` playtesting, live GUI previews, and atomic rolling snapshots straight into the workbench, forming a fast edit -> check -> playtest -> package loop.",
    blocks: [
      {
        type: "h2",
        id: "lint-play-build-lint-architecture",
        text: "Real-Engine Lint Pipeline & One-Click Node Jump",
      },
      {
        type: "p",
        text: "Visual Editor's script check is not a lightweight browser regex simulation; it invokes the real Ren'Py 8.5.2 engine for your project. Clicking **Check** in the top toolbar runs the entire diagnostic pipeline in a few seconds:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Auto-Save and Sync Multi-File Scripts",
            text: "The frontend sends `POST /lint` to the local bridge (with `exportBeforeLint: true` by default). The backend atomically writes `visual_editor/project.json` and updates all managed scripts in `game/ve_generated/`.",
          },
          {
            title: "Run Real renpy.exe lint Silently in the Background",
            text: "The bridge launches the real `renpy.exe <project_path> lint` with a hidden window and audio disabled (`RENPY_DISABLE_SOUND=1`), running full lexical parsing, label reachability analysis, image reference checks, text-tag pairing validation, and Screen compilation checks.",
          },
          {
            title: "Map File and Line Diagnostics Back to Canvas Nodes via # @ve:node",
            text: "The exporter writes an anchor comment (`# @ve:node=<graphId>:<nodeId>`) immediately above every node's generated `.rpy` statements. After parsing each `file:line` diagnostic from `lint`, the bridge scans up to 45 lines upward for the nearest anchor to resolve the exact canvas node.",
          },
          {
            title: "Click Locate Node to Jump Straight to the Offending Node",
            text: "In the right-hand **Ren'Py Lint Report** drawer, clicking **Locate Node** on any diagnostic card switches to the target label graph, smoothly pans and centers the problem node, triggers a pulsing highlight border, and opens its Inspector so you can fix it immediately.",
          },
        ],
      },
      {
        type: "figure",
        src: "./assets/guide/lint-jump-drawer.png",
        alt: "The Ren'Py Lint Report drawer sliding in from the right side of Ren'Py Visual Editor, showing a nonexistent jump label error and a Locate Node button",
        caption: "Clicking Check in the top bar opens the right-hand drawer with real renpy.exe lint output. Click Locate Node to switch labels and center the problem node immediately.",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# Generated anchor comments inside game/ve_generated/10_ve_story_start.rpy:
label start:
    # @ve:node=label_start:n_bg
    scene bg_rooftop
    # @ve:node=label_start:n_jump_end
    jump missing_epilogue_scene

# When real renpy.exe lint reports:
#   game/ve_generated/10_ve_story_start.rpy:6 The jump is to nonexistent label 'missing_epilogue_scene'.
# The bridge scans upward to line 5 -> graphId="label_start", nodeId="n_jump_end"
# Clicking "Locate Node" in the drawer selects and centers n_jump_end instantly.`,
      },
      {
        type: "h2",
        id: "lint-play-build-debugging-walkthrough",
        text: "Three High-Frequency Error Walkthroughs",
      },
      {
        type: "p",
        text: "Below are the three real-world errors newcomers and serialized projects hit most often, showing how to pinpoint and resolve each one in under 10 seconds with the Lint drawer. Switch tabs to inspect each walkthrough:",
      },
      {
        type: "tabs",
        id: "lint-walkthrough-tabs",
        tabs: [
          {
            label: "Case 1: Typo in Jump Label",
            blocks: [
              {
                type: "p",
                text: "**Typical Lint Output**: `game/ve_generated/10_ve_story_start.rpy:18 The jump is to nonexistent label 'missing_epilogue_scene'.`",
              },
              {
                type: "p",
                text: "**Common Cause**: A target label name was typed manually in a **Jump** or **Call** node, and the child label was later renamed or misspelled with a missing underscore.",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "Open the Lint Drawer and Click Locate Node",
                    text: "Click **Check** in the top toolbar, then click **Locate Node** on the error card. The canvas jumps directly to the broken Jump node and opens its Inspector.",
                  },
                  {
                    title: "Pick an Existing Label from the Inspector",
                    text: "In the **Target Label** field, replace the typo `missing_epilogue_scene` with the actual project label `epilogue_scene` (or create the missing `epilogue_scene` graph in the left Labels list).",
                  },
                  {
                    title: "Click Re-run Check to Verify a Clean Pass",
                    text: "Without closing the drawer, click **Re-run Check** in the top-right corner and confirm the green confirmation banner **No script errors found by Ren'Py lint.** appears.",
                  },
                ],
              },
            ],
          },
          {
            label: "Case 2: Undefined Image Tag",
            blocks: [
              {
                type: "p",
                text: "**Typical Lint Output**: `game/ve_generated/10_ve_story_start.rpy:9 Image 'eileen angry' is not defined.` or `Could not load image 'images/eileen_angry.png'.`",
              },
              {
                type: "p",
                text: "**Common Cause**: A **Show Image** node references `eileen angry`, while only `eileen smile` is registered in the **Images** panel, or the PNG file was not copied into `game/images/` (or uses mismatched letter casing).",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "Locate the Failing Visual Node",
                    text: "Click **Locate Node** on the Lint card to inspect the exact image tag and attributes configured on the Show or Scene node.",
                  },
                  {
                    title: "Verify Image Definitions and Files on Disk",
                    text: "Open the left **Images** panel to check whether `eileen angry` exists. If it is missing, register it there or drop `game/images/eileen_angry.png` onto the canvas to register it automatically.",
                  },
                  {
                    title: "Normalize the Path and Re-run Lint",
                    text: "Make sure the image file resides inside `game/` with an all-lowercase filename and no stray spaces, then click **Re-run Check** to verify the check passes.",
                  },
                ],
              },
            ],
          },
          {
            label: "Case 3: Python Condition SyntaxError",
            blocks: [
              {
                type: "p",
                text: "**Typical Lint Output**: `File \"game/ve_generated/10_ve_story_chapter_1.rpy\", line 24: SyntaxError: invalid syntax`",
              },
              {
                type: "p",
                text: "**Common Cause**: Using a single assignment `=` instead of equality `==` in a **Condition** or **Python** node (such as `affection = 10`), missing a closing quote, or pasting smart/full-width punctuation.",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "Jump to the Failing Branch or Python Node",
                    text: "Click **Locate Node** in the Lint drawer to highlight and select the exact Condition or Python node.",
                  },
                  {
                    title: "Fix Operators and Use Plain ASCII Punctuation",
                    text: "Verify the expression: equality checks require `==` (for example, `affection == 10`), inequality uses `!=`, and strings must use matching straight ASCII quotes (for example, `showcase_mood == \"dusk\"`).",
                  },
                  {
                    title: "Re-run Check Until Zero Errors Remain",
                    text: "Save and click **Re-run Check**. Because Ren'Py's parser stops at the first syntax error per file, fix each reported issue and re-run until the count drops to 0.",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "Errors in External Handwritten Scripts Are Reported Here Too",
        text: "Because Visual Editor runs a full-project `renpy.exe lint`, any syntax or label error inside handwritten files like `game/custom_*.rpy` also appears in the Lint drawer with its file path, line number, and full diagnostic message (external entries omit the Locate Node button), giving you one unified health view for the entire project.",
      },
      {
        type: "h2",
        id: "lint-play-build-play-vs-warp",
        text: "Full Run, Single-Node Warp (--warp) & Live GUI Preview",
      },
      {
        type: "p",
        text: "When developing a multi-chapter visual novel, clicking through the title screen and skipping to Chapter 10 just to check one line or sprite entrance wastes hours. Visual Editor offers three direct engine launch modes matched to each debugging workflow:",
      },
      {
        type: "table",
        headers: ["Launch Mode", "Entry Point", "Underlying Execution Mechanism", "Best Use Cases"],
        rows: [
          [
            "**Full Run (Run)**",
            "**Run** button in the main workbench top bar",
            "Calls `POST /launch`, saves and exports the latest multi-file scripts, and launches a normal Ren'Py window (`presplash` -> `splashscreen` -> main menu).",
            "Verifying splashscreens, title menus, save/load flows, full-chapter continuity, and end-to-end playthroughs.",
          ],
          [
            "**Play from This Node (--warp)**",
            "Node right-click menu **Play from this node**, floating PiP stage, or **Run in Ren'Py** in fullscreen 16:9 Stage Director",
            "Replays upstream graph context to reconstruct the active background, sprites, and camera state, writes a temporary `game/_ve_stage_preview.rpy`, and launches with `RENPY_SKIP_SPLASHSCREEN=1` and `--warp game/_ve_stage_preview.rpy:<line>`.",
            "Tuning sprite placement, ATL easing keyframes, speech bubble areas, camera zooms, and audio filters deep inside late chapters in a single second.",
          ],
          [
            "**Live GUI Preview**",
            "**Preview in Ren'Py** in the Unified GUI Studio top bar",
            "Generates a temporary preview script tailored to the active screen (`label _ve_gui_preview:` runs `call screen` or showcases say/choice/NVL/confirm states; previewing `main_menu` launches directly to the title screen).",
            "Checking real font rendering, text outlines, nine-slice borders, and interactive HUD controls directly inside Ren'Py.",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "Temporary Preview Scripts and Processes Are Cleaned Up Automatically",
        text: "Temporary `game/_ve_stage_preview.rpy` scripts and their `.rpyc` caches generated by `--warp` or GUI previews are automatically deleted by a background watcher thread as soon as you close the preview window. If you launch a new preview while an older preview window is still open, the bridge cleanly terminates the previous preview process first so your desktop and project stay tidy.",
      },
      {
        type: "h2",
        id: "lint-play-build-distribution",
        text: "Packaging & Multi-Platform Distribution with the Ren'Py Launcher",
      },
      {
        type: "p",
        text: "Once your script, art, audio, GUI, and translations are complete, use the official Ren'Py Launcher to build release packages for Windows, macOS, Linux, Web, or Android/iOS. **The most important step before building is excluding the editor's `visual_editor/` draft folder from player archives** so only your compiled `game/ve_generated/` scripts are packaged.",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# Confirm these build rules inside the build section of game/options.rpy:
init python:
    # 1. Exclude Visual Editor drafts and snapshots so project.json never ships to players
    build.classify('visual_editor/**', None)
    build.classify('game/_ve_stage_preview.rpy*', None)
    build.classify('**~', None)
    build.classify('**.bak', None)
    build.classify('**/.**', None)

    # 2. Pack game assets into archive.rpa (game/ve_generated/*.rpyc is compiled automatically)
    build.classify('game/**.png', 'archive')
    build.classify('game/**.webp', 'archive')
    build.classify('game/**.jpg', 'archive')
    build.classify('game/**.ogg', 'archive')
    build.classify('game/**.opus', 'archive')
    build.classify('game/**.ttf', 'archive')
    build.classify('game/**.otf', 'archive')`,
      },
      {
        type: "steps",
        items: [
          {
            title: "Run a Final Pre-Release Export and Lint Check",
            text: "Click **Export to .rpy** in Visual Editor, then click **Check** to confirm `errorCount` is 0 and all critical warnings have been reviewed.",
          },
          {
            title: "Verify Version Metadata and Exclusion Rules",
            text: "Confirm `config.name`, `config.version`, and `build.name` in `game/options.rpy` reflect your release version, and ensure the `build.classify` rules above exclude `visual_editor/` (dot-prefixed files like `game/ve_generated/.ve_manifest.json` are also excluded automatically by Ren'Py's hidden-file rule).",
          },
          {
            title: "Open Build Distributions in the Ren'Py Launcher",
            text: "Return to the Ren'Py Launcher, select your project, and click **Build Distributions**. Ren'Py automatically compiles `game/ve_generated/*.rpy` into optimized `.rpyc` bytecode.",
          },
          {
            title: "Select Target Platforms and Build",
            text: "Check the packages you need, such as **PC: Windows and Linux**, **Macintosh**, or **Market Builds** (standalone packages for Steam or itch.io), then click **Build**.",
          },
          {
            title: "Extract and Smoke-Test in a Clean Directory",
            text: "Open `<project>-<version>-dists/`, extract the release archive into a brand-new folder outside your source tree, and verify splashscreens, main menu, custom HUDs, audio, save/load slots, and language switching with zero missing-asset or case-sensitivity errors.",
          },
        ],
      },
      {
        type: "h2",
        id: "lint-play-build-atomic-snapshots",
        text: "Data Safety Net: Atomic Writes & Rolling Snapshot Recovery",
      },
      {
        type: "p",
        text: "A full-length visual novel represents months of creative effort. To protect your project files against power loss, browser crashes, or accidental bulk edits, the local bridge implements **two-layer crash protection** at the storage layer:",
      },
      {
        type: "ul",
        items: [
          "**OS-Level Atomic Writes**: Every time the bridge saves `visual_editor/project.json` or exports any `.rpy` file, it writes to a sibling temporary file (`.<filename>.<pid>.<nonce>.tmp`), flushes buffers with `flush()` and `os.fsync()`, and swaps the destination atomically via `os.replace()`. Even a sudden power cut mid-save cannot leave a truncated or 0-byte file.",
          "**SHA-256 Deduplicated Rolling Snapshots**: Before overwriting `visual_editor/project.json`, the bridge hashes the incoming content. Whenever the project has actually changed, it saves a timestamped copy (`project_YYYYMMDD_HHMMSS_*.json`) under `visual_editor/backups/snapshots/`, keeping the latest **20 snapshots** by default and pruning older entries automatically.",
          "**Dedicated Backups Before High-Impact Operations**: Whenever you invoke **Take Over Legacy GUI Files**, **Managed Label Body** takeover, or a single-file-to-multi-file layout switch, the original `.rpy` files are copied intact into prefixed subdirectories inside `visual_editor/backups/` for lossless recovery.",
        ],
      },
      {
        type: "h3",
        id: "lint-play-build-recover-snapshot",
        text: "How to Roll Back to a Historical Snapshot",
      },
      {
        type: "steps",
        items: [
          {
            title: "Close the Active Visual Editor Browser Tab First",
            text: "Closing the tab prevents any debounced browser autosave from overwriting `project.json` while you swap files on disk.",
          },
          {
            title: "Find the Latest Healthy Snapshot",
            text: "Open `visual_editor/backups/snapshots/` inside your project folder, sort by modification time descending, and pick the newest `project_*.json` recorded before the mistake.",
          },
          {
            title: "Back Up the Current File and Restore the Snapshot",
            text: "Rename your current `visual_editor/project.json` to `project.json.bak` for safekeeping, then copy the selected snapshot into `visual_editor/` and rename it to `project.json`.",
          },
          {
            title: "Reopen Visual Editor and Sync .rpy Output",
            text: "Click **Visual Editor** in the Ren'Py Launcher to reload the project. Once you confirm the missing chapters, sprite setups, or GUI styles are back, click **Export to .rpy** to bring `game/ve_generated/` back in sync with that snapshot.",
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "Precedence Between Browser localStorage Drafts and Disk project.json",
        text: "Whenever you open the editor from the Ren'Py Launcher, `visual_editor/project.json` on disk is always the single authoritative source of truth. Browser `localStorage` is used strictly as an offline demo or disconnected-bridge fallback and will never overwrite a persisted project on disk.",
      },
    ],
  },
  {
    id: "reference-faq",
    navTitle: "16. Shortcuts, Error Reference & FAQ",
    title: "Keyboard Shortcuts, Common Error Reference & FAQ",
    lead: "Bookmark this chapter as your desk reference for daily authoring, debugging, and project maintenance. It covers every workspace keyboard and mouse shortcut, 10 high-frequency Ren'Py Lint and runtime errors with exact fixes, contributor test and Windows packaging commands, and 8 core FAQs.",
    blocks: [
      {
        type: "h2",
        id: "reference-faq-shortcuts",
        text: "Complete Workspace Keyboard & Mouse Shortcuts",
      },
      {
        type: "p",
        text: "Shortcuts below are active whenever focus is **not inside a text input or textarea** ([[Ctrl+K]], [[Ctrl+S]], and [[Escape]] respond globally). On macOS, substitute [[Cmd]] for [[Ctrl]].",
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-workbench",
        text: "Main Workbench & Global Commands",
      },
      {
        type: "table",
        headers: ["Shortcut", "Action", "Notes"],
        rows: [
          ["[[Ctrl+K]] or [[/]]", "Open / close global Command Palette", "Fuzzy-search all labels and node content, create nodes quickly, or trigger workspace actions."],
          ["[[Ctrl+S]]", "Save project draft immediately", "Atomically writes `visual_editor/project.json` and records a rolling snapshot when content changed."],
          ["[[Ctrl+Z]]", "Undo last edit", "The main workbench maintains an undo history stack of up to 60 steps."],
          ["[[Ctrl+Y]] or [[Ctrl+Shift+Z]]", "Redo undone edit", "Restores recently undone node, edge, or property edits."],
          ["[[A]]", "Toggle Add Node palette", "Opens the categorized node picker for rapid insertion."],
          ["[[P]]", "Show / hide floating 16:9 PiP stage", "Hide the preview while writing dense dialogue to maximize canvas space."],
          ["`[` / `]`", "Toggle left asset sidebar / right Inspector", "Switch into a wide-screen focus mode for graph layout."],
          ["[[?]]", "Open workbench shortcut cheat sheet", "Quick overlay reference for single-key canvas bindings."],
          ["[[Escape]]", "Close active overlay or cancel mode", "Dismisses the Command Palette, shortcut modal, Add Node popover, context menu, or marquee selection."],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-canvas",
        text: "Node Canvas Panning, Zoom, Marquee & Editing",
      },
      {
        type: "table",
        headers: ["Keyboard / Mouse Input", "Action", "Notes"],
        rows: [
          ["[[Space]] + Left-Drag / Middle-Drag", "Pan canvas freely", "Navigate large branching graphs smoothly without switching tools."],
          ["Mouse Wheel / [[+]] / [[-]] / [[0]]", "Zoom canvas / reset to 100%", "Scroll wheel zooms around the pointer; press [[0]] to snap back to 100%."],
          ["[[F]]", "Fit all nodes to view (Fit to View)", "Smoothly frames every node in the active label inside the visible safe area."],
          ["[[L]]", "Auto-arrange graph (Tidy Layout)", "Recalculates node coordinates from graph topology to untangle crossing edges."],
          ["[[G]] / [[M]]", "Toggle grid snap / toggle canvas minimap", "Grid snapping keeps nodes aligned; the minimap accelerates navigation in long chapters."],
          ["[[V]] or [[Shift]] + Left-Drag on canvas", "Marquee multi-select mode", "Selecting multiple nodes reveals the floating toolbar for align left/top, distribute horizontally, create group frame, and batch delete."],
          ["**Double-Click** empty canvas", "Create a node at the pointer position", "Faster than dragging from the sidebar; the new node lands right under your cursor."],
          ["**Right-Click** node or asset item", "Open unified context menu", "Duplicate node, disconnect all edges, Play from this node, rename, or delete from a consistent menu."],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "Copy / paste selected node or subgraph", "Supports cross-label pasting while preserving internal connections between copied nodes."],
          ["[[Ctrl+D]]", "Duplicate selected node in place", "Speeds up repetitive dialogue beats and sprite staging sequences."],
          ["[[Delete]] or [[Backspace]]", "Delete selected node(s)", "Automatically cleans up attached incoming and outgoing edges; undoable with [[Ctrl+Z]]."],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-stage-gui-manual",
        text: "16:9 Stage Director, Unified GUI Studio & This Manual",
      },
      {
        type: "table",
        headers: ["Workspace", "Keyboard / Mouse Input", "Action"],
        rows: [
          ["16:9 Stage Director", "Double-click top-right PiP stage (or click Expand)", "Opens fullscreen 16:9 Stage Director for the selected (or nearest upstream) sprite or camera node (un-animated nodes default to Static mode)."],
          ["16:9 Stage Director", "Stage Mouse Wheel / Middle-Drag or [[Alt]] + Drag", "Zoom the Pasteboard stage (`35%-250%`) or pan the viewport; click `Fit` in the top bar to reset framing."],
          ["16:9 Stage Director", "Drag numeric label left/right / Double-click label", "Scrub Scale, X/Y coordinates, Rotation, and Opacity smoothly (hold [[Shift]] for faster scrubbing); double-click any label to reset to default."],
          ["16:9 Stage Director", "[[Ctrl+Z]] / [[Ctrl+Y]]", "Dedicated 60-step In-Modal Undo / Redo inside Stage Director (covers drags, slider edits, keyframes, and mode switches)."],
          ["16:9 Stage Director", "[[Space]] / [[,]] [[.]]", "In Animate mode, play or pause the NLE timeline, or step the playhead backward/forward in `±0.05s` increments."],
          ["16:9 Stage Director", "[[Ctrl+C]] / [[Ctrl+V]] / [[Delete]] (and [[Ctrl]] + Wheel)", "In Animate mode, copy, paste across timestamps, or delete the selected keyframe; hold [[Ctrl]] + Mouse Wheel to zoom the timeline scale (`px/s`)."],
          ["16:9 Stage Director", "[[↑]] [[↓]] [[←]] [[→]] (with [[Shift]])", "Nudge the selected sprite or camera by 1 px; hold [[Shift]] for 10 px increments."],
          ["16:9 Stage Director", "[[Escape]]", "Exit fullscreen Stage Director and return to the node canvas."],
          ["Unified GUI Studio", "[[Ctrl+S]]", "Save current GUI theme settings, official screen overrides, and custom screens."],
          ["Unified GUI Studio", "[[Ctrl+Z]] / [[Ctrl+Y]] (or [[Ctrl+Shift+Z]])", "Per-screen undo and redo history for the custom Screen Designer canvas."],
          ["Unified GUI Studio", "[[Ctrl+D]] / [[Delete]] / [[Backspace]]", "Duplicate or delete the currently selected custom screen widget."],
          ["Unified GUI Studio", "**Double-Click** widget / [[Enter]] / [[Escape]]", "Double-click text or button widgets to edit copy inline; press [[Enter]] to commit or [[Escape]] to cancel/deselect."],
          ["Online Manual", "[[Ctrl+K]] or [[/]]", "Open real-time search across all 16 chapters for terms, node fields, and exact error messages."],
          ["Online Manual", "[[↑]] / [[↓]] + [[Enter]] / [[Escape]]", "Navigate search results and jump to any section; press [[Escape]] to close search or the screenshot lightbox."],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-error-table",
        text: "Ren'Py Lint & Runtime Error Quick Reference",
      },
      {
        type: "p",
        text: "Do not panic when red error messages appear. The table below pairs the 10 most common real-world Ren'Py diagnostics with their root causes and direct fixes in Visual Editor:",
      },
      {
        type: "table",
        headers: ["Typical Error Message", "Root Cause", "Fix in Visual Editor"],
        rows: [
          [
            "`The jump is to nonexistent label '...'` or `The call is to nonexistent label '...'`",
            "A node jumps to or calls a label that does not exist, usually after renaming a child label or introducing a typo.",
            "Click **Locate Node** in the Lint drawer, pick the valid target label from the Inspector dropdown, or create the missing label in the left Labels list.",
          ],
          [
            "`Image '...' is not defined.` or `uses image '...', which is not defined`",
            "A `Show` or `Scene` node references an unregistered image tag, or the asset file is missing from `game/images/`.",
            "Locate the failing node, open the left **Images** panel to define the image tag, and verify the file exists inside `game/` (lowercase filenames recommended).",
          ],
          [
            "`Could not find font '...'` or CJK characters render as tofu boxes `□□□`",
            "Misspelled font path, font file not placed inside `game/`, or a Latin-only font lacking CJK glyphs.",
            "Copy a `.ttf` or `.otf` font with full glyph coverage into `game/fonts/`, then enter its path relative to `game/` (such as `fonts/NotoSansSC-Regular.otf`) under **Fonts, Sizes & Outlines** in GUI Studio.",
          ],
          [
            "`Couldn't find file 'gui/bubble.png'` or `bubble.db` errors",
            "A character uses `kind=bubble`, but an older project template lacks bubble background art under `game/gui/`, or the character has no bound `image` tag.",
            "Check GUI Studio asset slots and supply `gui/bubble.png` and `gui/thoughtbubble.png`; confirm the bubble character binds a valid image tag; ensure you run Ren'Py 8.5.x.",
          ],
          [
            "`label start is defined twice` (`script.rpy` vs `ve_generated/10_ve_story_start.rpy`)",
            "New Ren'Py projects include a starter `game/script.rpy` containing `label start:`, colliding with Visual Editor's generated entry label.",
            "Move the starter `game/script.rpy` out of `game/` or rename its old label if unused, or use **Managed Label Body** takeover to manage `start` in place.",
          ],
          [
            "`Text tag 'color' is not closed` or `Unknown text tag`",
            "Dialogue opens `{color=#e55442}highlight` without a closing `{/color}`, or includes unescaped literal `{` or `[` characters.",
            "Locate the dialogue node and close the tag pair with `{/color}`. To display literal braces or brackets in text, escape them by doubling to `{{` or `[[`.",
          ],
          [
            "`NameError: name '...' is not defined`",
            "A Condition or Python node references an undeclared variable, or a string literal is missing quotes and is evaluated as an identifier.",
            "Declare the variable with an initial `default` value in the left **Variables** panel (exported to `00_ve_settings.rpy`), or wrap string literals in straight quotes.",
          ],
          [
            "`SyntaxError: invalid syntax` (Condition or Python node)",
            "Using assignment `=` instead of equality `==`, pasting smart/full-width punctuation, or mixing indentation inside a Python block.",
            "Jump to the node from the Lint drawer, switch comparisons to `==` / `!=`, replace all punctuation with plain ASCII, standardize on 4-space indentation, and click **Re-run Check**.",
          ],
          [
            "`Couldn't load audio '...'` (works locally on Windows, fails in builds or on macOS/Linux)",
            "Audio path letter casing does not match the actual filename on disk (Windows is case-insensitive, whereas `.rpa` archives, macOS, and Linux are case-sensitive), or the codec is unsupported.",
            "Store audio files under `game/audio/` with all-lowercase ASCII names, prefer `.ogg`, `.opus`, or `.wav`, and reselect the asset in the node.",
          ],
          [
            "`Screen '...' has already been defined` or theme color changes have no effect",
            "Handwritten `game/screens.rpy` or `game/gui.rpy` defines the same screen name as `02_ve_gui.rpy`, or overrides the same `gui.*` variable at a higher `init` offset.",
            "Never declare the same screen name in two files. Manage official screen overrides inside GUI Studio, and give custom handwritten screens distinct names.",
          ],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-dev-commands",
        text: "Developer Verification & Windows Packaging Commands",
      },
      {
        type: "p",
        text: "If you are customizing Visual Editor from source, auditing translations, or building release artifacts, these PowerShell commands cover runtime sync checks, unit tests, real-engine coordinate parity verification, manual E2E checks, and Windows installer builds:",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. Sync source tree (visual_editor/ and launcher/game/) to runnable mirror renpy_test_runtime/
python scripts/sync_visual_editor_runtime.py

# Verify source tree and runtime mirror are byte-identical (CI gate)
python scripts/sync_visual_editor_runtime.py --check

# 2. Pure UTF-8 and 4-locale (en / zh-CN / zh-TW / ja) i18n key completeness check
python scripts/check_i18n.py

# 3. Frontend ESM unit tests (Stage math/ATL, workbench, GUI Studio, and narrative modules)
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 4. Python local bridge, legacy script import regression, and real-engine Lint golden tests
python -m unittest discover -s tests/visual_editor -v

# 5. Headless Chrome full E2E, real Ren'Py 8.5.2 pixel parity, and online manual E2E
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs

# 6. Build Windows Overlay Patch & Standalone Full Build (ZIP, Inno Setup installer, and SHA256SUMS.txt)
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer`,
      },
      {
        type: "callout",
        variant: "info",
        title: "Single Source of Truth Rule",
        text: "`visual_editor/` and `launcher/game/` at the repository root are the only source paths to edit; `renpy_test_runtime/` is a synced runtime mirror used for live engine tests. After any source change, run `python scripts/sync_visual_editor_runtime.py` before executing real-engine verification or packaging builds.",
      },
      {
        type: "h2",
        id: "reference-faq-faq",
        text: "Frequently Asked Questions (FAQ)",
      },
      {
        type: "faq",
        items: [
          {
            q: "Can games built with Ren'Py Visual Editor still be opened and packaged in stock official Ren'Py without the editor?",
            a: "Yes. Visual Editor depends on zero proprietary or closed-source runtime code. Every node, ATL animation, speech bubble, audio filter, and GUI screen compiles to standard Ren'Py 8.5.2 `.rpy` scripts inside `game/ve_generated/`. You can hand your project folder to any collaborator without Visual Editor installed and run playtests, Lint, translation generation, and multi-platform packaging in any stock Ren'Py 8.5.x Launcher.",
          },
          {
            q: "If I install the Windows Overlay Patch, how can I revert back to a clean stock Ren'Py SDK later?",
            a: "You do not need to reinstall the SDK. Before overwriting anything, the patch installer validates the target Ren'Py directory, backs up every modified file under `launcher/game/` into `_visual_editor_backup/<version>-<timestamp>/`, and creates a one-click `restore_backup.bat` script. Double-clicking that script restores your SDK cleanly to its original state. If you prefer a completely isolated install, download the Standalone Full Build instead.",
          },
          {
            q: "Will upgrading a project created in v0.6 or an earlier single-file version to v1.0.0 lose data or cause conflicts?",
            a: "No. v1.0.0 loads older `visual_editor/project.json` files directly and backfills defaults for newly introduced fields. When switching from the legacy single-file `game/generated_visual_editor.rpy` to the `game/ve_generated/` multi-file layout, the bridge backs up the legacy file into `visual_editor/backups/layout_switch_*` first, then removes the old `.rpy` and `.rpyc` files so no duplicate label errors occur.",
          },
          {
            q: "Do positions arranged in the 16:9 Stage Director and GUI Studio really match real Ren'Py output 1:1?",
            a: "Yes. Both the Stage and GUI canvases follow Ren'Py's `gui.init` base resolution scaling, `xanchor` / `yanchor` alignment, float-vs-pixel coordinate math, `window auto`, camera zoom, and speech bubble `area` rectangles. Before every release, `test_real_renpy_position_and_compile_parity.mjs` launches real Ren'Py 8.5.2, captures live engine renders, and verifies sub-pixel coordinate parity against the editor's layout model.",
          },
          {
            q: "How do I use Live2D sprites in Visual Editor, and why does launching report a missing native library?",
            a: "Visual Editor includes a full Live2D definition panel (supporting `modelPath`, `zoom`, `top`, `base`, `height`, `loop`, `motions`, and `expressions` metadata that compiles to standard `Live2D(...)` definitions) plus motion and expression pickers on Show Image nodes. However, due to Live2D licensing terms, no Ren'Py distribution can pre-bundle the Live2D Cubism SDK for Native libraries. Follow the official Ren'Py documentation to download the Cubism SDK from Live2D's website and place the libraries into your Ren'Py directory, after which Live2D renders normally in playtests and packaged builds.",
          },
          {
            q: "Which files should a team commit to Git, and what should go into .gitignore?",
            a: "Commit `visual_editor/project.json`, `game/ve_generated/` (including `.ve_manifest.json`), all handwritten `.rpy` scripts, and your art and audio assets. Per-label multi-file exports keep story diffs clean and reviewable. In `.gitignore`, exclude `*.rpyc`, `*.rpymc`, `game/cache/`, `game/saves/`, `visual_editor/backups/`, and `game/_ve_stage_preview.rpy`.",
          },
          {
            q: "Can macOS and Linux users run Ren'Py Visual Editor?",
            a: "Windows is the primary platform with one-click Full and Patch Inno Setup installers. At the same time, the Python bridge (`launcher/game/visual_editor_bridge.py`) natively supports macOS (`.app` / `renpy.sh`) and Linux (`renpy.sh`) executable lookup, headless Lint execution, and `--warp` launching. macOS and Linux users can sync the repository's `visual_editor/` folder and the 3 integration files under `launcher/game/` into a local Ren'Py 8.5.2 installation to run it.",
          },
          {
            q: "How should I report a bug, export issue, or feature request so it can be resolved quickly?",
            a: "Open a ticket on [GitHub Issues](https://github.com/Yuuteki/renpy_version/issues). Including four details speeds up triage dramatically: (1) your Visual Editor and base Ren'Py versions; (2) clear step-by-step reproduction instructions; (3) the full error text from `Ren'Py Lint Report` or a screenshot of browser DevTools Console errors; and (4) if a specific node export is affected, a trimmed snippet of `visual_editor/project.json`.",
          },
        ],
      },
    ],
  }
);
