/* Ren'Py Visual Editor — Complete GUI Variables, Styles, Menu Builders & 8-Arg Borders Helpers (v0.8+) */

export const QUICK_THEME_PRESETS = [
  {
    id: "dark_theater",
    nameEn: "Dark Theater",
    nameZh: "暗黑剧场",
    nameJa: "ダークシアター",
    swatches: ["#14171f", "#f26d5b", "#f4f6fb"],
    vars: {
      accent_color: '"#f26d5b"',
      idle_color: '"#9ba4b8"',
      idle_small_color: '"#8d96ab"',
      hover_color: '"#ffb4a8"',
      selected_color: '"#ffffff"',
      insensitive_color: '"#666d7e"',
      text_color: '"#f4f6fb"',
      interface_text_color: '"#eef2fa"',
      muted_color: '"#2b2228"',
      hover_muted_color: '"#47323b"',
      choice_button_text_idle_color: '"#d6dce8"',
      choice_button_text_hover_color: '"#ffffff"',
      choice_button_text_insensitive_color: '"#666d7e"',
      quick_button_text_idle_color: '"#9ba4b8"',
      quick_button_text_selected_color: '"#f26d5b"',
      slot_button_text_idle_color: '"#9ba4b8"',
    },
  },
  {
    id: "warm_paper",
    nameEn: "Warm Paper LN",
    nameZh: "暖纸轻小说",
    nameJa: "温もりノベル",
    swatches: ["#f5efe6", "#c45d38", "#3a2e28"],
    vars: {
      accent_color: '"#c45d38"',
      idle_color: '"#9a877a"',
      idle_small_color: '"#8c7a6e"',
      hover_color: '"#e88b66"',
      selected_color: '"#fff5ea"',
      insensitive_color: '"#7a6e66"',
      text_color: '"#fffaf3"',
      interface_text_color: '"#f9f3eb"',
      muted_color: '"#47352c"',
      hover_muted_color: '"#63493c"',
      choice_button_text_idle_color: '"#f5e9dc"',
      choice_button_text_hover_color: '"#ffffff"',
      choice_button_text_insensitive_color: '"#8c7a6e"',
      quick_button_text_idle_color: '"#cbb9ab"',
      quick_button_text_selected_color: '"#e88b66"',
      slot_button_text_idle_color: '"#cbb9ab"',
    },
  },
  {
    id: "cyber_neon",
    nameEn: "Cyber Neon",
    nameZh: "霓虹赛博",
    nameJa: "サイバーネオン",
    swatches: ["#0d111d", "#22d3ee", "#e879f9"],
    vars: {
      accent_color: '"#22d3ee"',
      idle_color: '"#7c8db5"',
      idle_small_color: '"#6878a0"',
      hover_color: '"#67e8f9"',
      selected_color: '"#f0abfc"',
      insensitive_color: '"#47526e"',
      text_color: '"#edf7ff"',
      interface_text_color: '"#dff2ff"',
      muted_color: '"#132a3e"',
      hover_muted_color: '"#1b425e"',
      choice_button_text_idle_color: '"#c7e9f8"',
      choice_button_text_hover_color: '"#ffffff"',
      choice_button_text_insensitive_color: '"#47526e"',
      quick_button_text_idle_color: '"#7c8db5"',
      quick_button_text_selected_color: '"#22d3ee"',
      slot_button_text_idle_color: '"#7c8db5"',
    },
  },
  {
    id: "daylight_campus",
    nameEn: "Daylight Campus",
    nameZh: "日系校园",
    nameJa: "学園デイライト",
    swatches: ["#eef5fc", "#3b82f6", "#f59e0b"],
    vars: {
      accent_color: '"#3b82f6"',
      idle_color: '"#7c93b5"',
      idle_small_color: '"#8ea3c2"',
      hover_color: '"#60a5fa"',
      selected_color: '"#ffffff"',
      insensitive_color: '"#64748b"',
      text_color: '"#ffffff"',
      interface_text_color: '"#f1f5f9"',
      muted_color: '"#1e3a5f"',
      hover_muted_color: '"#2b4f7d"',
      choice_button_text_idle_color: '"#dbeafe"',
      choice_button_text_hover_color: '"#ffffff"',
      choice_button_text_insensitive_color: '"#64748b"',
      quick_button_text_idle_color: '"#94a3b8"',
      quick_button_text_selected_color: '"#60a5fa"',
      slot_button_text_idle_color: '"#94a3b8"',
    },
  },
];

/**
 * All 28 official Ren'Py GUI image slots grouped by category (matches docs/gui.rst).
 */
export const CORE_GUI_ARTWORK_SLOTS = [
  // Category: bg (Backgrounds & Overlays)
  { id: "main_menu", cat: "bg", path: "gui/main_menu.png", labelEn: "Main Menu BG", labelZh: "主菜单背景 (main_menu.png)", labelJa: "メインメニュー背景 (main_menu.png)", bordersVar: "", tileVar: "" },
  { id: "game_menu", cat: "bg", path: "gui/game_menu.png", labelEn: "Game Menu BG", labelZh: "游戏菜单背景 (game_menu.png)", labelJa: "ゲームメニュー背景 (game_menu.png)", bordersVar: "", tileVar: "" },
  { id: "overlay_main", cat: "bg", path: "gui/overlay/main_menu.png", labelEn: "Main Menu Overlay", labelZh: "主菜单暗角遮罩 (overlay/main_menu.png)", labelJa: "メインメニューオーバーレイ (overlay/main_menu.png)", bordersVar: "", tileVar: "" },
  { id: "overlay_game", cat: "bg", path: "gui/overlay/game_menu.png", labelEn: "Game Menu Overlay", labelZh: "游戏菜单遮罩 (overlay/game_menu.png)", labelJa: "ゲームメニューオーバーレイ (overlay/game_menu.png)", bordersVar: "", tileVar: "" },
  { id: "overlay_confirm", cat: "bg", path: "gui/overlay/confirm.png", labelEn: "Confirm Overlay", labelZh: "确认框背景遮罩 (overlay/confirm.png)", labelJa: "確認ダイアログオーバーレイ (overlay/confirm.png)", bordersVar: "", tileVar: "" },
  { id: "window_icon", cat: "bg", path: "gui/window_icon.png", labelEn: "Window Icon", labelZh: "窗口任务栏图标 (window_icon.png)", labelJa: "ウィンドウアイコン (window_icon.png)", bordersVar: "", tileVar: "" },
  { id: "presplash", cat: "bg", path: "presplash.png", labelEn: "Startup Presplash", labelZh: "启动预载图 (presplash.png)", labelJa: "起動プレスプラッシュ (presplash.png)", bordersVar: "", tileVar: "" },

  // Category: dialogue (Dialogue, Frames & Special)
  { id: "textbox", cat: "dialogue", path: "gui/textbox.png", labelEn: "Dialogue Box", labelZh: "对话框底图 (textbox.png)", labelJa: "テキストボックス背景 (textbox.png)", bordersVar: "", tileVar: "" },
  { id: "namebox", cat: "dialogue", path: "gui/namebox.png", labelEn: "Name Box", labelZh: "角色名框 (namebox.png)", labelJa: "ネームボックス (namebox.png)", bordersVar: "namebox_borders", tileVar: "namebox_tile" },
  { id: "frame", cat: "dialogue", path: "gui/frame.png", labelEn: "Dialog / Confirm Frame", labelZh: "通用/确认弹窗框 (frame.png)", labelJa: "汎用 / 確認フレーム (frame.png)", bordersVar: "frame_borders", tileVar: "frame_tile" },
  { id: "skip", cat: "dialogue", path: "gui/skip.png", labelEn: "Skip Indicator", labelZh: "快进指示框 (skip.png)", labelJa: "スキップ表示枠 (skip.png)", bordersVar: "skip_frame_borders", tileVar: "" },
  { id: "notify", cat: "dialogue", path: "gui/notify.png", labelEn: "Notify Banner", labelZh: "系统通知条 (notify.png)", labelJa: "通知バナー (notify.png)", bordersVar: "notify_frame_borders", tileVar: "" },
  { id: "nvl", cat: "dialogue", path: "gui/nvl.png", labelEn: "NVL Backdrop", labelZh: "NVL 全屏底图 (nvl.png)", labelJa: "NVL 全画面背景 (nvl.png)", bordersVar: "nvl_borders", tileVar: "" },

  // Category: buttons (Buttons, Choices, Slots & Toggles)
  { id: "choice_idle", cat: "buttons", path: "gui/button/choice_idle_background.png", labelEn: "Choice Idle", labelZh: "选项默认底图 (choice_idle)", labelJa: "選択肢・通常 (choice_idle)", bordersVar: "choice_button_borders", tileVar: "choice_button_tile" },
  { id: "choice_hover", cat: "buttons", path: "gui/button/choice_hover_background.png", labelEn: "Choice Hover", labelZh: "选项悬停底图 (choice_hover)", labelJa: "選択肢・ホバー (choice_hover)", bordersVar: "choice_button_borders", tileVar: "choice_button_tile" },
  { id: "slot_idle", cat: "buttons", path: "gui/button/slot_idle_background.png", labelEn: "Save Slot Idle", labelZh: "存档槽默认底图 (slot_idle)", labelJa: "セーブスロット・通常 (slot_idle)", bordersVar: "slot_button_borders", tileVar: "" },
  { id: "slot_hover", cat: "buttons", path: "gui/button/slot_hover_background.png", labelEn: "Save Slot Hover", labelZh: "存档槽悬停底图 (slot_hover)", labelJa: "セーブスロット・ホバー (slot_hover)", bordersVar: "slot_button_borders", tileVar: "" },
  { id: "btn_idle", cat: "buttons", path: "gui/button/idle_background.png", labelEn: "Button Idle", labelZh: "通用按钮默认底图", labelJa: "汎用ボタン・通常", bordersVar: "button_borders", tileVar: "button_tile" },
  { id: "btn_hover", cat: "buttons", path: "gui/button/hover_background.png", labelEn: "Button Hover", labelZh: "通用按钮悬停底图", labelJa: "汎用ボタン・ホバー", bordersVar: "button_borders", tileVar: "button_tile" },
  { id: "check_fg", cat: "buttons", path: "gui/button/check_foreground.png", labelEn: "Check Unselected", labelZh: "复选框未选图标", labelJa: "チェックボックス・未選択", bordersVar: "check_button_borders", tileVar: "" },
  { id: "check_sel", cat: "buttons", path: "gui/button/check_selected_foreground.png", labelEn: "Check Selected", labelZh: "复选框选中图标", labelJa: "チェックボックス・選択中", bordersVar: "check_button_borders", tileVar: "" },
  { id: "radio_fg", cat: "buttons", path: "gui/button/radio_foreground.png", labelEn: "Radio Unselected", labelZh: "单选框未选图标", labelJa: "ラジオボタン・未選択", bordersVar: "radio_button_borders", tileVar: "" },
  { id: "radio_sel", cat: "buttons", path: "gui/button/radio_selected_foreground.png", labelEn: "Radio Selected", labelZh: "单选框选中图标", labelJa: "ラジオボタン・選択中", bordersVar: "radio_button_borders", tileVar: "" },

  // Category: bars (Sliders, Scrollbars & Bars)
  { id: "slider_idle_bar", cat: "bars", path: "gui/slider/horizontal_idle_bar.png", labelEn: "Slider Idle Bar", labelZh: "滑块默认槽 (slider_idle_bar)", labelJa: "スライダーバー・通常", bordersVar: "slider_borders", tileVar: "slider_tile" },
  { id: "slider_hover_bar", cat: "bars", path: "gui/slider/horizontal_hover_bar.png", labelEn: "Slider Hover Bar", labelZh: "滑块悬停槽 (slider_hover_bar)", labelJa: "スライダーバー・ホバー", bordersVar: "slider_borders", tileVar: "slider_tile" },
  { id: "slider_idle_thumb", cat: "bars", path: "gui/slider/horizontal_idle_thumb.png", labelEn: "Slider Idle Thumb", labelZh: "滑块默认手柄", labelJa: "スライダーつまみ・通常", bordersVar: "", tileVar: "" },
  { id: "slider_hover_thumb", cat: "bars", path: "gui/slider/horizontal_hover_thumb.png", labelEn: "Slider Hover Thumb", labelZh: "滑块悬停手柄", labelJa: "スライダーつまみ・ホバー", bordersVar: "", tileVar: "" },
  { id: "scroll_v_idle", cat: "bars", path: "gui/scrollbar/vertical_idle_bar.png", labelEn: "Scrollbar Track", labelZh: "垂直滚动条轨道", labelJa: "縦スクロールバー・トラック", bordersVar: "vscrollbar_borders", tileVar: "scrollbar_tile" },
  { id: "scroll_v_thumb", cat: "bars", path: "gui/scrollbar/vertical_idle_thumb.png", labelEn: "Scrollbar Thumb", labelZh: "垂直滚动条滑块", labelJa: "縦スクロールバー・つまみ", bordersVar: "vscrollbar_borders", tileVar: "scrollbar_tile" },
  { id: "bar_left", cat: "bars", path: "gui/bar/left.png", labelEn: "Bar Filled (left)", labelZh: "进度条已填充 (bar/left)", labelJa: "ゲージ・充填側 (bar/left)", bordersVar: "bar_borders", tileVar: "bar_tile" },
  { id: "bar_right", cat: "bars", path: "gui/bar/right.png", labelEn: "Bar Empty (right)", labelZh: "进度条未填充 (bar/right)", labelJa: "ゲージ・空側 (bar/right)", bordersVar: "bar_borders", tileVar: "bar_tile" },
];

export const DEFAULT_NAVIGATION_ITEMS = [
  { id: "nav_start", label: "Start", action: "Start()", visibility: "main_menu" },
  { id: "nav_history", label: "History", action: 'ShowMenu("history")', visibility: "in_game" },
  { id: "nav_save", label: "Save", action: 'ShowMenu("save")', visibility: "in_game" },
  { id: "nav_load", label: "Load", action: 'ShowMenu("load")', visibility: "both" },
  { id: "nav_prefs", label: "Preferences", action: 'ShowMenu("preferences")', visibility: "both" },
  { id: "nav_main", label: "Main Menu", action: "MainMenu()", visibility: "in_game" },
  { id: "nav_about", label: "About", action: 'ShowMenu("about")', visibility: "both" },
  { id: "nav_help", label: "Help", action: 'ShowMenu("help")', visibility: "both" },
  { id: "nav_quit", label: "Quit", action: "Quit(confirm=not main_menu)", visibility: "both" },
];

export const DEFAULT_QUICK_MENU_ITEMS = [
  { id: "qm_back", label: "Back", action: "Rollback()", enabled: true },
  { id: "qm_history", label: "History", action: 'ShowMenu("history")', enabled: true },
  { id: "qm_skip", label: "Skip", action: "Skip()", enabled: true },
  { id: "qm_auto", label: "Auto", action: 'Preference("auto-forward", "toggle")', enabled: true },
  { id: "qm_save", label: "Save", action: 'ShowMenu("save")', enabled: true },
  { id: "qm_qsave", label: "Q.Save", action: "QuickSave()", enabled: true },
  { id: "qm_qload", label: "Q.Load", action: "QuickLoad()", enabled: true },
  { id: "qm_prefs", label: "Prefs", action: 'ShowMenu("preferences")', enabled: true },
];

export function stripRenpyQuotes(raw) {
  const s = `${raw ?? ""}`.trim();
  if (s.startsWith('_("""') && s.endsWith('""")')) return s.slice(5, -4);
  if (s.startsWith('_("') && s.endsWith('")')) return s.slice(3, -2);
  if (s.startsWith("_('") && s.endsWith("')")) return s.slice(3, -2);
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

export function quoteRenpyString(value) {
  const escaped = `${value ?? ""}`
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"')
    .replace(/\r?\n/g, "\\n");
  return `"${escaped}"`;
}

export function normalizeHexColor(raw, fallback = "#ffffff") {
  const clean = stripRenpyQuotes(raw).trim();
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) return clean.toLowerCase();
  if (/^#[0-9a-fA-F]{8}$/.test(clean)) return clean.slice(0, 7).toLowerCase();
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    const [, r, g, b] = clean;
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function parseBordersExpr(raw, fallback = [5, 5, 5, 5]) {
  return parseBordersFull(raw, fallback).slice;
}

export function parseBordersFull(raw, fallback = [5, 5, 5, 5]) {
  const s = `${raw ?? ""}`.trim();
  const match = s.match(/Borders\(\s*([^)]+)\)/i);
  if (match) {
    const nums = match[1].split(",").map((p) => {
      const m = p.trim().match(/-?\d+/);
      return m ? Number(m[0]) : NaN;
    }).filter((n) => Number.isFinite(n));
    if (nums.length >= 8) {
      return {
        slice: nums.slice(0, 4),
        padding: nums.slice(4, 8),
        hasPadding: true,
      };
    }
    if (nums.length >= 4) {
      return {
        slice: nums.slice(0, 4),
        padding: nums.slice(0, 4),
        hasPadding: false,
      };
    }
  }
  return { slice: [...fallback], padding: [...fallback], hasPadding: false };
}

export function formatBordersExpr([l, t, r, b]) {
  return `Borders(${Math.round(l)}, ${Math.round(t)}, ${Math.round(r)}, ${Math.round(b)})`;
}

export function formatBordersFull(slice, padding = null, hasPadding = false) {
  const [l, t, r, b] = slice.map((v) => Math.round(Number(v) || 0));
  if (hasPadding && Array.isArray(padding) && padding.length >= 4) {
    const [pl, pt, pr, pb] = padding.map((v) => Math.round(Number(v) || 0));
    return `Borders(${l}, ${t}, ${r}, ${b}, ${pl}, ${pt}, ${pr}, ${pb})`;
  }
  return `Borders(${l}, ${t}, ${r}, ${b})`;
}

export function parseOutlinesExpr(raw) {
  const s = `${raw ?? ""}`.trim();
  const m = s.match(/\(\s*(\d+)\s*,\s*["']([^"']+)["']\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/);
  if (!m) {
    return { enabled: false, width: 2, color: "#000000", xoff: 1, yoff: 1 };
  }
  return {
    enabled: true,
    width: Number(m[1]) || 0,
    color: normalizeHexColor(m[2], "#000000"),
    xoff: Number(m[3]) || 0,
    yoff: Number(m[4]) || 0,
  };
}

export function formatOutlinesExpr({ enabled, width, color, xoff, yoff }) {
  if (!enabled) return "[]";
  const w = Math.max(0, Math.round(Number(width) || 0));
  const c = normalizeHexColor(color, "#000000");
  const x = Math.round(Number(xoff) || 0);
  const y = Math.round(Number(yoff) || 0);
  return `[ (${w}, "${c}", ${x}, ${y}) ]`;
}

function ensureList(projectState, scope) {
  if (!projectState.gui) projectState.gui = {};
  if (!Array.isArray(projectState.gui[scope])) {
    projectState.gui[scope] = [];
  }
  return projectState.gui[scope];
}

export function ensureVisualMeta(projectState) {
  if (!projectState.gui) projectState.gui = {};
  if (!projectState.gui.visualMeta || typeof projectState.gui.visualMeta !== "object") {
    projectState.gui.visualMeta = {};
  }
  return projectState.gui.visualMeta;
}

export function getGuiVarRaw(projectState, name) {
  const list = Array.isArray(projectState?.gui?.guiVariables) ? projectState.gui.guiVariables : [];
  const entry = list.find((item) => `${item?.name || ""}`.trim() === name);
  return entry ? `${entry.value ?? ""}`.trim() : undefined;
}

export function setGuiVarRaw(projectState, name, rawValue) {
  const list = ensureList(projectState, "guiVariables");
  const idx = list.findIndex((item) => `${item?.name || ""}`.trim() === name);
  const valStr = `${rawValue ?? ""}`.trim();
  if (idx >= 0) {
    list[idx] = { ...list[idx], value: valStr };
  } else {
    list.push({
      id: `gui_var_${name}`,
      name,
      storePath: "",
      value: valStr,
      description: "",
    });
  }
}

export function getConfigVarRaw(projectState, name) {
  const list = Array.isArray(projectState?.gui?.config) ? projectState.gui.config : [];
  const entry = list.find((item) => `${item?.name || ""}`.trim() === name);
  return entry ? `${entry.value ?? ""}`.trim() : undefined;
}

export function setConfigVarRaw(projectState, name, rawValue) {
  const list = ensureList(projectState, "config");
  const idx = list.findIndex((item) => `${item?.name || ""}`.trim() === name);
  const valStr = `${rawValue ?? ""}`.trim();
  if (idx >= 0) {
    list[idx] = { ...list[idx], value: valStr };
  } else {
    list.push({
      id: `config_${name}`,
      name,
      storePath: "",
      value: valStr,
      description: "",
    });
  }
}

export function getStoreVarRaw(projectState, name) {
  const list = Array.isArray(projectState?.gui?.store) ? projectState.gui.store : [];
  const entry = list.find((item) => `${item?.name || ""}`.trim() === name);
  return entry ? `${entry.value ?? ""}`.trim() : undefined;
}

export function setStoreVarRaw(projectState, name, rawValue) {
  const list = ensureList(projectState, "store");
  const idx = list.findIndex((item) => `${item?.name || ""}`.trim() === name);
  const valStr = `${rawValue ?? ""}`.trim();
  if (idx >= 0) {
    list[idx] = { ...list[idx], value: valStr };
  } else {
    list.push({
      id: `store_${name}`,
      name,
      storePath: "",
      value: valStr,
      description: "",
    });
  }
}

/**
 * Read/write a property on a named Ren'Py `style` inside `projectState.gui.styles`.
 */
export function getGuiStyleProp(projectState, styleName, key, prefix = "base") {
  const styles = Array.isArray(projectState?.gui?.styles) ? projectState.gui.styles : [];
  // Prefer the last style block defining this name (closest to final override)
  for (let i = styles.length - 1; i >= 0; i--) {
    const s = styles[i];
    if (s?.name !== styleName || s.variant) continue;
    const prop = (s.properties || []).find((p) => p.key === key && (p.prefix || "base") === prefix);
    if (prop) return `${prop.value ?? ""}`.trim();
  }
  return undefined;
}

export function setGuiStyleProp(projectState, styleName, key, value, type = "position", prefix = "base") {
  const styles = ensureList(projectState, "styles");
  // Find existing non-variant style block with properties (or last matching style)
  let target = null;
  for (let i = styles.length - 1; i >= 0; i--) {
    if (styles[i]?.name === styleName && !styles[i].variant) {
      target = styles[i];
      break;
    }
  }
  if (!target) {
    target = {
      id: `gui_style_${styleName}`,
      name: styleName,
      parent: "",
      variant: "",
      category: "window",
      propertiesExpression: "",
      properties: [],
    };
    styles.push(target);
  }
  if (!Array.isArray(target.properties)) target.properties = [];
  const valStr = `${value ?? ""}`.trim();
  const idx = target.properties.findIndex((p) => p.key === key && (p.prefix || "base") === prefix);
  if (!valStr) {
    if (idx >= 0) target.properties.splice(idx, 1);
    return;
  }
  if (idx >= 0) {
    target.properties[idx] = { ...target.properties[idx], value: valStr, type };
  } else {
    target.properties.push({
      id: `prop_${styleName}_${key}_${Date.now()}`,
      key,
      prefix,
      type,
      value: valStr,
    });
  }
}

/**
 * Editable Main Menu Navigation items — synced straight to real `screen navigation()`.
 */
export function getNavigationConfig(projectState) {
  const meta = ensureVisualMeta(projectState);
  return {
    layout: meta.navLayout === "hbox" ? "hbox" : "vbox",
    yalign: Number.isFinite(Number(meta.navYalign)) ? Number(meta.navYalign) : 0.5,
    items: Array.isArray(meta.navItems) && meta.navItems.length
      ? meta.navItems.map((item) => ({ ...item }))
      : DEFAULT_NAVIGATION_ITEMS.map((item) => ({ ...item })),
  };
}

function makeScreenNode(fields) {
  return {
    id: fields.id || `node_${Date.now()}`,
    type: fields.type || "text",
    title: fields.title || "",
    style: fields.style || "",
    nodeId: fields.nodeId || "",
    propertiesExpression: fields.propertiesExpression || "",
    text: fields.text || "",
    displayable: fields.displayable || "",
    hoverDisplayable: fields.hoverDisplayable || "",
    actionKind: fields.actionKind || "none",
    actionArgs: fields.actionArgs || "",
    actionRaw: fields.actionRaw || "",
    valueKind: fields.valueKind || "none",
    valueArgs: fields.valueArgs || "",
    valueRaw: fields.valueRaw || "",
    inputDefaultText: "",
    inputAllow: "",
    inputExclude: "",
    inputLength: "",
    inputPixelWidth: "",
    inputMask: "",
    inputCopyPaste: true,
    condition: fields.condition || "",
    variableName: "",
    iterableExpression: "",
    targetScreen: "",
    targetArguments: "",
    eventName: "",
    delay: "",
    repeats: false,
    keyName: "",
    defaultName: "",
    defaultValue: "",
    transformName: "",
    gridColumns: "",
    gridRows: "",
    sidePositions: "",
    children: fields.children || [],
  };
}

export function saveNavigationConfig(projectState, { layout = "vbox", yalign = 0.5, items = DEFAULT_NAVIGATION_ITEMS }) {
  const meta = ensureVisualMeta(projectState);
  meta.navLayout = layout === "hbox" ? "hbox" : "vbox";
  meta.navYalign = Number(yalign);
  meta.navItems = items.map((item, idx) => ({
    id: item.id || `nav_${idx + 1}`,
    label: `${item.label || "Button"}`.trim() || "Button",
    action: `${item.action || "NullAction()"}`.trim() || "NullAction()",
    visibility: ["main_menu", "in_game", "both"].includes(item.visibility) ? item.visibility : "both",
  }));

  // Compile directly into real Ren'Py `screen navigation()` in `projectState.gui.screens`!
  const screens = ensureList(projectState, "screens");
  const childNodes = [];
  meta.navItems.forEach((item, idx) => {
    const btnNode = makeScreenNode({
      id: `nav_btn_${idx + 1}`,
      type: "textbutton",
      title: item.label,
      text: `_(${quoteRenpyString(item.label)})`,
      actionKind: "raw",
      actionRaw: item.action,
    });
    if (item.visibility === "main_menu") {
      childNodes.push(makeScreenNode({
        id: `nav_if_${idx + 1}`,
        type: "if",
        title: `Main Menu: ${item.label}`,
        condition: "main_menu",
        children: [btnNode],
      }));
    } else if (item.visibility === "in_game") {
      childNodes.push(makeScreenNode({
        id: `nav_if_${idx + 1}`,
        type: "if",
        title: `In-Game: ${item.label}`,
        condition: "not main_menu",
        children: [btnNode],
      }));
    } else {
      childNodes.push(btnNode);
    }
  });

  const rootContainer = makeScreenNode({
    id: "nav_root_box",
    type: meta.navLayout,
    title: meta.navLayout === "hbox" ? "Horizontal Navigation" : "Vertical Navigation",
    propertiesExpression: [
      'style_prefix "navigation"',
      "xpos gui.navigation_xpos",
      `yalign ${meta.navYalign}`,
      "spacing gui.navigation_spacing",
    ].join("\n"),
    children: childNodes,
  });

  const idx = screens.findIndex((s) => s?.name === "navigation");
  const screenObj = {
    id: idx >= 0 ? screens[idx].id : "screen_navigation",
    name: "navigation",
    parameters: "",
    tag: "",
    modal: false,
    zorder: "",
    variant: "",
    headStatements: "",
    notes: "Managed visually by Ren'Py Visual Editor GUI Studio.",
    nodes: [rootContainer],
  };
  if (idx >= 0) screens[idx] = screenObj;
  else screens.push(screenObj);
}

/**
 * Editable Quick Menu items — synced straight to real `screen quick_menu()`.
 */
export function getQuickMenuConfig(projectState) {
  const meta = ensureVisualMeta(projectState);
  const rawDefault = getStoreVarRaw(projectState, "quick_menu");
  return {
    enabledByDefault: rawDefault ? rawDefault.toLowerCase() !== "false" : true,
    position: meta.quickPosition || "bottom_center", // bottom_center | top_right | bottom_right | top_center
    items: Array.isArray(meta.quickItems) && meta.quickItems.length
      ? meta.quickItems.map((item) => ({ ...item }))
      : DEFAULT_QUICK_MENU_ITEMS.map((item) => ({ ...item })),
  };
}

export function saveQuickMenuConfig(projectState, { enabledByDefault = true, position = "bottom_center", items = DEFAULT_QUICK_MENU_ITEMS }) {
  const meta = ensureVisualMeta(projectState);
  meta.quickPosition = position;
  meta.quickItems = items.map((item, idx) => ({
    id: item.id || `qm_${idx + 1}`,
    label: `${item.label || "Action"}`.trim() || "Action",
    action: `${item.action || "NullAction()"}`.trim() || "NullAction()",
    enabled: item.enabled !== false,
  }));

  setStoreVarRaw(projectState, "quick_menu", enabledByDefault ? "True" : "False");

  const posMap = {
    bottom_center: { xalign: "0.5", yalign: "1.0" },
    bottom_right: { xalign: "0.98", yalign: "1.0" },
    top_center: { xalign: "0.5", yalign: "0.02" },
    top_right: { xalign: "0.98", yalign: "0.02" },
  };
  const coords = posMap[position] || posMap.bottom_center;
  setGuiStyleProp(projectState, "quick_menu", "xalign", coords.xalign, "position");
  setGuiStyleProp(projectState, "quick_menu", "yalign", coords.yalign, "position");

  const screens = ensureList(projectState, "screens");
  const activeButtons = meta.quickItems
    .filter((item) => item.enabled !== false)
    .map((item, idx) => makeScreenNode({
      id: `qm_btn_${idx + 1}`,
      type: "textbutton",
      title: item.label,
      text: `_(${quoteRenpyString(item.label)})`,
      actionKind: "raw",
      actionRaw: item.action,
    }));

  const screenObj = {
    id: (() => {
      const i = screens.findIndex((s) => s?.name === "quick_menu");
      return i >= 0 ? screens[i].id : "screen_quick_menu";
    })(),
    name: "quick_menu",
    parameters: "",
    tag: "",
    modal: false,
    zorder: "100",
    variant: "",
    headStatements: "",
    notes: "Managed visually by Ren'Py Visual Editor GUI Studio.",
    nodes: [makeScreenNode({
      id: "qm_if_enabled",
      type: "if",
      title: "If quick_menu",
      condition: "quick_menu",
      children: [makeScreenNode({
        id: "qm_hbox",
        type: "hbox",
        title: "Quick Menu HBox",
        style: "quick_menu",
        propertiesExpression: 'style_prefix "quick"',
        children: activeButtons,
      })],
    })],
  };

  const idx = screens.findIndex((s) => s?.name === "quick_menu");
  if (idx >= 0) screens[idx] = screenObj;
  else screens.push(screenObj);
}

export function applyQuickThemePreset(projectState, presetId) {
  const preset = QUICK_THEME_PRESETS.find((p) => p.id === presetId);
  if (!preset || !projectState) return null;
  Object.entries(preset.vars).forEach(([k, v]) => {
    setGuiVarRaw(projectState, k, v);
  });
  return preset;
}

export function readFileAsBase64(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const result = `${reader.result || ""}`;
      const idx = result.indexOf(",");
      resolve(idx >= 0 ? result.slice(idx + 1) : result);
    };
    reader.onerror = () => reject(new Error("Failed to read file."));
    reader.readAsDataURL(file);
  });
}
