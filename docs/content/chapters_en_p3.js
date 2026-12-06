window.MANUAL_CHAPTERS["en"].push(
  {
    id: "stage-positioning",
    navTitle: "8. 16:9 Stage & Exact Positioning",
    title: "16:9 Stage Director & Exact Positioning Principles",
    lead: "Stop guessing decimal coordinates and restarting your game to check sprite alignment. This chapter breaks down Ren'Py Visual Editor's dual-mode 16:9 live stage, relative vs. logical-pixel coordinates, the pushpin anchor model, zero-drift rotation, and display layering, so every pixel you drag in the browser matches real Ren'Py 8.5.2 rendering.",
    blocks: [
      {
        type: "figure",
        src: "./assets/stage-director.png",
        alt: "Ren'Py Visual Editor Fullscreen 16:9 Stage Director and unified NLE animation studio",
        caption: "Fullscreen 16:9 Stage Director (Animate mode): top bar with 1-click Static | Animate mode switching and 60-step Undo/Redo, zoomable Pasteboard 16:9 stage in the center, CapCut-style Visual | Animation inspector on the right, and a fixed-scale multi-actor NLE timeline at the bottom.",
      },
      {
        type: "h2",
        id: "stage-positioning-dual-stage",
        text: "Floating PiP Stage vs. Fullscreen Stage Director",
      },
      {
        type: "p",
        text: "In a traditional handwritten `.rpy` workflow, nudging a character sprite into place means repeating a slow loop: edit coordinates -> save -> press Shift+R to reload -> eyeball the error -> edit again. Visual Editor splits staging into two seamlessly linked modes: the **Floating PiP Stage** and the **Fullscreen Stage Director**.",
      },
      {
        type: "table",
        headers: ["Mode", "Best Used For", "How to Open & Control", "What It Displays"],
        rows: [
          [
            "**Floating 16:9 PiP Stage**",
            "Checking framing, dialogue typography, and active character lineups continuously while wiring your node graph",
            "Press [[P]] or click the canvas toolbar toggle; drag the title bar to move, drag the bottom-right corner to resize (`280px` to `580px`), or click collapse to fold it into a slim bar",
            "Live reconstruction of the selected node's background, all visible sprites, camera framing, and authentic `gui.rpy` dialogue box, speech bubble, or NVL layout",
          ],
          [
            "**Fullscreen 16:9 Stage Director**",
            "Dragging sprites in a zoomable pasteboard, tuning scale, rotation, blend mode, focus blur, cut-in crops, and color grading, and switching to Animate mode for multi-actor keyframes and presets",
            "Click **Expand** in the top-right PiP title bar, or **double-click the PiP viewport** directly",
            "Zoomable 16:9 Pasteboard stage, bottom-left frosted view pills (Safe Zone / Grid / Path / Onion Skin), right-hand Visual | Animation inspector, bottom multi-actor NLE timeline, and live ATL Preview drawer",
          ],
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-context-replay",
        text: "Context Replay Engine: Rebuilding a Full Scene in Under 50ms",
      },
      {
        type: "p",
        text: "Whenever you click any `Dialogue`, `Image`, `Camera`, or `Pause` node on the graph, the built-in **Context Replay** engine walks the execution path up to that node and rebuilds the complete stage snapshot in **under 50ms**, without requiring you to restate backgrounds or previously shown characters:",
      },
      {
        type: "ul",
        items: [
          "**Full upstream chain tracing**: Starting from `start`, the engine replays every `scene` (clearing the stage and swapping backgrounds), `show` (entering, swapping expressions, and inheriting existing positions), `hide` (removing sprites), and `camera` transform. Even if you are sketching a disconnected draft chain that has not been wired back to `start` yet, the engine traces incoming edges back to that sub-chain's root so upstream backgrounds and sprites never vanish.",
          "**Cross-branch path switching**: When an upstream `Menu` (choice branch) or `If` (conditional branch) exists, clickable branch chips appear along the bottom bar of the PiP window so you can toggle between Route A's sprite lineup and Route B's lineup in one click.",
          "**PiP quick toolbar**: The title bar exposes four high-frequency actions in order: **Preview motion or transition**, **Preview in real Ren'Py from this node**, **Expand 16:9 Stage & Motion Director**, and **Collapse preview**. Your window position, width, and collapsed state are saved automatically in local storage.",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-director-session",
        text: "Safe Draft Editing: Apply & Close vs. Discard",
      },
      {
        type: "p",
        text: "Inside the Fullscreen Stage Director, every drag, slider adjustment, and animation playback runs inside an isolated **Draft session**, so half-finished experiments never corrupt the underlying node. Note the behavior of the three exit and switching controls:",
      },
      {
        type: "ul",
        items: [
          "**Default Static mode + 1-click Animate switch**: Opening an un-animated node defaults to a clean full-height **Static** layout view (hiding the timeline, playback controls, and `< ◇ >` keyframe diamonds so you can focus on staging without accidental keyframes). Click **Animate** in the top bar (or switch to the right-hand **Animation** preset tab) to expand the unified multi-actor NLE timeline; nodes with existing animations reopen directly in Animate mode. Toggling back to **Static** safely stashes your active animation (marked by an indicator dot on the **Animate** button) so clicking **Animate** again or pressing [[Ctrl+Z]] restores it losslessly.",
          "**Zoomable Pasteboard & Live Drag HUD**: Scroll the mouse wheel over the stage to zoom freely from `35%` to `250%` (with `- / Fit / +` controls in the top bar), and Middle-click or hold [[Alt]] + drag to pan the viewport. A dimmed offscreen mask frames the 16:9 boundary so sprites parked offscreen remain visible and easy to drag back in. While dragging, scaling, or rotating, a live HUD floats at top-center showing real-time coordinates, angle, and scale.",
          "**60-step In-Modal Undo/Redo & Safe Exit**: Press [[Ctrl+Z]] / [[Ctrl+Y]] (or click `↶ / ↷` in the top bar) anytime inside the modal to undo or redo drags, slider adjustments, keyframes, and mode switches. Click **Apply & Close** or **Back to Graph** to write all updates (including multi-actor edits) back to the graph, or click **Discard** to drop the entire draft session untouched.",
          "**Direct multi-actor switching**: Click another character directly on the 16:9 stage, or click any actor, camera, or background row in the bottom timeline's **Actors & Tracks** tree in Animate mode to switch targets seamlessly without closing the dialog.",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-coords",
        text: "Two Coordinate Systems: Relative (0-1) vs. Logical Pixels (px)",
      },
      {
        type: "p",
        text: "Beside the **Visual -> Basic -> Position & Size** header in the right inspector, a **`0-1` / `px`** toggle switches between Ren'Py's two native coordinate semantics. When you switch modes, the editor converts values automatically using your project resolution (default `1920x1080`), including existing position keyframes and curved-path knots, so sprites **never jump on screen**. Every numeric label in the inspector (`Scale`, `X`, `Y`, `Rotation`, `Opacity`, `ΔX`, `ΔY`) also supports **dragging left/right on the label to scrub smoothly** (hold [[Shift]] for faster scrubbing) and **double-clicking to reset to default**.",
      },
      {
        type: "table",
        headers: ["Coordinate Mode", "Ren'Py Data Type", "1920x1080 Stage Example", "Best Use Cases & Advantages"],
        rows: [
          [
            "**Relative (`0-1`)**",
            "Python `float`, such as `0.34`, `1.0`, `0.0`",
            "`xpos 0.34 ypos 1.0` resolves to `0.34 * 1920 = 652.8px` horizontally and `1.0 * 1080 = 1080px` vertically",
            "**Recommended default.** If you later upgrade your project from `1280x720` to `1920x1080` or `2560x1440`, every character remains locked to the exact same 34% framing ratio.",
          ],
          [
            "**Logical Pixels (`px`)**",
            "Python `int`, such as `653`, `1080`, `0`",
            "`xpos 653 ypos 1080` pins the anchor directly to column `653`, row `1080` of the virtual canvas",
            "Ideal when aligning pixel-for-pixel with painted background props (for example, resting a character's elbow on a windowsill or snapping an icon onto a fixed HUD card).",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "Classic Ren'Py Gotcha: Integer 1 Is Not Float 1.0",
        text: "In Ren'Py, `ypos 1.0` (a float) means the bottom edge of the screen (`1080px`), whereas `ypos 1` (an integer) means **1 pixel down from the very top**! Visual Editor eliminates accidental missing decimals: in `0-1` mode, the compiler always formats exact edges as `0.0` and `1.0`, while `px` mode strictly emits rounded integers.",
      },
      {
        type: "h3",
        id: "stage-positioning-offset",
        text: "Non-Destructive Pixel Nudging with xoffset and yoffset",
      },
      {
        type: "p",
        text: "`xoffset` and `yoffset` are always measured in **virtual integer pixels** and applied on top of `xpos / ypos`, placing the final anchor at `screen_coord = resolved_pos + offset`. Two production patterns make them indispensable:",
      },
      {
        type: "ul",
        items: [
          "**Bottom bleed for bust sprites**: Keep the character anchored at `ypos 1.0` and add `yoffset 24`. You preserve clean bottom-aligned semantics while tucking the sprite's bottom edge `24px` below the viewport, preventing awkward gaps during subtle shakes or zoom pulses.",
          "**Decoupling motion from standing position**: When building a slide-in, nod, or surprise hop, animate only `xoffset` or `yoffset` (for example, `xoffset -280` -> `xoffset 0`). That single animation can then be reused cleanly at `left`, `center`, or `right` without overwriting the character's `xpos`.",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-anchor",
        text: "Anchor Points: The Pushpin & Wall-Hole Mental Model",
      },
      {
        type: "p",
        text: "Newcomers often mix up `xpos` and `xanchor`. One physical analogy makes it effortless: **imagine a character sprite as a poster. `xanchor / yanchor` is where you push a pin through the poster itself (`0.0` = left/top edge, `0.5` = center, `1.0` = right/bottom edge), while `xpos / ypos` is the nail hole on the stage wall.** At render time, Ren'Py snaps the poster's pin directly onto the wall's hole.",
      },
      {
        type: "code",
        lang: "text",
        code: "Sprite Top-Left X = (resolved xpos in px + xoffset) - (xanchor * scaled sprite width)\nSprite Top-Left Y = (resolved ypos in px + yoffset) - (yanchor * scaled sprite height)",
      },
      {
        type: "ul",
        items: [
          "**Why character sprites default to `xanchor 0.5, yanchor 1.0` (Bottom Center `BC`)**: Characters in a visual novel have different heights (one sprite may be `920px` tall, another `760px`). Putting the pin at the center of the feet (`0.5, 1.0`) and hanging it on the bottom edge (`ypos 1.0`) keeps every character grounded on the baseline. Better yet, increasing `zoom` to step closer scales them naturally upward from their feet instead of making them float.",
          "**Why icons, props, CG overlays, and the camera default to `xanchor 0.5, yanchor 0.5` (Center `C`)**: Pinning an image at its center and placing it at `(0.5, 0.5)` (`truecenter`) makes scaling expand evenly outward and makes rotation spin cleanly in place.",
          "**Zero-jump 3x3 anchor reassignment**: Clicking any cell in the 3x3 **Anchor Point** grid (`TL` / `TC` / `TR` / `ML` / `C` / `MR` / `BL` / `BC` / `BR`) inside the collapsible **Offset / Presets / Anchor** section automatically back-calculates a new `xpos / ypos` so the sprite **stays frozen in place while only its pivot moves**, sparing you manual math.",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-presets",
        text: "The 6 One-Click Position Presets",
      },
      {
        type: "p",
        text: "Expand the collapsible **`Offset / Presets / Anchor`** section at the bottom of **Visual -> Basic** to access 6 quick-position chips matching Ren'Py's classic staging transforms verbatim (alongside the 3x3 anchor grid and pixel offset inputs). Meanwhile, the bottom of the **Position & Size** card keeps a permanent 6-way Align (Left / Center H / Right / Top / Center V / Bottom) and Horizontal/Vertical Flip icon bar ready in one click:",
      },
      {
        type: "table",
        headers: ["Button", "Ren'Py Equivalent", "Position & Anchor Values", "Typical Usage"],
        rows: [
          ["`left`", "Left-edge aligned", "`xpos 0.0 ypos 1.0 xanchor 0.0 yanchor 1.0`", "Left speaker in a two- or three-character scene, flush against the left frame edge"],
          ["`center`", "Bottom center (default)", "`xpos 0.5 ypos 1.0 xanchor 0.5 yanchor 1.0`", "Solo close-ups, protagonist monologues, or the focal speaker in a trio"],
          ["`right`", "Right-edge aligned", "`xpos 1.0 ypos 1.0 xanchor 1.0 yanchor 1.0`", "Right speaker in a two- or three-character scene, flush against the right frame edge"],
          ["`truecenter`", "Dead center of canvas", "`xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5`", "Item popups, studio logos, VFX overlays, full-screen CGs, and default camera framing"],
          ["`off-L`", "Off-screen left (`offscreenleft`)", "`xpos 0.0 ypos 1.0 xanchor 1.0 yanchor 1.0`", "Sprite's right edge sits flush outside the left border; ideal as a slide-in start frame or exit target"],
          ["`off-R`", "Off-screen right (`offscreenright`)", "`xpos 1.0 ypos 1.0 xanchor 0.0 yanchor 1.0`", "Sprite's left edge sits flush outside the right border; pair with keyframes for full-stage cross-ins"],
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-transform-layer",
        text: "Scale, Horizontal Mirroring, Drift-Free Rotation & Layering",
      },
      {
        type: "p",
        text: "Beyond 2D translation, the CapCut-style **Visual** inspector gives you live WYSIWYG control over every geometric, blending, blur, and crop property:",
      },
      {
        type: "ul",
        items: [
          "**Uniform Scale toggle & non-uniform scale (`zoom` / `xzoom` / `yzoom`)**: **Uniform Scale** is on by default with a percentage slider (`10%` to `300%`, numeric input `5%` to `800%`). Turning off Uniform Scale reveals independent horizontal and vertical scale sliders for expressive squash-and-stretch.",
          "**360-degree rotation dial & 6-way Align / H & V Flip bar**: Drag the interactive 360-degree dial next to **Rotation** to spin intuitively (hold [[Shift]] to snap every `15°`, double-click to reset to `0°`). Use the 6-way Align bar to snap edges or centers instantly, and click the Horizontal or Vertical Flip buttons beside it to invert `xzoom` or `yzoom` (`xzoom -1.0` / `yzoom -1.0`) without exporting mirrored art assets.",
          "**Native Ren'Py blend modes (`blend`) & Opacity (`alpha`)**: Right on the first screen of **Visual -> Basic**, the **Blend** group exposes all 5 native Ren'Py 8.5.2 blend modes (`normal`, `add`, `multiply`, `min`, `max`) alongside a `0%` to `100%` Opacity slider for glowing light flares, shadow overlays, and translucent silhouettes.",
          "**Focus Blur (`blur`), Cut-In Crop (`crop`) & 3D Depth (`zpos`)**: Switch to the **Visual -> Mask & Blur** sub-tab to dial in `0` to `100px` focus blur (keyframeable for rack-focus pulls), apply 1-click **Cut-In Strip** / **Upper Half** / **Full** crop masks, and set 3D stage depth `zpos` (covered in Chapter 10).",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-rotate-parity",
        text: "Why Rotation Automatically Emits transform_anchor True",
      },
      {
        type: "callout",
        variant: "tip",
        title: "The Secret Behind 0.00px Visual Parity",
        text: "In vanilla Ren'Py, `transform_anchor` defaults to `False`. Even if your anchor sits at the feet `(0.5, 1.0)`, setting `rotate -6.0` causes Ren'Py to recenter the rotated bounding box, making the character visibly drift out of position in-game compared to your layout preview. To prevent this, **whenever a static pose or any keyframe includes a non-zero `rotate` (`|rotate| >= 0.01°`), Visual Editor automatically emits `transform_anchor True` and `subpixel True`**, locking rotation strictly to `(xanchor, yanchor)` for `0.00px` parity with Ren'Py 8.5.2.",
      },
      {
        type: "h3",
        id: "stage-positioning-zorder-guides",
        text: "zorder, behind Layering & Stage Composition Overlays",
      },
      {
        type: "p",
        text: "When multiple characters or foreground elements (desks, rain streaks, light flares) overlap, select any `Show` (`Image`) node and control draw order in its inspector with two native Ren'Py properties:",
      },
      {
        type: "ul",
        items: [
          "**`zorder` (integer depth)**: Every sprite defaults to `zorder 0`, where newer sprites draw on top of older ones. Higher numbers render in front: for example, a foreground railing at `zorder 20`, the active speaker at `zorder 10`, and distant bystanders at `zorder -5`.",
          "**`behind` (render behind a specific tag)**: Enter the tag of another visible image (such as `eileen`) to slot the current sprite directly behind it (`show sakura_petals behind eileen`), without renumbering your entire scene's `zorder` stack.",
          "**Bottom-left frosted view pills**: Floating at the bottom-left corner of the stage are **Safe Zone** (marks title-safe borders and the bottom dialogue box footprint so text never covers a character's expression) and **Grid** (rule-of-thirds guides plus `16px` magnetic snapping to `25%`, `1/3`, `50%`, `2/3`, and `75%` of the canvas as well as sibling sprites' foot baselines and centerlines). Entering **Animate** mode also reveals **Path** (draws the anchor trajectory with draggable blue Bézier `knot` curve handles right on the stage) and **Onion Skin** (overlays translucent ghost silhouettes of neighboring frames for precise spacing).",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-split-demo",
        text: "Side-by-Side Walkthrough: Exact Placement, Flip & Drift-Free Tilt",
      },
      {
        type: "split",
        actionTitle: "Fullscreen 16:9 Stage Director Actions",
        codeTitle: "Generated Standard Ren'Py ATL Script",
        actionText: "Let's place `eileen happy` on the left third, slightly leaning in and facing right:",
        actionItems: [
          "In the node inspector, set `Z-Order` to `10`, then double-click the top-right 16:9 PiP stage to open the Fullscreen Director.",
          "Confirm the coordinate toggle is on **`0-1`** (Relative), drag Eileen until she snaps near the left rule-of-thirds line (`xpos 0.34`, `ypos 1.0`), and nudge `xoffset` to `-12`.",
          "Set **Scale** to `108%` (`zoom 1.08`), click **`Flip H`** in the Align & Flip bar to mirror her facing direction, and dial **Rotation** to `-6°`.",
          "Open **`ATL Preview`** in the top bar to verify the live code, then click **`Apply & Close`**.",
        ],
        code: "show eileen happy zorder 10:\n    subpixel True\n    transform_anchor True\n    xpos 0.34 ypos 1.0 xanchor 0.5 yanchor 1.0 xoffset -12 zoom 1.08 xzoom -1.0 rotate -6.0",
      },
      {
        type: "h2",
        id: "stage-positioning-faq",
        text: "Positioning & Stage Troubleshooting FAQ",
      },
      {
        type: "faq",
        items: [
          {
            q: "Why did dragging a sprite once add subpixel True and explicit xpos/ypos/xanchor/yanchor lines to my script?",
            a: "`subpixel True` enables subpixel rendering so slow drifts and fractional scales never shimmer or jitter. Emitting explicit `xpos/ypos/xanchor/yanchor` values ensures that stale placement left over from an earlier `show` statement can never bleed into the current shot. If you prefer Ren'Py's bare default centering, simply leave custom transforms disabled or click `Reset Pose` in the inspector.",
          },
          {
            q: "When a character changes expression (e.g., eileen neutral -> eileen smile), do I have to drag their position again?",
            a: "No. In Ren'Py, as long as the primary image tag (`eileen`) stays the same, a follow-up `show eileen smile` without a new transform automatically inherits the sprite's current position and zoom. You only need to open the 16:9 stage again when you want to move the character or play a new animation.",
          },
          {
            q: "How can I quickly align two characters' feet on the exact same horizontal line?",
            a: "Keep the **Grid** pill enabled in the bottom-left frosted view bar. As you drag the second character near the bottom edge of the first, the magnetic snapping engine detects sibling sprites' `Baseline` (foot line) and `Align X` (centerline), flashing a highlight guide so releasing the mouse locks them pixel-level.",
          },
        ],
      },
    ],
  },
  {
    id: "stage-atl",
    navTitle: "9. ATL Keyframes & 15 Motion Presets",
    title: "ATL Keyframe Timeline, 15 Motion Presets & Color Grading",
    lead: "Great visual novels come alive through timing: crisp slide-ins, startled hops, non-speaker dimming, sepia flashbacks, and subtle breathing loops. This chapter covers the unified Static / Animate workflow, the CapCut-style Visual | Animation inspector, all 15 built-in visual novel presets, multi-actor NLE keyframe choreography, `matrixcolor` atmosphere grading, and the reusable `Transform` library.",
    blocks: [
      {
        type: "figure",
        src: "./assets/guide/stage-presets.png",
        alt: "Right-hand Animation preset library and unified bottom NLE timeline in the 16:9 Stage Director",
        caption: "The right-hand Animation tab groups Entrance, Reaction, and Loop presets alongside live Duration, Intensity, and Warper controls; clicking any preset writes directly editable keyframes onto the unified NLE timeline below.",
      },
      {
        type: "h2",
        id: "stage-atl-modes",
        text: "Three Motion Modes: Picking the Fastest Workflow",
      },
      {
        type: "p",
        text: "The redesigned Stage Director replaces fragmented motion tabs with a clean video-editor mental model: **`Static | Animate`** in the top bar toggles animation workflow on or off, the right inspector splits into **`Visual`** (`Basic` / `Mask & Blur` / `Color`) and **`Animation`** (`Entrance` / `Reaction` / `Loop` + `None (Clear)`), and the bottom always hosts **one unified fixed-scale (`px/s`) multi-actor NLE timeline**:",
      },
      {
        type: "table",
        headers: ["Workflow", "How to Enter", "When to Use It", "Core Experience"],
        rows: [
          [
            "**Static Staging (`Static`)**",
            "Default when opening an un-animated node, or click **`Static`** in the top bar",
            "Fixed placement, scale, rotation, blend mode, focus blur, cut-in crops, or static color grading",
            "Hides the timeline and `< ◇ >` keyframe diamonds so the 16:9 stage fills the screen with zero accidental keyframes",
          ],
          [
            "**Preset Library (`Animation` Tab)**",
            "Click **`Animation`** at the top of the right panel (auto-expands timeline): `Entrance` / `Reaction` / `Loop` + `None (Clear)`",
            "80% of everyday visual novel acting: slides, exits, nods, surprise hops, impact shakes, dimming/highlighting, and infinite loops",
            "Clicking any card writes editable keyframes or `∞` `parallel:` loop tracks straight onto the timeline and previews immediately",
          ],
          [
            "**Per-Property NLE Timeline (`Visual` Tab)**",
            "Click **`Animate`** in the top bar, click any time on the fixed-scale (`px/s`) ruler, then drag on stage or adjust sliders",
            "Multi-beat choreography, multi-actor staging, Bézier `knot` curved paths, rack-focus blur, cut-in masks, or animated color shifts",
            "Silent auto-keyframing (auto-anchors `0.00s` start and keys the active playhead), expandable per-property channels, resizable clip duration bars, and clickable segment bars opening the 12-curve SVG Warper picker",
          ],
        ],
      },
      {
        type: "h2",
        id: "stage-atl-presets",
        text: "Complete Reference: 15 Built-In Visual Novel Presets",
      },
      {
        type: "p",
        text: "For character sprites and standard layers, Visual Editor ships with **15 ready-made visual novel motion presets** organized into Entrance, Exit, Acting, and Mood groups. Clicking any preset previews it immediately on the 16:9 stage. (When editing a `Camera` node, 3 additional camera-specific presets appear automatically; see Chapter 10.)",
      },
      {
        type: "table",
        headers: ["Category", "Preset Name", "Default Timing & Warper", "Animation Breakdown"],
        rows: [
          ["Entrance", "**Slide In (Left)**", "`0.48s`, `easein_quad`", "Starts `280px` left of target at `alpha 0.0`, gliding smoothly into place while fading in"],
          ["Entrance", "**Slide In (Right)**", "`0.48s`, `easein_quad`", "Starts `280px` right of target at `alpha 0.0`, gliding smoothly into place while fading in"],
          ["Entrance", "**Rise From Bottom**", "`0.45s`, `easein_cubic`", "Rises smoothly from `140px` below at `alpha 0.0`, ideal for standing up or peeking into frame"],
          ["Entrance", "**Fade & Zoom In**", "`0.42s`, `easein_quad`", "Fades in from `alpha 0.0` while scaling up from roughly `0.88x` to full size for a focal entrance"],
          ["Exit", "**Slide Out (Left)**", "`0.42s`, `easeout_quad`", "Accelerates `280px` to the left from the current pose while fading to transparent"],
          ["Exit", "**Slide Out (Right)**", "`0.42s`, `easeout_quad`", "Accelerates `280px` to the right from the current pose while fading to transparent"],
          ["Exit", "**Fade Out**", "`0.35s`, `easeout`", "Smoothly lowers `alpha` to `0.0` in place, suited for fading memories or quiet departures"],
          ["Acting", "**Nod**", "`0.36s`, `ease`", "Two-beat dip down `28px` and back to rest for a natural conversational nod"],
          ["Acting", "**Surprise Hop**", "`0.34s`, `easein_quad` + `easeout_quad`", "Snappy upward jump of `46px` followed by a brisk drop back down to convey shock, blush, or excitement"],
          ["Acting", "**Impact Shake**", "`0.32s`, 5-step `linear` decay", "Rapid horizontal oscillations starting at `+/- 24px` and decaying back to zero for hits or jolts"],
          ["Acting", "**Step Closer**", "`0.45s`, `easein_cubic`", "Uniformly scales to `1.14x` and shifts down `24px`, conveying intimidation or intimacy as a character steps forward"],
          ["Acting", "**Breathing Loop**", "`2.40s`, `ease` (loops by default)", "Gentle `6px` vertical rise and fall with `repeat` enabled automatically, bringing still sprites to life"],
          ["Mood", "**Dim (Not Speaking)**", "`0.25s`, `ease`", "Applies `matrixcolor` to lower brightness by `-0.28` and saturation to `0.78`, keeping focus on the active speaker"],
          ["Mood", "**Highlight Speaker**", "`0.22s`, `easein_quad`", "Nudges scale to `1.03x` and smoothly resets `matrixcolor` to `IdentityMatrix()` to pull focus back"],
          ["Mood", "**Flashback Sepia**", "`0.60s`, `ease` (sprites & camera)", "Transitions smoothly into `TintMatrix(\"#fff2d1\") * SaturationMatrix(0.25)` and warm paper `TintMatrix(\"#ffeed4\")` for flashback sequences"],
        ],
      },
      {
        type: "h3",
        id: "stage-atl-preset-tuning",
        text: "Tuning Presets & Converting to Keyframes",
      },
      {
        type: "p",
        text: "Selecting any preset card in the right-hand **Animation** tab reveals live tuning controls below and keeps the unified NLE timeline synced automatically:",
      },
      {
        type: "ul",
        items: [
          "**Duration**: Slider from `0.1s` to `4.0s`. Updates timeline keyframes live; tighten comedic beats to `0.25s-0.35s`, or stretch suspenseful and emotional moments to `0.8s-1.5s`.",
          "**Intensity**: Multiplier from `0.2x` to `2.5x`. Scales slide distance, jump height, shake amplitude, or filter strength proportionally (e.g., `Surprise Hop` at `1.6x` becomes a cartoonish leap, while `0.5x` becomes a subtle flinch).",
          "**Warper**: Override the default easing curve; switching **Slide In (Left)** to `easeout_back` adds a playful slight overshoot on arrival.",
          "**`Loop` sub-tab (`parallel:` tracks) & timeline Loop selector**: Switch to **Animation -> Loop** to stack independent `∞` infinite loop tracks (gentle float, pulse scale, soft sway, focus breathe, exported as native Ren'Py `parallel:` blocks) simultaneously alongside main-track entrance motion. The bottom timeline toolbar's **Loop** dropdown also sets the main track to `Once`, `Repeat Forever` (`repeat`), or `Repeat N Times` (`repeat N`).",
          "**Seamless refinement & `None (Clear)`**: No extra conversion step is required because presets populate directly editable keyframes onto the NLE timeline. Switch back to **Visual**, drag diamonds, resize clip duration bars from their right edge, or click any segment bar to pick an easing curve; click **`None (Clear)`** at the top-left of the Animation tab to clear animation in one click.",
        ],
      },
      {
        type: "h2",
        id: "stage-atl-keyframes-tutorial",
        text: "Hands-On Walkthrough: Three-Beat Keyframe Entrance",
      },
      {
        type: "p",
        text: "Let's build a classic dramatic entrance (**Slide in from left -> Pause 0.2s -> Lean slightly closer**) step by step using Animate mode and silent auto-keyframing:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Switch to Animate mode and set the 0.00s starting pose",
            text: "Select your `show eileen smile` node, double-click the top-right 16:9 PiP stage to open the Stage Director, and click **`Animate`** in the top bar to reveal the unified NLE timeline. Confirm the playhead is at `0.00s`, then drag Eileen slightly left (`xpos 0.18`) and scrub **Opacity** to `0%` in **Visual -> Basic** to establish her starting state.",
          },
          {
            title: "Click 0.45s and drag to target (silent auto-keyframing)",
            text: "Click `0.45s` on the fixed-scale (`px/s`) timeline ruler, drag Eileen straight onto her left-third standing mark (`xpos 0.36`), and bring **Opacity** back to `100%`. Silent auto-keyframing automatically anchors the `0.00s` start state, writes keyframes at `0.45s`, and populates expandable `Position` and `Opacity` property channels with diamonds and segment bars.",
          },
          {
            title: "Choreograph the 0.2s hold, elastic lean-in, and Warper curve",
            text: "To hold for `0.2s` before stepping closer, click `0.65s` and click the `◇` diamond beside **Scale** to lock the current value, then click `1.03s` and set **Scale** to `108%` with `yoffset 18` (you can also drag the blue midpoint handle on the stage motion path to pull out a Bézier `knot` arc). Click the segment bar between `0.65s` and `1.03s` to open the **12-curve SVG Warper picker** and choose `easeout_back`.",
          },
          {
            title: "Choreograph multiple actors, play back, and verify ATL",
            text: "Click any other actor in the bottom **Actors & Tracks** tree to coordinate reactions on the same timeline, drag a clip bar's right edge to resize total duration, or hold [[Ctrl]] + scroll wheel to zoom the timeline scale (`px/s`). Press [[Space]] to play the sequence, open **`ATL Preview`** in the top bar to inspect the output, and click **`Apply & Close`**.",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Three-Beat Keyframe Choreography (Inline ATL)",
        codeTitle: "Auto-Generated Native Ren'Py Keyframe Code",
        actionText: "Leaving the timeline export mode on the default **`Inline ATL`** compiles the entire timeline cleanly inside the `show` block:",
        actionItems: [
          "`KF #1` (`duration: 0`): Compiles to an instant initialization line taking zero elapsed time.",
          "`KF #2` (`duration: 0.45`, `easein_cubic`): Smoothly glides Eileen into position while fading to full opacity.",
          "`KF #3` (`pauseBefore: 0.2`, `duration: 0.38`, `easeout_back`): Emits `pause 0.2` automatically before executing the elastic step-closer.",
        ],
        code: "show eileen smile:\n    subpixel True\n    xpos 0.36 ypos 1.0 xanchor 0.5 yanchor 1.0\n    xpos 0.18 ypos 1.0 zoom 1.0 alpha 0.0\n    easein_cubic 0.45 xpos 0.36 alpha 1.0\n    pause 0.2\n    easein_back 0.38 zoom 1.08 yoffset 18",
      },
      {
        type: "h3",
        id: "stage-atl-warpers",
        text: "Quick Reference: 12 Native Ren'Py Easing Curves (Warpers)",
      },
      {
        type: "p",
        text: "Visual Editor's browser preview implements the exact mathematical formulas from Ren'Py's `renpy/atl.py`, ensuring every built-in warper feels identical in the editor and the live engine:",
      },
      {
        type: "table",
        headers: ["Curve Family", "Warper Names", "Physical Feel", "Recommended Uses"],
        rows: [
          ["Constant", "`linear`", "Steady speed from start to finish with no acceleration", "Constant-speed camera pans, rapid impact shakes, mechanical slides, scrolling credits"],
          ["Sinusoidal", "`ease` / `easein` / `easeout`", "Softest, gentlest start and stop", "Breathing loops, speaker dimming, sepia transitions, calm fades"],
          ["Quadratic", "`easein_quad` / `easeout_quad`", "Crisp, lightweight acceleration and braking; the visual novel workhorse", "Everyday slide-ins (`easein_quad`), brisk exits (`easeout_quad`), surprise hops"],
          ["Cubic", "`easein_cubic` / `easeout_cubic`", "Stronger launch with a longer, more graceful settle", "Wide-stage entrances, dramatic camera push-ins, slow emotional close-ups"],
          ["Overshoot", "`easein_back` / `easeout_back`", "Overshoots the target slightly and springs back (`easein_back` winds up first)", "Energetic character pop-ins, bouncy props or icons, sudden lean-ins"],
          ["Bounce", "`easein_bounce` / `easeout_bounce`", "Bouncing-ball rebounds that decay to rest", "Chibi jumps, comedic pratfalls, badges or items dropping onto a desk"],
        ],
      },
      {
        type: "h2",
        id: "stage-atl-matrixcolor",
        text: "Color & Mood Grading (matrixcolor) and Dynamic Transitions",
      },
      {
        type: "p",
        text: "Switch to the **Visual -> Color** sub-tab in the right inspector to relight sprites dynamically at runtime. Instead of exporting separate Sunset, Night, Flashback, and Dimmed PNG copies in Photoshop, one master sprite handles every lighting setup, complete with its own expandable `Color` keyframe channel on the timeline:",
      },
      {
        type: "tabs",
        id: "stage-atl-color-tabs",
        tabs: [
          {
            label: "5 One-Click Mood Presets",
            blocks: [
              {
                type: "table",
                headers: ["Preset Button", "Brightness / Saturation / Contrast / Sepia / Tint", "Typical Scene"],
                rows: [
                  ["**Reset**", "`0` / `1.0` / `1.0` / `0` / `#ffffff`", "Clears all filters; inside keyframes, automatically emits `IdentityMatrix()` to return smoothly to original colors"],
                  ["**Dim**", "`-0.28` / `0.78` / `1.0` / `0` / `#ffffff`", "Dims listening characters during multi-character conversations so the player's eye locks onto the active speaker"],
                  ["**Flashback**", "`-0.05` / `0.8` / `1.05` / `0.72` / `#ffeed4`", "Past memories, vintage photographs, and dream interludes"],
                  ["**Sunset**", "`+0.04` / `1.15` / `1.04` / `0.15` / `#ffc999`", "After-school classrooms and golden-hour rooftop confessions, blending characters into warm amber light"],
                  ["**Night**", "`-0.18` / `0.85` / `1.08` / `0` / `#9cb8e8`", "Late-night streets, moonlit courtyards, and stealth scenes with cool blue shadow tones"],
                ],
              },
            ],
          },
          {
            label: "Manual Slider Techniques",
            blocks: [
              {
                type: "ul",
                items: [
                  "**Monochrome freeze-frame**: Pull `Saturation` down to `0` and nudge `Contrast` to `1.15` for a stark cinematic black-and-white look during shocking reveals or tragic turns.",
                  "**Vivid highlight**: Push `Brightness` to `+0.06`, `Saturation` to `1.22`, and `Contrast` to `1.08` for magical awakenings or emotional climax frames.",
                  "**Animated color shifts across keyframes**: In **Animate** mode, move the playhead to different timestamps and apply different mood presets or slider values. Ren'Py smoothly interpolates between the two color matrices frame by frame (for example, shifting from Sunset to Night over 0.8 seconds, or bleeding color back into a monochrome flashback).",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "Automatic IdentityMatrix() Restoration",
        text: "In Ren'Py ATL, if Keyframe 1 applies a non-neutral `matrixcolor` and Keyframe 2 omits `matrixcolor` intending to restore original colors, Ren'Py keeps Keyframe 1's tint active. Visual Editor's compiler tracks color state across the whole timeline: whenever an earlier base pose or keyframe is tinted, any subsequent neutral keyframe automatically emits `matrixcolor IdentityMatrix()` so colors fade cleanly back to normal.",
      },
      {
        type: "h2",
        id: "stage-atl-inline-vs-transform",
        text: "Inline ATL vs. Reusable Transform Library",
      },
      {
        type: "p",
        text: "When a choreography beat (such as a one-off rooftop sunset entrance) only happens once in your script, leaving the export mode on **`Inline ATL`** keeps everything self-contained. When you want to reuse a signature entrance across dozens of scenes, promote it into the left sidebar's **Transforms** library:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Choose a clear Python/Ren'Py identifier",
            text: "Think of a descriptive name such as `ve_rooftop_enter` (any spaces or hyphens you type are sanitized automatically into valid Ren'Py identifiers).",
          },
          {
            title: "Open the Save to Transforms popover",
            text: "Click **`Save to Transforms`** at the far right of the Animate timeline toolbar to open the save popover, enter `ve_rooftop_enter`, and save. Visual Editor immediately registers a global `transform ve_rooftop_enter:` definition in the **Transforms** library and switches the current node's export mode to **`Reusable Transform`**.",
          },
          {
            title: "Reuse across scenes and update globally from one place",
            text: "Select `ve_rooftop_enter` from the `At Transform` dropdown on any other `Show` node's inspector. Whenever you want to tighten the timing across your entire game, open it once from the **Transforms** sidebar and every scene referencing it updates in lockstep.",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Saving & Calling a Reusable Transform",
        codeTitle: "Generated Global transform Definition & Clean Call Site",
        actionText: "After saving a \"night-to-sunset fade-in\" as `ve_rooftop_enter`, the exported script keeps the shared definition cleanly separated from your story labels:",
        actionItems: [
          "Click **`Save to Transforms`** on the timeline toolbar, enter `ve_rooftop_enter` in the popover, and confirm.",
          "A project-wide `transform ve_rooftop_enter:` block is emitted once for all chapters to share.",
          "Inside story labels, verbose indented ATL collapses into a single readable line: `show eileen smile at ve_rooftop_enter`.",
        ],
        code: "# Global reusable transform definition (shared across chapters)\ntransform ve_rooftop_enter:\n    subpixel True\n    xpos 0.35 ypos 1.0 xanchor 0.5 yanchor 1.0\n    xoffset -220 alpha 0.0 matrixcolor BrightnessMatrix(-0.18) * SaturationMatrix(0.85) * TintMatrix(\"#9cb8e8\")\n    easein_cubic 0.5 xoffset 0 alpha 1.0\n    ease 0.35 matrixcolor BrightnessMatrix(0.04) * ContrastMatrix(1.04) * SaturationMatrix(1.15) * TintMatrix(\"#fffcf6\") * SaturationMatrix(0.85) * TintMatrix(\"#ffc999\")\n\n# Clean one-line call inside a story label\nshow eileen smile at ve_rooftop_enter",
      },
      {
        type: "h2",
        id: "stage-atl-faq",
        text: "ATL Motion & Color Grading FAQ",
      },
      {
        type: "faq",
        items: [
          {
            q: "After applying Breathing Loop, my character keeps moving during dialogue. How do I stop it?",
            a: "`repeat` loops the current ATL continuously until you issue a new `show` for the same character tag (with a new pose, motion, or `reset`) or a `hide` node. That is intentional for idle animations: the character breathes subtly for as long as they stand on stage, and hands off smoothly the moment they perform a new action or exit.",
          },
          {
            q: "Can matrixcolor look slightly different in the browser preview compared to live Ren'Py?",
            a: "The browser's 16:9 stage uses fast CSS filters to approximate brightness, contrast, saturation, and sepia for instant iteration, while exported `.rpy` scripts use Ren'Py's GPU shader matrix chain (`BrightnessMatrix * ContrastMatrix * SaturationMatrix * SepiaMatrix * TintMatrix`). Whenever skin tones or heavy `TintMatrix` blends need final sign-off, click **Run in Ren'Py** in the top bar of the Stage Director to verify directly in the real engine.",
          },
          {
            q: "After Slide Out (Left) finishes and the sprite is invisible, should I still add a Hide node?",
            a: "Yes, always follow slide-out or fade-out presets with a `Hide` node (after an appropriate pause if needed). Setting `alpha 0.0` only makes the sprite invisible while leaving its layer allocated in memory; an explicit `hide` frees the display layer cleanly and prevents later scenes from thinking the character is still on stage.",
          },
        ],
      },
    ],
  },
  {
    id: "stage-camera-splash",
    navTitle: "10. Camera, Transitions & Splashscreens",
    title: "Camera Direction, Transitions, Pacing & Splashscreens",
    lead: "Once individual sprites stand accurately and move with personality, cinematic polish comes from scene-wide direction: driving push-ins and 3D parallax with `Camera` nodes, separating full-screen `with` transitions from ATL motion, shaping silence with `Pause` and `Window`, and crafting a seamless `presplash.png` to `splashscreen` boot sequence.",
    blocks: [
      {
        type: "h2",
        id: "stage-camera-splash-camera",
        text: "Camera Nodes: Close-Up Push-Ins, Panning & 3D Stage",
      },
      {
        type: "p",
        text: "Without a camera, zooming in for an emotional close-up forces you to scale the background and every character sprite individually, risking mismatched proportions. A **`Camera`** node controls Ren'Py's `master` layer camera directly, applying unified zoom, pan, rotation, color filters, and 3D depth movement across the entire scene at once.",
      },
      {
        type: "ul",
        items: [
          "**3 dedicated camera presets**: When you select a `Camera` node and open the Fullscreen 16:9 Stage Director, switching to the right-hand **Animation** tab automatically filters to camera-tailored presets: **Camera Push In** (`cam_zoom_in`, default `0.8s` `easein_cubic`), **Camera Pull Back** (`cam_zoom_out`, smoothly returns to `0.5, 0.5, zoom 1.0, rotate 0`), **Camera Shake** (`cam_shake`, 5-step damped screen shake), plus the shared **Flashback Sepia** (`flashback_sepia`) mood filter.",
          "**Close-up push-ins and wide-background pans**: In **Animate** mode, set your establishing shot at `0.00s`, then pick a later time on the NLE timeline to aim `xpos / ypos` toward a character's face and increase `zoom` (e.g., `1.28`) for a smooth cinematic push-in. If your background artwork is wider than `1920px`, animating `xpos` pans cleanly across the panorama.",
          "**Smooth pull-back vs. instant reset**: To ease gently back to a wide shot, add a later `Camera` node using the **Camera Pull Back** preset. To snap all camera offsets, zoom, and 3D perspective back to zero cleanly on a scene cut, check **`Reset camera to default view`** in the `Camera` inspector, which emits a clean bare `camera` statement.",
        ],
      },
      {
        type: "h3",
        id: "stage-camera-splash-camera-anchor",
        text: "Why the Editor Always Emits Explicit Camera Anchors (<0.5px Parity)",
      },
      {
        type: "callout",
        variant: "tip",
        title: "Eliminating Ren'Py's Top-Left Camera Zoom Drift",
        text: "In vanilla Ren'Py, a `camera:` block without explicit anchor properties zooms around the top-left corner `(0, 0)`, causing handwritten `zoom 1.3` shots to crop unpredictably toward the upper left. Visual Editor **always emits explicit `xpos`, `ypos`, `xanchor`, and `yanchor`** (defaulting to centered `0.5 0.5 0.5 0.5`), keeping zoom pivots, pan vectors, and framing aligned within **`<0.5px`** of Ren'Py's `master` layer.",
      },
      {
        type: "h3",
        id: "stage-camera-splash-3d-stage",
        text: "Enabling 3D Stage Perspective (perspective True) & zpos Parallax",
      },
      {
        type: "p",
        text: "Activate Ren'Py 8's built-in 3D stage in three quick steps to add genuine multi-plane depth to 2D artwork:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Enable 3D perspective on your Camera node",
            text: "Select the `Camera` node and check **`Enable 3D Stage (perspective True)`** in the right inspector. Exported scripts automatically place `perspective True` at the top of the `camera:` block.",
          },
          {
            title: "Assign distinct zpos depths to background, midground, and foreground layers",
            text: "Open each background or sprite node in the Fullscreen 16:9 Stage Director and set `zpos (3D)` under **Visual -> Mask & Blur** in the right inspector. For example, push the distant backdrop to `-260` (bumping `zoom` slightly so edges stay covered), leave the midground protagonist at `0`, and pull foreground foliage or a close character to `+120`.",
          },
          {
            title: "Pan or push the camera to reveal natural parallax",
            text: "As the `Camera` node pans along `xpos / xoffset` or pushes in with `zoom`, layers closer to the camera shift faster than distant backgrounds, creating cinematic 2.5D depth automatically.",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Camera Node: 3D Perspective Push-In & Reset",
        codeTitle: "Generated Standard Ren'Py Camera Script",
        actionText: "After layering your background and sprites in depth, two `Camera` nodes frame the full beat (3D close-up -> key line -> clean reset):",
        actionItems: [
          "First `Camera` node: Check **`Enable 3D Stage (perspective True)`**, then animate a `0.8s` `easein_cubic` push-in toward the speaker's face (`xpos 0.38 ypos 0.42 zoom 1.28`) in the Fullscreen Stage Director.",
          "Place one or two `Dialogue` nodes immediately after; the close-up framing holds steady while those lines play.",
          "Second `Camera` node: Check **`Reset camera to default view`** (or apply the **Camera Pull Back** preset for a gradual zoom-out) to restore the default wide view.",
        ],
        code: "# Push in for a close-up with 3D stage perspective enabled\ncamera:\n    perspective True\n    subpixel True\n    xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5\n    easein_cubic 0.8 xpos 0.38 ypos 0.42 zoom 1.28\n\neileen \"Wait... is what you just said really true?\"\n\n# Instant camera reset (use the cam_zoom_out preset for a smooth pull-back)\ncamera",
      },
      {
        type: "h2",
        id: "stage-camera-splash-transition",
        text: "Transitions (with) vs. Stage ATL Motion",
      },
      {
        type: "p",
        text: "One of the most common points of confusion for beginners is knowing when to use a **`Transition` node (`with ...`)** versus **Stage ATL Motion (`at ...` or indented ATL blocks)**. Keep these three distinctions in mind:",
      },
      {
        type: "table",
        headers: ["Dimension", "Transition Node (Transition / with)", "Stage ATL Motion (Presets / Keyframes)"],
        rows: [
          ["**Target scope**", "Operates on the **whole screen diff**, blending the previous frame into the combined result of all recent `scene`, `show`, and `hide` statements", "Operates on an **individual layer, sprite, or Camera**, animating properties like position, zoom, rotation, alpha, and `matrixcolor`"],
          ["**Blocks dialogue?**", "Yes by default (players can click to skip), making it ideal for scene cuts, fade-to-black beats, and screen punches", "Non-blocking: the sprite slides in, breathes, or shifts tint while the player simultaneously reads the next line of dialogue"],
          ["**Combining both**", "Chain multiple `scene` and `show` nodes together, then attach **one** `Transition (dissolve)` at the end so the new background and all incoming sprites fade in together", "Give individual characters `Slide In` or `Surprise Hop` while using `with fade` for the overall scene change"],
        ],
      },
      {
        type: "p",
        text: "The **`Transition`** node ships with a dual-mode **`Quick Presets`** and **`Custom VFX`** Transition & Screen VFX Studio paired with a live animated **Transition Preview** player. **Quick Presets** covers 18 standard Ren'Py transitions, while **Custom VFX** lets you assemble colored flashes, grayscale mask wipes, and pixel dissolves visually with zero hand-coding:",
      },
      {
        type: "table",
        headers: ["Category", "Transition Names / Custom Classes", "Visual Effect & Typical Scene"],
        rows: [
          ["Soft cuts", "`dissolve` / `fade`", "`dissolve` performs a versatile 0.5s crossfade; `fade` dips through black and back up (ideal for time skips, new days, or chapter breaks)"],
          ["Position tweening", "`move` / `ease`", "When an already visible character receives a new `show` with a different position, smoothly slides them from the old spot to the new one"],
          ["Impact punches", "`vpunch` / `hpunch`", "`vpunch` shakes the screen vertically (falls, desk slams, thunder); `hpunch` shakes horizontally (slaps, collisions)"],
          ["Stylized wipes", "`wipeleft` / `wiperight` / `wipeup` / `wipedown` / `pixellate`", "Directional wipes for snappy scene turns or passage of time; `pixellate` dissolves into mosaic blocks for dreams, memories, or in-game screen switches"],
          ["Slides & iris", "`slideleft` / `slideright` / `slideup` / `slidedown` / `irisin` / `irisout`", "Full-frame push/pull slides and circular iris closes/opens (comedic endings, binocular or spotlight reveals)"],
          ["Custom VFX Studio", "`Dissolve(...)` / `Fade(out, hold, in, color=...)` / `ImageDissolve(...)` / `CropMove(...)` / `PushMove(...)` / `Pixellate(...)` / `MoveTransition(...)`", "Switch to the **Custom VFX** tab to click 1-tap quick VFX chips (**Flash White**, **Impact Red**, **Cinema Black**, **Slow Dissolve**, **Iris Circle**, **Push Left**, **Retro Pixel**) or customize fade-out/hold/fade-in durations, flash color, grayscale mask images with edge softness (`ramplen`) and `reverse` direction, crop/iris/push modes, pixel steps, or `MoveTransition` smoothly moving sprites, preview live, and export clean standard `with ...` statements"],
        ],
      },
      {
        type: "h2",
        id: "stage-camera-splash-pacing",
        text: "Pacing Control: Pause Beats & Dialogue Window Visibility",
      },
      {
        type: "p",
        text: "Strong direction relies on breathing room. Visual Editor combines Ren'Py's **timed waits (`pause`)** and **dialogue box visibility (`window`)** into a single **`Pause`** node inspector so you can sculpt every beat in one place:",
      },
      {
        type: "ul",
        items: [
          "**Timed pause (`pause 0.8`)**: Enter a number in **Pause Duration (seconds)** (such as `0.8`) and keep **Emit pause statement** checked. The game holds for 0.8 seconds before advancing automatically, and players can click early to skip. Great for letting a scene cut or sound effect land.",
          "**Wait-for-click pause (bare `pause`)**: Keep **Emit pause statement** checked, but leave **Pause Duration (seconds)** **blank**. The screen stays completely unobstructed until the player clicks to continue, making it ideal for showcasing event CGs, close-up letters, or panoramic vistas.",
          "**Unskippable pause (`Hard pause`)**: Check **`Hard pause (cannot skip by click)`** to emit `$ renpy.pause(0.8, hard=True)`. Input clicks cannot cut the timer short, protecting horror jump scares, dramatic cliffhangers, or legal notices from accidental skips.",
          "**Dialogue Window toggle**: To change dialogue box visibility without pausing, uncheck **Emit pause statement** and choose a **Dialogue Window** mode: `window hide` (cleanly dismisses the textbox to reveal an unobstructed CG), `window show` (fades in an empty textbox ahead of a dramatic pause), or `window auto` (lets Ren'Py hide the box automatically during cuts and pauses, then restore it when speech resumes).",
        ],
      },
      {
        type: "h2",
        id: "stage-camera-splash-opening",
        text: "Complete Opening Sequence: presplash.png & splashscreen",
      },
      {
        type: "p",
        text: "Polished commercial visual novels boot in two seamless stages: an **instant engine pre-loader graphic (`presplash.png`)** shown while Python initializes, followed by an **animated studio intro (`label splashscreen`)** before the Main Menu appears. You can set up both in three steps:",
      },
      {
        type: "steps",
        items: [
          {
            title: "Step 1: Upload your Startup Presplash (presplash.png) in GUI Studio",
            text: "Switch to **GUI Studio** in the top navigation bar -> open the **`Artwork`** tab -> under the **Backgrounds** category, locate the **`Startup Presplash (presplash.png)`** slot and upload your image (transparent PNG studio logos are fully supported). On export, Visual Editor writes it directly to `game/presplash.png` so players see it within fractions of a second after launching the executable.",
          },
          {
            title: "Step 2: Create label splashscreen in one click from the label bar",
            text: "Return to the Node Graph workbench and click **`+ Splashscreen`** on the top label tab bar. The editor creates Ren'Py's reserved **`label splashscreen`** (or jumps directly to it if it already exists) pre-populated with a working starter chain (`Scene Black` -> `Pause 0.8s + window hide` -> `Splash Title` -> `Pause 1.0s` -> `Return`).",
          },
          {
            title: "Step 3: Turn it into a studio logo fade-in/fade-out intro",
            text: "Add your studio logo asset to the resource library (for example, `studio_logo`), replace the placeholder text node with `Show studio_logo` (centered with `truecenter` on the 16:9 stage), bracket it with `Transition (dissolve)`, `Pause (1.5s)`, `Scene black`, and `Transition (fade)`, and keep the trailing `Flow (return)` node intact.",
          },
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "Critical Rule: Always End splashscreen with return, Never jump start!",
        text: "During startup, Ren'Py calls `label splashscreen` automatically and waits for **`return`** to hand control back so it can open the **Main Menu**. If you mistakenly end your splashscreen with `jump start`, launching the game will drop players straight into Chapter 1 every single time, locking them out of Load, Preferences, and the title screen. Always end `splashscreen` with a **`Flow` node set to `return`**.",
      },
      {
        type: "split",
        actionTitle: "Complete Studio Logo Intro Chain",
        codeTitle: "Generated Standard label splashscreen Script",
        actionText: "Paired with an uploaded `game/presplash.png`, this 7-node chain produces a clean commercial-grade boot sequence:",
        actionItems: [
          "`Image (scene black)`: Establish a pure black canvas.",
          "`Pause (window hide, 0.4s)`: Hide the dialogue box and hold briefly on black.",
          "`Image (show studio_logo)` centered via `truecenter` on the 16:9 stage, followed by `Transition (dissolve)` (or a `Script` node with `with Dissolve(0.8)` for a slower fade-in).",
          "`Pause (1.5s)`: Hold the logo cleanly for 1.5 seconds (enable `Hard pause` if you want to prevent accidental skips).",
          "`Image (scene black)` -> `Transition (fade)` to fade back out -> `Flow (return)` to enter the Main Menu.",
        ],
        code: "label splashscreen:\n    scene black\n    window hide\n    pause 0.4\n    show studio_logo:\n        subpixel True\n        xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5\n    with Dissolve(0.8)\n    pause 1.5\n    scene black\n    with fade\n    return",
      },
      {
        type: "h2",
        id: "stage-camera-splash-faq",
        text: "Camera, Transitions & Splashscreen FAQ",
      },
      {
        type: "faq",
        items: [
          {
            q: "Why is my next background still zoomed in after I used a Camera push-in?",
            a: "In Ren'Py, `scene` only clears backgrounds and sprites; it **does not reset `camera` state**. Whenever you finish a zoomed, panned, or tilted camera sequence, always insert a `Camera` node with **Reset camera to default view** checked (emitting `camera`) before cutting to the next scene.",
          },
          {
            q: "Why did my Scene cut instantly when I placed a Dialogue node right after it?",
            a: "An `Image (scene)` node declares the new background with an instant cut by default. To fade or dissolve smoothly, place a `Transition` node (such as `dissolve` or `fade`) immediately after your `Scene` (and any simultaneous `Show` nodes) and right before the next `Dialogue` node.",
          },
          {
            q: "Why didn't my splashscreen play when I launched a preview from the editor?",
            a: "Clicking **Preview in real Ren'Py from this node** jumps straight to the currently selected node so you can iterate quickly. To test the full `presplash.png` -> `splashscreen` -> Main Menu boot sequence from scratch, use the main **Launch / Play** button in the top toolbar.",
          },
        ],
      },
    ],
  }
);
