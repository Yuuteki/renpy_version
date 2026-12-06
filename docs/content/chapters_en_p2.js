window.MANUAL_CHAPTERS["en"].push(
  {
    id: "dialogue-narrative",
    navTitle: "5. Dialogue & Modern Narrative Modes",
    title: "Dialogue System & Modern Narrative Modes",
    lead: "Master standard ADV dialogue, per-line voice binding, Ren'Py rich text tags, and v1.0's native visual workflows for comic-style Speech Bubbles, full-screen NVL prose, and simultaneous dual-speaker lines (multiple=2). Preview every presentation mode live on the 16:9 Stage and compile directly to clean Ren'Py 8.5.2 scripts.",
    blocks: [
      {
        type: "h2",
        id: "dialogue-narrative-adv",
        text: "Standard ADV Dialogue Blocks, Voice Binding & Rich Text Tags",
      },
      {
        type: "p",
        text: "ADV (the classic bottom dialogue box) is the backbone of visual novel storytelling. When you add or select any `Dialogue` block on the canvas, the right-hand Inspector exposes five configuration areas in order: **Speaker**, **Voice**, **Content**, **Text Tools**, and **NVL / Bubble / Multiple**.",
      },
      {
        type: "ul",
        items: [
          "**Speakers & Narration**: Choose any character defined in the left sidebar (such as `eileen` or `lucy`) from the `Speaker` dropdown. Leaving it set to `Narrator` exports a standard narration line with no character prefix (equivalent to a `None` speaker).",
          "**Multi-Paragraph Lines in One Block**: Inside the `Content` textarea, separate paragraphs with **one blank line** to export sequential dialogue statements from a single block. This keeps long monologues readable instead of scattering them across dozens of tiny nodes.",
          "**Per-Line Voice Binding (`voice`)**: Checking `Voice` switches the text area to a structured **Voice Lines** list. Each line can reference an imported voice clip or a custom audio path. On export, the compiler automatically emits a `voice \"audio/...\"` statement directly above each line, preserving full compatibility with Ren'Py voice playback, auto-skip, and dialogue history replay.",
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-text-tags",
        text: "Text Tools Toolbar & Common Ren'Py Rich Text Tags",
      },
      {
        type: "p",
        text: "Expand the **Text Tools** section in the Inspector to insert variable interpolations `[var]`, line breaks `\\n`, inline formatting tags, escape sequences, and pacing controls directly at the cursor without memorizing syntax. The reference table below covers the most frequently used Ren'Py text tags and escapes:",
      },
      {
        type: "table",
        headers: ["Tag / Syntax", "Purpose", "Example & Runtime Effect"],
        rows: [
          ["`{b}...{/b}`", "Bold emphasis", "`Make sure you reach the rooftop {b}before sunset{/b}.`"],
          ["`{i}...{/i}`", "Italic styling (commonly used for internal monologue or foreign terms)", "`{i}Was that silhouette really her?{/i}`"],
          ["`{color=#RRGGBB}...{/color}`", "Override text color locally with a hex value", "`Clue discovered: {color=#f26d5b}Old Observatory Key{/color}.`"],
          ["`{size=+N}` / `{size=N}`", "Adjust font size relatively or set an absolute pixel size", "`{size=+8}Don't look back!{/size}` works well for sudden shouts"],
          ["`{w=0.5}` / `{w}`", "Pause for a fixed duration in seconds, or wait for a click before continuing", "`Counting to three...{w=0.5} one,{w=0.5} two,{w=0.5} three!`"],
          ["`{p}`", "Paragraph pause: insert a line break and wait for a click before appending the next paragraph", "`First diary entry.{p}Clicking reveals the second paragraph in the same box.`"],
          ["`{cps=25}...{/cps}`", "Override typewriter speed in characters per second (`0` displays immediately)", "`{cps=12}The signal is breaking up...{/cps}`"],
          ["`{nw}`", "No-wait: advance immediately to the next statement once text finishes (ideal for interruptions)", "`Wait, I've been meaning to tell you{nw}` -> next line cuts in immediately"],
          ["`{fast}`", "Skip typewriter animation for everything before `{fast}` and reveal it instantly", "`Previously shown text{fast}{w=0.3} followed by newly typed text.`"],
          ["`%%` / `{{` / `[[`", "Literal escapes for `%`, `{`, and `[` characters", "`Sync 100%%`, `Use {{ and [[ to avoid triggering tags or interpolation`"],
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# Standard export combining voice, pacing, pauses, inline color, and escaped braces
voice "audio/voice/eileen_012.ogg"
eileen "Sync rate reached 98%%.{w=0.4} Remember this command: {color=#f26d5b}{b}{{OPEN_GATE}}{/b}{/color}!{p}{cps=15}If I don't make it back...{/cps}{nw}"
lucy "Stop talking like that. We're going in together."`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "Avoiding Interpolation and Tag Errors with Brackets or Braces",
        text: "Ren'Py parses single `[name]` brackets as Python variable interpolation and `{tag}` braces as text tags. Whenever your dialogue needs literal brackets or braces (for example, terminal logs or code snippets), insert `[[` or `{{` from the Text Tools toolbar so the runtime does not raise a `NameError` or an invalid text tag exception.",
      },
      {
        type: "h2",
        id: "dialogue-narrative-bubble",
        text: "Comic-Style Speech Bubbles (kind=bubble)",
      },
      {
        type: "p",
        text: "Ren'Py 8.x ships with a built-in Speech Bubble system, but the traditional workflow requires launching the game, pressing Shift+B repeatedly to draw rectangles, saving `bubble.json`, and keeping that external database synced by hand. Ren'Py Visual Editor v1.0 lets you drag and resize bubbles directly on the 16:9 Stage, pick from 5 tail styles in real time, and ship identical coordinates in production builds.",
      },
      {
        type: "figure",
        src: "./assets/guide/bubble-stage.png",
        alt: "16:9 Stage speech bubble positioning and Inspector configuration",
        caption: "Selecting a bubble dialogue block lets you drag and resize the bubble directly on the 16:9 Stage while the Inspector keeps X, Y, W, H coordinates and tail presets synced in real time.",
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-char",
        text: "Step 1: Create a Bubble Character with Automatic Image Tag Protection",
      },
      {
        type: "steps",
        items: [
          {
            title: "Create a character with Kind set to bubble",
            text: "Open the **Characters** panel on the left sidebar, create a new character (for example, variable ID `eb` with display name `Eileen`), and set **Kind** to `bubble`.",
          },
          {
            title: "Optionally enable bubble history retention (`retain=True`)",
            text: "Check **Retain previous bubbles on screen (retain=True)** to keep earlier bubbles visible like panels in a comic strip, which works great for rapid banter or multi-character exchanges. Leave it unchecked if only the active line should appear.",
          },
          {
            title: "Automatic `image` tag safeguard against runtime crashes",
            text: "Ren'Py's core `00speechbubble.rpy` requires every `kind=bubble` character to carry a valid `image` tag so it can index `bubble.tag_properties`; omitting it triggers a runtime error. Even if you leave **Image Tag** blank, the v1.0 exporter automatically fills in `image=\"<character_id>\"` (such as `image=\"eb\"`) so the game launches cleanly without errors.",
          },
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-stage",
        text: "Step 2: Drag-to-Position on the 16:9 Stage & 5 Tail Presets",
      },
      {
        type: "p",
        text: "In your `Dialogue` block's Inspector, assign the newly created bubble character as **Speaker**, expand **NVL / Bubble / Multiple**, and check **Custom bubble position on 16:9 stage**. Both the PiP preview and the full-screen Stage Director immediately render an interactive bubble overlay: drag the bubble body to adjust `X / Y`, and drag the corner handles to resize `W / H` in the `1920x1080` reference coordinate space (minimum size is clamped to `180x96` to prevent text clipping).",
      },
      {
        type: "table",
        headers: ["Preset Value (`properties`)", "Inspector Label", "Recommended Framing & Use Case"],
        rows: [
          ["`bottom_left`", "Bottom Left", "Character stands on the left; bubble sits above and to their right (recommended default)"],
          ["`bottom_right`", "Bottom Right", "Character stands on the right; bubble sits above and to their left"],
          ["`top_left`", "Top Left", "High-angle shot or close-up where the bubble hangs below and to the left"],
          ["`top_right`", "Top Right", "Character occupies the upper-right frame; placing the bubble below keeps their face clear"],
          ["`thought`", "Thought Cloud", "Cloud-shaped bubble for unspoken thoughts, internal reactions, or flashbacks"],
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-db",
        text: "Under the Hood: Deterministic id ve_bubble_... & Dual Sync to bubble.db",
      },
      {
        type: "p",
        text: "At runtime, Ren'Py checks `bubble.db[say_id]` first (populated by its built-in bubble editor) and falls back to `bubble.tag_properties[image_tag]`. Relying solely on an external `bubble.json` file makes coordinates fragile whenever you edit text or ship with `config.developer = False`. For every block with custom bubble positioning enabled, v1.0 generates a deterministic statement identifier `id ve_bubble_<label_id>_<node_id>` and updates both `bubble.tag_properties` and `bubble.db` right before the line executes, guaranteeing identical layout across development and release builds.",
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Bubble Character + Stage Drag)",
        codeTitle: "Generated Standard Ren'Py Bubble Script (.rpy)",
        actionText: "Create `kind=bubble` character `eb` with `retain=True` checked. On the dialogue block, open `NVL / Bubble / Multiple`, enable custom bubble position, drag to `(720, 140, 520, 180)`, and pick `Bottom Left`.",
        actionItems: [
          "Character `eb` automatically binds `image=\"eb\"`",
          "Adjust bubble geometry visually on the Stage or fine-tune `X / Y / W / H` inputs",
          "Exporter emits a deterministic `id ve_bubble_...` and syncs both `bubble.tag_properties` and `bubble.db`",
        ],
        code: `define eb = Character(
    _("Eileen"),
    kind=bubble,
    retain=True,
    image="eb",
    who_color="#f26d5b"
)

label start:
    # @ve:node=label_start:dialogue_3
    $ bubble.tag_properties["eb"] = { "area": (720, 140, 520, 180), "properties": "bottom_left" }
    $ if getattr(bubble, "db", None) is not None: python_dict.update(bubble.db["ve_bubble_label_start_dialogue_3"], { "area": (720, 140, 520, 180), "properties": "bottom_left" })
    eb "You can drag and resize speech bubbles right on the 16:9 stage!" id ve_bubble_label_start_dialogue_3`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-nvl",
        text: "Full-Screen NVL Prose Mode (kind=nvl)",
      },
      {
        type: "p",
        text: "When a scene calls for extended introspection, diary excerpts, letters, or dramatic full-screen narration, switch to **NVL mode**. NVL lines stack from top to bottom over a translucent backdrop until you explicitly flip the page with `nvl clear`.",
      },
      {
        type: "figure",
        src: "./assets/guide/nvl-stage.png",
        alt: "16:9 Stage NVL multi-line stacked preview and nvl clear configuration",
        caption: "The PiP Stage automatically walks upstream NVL blocks to preview accumulated lines on the page, while the Inspector lets you schedule nvl clear before or after the current line.",
      },
      {
        type: "ul",
        items: [
          "**Create an NVL Character**: In the left **Characters** panel, create a character (such as variable ID `n`) and set **Kind** to `nvl` (exported as `kind=nvl`). For pure book-style narration, leave the display name empty so it exports `Character(None, kind=nvl)`.",
          "**Control Page Breaks (`NVL Clear`)**: Inside **NVL / Bubble / Multiple**, the `NVL Clear` dropdown offers three options: `None` (append directly below previous lines), `Clear before line (nvl clear)` (wipe the page before showing this line to start a fresh page), and `Clear after line (nvl clear)` (wipe the page right after the player advances past this line, ideal before returning to ADV mode).",
          "**Isolating a Single Dramatic Line**: To give one pivotal line its own dedicated page, set the preceding NVL block to `Clear after line` and also set the target block to `Clear after line`, or set both the target block and the following block to `Clear before line` so every click aligns cleanly with a page turn.",
          "**Live Multi-Line Context Preview**: The 16:9 Stage includes an upstream history walker. Selecting any NVL block traces back along connected edges to the most recent `nvl clear`, letting you verify visually whether the page is getting too tall before it overflows the bottom edge.",
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Stacked NVL Lines + Page Clear)",
        codeTitle: "Generated Standard Ren'Py NVL Script (.rpy)",
        actionText: "Set the first NVL block to `Clear before line (nvl clear)`, leave middle blocks on `None`, and set the final NVL block to `Clear after line (nvl clear)` to transition cleanly back into ADV dialogue.",
        actionItems: [
          "Character `n` configured with `kind=nvl`",
          "Block 1: `NVL Clear = Clear before line (nvl clear)`",
          "Block 2: `NVL Clear = Clear after line (nvl clear)`",
        ],
        code: `define n = Character(
    None,
    kind=nvl
)

label flashback_diary:
    nvl clear
    n "October 12, rain. The iron gate to the observatory has been left ajar since last night."
    n "If the sky clears tomorrow, I'm going to develop that roll of film once and for all."
    nvl clear`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-multiple",
        text: "Simultaneous Dual-Speaker Dialogue (multiple=2)",
      },
      {
        type: "p",
        text: "Dual-speaker dialogue is one of Ren'Py's most expressive theatrical tools, perfect for two characters shouting in unison, contrasting inner thoughts shown side by side, or overlapping lines across a phone call. In v1.0, both lines live inside a single `Dialogue` block so the pair never drifts apart during graph refactoring.",
      },
      {
        type: "steps",
        items: [
          {
            title: "Enter the primary speaker and line",
            text: "Select the first speaker (for example, `eileen`) and write her primary dialogue line as usual.",
          },
          {
            title: "Enable simultaneous dual-speaker mode",
            text: "Expand **NVL / Bubble / Multiple** in the Inspector and check **Show 2 characters speaking simultaneously**.",
          },
          {
            title: "Pick the second speaker and enter the paired line",
            text: "In the revealed fields, choose **Second Speaker** (such as `lucy`, or `Narrator`) and fill in **Second Line**. The 16:9 Stage immediately switches to a split side-by-side preview of both dialogue boxes.",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Enabling multiple=2)",
        codeTitle: "Generated Paired (multiple=2) Script",
        actionText: "Select `eileen` as the primary speaker, check \"Show 2 characters speaking simultaneously\", choose `lucy` as Second Speaker, and enter the second line.",
        actionItems: [
          "Both paired lines stay attached to one block when moving or rewiring nodes",
          "If the primary Content contains multiple blank-line paragraphs, `(multiple=2)` attaches automatically to the final paragraph paired with the Second Line",
        ],
        code: `label rooftop_sync:
    # @ve:node=label_rooftop_sync:dialogue_7
    eileen "We can even deliver two lines at the exact same instant!" (multiple=2)
    lucy "And without hand-typing repeated arguments." (multiple=2)`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-faq",
        text: "Narrative Mode FAQ & Pitfalls",
      },
      {
        type: "faq",
        items: [
          {
            q: "Why does the previous NVL page remain on screen after switching back to standard ADV dialogue?",
            a: "The final NVL block did not emit `nvl clear`. Open **NVL / Bubble / Multiple** on that last NVL block and set `NVL Clear` to **Clear after line (nvl clear)**. Ren'Py will clear the NVL overlay as soon as the player advances to the next ADV block.",
          },
          {
            q: "If I rename a bubble character or swap its sprite, will 00speechbubble.rpy throw an error on launch?",
            a: "No. As long as the character's Kind remains `bubble`, the exporter guarantees a valid `image=\"...\"` argument on `Character(..., kind=bubble, image=\"...\")` and updates both `bubble.tag_properties` and the deterministic `bubble.db[\"ve_bubble_...\"]` entry before each positioned line, even when `config.developer = False` in packaged builds.",
          },
          {
            q: "Do I need to customize screens.rpy to use dual-speaker dialogue (multiple=2)?",
            a: "No. Standard Ren'Py 8.x `screens.rpy` templates already support `multiple_dialogue` styling out of the box, so consecutive `(multiple=2)` statements render side by side automatically. If you build a custom `say` screen in the GUI Studio, simply preserve the standard `multiple` parameter pass-through.",
          },
          {
            q: "Can I combine custom speech bubble coordinates and multiple=2 on the same Dialogue block?",
            a: "While Ren'Py allows `multiple=2` with bubble characters syntactically, standard ADV split columns read much more cleanly for simultaneous lines. For a comic-style two-bubble spread, chain two consecutive `kind=bubble` dialogue blocks with `retain=True` enabled for tighter layout control.",
          },
        ],
      },
    ],
  },
  {
    id: "logic-variables",
    navTitle: "6. Branching, Variables & Flow Control",
    title: "Branching, Variables, Persistent State & Flow Control",
    lead: "Interactive storytelling depends on branching choices and reliable state tracking. This chapter covers player choice menus (`menu`), automatic conditional routing (`if` / `elif` / `else`), multi-label script architecture (`jump` / `call` / `return`), save-scoped `default` variables versus cross-playthrough `persistent.*` state, plus player input, Python blocks, and achievements.",
    blocks: [
      {
        type: "h2",
        id: "logic-variables-menu",
        text: "Player Choice Menus (Menu Block)",
      },
      {
        type: "p",
        text: "The `Menu` block presents interactive choice buttons at pivotal story moments so the player decides what happens next. Once you place a `Menu` block on the canvas, the Inspector lets you enter an optional prompt caption, add or reorder any number of choices, and gate individual choices behind conditions.",
      },
      {
        type: "ul",
        items: [
          "**Prompt / Caption**: Optional. When filled in, the bottom dialogue box keeps this prompt line visible while choices are displayed (for example, `The iron rooftop door is locked tight. What now?`) so players always have context.",
          "**Conditional Choices (`if ...`)**: Every choice can specify its own visibility condition. Use the **Default Variable** quick builder to pick a declared variable and comparison operator, or write any Python expression such as `has_key` or `affection >= 3`. Whenever the expression evaluates to `False`, that choice is hidden automatically.",
          "**Multi-Port Branching & Clean Reconvergence**: Each choice creates its own output port on the right edge of the `Menu` block. Connect each port to choice-specific reactions or variable updates, then wire the tail of every short branch back into **the same downstream main-story block** to form a clean diamond merge without duplicating shared text.",
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Menu Block with Conditional Choice)",
        codeTitle: "Generated Standard Ren'Py menu Script",
        actionText: "Add a `Menu` block, fill in the prompt caption, create 3 choices, add the condition `has_key` to choice 3, and connect all three output ports to their respective branches.",
        actionItems: [
          "Empty choice branches never cause syntax errors; the exporter automatically inserts `pass`",
          "Keep short 2 to 5 line detours inside the current label and merge them back; use `Jump` to enter a separate label for full-chapter route splits",
        ],
        code: `label rooftop_door:
    menu:
        "The iron rooftop door is locked tight. What now?"
        "Knock to see if anyone is inside":
            eileen "Hello? Is anybody in there?"
            $ courage += 1
        "Head back to the classroom for clues":
            jump act1_classroom
        "Unlock it with the rusted brass key" if has_key:
            $ opened_rooftop = True
            jump rooftop_secret`,
      },
      {
        type: "h2",
        id: "logic-variables-condition",
        text: "Automatic Conditional Routing (if / elif / else Block)",
      },
      {
        type: "p",
        text: "Unlike a `Menu` block that waits for player input, a `Condition` block evaluates silently at runtime and routes execution based on affection scores, inventory items, or cross-playthrough flags. It is the core building block for multi-ending checks, first-meeting versus reunion variants, and route locks.",
      },
      {
        type: "ul",
        items: [
          "**Top-Down Branch Evaluation**: Every `Condition` block starts with an `if` branch and a fallback `else` branch, and you can append as many `elif` clauses as needed from the Inspector. Ren'Py evaluates branches strictly from top to bottom, taking the first branch whose condition is `True` and skipping the rest.",
          "**Common Python Condition Expressions**: Write standard numeric comparisons (`affection >= 5`), boolean negation (`not met_lucy`), exact string matching (`showcase_mood == \"dusk\"`), compound logic (`affection >= 5 and has_key`), cross-playthrough checks (`persistent.saw_showcase_ending`), or achievement checks (`achievement.has(\"true_ending\")`).",
          "**Always Wire a Safe `else` Fallback**: Even when earlier conditions seem exhaustive, keep the `else` output connected to a default scene or normal ending so unexpected variable combinations can never fall through into a dead end.",
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Three-Ending Evaluation)",
        codeTitle: "Generated Standard if / elif / else Script",
        actionText: "Add a `Condition` block, set `if` to `persistent.saw_showcase_ending and affection >= 8`, add an `elif` for `affection >= 5`, and connect all three output ports to `Jump` blocks targeting each ending label.",
        actionItems: [
          "Always place the strictest condition first",
          "Use the Inspector's `Default Variable` picker to compose common checks without typos",
        ],
        code: `label route_ending_check:
    if persistent.saw_showcase_ending and affection >= 8:
        jump true_ending
    elif affection >= 5:
        jump good_ending
    else:
        jump normal_ending`,
      },
      {
        type: "h2",
        id: "logic-variables-labels",
        text: "Multi-Label Architecture (jump, call & return)",
      },
      {
        type: "p",
        text: "Once a script grows past 50 blocks, cramming the entire game into `start` makes navigation sluggish. Use the top label switcher or the left **Labels** panel to split your story into focused graphs by chapter or reusable event (such as `start`, `act1_school`, `act2_rooftop`, `daily_shop`, and `bad_ending`), then connect them with `Flow` blocks.",
      },
      {
        type: "table",
        headers: ["Flow Statement", "Execution Semantics", "Output Port Behavior", "Typical Use Cases"],
        rows: [
          ["`jump <label>`", "One-way transfer of control without pushing a return address", "Terminates the current chain (ignores downstream wires)", "Chapter transitions (Chapter 1 -> Chapter 2), entering character routes, jumping to endings"],
          ["`call <label>`", "Subroutine call: pushes the current location onto the call stack and resumes here when the target executes `return`", "Keeps an output port that runs after the subroutine returns", "Reusable shops, daily stat-raising loops, mini-games, repeatable flashback scenes"],
          ["`return`", "Returns to the most recent `call` site, or ends the playthrough and returns to the Main Menu when at top level", "Terminates the current chain", "Exiting reusable subroutines or concluding every ending cleanly"],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "The Golden Rule for jump vs. call",
        text: "Never `jump` into a reusable event that ends with `return`, or the game will drop straight back to the Main Menu instead of continuing your chapter. Conversely, never chain main-story chapters with `call` if they never `return`, because the call stack grows indefinitely and hurts save compatibility. Remember: **use `jump` for linear progression and endings; use `call` + `return` for reusable subroutines**.",
      },
      {
        type: "h2",
        id: "logic-variables-state",
        text: "Regular Variables (default) & Cross-Playthrough Persistent State (persistent.*)",
      },
      {
        type: "p",
        text: "Open the left **Variables** panel and click **New Variable** to declare story state visually. Every variable declared here exports using Ren'Py's recommended `default` statement, ensuring automatic initialization on New Game along with full **save-file persistence** and **scroll-wheel Rollback** support.",
      },
      {
        type: "table",
        headers: ["Python Type", "Initial Value Examples", "Common Narrative Uses"],
        rows: [
          ["Boolean (`bool`)", "`False` / `True`", "Item ownership flags, secret dialogue seen, New Game+ unlock flags"],
          ["Integer / Float (`int` / `float`)", "`0` / `100` / `1.5`", "Character affection, currency, stamina, remaining days, investigation score"],
          ["String (`str`)", "`\"dusk\"` / `\"Traveler\"`", "Custom player name, current time-of-day mood, active route identifier"],
          ["List (`list`)", "`[]` / `[\"map\"]`", "Inventory item list, unlocked clue log"],
          ["Dictionary (`dict`)", "`{}` / `{\"eileen\": 0}`", "Multi-character affection lookup table, quest status map"],
        ],
      },
      {
        type: "h3",
        id: "logic-variables-persistent",
        text: "One-Click Cross-Playthrough Persistent Variables (persistent.*)",
      },
      {
        type: "p",
        text: "Regular `default` variables belong to a single save slot and reset whenever the player starts a New Game. Whenever you want **New Game+ true-ending unlocks**, **CG gallery tracking**, **meta second-playthrough lines**, or **cleared-ending markers**, simply toggle **Cross-playthrough persistent** (`persistent.*`) in the variable editor:",
      },
      {
        type: "ul",
        items: [
          "Enabling the switch automatically sets the variable's `Store Path` to `persistent` and exports `default persistent.saw_showcase_ending = False`.",
          "Persistent variables are stored in Ren'Py's global persistent file, surviving across save slots, New Game resets, and full game restarts.",
          "Anywhere in your graph, drop a `Python` block with `$ persistent.saw_showcase_ending = True` to flip the flag permanently, then check `persistent.saw_showcase_ending` in a `Condition` block at the start of the next playthrough to unlock hidden routes.",
          "**Live Variable Interpolation in Dialogue**: Both regular and persistent variables can be interpolated directly inside any `Dialogue` block by wrapping the variable name in square brackets (such as `[player_name]`, `[affection]`, or `[showcase_mood]`). Ren'Py substitutes the live value at runtime.",
        ],
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Regular + Persistent Variables Together)",
        codeTitle: "Generated Standard default & persistent Script",
        actionText: "In the `Variables` panel, declare `showcase_mood = \"dusk\"` and `affection = 0`, then toggle the persistent switch to declare `persistent.saw_showcase_ending = False`. Update values with a Python block and interpolate them in dialogue.",
        actionItems: [
          "Regular variables reset on New Game; persistent variables carry over permanently",
          "The sidebar marks cross-playthrough entries with a `persistent` badge for quick scanning",
        ],
        code: `default showcase_mood = "dusk"
default affection = 0
default persistent.saw_showcase_ending = False

label ending_epilogue:
    $ affection += 2
    $ persistent.saw_showcase_ending = True
    eileen "It's [showcase_mood] now, and our bond has reached [affection] points."
    if persistent.saw_showcase_ending:
        "System: The New Game+ secret rooftop route is now permanently unlocked!"
    return`,
      },
      {
        type: "h2",
        id: "logic-variables-input-python-ach",
        text: "Player Input, Python Code Blocks & Achievements",
      },
      {
        type: "p",
        text: "Beyond menus and conditions, v1.0 provides dedicated blocks and sidebar registries for three high-frequency gameplay systems. Switch through the tabs below to inspect their visual settings and exported `.rpy` output:",
      },
      {
        type: "tabs",
        id: "logic-variables-advanced-tabs",
        tabs: [
          {
            label: "Player Input (renpy.input)",
            blocks: [
              {
                type: "p",
                text: "Place an `Input` block to configure the destination variable (such as `player_name`), localized prompt text (automatically wrapped in `_(\"...\")` for translation extraction), initial `default` text, maximum character `length`, maximum `pixel_width`, `allow` / `exclude` character filters, password `mask` character, automatic whitespace trimming (`.strip()`), and a `Fallback` value if the player submits an empty string.",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# Standard Input block export with default value, length cap, strip, and empty fallback
$ player_name = renpy.input(_("Enter your name:"), default="Eileen", length=16).strip()
if not player_name:
    $ player_name = "Traveler"
eileen "Nice to meet you, [player_name]! Welcome to the observatory."`,
              },
            ],
          },
          {
            label: "Single-Line & Multi-Line Python Blocks",
            blocks: [
              {
                type: "p",
                text: "The `Python` block supports both **single-line mode (`$ ...`)** and **block mode (`python:`)**. Use single-line mode for concise assignments or helper calls; switch to block mode for multi-line indented logic, with optional **Hide Store Variables** (`python hide:` so temporary local variables do not bloat save files) and a custom **Store Path** (`python in <store>:`).",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# Single-line mode ($): quick state mutation or inventory update
$ inventory.append("rooftop_key")

# Block mode (python: + Hide Store Variables): temporary calculations stay out of save data
python hide:
    bonus = 3 if showcase_mood == "dusk" else 1
    affection = min(10, affection + bonus)`,
              },
              {
                type: "callout",
                variant: "tip",
                title: "Python Block vs. Definitions Panel",
                text: "Use a canvas `Python` block for moment-to-moment state updates, item grants, and one-off calculations. When defining reusable classes, combat formulas, or global helper functions, put them inside an `init python:` entry in the left **Definitions** panel, then call them from the graph with a single `$ ...` line.",
              },
            ],
          },
          {
            label: "Achievements Registration & Unlocking",
            blocks: [
              {
                type: "p",
                text: "Ren'Py includes a built-in achievement module that works seamlessly with both local persistent storage and Steam Achievements. First register each achievement in the left **Achievements** panel with its local ID, display title, description, optional Steam API name (`steam=\"...\"`), and optional `stat_max` / `stat_modulo` settings for progressive achievements. Then place `Achievement` blocks in your graph to run `grant`, `progress`, `clear`, or `sync`.",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# Auto-exported initialization from the left Achievements panel
init python:
    achievement.register("rooftop_clear", steam="ACH_ROOFTOP_CLEAR")
    achievement.register("cg_collector", stat_max=10)

# Runtime operations exported from canvas Achievement blocks
label unlock_chapter_reward:
    $ achievement.grant("rooftop_clear")
    $ achievement.progress("cg_collector", achievement.get_progress("cg_collector") + (1))
    $ achievement.sync()`,
              },
            ],
          },
        ],
      },
      {
        type: "h2",
        id: "logic-variables-faq",
        text: "Logic & Variable Troubleshooting",
      },
      {
        type: "faq",
        items: [
          {
            q: "Why does writing showcase_mood == dusk in a Condition block raise a NameError?",
            a: "In Python expressions, string literals must be enclosed in single or double quotes; otherwise Python looks for a variable named `dusk`. Write `showcase_mood == \"dusk\"` instead.",
          },
          {
            q: "Why does the editor export variables with default instead of define?",
            a: "In Ren'Py, `define` is strictly for immutable constants such as Character objects, audio aliases, and GUI tokens; it is neither saved to save files nor restored by Rollback. Mutable gameplay state (affection, inventory, flags) must always use `default`, which the Variables panel enforces automatically.",
          },
          {
            q: "If a Python block modifies persistent.*, will rolling back with the mouse wheel undo it?",
            a: "No. `persistent.*` is global cross-playthrough state that intentionally persists across rollbacks and save loads. That makes it ideal for unlocked endings, CG gallery flags, and achievements. For stats or items that should rewind when the player rolls back, use a regular `default` variable.",
          },
          {
            q: "Why does shared dialogue appear twice in exported .rpy code when two menu choices converge onto the same downstream block?",
            a: "Linearizing a converging node graph into indented `menu:` syntax expands short shared tails inside each branch, which works nicely for brief follow-ups. If the shared section after a branch is long (more than a dozen blocks), place it in its own label (for example, `after_rooftop_choice`) and end each branch with a `Jump` block so the exported `.rpy` stays concise with zero duplication.",
          },
        ],
      },
    ],
  },
  {
    id: "resources-productivity",
    navTitle: "7. Assets, Audio Filters & Productivity",
    title: "Asset Management, Audio Filters & Long-Form Productivity",
    lead: "An engineering-grade toolkit built for full-length visual novels: unified sidebar asset cards, right-click cleanup, three audio channels with 5 zero-config AudioFilter presets, drag-and-drop block creation, plain-text and Markdown script batch import, marquee alignment, cross-label copy/paste, comment group frames, and 60-step undo/redo.",
    blocks: [
      {
        type: "h2",
        id: "resources-productivity-sidebar",
        text: "Unified Sidebar Resource System (Characters, Images, LayeredImage, Live2D & Definitions)",
      },
      {
        type: "p",
        text: "Ren'Py Visual Editor cleanly separates global project declarations from per-label story graphs. The narrow left navigation rail organizes every project-wide resource into its own panel: define an asset once and reuse it across every chapter label, the 16:9 Stage, and the GUI Studio.",
      },
      {
        type: "table",
        headers: ["Sidebar Panel", "Managed Assets & Key Features", "Exported Ren'Py Declaration"],
        rows: [
          ["**Characters**", "Configure ADV / NVL / Bubble kinds, name color `who_color`, linked `image` tag, `voice_tag`, `dynamic=True` names, and custom styles", "`define eileen = Character(...)`"],
          ["**Images**", "Manage static backgrounds/sprites, `Movie` video displayables, and **LayeredImage** definitions with `always` base layers and `group` attribute sets (including default markers)", "`image bg rooftop = \"...\"` / `layeredimage eileen:`"],
          ["**Live2D**", "Import Cubism `.model3.json` models with `zoom`, `top / base / height` framing, `loop`, `fade / seamless` transitions, motion/expression catalogs, non-exclusive attributes, and aliases", "`image hiyori = Live2D(...)` + `define config.gl2 = True`"],
          ["**Audio**", "Organize tracks by `music` / `sound` / `voice` channel, browse project files directly, and audition audio inline on each card", "`define audio.rooftop_bgm = \"audio/...\"`"],
          ["**Variables & Achievements**", "Centralize `default` variables, `persistent.*` cross-playthrough state, and `achievement.register(...)` entries", "`default ...` / `init python: achievement.register(...)`"],
          ["**Definitions**", "Manage advanced `config.*`, `gui.*`, `preferences.*`, custom `transform` blocks, mouse cursors, text shaders, and arbitrary `init python:` helpers", "`define ...` / `transform ...` / `init python:`"],
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-layered-live2d",
        text: "LayeredImage & Live2D Configuration Essentials",
      },
      {
        type: "ul",
        items: [
          "**LayeredImage Modular Outfits & Expressions**: In the **Images** panel, create an image and switch its type to `Layered Image`. Place the base body and line art inside **Always Layers**, then add **Groups** per anatomical or wardrobe slot (such as an `outfit` group for uniform/casual and an `eyes` group for smile/surprised), marking one attribute per group as `Default`. In canvas `Image` blocks, you can then mix and match attributes cleanly as `show eileen casual smile`.",
          "**Visual Frame-Sequence & Blink Studio (Frames & Blink)**: Double-click any image definition and enable ATL Animation to enter the visual **Frames & Blink** studio. Batch-select frames from your project folder, set per-frame hold durations (`Hold (s)`) and looping (`repeat`), or use the 1-click **Blink Generator** by assigning eyes-open, half-closed, and eyes-closed frames plus random pause intervals to emit standard `choice: pause ...` + `repeat` blinking ATL. Switch to **Raw ATL Steps** anytime for direct low-level fine-tuning.",
          "**Live2D Motion & Expression Mapping**: In the **Live2D** panel, point to your `.model3.json` file and list available `Motions` (such as `idle`, `wave`), `Expressions` (`smile`, `angry`, `null`), and `Aliases` (such as `smile = exp_00`) in the catalog. Note that Live2D requires `config.gl2 = True` plus the native Cubism SDK: **Ren'Py Web builds do not support Live2D playback**, while desktop and mobile targets run normally.",
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-context-delete",
        text: "Unified Right-Click Delete Across All Resource Cards",
      },
      {
        type: "p",
        text: "Iterating on a long project inevitably leaves behind test characters, placeholder images, and retired flags. In v1.0, every sidebar resource panel shares a unified **right-click delete context menu**: right-click any card under **Characters**, **Images**, **Audio**, **Live2D**, **Variables**, **Achievements**, or **Definitions** to remove it immediately without opening the detail drawer and scrolling to the bottom.",
      },
      {
        type: "callout",
        variant: "tip",
        title: "Safe Cleanup Workflow",
        text: "After pruning unused assets, click **Check** in the top toolbar to run real `Ren'Py Lint`. If any block on your canvas still references a deleted resource, the Lint drawer pinpoints the exact node and lets you jump straight to it to fix the reference.",
      },
      {
        type: "h2",
        id: "resources-productivity-audio",
        text: "Audio Channels & 5 Zero-Config AudioFilter Presets",
      },
      {
        type: "p",
        text: "Sound design delivers half the atmosphere of a visual novel. Add an `Audio` block to control music, sound effects, and voice playback, queuing, fades, and real-time DSP audio filters without hand-coding filter pipelines.",
      },
      {
        type: "figure",
        src: "./assets/guide/audio-filter.png",
        alt: "Audio block Inspector showing Audio Filter Presets and replace=True toggle",
        caption: "The Audio block Inspector provides 5 built-in AudioFilter presets with an immediate replace=True toggle for live tracks; the left sidebar also shows a persistent variable card.",
      },
      {
        type: "h3",
        id: "resources-productivity-audio-channels",
        text: "Three Audio Channels & Playback Controls",
      },
      {
        type: "ul",
        items: [
          "**Channel Selection (`Channel`)**: Use `music` for looping background tracks with smooth crossfades, `sound` for one-shot effects and ambience cues (door slams, thunder, phone buzzes), and `voice` for spoken character audio.",
          "**Action Modes (`Node Action`)**: `play` starts the chosen track immediately; `queue` appends the track to run seamlessly once the current track finishes (ideal for stitching a one-time intro into a looping main theme); `stop` halts playback on the selected channel.",
          "**Mix & Continuity Controls**: Tune `Fade In`, `Fade Out`, relative `Volume` (such as `0.75`), forced `Loop`, and **If Changed (`if_changed`)**. Checking `If Changed` prevents a looping BGM from restarting abruptly from 00:00 when entering a new scene or label that shares the same track.",
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-audio-filters",
        text: "5 Zero-Config AudioFilter Presets & Live Switching (replace=True)",
      },
      {
        type: "p",
        text: "Ren'Py 8.x provides a native audio DSP pipeline via `renpy.audio.filter`. v1.0 packages the 5 most useful dramatic acoustic presets into a zero-config dropdown alongside **Clear Filter (Normal)** and the **Apply immediately to playing audio (replace=True)** toggle:",
      },
      {
        type: "table",
        headers: ["Preset ID", "Inspector Option", "Generated Ren'Py Filter Expression", "Recommended Scene Usage"],
        rows: [
          ["`reverb`", "Memory Reverb (Reverb)", "`renpy.audio.filter.Reverb(0.65)`", "Flashbacks, echoing halls, surreal inner monologues"],
          ["`phone`", "Telephone / Comms", "`[renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)]`", "Phone calls, walkie-talkies, headset radio chatter"],
          ["`muffled`", "Behind Door (Muffled)", "`renpy.audio.filter.Lowpass(500)`", "Eavesdropping through a closed door, stepping out of a noisy party, waking up groggy"],
          ["`underwater`", "Underwater / Dream", "`[renpy.audio.filter.Lowpass(350), renpy.audio.filter.Reverb(0.45)]`", "Submerged sequences, dreamlike detachment, slow-motion disorientation"],
          ["`highpass`", "Radio Highpass", "`renpy.audio.filter.Highpass(900)`", "School PA announcements, train station speakers, vintage radio broadcasts"],
          ["`clear`", "Clear Filter (Normal)", "`None`", "Exiting a flashback, hanging up a call, or stepping back inside to restore crisp audio"],
          ["Empty (default)", "Keep Current Filter", "No filter statement emitted", "Preserve the channel's active filter during ordinary track changes"],
        ],
      },
      {
        type: "p",
        text: "**Why keeping `replace=True` enabled matters:** Without `replace=True`, Ren'Py only applies the filter starting on the **next** track played on that channel. With `replace=True` checked, the filter engages smoothly on the **currently playing stream** with zero playback interruption. When your protagonist steps out of a loud party into a quiet hallway, a single `Audio` block setting `music` to `Behind Door (Muffled)` + `replace=True` muffles the live BGM instantaneously, and `Clear Filter (Normal)` brings it right back when they return.",
      },
      {
        type: "split",
        actionTitle: "Visual Editor Action (Muffled BGM + Phone Voice + Restore)",
        codeTitle: "Generated Standard AudioFilter & Playback Script",
        actionText: "Start the BGM with `If Changed` enabled; when stepping outside, apply `Behind Door (Muffled)` + `replace=True` on `music`; when answering the phone, apply `Telephone / Comms` on `voice`; then restore both channels with `Clear Filter (Normal)`.",
        actionItems: [
          "Filters persist per channel until cleared, so always pair narrative filter blocks with `clear` at the exit",
          "Combine filter changes freely on `play`, `queue`, or `stop` audio blocks",
        ],
        code: `label hallway_call:
    # Play party BGM without restarting if it is already playing
    play music audio.party_theme loop fadein 1.0 volume 0.8 if_changed

    # Protagonist steps into the hallway: muffle the live BGM seamlessly
    $ renpy.music.set_audio_filter("music", renpy.audio.filter.Lowpass(500), replace=True)

    # Answer the phone: apply bandpass comms filter to the voice channel
    $ renpy.music.set_audio_filter("voice", [renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)], replace=True)
    voice "audio/voice/lucy_phone_01.ogg"
    lucy "Hello? Are you still on the rooftop? The reception is terrible..."

    # Hang up and step back inside: clear both channel filters
    $ renpy.music.set_audio_filter("voice", None, replace=True)
    $ renpy.music.set_audio_filter("music", None, replace=True)`,
      },
      {
        type: "h2",
        id: "resources-productivity-asset-dnd",
        text: "Visual Asset Browser, Inline Auditioning & Drag-to-Create Blocks",
      },
      {
        type: "p",
        text: "Whenever the editor opens a live Ren'Py project through the local bridge, the left **Images** and **Audio** lists upgrade into a **Visual Asset Browser**, eliminating the friction of switching to File Explorer and typing asset paths by hand:",
      },
      {
        type: "ul",
        items: [
          "**Live Thumbnail Previews**: Static image and LayeredImage cards linked to files in `game/images/` automatically display crisp thumbnails so you can recognize lighting mood and sprite expressions at a glance.",
          "**Inline Audio Auditioning**: Every audio card includes a built-in play/stop button that streams the actual OGG, MP3, or WAV file from `game/audio/` right inside the sidebar while you pace your scenes.",
          "**Drag Directly onto the Canvas to Create Blocks**: Drag any image or audio card onto empty canvas space and the editor creates a pre-configured block matched to the asset's role:",
        ],
      },
      {
        type: "table",
        headers: ["Dragged Resource Card", "Smart Detection Rule", "Auto-Generated Canvas Block"],
        rows: [
          ["Background image card", "Categorized as `bg` or named with a `bg` prefix (such as `bg_rooftop`, `bg classroom`)", "`Image` block with mode preset to `scene` and title `Scene <name>`"],
          ["Sprite / prop image card", "Any other non-background image definition (such as `eileen smile`)", "`Image` block with mode preset to `show` and title `Show <name>`"],
          ["Audio asset card", "Maps channel automatically from the resource's `channel` or category (`bgm` / `sfx` / `voice`)", "`Audio` block with action preset to `play`, bound to the asset and matching channel"],
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-batch-import",
        text: "Plain-Text & Markdown Script Batch Import",
      },
      {
        type: "p",
        text: "Many visual novel writers prefer drafting hundreds of lines quickly in Markdown, Obsidian, Notion, or a plain text editor before staging expressions and camera moves. Click **Batch Import Script (Text / Markdown)** on the bottom canvas toolbar to convert 50 or several hundred lines of draft text into a cleanly wired, snake-laid chain of `Dialogue` blocks in milliseconds.",
      },
      {
        type: "figure",
        src: "./assets/guide/batch-import.png",
        alt: "Batch Import Dialogue Script dialog with live detected block counter",
        caption: "The Batch Import dialog counts detected dialogue blocks in real time, can auto-create missing characters, and chains generated blocks directly after your currently selected node.",
      },
      {
        type: "h3",
        id: "resources-productivity-import-syntax",
        text: "Supported Draft Syntax & Smart Layout Rules",
      },
      {
        type: "ul",
        items: [
          "**English/CJK Colons & Markdown Emphasis**: Parses `Speaker: Line`, full-width `角色：台词`, and Markdown bold headers like `**Eileen**: Line` or `__Eileen__: Line`, while automatically stripping redundant outer quotes (`\"\"`, `“”`, or `「」`).",
          "**Automatic Narration Detection**: Plain lines without a speaker colon, or lines attributed to `Narrator` (as well as CJK equivalents such as `旁白` or `叙述`), are converted into narration dialogue blocks automatically.",
          "**Markdown Noise Stripping**: Headings (`#` through `######`) and horizontal rules (`---`) are skipped cleanly, while list and quote prefixes (`- `, `* `, `> `) are stripped so you can paste directly from Markdown story outlines.",
          "**Stage Cue Placeholder Retention**: If your draft includes uncoloned direction reminders such as `scene bg_rooftop`, the parser retains them as narration placeholder blocks (for instance, 5 pasted lines display `5 dialogue block(s) ready` as shown above) so you can spot each cut point immediately and swap in a real `Scene` block.",
          "**Serpentine Grid Layout**: Generated blocks arrange in a 5-column serpentine matrix (left to right on even rows, right to left on odd rows) with compact spacing (`320px` horizontal, `200px` vertical), eliminating messy diagonal wires crisscrossing the entire canvas.",
        ],
      },
      {
        type: "code",
        lang: "markdown",
        code: `## Act 1: Rooftop Reunion
---
> Narrator: An evening breeze swept past the chain-link fence as city lights flickered on below.
**Eileen**: You're five minutes late, you know.
- Lucy: "Sorry, a teacher stopped me in the stairwell."
Eileen: It's fine. Sunset is only just starting.`,
      },
      {
        type: "steps",
        items: [
          {
            title: "Configure \"Auto-create missing characters\"",
            text: "Enabled by default. The importer matches existing characters case-insensitively by display name or variable ID. Any newly encountered speaker is automatically created as a standard `adv` character with a valid Ren'Py identifier (non-ASCII names automatically receive safe IDs like `char_N` while preserving their original display name).",
          },
          {
            title: "Configure \"Chain from currently selected node\"",
            text: "Enabled by default. Select an anchor block on the canvas first (such as a `Scene bg_rooftop` block you just dragged in), open Batch Import, and click **Generate Blocks** to wire the entire dialogue chain straight off that block's output port.",
          },
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-graph-tools",
        text: "Long-Form Graph Productivity Suite: Multi-Select, Align, Cross-Label Copy, Group Frames & 60-Step Undo",
      },
      {
        type: "p",
        text: "When a chapter expands past a hundred blocks, layout and refactoring speed make or break daily authoring. v1.0 ships a full suite of node-graph productivity tools directly on the canvas:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Marquee Box Selection & Group Dragging",
            text: "Press [[V]] to enter Box Select mode (or hold [[Shift]] and drag across empty canvas space), or [[Shift]]-click individual blocks to add or remove them from the selection. With 2 or more blocks selected, dragging any selected block moves the entire group together while connected wires redraw live.",
          },
          {
            title: "Floating Batch Alignment Toolbar",
            text: "Selecting 2 or more blocks reveals a floating batch bar at the bottom of the canvas with one-click actions: **Align Left**, **Align Top**, **Distribute** (evens horizontal spacing across 3 or more blocks), **Group**, **Copy**, and **Delete**.",
          },
          {
            title: "Cross-Label Subgraph Copy & Paste (Ctrl+C / Ctrl+V)",
            text: "Press [[Ctrl+C]] with one or more blocks selected to copy the nodes along with **all internal wires between them** (non-duplicable `start` entry nodes are filtered out automatically). Switch to any other label graph and press [[Ctrl+V]]: the editor remaps fresh node and edge IDs and offsets placements in `+48px` increments so you can reuse complex staging sequences or daily loops instantly.",
          },
          {
            title: "Comment Group Frames",
            text: "Click **Add Comment Group Frame** in the bottom canvas toolbar, or click **Group** in the floating batch bar after selecting nodes, to wrap entire story beats (such as \"Prologue: School Gate\" or \"Clue Investigation Branch\") inside a translucent labeled frame. Click the frame header to rename it, cycle through 5 muted color themes (Slate, Coral, Teal, Indigo, Amber), resize from the bottom-right handle, and **drag the title bar to carry every enclosed block along with it**.",
          },
          {
            title: "60-Step Project-Wide Undo & Redo (Ctrl+Z / Ctrl+Y)",
            text: "The workbench maintains a **60-step** full-project snapshot history covering node creation and deletion, batch moves, wire edits, group frame adjustments, batch script imports, and Inspector changes. Continuous typing is coalesced within a `450ms` window so pressing [[Ctrl+Z]] steps back cleanly by meaningful edits, and [[Ctrl+Y]] (or the toolbar Redo button) restores them anytime.",
          },
        ],
      },
      {
        type: "table",
        headers: ["Shortcut / Gesture", "Action"],
        rows: [
          ["[[V]]", "Toggle canvas Box Select mode (automatically returns to normal drag cursor after selection)"],
          ["[[Shift]] + Drag on empty canvas", "Draw a temporary marquee rectangle to select multiple blocks"],
          ["[[Shift]] + Click block", "Toggle a block in or out of the current multi-selection"],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "Copy selected subgraph with internal wires intact and paste within or across labels"],
          ["[[Delete]] / [[Backspace]]", "Batch delete all selected blocks (automatically protects the `start` entry block)"],
          ["[[Ctrl+Z]] / [[Ctrl+Y]]", "60-step project-wide Undo / Redo"],
          ["[[Esc]]", "Clear current multi-selection and exit Box Select mode"],
          ["[[Ctrl+K]]", "Open the Command Palette anytime to jump to nodes, switch labels, or add blocks"],
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-faq",
        text: "Assets & Long-Form Workflow FAQ",
      },
      {
        type: "faq",
        items: [
          {
            q: "Why does the music still have Memory Reverb (reverb) after jumping to the next chapter?",
            a: "Ren'Py attaches audio filters to the channel itself (such as `music` or `voice`), so filters persist across `jump` statements and new track plays. Add an `Audio` block at the end of your flashback or phone call and set that channel's filter preset to **Clear Filter (Normal)** (which exports `set_audio_filter(..., None, replace=True)`).",
          },
          {
            q: "Why do some dragged image cards create a Scene block while others create a Show block?",
            a: "The drag-and-drop handler inspects each image definition's category and name: images tagged as `bg` or prefixed with `bg` (such as `bg_rooftop` or `bg classroom`) create a background-switching `Image (scene)` block, while all other images default to foreground sprites as `Image (show)`. You can switch the mode anytime in the Inspector.",
          },
          {
            q: "Will connections be lost when copying and pasting multiple blocks into another label?",
            a: "All internal wires **between** the selected blocks are preserved and automatically remapped to the newly pasted block IDs. Wires leading to unselected nodes outside the copied set are trimmed cleanly so they never corrupt the destination label's graph. Simply connect the entry and exit points into your target label's flow.",
          },
          {
            q: "Do Comment Group Frames affect exported .rpy scripts or game performance?",
            a: "Not at all. Comment Group Frames are pure visual organization metadata stored only in `visual_editor/project.json`. They emit zero lines into your `.rpy` files and incur zero runtime overhead, so use them freely to map out large chapters.",
          },
        ],
      },
    ],
  }
);
