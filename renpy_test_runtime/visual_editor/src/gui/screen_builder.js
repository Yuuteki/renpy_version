/* Ren'Py Visual Editor — Tier 3 WYSIWYG Custom Screen Builder (Drag, Resize & Live Code) */

import {
  normalizeHexColor,
  quoteRenpyString,
  stripRenpyQuotes,
} from "./gui_state_helpers.js";
import { resolveExtendedGuiMetrics } from "./screen_preview.js";
import { gt } from "./gui_i18n.js";

const CONTAINER_TYPES = new Set(["frame", "window", "vbox", "hbox", "grid", "fixed", "viewport", "button", "if", "elif", "else", "for"]);

export const WIDGET_TOOLBOX = [
  { type: "frame", label: "Frame", labelZh: "边框容器" },
  { type: "window", label: "Window", labelZh: "窗口容器" },
  { type: "vbox", label: "VBox", labelZh: "纵向排列" },
  { type: "hbox", label: "HBox", labelZh: "横向排列" },
  { type: "grid", label: "Grid", labelZh: "网格布局" },
  { type: "fixed", label: "Fixed", labelZh: "自由定位" },
  { type: "viewport", label: "Viewport", labelZh: "滚动视口" },
  { type: "text", label: "Text", labelZh: "文本" },
  { type: "textbutton", label: "TextBtn", labelZh: "文字按钮" },
  { type: "imagebutton", label: "ImgBtn", labelZh: "图片按钮" },
  { type: "add", label: "Image", labelZh: "图片/贴图" },
  { type: "bar", label: "HBar", labelZh: "横向条" },
  { type: "vbar", label: "VBar", labelZh: "纵向条" },
  { type: "input", label: "Input", labelZh: "输入框" },
  { type: "null", label: "Spacer", labelZh: "空白占位" },
];

const ACTION_PRESETS = [
  { value: "none", label: "(None)" },
  { value: "Return", label: "Return()" },
  { value: "Start", label: "Start()" },
  { value: "ShowMenu", label: 'ShowMenu("...")' },
  { value: "Jump", label: 'Jump("...")' },
  { value: "Call", label: 'Call("...")' },
  { value: "SetVariable", label: 'SetVariable("k", v)' },
  { value: "ToggleVariable", label: 'ToggleVariable("k")' },
  { value: "Preference", label: 'Preference("...", "...")' },
  { value: "Play", label: 'Play("sound", "...")' },
  { value: "Function", label: 'Function(renpy.notify, "...")' },
  { value: "Quit", label: "Quit(confirm=False)" },
  { value: "raw", label: "Custom Expression…" },
];

function esc(v) {
  return `${v ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function makeUid(prefix) {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;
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
 * Set or remove a single Ren'Py property line cleanly inside `node.properties`.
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

/**
 * Create a clean default screen node for the WYSIWYG Widget Toolbox.
 */
export function createWidgetNode(type) {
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
    base.propertiesExpression = 'xpos 80\nypos 80\nxsize 380\nysize 220\npadding (20, 16)\nbackground "#141926e6"';
  } else if (type === "window") {
    base.propertiesExpression = 'xpos 60\nypos 60\nxsize 420\nysize 180\npadding (20, 16)\nbackground "#121620e6"';
  } else if (type === "vbox") {
    base.propertiesExpression = "spacing 12";
  } else if (type === "hbox") {
    base.propertiesExpression = "spacing 14";
  } else if (type === "grid") {
    base.gridColumns = "2";
    base.gridRows = "2";
    base.propertiesExpression = "spacing 12";
  } else if (type === "fixed") {
    base.propertiesExpression = "xsize 420\nysize 240";
  } else if (type === "viewport") {
    base.propertiesExpression = 'xsize 420\nysize 240\nscrollbars "vertical"\nmousewheel True';
  } else if (type === "text") {
    base.title = "Label";
    base.text = '_("Custom Label")';
    base.propertiesExpression = 'size 26\ncolor "#f4f6fb"';
  } else if (type === "textbutton") {
    base.title = "Button";
    base.text = '_("Action Button")';
    base.actionKind = "Return";
    base.propertiesExpression = 'padding (16, 10)\nbackground "#263248"';
  } else if (type === "imagebutton") {
    base.title = "Image Button";
    base.displayable = '"gui/button/idle_background.png"';
    base.hoverDisplayable = '"gui/button/hover_background.png"';
    base.actionKind = "Return";
  } else if (type === "add") {
    base.title = "Image";
    base.displayable = '"gui/frame.png"';
    base.propertiesExpression = "xpos 40\nypos 40\nxsize 200\nysize 120";
  } else if (type === "bar") {
    base.title = "Progress Bar";
    base.valueKind = "raw";
    base.valueRaw = "StaticValue(70, 100)";
    base.propertiesExpression = "xsize 240\nysize 24";
  } else if (type === "vbar") {
    base.title = "Vertical Bar";
    base.valueKind = "raw";
    base.valueRaw = "StaticValue(70, 100)";
    base.propertiesExpression = "xsize 24\nysize 180";
  } else if (type === "input") {
    base.title = "Text Input";
    base.propertiesExpression = "xsize 260";
    base.inputLength = "24";
  } else if (type === "null") {
    base.title = "Spacer";
    base.propertiesExpression = "width 24\nheight 24";
  }
  return base;
}

function findNodeWithParent(nodes, targetId, parent = null) {
  for (let i = 0; i < (nodes || []).length; i++) {
    const n = nodes[i];
    if (n.id === targetId) return { node: n, parent, list: nodes, index: i };
    const found = findNodeWithParent(n.children || [], targetId, n);
    if (found) return found;
  }
  return null;
}

function cloneSubtree(node) {
  return {
    ...node,
    id: makeUid("sb_node"),
    children: (node.children || []).map(cloneSubtree),
  };
}

function parsePaddingCss(raw) {
  const s = `${raw || ""}`.trim();
  const nums = (s.match(/-?\d+/g) || []).map(Number);
  if (nums.length === 1) return `${nums[0]}px`;
  if (nums.length === 2) return `${nums[1]}px ${nums[0]}px`;
  if (nums.length >= 4) return `${nums[1]}px ${nums[2]}px ${nums[3]}px ${nums[0]}px`;
  return "";
}

export class ScreenBuilderWorkbench {
  constructor(mountEl, { guiStudio, assetLoader, onChanged }) {
    this.mountEl = mountEl;
    this.guiStudio = guiStudio;
    this.assetLoader = assetLoader;
    this.onChanged = onChanged;

    this.activeScreenId = null;
    this.selectedNodeId = null;
    this.fitScale = 0.5;
    this.stageW = 1280;
    this.stageH = 720;
    this.dragCtx = null;
    this._saveTimer = null;

    this._buildDom();
    this._bindEvents();
    this._resizeObserver = new ResizeObserver(() => this._updateScale());
    this._resizeObserver.observe(this.frameEl);
  }

  _isZh() {
    return (window.visualEditorI18n?.getLocale?.() || "en").startsWith("zh");
  }

  getActiveScreenName() {
    const scr = this._getActiveScreen();
    return scr?.name || "";
  }

  _getScreens() {
    const state = this.guiStudio.getState();
    if (!state) return [];
    if (!state.gui) state.gui = {};
    if (!Array.isArray(state.gui.screens)) state.gui.screens = [];
    return state.gui.screens;
  }

  _getActiveScreen() {
    const list = this._getScreens();
    if (!list.length) return null;
    const found = list.find((s) => s.id === this.activeScreenId);
    if (found) return found;
    this.activeScreenId = list[0].id;
    return list[0];
  }

  _buildDom() {
    this.mountEl.innerHTML = `
      <div class="ve-sb-shell">
        <aside class="ve-sb-left">
          <div class="ve-sb-panel">
            <div class="ve-sb-panel-head">
              <span data-sb-i18n="gui.sb.screens">${gt("gui.sb.screens")}</span>
              <button type="button" id="sbNewScreenBtn" class="primary ve-qt-mini-btn" data-sb-i18n="gui.sb.new_screen">${gt("gui.sb.new_screen")}</button>
            </div>
            <div id="sbScreenList" class="ve-sb-screen-list"></div>
          </div>

          <div class="ve-sb-panel">
            <div class="ve-sb-panel-head">
              <span data-sb-i18n="gui.sb.toolbox">${gt("gui.sb.toolbox")}</span>
            </div>
            <div id="sbToolboxGrid" class="ve-sb-toolbox-grid"></div>
          </div>

          <div class="ve-sb-panel ve-sb-tree-panel">
            <div class="ve-sb-panel-head">
              <span data-sb-i18n="gui.sb.tree">${gt("gui.sb.tree")}</span>
              <div class="ve-sb-tree-tools">
                <button type="button" id="sbMoveUpBtn" class="secondary ve-vc-icon-btn" title="Move Up">↑</button>
                <button type="button" id="sbMoveDownBtn" class="secondary ve-vc-icon-btn" title="Move Down">↓</button>
                <button type="button" id="sbDupNodeBtn" class="secondary ve-vc-icon-btn" title="Duplicate">⧉</button>
                <button type="button" id="sbDelNodeBtn" class="secondary ve-vc-icon-btn ve-vc-del-btn" title="Delete">×</button>
              </div>
            </div>
            <div id="sbNodeTree" class="ve-sb-node-tree"></div>
          </div>
        </aside>

        <div class="ve-sb-center">
          <div class="ve-sb-canvas-header">
            <div class="ve-sb-screen-meta">
              <label><span>screen</span><input id="sbScreenNameInput" type="text" placeholder="custom_hud" /></label>
              <label><span>tag</span><input id="sbScreenTagInput" type="text" placeholder="optional" /></label>
              <label><span>zorder</span><input id="sbScreenZorderInput" type="number" placeholder="0" /></label>
              <label class="ve-qt-check-field"><input id="sbScreenModalCheck" type="checkbox" /><span>modal</span></label>
            </div>
            <button type="button" id="sbDeleteScreenBtn" class="secondary ve-qt-mini-btn ve-vc-del-btn">Delete Screen</button>
          </div>
          <div class="ve-vc-frame ve-sb-frame" id="sbStageFrame">
            <div class="ve-vc-canvas ve-sb-canvas" id="sbStageCanvas"></div>
          </div>
        </div>

        <aside class="ve-sb-right">
          <div class="ve-vc-col-head" data-sb-i18n="gui.sb.inspector">${gt("gui.sb.inspector")}</div>
          <div id="sbInspectorBody" class="ve-sb-inspector-body"></div>
          <details class="ve-sb-code-details" open>
            <summary data-sb-i18n="gui.sb.code">${gt("gui.sb.code")}</summary>
            <pre id="sbCodePreview" class="ve-sb-code-pre"></pre>
          </details>
        </aside>
      </div>
    `;

    this.screenListEl = this.mountEl.querySelector("#sbScreenList");
    this.toolboxGridEl = this.mountEl.querySelector("#sbToolboxGrid");
    this.nodeTreeEl = this.mountEl.querySelector("#sbNodeTree");
    this.frameEl = this.mountEl.querySelector("#sbStageFrame");
    this.canvasEl = this.mountEl.querySelector("#sbStageCanvas");
    this.inspectorBodyEl = this.mountEl.querySelector("#sbInspectorBody");
    this.codePreviewEl = this.mountEl.querySelector("#sbCodePreview");

    this.screenNameInput = this.mountEl.querySelector("#sbScreenNameInput");
    this.screenTagInput = this.mountEl.querySelector("#sbScreenTagInput");
    this.screenZorderInput = this.mountEl.querySelector("#sbScreenZorderInput");
    this.screenModalCheck = this.mountEl.querySelector("#sbScreenModalCheck");
  }

  _bindEvents() {
    this.mountEl.querySelector("#sbNewScreenBtn").addEventListener("click", () => this._createCustomScreen());
    this.mountEl.querySelector("#sbDeleteScreenBtn").addEventListener("click", () => this._deleteActiveScreen());
    this.mountEl.querySelector("#sbMoveUpBtn").addEventListener("click", () => this._moveSelectedNode(-1));
    this.mountEl.querySelector("#sbMoveDownBtn").addEventListener("click", () => this._moveSelectedNode(1));
    this.mountEl.querySelector("#sbDupNodeBtn").addEventListener("click", () => this._duplicateSelectedNode());
    this.mountEl.querySelector("#sbDelNodeBtn").addEventListener("click", () => this._deleteSelectedNode());

    const bindHeader = (el, key, isBool = false) => {
      el.addEventListener(isBool ? "change" : "input", () => {
        const scr = this._getActiveScreen();
        if (!scr) return;
        scr[key] = isBool ? el.checked : el.value.trim();
        this._queueSave(`Updated screen ${scr.name}.`);
        this._renderScreenList();
        this._renderCodePreview();
      });
    };
    bindHeader(this.screenNameInput, "name");
    bindHeader(this.screenTagInput, "tag");
    bindHeader(this.screenZorderInput, "zorder");
    bindHeader(this.screenModalCheck, "modal", true);

    window.addEventListener("pointermove", (e) => this._handlePointerMove(e));
    window.addEventListener("pointerup", () => this._handlePointerUp());
  }

  _queueSave(message) {
    this.renderCanvas();
    this._renderCodePreview();
    this.onChanged?.();
    window.clearTimeout(this._saveTimer);
    this._saveTimer = window.setTimeout(() => {
      this.guiStudio.saveProjectState(message);
    }, 180);
  }

  _updateScale() {
    const rect = this.frameEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    this.fitScale = Math.max(0.05, Math.min(rect.width / this.stageW, rect.height / this.stageH));
    this.canvasEl.style.width = `${this.stageW}px`;
    this.canvasEl.style.height = `${this.stageH}px`;
    this.canvasEl.style.transform = `translate(-50%, -50%) scale(${this.fitScale})`;
  }

  _createCustomScreen() {
    const list = this._getScreens();
    let idx = list.length + 1;
    let name = `custom_screen_${idx}`;
    while (list.some((s) => s.name === name)) {
      idx += 1;
      name = `custom_screen_${idx}`;
    }
    const frameNode = createWidgetNode("frame");
    frameNode.title = "Main Card";
    const vboxNode = createWidgetNode("vbox");
    vboxNode.title = "Card Stack";
    const titleNode = createWidgetNode("text");
    titleNode.title = "Title";
    titleNode.text = '_("Status Panel")';
    const barNode = createWidgetNode("bar");
    barNode.title = "HP Bar";
    const btnNode = createWidgetNode("textbutton");
    btnNode.title = "Close";
    btnNode.text = '_("Close")';
    btnNode.actionKind = "Return";

    vboxNode.children = [titleNode, barNode, btnNode];
    frameNode.children = [vboxNode];

    const newScr = {
      id: makeUid("screen"),
      name,
      parameters: "",
      tag: "",
      modal: false,
      zorder: "50",
      variant: "",
      headStatements: "",
      notes: "Created in WYSIWYG Screen Builder.",
      nodes: [frameNode],
    };
    list.push(newScr);
    this.activeScreenId = newScr.id;
    this.selectedNodeId = frameNode.id;
    this.guiStudio.saveProjectState(`Created screen ${name}.`);
    this.render();
    this.onChanged?.();
  }

  _deleteActiveScreen() {
    const list = this._getScreens();
    const idx = list.findIndex((s) => s.id === this.activeScreenId);
    if (idx < 0) return;
    const removed = list.splice(idx, 1)[0];
    this.activeScreenId = list[Math.max(0, idx - 1)]?.id || null;
    this.selectedNodeId = null;
    this.guiStudio.saveProjectState(`Deleted screen ${removed.name}.`);
    this.render();
    this.onChanged?.();
  }

  _addWidget(type) {
    let scr = this._getActiveScreen();
    if (!scr) {
      this._createCustomScreen();
      scr = this._getActiveScreen();
    }
    if (!scr) return;
    const node = createWidgetNode(type);
    const sel = this.selectedNodeId ? findNodeWithParent(scr.nodes, this.selectedNodeId) : null;
    if (sel && CONTAINER_TYPES.has(sel.node.type)) {
      if (!Array.isArray(sel.node.children)) sel.node.children = [];
      sel.node.children.push(node);
    } else if (sel && sel.list) {
      sel.list.splice(sel.index + 1, 0, node);
    } else {
      scr.nodes.push(node);
    }
    this.selectedNodeId = node.id;
    this.guiStudio.saveProjectState(`Added ${type} to screen ${scr.name}.`);
    this.render();
    this.onChanged?.();
  }

  _moveSelectedNode(dir) {
    const scr = this._getActiveScreen();
    if (!scr || !this.selectedNodeId) return;
    const found = findNodeWithParent(scr.nodes, this.selectedNodeId);
    if (!found) return;
    const target = found.index + dir;
    if (target < 0 || target >= found.list.length) return;
    const [item] = found.list.splice(found.index, 1);
    found.list.splice(target, 0, item);
    this.guiStudio.saveProjectState("Reordered screen widget.");
    this.render();
  }

  _duplicateSelectedNode() {
    const scr = this._getActiveScreen();
    if (!scr || !this.selectedNodeId) return;
    const found = findNodeWithParent(scr.nodes, this.selectedNodeId);
    if (!found) return;
    const copy = cloneSubtree(found.node);
    found.list.splice(found.index + 1, 0, copy);
    this.selectedNodeId = copy.id;
    this.guiStudio.saveProjectState("Duplicated screen widget.");
    this.render();
  }

  _deleteSelectedNode() {
    const scr = this._getActiveScreen();
    if (!scr || !this.selectedNodeId) return;
    const found = findNodeWithParent(scr.nodes, this.selectedNodeId);
    if (!found) return;
    found.list.splice(found.index, 1);
    this.selectedNodeId = found.parent?.id || scr.nodes[0]?.id || null;
    this.guiStudio.saveProjectState("Deleted screen widget.");
    this.render();
  }

  render() {
    const state = this.guiStudio.getState();
    if (!state) return;

    this.mountEl.querySelectorAll("[data-sb-i18n]").forEach((el) => {
      el.textContent = gt(el.dataset.sbI18n);
    });

    const isZh = this._isZh();
    this.toolboxGridEl.innerHTML = WIDGET_TOOLBOX.map((w) => `
      <button type="button" class="ve-sb-tool-btn" data-sb-add="${w.type}">
        <span>${isZh ? w.labelZh : w.label}</span>
        <code>${w.type}</code>
      </button>
    `).join("");

    this.toolboxGridEl.querySelectorAll("[data-sb-add]").forEach((btn) => {
      btn.addEventListener("click", () => this._addWidget(btn.dataset.sbAdd));
    });

    this._renderScreenList();
    const scr = this._getActiveScreen();
    if (scr) {
      this.screenNameInput.value = scr.name || "";
      this.screenTagInput.value = scr.tag || "";
      this.screenZorderInput.value = scr.zorder || "";
      this.screenModalCheck.checked = Boolean(scr.modal);
      if (this.selectedNodeId && !findNodeWithParent(scr.nodes, this.selectedNodeId)) {
        this.selectedNodeId = scr.nodes[0]?.id || null;
      }
      if (!this.selectedNodeId && scr.nodes.length) {
        this.selectedNodeId = scr.nodes[0].id;
      }
    } else {
      this.screenNameInput.value = "";
      this.screenTagInput.value = "";
      this.screenZorderInput.value = "";
      this.screenModalCheck.checked = false;
      this.selectedNodeId = null;
    }

    this._renderNodeTree();
    this.renderCanvas();
    this._renderInspector();
    this._renderCodePreview();
  }

  _renderScreenList() {
    const list = this._getScreens();
    if (!list.length) {
      this.screenListEl.innerHTML = `<div class="ve-sb-empty-mini">${gt("gui.sb.empty")}</div>`;
      return;
    }
    this.screenListEl.innerHTML = list.map((s) => `
      <button type="button" class="ve-vc-layer-btn ${s.id === this.activeScreenId ? "is-active" : ""}" data-sb-screen-id="${s.id}">
        <span>screen ${esc(s.name)}</span>
        <code>${(s.nodes || []).length}</code>
      </button>
    `).join("");
    this.screenListEl.querySelectorAll("[data-sb-screen-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeScreenId = btn.dataset.sbScreenId;
        this.selectedNodeId = null;
        this.render();
      });
    });
  }

  _renderNodeTree() {
    const scr = this._getActiveScreen();
    if (!scr || !(scr.nodes || []).length) {
      this.nodeTreeEl.innerHTML = `<div class="ve-sb-empty-mini">—</div>`;
      return;
    }
    const rows = [];
    const walk = (nodes, depth) => {
      (nodes || []).forEach((n) => {
        rows.push(`
          <button type="button" class="ve-sb-tree-row ${n.id === this.selectedNodeId ? "is-active" : ""}" data-sb-node-id="${n.id}" style="padding-left:${10 + depth * 14}px;">
            <span class="ve-sb-node-tag">${esc(n.type)}</span>
            <span class="ve-sb-node-name">${esc(n.title || stripRenpyQuotes(n.text) || n.style || n.type)}</span>
          </button>
        `);
        if (Array.isArray(n.children) && n.children.length) {
          walk(n.children, depth + 1);
        }
      });
    };
    walk(scr.nodes, 0);
    this.nodeTreeEl.innerHTML = rows.join("");
    this.nodeTreeEl.querySelectorAll("[data-sb-node-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selectedNodeId = btn.dataset.sbNodeId;
        this._renderNodeTree();
        this.renderCanvas();
        this._renderInspector();
      });
    });
  }

  _resolveDisplayableUrl(expr) {
    const clean = stripRenpyQuotes(expr);
    if (!clean || clean.startsWith("#")) return "";
    const meta = this.assetLoader?.findImageMeta?.(clean);
    return meta ? this.assetLoader.buildProjectFileUrl(meta.path) : "";
  }

  _renderNodeMarkup(node, m, inFlow = false) {
    const props = parseNodeProperties(node.propertiesExpression);
    const isSel = node.id === this.selectedNodeId;
    const styleParts = [];

    const hasAbsPos = props.xpos !== undefined || props.ypos !== undefined || props.xalign !== undefined || props.yalign !== undefined;
    if (!inFlow || hasAbsPos) {
      styleParts.push("position:absolute;");
      if (props.xpos !== undefined) {
        const x = Number(props.xpos);
        if (Number.isFinite(x)) styleParts.push(`left:${x <= 1 && x > 0 && `${props.xpos}`.includes(".") ? `${x * 100}%` : `${x}px`};`);
      } else if (props.xalign !== undefined) {
        const xa = Number(props.xalign);
        if (Number.isFinite(xa)) styleParts.push(`left:${xa * 100}%;transform:translateX(-${xa * 100}%);`);
      }
      if (props.ypos !== undefined) {
        const y = Number(props.ypos);
        if (Number.isFinite(y)) styleParts.push(`top:${y <= 1 && y > 0 && `${props.ypos}`.includes(".") ? `${y * 100}%` : `${y}px`};`);
      } else if (props.yalign !== undefined) {
        const ya = Number(props.yalign);
        if (Number.isFinite(ya)) styleParts.push(`top:${ya * 100}%;`);
      }
    } else {
      styleParts.push("position:relative;");
    }

    if (props.xsize) styleParts.push(`width:${Number(props.xsize) || 120}px;`);
    if (props.ysize) styleParts.push(`height:${Number(props.ysize) || 40}px;`);
    if (props.width) styleParts.push(`width:${Number(props.width) || 20}px;`);
    if (props.height) styleParts.push(`height:${Number(props.height) || 20}px;`);
    if (props.padding) {
      const padCss = parsePaddingCss(props.padding);
      if (padCss) styleParts.push(`padding:${padCss};`);
    }
    if (props.alpha !== undefined) styleParts.push(`opacity:${Number(props.alpha) || 1};`);

    const bgRaw = props.background ? stripRenpyQuotes(props.background) : "";
    if (bgRaw) {
      if (bgRaw.startsWith("#")) {
        styleParts.push(`background:${bgRaw};`);
      } else {
        const bgUrl = this._resolveDisplayableUrl(bgRaw);
        if (bgUrl) styleParts.push(`background-image:url("${bgUrl}");background-size:100% 100%;`);
      }
    }

    const textColor = props.color ? normalizeHexColor(props.color, m.textColor) : m.textColor;
    const fontSize = Number(props.size) || m.interfaceTextSize || 24;
    const uiFont = m.interfaceFontFamily ? `"${m.interfaceFontFamily}", var(--font-sans)` : "var(--font-sans)";

    let innerHtml = "";
    const childrenInFlow = node.type === "vbox" || node.type === "hbox" || node.type === "grid" || node.type === "frame" || node.type === "window";

    if (node.type === "vbox") {
      styleParts.push(`display:flex;flex-direction:column;gap:${Number(props.spacing) || 8}px;`);
    } else if (node.type === "hbox") {
      styleParts.push(`display:flex;flex-direction:row;align-items:center;gap:${Number(props.spacing) || 8}px;`);
    } else if (node.type === "grid") {
      const cols = Math.max(1, Number(node.gridColumns) || 2);
      styleParts.push(`display:grid;grid-template-columns:repeat(${cols}, minmax(40px, 1fr));gap:${Number(props.spacing) || 8}px;`);
    } else if (node.type === "frame" || node.type === "window") {
      if (!bgRaw) {
        styleParts.push(m.frameBgUrl
          ? `background-image:url("${m.frameBgUrl}");background-size:100% 100%;`
          : `background:rgba(16, 20, 30, 0.88);border:1px solid rgba(255,255,255,0.16);border-radius:8px;`);
      }
      if (!props.padding) styleParts.push("padding:16px;");
    } else if (node.type === "viewport") {
      styleParts.push("overflow:auto;border:1px dashed rgba(255,255,255,0.25);background:rgba(10,14,22,0.45);");
    } else if (node.type === "text") {
      styleParts.push(`font-family:${uiFont};font-size:${fontSize}px;color:${esc(textColor)};white-space:pre-wrap;`);
      innerHtml = esc(stripRenpyQuotes(node.text) || node.title || "Text");
    } else if (node.type === "textbutton") {
      styleParts.push(`font-family:${uiFont};font-size:${fontSize}px;color:${esc(props.color ? textColor : m.accentColor)};border-radius:6px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;`);
      if (!bgRaw) styleParts.push("background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.18);");
      if (!props.padding) styleParts.push("padding:8px 16px;");
      innerHtml = esc(stripRenpyQuotes(node.text) || node.title || "Button");
    } else if (node.type === "imagebutton" || node.type === "add") {
      const url = this._resolveDisplayableUrl(node.displayable);
      if (url) {
        innerHtml = `<img src="${url}" alt="" draggable="false" style="width:100%;height:100%;object-fit:contain;display:block;" />`;
      } else {
        styleParts.push("background:rgba(242,109,91,0.14);border:1px dashed rgba(242,109,91,0.6);min-width:80px;min-height:44px;display:flex;align-items:center;justify-content:center;font-size:13px;color:#ffd0c9;");
        innerHtml = esc(stripRenpyQuotes(node.displayable) || node.type);
      }
    } else if (node.type === "bar") {
      styleParts.push(`background:${esc(m.mutedColor)};border-radius:999px;overflow:hidden;min-width:120px;min-height:14px;`);
      innerHtml = `<div style="width:68%;height:100%;background:${esc(m.accentColor)};"></div>`;
    } else if (node.type === "vbar") {
      styleParts.push(`background:${esc(m.mutedColor)};border-radius:999px;overflow:hidden;min-width:14px;min-height:100px;display:flex;align-items:flex-end;`);
      innerHtml = `<div style="width:100%;height:68%;background:${esc(m.accentColor)};"></div>`;
    } else if (node.type === "input") {
      styleParts.push(`border:1px solid ${esc(m.accentColor)};background:rgba(8,10,16,0.75);padding:8px 12px;border-radius:4px;font-family:${uiFont};font-size:${fontSize}px;color:${esc(m.textColor)};min-width:160px;`);
      innerHtml = `<span style="opacity:0.65;">Input text…|</span>`;
    } else if (node.type === "null") {
      styleParts.push("border:1px dashed rgba(255,255,255,0.2);min-width:16px;min-height:16px;");
    }

    const childHtml = (node.children || []).map((ch) => this._renderNodeMarkup(ch, m, childrenInFlow)).join("");
    const handles = isSel
      ? `<div class="ve-vc-resize-handle ve-vc-handle-e" data-sb-resize="w"></div><div class="ve-vc-resize-handle ve-vc-handle-s" data-sb-resize="h"></div>`
      : "";

    return `<div class="ve-sb-widget ${isSel ? "is-selected" : ""}" data-sb-widget-id="${node.id}" style="${styleParts.join("")}">${innerHtml}${childHtml}${handles}</div>`;
  }

  renderCanvas() {
    const state = this.guiStudio.getState();
    if (!state) return;
    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    this.stageW = m.W;
    this.stageH = m.H;
    this._updateScale();

    const scr = this._getActiveScreen();
    const bgStyle = m.gameMenuBgUrl
      ? `background-image:url("${m.gameMenuBgUrl}");background-size:cover;background-position:center;`
      : "background:radial-gradient(circle at 50% 25%, #20283a 0%, #10141e 72%, #0a0d14 100%);";

    if (!scr) {
      this.canvasEl.innerHTML = `<div class="ve-gui-screen-bg" style="${bgStyle}"></div><div class="ve-sb-canvas-empty">${gt("gui.sb.empty")}</div>`;
      return;
    }

    const nodesHtml = (scr.nodes || []).map((n) => this._renderNodeMarkup(n, m, false)).join("");
    this.canvasEl.innerHTML = `<div class="ve-gui-screen-bg" style="${bgStyle}"></div>${nodesHtml}`;

    this.canvasEl.querySelectorAll("[data-sb-widget-id]").forEach((el) => {
      el.addEventListener("pointerdown", (e) => {
        const resizeDir = e.target.closest("[data-sb-resize]")?.dataset?.sbResize;
        e.stopPropagation();
        const nodeId = el.dataset.sbWidgetId;
        const scrNow = this._getActiveScreen();
        const found = findNodeWithParent(scrNow?.nodes || [], nodeId);
        if (!found) return;
        const wasSel = this.selectedNodeId === nodeId;
        this.selectedNodeId = nodeId;
        if (!wasSel) {
          this._renderNodeTree();
          this._renderInspector();
          this.renderCanvas();
        }
        const props = parseNodeProperties(found.node.propertiesExpression);
        const rect = el.getBoundingClientRect();
        this.dragCtx = {
          mode: resizeDir ? `resize-${resizeDir}` : "move",
          node: found.node,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startX: Number(props.xpos) || Math.round(el.offsetLeft || 0),
          startY: Number(props.ypos) || Math.round(el.offsetTop || 0),
          startW: Number(props.xsize) || Math.round(rect.width / this.fitScale),
          startH: Number(props.ysize) || Math.round(rect.height / this.fitScale),
        };
      });
    });
  }

  _handlePointerMove(e) {
    if (!this.dragCtx) return;
    const dx = (e.clientX - this.dragCtx.startClientX) / this.fitScale;
    const dy = (e.clientY - this.dragCtx.startClientY) / this.fitScale;
    const { mode, node, startX, startY, startW, startH } = this.dragCtx;

    if (mode === "move") {
      if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
      node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "xpos", `${Math.round(startX + dx)}`);
      node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "ypos", `${Math.round(startY + dy)}`);
    } else if (mode === "resize-w") {
      const nextW = Math.max(24, Math.min(this.stageW, Math.round(startW + dx)));
      node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "xsize", `${nextW}`);
    } else if (mode === "resize-h") {
      const nextH = Math.max(20, Math.min(this.stageH, Math.round(startH + dy)));
      node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "ysize", `${nextH}`);
    }

    this.renderCanvas();
    this._renderCodePreview();
  }

  _handlePointerUp() {
    if (!this.dragCtx) return;
    this.dragCtx = null;
    this._renderInspector();
    this.guiStudio.saveProjectState("Updated widget position/size in Screen Builder.");
    this.onChanged?.();
  }

  _renderInspector() {
    const scr = this._getActiveScreen();
    const found = scr && this.selectedNodeId ? findNodeWithParent(scr.nodes, this.selectedNodeId) : null;
    if (!found) {
      this.inspectorBodyEl.innerHTML = `<div class="ve-sb-empty-mini">${gt("gui.sb.empty")}</div>`;
      return;
    }
    const n = found.node;
    const props = parseNodeProperties(n.propertiesExpression);
    const images = this.assetLoader?.images || [];
    const bgClean = stripRenpyQuotes(props.background || "");
    const bgHex = bgClean.startsWith("#") ? normalizeHexColor(bgClean, "#141926") : "#141926";
    const colorHex = normalizeHexColor(props.color, "#ffffff");
    const showText = ["text", "textbutton", "label"].includes(n.type);
    const showDisp = ["add", "imagebutton"].includes(n.type);
    const showAction = ["textbutton", "imagebutton", "button", "hotspot", "key", "timer"].includes(n.type);
    const showGrid = n.type === "grid";

    this.inspectorBodyEl.innerHTML = `
      <div class="ve-vc-insp-title">${esc(n.type)} · ${esc(n.title || n.id)}</div>
      <div class="ve-qt-grid-2">
        <label class="ve-qt-field"><span>Title</span><input id="sbPropTitle" type="text" value="${esc(n.title || "")}" /></label>
        <label class="ve-qt-field"><span>Style</span><input id="sbPropStyle" type="text" value="${esc(n.style || "")}" placeholder="optional" /></label>
      </div>

      ${showText ? `
        <label class="ve-qt-field">
          <span>Text / Label</span>
          <input id="sbPropText" type="text" value="${esc(n.text || "")}" placeholder='_("Hello")' />
        </label>
      ` : ""}

      ${showDisp ? `
        <label class="ve-qt-field">
          <span>Displayable / Image</span>
          <input id="sbPropDisp" type="text" value="${esc(n.displayable || "")}" placeholder='"gui/frame.png"' />
        </label>
        <label class="ve-qt-field">
          <span>Pick Project Image</span>
          <select id="sbPropDispPick">
            <option value="">— choose from game/ —</option>
            ${images.slice(0, 80).map((img) => `<option value="${esc(img.path)}" ${stripRenpyQuotes(n.displayable) === img.path ? "selected" : ""}>${esc(img.path)}</option>`).join("")}
          </select>
        </label>
        ${n.type === "imagebutton" ? `
          <label class="ve-qt-field">
            <span>Hover Image</span>
            <input id="sbPropHoverDisp" type="text" value="${esc(n.hoverDisplayable || "")}" placeholder='"gui/button/hover_background.png"' />
          </label>
        ` : ""}
      ` : ""}

      ${showGrid ? `
        <div class="ve-qt-grid-2">
          <label class="ve-qt-field"><span>Columns</span><input id="sbPropCols" type="number" min="1" max="12" value="${esc(n.gridColumns || "2")}" /></label>
          <label class="ve-qt-field"><span>Rows</span><input id="sbPropRows" type="number" min="1" max="12" value="${esc(n.gridRows || "2")}" /></label>
        </div>
      ` : ""}

      <div class="ve-qt-grid-2">
        <label class="ve-qt-field"><span>xpos</span><input data-sb-pkey="xpos" type="text" value="${esc(props.xpos || "")}" placeholder="auto" /></label>
        <label class="ve-qt-field"><span>ypos</span><input data-sb-pkey="ypos" type="text" value="${esc(props.ypos || "")}" placeholder="auto" /></label>
        <label class="ve-qt-field"><span>xsize</span><input data-sb-pkey="xsize" type="text" value="${esc(props.xsize || "")}" placeholder="auto" /></label>
        <label class="ve-qt-field"><span>ysize</span><input data-sb-pkey="ysize" type="text" value="${esc(props.ysize || "")}" placeholder="auto" /></label>
        <label class="ve-qt-field"><span>spacing</span><input data-sb-pkey="spacing" type="text" value="${esc(props.spacing || "")}" placeholder="0" /></label>
        <label class="ve-qt-field"><span>padding</span><input data-sb-pkey="padding" type="text" value="${esc(props.padding || "")}" placeholder="(16, 12)" /></label>
      </div>

      <div class="ve-vc-color-pair">
        <label class="ve-qt-color-item">
          <span>Background</span>
          <div class="ve-qt-color-row">
            <input id="sbBgColorPicker" type="color" value="${bgHex}" />
            <input id="sbBgRawInput" type="text" value="${esc(props.background || "")}" placeholder='"#141926e6"' spellcheck="false" />
          </div>
        </label>
        <label class="ve-qt-color-item">
          <span>Text Color / Size</span>
          <div class="ve-qt-color-row">
            <input id="sbTextColorPicker" type="color" value="${colorHex}" />
            <input data-sb-pkey="size" type="number" min="10" max="120" value="${esc(props.size || "")}" placeholder="24" />
          </div>
        </label>
      </div>

      ${showAction ? `
        <div class="ve-sb-action-box">
          <div class="ve-qt-grid-2">
            <label class="ve-qt-field">
              <span>Action</span>
              <select id="sbActionKind">
                ${ACTION_PRESETS.map((a) => `<option value="${a.value}" ${(n.actionKind || "") === a.value ? "selected" : ""}>${a.label}</option>`).join("")}
              </select>
            </label>
            <label class="ve-qt-field">
              <span>Action Args</span>
              <input id="sbActionArgs" type="text" value="${esc(n.actionArgs || "")}" placeholder='"preferences"' spellcheck="false" />
            </label>
          </div>
          ${n.actionKind === "raw" ? `
            <label class="ve-qt-field">
              <span>Raw Action Expression</span>
              <input id="sbActionRaw" type="text" value="${esc(n.actionRaw || "")}" placeholder='[SetVariable("x", 1), Return()]' spellcheck="false" />
            </label>
          ` : ""}
        </div>
      ` : ""}

      <label class="ve-qt-field">
        <span>Extra Properties (Ren'Py Screen Language)</span>
        <textarea id="sbRawProps" rows="3" spellcheck="false">${esc(n.propertiesExpression || "")}</textarea>
      </label>
    `;

    const bindDirect = (sel, field) => {
      this.inspectorBodyEl.querySelector(sel)?.addEventListener("input", (e) => {
        n[field] = e.target.value;
        this._renderNodeTree();
        this._queueSave(`Updated ${field}.`);
      });
    };
    bindDirect("#sbPropTitle", "title");
    bindDirect("#sbPropStyle", "style");
    bindDirect("#sbPropText", "text");
    bindDirect("#sbPropDisp", "displayable");
    bindDirect("#sbPropHoverDisp", "hoverDisplayable");
    bindDirect("#sbPropCols", "gridColumns");
    bindDirect("#sbPropRows", "gridRows");
    bindDirect("#sbActionArgs", "actionArgs");
    bindDirect("#sbActionRaw", "actionRaw");

    this.inspectorBodyEl.querySelector("#sbPropDispPick")?.addEventListener("change", (e) => {
      if (!e.target.value) return;
      n.displayable = quoteRenpyString(e.target.value);
      const dispIn = this.inspectorBodyEl.querySelector("#sbPropDisp");
      if (dispIn) dispIn.value = n.displayable;
      this._queueSave("Selected displayable image.");
    });

    this.inspectorBodyEl.querySelector("#sbActionKind")?.addEventListener("change", (e) => {
      n.actionKind = e.target.value;
      this._renderInspector();
      this._queueSave("Updated widget action.");
    });

    const syncRawPropsTextarea = () => {
      const ta = this.inspectorBodyEl.querySelector("#sbRawProps");
      if (ta) ta.value = n.propertiesExpression || "";
    };

    this.inspectorBodyEl.querySelectorAll("[data-sb-pkey]").forEach((inp) => {
      inp.addEventListener("input", () => {
        n.propertiesExpression = setNodePropertyLine(n.propertiesExpression, inp.dataset.sbPkey, inp.value);
        syncRawPropsTextarea();
        this._queueSave(`Updated ${inp.dataset.sbPkey}.`);
      });
    });

    this.inspectorBodyEl.querySelector("#sbBgColorPicker")?.addEventListener("input", (e) => {
      const val = `"${e.target.value}e6"`;
      n.propertiesExpression = setNodePropertyLine(n.propertiesExpression, "background", val);
      const rawBg = this.inspectorBodyEl.querySelector("#sbBgRawInput");
      if (rawBg) rawBg.value = val;
      syncRawPropsTextarea();
      this._queueSave("Updated widget background.");
    });
    this.inspectorBodyEl.querySelector("#sbBgRawInput")?.addEventListener("change", (e) => {
      n.propertiesExpression = setNodePropertyLine(n.propertiesExpression, "background", e.target.value);
      syncRawPropsTextarea();
      this._queueSave("Updated widget background.");
    });

    this.inspectorBodyEl.querySelector("#sbTextColorPicker")?.addEventListener("input", (e) => {
      n.propertiesExpression = setNodePropertyLine(n.propertiesExpression, "color", quoteRenpyString(e.target.value));
      syncRawPropsTextarea();
      this._queueSave("Updated widget color.");
    });

    this.inspectorBodyEl.querySelector("#sbRawProps")?.addEventListener("input", (e) => {
      n.propertiesExpression = e.target.value;
      this._queueSave("Updated widget properties.");
    });
  }

  _renderCodePreview() {
    const scr = this._getActiveScreen();
    if (!scr) {
      this.codePreviewEl.textContent = "# No screen selected.";
      return;
    }
    this.codePreviewEl.textContent = this.guiStudio.formatGuiScreenCode?.(scr) || "";
  }
}
