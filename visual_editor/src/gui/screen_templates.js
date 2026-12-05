/* Ren'Py Visual Editor — Custom Screen Templates & Safe Tree/Property Utilities */

import { normalizeHexColor, quoteRenpyString, stripRenpyQuotes } from "./gui_state_helpers.js";

export const CONTAINER_TYPES = new Set([
  "frame", "window", "vbox", "hbox", "grid", "fixed", "viewport", "button", "if", "elif", "else", "for",
]);

export const FLOW_CONTAINER_TYPES = new Set(["vbox", "hbox", "grid"]);

export const PRIMARY_WIDGET_TOOLS = [
  { type: "frame", label: "Frame", labelZh: "卡片框", labelJa: "フレーム" },
  { type: "vbox", label: "VBox", labelZh: "纵排", labelJa: "縦並び" },
  { type: "hbox", label: "HBox", labelZh: "横排", labelJa: "横並び" },
  { type: "grid", label: "Grid", labelZh: "网格", labelJa: "グリッド" },
  { type: "text", label: "Text", labelZh: "文本", labelJa: "テキスト" },
  { type: "textbutton", label: "Button", labelZh: "按钮", labelJa: "ボタン" },
  { type: "imagebutton", label: "ImgBtn", labelZh: "图按钮", labelJa: "画像ボタン" },
  { type: "add", label: "Image", labelZh: "图片", labelJa: "画像" },
  { type: "bar", label: "Bar", labelZh: "进度条", labelJa: "バー" },
  { type: "input", label: "Input", labelZh: "输入框", labelJa: "入力欄" },
];

export const MORE_WIDGET_TOOLS = [
  { type: "window", label: "Window", labelZh: "窗口容器", labelJa: "ウィンドウ" },
  { type: "fixed", label: "Fixed", labelZh: "自由容器", labelJa: "自由配置" },
  { type: "viewport", label: "Viewport", labelZh: "滚动视口", labelJa: "ビューポート" },
  { type: "vbar", label: "VBar", labelZh: "纵向条", labelJa: "縦バー" },
  { type: "null", label: "Spacer", labelZh: "空白占位", labelJa: "スペーサー" },
];

export const ACTION_PRESETS = [
  { value: "none", label: "(None)", labelZh: "（无动作）", labelJa: "（アクションなし）" },
  { value: "Return", label: "Return()", labelZh: "关闭 / 返回 Return()", labelJa: "閉じる / 戻る Return()" },
  { value: "Start", label: "Start()", labelZh: "开始游戏 Start()", labelJa: "ゲーム開始 Start()" },
  { value: "ShowMenu", label: 'ShowMenu("...")', labelZh: "打开菜单 ShowMenu", labelJa: "メニューを開く ShowMenu" },
  { value: "Jump", label: 'Jump("...")', labelZh: "跳转标签 Jump", labelJa: "ラベルへジャンプ Jump" },
  { value: "Call", label: 'Call("...")', labelZh: "调用标签 Call", labelJa: "ラベル呼出 Call" },
  { value: "SetVariable", label: 'SetVariable("k", v)', labelZh: "设置变量 SetVariable", labelJa: "変数を設定 SetVariable" },
  { value: "ToggleVariable", label: 'ToggleVariable("k")', labelZh: "切换开关 ToggleVariable", labelJa: "真偽を切替 ToggleVariable" },
  { value: "Preference", label: 'Preference("...", "...")', labelZh: "修改设置 Preference", labelJa: "環境設定を変更 Preference" },
  { value: "Play", label: 'Play("sound", "...")', labelZh: "播放音效 Play", labelJa: "効果音を再生 Play" },
  { value: "Function", label: 'Function(renpy.notify, "...")', labelZh: "调用函数 Function", labelJa: "関数を実行 Function" },
  { value: "Quit", label: "Quit()", labelZh: "退出游戏 Quit()", labelJa: "ゲーム終了 Quit()" },
  { value: "raw", label: "Custom Expression…", labelZh: "自定义表达式…", labelJa: "カスタム式…" },
];

let uidSeq = 1;
export function makeUid(prefix) {
  uidSeq += 1;
  return `${prefix}_${Date.now().toString(36)}_${uidSeq.toString(36)}`;
}

/**
 * Parse multiline Ren'Py screen property text (`xpos 120\ncolor "#fff"`) into a plain map.
 */
export function parseNodeProperties(propertiesText) {
  const map = {};
  `${propertiesText || ""}`.split(/\r?\n/).forEach((rawLine) => {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) return;
    const m = line.match(/^([a-zA-Z_][a-zA-Z0-9_]*)\s+(.+)$/);
    if (m) {
      map[m[1]] = m[2].trim();
    }
  });
  return map;
}

/**
 * Set or remove a single Ren'Py property line cleanly inside `node.propertiesExpression`.
 */
export function setNodePropertyLine(propertiesText, key, value) {
  const lines = `${propertiesText || ""}`.split(/\r?\n/).filter((l) => l.trim().length > 0);
  const valStr = `${value ?? ""}`.trim();
  const re = new RegExp(`^${key}\\s+`);
  const idx = lines.findIndex((l) => re.test(l.trim()));
  if (!valStr) {
    if (idx >= 0) lines.splice(idx, 1);
    return lines.join("\n");
  }
  const nextLine = `${key} ${valStr}`;
  if (idx >= 0) lines[idx] = nextLine;
  else lines.push(nextLine);
  return lines.join("\n");
}

export function removeNodePropertyLines(propertiesText, keys) {
  let out = `${propertiesText || ""}`;
  keys.forEach((k) => {
    out = setNodePropertyLine(out, k, "");
  });
  return out;
}

/**
 * Parse `#rrggbb` or `#rrggbbaa` into `{ hex: "#rrggbb", alpha: 0..100 }`.
 */
export function parseHexWithAlpha(raw, fallbackHex = "#141926", fallbackAlpha = 90) {
  const clean = stripRenpyQuotes(raw).trim();
  if (/^#[0-9a-fA-F]{8}$/.test(clean)) {
    const hex = clean.slice(0, 7).toLowerCase();
    const alphaByte = parseInt(clean.slice(7, 9), 16);
    return { hex, alpha: Math.round((alphaByte / 255) * 100) };
  }
  if (/^#[0-9a-fA-F]{6}$/.test(clean)) {
    return { hex: clean.toLowerCase(), alpha: 100 };
  }
  if (/^#[0-9a-fA-F]{3}$/.test(clean)) {
    return { hex: normalizeHexColor(clean, fallbackHex), alpha: 100 };
  }
  return { hex: fallbackHex, alpha: fallbackAlpha };
}

export function formatHexWithAlpha(hex, alphaPct = 100) {
  const cleanHex = normalizeHexColor(hex, "#141926");
  const pct = Math.max(0, Math.min(100, Math.round(Number(alphaPct))));
  if (pct >= 100) return quoteRenpyString(cleanHex);
  const byte = Math.round((pct / 100) * 255).toString(16).padStart(2, "0");
  return quoteRenpyString(`${cleanHex}${byte}`);
}

export function parsePaddingTuple(raw) {
  const nums = (`${raw || ""}`.match(/-?\d+/g) || []).map(Number);
  if (nums.length >= 2) return { x: nums[0], y: nums[1] };
  if (nums.length === 1) return { x: nums[0], y: nums[0] };
  return { x: 0, y: 0 };
}

export function formatPaddingTuple(x, y) {
  const nx = Math.max(0, Math.round(Number(x) || 0));
  const ny = Math.max(0, Math.round(Number(y) || 0));
  if (nx === 0 && ny === 0) return "";
  return `(${nx}, ${ny})`;
}

/**
 * Plain-language text <-> Ren'Py `_("...")` expression conversion.
 */
export function isLocalizedLiteralText(raw) {
  const s = `${raw || ""}`.trim();
  if (!s) return true;
  return (s.startsWith('_("') && s.endsWith('")'))
    || (s.startsWith("_('") && s.endsWith("')"))
    || (s.startsWith('"') && s.endsWith('"'))
    || (s.startsWith("'") && s.endsWith("'"));
}

export function toRenpyDisplayText(plainText, isRawExpr = false) {
  if (isRawExpr) return `${plainText ?? ""}`.trim();
  return `_(${quoteRenpyString(plainText ?? "")})`;
}

export function createWidgetNode(type, overrides = {}) {
  const base = {
    id: makeUid("sb_node"),
    type,
    title: type.charAt(0).toUpperCase() + type.slice(1),
    style: "",
    nodeId: "",
    propertiesExpression: "",
    text: "",
    displayable: "",
    hoverDisplayable: "",
    condition: "",
    variableName: "",
    iterableExpression: "",
    targetScreen: "",
    targetArguments: "",
    eventName: "",
    keyName: "",
    delay: "",
    repeats: false,
    defaultName: "",
    defaultValue: "",
    transformName: "",
    sidePositions: "",
    gridColumns: "",
    gridRows: "",
    actionKind: "none",
    actionArgs: "",
    actionRaw: "",
    valueKind: "none",
    valueArgs: "",
    valueRaw: "",
    inputDefaultText: "",
    inputAllow: "",
    inputExclude: "",
    inputLength: "",
    inputPixelWidth: "",
    inputMask: "",
    inputCopyPaste: true,
    children: [],
  };

  if (type === "frame") {
    base.title = "Card Frame";
    base.propertiesExpression = 'xpos 80\nypos 80\nxsize 360\nysize 220\npadding (20, 16)\nbackground "#141926e6"';
  } else if (type === "window") {
    base.title = "Window";
    base.propertiesExpression = 'xpos 60\nypos 60\nxsize 420\nysize 180\npadding (20, 16)\nbackground "#121620e6"';
  } else if (type === "vbox") {
    base.title = "Vertical Stack";
    base.propertiesExpression = "spacing 12";
  } else if (type === "hbox") {
    base.title = "Horizontal Row";
    base.propertiesExpression = "spacing 14";
  } else if (type === "grid") {
    base.title = "Grid";
    base.gridColumns = "2";
    base.gridRows = "2";
    base.propertiesExpression = "spacing 12";
  } else if (type === "fixed") {
    base.title = "Free Area";
    base.propertiesExpression = "xsize 420\nysize 240";
  } else if (type === "viewport") {
    base.title = "Scroll Area";
    base.propertiesExpression = 'xsize 420\nysize 240\nscrollbars "vertical"\nmousewheel True';
  } else if (type === "text") {
    base.title = "Text";
    base.text = '_("Text Label")';
    base.propertiesExpression = 'size 24\ncolor "#f4f6fb"';
  } else if (type === "textbutton") {
    base.title = "Button";
    base.text = '_("Button")';
    base.actionKind = "Return";
    base.propertiesExpression = 'padding (16, 10)\nbackground "#263248e6"';
  } else if (type === "imagebutton") {
    base.title = "Image Button";
    base.displayable = '"gui/button/idle_background.png"';
    base.hoverDisplayable = '"gui/button/hover_background.png"';
    base.actionKind = "Return";
  } else if (type === "add") {
    base.title = "Image";
    base.displayable = '"gui/frame.png"';
    base.propertiesExpression = "xsize 160\nysize 100";
  } else if (type === "bar") {
    base.title = "Progress Bar";
    base.valueKind = "raw";
    base.valueRaw = "StaticValue(72, 100)";
    base.propertiesExpression = "xsize 220\nysize 22";
  } else if (type === "vbar") {
    base.title = "Vertical Bar";
    base.valueKind = "raw";
    base.valueRaw = "StaticValue(72, 100)";
    base.propertiesExpression = "xsize 22\nysize 160";
  } else if (type === "input") {
    base.title = "Text Input";
    base.propertiesExpression = "xsize 260";
    base.inputLength = "24";
  } else if (type === "null") {
    base.title = "Spacer";
    base.propertiesExpression = "width 24\nheight 24";
  }

  return {
    ...base,
    ...overrides,
    id: overrides.id || base.id,
    children: overrides.children || base.children,
  };
}

export function findNodeWithParent(nodes, targetId, parent = null) {
  for (let i = 0; i < (nodes || []).length; i++) {
    const n = nodes[i];
    if (n.id === targetId) return { node: n, parent, list: nodes, index: i };
    const found = findNodeWithParent(n.children || [], targetId, n);
    if (found) return found;
  }
  return null;
}

export function isFlowChild(found) {
  if (!found?.parent) return false;
  if (!FLOW_CONTAINER_TYPES.has(found.parent.type)) return false;
  const props = parseNodeProperties(found.node.propertiesExpression);
  // Only treated as free-positioned if user explicitly gave it xpos/ypos
  return props.xpos === undefined && props.ypos === undefined;
}

export function cloneSubtree(node) {
  return {
    ...node,
    id: makeUid("sb_node"),
    children: (node.children || []).map(cloneSubtree),
  };
}

/**
 * 6 Ready-to-Use Visual Screen Templates (all verified valid Ren'Py Screen Language).
 */
export const CUSTOM_SCREEN_TEMPLATES = [
  {
    id: "status_hud",
    defaultName: "status_hud",
    nameEn: "Character Status HUD",
    nameZh: "角色状态栏 HUD",
    nameJa: "キャラクター状態 HUD",
    descEn: "Top-left overlay with avatar box, name, HP/affection bar & stats.",
    descZh: "左上角常驻信息卡：头像区、角色名、血量/好感条与数值，适合养成与 RPG。",
    descJa: "左上の常駐ステータス表示：アイコン枠、名前、HP/好感度バーと数値。",
    modal: false,
    zorder: "50",
    buildNodes() {
      return [
        createWidgetNode("frame", {
          title: "HUD Card",
          propertiesExpression: 'xpos 32\nypos 28\nxsize 380\nysize 148\npadding (18, 16)\nbackground "#121724d9"',
          children: [
            createWidgetNode("hbox", {
              title: "HUD Row",
              propertiesExpression: "spacing 16",
              children: [
                createWidgetNode("frame", {
                  title: "Avatar Box",
                  propertiesExpression: 'xsize 96\nysize 112\npadding (6, 6)\nbackground "#243047e6"',
                  children: [
                    createWidgetNode("text", {
                      title: "Avatar Label",
                      text: '_("AVATAR")',
                      propertiesExpression: 'xalign 0.5\nyalign 0.5\nsize 16\ncolor "#94a3b8"',
                    }),
                  ],
                }),
                createWidgetNode("vbox", {
                  title: "Stats Stack",
                  propertiesExpression: "spacing 8",
                  children: [
                    createWidgetNode("text", {
                      title: "Name",
                      text: '_("Eileen · Day 1")',
                      propertiesExpression: 'size 24\ncolor "#f8fafc"',
                    }),
                    createWidgetNode("bar", {
                      title: "Affection Bar",
                      valueKind: "raw",
                      valueRaw: "StaticValue(78, 100)",
                      propertiesExpression: "xsize 216\nysize 18",
                    }),
                    createWidgetNode("text", {
                      title: "Sub Stats",
                      text: '_("Energy 78/100   Gold 120")',
                      propertiesExpression: 'size 17\ncolor "#cbd5e1"',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ];
    },
  },
  {
    id: "character_card",
    defaultName: "character_profile",
    nameEn: "Character Profile / Bond Modal",
    nameZh: "角色资料 / 好感度弹窗",
    nameJa: "プロフィール・好感度カード",
    descEn: "Centered modal profile card with portrait slot, bio, bond gauge & Close button.",
    descZh: "居中模态卡片：立绘展示槽、角色简介、好感进度条与关闭按钮。",
    descJa: "中央モーダルカード：立ち絵枠、紹介文、好感度ゲージ、閉じるボタン。",
    modal: true,
    zorder: "90",
    buildNodes() {
      return [
        createWidgetNode("frame", {
          title: "Profile Dialog",
          propertiesExpression: 'xalign 0.5\nyalign 0.5\nxsize 840\nysize 500\npadding (28, 24)\nbackground "#101521f0"',
          children: [
            createWidgetNode("hbox", {
              title: "Profile Split",
              propertiesExpression: "spacing 26",
              children: [
                createWidgetNode("frame", {
                  title: "Portrait Frame",
                  propertiesExpression: 'xsize 260\nysize 440\npadding (12, 12)\nbackground "#1d2638e6"',
                  children: [
                    createWidgetNode("text", {
                      title: "Portrait Hint",
                      text: '_("Character Portrait")',
                      propertiesExpression: 'xalign 0.5\nyalign 0.5\nsize 20\ncolor "#94a3b8"',
                    }),
                  ],
                }),
                createWidgetNode("vbox", {
                  title: "Profile Info",
                  propertiesExpression: "spacing 14",
                  children: [
                    createWidgetNode("text", {
                      title: "Character Name",
                      text: '_("Eileen")',
                      propertiesExpression: 'size 38\ncolor "#f26d5b"',
                    }),
                    createWidgetNode("text", {
                      title: "Bio Text",
                      text: '_("Cheerful student council vice president who loves stargazing and detective novels.")',
                      propertiesExpression: 'xsize 480\nsize 21\ncolor "#e2e8f0"',
                    }),
                    createWidgetNode("text", {
                      title: "Bond Title",
                      text: '_("Affection Level · Lv.4")',
                      propertiesExpression: 'size 20\ncolor "#94a3b8"',
                    }),
                    createWidgetNode("bar", {
                      title: "Bond Meter",
                      valueKind: "raw",
                      valueRaw: "StaticValue(82, 100)",
                      propertiesExpression: "xsize 440\nysize 22",
                    }),
                    createWidgetNode("null", {
                      title: "Spacer",
                      propertiesExpression: "height 24",
                    }),
                    createWidgetNode("textbutton", {
                      title: "Close Button",
                      text: '_("Close")',
                      actionKind: "Return",
                      propertiesExpression: 'padding (28, 10)\nbackground "#263248f0"',
                    }),
                  ],
                }),
              ],
            }),
          ],
        }),
      ];
    },
  },
  {
    id: "inventory_grid",
    defaultName: "inventory_menu",
    nameEn: "Inventory / CG Grid",
    nameZh: "多宫格物品栏 / 图鉴",
    nameJa: "アイテム欄 / CG ギャラリー",
    descEn: "Modal panel with title bar, 3×2 item/CG card grid and Back button.",
    descZh: "带标题栏、3×2 卡片网格与返回按钮的通用背包或 CG 鉴赏弹窗。",
    descJa: "タイトルバー、3×2 グリッド、戻るボタン付きの汎用アイテム欄／CG 画面。",
    modal: true,
    zorder: "85",
    buildNodes() {
      const slots = Array.from({ length: 6 }, (_, i) => createWidgetNode("textbutton", {
        title: `Slot ${i + 1}`,
        text: `_(${quoteRenpyString(`Item Slot ${i + 1}`)})`,
        actionKind: "none",
        propertiesExpression: 'xsize 220\nysize 130\npadding (12, 12)\nbackground "#1c2436e6"',
      }));
      return [
        createWidgetNode("frame", {
          title: "Inventory Panel",
          propertiesExpression: 'xalign 0.5\nyalign 0.5\nxsize 840\nysize 540\npadding (28, 24)\nbackground "#111622f0"',
          children: [
            createWidgetNode("vbox", {
              title: "Inventory Stack",
              propertiesExpression: "spacing 18",
              children: [
                createWidgetNode("hbox", {
                  title: "Header Row",
                  propertiesExpression: "spacing 24",
                  children: [
                    createWidgetNode("text", {
                      title: "Grid Title",
                      text: '_("Inventory & Collectibles")',
                      propertiesExpression: 'size 32\ncolor "#f8fafc"',
                    }),
                    createWidgetNode("textbutton", {
                      title: "Back Button",
                      text: '_("Back")',
                      actionKind: "Return",
                      propertiesExpression: 'padding (20, 8)\nbackground "#2a3650e6"',
                    }),
                  ],
                }),
                createWidgetNode("grid", {
                  title: "Item Grid",
                  gridColumns: "3",
                  gridRows: "2",
                  propertiesExpression: "spacing 16",
                  children: slots,
                }),
              ],
            }),
          ],
        }),
      ];
    },
  },
  {
    id: "chapter_banner",
    defaultName: "chapter_banner",
    nameEn: "Chapter / Location Banner",
    nameZh: "章节标题 / 地点横幅",
    nameJa: "チャプター / 場所バナー",
    descEn: "Centered title banner with chapter label and subtitle.",
    descZh: "居中大标题横幅：章节号、主标题与副标题，适合转场与新章开场。",
    descJa: "中央見出しバナー：章番号・タイトル・サブタイトル表示に最適。",
    modal: false,
    zorder: "70",
    buildNodes() {
      return [
        createWidgetNode("frame", {
          title: "Chapter Card",
          propertiesExpression: 'xalign 0.5\nyalign 0.5\nxsize 760\nysize 220\npadding (36, 28)\nbackground "#0e121ce0"',
          children: [
            createWidgetNode("vbox", {
              title: "Chapter Stack",
              propertiesExpression: "spacing 10\nxalign 0.5",
              children: [
                createWidgetNode("text", {
                  title: "Chapter Tag",
                  text: '_("CHAPTER 01")',
                  propertiesExpression: 'xalign 0.5\nsize 18\ncolor "#f26d5b"',
                }),
                createWidgetNode("text", {
                  title: "Chapter Title",
                  text: '_("Morning at the Rooftop")',
                  propertiesExpression: 'xalign 0.5\nsize 44\ncolor "#ffffff"',
                }),
                createWidgetNode("text", {
                  title: "Subtitle",
                  text: '_("April 12 · Sunny")',
                  propertiesExpression: 'xalign 0.5\nsize 20\ncolor "#94a3b8"',
                }),
              ],
            }),
          ],
        }),
      ];
    },
  },
  {
    id: "quick_bar",
    defaultName: "action_dock",
    nameEn: "Bottom Action Dock",
    nameZh: "底部快捷功能栏",
    nameJa: "下部クイックドック",
    descEn: "Floating horizontal dock for Map, Bag, Bond & Quest buttons.",
    descZh: "屏幕底部悬浮横向功能条：地图、背包、角色、任务四个快捷入口。",
    descJa: "画面下部の横並びバー：マップ・所持品・キャラ・クエストへのショートカット。",
    modal: false,
    zorder: "60",
    buildNodes() {
      return [
        createWidgetNode("frame", {
          title: "Dock Bar",
          propertiesExpression: 'xalign 0.5\nyalign 0.96\nxsize 560\nysize 68\npadding (16, 10)\nbackground "#121724e6"',
          children: [
            createWidgetNode("hbox", {
              title: "Dock Buttons",
              propertiesExpression: "spacing 14\nxalign 0.5",
              children: [
                createWidgetNode("textbutton", {
                  title: "Map",
                  text: '_("Map")',
                  actionKind: "Function",
                  actionArgs: 'renpy.notify, "Map"',
                  propertiesExpression: 'padding (18, 8)\nbackground "#233049e6"',
                }),
                createWidgetNode("textbutton", {
                  title: "Bag",
                  text: '_("Bag")',
                  actionKind: "Function",
                  actionArgs: 'renpy.notify, "Bag"',
                  propertiesExpression: 'padding (18, 8)\nbackground "#233049e6"',
                }),
                createWidgetNode("textbutton", {
                  title: "Bond",
                  text: '_("Bond")',
                  actionKind: "Function",
                  actionArgs: 'renpy.notify, "Bond"',
                  propertiesExpression: 'padding (18, 8)\nbackground "#233049e6"',
                }),
                createWidgetNode("textbutton", {
                  title: "Menu",
                  text: '_("Menu")',
                  actionKind: "ShowMenu",
                  actionArgs: '"preferences"',
                  propertiesExpression: 'padding (18, 8)\nbackground "#233049e6"',
                }),
              ],
            }),
          ],
        }),
      ];
    },
  },
  {
    id: "blank",
    defaultName: "custom_screen",
    nameEn: "Blank Canvas",
    nameZh: "空白画布",
    nameJa: "空白キャンバス",
    descEn: "Empty screen ready for completely custom widgets.",
    descZh: "干净的空白界面，适合完全从零自由摆放控件。",
    descJa: "ゼロから自由にウィジェットを配置できる空白スクリーン。",
    modal: false,
    zorder: "50",
    buildNodes() {
      return [];
    },
  },
];

export function buildScreenFromTemplate(templateId, existingScreens = []) {
  const tpl = CUSTOM_SCREEN_TEMPLATES.find((t) => t.id === templateId) || CUSTOM_SCREEN_TEMPLATES[0];
  const baseName = tpl.defaultName || "custom_screen";
  let name = baseName;
  let counter = 2;
  while ((existingScreens || []).some((s) => s?.name === name)) {
    name = `${baseName}_${counter}`;
    counter += 1;
  }
  return {
    id: makeUid("screen"),
    name,
    parameters: "",
    tag: "",
    modal: Boolean(tpl.modal),
    zorder: tpl.zorder || "50",
    variant: "",
    headStatements: "",
    notes: `Created from template "${tpl.nameEn}" in GUI Studio.`,
    nodes: tpl.buildNodes(),
  };
}
