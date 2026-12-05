/* Ren'Py Visual Editor — Shared 16:9 Real-Asset GUI Screen Renderer (All 10 Official Ren'Py Screens) */

import { resolveProjectGuiTheme } from "../stage/gui_theme_resolver.js";
import {
  getConfigVarRaw,
  getGuiStyleProp,
  getGuiVarRaw,
  getNavigationConfig,
  getQuickMenuConfig,
  normalizeHexColor,
  parseBordersExpr,
  parseOutlinesExpr,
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

function getNullableNumGui(state, name) {
  const raw = getGuiVarRaw(state, name);
  if (raw === undefined || raw === "" || raw === "None") return null;
  const n = Number(raw);
  return Number.isFinite(n) ? n : null;
}

function getNumConfig(state, name, fallback) {
  const raw = getConfigVarRaw(state, name);
  if (raw === undefined || raw === "" || raw === "None") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function getBoolGui(state, name, fallback = false) {
  const raw = getGuiVarRaw(state, name);
  if (raw === undefined || raw === "") return fallback;
  return raw.toLowerCase() === "true";
}

function getStyleNum(state, styleName, propKey, fallback) {
  const raw = getGuiStyleProp(state, styleName, propKey);
  if (raw === undefined || raw === "") return fallback;
  const n = Number(raw);
  return Number.isFinite(n) ? n : fallback;
}

function probeAssetUrl(assetLoader, relPath) {
  if (!assetLoader?.hasBridge || !relPath) return "";
  const meta = assetLoader.findImageMeta(relPath);
  if (meta) return assetLoader.buildProjectFileUrl(meta.path);
  return "";
}

function alignToTextAlign(val) {
  if (val >= 0.75) return "right";
  if (val >= 0.25) return "center";
  return "left";
}

function buildTextShadowCss(outlines) {
  if (!outlines?.enabled) return "";
  const w = Math.max(0, Math.round(outlines.width || 0));
  const x = Math.round(outlines.xoff || 0);
  const y = Math.round(outlines.yoff || 0);
  const c = outlines.color || "#000000";
  if (w === 0) {
    return `text-shadow:${x}px ${y}px 0 ${c};`;
  }
  const shadows = [
    `${x - w}px ${y - w}px 0 ${c}`,
    `${x + w}px ${y - w}px 0 ${c}`,
    `${x - w}px ${y + w}px 0 ${c}`,
    `${x + w}px ${y + w}px 0 ${c}`,
    `${x}px ${y - w}px 0 ${c}`,
    `${x}px ${y + w}px 0 ${c}`,
    `${x - w}px ${y}px 0 ${c}`,
    `${x + w}px ${y}px 0 ${c}`,
  ];
  return `text-shadow:${shadows.join(",")};`;
}

/**
 * Resolve complete extended GUI metrics for all 10 official Ren'Py screens.
 */
export function resolveExtendedGuiMetrics(state, assetLoader) {
  const metaSize = state?.gui?.visualMeta?.screenSize;
  const screenSize = (metaSize && Number(metaSize.width) >= 320 && Number(metaSize.height) >= 240)
    ? { width: Number(metaSize.width), height: Number(metaSize.height) }
    : (assetLoader?.screenSize || { width: 1280, height: 720 });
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
  const idleSmallColor = normalizeHexColor(getGuiVarRaw(state, "idle_small_color"), "#9aa3b8");
  const mutedColor = normalizeHexColor(getGuiVarRaw(state, "muted_color"), "#18293b");
  const hoverMutedColor = normalizeHexColor(getGuiVarRaw(state, "hover_muted_color"), "#25405c");
  const interfaceFontFile = stripRenpyQuotes(getGuiVarRaw(state, "interface_text_font")) || base.textFontFile;
  const interfaceFontFamily = assetLoader?.ensureFontLoaded?.(interfaceFontFile) || base.textFontFamily;

  const navConfig = getNavigationConfig(state);
  const quickConfig = getQuickMenuConfig(state);
  const dialogueOutlines = parseOutlinesExpr(getGuiVarRaw(state, "dialogue_text_outlines"));

  const choiceTextSize = getNumGui(state, "choice_button_text_size", base.textSize);
  const choiceTextIdleColor = normalizeHexColor(getGuiVarRaw(state, "choice_button_text_idle_color"), base.textColor);
  const choiceTextHoverColor = normalizeHexColor(getGuiVarRaw(state, "choice_button_text_hover_color"), base.hoverColor);
  const choiceTextInsensitiveColor = normalizeHexColor(getGuiVarRaw(state, "choice_button_text_insensitive_color"), insensitiveColor);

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
    idleSmallColor,
    mutedColor,
    hoverMutedColor,
    interfaceFontFile,
    interfaceFontFamily,
    dialogueOutlines,
    dialogueOutlineCss: buildTextShadowCss(dialogueOutlines),
    nameboxTile: getBoolGui(state, "namebox_tile", false),
    frameTile: getBoolGui(state, "frame_tile", false),

    // Typography sizes
    labelTextSize: getNumGui(state, "label_text_size", Math.round(24 * sy)),
    notifyTextSize: getNumGui(state, "notify_text_size", Math.round(16 * sy)),
    titleTextSize: getNumGui(state, "title_text_size", Math.round(50 * sy)),

    // Main Menu & Navigation
    navConfig,
    navigationXpos: getNumGui(state, "navigation_xpos", Math.round(40 * sx)),
    navigationSpacing: getNumGui(state, "navigation_spacing", Math.round(4 * sy)),
    navigationButtonWidth: getNullableNumGui(state, "navigation_button_width"),
    mainMenuTextXalign: getNumGui(state, "main_menu_text_xalign", 1.0),
    mainTitleXalign: getStyleNum(state, "main_menu_vbox", "xalign", 1.0),
    mainTitleYalign: getStyleNum(state, "main_menu_vbox", "yalign", 1.0),
    mainTitleXoffset: getStyleNum(state, "main_menu_vbox", "xoffset", Math.round(-20 * sx)),
    mainTitleYoffset: getStyleNum(state, "main_menu_vbox", "yoffset", Math.round(-20 * sy)),

    // Choice
    choiceButtonWidth: getNumGui(state, "choice_button_width", Math.round(790 * sx)),
    choiceButtonHeight: getNullableNumGui(state, "choice_button_height"),
    choiceSpacing: getNumGui(state, "choice_spacing", Math.round(22 * sy)),
    choiceButtonTile: getBoolGui(state, "choice_button_tile", false),
    choiceButtonTextXalign: getNumGui(state, "choice_button_text_xalign", 0.5),
    choiceTextSize,
    choiceTextIdleColor,
    choiceTextHoverColor,
    choiceTextInsensitiveColor,
    choiceVboxYpos: getStyleNum(state, "choice_vbox", "ypos", Math.round(H * 0.375)),

    // Quick Menu
    quickConfig,
    quickTextSize: getNumGui(state, "quick_text_size", Math.round(14 * sy)),
    quickButtonTextIdleColor: normalizeHexColor(getGuiVarRaw(state, "quick_button_text_idle_color"), base.idleColor),
    quickButtonTextSelectedColor: normalizeHexColor(getGuiVarRaw(state, "quick_button_text_selected_color"), base.accentColor),
    quickButtonBorders: parseBordersExpr(getGuiVarRaw(state, "quick_button_borders"), [10, 4, 10, 0]),

    // Save / Load
    fileSlotCols: Math.max(1, Math.min(5, Math.round(getNumGui(state, "file_slot_cols", 3)))),
    fileSlotRows: Math.max(1, Math.min(4, Math.round(getNumGui(state, "file_slot_rows", 2)))),
    slotButtonWidth: getNumGui(state, "slot_button_width", Math.round(276 * sx)),
    slotButtonHeight: getNumGui(state, "slot_button_height", Math.round(206 * sy)),
    slotSpacing: getNumGui(state, "slot_spacing", Math.round(10 * sx)),
    pageSpacing: getNumGui(state, "page_spacing", Math.round(0)),
    thumbnailWidth: getNumConfig(state, "thumbnail_width", Math.round(256 * sx)),
    thumbnailHeight: getNumConfig(state, "thumbnail_height", Math.round(144 * sy)),
    slotButtonTextSize: getNumGui(state, "slot_button_text_size", Math.round(14 * sy)),
    slotButtonTextXalign: getNumGui(state, "slot_button_text_xalign", 0.5),
    slotButtonTextIdleColor: normalizeHexColor(getGuiVarRaw(state, "slot_button_text_idle_color"), idleSmallColor),
    slotButtonBorders: parseBordersExpr(getGuiVarRaw(state, "slot_button_borders"), [10, 10, 10, 10]),

    // Preferences
    prefSpacing: getNumGui(state, "pref_spacing", Math.round(10 * sy)),
    prefButtonSpacing: getNumGui(state, "pref_button_spacing", 0),
    sliderSize: getNumGui(state, "slider_size", Math.round(25 * sy)),
    sliderTile: getBoolGui(state, "slider_tile", false),
    sliderBorders: parseBordersExpr(getGuiVarRaw(state, "slider_borders"), [4, 4, 4, 4]),
    scrollbarSize: getNumGui(state, "scrollbar_size", Math.round(12 * sx)),
    scrollbarTile: getBoolGui(state, "scrollbar_tile", false),
    scrollbarBorders: parseBordersExpr(getGuiVarRaw(state, "scrollbar_borders"), [4, 4, 4, 4]),
    barSize: getNumGui(state, "bar_size", Math.round(25 * sy)),
    barTile: getBoolGui(state, "bar_tile", false),
    barBorders: parseBordersExpr(getGuiVarRaw(state, "bar_borders"), [4, 4, 4, 4]),
    radioButtonBorders: parseBordersExpr(getGuiVarRaw(state, "radio_button_borders"), [18, 4, 4, 4]),
    checkButtonBorders: parseBordersExpr(getGuiVarRaw(state, "check_button_borders"), [18, 4, 4, 4]),
    unscrollable: stripRenpyQuotes(getGuiVarRaw(state, "unscrollable") || "insensitive"),

    // History
    historyLength: getNumConfig(state, "history_length", 250),
    historyHeight: getNullableNumGui(state, "history_height") ?? Math.round(140 * sy),
    historySpacing: getNumGui(state, "history_spacing", 0),
    historyNameXpos: getNumGui(state, "history_name_xpos", Math.round(155 * sx)),
    historyNameYpos: getNumGui(state, "history_name_ypos", 0),
    historyNameWidth: getNumGui(state, "history_name_width", Math.round(155 * sx)),
    historyNameXalign: getNumGui(state, "history_name_xalign", 1.0),
    historyTextXpos: getNumGui(state, "history_text_xpos", Math.round(170 * sx)),
    historyTextYpos: getNumGui(state, "history_text_ypos", Math.round(2 * sy)),
    historyTextWidth: getNumGui(state, "history_text_width", Math.round(740 * sx)),
    historyTextXalign: getNumGui(state, "history_text_xalign", 0.0),

    // Confirm
    confirmFrameBorders: parseBordersExpr(getGuiVarRaw(state, "confirm_frame_borders"), [40, 40, 40, 40]),
    confirmButtonTextXalign: getNumGui(state, "confirm_button_text_xalign", 0.5),

    // Skip & Notify
    skipYpos: getNumGui(state, "skip_ypos", Math.round(10 * sy)),
    notifyYpos: getNumGui(state, "notify_ypos", Math.round(45 * sy)),
    skipFrameBorders: parseBordersExpr(getGuiVarRaw(state, "skip_frame_borders"), [16, 5, 50, 5]),
    notifyFrameBorders: parseBordersExpr(getGuiVarRaw(state, "notify_frame_borders"), [16, 5, 40, 5]),

    // NVL
    nvlBorders: parseBordersExpr(getGuiVarRaw(state, "nvl_borders"), [0, 10, 0, 20]),
    nvlListLength: getNumGui(state, "nvl_list_length", 6),
    nvlHeight: getNullableNumGui(state, "nvl_height") ?? Math.round(115 * sy),
    nvlSpacing: getNumGui(state, "nvl_spacing", Math.round(10 * sy)),
    nvlNameXpos: getNumGui(state, "nvl_name_xpos", Math.round(430 * sx)),
    nvlNameYpos: getNumGui(state, "nvl_name_ypos", 0),
    nvlNameWidth: getNumGui(state, "nvl_name_width", Math.round(150 * sx)),
    nvlNameXalign: getNumGui(state, "nvl_name_xalign", 1.0),
    nvlTextXpos: getNumGui(state, "nvl_text_xpos", Math.round(450 * sx)),
    nvlTextYpos: getNumGui(state, "nvl_text_ypos", Math.round(8 * sy)),
    nvlTextWidth: getNumGui(state, "nvl_text_width", Math.round(590 * sx)),
    nvlTextXalign: getNumGui(state, "nvl_text_xalign", 0.0),
    nvlThoughtXpos: getNumGui(state, "nvl_thought_xpos", Math.round(240 * sx)),
    nvlThoughtYpos: getNumGui(state, "nvl_thought_ypos", 0),
    nvlThoughtWidth: getNumGui(state, "nvl_thought_width", Math.round(780 * sx)),
    nvlThoughtXalign: getNumGui(state, "nvl_thought_xalign", 0.0),
    nvlButtonXpos: getNumGui(state, "nvl_button_xpos", Math.round(450 * sx)),
    nvlButtonXalign: getNumGui(state, "nvl_button_xalign", 0.0),

    // Shared borders & assets
    frameBorders: parseBordersExpr(getGuiVarRaw(state, "frame_borders"), [4, 4, 4, 4]),
    buttonBorders: parseBordersExpr(getGuiVarRaw(state, "button_borders"), [4, 4, 4, 4]),
    mainMenuBgUrl: probeAssetUrl(assetLoader, "gui/main_menu.png"),
    gameMenuBgUrl: probeAssetUrl(assetLoader, "gui/game_menu.png"),
    mainMenuOverlayUrl: probeAssetUrl(assetLoader, "gui/overlay/main_menu.png"),
    gameMenuOverlayUrl: probeAssetUrl(assetLoader, "gui/overlay/game_menu.png"),
    confirmOverlayUrl: probeAssetUrl(assetLoader, "gui/overlay/confirm.png"),
    frameBgUrl: probeAssetUrl(assetLoader, "gui/frame.png"),
    slotIdleBgUrl: probeAssetUrl(assetLoader, "gui/button/slot_idle_background.png"),
    slotHoverBgUrl: probeAssetUrl(assetLoader, "gui/button/slot_hover_background.png"),
    skipBgUrl: probeAssetUrl(assetLoader, "gui/skip.png"),
    notifyBgUrl: probeAssetUrl(assetLoader, "gui/notify.png"),
    nvlBgUrl: probeAssetUrl(assetLoader, "gui/nvl.png"),
    sliderIdleBarUrl: probeAssetUrl(assetLoader, "gui/slider/horizontal_idle_bar.png"),
    sliderHoverBarUrl: probeAssetUrl(assetLoader, "gui/slider/horizontal_hover_bar.png"),
    sliderIdleThumbUrl: probeAssetUrl(assetLoader, "gui/slider/horizontal_idle_thumb.png"),
    sliderHoverThumbUrl: probeAssetUrl(assetLoader, "gui/slider/horizontal_hover_thumb.png"),
    checkFgUrl: probeAssetUrl(assetLoader, "gui/button/check_foreground.png"),
    checkSelUrl: probeAssetUrl(assetLoader, "gui/button/check_selected_foreground.png"),
    radioFgUrl: probeAssetUrl(assetLoader, "gui/button/radio_foreground.png"),
    radioSelUrl: probeAssetUrl(assetLoader, "gui/button/radio_selected_foreground.png"),
  };
}

function getStateColor(m, widgetState, role = "button") {
  if (widgetState === "hover") {
    return role === "choice" ? m.choiceTextHoverColor : (m.hoverColor || "#66c1e0");
  }
  if (widgetState === "selected") {
    return role === "quick" ? m.quickButtonTextSelectedColor : (m.selectedColor || "#ffffff");
  }
  if (widgetState === "insensitive") {
    return role === "choice" ? m.choiceTextInsensitiveColor : (m.insensitiveColor || "#6b7280");
  }
  if (role === "choice") return m.choiceTextIdleColor || m.textColor || "#cccccc";
  if (role === "quick") return m.quickButtonTextIdleColor || m.idleColor || "#94a3b8";
  return m.idleColor || "#94a3b8";
}

function resolveQuickMenuRect(m) {
  const { W, H, sy } = m;
  const qH = Math.round(30 * sy);
  const qW = Math.round(W * 0.52);
  const pos = m.quickConfig?.position || "bottom_center";
  const posMap = {
    bottom_center: { xa: 0.5, ya: 1.0 },
    bottom_right: { xa: 0.98, ya: 1.0 },
    top_center: { xa: 0.5, ya: 0.02 },
    top_right: { xa: 0.98, ya: 0.02 },
  };
  const { xa, ya } = posMap[pos] || posMap.bottom_center;
  return {
    x: Math.round((W - qW) * xa),
    y: Math.round((H - qH) * ya),
    w: qW,
    h: qH,
  };
}

function resolveMainTitleRect(m) {
  const { W, H, sx, sy } = m;
  const w = Math.round(420 * sx);
  const h = Math.round(92 * sy);
  const x = Math.round((W - w) * m.mainTitleXalign + m.mainTitleXoffset);
  const y = Math.round((H - h) * m.mainTitleYalign + m.mainTitleYoffset);
  return { x, y, w, h };
}

/**
 * Compute interactive element definitions & logical bounding rects for all 10 screens.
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
        labelJa: "ダイアログ枠 (textbox)",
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
        labelJa: "話者名枠 (namebox)",
        rect: {
          x: Math.round(m.nameXpos - (m.nameboxWidth || Math.round(220 * sx)) * (m.nameXalign || 0)),
          y: tbTop + m.nameYpos,
          w: m.nameboxWidth || Math.round(220 * sx),
          h: m.nameboxHeight || Math.round(44 * sy),
        },
        padding: m.nameboxBorders,
        margin: [0, 0, 0, 0],
        moveVars: {
          xVar: "name_xpos",
          yVar: "name_ypos",
          baseLeft: -Math.round((m.nameboxWidth || Math.round(220 * sx)) * (m.nameXalign || 0)),
          baseTop: tbTop,
        },
        resizeVars: { wVar: "namebox_width", hVar: "namebox_height" },
        bordersVar: "namebox_borders",
        tileVar: "namebox_tile",
        imageSlot: "gui/namebox.png",
      },
      {
        id: "dialogue_text",
        label: "Dialogue Text",
        labelZh: "台词文本区域",
        labelJa: "セリフ本文エリア",
        rect: {
          x: Math.round(m.dialogueXpos - m.dialogueWidth * (m.dialogueTextXalign || 0)),
          y: tbTop + m.dialogueYpos,
          w: m.dialogueWidth,
          h: Math.max(48, m.textboxHeight - m.dialogueYpos - Math.round(16 * sy)),
        },
        padding: [8, 4, 8, 4],
        margin: [0, 0, 0, 0],
        moveVars: {
          xVar: "dialogue_xpos",
          yVar: "dialogue_ypos",
          baseLeft: -Math.round(m.dialogueWidth * (m.dialogueTextXalign || 0)),
          baseTop: tbTop,
        },
        resizeVars: { wVar: "dialogue_width" },
        bordersVar: "",
      },
    ];
  }

  if (screenId === "main_menu") {
    const visibleItems = (m.navConfig?.items || []).filter((i) => i.visibility !== "in_game");
    const isHbox = m.navConfig?.layout === "hbox";
    const navW = isHbox
      ? Math.min(Math.round(W * 0.88), Math.max(300, visibleItems.length * Math.round(115 * sx)))
      : (m.navigationButtonWidth || Math.round(240 * sx));
    const navH = isHbox
      ? Math.round(54 * sy)
      : Math.max(120, visibleItems.length * Math.round((m.interfaceTextSize + 14 + m.navigationSpacing)));
    const navY = Math.round((H - navH) * (m.navConfig?.yalign ?? 0.5));
    const titleRect = resolveMainTitleRect(m);

    return [
      {
        id: "main_nav",
        label: "Navigation Menu",
        labelZh: "主菜单导航栏 (screen navigation)",
        labelJa: "ナビゲーションメニュー (screen navigation)",
        rect: { x: m.navigationXpos, y: navY, w: navW, h: navH },
        padding: m.buttonBorders,
        margin: [0, m.navigationSpacing, 0, m.navigationSpacing],
        moveVars: { xVar: "navigation_xpos", navYalign: true },
        resizeVars: isHbox ? {} : { wVar: "navigation_button_width" },
        bordersVar: "button_borders",
        tileVar: "button_tile",
        imageSlot: "gui/button/idle_background.png",
      },
      {
        id: "main_title",
        label: "Title & Version",
        labelZh: "游戏标题与版本",
        labelJa: "ゲームタイトルとバージョン",
        rect: titleRect,
        padding: [12, 8, 12, 8],
        margin: [0, 0, 0, 0],
        moveVars: { styleMove: { styleName: "main_menu_vbox", xKey: "xoffset", yKey: "yoffset" } },
        resizeVars: {},
        bordersVar: "",
      },
    ];
  }

  if (screenId === "choice") {
    const choiceH = m.choiceButtonHeight || Math.round(54 * sy);
    const totalH = choiceH * 3 + m.choiceSpacing * 2;
    const x = Math.round((W - m.choiceButtonWidth) / 2);
    const y = Math.max(20, Math.min(H - totalH - 20, Math.round(m.choiceVboxYpos - totalH / 2)));
    return [
      {
        id: "choice_stack",
        label: "Choice Buttons",
        labelZh: "分支选项组 (choice_vbox)",
        labelJa: "選択肢ボタングループ (choice_vbox)",
        rect: { x, y, w: m.choiceButtonWidth, h: totalH },
        padding: m.choiceButtonBorders,
        margin: [0, Math.round(m.choiceSpacing / 2), 0, Math.round(m.choiceSpacing / 2)],
        moveVars: { styleYpos: { styleName: "choice_vbox", key: "ypos", halfH: Math.round(totalH / 2) } },
        resizeVars: { wVar: "choice_button_width" },
        bordersVar: "choice_button_borders",
        tileVar: "choice_button_tile",
        imageSlot: "gui/button/choice_idle_background.png",
      },
    ];
  }

  if (screenId === "quick_menu") {
    return [
      {
        id: "quick_menu_bar",
        label: "Quick Menu Bar",
        labelZh: "快捷菜单栏 (screen quick_menu)",
        labelJa: "クイックメニューバー (screen quick_menu)",
        rect: resolveQuickMenuRect(m),
        padding: m.quickButtonBorders,
        margin: [0, 0, 0, 0],
        moveVars: {},
        resizeVars: {},
        bordersVar: "quick_button_borders",
      },
    ];
  }

  if (screenId === "save") {
    const slotW = Math.round(m.slotButtonWidth * 0.9);
    const slotH = Math.round(m.slotButtonHeight * 0.88);
    const gridW = Math.min(Math.round(W * 0.72), m.fileSlotCols * slotW + (m.fileSlotCols - 1) * m.slotSpacing);
    const gridH = Math.min(Math.round(H * 0.72), m.fileSlotRows * slotH + (m.fileSlotRows - 1) * m.slotSpacing);
    return [
      {
        id: "save_grid",
        label: "Save Slots Grid",
        labelZh: "存档槽网格 (file_slots)",
        labelJa: "セーブスロット格子 (file_slots)",
        rect: { x: Math.round(W * 0.25), y: Math.round(H * 0.16), w: gridW, h: gridH },
        padding: m.slotButtonBorders,
        margin: [m.slotSpacing, m.slotSpacing, m.slotSpacing, m.slotSpacing],
        moveVars: {},
        resizeVars: {},
        bordersVar: "slot_button_borders",
        imageSlot: "gui/button/slot_idle_background.png",
      },
    ];
  }

  if (screenId === "preferences") {
    return [
      {
        id: "prefs_panel",
        label: "Preferences & Sliders",
        labelZh: "系统设置与滑块面板",
        labelJa: "環境設定・スライダーパネル",
        rect: { x: Math.round(W * 0.24), y: Math.round(H * 0.13), w: Math.round(W * 0.72), h: Math.round(H * 0.76) },
        padding: m.frameBorders,
        margin: [m.prefSpacing, m.prefSpacing, m.prefSpacing, m.prefSpacing],
        moveVars: {},
        resizeVars: {},
        bordersVar: "slider_borders",
        tileVar: "slider_tile",
        imageSlot: "gui/slider/horizontal_idle_bar.png",
      },
    ];
  }

  if (screenId === "history") {
    const baseLeft = Math.round(320 * sx);
    const baseTop = Math.round(130 * sy);
    const rowH = Math.max(64, m.historyHeight || Math.round(120 * sy));
    const histTextLeft = Math.round(baseLeft + m.historyTextXpos - m.historyTextWidth * (m.historyTextXalign || 0));
    return [
      {
        id: "history_name",
        label: "History Speaker Column",
        labelZh: "历史角色名列",
        labelJa: "履歴・話者名列",
        rect: {
          x: Math.round(baseLeft + m.historyNameXpos - m.historyNameWidth * m.historyNameXalign),
          y: baseTop + m.historyNameYpos,
          w: m.historyNameWidth,
          h: rowH,
        },
        padding: [6, 4, 6, 4],
        margin: [0, 0, 0, m.historySpacing],
        moveVars: { xVar: "history_name_xpos", yVar: "history_name_ypos", baseLeft: Math.round(baseLeft - m.historyNameWidth * m.historyNameXalign), baseTop },
        resizeVars: { wVar: "history_name_width" },
        bordersVar: "",
      },
      {
        id: "history_text",
        label: "History Text Column",
        labelZh: "历史台词列",
        labelJa: "履歴・本文列",
        rect: {
          x: histTextLeft,
          y: baseTop + m.historyTextYpos,
          w: Math.min(W - baseLeft - 20, m.historyTextWidth),
          h: rowH,
        },
        padding: [6, 4, 6, 4],
        margin: [0, 0, 0, m.historySpacing],
        moveVars: { xVar: "history_text_xpos", yVar: "history_text_ypos", baseLeft: Math.round(baseLeft - m.historyTextWidth * (m.historyTextXalign || 0)), baseTop },
        resizeVars: { wVar: "history_text_width" },
        bordersVar: "",
      },
    ];
  }

  if (screenId === "confirm") {
    const boxW = Math.round(520 * sx);
    const boxH = Math.round(230 * sy);
    return [
      {
        id: "confirm_box",
        label: "Confirm Dialog Frame",
        labelZh: "确认弹窗框 (confirm)",
        labelJa: "確認ダイアログ枠 (confirm)",
        rect: { x: Math.round((W - boxW) / 2), y: Math.round((H - boxH) / 2), w: boxW, h: boxH },
        padding: m.confirmFrameBorders,
        margin: [0, 0, 0, 0],
        moveVars: {},
        resizeVars: {},
        bordersVar: "confirm_frame_borders",
        tileVar: "frame_tile",
        imageSlot: "gui/frame.png",
      },
    ];
  }

  if (screenId === "skip_notify") {
    return [
      {
        id: "skip_indicator",
        label: "Skip Indicator",
        labelZh: "快进提示条 (skip)",
        labelJa: "スキップ表示 (skip)",
        rect: { x: 0, y: m.skipYpos, w: Math.round(240 * sx), h: Math.round(44 * sy) },
        padding: m.skipFrameBorders,
        margin: [0, 0, 0, 0],
        moveVars: { yVar: "skip_ypos", baseTop: 0 },
        resizeVars: {},
        bordersVar: "skip_frame_borders",
        imageSlot: "gui/skip.png",
      },
      {
        id: "notify_banner",
        label: "Notify Toast",
        labelZh: "系统通知条 (notify)",
        labelJa: "システム通知バー (notify)",
        rect: { x: 0, y: m.notifyYpos, w: Math.round(320 * sx), h: Math.round(42 * sy) },
        padding: m.notifyFrameBorders,
        margin: [0, 0, 0, 0],
        moveVars: { yVar: "notify_ypos", baseTop: 0 },
        resizeVars: {},
        bordersVar: "notify_frame_borders",
        imageSlot: "gui/notify.png",
      },
    ];
  }

  // nvl (matches screens.rpy: nvl_window padding = gui.nvl_borders.padding -> top = nvlBorders[1])
  const nvlTop = Math.max(0, m.nvlBorders?.[1] ?? 10);
  const rowH = Math.max(60, m.nvlHeight || Math.round(115 * sy));
  const nvlTextAnchorOff = Math.round(m.nvlTextWidth * (m.nvlTextXalign || 0));
  const nvlThoughtAnchorOff = Math.round(m.nvlThoughtWidth * (m.nvlThoughtXalign || 0));
  return [
    {
      id: "nvl_name",
      label: "NVL Speaker Column",
      labelZh: "NVL 角色名列",
      labelJa: "NVL 話者名列",
      rect: {
        x: Math.round(m.nvlNameXpos - m.nvlNameWidth * m.nvlNameXalign),
        y: nvlTop + m.nvlNameYpos,
        w: m.nvlNameWidth,
        h: rowH,
      },
      padding: [6, 4, 6, 4],
      margin: [0, 0, 0, m.nvlSpacing],
      moveVars: { xVar: "nvl_name_xpos", yVar: "nvl_name_ypos", baseLeft: Math.round(-m.nvlNameWidth * m.nvlNameXalign), baseTop: nvlTop },
      resizeVars: { wVar: "nvl_name_width" },
      bordersVar: "nvl_borders",
      imageSlot: "gui/nvl.png",
    },
    {
      id: "nvl_text",
      label: "NVL Dialogue Column",
      labelZh: "NVL 台词列",
      labelJa: "NVL セリフ列",
      rect: {
        x: m.nvlTextXpos - nvlTextAnchorOff,
        y: nvlTop + m.nvlTextYpos,
        w: m.nvlTextWidth,
        h: rowH,
      },
      padding: [6, 4, 6, 4],
      margin: [0, 0, 0, m.nvlSpacing],
      moveVars: { xVar: "nvl_text_xpos", yVar: "nvl_text_ypos", baseLeft: -nvlTextAnchorOff, baseTop: nvlTop },
      resizeVars: { wVar: "nvl_text_width" },
      bordersVar: "",
    },
    {
      id: "nvl_thought",
      label: "NVL Narration / Thought",
      labelZh: "NVL 旁白列",
      labelJa: "NVL 地の文列",
      rect: {
        x: m.nvlThoughtXpos - nvlThoughtAnchorOff,
        y: nvlTop + rowH + m.nvlSpacing + m.nvlThoughtYpos,
        w: m.nvlThoughtWidth,
        h: Math.round(rowH * 0.78),
      },
      padding: [6, 4, 6, 4],
      margin: [0, 0, 0, m.nvlSpacing],
      moveVars: { xVar: "nvl_thought_xpos", yVar: "nvl_thought_ypos", baseLeft: -nvlThoughtAnchorOff, baseTop: nvlTop + rowH + m.nvlSpacing },
      resizeVars: { wVar: "nvl_thought_width" },
      bordersVar: "",
    },
  ];
}

/**
 * Render any of the 10 official Ren'Py screens inside a logical W×H stage container.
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

  // 1 & 4: Say + Quick Menu
  if (screenId === "say" || screenId === "quick_menu") {
    const tbBgStyle = m.textboxBgUrl
      ? `background-image:url("${m.textboxBgUrl}");background-position:center bottom;background-repeat:no-repeat;background-size:auto 100%;background-color:transparent;`
      : `background:linear-gradient(180deg, rgba(10,12,18,0.22) 0%, rgba(10,12,18,0.84) 18%, rgba(10,12,18,0.92) 100%);`;
    const [nbl, nbt, nbr, nbb] = m.nameboxBorders || [5, 5, 5, 5];
    const nbBgStyle = m.nameboxBgUrl
      ? `background-image:url("${m.nameboxBgUrl}");background-size:${m.nameboxTile ? "auto" : "100% 100%"};background-repeat:${m.nameboxTile ? "repeat" : "no-repeat"};padding:${nbt}px ${nbr}px ${nbb}px ${nbl}px;`
      : `background:rgba(15, 19, 28, 0.78);border-radius:4px;padding:${nbt}px ${nbr}px ${nbb}px ${nbl}px;`;

    const quickItems = (m.quickConfig?.items || []).filter((i) => i.enabled !== false);
    const qColor = getStateColor(m, widgetState, "quick");
    const qRect = resolveQuickMenuRect(m);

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
          ${m.dialogueTextXalign ? `transform:translateX(-${m.dialogueTextXalign * 100}%);` : ""}
          font-family:${textFont};
          font-size:${m.textSize}px;
          color:${esc(m.textColor)};
          text-align:${alignToTextAlign(m.dialogueTextXalign)};
          ${m.dialogueOutlineCss}
        ">This is a live 16:9 preview of your Ren'Py dialogue box, font, outlines, colors, and safe zone.</div>
      </div>
      ${m.quickConfig?.enabledByDefault !== false ? `
        <div class="ve-gui-el ve-gui-quick-bar" data-gui-el="quick_menu_bar" style="
          left:${qRect.x}px;
          top:${qRect.y}px;
          width:${qRect.w}px;
          height:${qRect.h}px;
          font-family:${uiFont};
          font-size:${m.quickTextSize}px;
          gap:${Math.round(14 * m.sx)}px;
          justify-content:${m.quickConfig?.position?.includes("right") ? "flex-end" : "center"};
        ">
          ${quickItems.map((item, idx) => `<span class="ve-gui-quick-item" style="color:${esc(idx === 2 && widgetState === "selected" ? m.quickButtonTextSelectedColor : qColor)};opacity:${widgetState === "insensitive" ? 0.5 : 1};">${esc(item.label)}</span>`).join("")}
        </div>
      ` : ""}
    `;
  }

  // 2: Main Menu
  if (screenId === "main_menu") {
    const navItems = (m.navConfig?.items || []).filter((i) => i.visibility !== "in_game");
    const isHbox = m.navConfig?.layout === "hbox";
    const els = getScreenElements("main_menu", m);
    const navRect = els[0].rect;
    const titleRect = els[1].rect;
    const overlayStyle = m.mainMenuOverlayUrl
      ? `background-image:url("${m.mainMenuOverlayUrl}");background-size:100% 100%;`
      : "";

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.mainMenuBgUrl, "linear-gradient(135deg, #1b2436 0%, #121722 55%, #0c0f16 100%)")}"></div>
      <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.28)}px;${overlayStyle}"></div>
      <div class="ve-gui-el ve-gui-main-nav" data-gui-el="main_nav" style="
        left:${navRect.x}px;
        top:${navRect.y}px;
        ${isHbox ? "flex-direction:row;align-items:center;" : "flex-direction:column;"}
        gap:${Math.max(4, m.navigationSpacing + (isHbox ? 14 : 4))}px;
        font-family:${uiFont};
        font-size:${m.interfaceTextSize}px;
      ">
        ${navItems.map((item, idx) => {
          const isHighlight = idx === 0 && widgetState === "hover";
          const isSel = idx === 0 && widgetState === "selected";
          const color = isHighlight ? m.hoverColor : (isSel ? m.selectedColor : btnColor);
          return `<div class="ve-gui-nav-item" style="color:${esc(color)};opacity:${widgetState === "insensitive" ? 0.5 : 1};">${esc(item.label)}</div>`;
        }).join("")}
      </div>
      ${m.showName ? `
        <div class="ve-gui-el ve-gui-main-title" data-gui-el="main_title" style="
          left:${titleRect.x}px;
          top:${titleRect.y}px;
          width:${titleRect.w}px;
          text-align:${alignToTextAlign(m.mainMenuTextXalign)};
          font-family:${uiFont};
        ">
          <div style="font-size:${m.titleTextSize}px;color:${esc(m.accentColor)};font-weight:700;line-height:1.15;">${esc(m.gameName)}</div>
          <div style="font-size:${Math.round(m.interfaceTextSize * 0.85)}px;color:${esc(m.interfaceTextColor)};margin-top:6px;">v${esc(m.gameVersion)}</div>
        </div>
      ` : ""}
    `;
  }

  // 3: Choice Menu
  if (screenId === "choice") {
    const choiceBg = widgetState === "hover" && m.choiceHoverBgUrl ? m.choiceHoverBgUrl : m.choiceIdleBgUrl;
    const [bl, bt, br, bb] = m.choiceButtonBorders || [100, 5, 100, 5];
    const btnBgCss = choiceBg
      ? `background-image:url("${choiceBg}");background-size:${m.choiceButtonTile ? "auto" : "100% 100%"};background-repeat:${m.choiceButtonTile ? "repeat" : "no-repeat"};background-color:transparent;border:none;`
      : `background:${widgetState === "hover" ? "rgba(242,109,91,0.22)" : "rgba(18,22,32,0.88)"};border:1px solid ${widgetState === "hover" ? m.hoverColor : "rgba(255,255,255,0.18)"};`;
    const choices = ["Explore the courtyard", "Head to the library", "Stay and listen closely"];
    const stackRect = getScreenElements("choice", m)[0].rect;

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "radial-gradient(circle at 50% 35%, #232c40 0%, #10141d 100%)")}"></div>
      <div class="ve-gui-el ve-gui-choice-stack" data-gui-el="choice_stack" style="
        left:${stackRect.x}px;
        top:${stackRect.y}px;
        width:${m.choiceButtonWidth}px;
        gap:${m.choiceSpacing}px;
      ">
        ${choices.map((text) => `
          <div class="ve-gui-choice-item" style="
            ${btnBgCss}
            ${m.choiceButtonHeight ? `min-height:${m.choiceButtonHeight}px;display:flex;align-items:center;justify-content:${m.choiceButtonTextXalign === 0 ? "flex-start" : (m.choiceButtonTextXalign === 1 ? "flex-end" : "center")};` : ""}
            padding:${Math.max(8, bt)}px ${Math.max(18, Math.min(80, br))}px ${Math.max(8, bb)}px ${Math.max(18, Math.min(80, bl))}px;
            font-family:${uiFont};
            font-size:${m.choiceTextSize}px;
            color:${esc(choiceColor)};
            text-align:${alignToTextAlign(m.choiceButtonTextXalign)};
            opacity:${widgetState === "insensitive" ? 0.5 : 1};
          ">${text}</div>
        `).join("")}
      </div>
    `;
  }

  // 5: Save / Load
  if (screenId === "save") {
    const slots = m.fileSlotCols * m.fileSlotRows;
    const slotBg = widgetState === "hover" && m.slotHoverBgUrl ? m.slotHoverBgUrl : m.slotIdleBgUrl;
    const slotStyle = slotBg
      ? `background-image:url("${slotBg}");background-size:100% 100%;border:none;`
      : `background:rgba(15, 20, 30, 0.82);border:1px solid ${widgetState === "hover" ? m.hoverColor : "rgba(255,255,255,0.14)"};`;
    const slotW = Math.round(m.slotButtonWidth * 0.9);
    const slotH = Math.round(m.slotButtonHeight * 0.88);
    const thumbRatio = Math.max(0.25, Math.min(0.85, m.thumbnailHeight / Math.max(1, m.thumbnailWidth)));

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "linear-gradient(145deg, #161d2b 0%, #0e121a 100%)")}"></div>
      <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.22)}px;"></div>
      <div class="ve-gui-menu-heading" style="left:${Math.round(32 * m.sx)}px;top:${Math.round(36 * m.sy)}px;font-family:${uiFont};font-size:${Math.round(m.labelTextSize * 1.35)}px;color:${esc(m.accentColor)};">Save</div>
      <div class="ve-gui-el ve-gui-save-grid" data-gui-el="save_grid" style="
        left:${Math.round(m.W * 0.25)}px;
        top:${Math.round(m.H * 0.16)}px;
        grid-template-columns:repeat(${m.fileSlotCols}, ${slotW}px);
        gap:${m.slotSpacing}px;
        font-family:${uiFont};
      ">
        ${Array.from({ length: slots }, (_, idx) => `
          <div class="ve-gui-save-slot" style="${slotStyle}height:${slotH}px;">
            <div class="ve-gui-slot-thumb" style="aspect-ratio:1/${thumbRatio.toFixed(2)};"></div>
            <div class="ve-gui-slot-meta" style="color:${esc(widgetState === "idle" ? m.slotButtonTextIdleColor : btnColor)};font-size:${m.slotButtonTextSize}px;text-align:${alignToTextAlign(m.slotButtonTextXalign)};">
              ${idx === 0 ? "Dec 04, 01:20 · Chapter 1" : `Empty Slot ${idx + 1}`}
            </div>
          </div>
        `).join("")}
      </div>
    `;
  }

  // 6: Preferences
  if (screenId === "preferences") {
    const barBg = widgetState === "hover" ? m.hoverMutedColor : m.mutedColor;
    const barFill = widgetState === "hover" ? m.hoverColor : m.accentColor;
    const radioOn = m.radioSelUrl ? `<img src="${m.radioSelUrl}" style="width:18px;height:18px;" />` : `<span style="color:${esc(m.accentColor)};">●</span>`;
    const radioOff = m.radioFgUrl ? `<img src="${m.radioFgUrl}" style="width:18px;height:18px;" />` : `<span>○</span>`;
    const checkOn = m.checkSelUrl ? `<img src="${m.checkSelUrl}" style="width:18px;height:18px;" />` : `<span style="color:${esc(m.accentColor)};">☑</span>`;
    const checkOff = m.checkFgUrl ? `<img src="${m.checkFgUrl}" style="width:18px;height:18px;" />` : `<span>☐</span>`;

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "linear-gradient(145deg, #161d2b 0%, #0e121a 100%)")}"></div>
      <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.22)}px;"></div>
      <div class="ve-gui-menu-heading" style="left:${Math.round(32 * m.sx)}px;top:${Math.round(36 * m.sy)}px;font-family:${uiFont};font-size:${Math.round(m.labelTextSize * 1.35)}px;color:${esc(m.accentColor)};">Preferences</div>
      <div class="ve-gui-el ve-gui-prefs-panel" data-gui-el="prefs_panel" style="
        left:${Math.round(m.W * 0.24)}px;
        top:${Math.round(m.H * 0.13)}px;
        width:${Math.round(m.W * 0.72)}px;
        gap:${Math.max(8, m.prefSpacing + 8)}px;
        font-family:${uiFont};
        color:${esc(m.interfaceTextColor)};
      ">
        <div class="ve-gui-prefs-row" style="gap:${Math.max(24, m.prefSpacing * 3)}px;">
          <div class="ve-gui-prefs-col" style="gap:${Math.max(4, m.prefButtonSpacing + 4)}px;">
            <div class="ve-gui-prefs-label" style="color:${esc(m.accentColor)};font-size:${m.labelTextSize}px;">Display</div>
            <div class="ve-gui-pref-opt" style="color:${esc(m.selectedColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">${radioOn} Window</div>
            <div class="ve-gui-pref-opt" style="color:${esc(btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">${radioOff} Fullscreen</div>
          </div>
          <div class="ve-gui-prefs-col" style="gap:${Math.max(4, m.prefButtonSpacing + 4)}px;">
            <div class="ve-gui-prefs-label" style="color:${esc(m.accentColor)};font-size:${m.labelTextSize}px;">Skip</div>
            <div class="ve-gui-pref-opt" style="color:${esc(m.selectedColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">${checkOn} Unseen Text</div>
            <div class="ve-gui-pref-opt" style="color:${esc(btnColor)};font-size:${Math.round(m.interfaceTextSize * 0.9)}px;">${checkOff} After Choices</div>
          </div>
        </div>
        <div class="ve-gui-prefs-bars" style="gap:${Math.max(12, m.prefSpacing + 8)}px;">
          ${["Text Speed", "Auto-Forward Time", "Music Volume", "Sound Volume"].map((lbl, idx) => `
            <div class="ve-gui-prefs-bar-item">
              <span style="font-size:${Math.round(m.interfaceTextSize * 0.85)}px;color:${esc(m.interfaceTextColor)};">${lbl}</span>
              <div class="ve-gui-bar-track" style="height:${Math.max(8, Math.round(m.sliderSize * 0.55))}px;background:${esc(barBg)};">
                <div class="ve-gui-bar-fill" style="width:${[68, 45, 82, 74][idx]}%;background:${esc(barFill)};"></div>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    `;
  }

  // 7: History
  if (screenId === "history") {
    const baseLeft = Math.round(320 * m.sx);
    const baseTop = Math.round(130 * m.sy);
    const rowH = Math.max(64, m.historyHeight || Math.round(120 * m.sy));
    const histTextLeft = Math.round(baseLeft + m.historyTextXpos - m.historyTextWidth * (m.historyTextXalign || 0));
    const entries = [
      { who: "Eileen", what: "Good morning! Did you notice how the dialogue history columns stay aligned?" },
      { who: "Narrator", what: "Sunlight filters through the classroom windows as the morning bell echoes." },
      { who: "Eileen", what: "Drag either column directly on the canvas to adjust history_name_xpos and history_text_width." },
    ];
    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "linear-gradient(145deg, #161d2b 0%, #0e121a 100%)")}"></div>
      <div class="ve-gui-main-overlay" style="width:${Math.round(m.W * 0.22)}px;"></div>
      <div class="ve-gui-menu-heading" style="left:${Math.round(32 * m.sx)}px;top:${Math.round(36 * m.sy)}px;font-family:${uiFont};font-size:${Math.round(m.labelTextSize * 1.35)}px;color:${esc(m.accentColor)};">History</div>
      ${entries.map((entry, idx) => {
        const y = baseTop + idx * (rowH + m.historySpacing);
        const nameLeft = Math.round(baseLeft + m.historyNameXpos - m.historyNameWidth * m.historyNameXalign);
        return `
          <div class="ve-gui-el" style="position:absolute;left:${nameLeft}px;top:${y + m.historyNameYpos}px;width:${m.historyNameWidth}px;font-family:${nameFont};font-size:${Math.round(m.textSize * 1.05)}px;color:${esc(m.accentColor)};font-weight:600;text-align:${alignToTextAlign(m.historyNameXalign)};">${esc(entry.who)}</div>
          <div class="ve-gui-el" style="position:absolute;left:${histTextLeft}px;top:${y + m.historyTextYpos}px;width:${m.historyTextWidth}px;font-family:${textFont};font-size:${m.textSize}px;color:${esc(m.textColor)};text-align:${alignToTextAlign(m.historyTextXalign)};line-height:1.45;">${esc(entry.what)}</div>
        `;
      }).join("")}
    `;
  }

  // 8: Confirm Dialog
  if (screenId === "confirm") {
    const boxRect = getScreenElements("confirm", m)[0].rect;
    const [cl, ct, cr, cb] = m.confirmFrameBorders || [40, 40, 40, 40];
    const frameBg = m.frameBgUrl
      ? `background-image:url("${m.frameBgUrl}");background-size:${m.frameTile ? "auto" : "100% 100%"};background-repeat:${m.frameTile ? "repeat" : "no-repeat"};`
      : `background:rgba(16, 20, 30, 0.94);border:2px solid ${esc(m.accentColor)};border-radius:10px;`;
    const overlayStyle = m.confirmOverlayUrl
      ? `background-image:url("${m.confirmOverlayUrl}");background-size:cover;`
      : `background:rgba(6, 8, 14, 0.72);`;

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.mainMenuBgUrl, "linear-gradient(135deg, #1b2436 0%, #10141d 100%)")}"></div>
      <div class="ve-gui-screen-bg" style="${overlayStyle}"></div>
      <div class="ve-gui-el ve-gui-confirm-box" data-gui-el="confirm_box" style="
        left:${boxRect.x}px;
        top:${boxRect.y}px;
        width:${boxRect.w}px;
        height:${boxRect.h}px;
        padding:${Math.min(48, ct)}px ${Math.min(48, cr)}px ${Math.min(48, cb)}px ${Math.min(48, cl)}px;
        font-family:${uiFont};
        ${frameBg}
      ">
        <div style="font-size:${m.interfaceTextSize}px;color:${esc(m.interfaceTextColor)};text-align:center;">Are you sure you want to quit?</div>
        <div class="ve-gui-confirm-actions" style="justify-content:${m.confirmButtonTextXalign === 0 ? "flex-start" : (m.confirmButtonTextXalign === 1 ? "flex-end" : "center")};">
          <span style="font-size:${m.interfaceTextSize}px;color:${esc(widgetState === "hover" ? m.hoverColor : m.accentColor)};font-weight:600;">Yes</span>
          <span style="font-size:${m.interfaceTextSize}px;color:${esc(btnColor)};">No</span>
        </div>
      </div>
    `;
  }

  // 9: Skip & Notify
  if (screenId === "skip_notify") {
    const [sl, st, sr, sb] = m.skipFrameBorders || [16, 5, 50, 5];
    const [nl, nt, nr, nb] = m.notifyFrameBorders || [16, 5, 40, 5];
    const skipStyle = m.skipBgUrl
      ? `background-image:url("${m.skipBgUrl}");background-size:100% 100%;`
      : `background:linear-gradient(90deg, rgba(16,22,34,0.92), rgba(16,22,34,0));border-left:4px solid ${esc(m.accentColor)};`;
    const notifyStyle = m.notifyBgUrl
      ? `background-image:url("${m.notifyBgUrl}");background-size:100% 100%;`
      : `background:linear-gradient(90deg, rgba(16,22,34,0.9), rgba(16,22,34,0));border-left:4px solid ${esc(m.hoverColor)};`;

    return `
      <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "radial-gradient(circle at 50% 25%, #2a3348 0%, #141822 70%, #0d1017 100%)")}"></div>
      <div class="ve-gui-el ve-gui-pill-banner" data-gui-el="skip_indicator" style="
        left:0;top:${m.skipYpos}px;min-width:${Math.round(240 * m.sx)}px;
        padding:${st}px ${sr}px ${sb}px ${sl}px;
        font-family:${uiFont};font-size:${m.interfaceTextSize}px;color:${esc(m.accentColor)};
        ${skipStyle}
      ">Skipping ▸▸▸</div>
      <div class="ve-gui-el ve-gui-pill-banner" data-gui-el="notify_banner" style="
        left:0;top:${m.notifyYpos}px;min-width:${Math.round(320 * m.sx)}px;
        padding:${nt}px ${nr}px ${nb}px ${nl}px;
        font-family:${uiFont};font-size:${m.notifyTextSize}px;color:${esc(m.interfaceTextColor)};
        ${notifyStyle}
      ">Quick Save Complete.</div>
    `;
  }

  // 10: NVL Full-Screen Dialogue
  const nvlTop = Math.max(0, m.nvlBorders?.[1] ?? 10);
  const rowH = Math.max(60, m.nvlHeight || Math.round(115 * m.sy));
  const nvlBgStyle = m.nvlBgUrl
    ? `background-image:url("${m.nvlBgUrl}");background-size:cover;`
    : `background:rgba(8, 10, 16, 0.78);`;
  const nvlNameLeft = Math.round(m.nvlNameXpos - m.nvlNameWidth * m.nvlNameXalign);
  const nvlTextLeft = Math.round(m.nvlTextXpos - m.nvlTextWidth * (m.nvlTextXalign || 0));
  const nvlThoughtLeft = Math.round(m.nvlThoughtXpos - m.nvlThoughtWidth * (m.nvlThoughtXalign || 0));
  return `
    <div class="ve-gui-screen-bg" style="${stageBackdrop(m.gameMenuBgUrl, "radial-gradient(circle at 50% 25%, #243045 0%, #111520 100%)")}"></div>
    <div class="ve-gui-screen-bg" style="${nvlBgStyle}"></div>
    <div class="ve-gui-el" style="position:absolute;left:${nvlNameLeft}px;top:${nvlTop + m.nvlNameYpos}px;width:${m.nvlNameWidth}px;font-family:${nameFont};font-size:${m.nameTextSize}px;color:${esc(m.accentColor)};font-weight:600;text-align:${alignToTextAlign(m.nvlNameXalign)};">Eileen</div>
    <div class="ve-gui-el" style="position:absolute;left:${nvlTextLeft}px;top:${nvlTop + m.nvlTextYpos}px;width:${m.nvlTextWidth}px;font-family:${textFont};font-size:${m.textSize}px;color:${esc(m.textColor)};text-align:${alignToTextAlign(m.nvlTextXalign)};line-height:1.5;${m.dialogueOutlineCss}">NVL mode fills the screen with novel-style paragraphs. Drag the Name, Dialogue, or Narration columns to customize spacing.</div>
    <div class="ve-gui-el" style="position:absolute;left:${nvlThoughtLeft}px;top:${nvlTop + rowH + m.nvlSpacing + m.nvlThoughtYpos}px;width:${m.nvlThoughtWidth}px;font-family:${textFont};font-size:${m.textSize}px;color:${esc(m.textColor)};font-style:italic;opacity:0.86;text-align:${alignToTextAlign(m.nvlThoughtXalign)};line-height:1.5;">She paused for a moment, watching the evening rain trace lines down the windowpane.</div>
    <div class="ve-gui-el" style="position:absolute;left:${m.nvlButtonXpos}px;top:${nvlTop + rowH * 2 + m.nvlSpacing * 2}px;font-family:${uiFont};font-size:${m.choiceTextSize}px;color:${esc(choiceColor)};text-align:${alignToTextAlign(m.nvlButtonXalign)};">▸ Continue reading…</div>
  `;
}
