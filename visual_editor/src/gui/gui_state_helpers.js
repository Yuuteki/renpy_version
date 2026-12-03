/* Ren'Py Visual Editor — GUI Variables, Config, Borders & Theme Preset Helpers (v0.8) */

export const QUICK_THEME_PRESETS = [
  {
    id: "dark_theater",
    nameEn: "Dark Theater",
    nameZh: "暗黑剧场",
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
      muted_color: '"#262b38"',
      hover_muted_color: '"#3a4152"',
    },
  },
  {
    id: "warm_paper",
    nameEn: "Warm Paper LN",
    nameZh: "暖纸轻小说",
    swatches: ["#f5efe6", "#b85d3b", "#3a2e28"],
    vars: {
      accent_color: '"#c45d38"',
      idle_color: '"#7a685c"',
      idle_small_color: '"#8c7a6e"',
      hover_color: '"#e07b54"',
      selected_color: '"#2c221e"',
      insensitive_color: '"#b0a296"',
      text_color: '"#fffaf3"',
      interface_text_color: '"#f9f3eb"',
      muted_color: '"#473930"',
      hover_muted_color: '"#614e42"',
    },
  },
  {
    id: "cyber_neon",
    nameEn: "Cyber Neon",
    nameZh: "霓虹赛博",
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
      muted_color: '"#162238"',
      hover_muted_color: '"#213352"',
    },
  },
  {
    id: "daylight_campus",
    nameEn: "Daylight Campus",
    nameZh: "日系校园",
    swatches: ["#eef5fc", "#3b82f6", "#f59e0b"],
    vars: {
      accent_color: '"#3b82f6"',
      idle_color: '"#64748b"',
      idle_small_color: '"#7c8ba1"',
      hover_color: '"#60a5fa"',
      selected_color: '"#ffffff"',
      insensitive_color: '"#94a3b8"',
      text_color: '"#ffffff"',
      interface_text_color: '"#f1f5f9"',
      muted_color: '"#1e3a5f"',
      hover_muted_color: '"#2b4f7d"',
    },
  },
];

export const CORE_GUI_ARTWORK_SLOTS = [
  {
    id: "textbox",
    path: "gui/textbox.png",
    labelEn: "Dialogue Box (textbox.png)",
    labelZh: "对话框底图 (textbox.png)",
    bordersVar: "",
  },
  {
    id: "namebox",
    path: "gui/namebox.png",
    labelEn: "Name Box (namebox.png)",
    labelZh: "角色名框 (namebox.png)",
    bordersVar: "namebox_borders",
  },
  {
    id: "main_menu",
    path: "gui/main_menu.png",
    labelEn: "Main Menu BG (main_menu.png)",
    labelZh: "主菜单背景 (main_menu.png)",
    bordersVar: "",
  },
  {
    id: "game_menu",
    path: "gui/game_menu.png",
    labelEn: "Game Menu BG (game_menu.png)",
    labelZh: "菜单背景 (game_menu.png)",
    bordersVar: "",
  },
  {
    id: "choice_idle",
    path: "gui/button/choice_idle_background.png",
    labelEn: "Choice Button Idle",
    labelZh: "选项按钮默认底图",
    bordersVar: "choice_button_borders",
  },
  {
    id: "choice_hover",
    path: "gui/button/choice_hover_background.png",
    labelEn: "Choice Button Hover",
    labelZh: "选项按钮悬停底图",
    bordersVar: "choice_button_borders",
  },
  {
    id: "frame",
    path: "gui/frame.png",
    labelEn: "Dialog Frame (frame.png)",
    labelZh: "通用弹窗框 (frame.png)",
    bordersVar: "frame_borders",
  },
];

export function stripRenpyQuotes(raw) {
  const s = `${raw ?? ""}`.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  if (s.startsWith('_("') && s.endsWith('")')) {
    return s.slice(3, -2);
  }
  return s;
}

export function quoteRenpyString(value) {
  const escaped = `${value ?? ""}`.replaceAll("\\", "\\\\").replaceAll('"', '\\"');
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
  const s = `${raw ?? ""}`.trim();
  const match = s.match(/Borders\(\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/i);
  if (match) {
    return [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  }
  return [...fallback];
}

export function formatBordersExpr([l, t, r, b]) {
  return `Borders(${Math.round(l)}, ${Math.round(t)}, ${Math.round(r)}, ${Math.round(b)})`;
}

function ensureList(projectState, scope) {
  if (!projectState.gui) projectState.gui = {};
  if (!Array.isArray(projectState.gui[scope])) {
    projectState.gui[scope] = [];
  }
  return projectState.gui[scope];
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
