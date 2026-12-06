window.MANUAL_CHAPTERS["en"].push(
  {
    id: "gui-theming",
    navTitle: "11. 5-Minute Reskinning & 25 Auto-Regenerated PNGs",
    title: "Unified GUI Studio: 5-Minute Reskinning, Fonts & 25 Auto-Regenerated PNGs",
    lead: "Reskinning a traditional Ren'Py project usually means bouncing between `gui.rpy`, `screens.rpy`, `options.rpy`, and dozens of PNG files scattered across `game/gui/`. Ren'Py Visual Editor brings theme reskinning, typography, automatic regeneration of 25 official UI textures, and custom screen composition into a single 16:9 three-pane studio. You can overhaul your entire interface in 5 minutes and export a fully compliant three-phase `02_ve_gui.rpy`.",
    blocks: [
      { type: "h2", id: "gui-theming-layout", text: "1. The Unified Three-Pane Single-Canvas Layout" },
      {
        type: "p",
        text: "When you switch to **GUI Studio** from the main editor top bar, the workspace opens into a three-pane layout: screens and layers on the left, a live interactive 16:9 canvas in the center, and a context-aware inspector on the right. Every change renders immediately on the same canvas without juggling detached modals.",
      },
      {
        type: "figure",
        src: "./assets/gui-studio.png",
        alt: "Ren'Py Visual Editor unified three-pane GUI Studio overview",
        caption: "Figure 11-1: The unified three-pane GUI Studio. Switch between 10 official screens and custom screens on the left, inspect 4 UI states and Box Model guides on the 16:9 canvas in the center, and manage properties, global themes, and 31 artwork slots on the right.",
      },
      {
        type: "ul",
        items: [
          "**Left Pane (Screens & Layers)**: Lists the **10 Official Screens** at the top (Dialogue, Main Menu, Choices, Quick Menu, Save / Load, Preferences, History, Confirm, Skip / Notify, and NVL), followed by **Custom Screens** with the **+ Template** creator, a live **Elements & Layers** tree below, and a collapsed-by-default **Advanced & Code** drawer at the bottom for direct access to the full `gui.*` variable table, Style editor, raw Screen tree, Music Room, CG Gallery, and custom shader panels.",
          "**Center Pane (Interactive 16:9 Canvas)**: The top toolbar provides four interactive state toggles (**Idle / Hover / Selected / Disabled**), a **Box Model** boundary overlay toggle, and a **Raw Tree** shortcut to inspect underlying nodes. In Official Screen mode, drag the textbox, namebox, choice stack, or title block directly to adjust coordinates and dimensions. In Custom Screen mode, the toolbar switches to the widget insertion bar plus Undo and Redo controls.",
          "**Right Pane (Three-Tab Context Inspector)**: Houses **Properties**, **Global Theme**, and **Artwork**. Clicking any element on the canvas automatically activates **Properties**; **clicking the empty canvas background switches straight to Global Theme**, letting you refine the palette, fonts, and resolution at any time.",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "Two Top-Right Actions: Preview in Ren'Py & Export GUI .rpy",
        text: "The top-right header of GUI Studio provides **Preview in Ren'Py** and **Export GUI .rpy**. All edits save automatically to project state. Whenever you want to inspect actual font hinting or interactive hover feedback inside `renpy.exe`, click **Preview in Ren'Py** to launch the active screen directly.",
      },
      { type: "h2", id: "gui-theming-presets", text: "2. Four Built-In One-Click Theme Presets" },
      {
        type: "p",
        text: "If you would rather not hand-pick a dozen hex values from scratch, start under **Global Theme -> Theme Presets** on the right. Clicking a preset immediately writes 16 core color variables (the 10 global palette variables plus dedicated state colors for choice buttons, quick menu items, and save slots) and refreshes the canvas on the spot.",
      },
      {
        type: "table",
        headers: ["Preset Name", "Signature Palette", "Accent / Highlight", "Best Genres & Visual Feel"],
        rows: [
          [
            "**Dark Theater**",
            "`#14171f` / `#f26d5b` / `#f4f6fb`",
            "Accent `#f26d5b` · Hover `#ffb4a8`",
            "Mystery, urban ensemble drama, and cinematic visual novels. Deep charcoal surfaces paired with warm coral accents keep dialogue crisp and effortless to read.",
          ],
          [
            "**Warm Paper LN**",
            "`#f5efe6` / `#c45d38` / `#3a2e28`",
            "Accent `#c45d38` · Hover `#e88b66`",
            "Fantasy, historical, literary, and cozy slice-of-life stories. Soft parchment and terracotta tones reduce eye strain and pair naturally with serif typefaces.",
          ],
          [
            "**Cyber Neon**",
            "`#0d111d` / `#22d3ee` / `#e879f9`",
            "Accent `#22d3ee` · Selected `#f0abfc`",
            "Sci-fi, cyberpunk, mecha, and high-tech thrillers. Electric cyan highlights with magenta selected states shine alongside geometric sans-serif fonts.",
          ],
          [
            "**Daylight Campus**",
            "`#eef5fc` / `#3b82f6` / `#f59e0b`",
            "Accent `#3b82f6` · Hover `#60a5fa`",
            "Romance, school life, and upbeat comedy. Bright sky blue with clean cool-slate idle text stays legible even over sunny outdoor backgrounds.",
          ],
        ],
      },
      { type: "h2", id: "gui-theming-project-colors", text: "3. Project Resolution, Window Policy & 10 Global Color Variables" },
      { type: "h3", id: "gui-theming-resolution-window", text: "3.1 Resolution (gui.init), Window Mode & Line-Break Rules" },
      {
        type: "p",
        text: "The **Project, Resolution & Window** card exposes core runtime configuration visually. Every field maps one-to-one onto standard official `gui.*` and `config.*` variables:",
      },
      {
        type: "ul",
        items: [
          "**Resolution (`gui.init`)**: Choose from presets `1280 × 720 (720p)`, `1920 × 1080 (1080p)`, `1600 × 900 (900p)`, or **Custom** dimensions (320×240 up to 3840×2160 in 16px steps). For modern commercial or Steam releases, **1920×1080** is recommended so character sprites and fine glyphs stay sharp on 2K and 4K displays; **1280×720** keeps texture footprints smaller for lightweight web builds or rapid prototypes.",
          "**Game Title (`config.name`) & Version (`config.version`)**: Controls the OS window title bar, save-file metadata, and the title block on the Main Menu. Uncheck **Show title & version on Main Menu (`gui.show_name`)** when using a custom illustrated logo baked into your title background.",
          "**About Screen Credits (`gui.about`)**: Multi-line input for staff credits, open-source licenses, or website links. Automatically wrapped in translatable `_(\"...\")` syntax on export.",
          "**Dialogue Window (`config.window`)**: `auto` (recommended: opens automatically for dialogue and hides during transitions or pure staging), `show` (always visible), or `hide` (hidden until explicitly shown via `window show`).",
          "**Line-break Language (`gui.language`)**: Keep **`unicode`** for Chinese, Japanese, Korean, or multilingual projects (or `japanese-strict` for strict Japanese kinsoku rules). Avoid `western` for CJK scripts, as space-free sentences will be treated as one unbreakable word and overflow past the right edge of the textbox.",
        ],
      },
      { type: "h3", id: "gui-theming-ten-colors", text: "3.2 Quick Reference for the 10 Global Color Palette Variables" },
      {
        type: "p",
        text: "Ren'Py's standard UI styles derive all text, button, slider, and scrollbar colors from 10 base palette variables. Each entry in the studio offers a synchronized color picker and `#rrggbb` text input:",
      },
      {
        type: "table",
        headers: ["Inspector Label", "Ren'Py Variable", "Scope & Styling Guidance"],
        rows: [
          ["Accent", "`gui.accent_color`", "Default speaker name color, section headings, active radio/checkbox marks, slider thumbs, and filled bars. Pick a distinctive signature color."],
          ["Dialogue Text", "`gui.text_color`", "Main dialogue body text in `say` and NVL screens. On dark textboxes, `#f4f6fb` or `#fffaf3` reads more comfortably than harsh pure `#ffffff`."],
          ["Interface Text", "`gui.interface_text_color`", "Default foreground text across Preferences, History, About, and informational prompts."],
          ["Idle", "`gui.idle_color`", "Unfocused navigation items, quick-menu buttons, and standard text buttons. Keeping it slightly dimmer than body text makes hover focus stand out."],
          ["Small Idle", "`gui.idle_small_color`", "Secondary static metadata such as save-slot timestamps, page numbers, and small helper labels."],
          ["Hover", "`gui.hover_color`", "Highlight color when the pointer hovers over buttons, sliders, or menu items. Typically one step brighter than the accent color."],
          ["Selected", "`gui.selected_color`", "Active preferences (such as Fullscreen or Auto-Forward enabled) and the currently open menu tab."],
          ["Disabled", "`gui.insensitive_color`", "Unavailable actions (such as Quick Load with no save, or Rollback at the start). Use a muted neutral gray."],
          ["Bar Muted", "`gui.muted_color`", "Unfilled volume slider tracks, scrollbar tracks, and the translucent backdrop base for auto-regenerated PNGs."],
          ["Bar Hover Muted", "`gui.hover_muted_color`", "Darkened hover background tone for choice buttons, save slots, and hovered bar tracks."],
        ],
      },
      { type: "h2", id: "gui-theming-typography", text: "4. Five Font Slots, Six Size Sliders & Text Outlines" },
      {
        type: "p",
        text: "Ren'Py's built-in `DejaVuSans.ttf` does not include full CJK glyph coverage and carries a generic default look, so **uploading a custom project font is almost always the first step** when polishing a visual novel. The **Fonts, Sizes & Outlines** section handles font import, instant browser preview, and readability outlines in one place.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Upload a font straight into game/fonts/",
            text: "Click **Upload Font** in the section header and choose any commercially licensed `.ttf` or `.otf` file (such as Noto Sans / Noto Serif, Noto Sans CJK, LXGW WenKai, or your studio's display typeface). Through the local bridge, the editor copies it into `game/fonts/`, assigns both `gui.text_font` and `gui.interface_text_font` to the file, and loads it via the browser `FontFace` API for immediate rendering on the 16:9 canvas.",
          },
          {
            title: "Assign up to 5 independent font slots",
            text: "Mix typefaces by role, such as a crisp sans-serif for dialogue paired with an expressive serif or script font for speaker names and titles: `text_font` (Dialogue Font), `name_text_font` (Speaker Font), `interface_text_font` (Interface Font), `system_font` (System Font for engine dialogs and developer tools), and `glyph_font` (Glyph Font for arrows and fallback symbols).",
          },
          {
            title: "Dial in all 6 size sliders",
            text: "Drag sliders or type exact pixel sizes for `text_size` (12-64px; typically 30-36px at 1080p or 22-26px at 720p), `name_text_size` (14-72px), `interface_text_size` (12-64px), `label_text_size` (12-64px), `notify_text_size` (10-48px), and `title_text_size` (20-120px).",
          },
          {
            title: "Enable Dialogue Text Outline / Shadow",
            text: "Check **Dialogue Text Outline / Shadow**, then set stroke width `W` (1-2px recommended), outline color (usually near-black or a deep theme shade), and drop-shadow offset `X / Y` (for example `1, 1`). The studio exports standard `gui.dialogue_text_outlines = [ (2, \"#000000\", 1, 1) ]`, keeping dialogue sharp even over snowy landscapes or bright skies with translucent glass textboxes.",
          },
        ],
      },
      { type: "h2", id: "gui-theming-regenerate-pngs", text: "5. One-Click Regeneration of 25 Official GUI PNGs & Safe Export" },
      {
        type: "p",
        text: "A classic surprise for new Ren'Py developers is changing `gui.accent_color` and `gui.hover_color` to warm coral or cyber cyan, launching the game, and discovering that the textbox, choice bars, slider thumbs, and checkboxes are still stock blue-gray. That happens because Ren'Py's default template draws many UI controls from pre-rendered static PNG files that do not recolor automatically when variables change.",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-theme-recolor.png",
        alt: "Theme Presets panel and Regenerate Theme PNGs control for 25 GUI textures",
        caption: "Figure 11-2: After picking a palette, click Regenerate Theme PNGs to re-render all 25 standard Ren'Py UI textures locally at your project resolution while automatically skipping custom artwork you uploaded manually.",
      },
      {
        type: "p",
        text: "When you click **Regenerate Theme PNGs**, the editor uses anti-aliased Canvas 2D rendering sized accurately to your active resolution (`gui.init`) and live layout variables (`accent_color`, `hover_color`, `muted_color`, `hover_muted_color`, `idle_color`, `textbox_height`, `choice_button_width`, `slot_button_width`, and more) to regenerate and write all **25** standard Ren'Py UI textures directly into `game/gui/`:",
      },
      {
        type: "table",
        headers: ["Texture Group", "Count", "Relative Paths Written Under game/"],
        rows: [
          [
            "Dialogue, Frames & Banners",
            "6 files",
            "`gui/textbox.png`, `gui/namebox.png`, `gui/frame.png`, `gui/skip.png`, `gui/notify.png`, `gui/nvl.png`",
          ],
          [
            "Fullscreen Overlays",
            "3 files",
            "`gui/overlay/main_menu.png`, `gui/overlay/game_menu.png`, `gui/overlay/confirm.png`",
          ],
          [
            "Choice & Save-Slot Buttons",
            "4 files",
            "`gui/button/choice_idle_background.png`, `gui/button/choice_hover_background.png`, `gui/button/slot_idle_background.png`, `gui/button/slot_hover_background.png`",
          ],
          [
            "Checkbox & Radio Icons",
            "4 files",
            "`gui/button/check_foreground.png`, `gui/button/check_selected_foreground.png`, `gui/button/radio_foreground.png`, `gui/button/radio_selected_foreground.png`",
          ],
          [
            "Sliders, Scrollbars & Bars",
            "8 files",
            "`gui/slider/horizontal_idle_bar.png`, `horizontal_hover_bar.png`, `horizontal_idle_thumb.png`, `horizontal_hover_thumb.png`; `gui/scrollbar/vertical_idle_bar.png`, `vertical_idle_thumb.png`; `gui/bar/left.png`, `gui/bar/right.png`",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "Keep \"Keep manually uploaded images\" Checked",
        text: "Whenever you upload bespoke artwork through the **Artwork** tab or an element's **Replace** button (for instance, a hand-painted `gui/textbox.png` or `gui/namebox.png`), the editor registers that path in the project's `customUploadedPaths` protection list and badges it as `Custom`. As long as **Keep manually uploaded images** stays checked, clicking **Regenerate Theme PNGs** recolors only the remaining system textures (sliders, scrollbars, checkboxes, overlays) and never overwrites your custom art.",
      },
      { type: "h3", id: "gui-theming-5min-workflow", text: "Hands-On Walkthrough: Reskin & Export a Full Theme in 5 Minutes" },
      {
        type: "split",
        actionTitle: "5-Minute Reskinning in GUI Studio",
        codeTitle: "Auto-Generated game/ve_generated/02_ve_gui.rpy (Excerpt)",
        actionText: "Click the empty canvas background to open **Global Theme**, complete these 5 steps in order, and click **Export GUI .rpy** in the top right:",
        actionItems: [
          "Under **Theme Presets**, click **Dark Theater** and verify `Accent` is set to `#f26d5b`.",
          "Set **Resolution (gui.init)** to `1920 × 1080`, fill in **Game Title** and **Version**, and confirm **Line-break Language** is `unicode`.",
          "Click **Upload Font** to import `NotoSansSC-Regular.otf` (or your chosen `.ttf`/`.otf`), then set Dialogue Size to `34` and Name Size to `42`.",
          "Enable **Dialogue Text Outline / Shadow** with `W=2`, `Color=#000000`, `X=1`, `Y=1`.",
          "Ensure **Keep manually uploaded images** is checked, click **Regenerate Theme PNGs**, and finish with **Export GUI .rpy**.",
        ],
        code: `# Generated by Ren'Py Visual Editor (GUI Studio)
# Phase 1: Initialize gui.init and gui.* variables before default screens.rpy evaluates styles
init offset = -2

init python:
    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1920, 1080):
        gui.init(1920, 1080)

define gui.accent_color = "#f26d5b"
define gui.idle_color = "#9ba4b8"
define gui.hover_color = "#ffb4a8"
define gui.selected_color = "#ffffff"
define gui.text_color = "#f4f6fb"
define gui.muted_color = "#2b2228"
define gui.hover_muted_color = "#47323b"
define gui.text_font = "fonts/NotoSansSC-Regular.otf"
define gui.interface_text_font = "fonts/NotoSansSC-Regular.otf"
define gui.text_size = 34
define gui.name_text_size = 42
define gui.language = "unicode"
define gui.dialogue_text_outlines = [ (2, "#000000", 1, 1) ]

# Phase 2: Style overrides and Screen definitions (evaluated after gui.* variables are ready)
init offset = -1

# (Custom styles, navigation, quick_menu, and custom screens are emitted here)

# Phase 3: config.*, preferences, and default store flags
init offset = 0

define config.name = _("Starlight Theater")
define config.version = "1.0"
define config.window = "auto"`,
      },
      {
        type: "callout",
        variant: "info",
        title: "How the Three-Phase init offset = -2 / -1 / 0 Architecture Works",
        text: "Ren'Py's stock `gui.rpy` runs at `init offset = -2`, while `screens.rpy` runs at `init offset = -1`. Visual Editor mirrors this exact initialization order inside `game/ve_generated/02_ve_gui.rpy`: Phase 1 (`init offset = -2`) overrides `gui.init` and every `gui.*` variable first so all downstream official screens inherit your new values; Phase 2 (`init offset = -1`) overrides styles and `screen` definitions; Phase 3 (`init offset = 0`) sets `config.*`, preferences, and `default` switches. You never need to delete stock `gui.rpy` to achieve clean, conflict-free overrides.",
      },
      { type: "h2", id: "gui-theming-faq", text: "6. Reskinning & Typography FAQ" },
      {
        type: "faq",
        items: [
          {
            q: "Why does clicking \"Regenerate Theme PNGs\" say I need to connect through the Ren'Py Launcher?",
            a: "Regenerating PNGs writes 25 image files directly to `game/gui/` on your local disk. A standalone browser tab opened offline cannot write directly to your project folder, so launch Visual Editor through the Ren'Py Launcher bridge to enable direct PNG generation and `.rpy` export.",
          },
          {
            q: "My uploaded font looks fine on the studio canvas, but some punctuation or rare characters render as tofu boxes in Ren'Py. Why?",
            a: "The font file itself lacks glyphs for those code points. Switch to an open-source font with broad Unicode and CJK coverage (such as Noto Sans, Noto Serif, or LXGW WenKai), and also assign a complete symbol-capable font to **Glyph Font (`gui.glyph_font`)**.",
          },
          {
            q: "After switching resolution from 1280×720 to 1920×1080, my UI textures look small or soft. How do I fix that?",
            a: "Click **Regenerate Theme PNGs** once more after changing `gui.init`. The generator automatically scales regenerated assets such as `textbox.png`, `choice_*.png`, and `slot_*.png` by 1.5x for crisp 1080p output. For bespoke full-screen artwork such as `main_menu.png`, re-upload a native 1920×1080 image.",
          },
        ],
      },
    ],
  },
  {
    id: "gui-official-nineslice",
    navTitle: "12. 10 Official Screens & 9-Slice Borders",
    title: "Fine-Tuning 10 Official Screens, Menu Builders & 9-Slice Borders",
    lead: "Global theme colors are only the foundation. Commercial-grade visual novel UI comes from dialing in the geometry of all 10 official screens (Dialogue, Main Menu, Choices, Save Grid, and more), tailoring navigation and quick-menu buttons visually, and slicing custom frames with the 9-Slice `Borders(...)` editor so ornamental corners never stretch or distort.",
    blocks: [
      { type: "h2", id: "gui-official-nineslice-ten-screens", text: "1. Complete Fine-Tuning Guide for All 10 Official Screens" },
      {
        type: "p",
        text: "Select any item under **Official Screens** in the left pane to render its authentic Ren'Py structure on the 16:9 canvas. Combine the top-bar state toggles (**Idle / Hover / Selected / Disabled**) with **Box Model** to inspect bounding boxes, text regions, and hover contrast while dragging elements directly or adjusting sliders in the right inspector.",
      },
      {
        type: "table",
        headers: ["Official Screen ID", "Core Adjustable Elements & Variables", "Production Fine-Tuning Tips"],
        rows: [
          [
            "**Dialogue (`say`)**",
            "`textbox_height`, `textbox_yalign`; `name_xpos` / `ypos` / `xalign`, `namebox_width` / `height`, `namebox_tile`; `dialogue_xpos` / `ypos` / `width`, `dialogue_text_xalign`",
            "Drag the top edge of the textbox to resize height intuitively. Setting `name_ypos` to a negative value (such as `-46`) floats a classic standalone nameplate above the top-left corner. Setting `namebox_width` to `0` outputs `None` so the box auto-sizes to each speaker's name.",
          ],
          [
            "**Main Menu (`main_menu`)**",
            "`navigation_xpos`, `navigation_spacing`, `navigation_button_width`; `title_text_size`, `main_menu_text_xalign`, `main_menu_vbox` (`xalign`/`yalign`/`xoffset`/`yoffset`), `gui.show_name`",
            "Click the navigation column on the canvas to add, remove, or reorder menu buttons directly. If your title illustration places a focal character on the right, move `main_menu_vbox` to the top-left or bottom-left to keep the focal composition clear.",
          ],
          [
            "**Choices (`choice`)**",
            "`choice_vbox.ypos`, `choice_button_width`, `choice_button_height` (`0` = auto), `choice_spacing`, `choice_button_text_size`, `choice_button_text_xalign`, `choice_button_tile`, plus idle/hover choice text colors",
            "Toggle **Hover** in the toolbar to verify contrast between hover text and `choice_hover_background.png`. Keep `choice_button_height` at `0` when writing multi-line choices so buttons expand cleanly without clipping.",
          ],
          [
            "**Quick Menu (`quick_menu`)**",
            "`default quick_menu`, `quick_text_size`, `quick_button_text_idle_color`, `quick_button_text_selected_color`, docking presets, and per-button toggles",
            "Dock the bar to **Bottom Center**, **Bottom Right**, **Top Center**, or **Top Right** with one click. To create a vertical sidebar strip along the left or right edge, open **Advanced & Code -> Styles / Raw Tree**, switch the `quick_menu` container to `vbox`, and adjust `xalign`.",
          ],
          [
            "**Save / Load (`save`)**",
            "`file_slot_cols`, `file_slot_rows`, `slot_button_width`, `slot_button_height`, `slot_spacing`, `page_spacing`, `config.thumbnail_width`, `config.thumbnail_height`, `slot_button_text_size`",
            "Defaults to a `3 × 2` grid (6 slots per page). **Always keep `thumbnail_width : thumbnail_height` at a 16:9 aspect ratio** (for example `384 × 216` at 1080p or `256 × 144` at 720p) so save screenshots never appear squashed.",
          ],
          [
            "**Preferences (`preferences`)**",
            "`pref_spacing`, `pref_button_spacing`, `slider_size`, `scrollbar_size`, `bar_size`, `slider_tile` / `scrollbar_tile` / `bar_tile`, `gui.unscrollable`",
            "`gui.unscrollable` controls scrollbar behavior when content fits without scrolling: `\"insensitive\"` (dimmed placeholder), `\"hide\"` (hidden completely), or `None` (always active). Direct 9-Slice shortcuts for all 5 slider/check/radio frame borders sit at the bottom of the inspector.",
          ],
          [
            "**History (`history`)**",
            "`config.history_length`, `history_height`, `history_spacing`, `history_name_xpos` / `width` / `xalign`, `history_text_xpos` / `width` / `xalign`",
            "The cleanest backlog layout aligns speaker names right (`history_name_xalign = 1.0`) and dialogue text left (`history_text_xalign = 0.0`) along a shared central gutter. For long scripts, consider raising `config.history_length` from 250 to 500.",
          ],
          [
            "**Confirm (`confirm`)**",
            "`confirm_button_text_xalign`, `frame_tile`, `gui.frame_borders` (paired with `gui/frame.png`), and the backdrop `gui/overlay/confirm.png`",
            "Every confirmation prompt (Quit, Overwrite Save, Reset) shares `frame.png` and `gui.frame_borders`, so refining this screen unifies modal polish across the entire game.",
          ],
          [
            "**Skip / Notify (`skip_notify`)**",
            "`skip_ypos`, `notify_ypos`, `notify_text_size`, `gui.skip_frame_borders`, `gui.notify_frame_borders`",
            "If your project displays a custom top HUD bar, push `skip_ypos` and `notify_ypos` downward (for example `72` to `110`) so skipping indicators and quick-save toasts never collide with HUD elements.",
          ],
          [
            "**NVL (`nvl`)**",
            "`nvl_list_length`, `nvl_height`, `nvl_spacing`, `nvl_name_xpos` / `width`, `nvl_text_xpos` / `width`, `nvl_thought_xpos` / `width`, `nvl_button_xpos`, `gui.nvl_borders`",
            "NVL mode displays multiple past entries on screen at once. `nvl_list_length` caps visible paragraphs (typically 6-10); generous `nvl_spacing` and horizontal margins make long prose far easier to scan.",
          ],
        ],
      },
      { type: "h3", id: "gui-official-nineslice-box-model-walkthrough", text: "Workflow Tip: Precision Alignment with Box Model & Four-State Previews" },
      {
        type: "steps",
        items: [
          {
            title: "Enable Box Model to inspect edges and text bounds",
            text: "Toggle **Box Model** in the center toolbar to overlay pixel frames, coordinates (`X / Y`), and dimensions (`W × H px`) on every official element. On `say`, you can verify immediately whether `dialogue_width` crowds the right edge or whether the speaker nameplate encroaches on the first line of dialogue.",
          },
          {
            title: "Drag and resize directly on the 16:9 canvas",
            text: "Select the textbox, namebox, dialogue area, choice stack, or main navigation block, then drag to reposition or pull an edge handle to change `textbox_height`, `dialogue_width`, or `choice_button_width`. Releasing the mouse updates the inspector sliders and underlying `gui.*` variables simultaneously.",
          },
          {
            title: "Audit all four interactive states before exporting",
            text: "When tuning **Choices** or **Save / Load**, cycle through **Idle**, **Hover**, **Selected**, and **Disabled** in the top bar. Verify that text remains strongly legible against the button artwork in every state, with no dark-on-dark invisible labels.",
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-menu-builders", text: "2. Visual Menu Builders for Navigation & Quick Menu" },
      {
        type: "p",
        text: "Historically, adding a CG Gallery or Achievements entry to the Main Menu, or converting a vertical sidebar menu into a horizontal bottom bar, required editing `screen navigation()` and `screen quick_menu()` by hand inside `screens.rpy`. In GUI Studio, both screens come with dedicated visual list builders.",
      },
      { type: "h3", id: "gui-official-nineslice-nav-builder", text: "2.1 Customizing Main & Pause Navigation (screen navigation)" },
      {
        type: "ul",
        items: [
          "**How to open**: Select **Main Menu** on the left, then click the navigation button group (`main_nav`) on the canvas. The **Menu Buttons (screen navigation)** builder appears at the top of the right Properties tab.",
          "**Switch between vertical and horizontal layouts**: Choose `Vertical (vbox)` for a classic sidebar or `Horizontal (hbox)` for a top/bottom bar in the `Layout` dropdown, and dial `yalign` to place it vertically.",
          "**Granular visibility rules**: Each button supports three visibility scopes: `Both` (shown on Main Menu and in-game Game Menu), `Main` (Main Menu only; compiles to `if main_menu:`), and `Game` (in-game pause menu only; compiles to `if not main_menu:`).",
          "**Add, reorder, remove, and bind official Actions**: Click **+ Add Button** to append custom entries (such as label `CG Gallery` with action `ShowMenu(\"gallery\")`, or `Achievements` with `ShowMenu(\"achievements\")`), use `↑ / ↓` to reorder items, and click `×` to hide unneeded entries (such as removing `Help` or `History` for a short linear demo).",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-quick-builder", text: "2.2 Customizing the In-Game Quick Bar (screen quick_menu)" },
      {
        type: "ul",
        items: [
          "**Global default toggle**: The `default quick_menu = True` checkbox controls whether the quick bar appears automatically when gameplay starts (scripts can still toggle it dynamically during cutscenes with `$ quick_menu = False`).",
          "**Four one-click dock positions**: The `Position` dropdown offers `Bottom Center`, `Bottom Right`, `Top Center`, and `Top Right`, generating the matching `xalign` and `yalign` rules on `style quick_menu`.",
          "**Per-button checkboxes & custom entries**: All 8 standard buttons (`Back`, `History`, `Skip`, `Auto`, `Save`, `Q.Save`, `Q.Load`, `Prefs`) can be toggled off individually without deleting their configuration, and **+ Add Button** lets you add custom shortcuts such as opening a character profile (`ShowMenu(\"character_profile\")`).",
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Navigation & Quick Menu Setup",
        codeTitle: "Compiled Screen Code in 02_ve_gui.rpy",
        actionText: "Add a \"CG Gallery\" button to `screen navigation` in `vbox` layout (`yalign 0.5`), dock `quick_menu` to `Bottom Right`, and disable `Q.Load`:",
        actionItems: [
          "Navigation menu: keep `Start` (`Main`), `Save` (`Game`), `Load` (`Both`), and add `CG Gallery` (`Both`, action `ShowMenu(\"gallery\")`).",
          "Quick menu: keep `default quick_menu = True`, set `Position` to `Bottom Right`, and uncheck `Q.Load`.",
        ],
        code: `init offset = -1

style quick_menu:
    xalign 0.98
    yalign 1.0

screen navigation():
    vbox:
        style_prefix "navigation"
        xpos gui.navigation_xpos
        yalign 0.5
        spacing gui.navigation_spacing

        if main_menu:
            textbutton _("Start") action Start()
        if not main_menu:
            textbutton _("Save") action ShowMenu("save")
        textbutton _("Load") action ShowMenu("load")
        textbutton _("CG Gallery") action ShowMenu("gallery")
        textbutton _("Preferences") action ShowMenu("preferences")
        textbutton _("Quit") action Quit(confirm=not main_menu)

screen quick_menu():
    zorder 100
    if quick_menu:
        hbox:
            style "quick_menu"
            style_prefix "quick"
            textbutton _("Back") action Rollback()
            textbutton _("History") action ShowMenu("history")
            textbutton _("Skip") action Skip()
            textbutton _("Auto") action Preference("auto-forward", "toggle")
            textbutton _("Save") action ShowMenu("save")
            textbutton _("Q.Save") action QuickSave()
            textbutton _("Prefs") action ShowMenu("preferences")

init offset = 0

default quick_menu = True`,
      },
      { type: "h2", id: "gui-official-nineslice-artwork-31", text: "3. All 31 Official Artwork Slots (Including presplash.png)" },
      {
        type: "p",
        text: "Open the **Artwork** tab in the right pane to browse all **31** standard Ren'Py UI image paths grouped into 4 categories. Every slot card displays a live thumbnail, its exact project path, and a one-click **Replace** button; any slot that supports 9-slice framing also includes a **9-Slice** button right beside it.",
      },
      {
        type: "tabs",
        id: "artwork-31-tabs",
        tabs: [
          {
            label: "Backgrounds (7)",
            blocks: [
              {
                type: "table",
                headers: ["Slot Name", "Relative Path Under game/", "Role & Art Specs"],
                rows: [
                  ["Main Menu Background", "`gui/main_menu.png`", "Title screen backdrop. Match your `gui.init` resolution exactly (e.g. 1920×1080)."],
                  ["Game Menu Background", "`gui/game_menu.png`", "Shared backdrop for secondary menus including Save/Load, Preferences, History, and About."],
                  ["Main Menu Overlay", "`gui/overlay/main_menu.png`", "Gradient darkening layer behind the main menu navigation strip to boost button legibility."],
                  ["Game Menu Overlay", "`gui/overlay/game_menu.png`", "Semi-transparent veil layered over the game menu background so save slots and settings stand out cleanly."],
                  ["Confirm Overlay", "`gui/overlay/confirm.png`", "Full-screen dimmed scrim displayed behind confirmation dialogs."],
                  ["Window Icon", "`gui/window_icon.png`", "OS taskbar and window corner icon. Use a square PNG such as 256×256."],
                  ["Startup Presplash", "`presplash.png`", "Note that this file lives directly at `game/presplash.png` rather than inside `gui/`. Shown briefly while the engine initializes; supports transparent irregular logos."],
                ],
              },
            ],
          },
          {
            label: "Dialogue (6)",
            blocks: [
              {
                type: "table",
                headers: ["Slot Name", "Relative Path Under game/", "Linked 9-Slice Variables"],
                rows: [
                  ["Dialogue Textbox", "`gui/textbox.png`", "(Positioned directly as a full-width image; no Borders)"],
                  ["Speaker Namebox", "`gui/namebox.png`", "`gui.namebox_borders` · `gui.namebox_tile`"],
                  ["Dialog / Confirm Frame", "`gui/frame.png`", "`gui.frame_borders` · `gui.frame_tile`"],
                  ["Skip Indicator Frame", "`gui/skip.png`", "`gui.skip_frame_borders`"],
                  ["Notify Toast Frame", "`gui/notify.png`", "`gui.notify_frame_borders`"],
                  ["NVL Fullscreen Backdrop", "`gui/nvl.png`", "`gui.nvl_borders`"],
                ],
              },
            ],
          },
          {
            label: "Buttons (10)",
            blocks: [
              {
                type: "table",
                headers: ["Slot Name", "Relative Path Under game/", "Linked 9-Slice Variables"],
                rows: [
                  ["Choice Idle / Hover", "`gui/button/choice_idle_background.png`, `choice_hover_background.png`", "`gui.choice_button_borders` · `gui.choice_button_tile`"],
                  ["Save Slot Idle / Hover", "`gui/button/slot_idle_background.png`, `slot_hover_background.png`", "`gui.slot_button_borders`"],
                  ["Generic Button Idle / Hover", "`gui/button/idle_background.png`, `hover_background.png`", "`gui.button_borders` · `gui.button_tile`"],
                  ["Checkbox Unchecked / Checked", "`gui/button/check_foreground.png`, `check_selected_foreground.png`", "`gui.check_button_borders`"],
                  ["Radio Unselected / Selected", "`gui/button/radio_foreground.png`, `radio_selected_foreground.png`", "`gui.radio_button_borders`"],
                ],
              },
            ],
          },
          {
            label: "Bars (8)",
            blocks: [
              {
                type: "table",
                headers: ["Slot Name", "Relative Path Under game/", "Linked 9-Slice Variables"],
                rows: [
                  ["Slider Idle / Hover Track", "`gui/slider/horizontal_idle_bar.png`, `horizontal_hover_bar.png`", "`gui.slider_borders` · `gui.slider_tile`"],
                  ["Slider Idle / Hover Thumb", "`gui/slider/horizontal_idle_thumb.png`, `horizontal_hover_thumb.png`", "(Thumbs render at native pixel dimensions)"],
                  ["Vertical Scrollbar Track / Thumb", "`gui/scrollbar/vertical_idle_bar.png`, `vertical_idle_thumb.png`", "`gui.vscrollbar_borders` · `gui.scrollbar_tile`"],
                  ["Progress Bar Filled / Unfilled", "`gui/bar/left.png`, `gui/bar/right.png`", "`gui.bar_borders` · `gui.bar_tile`"],
                ],
              },
            ],
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-borders", text: "4. Mastering the Visual 9-Slice Borders(...) Editor" },
      {
        type: "p",
        text: "When you import an ornate fantasy nameplate, pixel-art choice box, or frosted-glass confirmation panel, scaling the image naively into a wide banner or tall sidebar warps rounded corners into ovals and stretches border thickness unevenly. Ren'Py solves this with 9-slice `Borders(...)` objects, and the built-in **9-Slice Frame Borders Editor** eliminates pixel guesswork.",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-nine-slice.png",
        alt: "Visual 9-Slice Frame Borders Editor with three aspect-ratio stress previews",
        caption: "Figure 12-1: The 9-Slice Frame Borders Editor. Drag the four slice guides on the left to lock corners, toggle 8-arg custom padding and tile=True as needed, and validate stretching across Wide Banner, Tall Panel, and Compact Button previews on the right.",
      },
      { type: "h3", id: "gui-official-nineslice-4arg-vs-8arg", text: "4.1 Four-Argument vs Eight-Argument Borders (Including Negative Padding)" },
      {
        type: "ul",
        items: [
          "**Standard 4-argument form: `Borders(left, top, right, bottom)`**: Each number defines the pixel inset from the left, top, right, and bottom edges. The **4 corner patches outside those guides render strictly 1:1 without distortion**; top and bottom edges stretch horizontally only, left and right edges stretch vertically only, and the center fills both axes. By default, Ren'Py also reuses these four values as inner padding for text inside the button or frame.",
          "**Advanced 8-argument form: `Borders(l, t, r, b, pl, pt, pr, pb)`**: Enable **Custom inner padding (8-arg Borders)** to unlock the four padding fields (`Pad L / Pad T / Pad R / Pad B`). The first four values solely guard the decorative corners and drop shadows, while the last four independently control content inset.",
          "**When negative inner padding shines**: Suppose your modal frame PNG includes a `24px` outer glow and corner flourishes, forcing the first four slice guides to `32, 32, 32, 32` to protect the artwork. If you do not want the text pushed `32px` inward with excessive whitespace, or if you want a title badge to overlap the glow slightly, enable 8-arg mode and set smaller positive padding (`14, 10, 14, 10`) or even negative values (`-6, -4, -6, -4`) so content sits snugly inside the visual frame without breaking the slice guides.",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-tile-and-preview", text: "4.2 Tile Mode (tile=True) & Three-Shape Stress Testing" },
      {
        type: "ul",
        items: [
          "**When to enable `tile=True`**: If your frame border contains **pixel-art patterns, repeating lacework, metal rivets, or diagonal hatching**, default stretching (`tile=False`) smears the motif into blurry bands. Checking **Tile edges/center instead of stretch (`tile=True`)** tells Ren'Py to repeat the edge and center tiles crisply. Conversely, leave `tile=False` for smooth gradients or translucent glass panels so no tiling seams appear.",
          "**Live three-shape stress previews**: The right half of the editor renders three demanding target proportions at once: **Wide Banner** (simulating long choice buttons), **Tall Panel** (simulating vertical menu sidebars), and **Compact Button** (simulating short confirmation keys). Watch all three previews as you drag the guides to confirm crisp corners, uniform stroke weights, and balanced text margins, then click **Apply Borders**.",
        ],
      },
      {
        type: "split",
        actionTitle: "Slicing an Ornate Confirmation Frame in the 9-Slice Editor",
        codeTitle: "Standard Borders Code Written to 02_ve_gui.rpy",
        actionText: "In the **Artwork** tab, click **9-Slice** on the `gui/frame.png` card, make these adjustments, and click **Apply Borders**:",
        actionItems: [
          "Drag the four slice guides to `Left=28, Top=28, Right=28, Bottom=28` so they tightly enclose the carved corners.",
          "Check **Custom inner padding (8-arg Borders)** and enter `Pad L=16, Pad T=12, Pad R=16, Pad B=12` for comfortable text margins.",
          "Check **Tile edges/center instead of stretch (tile=True)**, verify clean borders across all three previews, and click **Apply Borders**.",
        ],
        code: `init offset = -2

# First 4 values lock the 28px ornate corners; last 4 set independent inner text padding
define gui.frame_borders = Borders(28, 28, 28, 28, 16, 12, 16, 12)
define gui.frame_tile = True`,
      },
      { type: "h2", id: "gui-official-nineslice-faq", text: "5. Official Screens & 9-Slice FAQ" },
      {
        type: "faq",
        items: [
          {
            q: "Why do the 9-slice guide values stop at half the image width or height?",
            a: "That is a built-in safety clamp (`clampNineSliceBorders`). If left plus right exceeds the total image width, the stretchable center collapses to zero or negative width and triggers rendering glitches in Ren'Py. If your corners are unusually large, give the source PNG a wider center area before importing.",
          },
          {
            q: "After customizing `screen navigation`, will the stock navigation menu in `screens.rpy` render twice?",
            a: "No. Exported `game/ve_generated/02_ve_gui.rpy` loads after `screens.rpy` within `init offset = -1`, so your `screen navigation()` and `screen quick_menu()` cleanly override the stock definitions.",
          },
          {
            q: "I replaced `presplash.png`, but it flashes past almost instantly or barely appears on launch. Why?",
            a: "Small projects on an SSD initialize in tens of milliseconds, so `presplash.png` only stays up while Ren'Py loads. To present an animated brand logo or a 2+ second intro card, use the `splashscreen` label staging workflow covered in Chapter 10.",
          },
        ],
      },
    ],
  },
  {
    id: "gui-custom-screens",
    navTitle: "13. Building Custom Screens in Practice",
    title: "Building Custom Screens: 6 Verified Templates & 15 Official Widgets",
    lead: "Beyond polishing Ren'Py's built-in screens, stat-raisers, RPGs, mystery adventures, and dating sims often need dedicated HUD overlays, character bond cards, multi-slot inventories, or chapter banners. This chapter shows how to assemble custom screens on the 16:9 canvas using 6 lint-verified templates and 15 official widgets, understand flow vs free positioning, and invoke your screens cleanly from story scripts.",
    blocks: [
      { type: "h2", id: "gui-custom-screens-templates", text: "1. Start in 10 Seconds with 6 Lint-Verified Templates" },
      {
        type: "p",
        text: "Click **+ Template** beside **Custom Screens** in the left pane to open the template picker. All 6 built-in templates generate 100% standard Ren'Py Screen Language verified against Ren'Py Lint. Creating multiple copies from the same template automatically increments the screen name (such as `status_hud_2`) to avoid collisions.",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-templates.png",
        alt: "Custom Screen template picker showing 6 built-in layouts and widget composition",
        caption: "Figure 13-1: Six ready-to-use custom screen templates. Starting from pre-built `frame`, `hbox`, and `vbox` hierarchies saves significant nesting boilerplate.",
      },
      {
        type: "table",
        headers: ["Template Name", "Default Screen Name", "Mode & Layer", "Structure & Cross-Resolution Strategy"],
        rows: [
          [
            "**Character Status HUD**",
            "`status_hud`",
            "Non-modal · `zorder 50`",
            "Anchored top-left (`xpos 32, ypos 28`). Outer card frame wrapping an `hbox` with an avatar box on the left and a `vbox` on the right (speaker name, affection/HP `bar`, energy and gold stats). Designed to persist during gameplay via `show screen`.",
          ],
          [
            "**Character Profile / Bond Modal**",
            "`character_profile`",
            "Modal `modal True` · `zorder 90`",
            "Centered automatically with `xalign 0.5, yalign 0.5` so it stays dead center at both 720p and 1080p. Features a left portrait frame and a right column with name, bio, bond gauge, `null` spacer, and a Close button bound to `Return()`.",
          ],
          [
            "**Inventory / CG Grid**",
            "`inventory_menu`",
            "Modal `modal True` · `zorder 85`",
            "Centered panel with a top title-and-Back `hbox` header above a 3-column × 2-row `grid` containing 6 card button slots. Ideal for backpacks, evidence boards, or collectible galleries.",
          ],
          [
            "**Chapter / Location Banner**",
            "`chapter_banner`",
            "Non-modal · `zorder 70`",
            "Screen-centered (`xalign 0.5, yalign 0.5`) three-line vertical stack: chapter tag, large display title, and date/weather subtitle. Pairs naturally with `pause` and `dissolve` for chapter openings.",
          ],
          [
            "**Bottom Action Dock**",
            "`action_dock`",
            "Non-modal · `zorder 60`",
            "Floats cleanly along the bottom edge (`xalign 0.5, yalign 0.96`) with four horizontal quick-access buttons (`Map`, `Bag`, `Bond`, `Menu`) that stay centered across resolutions.",
          ],
          [
            "**Blank Canvas**",
            "`custom_screen`",
            "Non-modal · `zorder 50`",
            "Completely empty screen for building bespoke image-button maps, point-and-click hotspots, or mini-game panels from scratch.",
          ],
        ],
      },
      { type: "h2", id: "gui-custom-screens-widgets", text: "2. Reference Guide to All 15 Official Ren'Py Widgets" },
      {
        type: "p",
        text: "When a custom screen is selected, the center toolbar displays the widget palette: 10 everyday widgets are directly clickable across the bar, and 5 specialized widgets live under the **More ▾** menu. If a container is currently selected, newly inserted widgets append inside it as children; otherwise they insert at the screen root.",
      },
      {
        type: "table",
        headers: ["Category", "Widget Type", "Toolbar Label", "Key Properties & Common Uses"],
        rows: [
          ["Layout Container", "`frame`", "Frame", "General visual card with a background image or translucent hex fill and `padding`. The go-to shell for modals and HUDs."],
          ["Layout Container", "`window`", "Window", "Semantically represents a dialogue or overlay window container, similar to `frame`. Located under **More ▾**."],
          ["Layout Container", "`vbox`", "VBox", "Vertical flow container that stacks child widgets top-to-bottom using `spacing`."],
          ["Layout Container", "`hbox`", "HBox", "Horizontal flow container that arranges child widgets side-by-side using `spacing`."],
          ["Layout Container", "`grid`", "Grid", "Uniform row/column grid container with configurable **Columns (`gridColumns`)** and **Rows (`gridRows`)**. Built for inventories and CG walls."],
          ["Layout Container", "`fixed`", "Fixed", "Free-positioning area where child elements can overlap at independent `xpos`/`ypos` coordinates. Located under **More ▾**."],
          ["Layout Container", "`viewport`", "Viewport", "Fixed-size scrollable region preconfigured with `scrollbars \"vertical\"` and `mousewheel True` for long codex entries or large inventories. Located under **More ▾**."],
          ["Content Widget", "`text`", "Text", "Renders localized strings `_(\"...\")` or dynamic interpolation when **Raw Ren'Py expression** is checked (e.g. `\"Energy: [energy]/100\"`)."],
          ["Interactive Widget", "`textbutton`", "Button", "Clickable labeled button with background and padding; bind its behavior directly in the right **Action** builder."],
          ["Interactive Widget", "`imagebutton`", "ImgBtn", "Graphical button driven by `idle` and `hover` images. Ideal for map pins and illustrated icon buttons."],
          ["Content Widget", "`add`", "Image", "Places any PNG/WebP sprite, avatar, or decorative graphic from `game/` with a project image picker."],
          ["Value Widget", "`bar`", "Bar", "Horizontal HP, affection, or XP gauge supporting `StaticValue(78, 100)` or smooth `AnimatedValue(...)` bound to live game variables."],
          ["Value Widget", "`vbar`", "VBar", "Vertical value gauge (charge meters, thermometers, vertical affinity bars). Located under **More ▾**."],
          ["Interactive Widget", "`input`", "Input", "Text entry field for custom protagonist names or keypad codes, with configurable max character `length`."],
          ["Layout Helper", "`null`", "Spacer", "Invisible `width`/`height` spacing block for pushing elements apart inside a `vbox` or `hbox`. Located under **More ▾**."],
        ],
      },
      { type: "h2", id: "gui-custom-screens-flow-vs-free", text: "3. Flow Layout vs Free Positioning & <= 1px Runtime Parity" },
      {
        type: "p",
        text: "Understanding the difference between **flow layout** and **free positioning** is the single most important concept when assembling custom screens. Once you know how the studio manages both, you get effortless automatic alignment alongside pixel-accurate placement whenever you need it.",
      },
      {
        type: "ul",
        items: [
          "**Flow container protection (`vbox` / `hbox` / `grid`)**: When a button or text label sits inside a `vbox`, `hbox`, or `grid` without explicit `xpos`/`ypos`, the Properties panel displays a **Flow layout (inside ...)** badge and marks `X (xpos)` and `Y (ypos)` as auto-managed. Dragging the widget will not accidentally inject absolute coordinates and break the row; instead, use **Move Up** and **Move Down** to reorder it cleanly within the container.",
          "**One-click toggle between flow and free positioning**: Need to pull one specific child out of flow for custom placement? Click **Switch to Free Position** in the inspector or context menu to capture its current visual coordinates and unlock free dragging. Click **Back to Flow Layout** anytime to clear absolute coordinates and rejoin the container flow.",
          "**Automatic conflict stripping for <= 1px runtime parity**: Many template root cards begin with `xalign 0.5` and `yalign 0.5` so they stay centered. In Ren'Py, keeping `xalign 0.5` alongside a newly written `xpos 200` causes anchor-offset drift between design preview and actual execution. Whenever you drag a free-positioned widget on the canvas, the studio snapshots its exact rendered pixel position, automatically strips all conflicting alignment properties (`xalign`, `yalign`, `align`, `xanchor`, `yanchor`, `anchor`, `pos`, `xcenter`, `ycenter`, `xoffset`, `yoffset`, `offset`), and writes clean integer `xpos` and `ypos` values so the canvas matches `renpy.exe` within `<= 1px`.",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "Keep Centered Modals Resolution-Independent",
        text: "For centered modals like character profiles or inventory grids, if you want to preserve `xalign 0.5` and `yalign 0.5` instead of converting the root card to fixed pixel coordinates, adjust **Width (`xsize`)** and **Height (`ysize`)** in the right inspector rather than dragging the outer root frame on the canvas. Your dialog resizes while remaining centered at every resolution.",
      },
      { type: "h2", id: "gui-custom-screens-editing-actions", text: "4. Fast Canvas Workflows, Action Builder & Shortcuts" },
      { type: "h3", id: "gui-custom-screens-canvas-ux", text: "4.1 Inline Text Editing, Snap Guides & Four Ways to Delete" },
      {
        type: "ul",
        items: [
          "**Double-click inline editing**: **Double-click** any `text` or `textbutton` directly on the 16:9 canvas to edit its caption in place. Press [[Enter]] to commit or [[Esc]] to cancel; localization wrappers `_(\"...\")` and raw expression mode are preserved automatically.",
          "**Snap center guides & pixel grid**: With **Snap** enabled in the toolbar, dragging a free-positioned widget within `±10px` of the horizontal or vertical canvas centerline snaps onto center with bright alignment guides; everywhere else snaps cleanly to a `4px` grid.",
          "**Four convenient ways to delete a widget**: (1) select it and press [[Delete]] or [[Backspace]]; (2) click the red trash icon on the floating selection bar above the widget; (3) right-click the widget on the canvas or in the **Elements & Layers** tree and select **Delete Widget**; or (4) click the red **Delete Widget** button at the bottom of the right Properties tab.",
          "**Per-screen Undo/Redo & deep Duplicate**: Every custom screen tracks its own undo history via [[Ctrl+Z]] and [[Ctrl+Y]]. Select any widget (including deeply nested container trees) and press [[Ctrl+D]] to deep-clone the entire subtree in one keystroke.",
        ],
      },
      { type: "h3", id: "gui-custom-screens-actions", text: "4.2 Visual Action Builder" },
      {
        type: "p",
        text: "Select any `textbutton` or `imagebutton` and configure its behavior in the right **Action** section. For chained actions or `Show`/`Hide`/`Notify` calls, switch the dropdown to **Custom Expression...** to write any valid Ren'Py action or action list directly:",
      },
      {
        type: "table",
        headers: ["Action Type", "Argument Example", "Behavior & Typical Use Case"],
        rows: [
          ["**`Return()`**", "(No argument, or an optional return value)", "Closes a modal screen opened with `call screen` and resumes the calling script."],
          ["**`ShowMenu`**", "`\"preferences\"` / `\"save\"`", "Opens Preferences, Save/Load, or any custom menu screen."],
          ["**`Jump`**", "`\"chapter_2\"`", "Jumps immediately to the target story `label` (useful for interactive map chapters)."],
          ["**`SetVariable`**", "`\"affection\", affection + 10`", "Updates a story variable to a new numeric or string value."],
          ["**`ToggleVariable`**", "`\"show_hints\"`", "Flips a boolean flag between `True` and `False`."],
          ["**`Function`**", "`renpy.notify, \"Reward claimed!\"`", "Calls any Python callable; built-in templates use it for quick toast notifications."],
          ["**Custom Expression...**", "`Show(\"character_profile\")`, `Hide(\"status_hud\")`, or `Notify(\"Key acquired\")`", "Select **Custom Expression...** to write `Show(\"...\")`, `Hide(\"...\")`, `Notify(\"...\")`, or a multi-action list such as `[SetVariable(\"gold\", gold - 50), Notify(\"Purchased!\"), Hide(\"shop_panel\")]`."],
        ],
      },
      { type: "h2", id: "gui-custom-screens-preview-story", text: "5. Live Preview in Ren'Py & Calling Custom Screens from Story Graphs" },
      {
        type: "p",
        text: "After assembling a custom screen, complete the full loop: **Preview in Ren'Py -> Export GUI .rpy -> Invoke via a Screen node in the Story Workbench**. This verifies both visual polish and live variable bindings.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Bind real story variables (affection example)",
            text: "Inside `status_hud`, select `Affection Bar` and change its **Value** from the placeholder `StaticValue(78, 100)` to `StaticValue(affection, 100)` (or `AnimatedValue(value=affection, range=100, delay=0.4)` for smooth easing). Then double-click the stats text, check **Raw Ren'Py expression**, and enter `_(\"Affection: [affection]/100   Gold: [gold]\")`.",
          },
          {
            title: "Verify live inside renpy.exe with Preview in Ren'Py",
            text: "Click **Preview in Ren'Py** in the top-right header. The studio generates a temporary `_ve_gui_preview` entry label and launches `renpy.exe` straight into `call screen <your_screen>` (or builds live dialogue, choice, or confirm contexts for the 10 official screens). Test button hovers, text clarity, and click actions directly in the engine window.",
          },
          {
            title: "Export to 02_ve_gui.rpy",
            text: "Once verified, click **Export GUI .rpy** to write your global theme, official screen overrides, and all custom screens to `game/ve_generated/02_ve_gui.rpy`. You can also expand the **Ren'Py Screen Code** drawer at the bottom of the right inspector at any time to inspect the live compiled output.",
          },
          {
            title: "Show, call, and hide from the Story Workbench",
            text: "Switch back to the main Story Workbench and insert a **Screen** node. For persistent HUD overlays (`status_hud`, `action_dock`), choose **`show screen`** so dialogue continues flowing, and pair it later with **`hide screen`** to dismiss it. For blocking modals (`character_profile`, `inventory_menu`), choose **`call screen`** so the script pauses until the player clicks a button wired to `Return()`.",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Create a Profile Modal & Wire It into a Scene",
        codeTitle: "02_ve_gui.rpy Definition + 01_ve_story.rpy Invocation",
        actionText: "Build `character_profile` and `status_hud` from templates in GUI Studio, export them, then orchestrate them in the Story Workbench using `Screen` nodes:",
        actionItems: [
          "GUI Studio: create `character_profile` and `status_hud`, bind the bar value to `affection`, and verify the Close button action is `Return()`.",
          "GUI Studio: verify with **Preview in Ren'Py**, then click **Export GUI .rpy**.",
          "Story Workbench: place `Screen (show)` for `status_hud` at scene start, `Screen (call)` for `character_profile` after dialogue, and `Screen (hide)` for `status_hud` before switching scenes.",
        ],
        code: `# === game/ve_generated/02_ve_gui.rpy (init offset = -1) ===
screen character_profile():
    modal True
    zorder 90
    frame:
        xalign 0.5
        yalign 0.5
        xsize 840
        ysize 500
        padding (28, 24)
        background "#101521f0"
        hbox:
            spacing 26
            frame:
                xsize 260
                ysize 440
                padding (12, 12)
                background "#1d2638e6"
                add "images/eileen_portrait.png" xalign 0.5 yalign 0.5
            vbox:
                spacing 14
                text _("Eileen") size 38 color "#f26d5b"
                text _("Student council vice president who loves stargazing and classic detective novels.") xsize 480 size 21 color "#e2e8f0"
                text _("Current Affection: [affection] / 100") size 20 color "#94a3b8"
                bar value StaticValue(affection, 100) xsize 440 ysize 22
                null height 24
                textbutton _("Close") action Return() padding (28, 10) background "#263248f0"

# === game/ve_generated/01_ve_story.rpy (Story Invocation) ===
label start:
    $ affection = 82
    show screen status_hud
    e "Our status HUD is now docked in the top-left corner. Let's open the character profile card next."
    call screen character_profile
    e "Once the profile card closes, the story resumes seamlessly right here."
    hide screen status_hud
    return`,
      },
      { type: "h2", id: "gui-custom-screens-faq", text: "6. Custom Screen Troubleshooting FAQ" },
      {
        type: "faq",
        items: [
          {
            q: "When should I use `show screen` vs `call screen`?",
            a: "Follow one simple rule: **use `show screen` for non-blocking overlays** that stay up while players keep advancing dialogue (status HUDs, chapter banners, bottom docks), and dismiss them later with `hide screen`. **Use `call screen` for blocking interactive modals** that must pause the script until the player finishes (profile cards, inventories, keypads, mini-games), making sure at least one button runs `Return()`.",
          },
          {
            q: "I opened my custom `modal True` screen and now clicking anywhere does nothing. Why is the game stuck?",
            a: "A screen with `modal True` intercepts all pointer input so clicks cannot fall through to the dialogue box behind it. If you removed the default Close button, there is no way to exit. Always keep at least one button wired to `action Return()` on modal screens, or bind `action Hide(\"screen_name\")` on non-modal screens opened with `show screen`.",
          },
          {
            q: "Binding `StaticValue(affection, 100)` inside `status_hud` raises `NameError: name 'affection' is not defined`. How do I fix it?",
            a: "Declare `default affection = 0` in the Story Workbench **Variables** panel first (see Chapter 6). Because `default` initializes missing variables automatically on both fresh playthroughs and older saves, the screen can always evaluate `affection` safely without raising a `NameError`.",
          },
        ],
      },
    ],
  }
);
