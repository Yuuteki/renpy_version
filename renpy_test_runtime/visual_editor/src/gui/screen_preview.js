/* Ren'Py Visual Editor — Shared 16:9 Real-Asset GUI Screen Renderer (6 Standard Screens, v0.8) */

import { resolveProjectGuiTheme } from "../stage/gui_theme_resolver.js";
import {
  getConfigVarRaw,
  getGuiVarRaw,
  normalizeHexColor,
  parseBordersExpr,
  stripRenpyQuotes,
} from "./gui_state_helpers.js";

function esc(text) {
  return `${text ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getNumGui(state, name, fallback) {
  const raw = getGuiVarRaw(state, name);
  if (raw === undefined || raw === "" || raw === "None") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function getBoolGui(state, name, fallback = true) {
  const raw = getGuiVarRaw(state, name);
  if (raw === undefined || raw === "") return fallback;
  return raw.toLowerCase() === "true";
}

function probeAssetUrl(assetLoader, relPath) {
  if (!assetLoader?.hasBridge || !relPath) return "";
  const meta = assetLoader.findImageMeta(relPath);
  if (meta) return assetLoader.buildProjectFileUrl(meta.path);
  return "";
}

/**
 * Resolve full extended GUI theme metrics for all 6 standard Ren'Py screens.
 */
export function resolveExtendedGuiMetrics(state, assetLoader) {
  const screenSize = assetLoader?.screenSize || { width: 1280, height: 720 };
  const W = Number(screenSize.width) || 1280;
  const H = Number(screenSize.height) || 720;
  const sx = W / 1280;
  const sy = H / 720;
  const base = resolveProjectGuiTheme(state, { width: W, height: H }, assetLoader);

  const gameName = stripRenpyQuotes(getConfigVarRaw(state, "name")) || state?.meta?.name || "My Ren'Py Game";
  const gameVersion = stripRenpyQuotes(getConfigVarRaw(state, "version")) || "1.0";
  const showName = getBoolGui(state, "show_name", true);

  const selectedColor = normalizeHexColor(getGuiVarRaw(state, "selected_color"), "#ffffff");
  const insensitiveColor = normalizeHexColor(getGuiVarRaw(state, "insensitive_color"), "#6b7280");
  const interfaceFontFile = stripRenpyQuotes(getGuiVarRaw(state, "interface_text_font")) || base.textFontFile;
  const interfaceFontFamily = assetLoader?.ensureFontLoaded?.(interfaceFontFile) || base.textFontFamily;

  return {
    ...base,
    W,
    H,
    sx,
    sy,
    gameName,
    gameVersion,
    showName,
    selectedColor,
    insensitiveColor,
    interfaceFontFile,
    interfaceFontFamily,
    titleTextSize: getNumGui(state, "title_text_size", Math.round(50 * sy)),
    navigationXpos: getNumGui(state, "navigation_xpos", Math.round(40 * sx)),
    navigationSpacing: getNumGui(state, "navigation_spacing", Math.round(4 * sy)),
    choiceButtonWidth: getNumGui(state, "choice_button_width", Math.round(790 * sx)),
    choiceSpacing: getNumGui(state, "choice_spacing", Math.round(22 * sy)),
    fileSlotCols: Math.max(1, Math.min(5, Math.round(getNumGui(state, "file_slot_cols", 3)))),
    fileSlotRows: Math.max(1, Math.min(4, Math.round(getNumGui(state, "file_slot_rows", 2)))),
    slotButtonWidth: getNumGui(state, "slot_button_width", Math.round(276 * sx)),
    slotButtonHeight: getNumGui(state, "slot_button_height", Math.round(206 * sy)),
    quickTextSize: getNumGui(state, "quick_text_size", Math.round(14 * sy)),
    frameBorders: parseBordersExpr(getGuiVarRaw(state, "frame_borders"), [4, 4, 4, 4]),
    buttonBorders: parseBordersExpr(getGuiVarRaw(state, "button_borders"), [4, 4, 4, 4]),
    quickButtonBorders: parseBordersExpr(getGuiVarRaw(state, "quick_button_borders"), [10, 4, 10, 0]),
    mainMenuBgUrl: probeAssetUrl(assetLoader, "gui/main_menu.png"),
    gameMenuBgUrl: probeAssetUrl(assetLoader, "gui/game_menu.png"),
    frameBgUrl: probeAssetUrl(assetLoader, "gui/frame.png"),
    slotIdleBgUrl: probeAssetUrl(assetLoader, "gui/button/slot_idle_background.png"),
    slotHoverBgUrl: probeAssetUrl(assetLoader, "gui/button/slot_hover_background.png"),
  };
}

function getStateColor(m, widgetState, role = "button") {
  if (widgetState === "hover") return m.hoverColor || "#66c1e0";
  if (widgetState === "selected") return m.selectedColor || "#ffffff";
  if (widgetState === "insensitive") return m.insensitiveColor || "#6b7280";
  if (role === "choice") return m.textColor || "#cccccc";
  return m.idleColor || "#94a3b8";
}

/**
 * Compute interactive element definitions & logical bounding rects for the chosen screen.
 */
export function getScreenElements(screenId, m) {
  const { W, H, sx, sy } = m;
  const tbTop = Math.round((H - m.textboxHeight) * m.textboxYalign);

  if (screenId === "say") {
    return [
      {
        id: "textbox",
        label: "Dialogue Textbox",
        labelZh: "对话框 (textbox)",
        rect: { x: 0, y: tbTop, w: W, h: m.textboxHeight },
        padding: [16, 12, 16, 12],
        margin: [0, 0, 0, 0],
        moveVars: { yAlignVar: "textbox_yalign" },
        resizeVars: { hVar: "textbox_height" },
        bordersVar: "",
        imageSlot: "gui/textbox.png",
      },
      {
        id: "namebox",
        label: "Speaker Namebox",
        labelZh: "角色名框 (namebox)",
        rect: {
          x: Math.round(m.nameXpos - (m.nameboxWidth || Math.round(220 * sx)) * (m.nameXalign || 0)),
          y: tbTop + m.nameYpos,
          w: m.nameboxWidth || Math.round(220 * sx),
          h: m.nameboxHeight || Math.round(44 * sy),
        },
        padding: m.nameboxBorders,
        margin: [0, 0, 0, 0],
        moveVars: { xVar: "name_xpos", yVar: "name_ypos", baseTop: tbTop },
        resizeVars: { wVar: "namebox_width", hVar: "namebox_height" },
        bordersVar: "namebox_borders",
        imageSlot: "gui/namebox.png",
      },
      {
        id: "dialogue_text",
        label: "Dialogue Text",
        labelZh: "台词文本区域",
        rect: {
          x: m.dialogueXpos,
          y: tbTop + m.dialogueYpos,
          w: m.dialogueWidth,
          h: Math.max(48, m.textboxHeight - m.dialogueYpos - Math.round(16 * sy)),
        },
        padding: [8, 4, 8, 4],
        margin: [0, 0, 0, 0],
        moveVars: { xVar: "dialogue_xpos", yVar: "dialogue_ypos", baseTop: tbTop },
        resizeVars: { wVar: "dialogue_width" },
        bordersVar: "",
      },
    ];
  }

  if (screenId === "main_menu") {
    const navW = Math.round(240 * sx);
    const navH = Math.round(260 * sy);
    return [
      {
        id: "main_nav",
        label: "Navigation Menu",
        labelZh: "主菜单导航栏",
        rect: { x: m.navigationXpos, y: Math.round(H * 0.42), w: navW, h: navH },
        padding: m.buttonBorders,
        margin: [0, m.navigationSpacing, 0, m.navigationSpacing],
        moveVars: { xVar: "navigation_xpos" },
        resizeVars: {},
        bordersVar: "button_borders",
      },
      {
        id: "main_title",
        label: "Title & Version",
        labelZh: "游戏标题与版本",
        rect: {
          x: Math.round(W - 560 * sx),
          y: Math.round(H - 135 * sy),
          w: Math.round(520 * sx),
          h: Math.round(105 * sy),
        },
        padding: [12, 8, 12, 8],
        margin: [0, 0, 0, 0],
        moveVars: {},
        resizeVars: {},
        bordersVar: "",
      },
    ];
  }

  if (screenId === "choice") {
    const choiceH = Math.round(54 * sy);
    const totalH = choiceH * 3 + m.choiceSpacing * 2;
    const x = Math.round((W - m.choiceButtonWidth) / 2);
    const y = Math.round((H - totalH) * 0.46);
    return [
      {
        id: "choice_stack",
        label: "Choice Buttons",
        labelZh: "选项按钮组",
        rect: { x, y, w: m.choiceButtonWidth, h: totalH },
        padding: m.choiceButtonBorders,
        margin: [0, Math.round(m.choiceSpacing / 2), 0, Math.round(m.choiceSpacing / 2)],
        moveVars: {},
        resizeVars: { wVar: "choice_button_width" },
        bordersVar: "choice_button_borders",
        imageSlot: "gui/button/choice_idle_background.png",
      },
    ];
  }

  if (screenId === "save") {
    const gridW = Math.min(Math.round(W * 0.72), m.fileSlotCols * (m.slotButtonWidth + 14));
    const gridH = Math.min(Math.round(H * 0.72), m.fileSlotRows * (m.slotButtonHeight + 14));
    return [
      {
        id: "save_grid",
        label: "Save Slots Grid",
        labelZh: "存档网格 (file_slots)",
        rect: { x: Math.round(W * 0.25), y: Math.round(H * 0.16), w: gridW, h: gridH },
        padding: [12, 12, 12, 12],
        margin: [8, 8, 8, 8],
        moveVars: {},
        resizeVars: {},
        bordersVar: "frame_borders",
        imageSlot: "gui/frame.png",
      },
    ];
  }

  if (screenId === "preferences") {
    return [
      {
        id: "prefs_panel",
        label: "Preferences Grid",
        labelZh: "系统设置面板",
        rect: { x: Math.round(W * 0.25), y: Math.round(H * 0.14), w: Math.round(W * 0.7), h: Math.round(H * 0.74) },
        padding: m.frameBorders,
        margin: [10, 10, 10, 10],
        moveVars: {},
        resizeVars: {},
        bordersVar: "frame_borders",
        imageSlot: "gui/frame.png",
      },
    ];
  }

  // quick_menu
  const qH = Math.round(36 * sy);
  return [
    {
      id: "quick_menu_bar",
      label: "Quick Menu Bar",
      labelZh: "快捷菜单栏 (quick_menu)",
      rect: { x: Math.round(W * 0.16), y: H - qH - Math.round(6 * sy), w: Math.round(W * 0.68), h: qH },
      padding: m.quickButtonBorders,
      margin: [0, 0, 0, 0],
      moveVars: {},
      resizeVars: {},
      bordersVar: "quick_button_borders",
    },
  ];
}

/**
 * Render one of the 6 standard Ren'Py screens inside a logical W×H stage container.
 */
export function renderGuiScreenMarkup(screenId, m, options = {}) {
  const widgetState = options.widgetState || "idle";
  const textFont = m.textFontFamily ? `"${m.textFontFamily}", var(--font-sans)` : "var(--font-sans)";
  const nameFont = m.nameFontFamily ? `"${m.nameFontFamily}", var(--font-sans)` : textFont;
  const uiFont = m.interfaceFontFamily ? `"${m.interfaceFontFamily}", var(--font-sans)` : textFont;
  const btnColor = getStateColor(m, widgetState, "button");
  const choiceColor = getStateColor(m, widgetState, "choice");
  const tbTop = Math.round((m.H - m.textboxHeight) * m.textboxYalign);

  const stageBackdrop = (bgUrl, fallbackGrad) => (
    bgUrl
      ? `background-image:url("${bgUrl}");background-size:cover;background-position:center;`
      : `background:${fallbackGrad};`
  );

  if (screenId === "say" || screenId === "quick_menu") {
    const tbBgStyle = m.textboxBgUrl
      ? `background-image:url("${m.textboxBgUrl}");background-position:center bottom;background-repeat:no-repeat;background-size:auto 100%;background-color:transparent;`
      : `background:linear-gradient(180deg, rgba(10,12,18,0.22) 0%, rgba(10,12,18,0.84) 18%, rgba(10,12,18,0.92) 100%);`;
    const [nbl, nbt, nbr, nbb] = m.nameboxBorders || [5, 5, 5, 5];
    const nbBgStyle = m.nameboxBgUrl
      ? `background-image:url("${m.nameboxBgUrl}");background-size:100% 100%;padding:${nbt}px ${nbr}px ${nbb}px ${nbl}px;`
      : `background:rgba(15, 19, 28, 0.72);border-radius:4px;padding:${nbt}px ${nbr}px ${nbb}px ${nbl}px;`;
    const quickItems = ["Back", "History", "Skip", "Auto", "Save", "Q.Save", "Q.Load", "Prefs"];
    const qColor = getStateColor(m, widgetState, "button");

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "radial-gradient(circle at 50% 25%, #2a3348 0%, #141822 70%, #0d1017 100%)")}"></div>
      <div class="ve-gui-sample-silhouette" style="left:${Math.round(m.W * 0.5)}px;bottom:0;height:${Math.round(m.H * 0.84)}px;width:${Math.round(m.H * 0.44)}px;">
        <svg viewBox="0 0 240 420" aria-hidden="true">
          <circle cx="120" cy="88" r="46"></circle>
          <path d="M46 410 C48 250, 74 176, 120 176 C166 176, 192 250, 194 410 Z"></path>
        </svg>
      </div>
      <div class="ve-gui-el ve-gui-say-box" data-gui-el="textbox" style="left:0;top:${tbTop}px;width:${m.W}px;height:${m.textboxHeight}px;${tbBgStyle}">
        <div class="ve-gui-el ve-gui-namebox" data-gui-el="namebox" style="
          left:${m.nameXpos}px;
          top:${m.nameYpos}px;
          ${m.nameboxWidth ? `width:${m.nameboxWidth}px;` : ""}
          ${m.nameboxHeight ? `height:${m.nameboxHeight}px;` : ""}
          ${m.nameXalign ? `transform:translateX(-${m.nameXalign * 100}%);` : ""}
          ${nbBgStyle}
        ">
          <span style="font-family:${nameFont};font-size:${m.nameTextSize}px;color:${esc(m.accentColor)};font-weight:600;">Eileen</span>
        </div>
        <div class="ve-gui-el ve-gui-dialogue-text" data-gui-el="dialogue_text" style="
          left:${m.dialogueXpos}px;
          top:${m.dialogueYpos}px;
          width:${m.dialogueWidth}px;
          font-family:${textFont};
          font-size:${m.textSize}px;
          color:${esc(m.textColor)};
          text-align:${m.dialogueTextXalign === 0.5 ? "center" : (m.dialogueTextXalign === 1 ? "right" : "left")};
        ">This is a live 16:9 preview of your Ren'Py dialogue box, font, colors, and safe zone.</div>
      </div>
      <div class="ve-gui-el ve-gui-quick-bar" data-gui-el="quick_menu_bar" style="
        left:${Math.round(m.W * 0.16)}px;
        bottom:${Math.round(6 * m.sy)}px;
        width:${Math.round(m.W * 0.68)}px;
        font-family:${uiFont};
        font-size:${m.quickTextSize}px;
        gap:${Math.round(14 * m.sx)}px;
      ">
        ${quickItems.map((item, idx) => `<span class="ve-gui-quick-item" style="color:${esc(idx === 2 && widgetState === "selected" ? m.selectedColor : qColor)};opacity:${widgetState === "insensitive" ? 0.5 : 1};">${item}</span>`).join("")}
      </div>
    `;
  }

  if (screenId === "main_menu") {
    const navItems = ["Start", "Load", "Preferences", "About", "Help", "Quit"];
    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.mainMenuBgUrl, "linear-gradient(135deg, #1b2436 0%, #121722 55%, #0c0f16 100%)")}"></div>
      <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.27)}px;"></div>
      <div class="ve-gui-el ve-gui-main-nav" data-gui-el="main_nav" style="
        left:${m.navigationXpos}px;
        top:${Math.round(m.H * 0.42)}px;
        gap:${Math.max(4, m.navigationSpacing + 4)}px;
        font-family:${uiFont};
        font-size:${m.interfaceTextSize}px;
      ">
        ${navItems.map((label, idx) => {
          const isHighlight = idx === 0 && widgetState === "hover";
          const isSel = idx === 0 && widgetState === "selected";
          const color = isHighlight ? m.hoverColor : (isSel ? m.selectedColor : btnColor);
          return `<div class="ve-gui-nav-item" style="color:${esc(color)};opacity:${widgetState === "insensitive" ? 0.5 : 1};">${label}</div>`;
        }).join("")}
      </div>
      ${m.showName ? `
        <div class="ve-gui-el ve-gui-main-title" data-gui-el="main_title" style="
          right:${Math.round(40 * m.sx)}px;
          bottom:${Math.round(32 * m.sy)}px;
          font-family:${uiFont};
        ">
          <div style="font-size:${m.titleTextSize}px;color:${esc(m.accentColor)};font-weight:700;line-height:1.15;">${esc(m.gameName)}</div>
          <div style="font-size:${Math.round(m.interfaceTextSize * 0.85)}px;color:${esc(m.interfaceTextColor)};margin-top:6px;">v${esc(m.gameVersion)}</div>
        </div>
      ` : ""}
    `;
  }

  if (screenId === "choice") {
    const choiceBg = widgetState === "hover" && m.choiceHoverBgUrl
      ? m.choiceHoverBgUrl
      : m.choiceIdleBgUrl;
    const [bl, bt, br, bb] = m.choiceButtonBorders || [100, 5, 100, 5];
    const btnBgCss = choiceBg
      ? `background-image:url("${choiceBg}");background-size:100% 100%;background-color:transparent;border:none;`
      : `background:${widgetState === "hover" ? "rgba(242,109,91,0.22)" : "rgba(18,22,32,0.88)"};border:1px solid ${widgetState === "hover" ? m.hoverColor : "rgba(255,255,255,0.18)"};`;
    const choices = ["Explore the courtyard", "Head to the library", "Stay and listen closely"];
    const x = Math.round((m.W - m.choiceButtonWidth) / 2);

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "radial-gradient(circle at 50% 35%, #232c40 0%, #10141d 100%)")}"></div>
      <div class="ve-gui-el ve-gui-choice-stack" data-gui-el="choice_stack" style="
        left:${x}px;
        top:${Math.round(m.H * 0.32)}px;
        width:${m.choiceButtonWidth}px;
        gap:${m.choiceSpacing}px;
      ">
        ${choices.map((text) => `
          <div class="ve-gui-choice-item" style="
            ${btnBgCss}
            padding:${Math.max(8, bt)}px ${Math.max(18, Math.min(80, br))}px ${Math.max(8, bb)}px ${Math.max(18, Math.min(80, bl))}px;
            font-family:${uiFont};
            font-size:${m.textSize}px;
            color:${esc(choiceColor)};
            opacity:${widgetState === "insensitive" ? 0.5 : 1};
          ">${text}</div>
        `).join("")}
      </div>
    `;
  }

  if (screenId === "save") {
    const slots = m.fileSlotCols * m.fileSlotRows;
    const slotBg = widgetState === "hover" && m.slotHoverBgUrl ? m.slotHoverBgUrl : m.slotIdleBgUrl;
    const slotStyle = slotBg
      ? `background-image:url("${slotBg}");background-size:100% 100%;border:none;`
      : `background:rgba(15, 20, 30, 0.8);border:1px solid ${widgetState === "hover" ? m.hoverColor : "rgba(255,255,255,0.14)"};`;

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "linear-gradient(145deg, #161d2b 0%, #0e121a 100%)")}"></div>
      <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.22)}px;"></div>
      <div class="ve-gui-menu-heading" style="left:${Math.round(32 * m.sx)}px;top:${Math.round(36 * m.sy)}px;font-family:${uiFont};font-size:${Math.round(m.interfaceTextSize * 1.4)}px;color:${esc(m.accentColor)};">Save</div>
      <div class="ve-gui-el ve-gui-save-grid" data-gui-el="save_grid" style="
        left:${Math.round(m.W * 0.25)}px;
        top:${Math.round(m.H * 0.16)}px;
        grid-template-columns:repeat(${m.fileSlotCols}, ${Math.round(m.slotButtonWidth * 0.9)}px);
        gap:${Math.round(14 * m.sx)}px;
        font-family:${uiFont};
      ">
        ${Array.from({ length: slots }, (_, idx) => `
          <div class="ve-gui-save-slot" style="${slotStyle}height:${Math.round(m.slotButtonHeight * 0.88)}px;">
            <div class="ve-gui-slot-thumb"></div>
            <div class="ve-gui-slot-meta" style="color:${esc(btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.65)}px;">
              ${idx === 0 ? "Dec 04, 01:20 · Chapter 1" : `Empty Slot ${idx + 1}`}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // preferences
  return `
    <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "linear-gradient(145deg, #161d2b 0%, #0e121a 100%)")}"></div>
    <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.22)}px;"></div>
    <div class="ve-gui-menu-heading" style="left:${Math.round(32 * m.sx)}px;top:${Math.round(36 * m.sy)}px;font-family:${uiFont};font-size:${Math.round(m.interfaceTextSize * 1.4)}px;color:${esc(m.accentColor)};">Preferences</div>
    <div class="ve-gui-el ve-gui-prefs-panel" data-gui-el="prefs_panel" style="
      left:${Math.round(m.W * 0.25)}px;
      top:${Math.round(m.H * 0.14)}px;
      width:${Math.round(m.W * 0.7)}px;
      font-family:${uiFont};
      color:${esc(m.interfaceTextColor)};
    ">
      <div class="ve-gui-prefs-row">
        <div class="ve-gui-prefs-col">
          <div class="ve-gui-prefs-label" style="color:${esc(m.accentColor)};font-size:${m.interfaceTextSize}px;">Display</div>
          <div style="color:${esc(widgetState === "selected" ? m.selectedColor : btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">Window</div>
          <div style="color:${esc(btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">Fullscreen</div>
        </div>
        <div class="ve-gui-prefs-col">
          <div class="ve-gui-prefs-label" style="color:${esc(m.accentColor)};font-size:${m.interfaceTextSize}px;">Skip</div>
          <div style="color:${esc(btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">Unseen Text</div>
          <div style="color:${esc(btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">After Choices</div>
        </div>
      </div>
      <div class="ve-gui-prefs-bars">
        ${["Text Speed", "Auto-Forward Time", "Music Volume", "Sound Volume"].map((lbl, idx) => `
          <div class="ve-gui-prefs-bar-item">
            <span style="font-size:${Math.round(m.interfaceTextSize * 0.85)}px;color:${esc(m.interfaceTextColor)};">${lbl}</span>
            <div class="ve-gui-bar-track">
              <div class="ve-gui-bar-fill" style="width:${[68, 45, 82, 74][idx]}%;background:${esc(widgetState === "hover" ? m.hoverColor : m.accentColor)};"></div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>
  `;
}
