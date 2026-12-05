/* Ren'Py Visual Editor — Unified Single-Canvas 3-Column GUI Studio */

import {
  ensureVisualMeta,
  getGuiVarRaw,
  getNavigationConfig,
  quoteRenpyString,
  readFileAsBase64,
  saveNavigationConfig,
  setGuiStyleProp,
  setGuiVarRaw,
  stripRenpyQuotes,
} from "./gui_state_helpers.js";
import {
  getScreenElements,
  renderGuiScreenMarkup,
  resolveExtendedGuiMetrics,
} from "./screen_preview.js";
import {
  ACTION_PRESETS,
  CONTAINER_TYPES,
  CUSTOM_SCREEN_TEMPLATES,
  MORE_WIDGET_TOOLS,
  PRIMARY_WIDGET_TOOLS,
  buildScreenFromTemplate,
  cloneSubtree,
  createWidgetNode,
  findNodeWithParent,
  formatHexWithAlpha,
  formatPaddingTuple,
  isFlowChild,
  isLocalizedLiteralText,
  parseHexWithAlpha,
  parseNodeProperties,
  parsePaddingTuple,
  removeNodePropertyLines,
  setNodePropertyLine,
  toRenpyDisplayText,
} from "./screen_templates.js";
import { renderArtworkLibraryPanel, renderGlobalThemePanel } from "./theme_and_artwork_panels.js";
import { renderOfficialElementInspector } from "./official_props_panel.js";
import { gt } from "./gui_i18n.js";

const OFFICIAL_SCREENS = [
  { id: "say", i18n: "gui.vc.screen.say" },
  { id: "main_menu", i18n: "gui.vc.screen.main_menu" },
  { id: "choice", i18n: "gui.vc.screen.choice" },
  { id: "quick_menu", i18n: "gui.vc.screen.quick_menu" },
  { id: "save", i18n: "gui.vc.screen.save" },
  { id: "preferences", i18n: "gui.vc.screen.preferences" },
  { id: "history", i18n: "gui.vc.screen.history" },
  { id: "confirm", i18n: "gui.vc.screen.confirm" },
  { id: "skip_notify", i18n: "gui.vc.screen.skip_notify" },
  { id: "nvl", i18n: "gui.vc.screen.nvl" },
];

const MANAGED_OFFICIAL_SCREEN_NAMES = new Set(["navigation", "quick_menu"]);

const WIDGET_STATES = [
  { id: "idle", i18n: "gui.vc.state.idle" },
  { id: "hover", i18n: "gui.vc.state.hover" },
  { id: "selected", i18n: "gui.vc.state.selected" },
  { id: "insensitive", i18n: "gui.vc.state.insensitive" },
];

function esc(v) {
  return `${v ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function parsePaddingCss(raw) {
  const nums = (`${raw || ""}`.match(/-?\d+/g) || []).map(Number);
  if (nums.length === 1) return `${nums[0]}px`;
  if (nums.length === 2) return `${nums[1]}px ${nums[0]}px`;
  if (nums.length >= 4) return `${nums[1]}px ${nums[2]}px ${nums[3]}px ${nums[0]}px`;
  return "";
}

export class UnifiedGuiStudio {
  constructor(mountEl, { guiStudio, assetLoader, nineSliceModal, modalHost }) {
    this.mountEl = mountEl;
    this.guiStudio = guiStudio;
    this.assetLoader = assetLoader;
    this.nineSliceModal = nineSliceModal;
    this.modalHost = modalHost || document.body;

    // Unified selection state
    this.mode = "official"; // "official" | "custom"
    this.activeOfficialScreen = "say";
    this.activeCustomScreenId = null;
    this.selectedOfficialElId = "textbox";
    this.selectedCustomNodeId = null;

    // Right panel & canvas toggles
    this.rightTab = "props"; // "props" | "theme" | "artwork"
    this.activeArtCat = "bg";
    this.widgetState = "idle";
    this.showBoxModel = true;
    this.snapEnabled = true;

    // Stage geometry & interaction
    this.stageW = 1280;
    this.stageH = 720;
    this.fitScale = 0.5;
    this.dragCtx = null;
    this.snapGuides = { x: null, y: null };
    this._saveTimer = null;
    this._cacheBust = Date.now();
    this._pendingArtworkPath = "";

    // Undo/Redo stacks per custom screen id
    this._historyByScreen = new Map();

    this._buildDom();
    this._buildOverlays();
    this._bindGlobalEvents();
    this._resizeObserver = new ResizeObserver(() => this._updateScale());
    this._resizeObserver.observe(this.frameEl);
  }

  isZh() {
    return (window.visualEditorI18n?.getLocale?.() || "en").startsWith("zh");
  }

  isJa() {
    return (window.visualEditorI18n?.getLocale?.() || "en") === "ja";
  }

  _tr(zh, ja, en) {
    if (this.isZh()) return zh;
    if (this.isJa()) return ja;
    return en;
  }

  _pickLabel(item) {
    if (this.isZh() && item.labelZh) return item.labelZh;
    if (this.isJa() && item.labelJa) return item.labelJa;
    return item.label;
  }

  getActivePreviewTarget() {
    if (this.mode === "custom") {
      return this._getActiveCustomScreen()?.name || "say";
    }
    return this.activeOfficialScreen;
  }

  selectOfficialScreen(screenId) {
    if (!OFFICIAL_SCREENS.some((s) => s.id === screenId)) return;
    this.mode = "official";
    this.activeOfficialScreen = screenId;
    const state = this.guiStudio.getState();
    if (state) {
      const m = resolveExtendedGuiMetrics(state, this.assetLoader);
      const els = getScreenElements(screenId, m);
      this.selectedOfficialElId = els[0]?.id || null;
    }
    this.rightTab = "props";
    this.render();
  }

  selectCustomScreen(screenId) {
    const scr = this._getCustomScreens().find((s) => s.id === screenId);
    if (!scr) return;
    this.mode = "custom";
    this.activeCustomScreenId = scr.id;
    this.selectedCustomNodeId = scr.nodes?.[0]?.id || null;
    this.rightTab = "props";
    this.render();
  }

  setRightTab(tab) {
    if (!["props", "theme", "artwork"].includes(tab)) return;
    this.rightTab = tab;
    this._renderRightPane();
  }

  _getAllScreens() {
    const state = this.guiStudio.getState();
    if (!state) return [];
    if (!state.gui) state.gui = {};
    if (!Array.isArray(state.gui.screens)) state.gui.screens = [];
    return state.gui.screens;
  }

  _getCustomScreens() {
    return this._getAllScreens().filter((s) => s && !MANAGED_OFFICIAL_SCREEN_NAMES.has(s.name));
  }

  _getActiveCustomScreen() {
    if (this.mode !== "custom") return null;
    const list = this._getCustomScreens();
    if (!list.length) return null;
    const found = list.find((s) => s.id === this.activeCustomScreenId);
    if (found) return found;
    this.activeCustomScreenId = list[0].id;
    return list[0];
  }

  /**
   * Always look up the LIVE screen & node by ID so `saveProjectState()` cloning can NEVER leave stale references!
   */
  _withFreshCustomNode(nodeId, mutator) {
    const scr = this._getActiveCustomScreen();
    if (!scr || !nodeId) return null;
    const found = findNodeWithParent(scr.nodes || [], nodeId);
    if (!found) return null;
    mutator(found.node, found, scr);
    return { node: found.node, found, scr };
  }

  _getHistory(screenId) {
    if (!this._historyByScreen.has(screenId)) {
      this._historyByScreen.set(screenId, { undo: [], redo: [] });
    }
    return this._historyByScreen.get(screenId);
  }

  _pushUndoSnapshot(scr) {
    if (!scr) return;
    const h = this._getHistory(scr.id);
    h.undo.push({
      nodes: structuredClone(scr.nodes || []),
      selectedNodeId: this.selectedCustomNodeId,
    });
    if (h.undo.length > 40) h.undo.shift();
    h.redo = [];
  }

  undoCustomEdit() {
    const scr = this._getActiveCustomScreen();
    if (!scr) return false;
    const h = this._getHistory(scr.id);
    if (!h.undo.length) return false;
    h.redo.push({
      nodes: structuredClone(scr.nodes || []),
      selectedNodeId: this.selectedCustomNodeId,
    });
    const snap = h.undo.pop();
    scr.nodes = snap.nodes;
    this.selectedCustomNodeId = snap.selectedNodeId;
    if (this.selectedCustomNodeId && !findNodeWithParent(scr.nodes, this.selectedCustomNodeId)) {
      this.selectedCustomNodeId = scr.nodes[0]?.id || null;
    }
    this.guiStudio.saveProjectState("Undo custom screen edit.");
    this.render();
    return true;
  }

  redoCustomEdit() {
    const scr = this._getActiveCustomScreen();
    if (!scr) return false;
    const h = this._getHistory(scr.id);
    if (!h.redo.length) return false;
    h.undo.push({
      nodes: structuredClone(scr.nodes || []),
      selectedNodeId: this.selectedCustomNodeId,
    });
    const snap = h.redo.pop();
    scr.nodes = snap.nodes;
    this.selectedCustomNodeId = snap.selectedNodeId;
    if (this.selectedCustomNodeId && !findNodeWithParent(scr.nodes, this.selectedCustomNodeId)) {
      this.selectedCustomNodeId = scr.nodes[0]?.id || null;
    }
    this.guiStudio.saveProjectState("Redo custom screen edit.");
    this.render();
    return true;
  }

  _makePanelCtx() {
    return {
      guiStudio: this.guiStudio,
      assetLoader: this.assetLoader,
      isZh: () => this.isZh(),
      isJa: () => this.isJa(),
      getArtCat: () => this.activeArtCat,
      setArtCat: (cat) => { this.activeArtCat = cat; },
      getCacheBust: () => this._cacheBust,
      bumpCacheBust: () => { this._cacheBust = Date.now(); },
      renderAll: () => this.render(),
      queueSave: (msg) => this._queueSave(msg),
      triggerFontUpload: () => {
        this.fontFileInput.value = "";
        this.fontFileInput.click();
      },
      triggerArtworkUpload: (slotPath) => {
        this._pendingArtworkPath = slotPath;
        this.artworkFileInput.value = "";
        this.artworkFileInput.click();
      },
      openNineSliceFor: (bvar, path, tvar) => this._openNineSliceFor(bvar, path, tvar),
    };
  }

  _buildDom() {
    this.mountEl.innerHTML = `
      <div class="ve-gs-shell">
        <aside class="ve-gs-left">
          <div class="ve-gs-section">
            <div class="ve-gs-sec-head">
              <span data-gs-i18n="gui.studio.official_screens">${gt("gui.studio.official_screens")}</span>
            </div>
            <div id="gsOfficialList" class="ve-gs-official-grid"></div>
          </div>

          <div class="ve-gs-section">
            <div class="ve-gs-sec-head">
              <span data-gs-i18n="gui.studio.custom_screens">${gt("gui.studio.custom_screens")}</span>
              <button type="button" id="gsNewTemplateBtn" class="primary ve-qt-mini-btn" data-gs-i18n="gui.studio.new_template">${gt("gui.studio.new_template")}</button>
            </div>
            <div id="gsCustomList" class="ve-gs-custom-list"></div>
          </div>

          <div class="ve-gs-section ve-gs-layers-sec">
            <div class="ve-gs-sec-head">
              <span data-gs-i18n="gui.studio.layers">${gt("gui.studio.layers")}</span>
            </div>
            <div id="gsLayersList" class="ve-gs-layers-list"></div>
          </div>
        </aside>

        <div class="ve-gs-center">
          <header class="ve-gs-toolbar" id="gsCanvasToolbar"></header>

          <div class="ve-vc-frame ve-gs-stage-frame" id="gsStageFrame">
            <div class="ve-vc-canvas ve-gs-stage-canvas" id="gsStageCanvas">
              <div class="ve-vc-screen-layer" id="gsScreenLayer"></div>
              <div class="ve-vc-overlay-layer" id="gsOverlayLayer"></div>
              <div class="ve-gs-snap-layer" id="gsSnapLayer"></div>
            </div>
          </div>

          <div class="ve-gs-canvas-footer" data-gs-i18n="gui.studio.canvas_hint">${gt("gui.studio.canvas_hint")}</div>
        </div>

        <aside class="ve-gs-right">
          <div class="ve-gs-right-tabs" id="gsRightTabs">
            <button type="button" class="ve-gs-rtab is-active" data-gs-rtab="props" data-gs-i18n="gui.studio.tab.props">${gt("gui.studio.tab.props")}</button>
            <button type="button" class="ve-gs-rtab" data-gs-rtab="theme" data-gs-i18n="gui.studio.tab.theme">${gt("gui.studio.tab.theme")}</button>
            <button type="button" class="ve-gs-rtab" data-gs-rtab="artwork" data-gs-i18n="gui.studio.tab.artwork">${gt("gui.studio.tab.artwork")}</button>
          </div>
          <div id="gsRightBody" class="ve-gs-right-body"></div>
        </aside>

        <input id="gsFontFileInput" type="file" accept=".ttf,.otf,.woff2" class="hidden" />
        <input id="gsArtworkFileInput" type="file" accept=".png,.webp,.jpg,.jpeg" class="hidden" />
      </div>
    `;

    this.officialListEl = this.mountEl.querySelector("#gsOfficialList");
    this.customListEl = this.mountEl.querySelector("#gsCustomList");
    this.layersListEl = this.mountEl.querySelector("#gsLayersList");
    this.toolbarEl = this.mountEl.querySelector("#gsCanvasToolbar");
    this.frameEl = this.mountEl.querySelector("#gsStageFrame");
    this.canvasEl = this.mountEl.querySelector("#gsStageCanvas");
    this.screenLayerEl = this.mountEl.querySelector("#gsScreenLayer");
    this.overlayLayerEl = this.mountEl.querySelector("#gsOverlayLayer");
    this.snapLayerEl = this.mountEl.querySelector("#gsSnapLayer");
    this.rightBodyEl = this.mountEl.querySelector("#gsRightBody");
    this.fontFileInput = this.mountEl.querySelector("#gsFontFileInput");
    this.artworkFileInput = this.mountEl.querySelector("#gsArtworkFileInput");
  }

  _buildOverlays() {
    // 1. Template Picker Modal
    this.tplBackdropEl = document.createElement("div");
    this.tplBackdropEl.id = "gsTemplateBackdrop";
    this.tplBackdropEl.className = "ve-ns-backdrop hidden";
    this.tplBackdropEl.setAttribute("role", "dialog");
    this.tplBackdropEl.setAttribute("aria-modal", "true");
    this.tplBackdropEl.innerHTML = `
      <div class="ve-gs-tpl-modal">
        <header class="ve-ns-header">
          <div>
            <h2 id="gsTplTitle">${gt("gui.studio.tpl_title")}</h2>
            <p id="gsTplSub">${gt("gui.studio.tpl_subtitle")}</p>
          </div>
          <button type="button" id="gsTplCloseBtn" class="secondary ve-qt-mini-btn">${gt("gui.ns.cancel")}</button>
        </header>
        <div id="gsTplGrid" class="ve-gs-tpl-grid"></div>
      </div>
    `;
    this.modalHost.appendChild(this.tplBackdropEl);

    this.tplBackdropEl.addEventListener("click", (e) => {
      if (e.target === this.tplBackdropEl) this._closeTemplateModal();
    });
    this.tplBackdropEl.querySelector("#gsTplCloseBtn").addEventListener("click", () => this._closeTemplateModal());

    // 2. Canvas Right-Click Context Menu
    this.ctxMenuEl = document.createElement("div");
    this.ctxMenuEl.id = "gsContextMenu";
    this.ctxMenuEl.className = "ve-gs-ctx-menu hidden";
    this.modalHost.appendChild(this.ctxMenuEl);
  }

  openTemplateModal() {
    const loc = window.visualEditorI18n?.getLocale?.() || "en";
    const isZh = loc.startsWith("zh");
    const isJa = loc === "ja";
    this.tplBackdropEl.querySelector("#gsTplTitle").textContent = gt("gui.studio.tpl_title");
    this.tplBackdropEl.querySelector("#gsTplSub").textContent = gt("gui.studio.tpl_subtitle");
    this.tplBackdropEl.querySelector("#gsTplCloseBtn").textContent = gt("gui.ns.cancel");

    const grid = this.tplBackdropEl.querySelector("#gsTplGrid");
    grid.innerHTML = CUSTOM_SCREEN_TEMPLATES.map((tpl) => `
      <button type="button" class="ve-gs-tpl-card" data-gs-tpl="${tpl.id}">
        <div class="ve-gs-tpl-preview ve-gs-tpl-thumb-${tpl.id}">
          ${this._buildTemplateThumbSvg(tpl.id)}
        </div>
        <strong>${isZh ? tpl.nameZh : (isJa && tpl.nameJa ? tpl.nameJa : tpl.nameEn)}</strong>
        <p>${isZh ? tpl.descZh : (isJa && tpl.descJa ? tpl.descJa : tpl.descEn)}</p>
      </button>
    `).join("");

    grid.querySelectorAll("[data-gs-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.createScreenFromTemplate(btn.dataset.gsTpl);
        this._closeTemplateModal();
      });
    });

    this.tplBackdropEl.classList.remove("hidden");
  }

  _closeTemplateModal() {
    this.tplBackdropEl.classList.add("hidden");
  }

  _buildTemplateThumbSvg(tplId) {
    if (tplId === "status_hud") {
      return `<svg viewBox="0 0 160 90"><rect x="8" y="8" width="66" height="30" rx="4" fill="rgba(242,109,91,0.18)" stroke="#f26d5b" stroke-width="1.4"/><rect x="13" y="13" width="16" height="20" rx="2" fill="rgba(255,255,255,0.22)"/><rect x="33" y="14" width="35" height="4" rx="2" fill="#fff"/><rect x="33" y="22" width="30" height="4" rx="2" fill="#f26d5b"/><rect x="33" y="29" width="24" height="3" rx="1.5" fill="rgba(255,255,255,0.45)"/></svg>`;
    }
    if (tplId === "character_card") {
      return `<svg viewBox="0 0 160 90"><rect x="26" y="12" width="108" height="66" rx="5" fill="rgba(255,255,255,0.08)" stroke="#f26d5b" stroke-width="1.4"/><rect x="34" y="20" width="30" height="50" rx="3" fill="rgba(255,255,255,0.18)"/><rect x="72" y="22" width="44" height="6" rx="2" fill="#f26d5b"/><rect x="72" y="33" width="52" height="4" rx="2" fill="rgba(255,255,255,0.5)"/><rect x="72" y="42" width="46" height="4" rx="2" fill="rgba(255,255,255,0.35)"/><rect x="72" y="54" width="48" height="5" rx="2.5" fill="#38bdf8"/></svg>`;
    }
    if (tplId === "inventory_grid") {
      return `<svg viewBox="0 0 160 90"><rect x="22" y="10" width="116" height="70" rx="5" fill="rgba(255,255,255,0.07)" stroke="rgba(255,255,255,0.35)"/><rect x="30" y="18" width="48" height="5" rx="2" fill="#fff"/><rect x="30" y="30" width="30" height="18" rx="3" fill="rgba(242,109,91,0.28)"/><rect x="65" y="30" width="30" height="18" rx="3" fill="rgba(255,255,255,0.14)"/><rect x="100" y="30" width="30" height="18" rx="3" fill="rgba(255,255,255,0.14)"/><rect x="30" y="53" width="30" height="18" rx="3" fill="rgba(255,255,255,0.14)"/><rect x="65" y="53" width="30" height="18" rx="3" fill="rgba(255,255,255,0.14)"/><rect x="100" y="53" width="30" height="18" rx="3" fill="rgba(255,255,255,0.14)"/></svg>`;
    }
    if (tplId === "chapter_banner") {
      return `<svg viewBox="0 0 160 90"><rect x="24" y="26" width="112" height="38" rx="4" fill="rgba(255,255,255,0.07)" stroke="#f26d5b" stroke-width="1.2"/><rect x="62" y="33" width="36" height="4" rx="2" fill="#f26d5b"/><rect x="40" y="42" width="80" height="7" rx="2" fill="#fff"/><rect x="56" y="54" width="48" height="3.5" rx="1.5" fill="rgba(255,255,255,0.45)"/></svg>`;
    }
    if (tplId === "quick_bar") {
      return `<svg viewBox="0 0 160 90"><rect x="26" y="68" width="108" height="14" rx="4" fill="rgba(255,255,255,0.09)" stroke="#f26d5b" stroke-width="1.2"/><rect x="34" y="72" width="18" height="6" rx="2" fill="rgba(255,255,255,0.4)"/><rect x="58" y="72" width="18" height="6" rx="2" fill="rgba(255,255,255,0.4)"/><rect x="82" y="72" width="18" height="6" rx="2" fill="rgba(255,255,255,0.4)"/><rect x="106" y="72" width="20" height="6" rx="2" fill="#f26d5b"/></svg>`;
    }
    return `<svg viewBox="0 0 160 90"><rect x="14" y="14" width="132" height="62" rx="4" fill="none" stroke="rgba(255,255,255,0.28)" stroke-dasharray="4 3"/></svg>`;
  }

  createScreenFromTemplate(templateId) {
    const list = this._getAllScreens();
    const newScr = buildScreenFromTemplate(templateId, list);
    list.push(newScr);
    this.mode = "custom";
    this.activeCustomScreenId = newScr.id;
    this.selectedCustomNodeId = newScr.nodes[0]?.id || null;
    this.rightTab = "props";
    this.guiStudio.saveProjectState(`Created screen "${newScr.name}".`);
    this.render();
    return newScr;
  }

  duplicateCustomScreen(screenId) {
    const list = this._getAllScreens();
    const src = list.find((s) => s.id === screenId);
    if (!src) return;
    let name = `${src.name}_copy`;
    let n = 2;
    while (list.some((s) => s.name === name)) {
      name = `${src.name}_copy_${n++}`;
    }
    const copy = {
      ...structuredClone(src),
      id: `screen_${Date.now().toString(36)}`,
      name,
      nodes: (src.nodes || []).map(cloneSubtree),
    };
    list.push(copy);
    this.mode = "custom";
    this.activeCustomScreenId = copy.id;
    this.selectedCustomNodeId = copy.nodes[0]?.id || null;
    this.guiStudio.saveProjectState(`Duplicated screen "${copy.name}".`);
    this.render();
  }

  deleteCustomScreen(screenId, skipConfirm = false) {
    const list = this._getAllScreens();
    const idx = list.findIndex((s) => s.id === screenId);
    if (idx < 0) return false;
    const target = list[idx];
    if (!skipConfirm && !window.confirm(gt("gui.studio.confirm_delete_screen", { name: target.name }))) {
      return false;
    }
    list.splice(idx, 1);
    this._historyByScreen.delete(screenId);
    const remainingCustom = this._getCustomScreens();
    if (remainingCustom.length) {
      this.activeCustomScreenId = remainingCustom[0].id;
      this.selectedCustomNodeId = remainingCustom[0].nodes?.[0]?.id || null;
    } else {
      this.mode = "official";
      this.activeCustomScreenId = null;
      this.selectedCustomNodeId = null;
    }
    this.guiStudio.saveProjectState(`Deleted screen "${target.name}".`);
    this.render();
    return true;
  }

  addCustomWidget(type) {
    let scr = this._getActiveCustomScreen();
    if (!scr) {
      scr = this.createScreenFromTemplate("blank");
    }
    this._pushUndoSnapshot(scr);
    const node = createWidgetNode(type);
    const sel = this.selectedCustomNodeId ? findNodeWithParent(scr.nodes, this.selectedCustomNodeId) : null;
    if (sel && CONTAINER_TYPES.has(sel.node.type)) {
      if (!Array.isArray(sel.node.children)) sel.node.children = [];
      // If dropping inside a flow container, strip absolute xpos/ypos so it flows cleanly!
      if (["vbox", "hbox", "grid"].includes(sel.node.type)) {
        node.propertiesExpression = removeNodePropertyLines(node.propertiesExpression, ["xpos", "ypos"]);
      }
      sel.node.children.push(node);
    } else if (sel && sel.list) {
      if (sel.parent && ["vbox", "hbox", "grid"].includes(sel.parent.type)) {
        node.propertiesExpression = removeNodePropertyLines(node.propertiesExpression, ["xpos", "ypos"]);
      }
      sel.list.splice(sel.index + 1, 0, node);
    } else {
      scr.nodes.push(node);
    }
    this.selectedCustomNodeId = node.id;
    this.rightTab = "props";
    this.guiStudio.saveProjectState(`Added ${type} to screen "${scr.name}".`);
    this.render();
    return node;
  }

  deleteCustomNode(nodeId = this.selectedCustomNodeId) {
    const scr = this._getActiveCustomScreen();
    if (!scr || !nodeId) return false;
    const found = findNodeWithParent(scr.nodes || [], nodeId);
    if (!found) return false;
    this._pushUndoSnapshot(scr);
    found.list.splice(found.index, 1);
    if (this.selectedCustomNodeId === nodeId) {
      this.selectedCustomNodeId = found.list[Math.min(found.index, found.list.length - 1)]?.id
        || found.parent?.id
        || scr.nodes[0]?.id
        || null;
    }
    this.guiStudio.saveProjectState(`Deleted widget "${found.node.title || found.node.type}".`);
    this.render();
    return true;
  }

  duplicateCustomNode(nodeId = this.selectedCustomNodeId) {
    const scr = this._getActiveCustomScreen();
    if (!scr || !nodeId) return null;
    const found = findNodeWithParent(scr.nodes || [], nodeId);
    if (!found) return null;
    this._pushUndoSnapshot(scr);
    const copy = cloneSubtree(found.node);
    // Slightly offset root/free duplicates so they're visibly distinct
    if (!isFlowChild(found)) {
      const props = parseNodeProperties(copy.propertiesExpression);
      const x = Number(props.xpos);
      const y = Number(props.ypos);
      if (Number.isFinite(x)) copy.propertiesExpression = setNodePropertyLine(copy.propertiesExpression, "xpos", `${x + 24}`);
      if (Number.isFinite(y)) copy.propertiesExpression = setNodePropertyLine(copy.propertiesExpression, "ypos", `${y + 24}`);
    }
    found.list.splice(found.index + 1, 0, copy);
    this.selectedCustomNodeId = copy.id;
    this.guiStudio.saveProjectState("Duplicated widget.");
    this.render();
    return copy;
  }

  moveCustomNode(dir, nodeId = this.selectedCustomNodeId) {
    const scr = this._getActiveCustomScreen();
    if (!scr || !nodeId) return false;
    const found = findNodeWithParent(scr.nodes || [], nodeId);
    if (!found) return false;
    const target = found.index + dir;
    if (target < 0 || target >= found.list.length) return false;
    this._pushUndoSnapshot(scr);
    const [moved] = found.list.splice(found.index, 1);
    found.list.splice(target, 0, moved);
    this.guiStudio.saveProjectState("Reordered widget.");
    this.render();
    return true;
  }

  toggleFlowFreePosition(nodeId = this.selectedCustomNodeId) {
    const scr = this._getActiveCustomScreen();
    if (!scr || !nodeId) return;
    const found = findNodeWithParent(scr.nodes || [], nodeId);
    if (!found) return;
    this._pushUndoSnapshot(scr);
    if (isFlowChild(found)) {
      found.node.propertiesExpression = setNodePropertyLine(found.node.propertiesExpression, "xpos", "40");
      found.node.propertiesExpression = setNodePropertyLine(found.node.propertiesExpression, "ypos", "40");
    } else {
      found.node.propertiesExpression = removeNodePropertyLines(found.node.propertiesExpression, ["xpos", "ypos"]);
    }
    this.guiStudio.saveProjectState("Toggled widget positioning mode.");
    this.render();
  }

  _bindGlobalEvents() {
    this.mountEl.querySelector("#gsNewTemplateBtn").addEventListener("click", () => this.openTemplateModal());

    this.mountEl.querySelectorAll("[data-gs-rtab]").forEach((btn) => {
      btn.addEventListener("click", () => this.setRightTab(btn.dataset.gsRtab));
    });

    // Click empty stage area -> deselect & switch right panel to Global Theme
    this.frameEl.addEventListener("pointerdown", (e) => {
      if (e.target === this.frameEl || e.target === this.canvasEl || e.target.classList.contains("ve-gui-screen-bg") || e.target === this.overlayLayerEl) {
        this._hideContextMenu();
        if (this.mode === "custom") {
          this.selectedCustomNodeId = null;
          this.rightTab = "theme";
          this.render();
        } else {
          this.selectedOfficialElId = null;
          this.rightTab = "theme";
          this.render();
        }
      }
    });

    // File uploads (shared by Theme, Artwork, and Official Props)
    this.fontFileInput.addEventListener("change", async () => {
      const file = this.fontFileInput.files?.[0];
      if (!file) return;
      await this._uploadAsset(`fonts/${file.name}`, file, (savedPath) => {
        const state = this.guiStudio.getState();
        setGuiVarRaw(state, "text_font", quoteRenpyString(savedPath));
        setGuiVarRaw(state, "interface_text_font", quoteRenpyString(savedPath));
        this.guiStudio.saveProjectState(`Uploaded font ${savedPath}.`);
      });
    });

    this.artworkFileInput.addEventListener("change", async () => {
      const file = this.artworkFileInput.files?.[0];
      if (!file || !this._pendingArtworkPath) return;
      const targetPath = this._pendingArtworkPath;
      await this._uploadAsset(targetPath, file, (savedPath) => {
        const state = this.guiStudio.getState();
        const meta = ensureVisualMeta(state);
        const list = Array.isArray(meta.customUploadedPaths) ? meta.customUploadedPaths : [];
        if (!list.includes(savedPath)) {
          list.push(savedPath);
          meta.customUploadedPaths = list;
        }
        this._cacheBust = Date.now();
        this.guiStudio.saveProjectState(`Replaced ${savedPath}.`);
      });
    });

    window.addEventListener("pointermove", (e) => this._handlePointerMove(e));
    window.addEventListener("pointerup", () => this._handlePointerUp());
    window.addEventListener("click", (e) => {
      if (!e.target.closest("#gsContextMenu")) this._hideContextMenu();
    });

    // Keyboard shortcuts for Custom Screen Studio!
    window.addEventListener("keydown", (e) => {
      if (this.guiStudio.getActiveSectionId?.() !== "guiStudioSection") return;
      if (!this.tplBackdropEl.classList.contains("hidden")) {
        if (e.key === "Escape") this._closeTemplateModal();
        return;
      }
      const tag = document.activeElement?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || document.activeElement?.isContentEditable) {
        return;
      }
      if (this.mode !== "custom") return;

      if ((e.key === "Delete" || e.key === "Backspace") && this.selectedCustomNodeId) {
        e.preventDefault();
        this.deleteCustomNode(this.selectedCustomNodeId);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "d" && this.selectedCustomNodeId) {
        e.preventDefault();
        this.duplicateCustomNode(this.selectedCustomNodeId);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") {
        e.preventDefault();
        if (e.shiftKey) this.redoCustomEdit();
        else this.undoCustomEdit();
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "y") {
        e.preventDefault();
        this.redoCustomEdit();
      } else if (e.key === "Escape" && this.selectedCustomNodeId) {
        this.selectedCustomNodeId = null;
        this.render();
      }
    });
  }

  async _uploadAsset(targetPath, file, onDone) {
    if (!this.guiStudio.getBridgeConfig().hasBridge) {
      this.guiStudio.setStatus("Connect via Ren'Py Launcher to upload assets into game/.");
      return;
    }
    try {
      const b64 = await readFileAsBase64(file);
      const res = await this.guiStudio.callBridge("import_asset_file", {
        path: targetPath,
        fileName: file.name,
        contentBase64: b64,
        matchExisting: false,
        allowOverwrite: true,
      });
      await this.assetLoader.refresh();
      onDone?.(res.path || targetPath);
      this.render();
    } catch (err) {
      console.error(err);
      this.guiStudio.setStatus(`Asset upload failed: ${err.message}`);
    }
  }

  _openNineSliceFor(bordersVar, imagePath, tileVar = "") {
    const state = this.guiStudio.getState();
    const meta = this.assetLoader.findImageMeta(imagePath);
    const url = meta ? this.assetLoader.buildProjectFileUrl(meta.path) : "";
    const rawTile = tileVar ? (getGuiVarRaw(state, tileVar) || "False") : "False";
    this.nineSliceModal.open({
      imageUrl: url,
      imagePath,
      bordersVar,
      tileVar,
      tileMode: rawTile.toLowerCase() === "true",
      rawBorders: getGuiVarRaw(state, bordersVar),
      onApply: ({ expr, tileMode, tileVar: tVar }) => {
        const cur = this.guiStudio.getState();
        setGuiVarRaw(cur, bordersVar, expr);
        if (tVar) setGuiVarRaw(cur, tVar, tileMode ? "True" : "False");
        this.guiStudio.saveProjectState(`Updated gui.${bordersVar} = ${expr}.`);
        this.render();
      },
    });
  }

  _queueSave(message) {
    this.renderCanvas();
    this._syncCustomCodePreviewOnly();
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

  _showContextMenu(clientX, clientY, nodeId) {
    const scr = this._getActiveCustomScreen();
    const found = scr ? findNodeWithParent(scr.nodes || [], nodeId) : null;
    if (!found) return;
    this.selectedCustomNodeId = nodeId;
    const isFlow = isFlowChild(found);
    const hasFlowParent = found.parent && ["vbox", "hbox", "grid"].includes(found.parent.type);

    this.ctxMenuEl.innerHTML = `
      <button type="button" data-ctx-act="up">${gt("gui.studio.move_up")}</button>
      <button type="button" data-ctx-act="down">${gt("gui.studio.move_down")}</button>
      <button type="button" data-ctx-act="dup">${gt("gui.studio.duplicate_widget")}</button>
      ${hasFlowParent ? `<button type="button" data-ctx-act="toggle_pos">${gt(isFlow ? "gui.studio.switch_free" : "gui.studio.switch_flow")}</button>` : ""}
      <div class="ve-gs-ctx-sep"></div>
      <button type="button" class="is-danger" data-ctx-act="del">${gt("gui.studio.delete_widget")}</button>
    `;
    this.ctxMenuEl.style.left = `${Math.min(window.innerWidth - 190, clientX)}px`;
    this.ctxMenuEl.style.top = `${Math.min(window.innerHeight - 210, clientY)}px`;
    this.ctxMenuEl.classList.remove("hidden");

    this.ctxMenuEl.querySelectorAll("[data-ctx-act]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const act = btn.dataset.ctxAct;
        this._hideContextMenu();
        if (act === "up") this.moveCustomNode(-1, nodeId);
        else if (act === "down") this.moveCustomNode(1, nodeId);
        else if (act === "dup") this.duplicateCustomNode(nodeId);
        else if (act === "toggle_pos") this.toggleFlowFreePosition(nodeId);
        else if (act === "del") this.deleteCustomNode(nodeId);
      });
    });
  }

  _hideContextMenu() {
    this.ctxMenuEl.classList.add("hidden");
  }

  render() {
    const state = this.guiStudio.getState();
    if (!state) return;

    this.mountEl.querySelectorAll("[data-gs-i18n]").forEach((el) => {
      el.textContent = gt(el.dataset.gsI18n);
    });

    if (this.mode === "custom" && !this._getActiveCustomScreen()) {
      this.mode = "official";
    }

    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    this.stageW = m.W;
    this.stageH = m.H;

    this._renderLeftLists(m);
    this._renderToolbar();
    this.renderCanvas();
    this._renderRightPane(m);
  }

  _renderLeftLists(m) {
    const isZh = this.isZh();

    // 1. Official 10 Screens
    this.officialListEl.innerHTML = OFFICIAL_SCREENS.map((s) => {
      const active = this.mode === "official" && this.activeOfficialScreen === s.id;
      return `<button type="button" class="ve-gs-scr-pill ${active ? "is-active" : ""}" data-gs-official="${s.id}">${gt(s.i18n)}</button>`;
    }).join("");
    this.officialListEl.querySelectorAll("[data-gs-official]").forEach((btn) => {
      btn.addEventListener("click", () => this.selectOfficialScreen(btn.dataset.gsOfficial));
    });

    // 2. Custom Screens
    const customList = this._getCustomScreens();
    if (!customList.length) {
      this.customListEl.innerHTML = `<div class="ve-sb-empty-mini">${gt("gui.studio.empty_custom")}</div>`;
    } else {
      this.customListEl.innerHTML = customList.map((s) => {
        const active = this.mode === "custom" && this.activeCustomScreenId === s.id;
        return `
          <div class="ve-gs-custom-row ${active ? "is-active" : ""}" data-gs-custom="${s.id}">
            <span class="ve-gs-custom-name">${esc(s.name)}</span>
            <div class="ve-gs-row-actions">
              <button type="button" class="secondary ve-vc-icon-btn" data-gs-dup-scr="${s.id}" title="${gt("gui.studio.duplicate_widget")}">⧉</button>
              <button type="button" class="secondary ve-vc-icon-btn ve-vc-del-btn" data-gs-del-scr="${s.id}" title="${gt("gui.studio.delete_screen")}">×</button>
            </div>
          </div>
        `;
      }).join("");

      this.customListEl.querySelectorAll("[data-gs-custom]").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          this.selectCustomScreen(row.dataset.gsCustom);
        });
      });
      this.customListEl.querySelectorAll("[data-gs-dup-scr]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.duplicateCustomScreen(btn.dataset.gsDupScr);
        });
      });
      this.customListEl.querySelectorAll("[data-gs-del-scr]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          this.deleteCustomScreen(btn.dataset.gsDelScr);
        });
      });
    }

    // 3. Elements / Layers Tree
    if (this.mode === "official") {
      const elements = getScreenElements(this.activeOfficialScreen, m);
      this.layersListEl.innerHTML = elements.map((el) => `
        <button type="button" class="ve-vc-layer-btn ${el.id === this.selectedOfficialElId ? "is-active" : ""}" data-gs-off-el="${el.id}">
          <span>${this._pickLabel(el)}</span>
          <code>${Math.round(el.rect.w)}×${Math.round(el.rect.h)}</code>
        </button>
      `).join("");
      this.layersListEl.querySelectorAll("[data-gs-off-el]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.selectedOfficialElId = btn.dataset.gsOffEl;
          this.rightTab = "props";
          this.render();
        });
      });
    } else {
      const scr = this._getActiveCustomScreen();
      if (!scr || !(scr.nodes || []).length) {
        this.layersListEl.innerHTML = `<div class="ve-sb-empty-mini">${gt("gui.studio.empty_layers")}</div>`;
        return;
      }
      const rows = [];
      const walk = (nodes, depth) => {
        (nodes || []).forEach((n) => {
          const active = n.id === this.selectedCustomNodeId;
          rows.push(`
            <div class="ve-gs-layer-row ${active ? "is-active" : ""}" data-gs-node-id="${n.id}" style="padding-left:${8 + depth * 12}px;">
              <span class="ve-sb-node-tag">${esc(n.type)}</span>
              <span class="ve-sb-node-name">${esc(n.title || stripRenpyQuotes(n.text) || n.type)}</span>
              <div class="ve-gs-row-actions">
                <button type="button" class="secondary ve-vc-icon-btn" data-node-act="up" data-node-id="${n.id}" title="${gt("gui.studio.move_up")}">↑</button>
                <button type="button" class="secondary ve-vc-icon-btn" data-node-act="down" data-node-id="${n.id}" title="${gt("gui.studio.move_down")}">↓</button>
                <button type="button" class="secondary ve-vc-icon-btn" data-node-act="dup" data-node-id="${n.id}" title="${gt("gui.studio.duplicate_widget")}">⧉</button>
                <button type="button" class="secondary ve-vc-icon-btn ve-vc-del-btn" data-node-act="del" data-node-id="${n.id}" title="${gt("gui.studio.delete_widget")}">×</button>
              </div>
            </div>
          `);
          if (Array.isArray(n.children) && n.children.length) walk(n.children, depth + 1);
        });
      };
      walk(scr.nodes, 0);
      this.layersListEl.innerHTML = rows.join("");

      this.layersListEl.querySelectorAll("[data-gs-node-id]").forEach((row) => {
        row.addEventListener("click", (e) => {
          if (e.target.closest("button")) return;
          this.selectedCustomNodeId = row.dataset.gsNodeId;
          this.rightTab = "props";
          this.render();
        });
      });
      this.layersListEl.querySelectorAll("[data-node-act]").forEach((btn) => {
        btn.addEventListener("click", (e) => {
          e.stopPropagation();
          const act = btn.dataset.nodeAct;
          const nid = btn.dataset.nodeId;
          if (act === "up") this.moveCustomNode(-1, nid);
          else if (act === "down") this.moveCustomNode(1, nid);
          else if (act === "dup") this.duplicateCustomNode(nid);
          else if (act === "del") this.deleteCustomNode(nid);
        });
      });
    }
  }

  _renderToolbar() {
    const isZh = this.isZh();
    if (this.mode === "official") {
      const screenLabel = gt(OFFICIAL_SCREENS.find((s) => s.id === this.activeOfficialScreen)?.i18n || "gui.vc.screen.say");
      this.toolbarEl.innerHTML = `
        <div class="ve-gs-tb-left">
          <strong class="ve-gs-tb-title">${screenLabel}</strong>
          <div class="ve-vc-state-seg">
            ${WIDGET_STATES.map((st) => `
              <button type="button" class="ve-vc-seg-btn ${st.id === this.widgetState ? "is-active" : ""}" data-vc-state="${st.id}">${gt(st.i18n)}</button>
            `).join("")}
          </div>
        </div>
        <div class="ve-gs-tb-right">
          <button type="button" id="gsBoxModelBtn" class="ve-vc-toggle ${this.showBoxModel ? "is-active" : ""}">${gt("gui.vc.box_model")}</button>
          <button type="button" id="gsOpenTreeBtn" class="secondary ve-qt-mini-btn">${gt("gui.vc.open_tree")}</button>
        </div>
      `;

      this.toolbarEl.querySelectorAll("[data-vc-state]").forEach((btn) => {
        btn.addEventListener("click", () => {
          this.widgetState = btn.dataset.vcState;
          this._renderToolbar();
          this.renderCanvas();
        });
      });
      this.toolbarEl.querySelector("#gsBoxModelBtn")?.addEventListener("click", () => {
        this.showBoxModel = !this.showBoxModel;
        this._renderToolbar();
        this.renderCanvas();
      });
      this.toolbarEl.querySelector("#gsOpenTreeBtn")?.addEventListener("click", () => {
        const targetName = this.activeOfficialScreen === "main_menu" ? "navigation" : this.activeOfficialScreen;
        this.guiStudio.openScreenInTree?.(targetName);
      });
      return;
    }

    // Custom Screen Mode Toolbar: compact single-row widget insertion + Undo/Redo/Snap + Screen header
    const scr = this._getActiveCustomScreen();
    const h = scr ? this._getHistory(scr.id) : { undo: [], redo: [] };

    this.toolbarEl.innerHTML = `
      <div class="ve-gs-tb-custom-top">
        <div class="ve-gs-widget-bar">
          ${PRIMARY_WIDGET_TOOLS.map((w) => `
            <button type="button" class="ve-gs-wbtn" data-gs-add="${w.type}" title="${w.type}">+ ${this._pickLabel(w)}</button>
          `).join("")}
          <div class="ve-gs-more-wrap">
            <button type="button" id="gsMoreWidgetsBtn" class="ve-gs-wbtn">${gt("gui.studio.more_widgets")}</button>
            <div id="gsMoreMenu" class="ve-gs-more-menu hidden">
              ${MORE_WIDGET_TOOLS.map((w) => `
                <button type="button" data-gs-add="${w.type}">${this._pickLabel(w)} <code>${w.type}</code></button>
              `).join("")}
            </div>
          </div>
        </div>

        <div class="ve-gs-tb-right">
          <button type="button" id="gsUndoBtn" class="secondary ve-qt-mini-btn" ${h.undo.length ? "" : "disabled"} title="Ctrl+Z">${gt("gui.studio.undo")}</button>
          <button type="button" id="gsRedoBtn" class="secondary ve-qt-mini-btn" ${h.redo.length ? "" : "disabled"} title="Ctrl+Y">${gt("gui.studio.redo")}</button>
          <button type="button" id="gsSnapBtn" class="ve-vc-toggle ${this.snapEnabled ? "is-active" : ""}">${gt("gui.studio.snap")}</button>
        </div>
      </div>

      ${scr ? `
        <div class="ve-gs-tb-screen-row">
          <label><span>screen</span><input id="gsScrNameIn" type="text" value="${esc(scr.name)}" /></label>
          <label><span>zorder</span><input id="gsScrZorderIn" type="number" value="${esc(scr.zorder || "")}" placeholder="50" /></label>
          <label class="ve-qt-check-field ve-qt-subcheck"><input id="gsScrModalIn" type="checkbox" ${scr.modal ? "checked" : ""} /><span>modal</span></label>
          <button type="button" id="gsDeleteScreenBtn" class="secondary ve-qt-mini-btn ve-vc-del-btn">${gt("gui.studio.delete_screen")}</button>
        </div>
      ` : ""}
    `;

    this.toolbarEl.querySelectorAll("[data-gs-add]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.toolbarEl.querySelector("#gsMoreMenu")?.classList.add("hidden");
        this.addCustomWidget(btn.dataset.gsAdd);
      });
    });

    const moreBtn = this.toolbarEl.querySelector("#gsMoreWidgetsBtn");
    const moreMenu = this.toolbarEl.querySelector("#gsMoreMenu");
    moreBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      moreMenu?.classList.toggle("hidden");
    });

    this.toolbarEl.querySelector("#gsUndoBtn")?.addEventListener("click", () => this.undoCustomEdit());
    this.toolbarEl.querySelector("#gsRedoBtn")?.addEventListener("click", () => this.redoCustomEdit());
    this.toolbarEl.querySelector("#gsSnapBtn")?.addEventListener("click", () => {
      this.snapEnabled = !this.snapEnabled;
      this._renderToolbar();
    });

    const bindScrHeader = (sel, key, isBool = false) => {
      this.toolbarEl.querySelector(sel)?.addEventListener(isBool ? "change" : "input", (e) => {
        const live = this._getActiveCustomScreen();
        if (!live) return;
        live[key] = isBool ? e.target.checked : e.target.value.trim();
        this._queueSave(`Updated screen ${live.name}.`);
        if (key === "name") {
          const itemName = this.customListEl.querySelector(`[data-gs-custom="${live.id}"] .ve-gs-custom-name`);
          if (itemName) itemName.textContent = live.name;
        }
      });
    };
    bindScrHeader("#gsScrNameIn", "name");
    bindScrHeader("#gsScrZorderIn", "zorder");
    bindScrHeader("#gsScrModalIn", "modal", true);

    this.toolbarEl.querySelector("#gsDeleteScreenBtn")?.addEventListener("click", () => {
      const live = this._getActiveCustomScreen();
      if (live) this.deleteCustomScreen(live.id);
    });
  }

  renderCanvas() {
    const state = this.guiStudio.getState();
    if (!state) return;
    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    this.stageW = m.W;
    this.stageH = m.H;
    this._updateScale();
    this._renderSnapGuides();

    if (this.mode === "official") {
      this._renderOfficialCanvas(m);
    } else {
      this._renderCustomCanvas(m);
    }
  }

  _renderOfficialCanvas(m) {
    this.screenLayerEl.innerHTML = renderGuiScreenMarkup(this.activeOfficialScreen, m, {
      widgetState: this.widgetState,
    });

    const elements = getScreenElements(this.activeOfficialScreen, m);
    this.overlayLayerEl.innerHTML = "";
    const inv = 1 / Math.max(0.2, this.fitScale);

    elements.forEach((el) => {
      const isSel = el.id === this.selectedOfficialElId;
      const box = document.createElement("div");
      box.className = `ve-vc-el-box ${isSel ? "is-selected" : ""}`;
      box.dataset.vcBoxId = el.id;
      box.style.left = `${el.rect.x}px`;
      box.style.top = `${el.rect.y}px`;
      box.style.width = `${el.rect.w}px`;
      box.style.height = `${el.rect.h}px`;
      box.style.setProperty("--vc-inv", `${inv}`);

      if (isSel && this.showBoxModel) {
        const [pl, pt, pr, pb] = el.padding || [0, 0, 0, 0];
        const [ml, mt, mr, mb] = el.margin || [0, 0, 0, 0];
        const padOverlay = document.createElement("div");
        padOverlay.className = "ve-vc-boxmodel-padding";
        padOverlay.style.borderWidth = `${Math.max(0, pt)}px ${Math.max(0, pr)}px ${Math.max(0, pb)}px ${Math.max(0, pl)}px`;
        box.appendChild(padOverlay);

        if (ml || mt || mr || mb) {
          const marginOverlay = document.createElement("div");
          marginOverlay.className = "ve-vc-boxmodel-margin";
          marginOverlay.style.inset = `-${mt}px -${mr}px -${mb}px -${ml}px`;
          marginOverlay.style.borderWidth = `${mt}px ${mr}px ${mb}px ${ml}px`;
          box.appendChild(marginOverlay);
        }
      }

      const mv = el.moveVars || {};
      const canMove = Boolean(mv.xVar || mv.yVar || mv.yAlignVar || mv.navYalign || mv.styleMove || mv.styleYpos);
      if (isSel && canMove) box.style.cursor = "move";

      box.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest(".ve-vc-resize-handle")) return;
        e.stopPropagation();
        const wasSelected = this.selectedOfficialElId === el.id;
        this.selectedOfficialElId = el.id;
        this.rightTab = "props";
        if (!wasSelected) this.render();
        if (canMove) {
          this.dragCtx = {
            kind: "official",
            mode: "move",
            el,
            startClientX: e.clientX,
            startClientY: e.clientY,
            startRect: { ...el.rect },
            startMainOff: { x: m.mainTitleXoffset, y: m.mainTitleYoffset },
            startChoiceYpos: m.choiceVboxYpos,
          };
        }
      });

      if (isSel && el.resizeVars?.wVar) {
        const hE = document.createElement("div");
        hE.className = "ve-vc-resize-handle ve-vc-handle-e";
        hE.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.dragCtx = { kind: "official", mode: "resize-w", el, startClientX: e.clientX, startClientY: e.clientY, startRect: { ...el.rect } };
        });
        box.appendChild(hE);
      }
      if (isSel && el.resizeVars?.hVar) {
        const hN = document.createElement("div");
        hN.className = "ve-vc-resize-handle ve-vc-handle-n";
        hN.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.dragCtx = { kind: "official", mode: "resize-h", el, startClientX: e.clientX, startClientY: e.clientY, startRect: { ...el.rect } };
        });
        box.appendChild(hN);
      }

      this.overlayLayerEl.appendChild(box);
    });
  }

  _resolveDisplayableUrl(expr) {
    const clean = stripRenpyQuotes(expr);
    if (!clean || clean.startsWith("#")) return "";
    const meta = this.assetLoader?.findImageMeta?.(clean);
    return meta ? this.assetLoader.buildProjectFileUrl(meta.path) : "";
  }

  _renderCustomNodeMarkup(node, m, inFlow = false, inv = 1.5) {
    const props = parseNodeProperties(node.propertiesExpression);
    const isSel = node.id === this.selectedCustomNodeId;
    const styleParts = [];

    const parsePair = (raw) => {
      if (!raw) return null;
      const mPair = `${raw}`.match(/\(\s*(-?\d+(?:\.\d+)?)\s*,\s*(-?\d+(?:\.\d+)?)\s*\)/);
      return mPair ? [Number(mPair[1]), Number(mPair[2])] : null;
    };
    const isRelLiteral = (raw) => {
      if (raw === undefined || raw === null) return false;
      const s = `${raw}`.trim();
      const n = Number(s);
      return Number.isFinite(n) && s.includes(".") && n >= -2 && n <= 2;
    };

    const hasAbsPos = props.xpos !== undefined || props.ypos !== undefined || props.pos !== undefined;
    if (!inFlow || hasAbsPos) {
      styleParts.push("position:absolute;");
      let leftCss = "";
      let topCss = "";
      let xAnchorPct = 0;
      let yAnchorPct = 0;
      let xOffPx = Number(props.xoffset) || 0;
      let yOffPx = Number(props.yoffset) || 0;

      const alignPair = parsePair(props.align);
      if (alignPair) {
        leftCss = `${alignPair[0] * 100}%`;
        topCss = `${alignPair[1] * 100}%`;
        xAnchorPct = alignPair[0] * 100;
        yAnchorPct = alignPair[1] * 100;
      }
      if (props.xalign !== undefined && Number.isFinite(Number(props.xalign))) {
        const xa = Number(props.xalign);
        leftCss = `${xa * 100}%`;
        xAnchorPct = xa * 100;
      }
      if (props.yalign !== undefined && Number.isFinite(Number(props.yalign))) {
        const ya = Number(props.yalign);
        topCss = `${ya * 100}%`;
        yAnchorPct = ya * 100;
      }
      if (props.xcenter !== undefined && Number.isFinite(Number(props.xcenter))) {
        const xc = Number(props.xcenter);
        leftCss = isRelLiteral(props.xcenter) ? `${xc * 100}%` : `${xc}px`;
        xAnchorPct = 50;
      }
      if (props.ycenter !== undefined && Number.isFinite(Number(props.ycenter))) {
        const yc = Number(props.ycenter);
        topCss = isRelLiteral(props.ycenter) ? `${yc * 100}%` : `${yc}px`;
        yAnchorPct = 50;
      }
      const posPair = parsePair(props.pos);
      if (posPair) {
        leftCss = posPair[0] <= 1 && posPair[0] >= 0 && `${props.pos}`.includes(".") ? `${posPair[0] * 100}%` : `${posPair[0]}px`;
        topCss = posPair[1] <= 1 && posPair[1] >= 0 && `${props.pos}`.includes(".") ? `${posPair[1] * 100}%` : `${posPair[1]}px`;
      }
      if (props.xpos !== undefined && Number.isFinite(Number(props.xpos))) {
        const x = Number(props.xpos);
        leftCss = isRelLiteral(props.xpos) ? `${x * 100}%` : `${x}px`;
      }
      if (props.ypos !== undefined && Number.isFinite(Number(props.ypos))) {
        const y = Number(props.ypos);
        topCss = isRelLiteral(props.ypos) ? `${y * 100}%` : `${y}px`;
      }
      const anchorPair = parsePair(props.anchor);
      if (anchorPair) {
        xAnchorPct = anchorPair[0] * 100;
        yAnchorPct = anchorPair[1] * 100;
      }
      if (props.xanchor !== undefined && Number.isFinite(Number(props.xanchor))) {
        xAnchorPct = Number(props.xanchor) * 100;
      }
      if (props.yanchor !== undefined && Number.isFinite(Number(props.yanchor))) {
        yAnchorPct = Number(props.yanchor) * 100;
      }
      const offPair = parsePair(props.offset);
      if (offPair) {
        xOffPx = offPair[0];
        yOffPx = offPair[1];
      }

      if (leftCss) styleParts.push(`left:${leftCss};`);
      if (topCss) styleParts.push(`top:${topCss};`);
      if (xAnchorPct || yAnchorPct || xOffPx || yOffPx) {
        const tx = xOffPx ? `calc(${-xAnchorPct}% + ${xOffPx}px)` : `${-xAnchorPct}%`;
        const ty = yOffPx ? `calc(${-yAnchorPct}% + ${yOffPx}px)` : `${-yAnchorPct}%`;
        styleParts.push(`transform:translate(${tx}, ${ty});`);
      }
    } else {
      styleParts.push("position:relative;");
      const xa = props.xalign !== undefined ? Number(props.xalign) : NaN;
      const ya = props.yalign !== undefined ? Number(props.yalign) : NaN;
      if (Number.isFinite(xa)) {
        if (xa >= 0.75) styleParts.push("align-self:flex-end;text-align:right;");
        else if (xa >= 0.25) styleParts.push("align-self:center;text-align:center;");
        else styleParts.push("align-self:flex-start;text-align:left;");
      }
      if (Number.isFinite(ya)) {
        if (ya >= 0.75) styleParts.push("margin-top:auto;");
        else if (ya >= 0.25) styleParts.push("margin-top:auto;margin-bottom:auto;");
      }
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

    const textColor = props.color ? parseHexWithAlpha(props.color, m.textColor, 100).hex : m.textColor;
    const fontSize = Number(props.size) || m.interfaceTextSize || 24;
    const uiFont = m.interfaceFontFamily ? `"${m.interfaceFontFamily}", var(--font-sans)` : "var(--font-sans)";

    let innerHtml = "";
    const childrenInFlow = ["vbox", "hbox", "grid", "frame", "window"].includes(node.type);

    if (node.type === "vbox") {
      styleParts.push(`display:flex;flex-direction:column;gap:${Number(props.spacing) || 8}px;`);
    } else if (node.type === "hbox") {
      styleParts.push(`display:flex;flex-direction:row;align-items:center;gap:${Number(props.spacing) || 8}px;`);
    } else if (node.type === "grid") {
      const cols = Math.max(1, Number(node.gridColumns) || 2);
      styleParts.push(`display:grid;grid-template-columns:repeat(${cols}, minmax(40px, 1fr));gap:${Number(props.spacing) || 8}px;`);
    } else if (node.type === "frame" || node.type === "window") {
      styleParts.push("display:flex;flex-direction:column;");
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
      innerHtml = `<span class="ve-gs-text-content">${esc(stripRenpyQuotes(node.text) || node.title || "Text")}</span>`;
    } else if (node.type === "textbutton") {
      styleParts.push(`font-family:${uiFont};font-size:${fontSize}px;color:${esc(props.color ? textColor : m.accentColor)};border-radius:6px;display:inline-flex;align-items:center;justify-content:center;`);
      if (!bgRaw) styleParts.push("background:rgba(255,255,255,0.08);border:1px solid rgba(255,255,255,0.18);");
      if (!props.padding) styleParts.push("padding:8px 16px;");
      innerHtml = `<span class="ve-gs-text-content">${esc(stripRenpyQuotes(node.text) || node.title || "Button")}</span>`;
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
      innerHtml = `<span style="opacity:0.65;">Input…|</span>`;
    } else if (node.type === "null") {
      styleParts.push("border:1px dashed rgba(255,255,255,0.22);min-width:16px;min-height:16px;");
    }

    const childHtml = (node.children || []).map((ch) => this._renderCustomNodeMarkup(ch, m, childrenInFlow, inv)).join("");

    let controlsHtml = "";
    if (isSel) {
      controlsHtml = `
        <div class="ve-gs-float-bar" style="transform:scale(${inv});transform-origin:bottom left;" data-gs-float="1">
          <span class="ve-gs-float-label">${esc(node.title || node.type)}</span>
          <button type="button" data-float-act="up" title="${gt("gui.studio.move_up")}">↑</button>
          <button type="button" data-float-act="down" title="${gt("gui.studio.move_down")}">↓</button>
          <button type="button" data-float-act="dup" title="${gt("gui.studio.duplicate_widget")}">⧉</button>
          <button type="button" class="is-danger" data-float-act="del" title="${gt("gui.studio.delete_widget")}">×</button>
        </div>
        <div class="ve-vc-resize-handle ve-vc-handle-e" data-sb-resize="w" style="--vc-inv:${inv};"></div>
        <div class="ve-vc-resize-handle ve-vc-handle-s" data-sb-resize="h" style="--vc-inv:${inv};"></div>
      `;
    }

    return `<div class="ve-sb-widget ${isSel ? "is-selected" : ""}" data-sb-widget-id="${node.id}" style="${styleParts.join("")}">${innerHtml}${childHtml}${controlsHtml}</div>`;
  }

  _renderCustomCanvas(m) {
    const scr = this._getActiveCustomScreen();
    const bgStyle = m.gameMenuBgUrl
      ? `background-image:url("${m.gameMenuBgUrl}");background-size:cover;background-position:center;`
      : "background:radial-gradient(circle at 50% 25%, #20283a 0%, #10141e 72%, #0a0d14 100%);";

    this.screenLayerEl.innerHTML = `<div class="ve-gui-screen-bg" style="${bgStyle}"></div>`;
    if (!scr) {
      this.overlayLayerEl.innerHTML = `<div class="ve-sb-canvas-empty">${gt("gui.studio.empty_custom")}</div>`;
      return;
    }

    const inv = 1 / Math.max(0.25, this.fitScale);
    const nodesHtml = (scr.nodes || []).map((n) => this._renderCustomNodeMarkup(n, m, false, inv)).join("");
    this.overlayLayerEl.innerHTML = nodesHtml;

    // Bind floating bar buttons
    this.overlayLayerEl.querySelectorAll("[data-float-act]").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => e.stopPropagation());
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        const act = btn.dataset.floatAct;
        if (act === "up") this.moveCustomNode(-1);
        else if (act === "down") this.moveCustomNode(1);
        else if (act === "dup") this.duplicateCustomNode();
        else if (act === "del") this.deleteCustomNode();
      });
    });

    // Bind widget pointerdown, contextmenu, and dblclick inline edit
    this.overlayLayerEl.querySelectorAll("[data-sb-widget-id]").forEach((el) => {
      const nodeId = el.dataset.sbWidgetId;

      el.addEventListener("contextmenu", (e) => {
        e.preventDefault();
        e.stopPropagation();
        this._showContextMenu(e.clientX, e.clientY, nodeId);
      });

      el.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        const liveScr = this._getActiveCustomScreen();
        const found = findNodeWithParent(liveScr?.nodes || [], nodeId);
        if (!found || !["text", "textbutton", "label"].includes(found.node.type)) return;
        this._beginInlineTextEdit(el, nodeId, found.node);
      });

      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest("[data-gs-float]") || e.target.closest(".ve-gs-inline-edit")) return;
        const resizeDir = e.target.closest("[data-sb-resize]")?.dataset?.sbResize;
        e.stopPropagation();
        this._hideContextMenu();

        const liveScr = this._getActiveCustomScreen();
        const found = findNodeWithParent(liveScr?.nodes || [], nodeId);
        if (!found) return;

        // Read exact visual geometry BEFORE any re-render (accurate even for xalign/yalign/align/xpos=0/float)!
        const props = parseNodeProperties(found.node.propertiesExpression);
        const rect = el.getBoundingClientRect();
        const parentEl = el.offsetParent || this.overlayLayerEl;
        const parentRect = parentEl.getBoundingClientRect();
        const startW = Number(props.xsize) || Math.round(rect.width / this.fitScale);
        const startH = Number(props.ysize) || Math.round(rect.height / this.fitScale);
        const startX = Math.round((rect.left - parentRect.left) / this.fitScale);
        const startY = Math.round((rect.top - parentRect.top) / this.fitScale);
        const flowChild = isFlowChild(found);

        const wasSel = this.selectedCustomNodeId === nodeId;
        this.selectedCustomNodeId = nodeId;
        this.rightTab = "props";
        if (!wasSel) {
          this.render();
        }

        // Protect flow children from accidental absolute xpos/ypos corruption!
        if (!resizeDir && flowChild) {
          this.guiStudio.setStatus(
            this._tr(
              "该控件在流式容器中自动排列：可用 ↑/↓ 调整顺序，或在右侧点击「转为自由定位」。",
              "このウィジェットはフローコンテナ内で自動整列されます。↑/↓ で順序変更するか、右パネルの「自由配置に切替」をクリックしてください。",
              "Widget is inside a flow container — use ↑/↓ to reorder or click 'Switch to Free Position'.",
            ),
          );
          return;
        }

        this.dragCtx = {
          kind: "custom",
          mode: resizeDir ? `resize-${resizeDir}` : "move",
          nodeId,
          startClientX: e.clientX,
          startClientY: e.clientY,
          startX,
          startY,
          startW,
          startH,
          didPushUndo: false,
          didMove: false,
        };
      });
    });
  }

  _beginInlineTextEdit(widgetEl, nodeId, node) {
    const span = widgetEl.querySelector(".ve-gs-text-content");
    if (!span) return;
    const isLit = isLocalizedLiteralText(node.text);
    const currentPlain = isLit ? stripRenpyQuotes(node.text) : (node.text || "");
    const input = document.createElement("input");
    input.type = "text";
    input.className = "ve-gs-inline-edit";
    input.value = currentPlain;
    span.replaceWith(input);
    input.focus();
    input.select();

    let committed = false;
    const commit = () => {
      if (committed) return;
      committed = true;
      this._withFreshCustomNode(nodeId, (liveNode, _f, scr) => {
        this._pushUndoSnapshot(scr);
        liveNode.text = toRenpyDisplayText(input.value, !isLit);
      });
      this.guiStudio.saveProjectState("Edited widget text.");
      this.render();
    };
    input.addEventListener("blur", commit);
    input.addEventListener("keydown", (e) => {
      e.stopPropagation();
      if (e.key === "Enter") {
        e.preventDefault();
        commit();
      } else if (e.key === "Escape") {
        committed = true;
        this.renderCanvas();
      }
    });
  }

  _renderSnapGuides() {
    const parts = [];
    if (this.snapGuides.x !== null) {
      parts.push(`<div class="ve-gs-snap-v" style="left:${this.snapGuides.x}px;"></div>`);
    }
    if (this.snapGuides.y !== null) {
      parts.push(`<div class="ve-gs-snap-h" style="top:${this.snapGuides.y}px;"></div>`);
    }
    this.snapLayerEl.innerHTML = parts.join("");
  }

  _handlePointerMove(e) {
    if (!this.dragCtx) return;
    const dx = (e.clientX - this.dragCtx.startClientX) / this.fitScale;
    const dy = (e.clientY - this.dragCtx.startClientY) / this.fitScale;

    if (this.dragCtx.kind === "official") {
      const state = this.guiStudio.getState();
      const { mode, el, startRect } = this.dragCtx;
      const mv = el.moveVars || {};
      if (mode === "move") {
        if (mv.xVar) setGuiVarRaw(state, mv.xVar, `${Math.round((startRect.x - (mv.baseLeft || 0)) + dx)}`);
        if (mv.yVar) setGuiVarRaw(state, mv.yVar, `${Math.round((startRect.y - (mv.baseTop || 0)) + dy)}`);
        if (mv.yAlignVar) {
          const avail = Math.max(1, this.stageH - startRect.h);
          setGuiVarRaw(state, mv.yAlignVar, `${Math.max(0, Math.min(1, Number(((startRect.y + dy) / avail).toFixed(3))))}`);
        }
        if (mv.navYalign) {
          const avail = Math.max(1, this.stageH - startRect.h);
          const nextAlign = Math.max(0, Math.min(1, Number(((startRect.y + dy) / avail).toFixed(3))));
          const cfg = getNavigationConfig(state);
          saveNavigationConfig(state, { ...cfg, yalign: nextAlign });
        }
        if (mv.styleMove) {
          setGuiStyleProp(state, mv.styleMove.styleName, mv.styleMove.xKey, `${Math.round((this.dragCtx.startMainOff?.x || 0) + dx)}`, "position");
          setGuiStyleProp(state, mv.styleMove.styleName, mv.styleMove.yKey, `${Math.round((this.dragCtx.startMainOff?.y || 0) + dy)}`, "position");
        }
        if (mv.styleYpos) {
          const nextYpos = Math.max(60, Math.min(this.stageH - 60, Math.round((this.dragCtx.startChoiceYpos || 270) + dy)));
          setGuiStyleProp(state, mv.styleYpos.styleName, mv.styleYpos.key, `${nextYpos}`, "position");
        }
      } else if (mode === "resize-w" && el.resizeVars?.wVar) {
        setGuiVarRaw(state, el.resizeVars.wVar, `${Math.max(80, Math.min(this.stageW, Math.round(startRect.w + dx)))}`);
      } else if (mode === "resize-h" && el.resizeVars?.hVar) {
        const deltaH = el.id === "textbox" ? -dy : dy;
        setGuiVarRaw(state, el.resizeVars.hVar, `${Math.max(36, Math.min(Math.round(this.stageH * 0.7), Math.round(startRect.h + deltaH)))}`);
      }
      this.renderCanvas();
      if (this.rightTab === "props") {
        const m = resolveExtendedGuiMetrics(state, this.assetLoader);
        const updated = getScreenElements(this.activeOfficialScreen, m).find((x) => x.id === el.id);
        if (updated) renderOfficialElementInspector(this.rightBodyEl, this._makePanelCtx(), m, updated);
      }
      return;
    }

    // Custom Screen Drag / Resize with Snap Guides
    if (Math.abs(dx) < 2 && Math.abs(dy) < 2) return;
    this._withFreshCustomNode(this.dragCtx.nodeId, (node, _f, scr) => {
      if (!this.dragCtx.didPushUndo) {
        this._pushUndoSnapshot(scr);
        this.dragCtx.didPushUndo = true;
      }
      this.dragCtx.didMove = true;
      const { mode, startX, startY, startW, startH } = this.dragCtx;
      this.snapGuides = { x: null, y: null };

      if (mode === "move") {
        let nx = Math.round(startX + dx);
        let ny = Math.round(startY + dy);
        if (this.snapEnabled) {
          const centerX = Math.round((this.stageW - startW) / 2);
          const centerY = Math.round((this.stageH - startH) / 2);
          if (Math.abs(nx - centerX) <= 10) {
            nx = centerX;
            this.snapGuides.x = Math.round(this.stageW / 2);
          } else {
            nx = Math.round(nx / 4) * 4;
          }
          if (Math.abs(ny - centerY) <= 10) {
            ny = centerY;
            this.snapGuides.y = Math.round(this.stageH / 2);
          } else {
            ny = Math.round(ny / 4) * 4;
          }
        }
        node.propertiesExpression = removeNodePropertyLines(node.propertiesExpression, [
          "xalign", "yalign", "align", "xanchor", "yanchor", "anchor", "pos", "xcenter", "ycenter", "xoffset", "yoffset", "offset",
        ]);
        node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "xpos", `${nx}`);
        node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "ypos", `${ny}`);
      } else if (mode === "resize-w") {
        const nextW = Math.max(24, Math.min(this.stageW, Math.round(startW + dx)));
        node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "xsize", `${nextW}`);
      } else if (mode === "resize-h") {
        const nextH = Math.max(20, Math.min(this.stageH, Math.round(startH + dy)));
        node.propertiesExpression = setNodePropertyLine(node.propertiesExpression, "ysize", `${nextH}`);
      }
    });

    this.renderCanvas();
    this._syncCustomCodePreviewOnly();
  }

  _handlePointerUp() {
    if (!this.dragCtx) return;
    const wasOfficial = this.dragCtx.kind === "official";
    const didMove = wasOfficial || this.dragCtx.didMove;
    this.dragCtx = null;
    this.snapGuides = { x: null, y: null };
    this._renderSnapGuides();
    if (didMove) {
      this.guiStudio.saveProjectState("Updated layout on 16:9 canvas.");
      this.render();
    }
  }

  _renderRightPane(m = null) {
    const state = this.guiStudio.getState();
    if (!state) return;
    const metrics = m || resolveExtendedGuiMetrics(state, this.assetLoader);

    this.mountEl.querySelectorAll("[data-gs-rtab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.gsRtab === this.rightTab);
    });

    const ctx = this._makePanelCtx();
    if (this.rightTab === "theme") {
      renderGlobalThemePanel(this.rightBodyEl, ctx, metrics);
      return;
    }
    if (this.rightTab === "artwork") {
      renderArtworkLibraryPanel(this.rightBodyEl, ctx);
      return;
    }

    // Tab 1: Properties
    if (this.mode === "official") {
      const elements = getScreenElements(this.activeOfficialScreen, metrics);
      const sel = elements.find((e) => e.id === this.selectedOfficialElId) || elements[0] || null;
      renderOfficialElementInspector(this.rightBodyEl, ctx, metrics, sel);
    } else {
      this._renderCustomWidgetInspector();
    }
  }

  _syncCustomCodePreviewOnly() {
    const pre = this.rightBodyEl.querySelector("#gsCodePreview");
    if (!pre || this.mode !== "custom") return;
    const scr = this._getActiveCustomScreen();
    pre.textContent = scr ? (this.guiStudio.formatGuiScreenCode?.(scr) || "") : "";
  }

  _renderCustomWidgetInspector() {
    const scr = this._getActiveCustomScreen();
    const found = scr && this.selectedCustomNodeId ? findNodeWithParent(scr.nodes || [], this.selectedCustomNodeId) : null;
    const isZh = this.isZh();

    if (!scr || !found) {
      this.rightBodyEl.innerHTML = `
        <div class="ve-gs-panel-stack">
          <div class="ve-sb-empty-mini">${gt("gui.studio.empty_layers")}</div>
          ${scr ? `
            <details class="ve-sb-code-details" open>
              <summary>${gt("gui.studio.code_preview")}</summary>
              <pre id="gsCodePreview" class="ve-sb-code-pre">${esc(this.guiStudio.formatGuiScreenCode?.(scr) || "")}</pre>
            </details>
          ` : ""}
        </div>
      `;
      return;
    }

    const nodeId = found.node.id;
    const n = found.node;
    const props = parseNodeProperties(n.propertiesExpression);
    const flowChild = isFlowChild(found);
    const hasFlowParent = Boolean(found.parent && ["vbox", "hbox", "grid"].includes(found.parent.type));

    const isLitText = isLocalizedLiteralText(n.text);
    const plainText = isLitText ? stripRenpyQuotes(n.text) : (n.text || "");
    const bgRaw = props.background ? stripRenpyQuotes(props.background) : "";
    const bgParsed = parseHexWithAlpha(props.background, "#141926", bgRaw ? 90 : 0);
    const colorHex = parseHexWithAlpha(props.color, "#ffffff", 100).hex;
    const pad = parsePaddingTuple(props.padding);
    const images = this.assetLoader?.images || [];

    const showText = ["text", "textbutton", "label"].includes(n.type);
    const showDisp = ["add", "imagebutton"].includes(n.type);
    const showAction = ["textbutton", "imagebutton", "button", "hotspot", "key", "timer"].includes(n.type);
    const showBar = ["bar", "vbar"].includes(n.type);
    const showGrid = n.type === "grid";

    this.rightBodyEl.innerHTML = `
      <div class="ve-gs-panel-stack">
        <div class="ve-vc-insp-head">
          <div class="ve-vc-insp-title">${esc(n.type)} · ${esc(n.title || n.type)}</div>
          <div class="ve-sb-tree-tools">
            <button type="button" id="gsInspUpBtn" class="secondary ve-vc-icon-btn" title="${gt("gui.studio.move_up")}">↑</button>
            <button type="button" id="gsInspDownBtn" class="secondary ve-vc-icon-btn" title="${gt("gui.studio.move_down")}">↓</button>
            <button type="button" id="gsInspDupBtn" class="secondary ve-vc-icon-btn" title="${gt("gui.studio.duplicate_widget")}">⧉</button>
          </div>
        </div>

        ${hasFlowParent ? `
          <div class="ve-gs-flow-banner">
            <span>${flowChild ? gt("gui.studio.flow_badge", { parent: found.parent.type }) : this._tr("已转为自由定位", "自由配置の子要素", "Free-positioned child")}</span>
            <button type="button" id="gsTogglePosModeBtn" class="secondary ve-qt-mini-btn">${gt(flowChild ? "gui.studio.switch_free" : "gui.studio.switch_flow")}</button>
          </div>
        ` : ""}

        <div class="ve-qt-grid-2">
          <label class="ve-qt-field"><span>${this._tr("图层名称", "レイヤー名", "Layer Name")}</span><input id="gsPropTitle" type="text" value="${esc(n.title || "")}" /></label>
          <label class="ve-qt-field"><span>Style</span><input id="gsPropStyle" type="text" value="${esc(n.style || "")}" placeholder="auto" /></label>
        </div>

        ${showText ? `
          <div class="ve-gs-group">
            <label class="ve-qt-field">
              <span>${this._tr("显示文字（直接输入）", "表示テキスト（直接入力）", "Text Content")}</span>
              <input id="gsPropTextPlain" type="text" value="${esc(plainText)}" placeholder="${this._tr("例如：开始游戏", "例：ゲーム開始", "e.g. Start Game")}" />
            </label>
            <label class="ve-qt-check-field ve-qt-subcheck">
              <input id="gsPropTextRawCheck" type="checkbox" ${!isLitText ? "checked" : ""} />
              <span>${gt("gui.studio.raw_expr")}</span>
            </label>
          </div>
        ` : ""}

        ${showDisp ? `
          <div class="ve-gs-group">
            <label class="ve-qt-field">
              <span>${this._tr("选择项目图片", "プロジェクト画像", "Project Image")}</span>
              <select id="gsPropDispPick">
                <option value="">— ${this._tr("从 game/ 选择图片", "game/ から画像を選択", "choose from game/")} —</option>
                ${images.slice(0, 80).map((img) => `<option value="${esc(img.path)}" ${stripRenpyQuotes(n.displayable) === img.path ? "selected" : ""}>${esc(img.path)}</option>`).join("")}
              </select>
            </label>
            <label class="ve-qt-field">
              <span>${this._tr("图片路径", "画像パス", "Displayable Path")}</span>
              <input id="gsPropDisp" type="text" value="${esc(n.displayable || "")}" placeholder='"gui/frame.png"' />
            </label>
            ${n.type === "imagebutton" ? `
              <label class="ve-qt-field">
                <span>${this._tr("悬停图片", "ホバー画像", "Hover Image")}</span>
                <input id="gsPropHoverDisp" type="text" value="${esc(n.hoverDisplayable || "")}" placeholder='"gui/button/hover_background.png"' />
              </label>
            ` : ""}
          </div>
        ` : ""}

        ${showGrid ? `
          <div class="ve-qt-grid-2">
            <label class="ve-qt-field"><span>${this._tr("列数", "列数", "Columns")}</span><input id="gsPropCols" type="number" min="1" max="12" value="${esc(n.gridColumns || "2")}" /></label>
            <label class="ve-qt-field"><span>${this._tr("行数", "行数", "Rows")}</span><input id="gsPropRows" type="number" min="1" max="12" value="${esc(n.gridRows || "2")}" /></label>
          </div>
        ` : ""}

        <div class="ve-gs-group">
          <div class="ve-qt-card-title">${this._tr("位置、尺寸与间距", "配置・サイズ・余白", "Layout & Size")}</div>
          <div class="ve-qt-grid-2">
            <label class="ve-qt-field"><span>X (xpos)</span><input data-gs-pkey="xpos" type="text" value="${esc(props.xpos || "")}" ${flowChild ? "disabled placeholder='auto'" : "placeholder='auto'"} /></label>
            <label class="ve-qt-field"><span>Y (ypos)</span><input data-gs-pkey="ypos" type="text" value="${esc(props.ypos || "")}" ${flowChild ? "disabled placeholder='auto'" : "placeholder='auto'"} /></label>
            <label class="ve-qt-field"><span>${this._tr("宽度", "幅", "Width")}</span><input data-gs-pkey="xsize" type="text" value="${esc(props.xsize || "")}" placeholder="auto" /></label>
            <label class="ve-qt-field"><span>${this._tr("高度", "高さ", "Height")}</span><input data-gs-pkey="ysize" type="text" value="${esc(props.ysize || "")}" placeholder="auto" /></label>
            <label class="ve-qt-field"><span>${this._tr("左右内边距", "左右パディング", "Pad X")}</span><input id="gsPadX" type="number" min="0" max="200" value="${pad.x}" /></label>
            <label class="ve-qt-field"><span>${this._tr("上下内边距", "上下パディング", "Pad Y")}</span><input id="gsPadY" type="number" min="0" max="200" value="${pad.y}" /></label>
            ${["vbox", "hbox", "grid"].includes(n.type) ? `
              <label class="ve-qt-field"><span>${this._tr("子项间距", "要素間隔", "Spacing")}</span><input data-gs-pkey="spacing" type="number" min="0" max="120" value="${esc(props.spacing || "12")}" /></label>
            ` : ""}
          </div>
        </div>

        <div class="ve-gs-group">
          <div class="ve-qt-card-title">${this._tr("外观配色", "外観・カラー", "Appearance")}</div>
          <div class="ve-qt-grid-2">
            <label class="ve-qt-color-item">
              <span>${this._tr("背景颜色", "背景色", "BG Color")}</span>
              <div class="ve-qt-color-row">
                <input id="gsBgColor" type="color" value="${bgParsed.hex}" />
                <input id="gsBgAlpha" type="range" min="0" max="100" value="${bgParsed.alpha}" title="Opacity" />
              </div>
            </label>
            <label class="ve-qt-color-item">
              <span>${this._tr("文字颜色 / 字号", "文字色 / サイズ", "Text Color / Size")}</span>
              <div class="ve-qt-color-row">
                <input id="gsTextColor" type="color" value="${colorHex}" />
                <input data-gs-pkey="size" type="number" min="10" max="120" value="${esc(props.size || "")}" placeholder="24" />
              </div>
            </label>
          </div>
          <label class="ve-qt-field">
            <span>${this._tr("背景图片（可选，留空用纯色）", "背景画像（任意・空欄で単色）", "Background Image (optional)")}</span>
            <select id="gsBgImagePick">
              <option value="">— ${this._tr("使用背景纯色 / 透明", "背景単色 / 透過を使用", "Solid color / none")} —</option>
              ${images.slice(0, 80).map((img) => `<option value="${esc(img.path)}" ${bgRaw === img.path ? "selected" : ""}>${esc(img.path)}</option>`).join("")}
            </select>
          </label>
        </div>

        ${showAction ? `
          <div class="ve-gs-group">
            <div class="ve-qt-card-title">${this._tr("点击行为 (Action)", "クリックアクション (Action)", "Click Action")}</div>
            <label class="ve-qt-field">
              <span>${this._tr("动作类型", "アクション種別", "Action")}</span>
              <select id="gsActionKind">
                ${ACTION_PRESETS.map((a) => `<option value="${a.value}" ${(n.actionKind || "none") === a.value ? "selected" : ""}>${this._pickLabel(a)}</option>`).join("")}
              </select>
            </label>
            ${n.actionKind && n.actionKind !== "none" && n.actionKind !== "raw" && !["Return", "Start", "Quit"].includes(n.actionKind) ? `
              <label class="ve-qt-field">
                <span>${this._tr("参数", "引数", "Arguments")}</span>
                <input id="gsActionArgs" type="text" value="${esc(n.actionArgs || "")}" placeholder='"preferences"' spellcheck="false" />
              </label>
            ` : ""}
            ${n.actionKind === "raw" ? `
              <label class="ve-qt-field">
                <span>${this._tr("自定义 Action 表达式", "カスタム Action 式", "Raw Action")}</span>
                <input id="gsActionRaw" type="text" value="${esc(n.actionRaw || "")}" placeholder='[SetVariable("x", 1), Return()]' spellcheck="false" />
              </label>
            ` : ""}
          </div>
        ` : ""}

        ${showBar ? `
          <div class="ve-gs-group">
            <label class="ve-qt-field">
              <span>${this._tr("数值绑定 (Value)", "値バインディング (Value)", "Bar Value")}</span>
              <input id="gsValueRaw" type="text" value="${esc(n.valueRaw || "StaticValue(72, 100)")}" placeholder="StaticValue(72, 100)" spellcheck="false" />
            </label>
          </div>
        ` : ""}

        <div class="ve-gs-danger-bar">
          <button type="button" id="gsDeleteWidgetBtn" class="danger-button ve-gs-full-btn">${gt("gui.studio.delete_widget")} (Del)</button>
        </div>

        <details class="ve-sb-code-details">
          <summary>${gt("gui.studio.code_preview")}</summary>
          <pre id="gsCodePreview" class="ve-sb-code-pre">${esc(this.guiStudio.formatGuiScreenCode?.(scr) || "")}</pre>
        </details>
      </div>
    `;

    // EVERY listener below fetches fresh node by `nodeId` — ZERO stale-closure bugs!
    this.rightBodyEl.querySelector("#gsInspUpBtn")?.addEventListener("click", () => this.moveCustomNode(-1, nodeId));
    this.rightBodyEl.querySelector("#gsInspDownBtn")?.addEventListener("click", () => this.moveCustomNode(1, nodeId));
    this.rightBodyEl.querySelector("#gsInspDupBtn")?.addEventListener("click", () => this.duplicateCustomNode(nodeId));
    this.rightBodyEl.querySelector("#gsTogglePosModeBtn")?.addEventListener("click", () => this.toggleFlowFreePosition(nodeId));
    this.rightBodyEl.querySelector("#gsDeleteWidgetBtn")?.addEventListener("click", () => this.deleteCustomNode(nodeId));

    const bindFreshField = (sel, field) => {
      this.rightBodyEl.querySelector(sel)?.addEventListener("input", (e) => {
        this._withFreshCustomNode(nodeId, (liveNode) => { liveNode[field] = e.target.value; });
        if (field === "title") {
          const nameEl = this.layersListEl.querySelector(`[data-gs-node-id="${nodeId}"] .ve-sb-node-name`);
          if (nameEl) nameEl.textContent = e.target.value || n.type;
        }
        this._queueSave(`Updated ${field}.`);
      });
    };
    bindFreshField("#gsPropTitle", "title");
    bindFreshField("#gsPropStyle", "style");
    bindFreshField("#gsPropDisp", "displayable");
    bindFreshField("#gsPropHoverDisp", "hoverDisplayable");
    bindFreshField("#gsPropCols", "gridColumns");
    bindFreshField("#gsPropRows", "gridRows");
    bindFreshField("#gsActionArgs", "actionArgs");
    bindFreshField("#gsActionRaw", "actionRaw");

    // Plain-language text + raw toggle
    const textIn = this.rightBodyEl.querySelector("#gsPropTextPlain");
    const rawChk = this.rightBodyEl.querySelector("#gsPropTextRawCheck");
    const syncText = () => {
      this._withFreshCustomNode(nodeId, (liveNode) => {
        liveNode.text = toRenpyDisplayText(textIn.value, Boolean(rawChk?.checked));
      });
      this._queueSave("Updated widget text.");
    };
    textIn?.addEventListener("input", syncText);
    rawChk?.addEventListener("change", syncText);

    // Image picker
    this.rightBodyEl.querySelector("#gsPropDispPick")?.addEventListener("change", (e) => {
      if (!e.target.value) return;
      const quoted = quoteRenpyString(e.target.value);
      this._withFreshCustomNode(nodeId, (liveNode) => { liveNode.displayable = quoted; });
      const dispIn = this.rightBodyEl.querySelector("#gsPropDisp");
      if (dispIn) dispIn.value = quoted;
      this._queueSave("Updated widget image.");
    });

    // Layout properties (xpos/ypos/xsize/ysize/spacing/size)
    this.rightBodyEl.querySelectorAll("[data-gs-pkey]").forEach((inp) => {
      inp.addEventListener("input", () => {
        this._withFreshCustomNode(nodeId, (liveNode) => {
          liveNode.propertiesExpression = setNodePropertyLine(liveNode.propertiesExpression, inp.dataset.gsPkey, inp.value);
        });
        this._queueSave(`Updated ${inp.dataset.gsPkey}.`);
      });
    });

    // Padding X / Y
    const padX = this.rightBodyEl.querySelector("#gsPadX");
    const padY = this.rightBodyEl.querySelector("#gsPadY");
    const syncPad = () => {
      const tuple = formatPaddingTuple(padX.value, padY.value);
      this._withFreshCustomNode(nodeId, (liveNode) => {
        liveNode.propertiesExpression = setNodePropertyLine(liveNode.propertiesExpression, "padding", tuple);
      });
      this._queueSave("Updated widget padding.");
    };
    padX?.addEventListener("input", syncPad);
    padY?.addEventListener("input", syncPad);

    // Background color + opacity slider
    const bgCol = this.rightBodyEl.querySelector("#gsBgColor");
    const bgAlpha = this.rightBodyEl.querySelector("#gsBgAlpha");
    const bgImgPick = this.rightBodyEl.querySelector("#gsBgImagePick");
    const syncBgColor = () => {
      const alpha = Number(bgAlpha.value);
      const expr = alpha <= 0 ? "" : formatHexWithAlpha(bgCol.value, alpha);
      if (bgImgPick) bgImgPick.value = "";
      this._withFreshCustomNode(nodeId, (liveNode) => {
        liveNode.propertiesExpression = setNodePropertyLine(liveNode.propertiesExpression, "background", expr);
      });
      this._queueSave("Updated background color.");
    };
    bgCol?.addEventListener("input", () => {
      if (Number(bgAlpha.value) === 0) bgAlpha.value = "90";
      syncBgColor();
    });
    bgAlpha?.addEventListener("input", syncBgColor);
    bgImgPick?.addEventListener("change", () => {
      const expr = bgImgPick.value ? quoteRenpyString(bgImgPick.value) : "";
      this._withFreshCustomNode(nodeId, (liveNode) => {
        liveNode.propertiesExpression = setNodePropertyLine(liveNode.propertiesExpression, "background", expr);
      });
      this._queueSave("Updated background image.");
    });

    // Text color
    this.rightBodyEl.querySelector("#gsTextColor")?.addEventListener("input", (e) => {
      this._withFreshCustomNode(nodeId, (liveNode) => {
        liveNode.propertiesExpression = setNodePropertyLine(liveNode.propertiesExpression, "color", quoteRenpyString(e.target.value));
      });
      this._queueSave("Updated text color.");
    });

    // Action selector
    this.rightBodyEl.querySelector("#gsActionKind")?.addEventListener("change", (e) => {
      this._withFreshCustomNode(nodeId, (liveNode) => { liveNode.actionKind = e.target.value; });
      this.guiStudio.saveProjectState("Updated widget action.");
      this._renderCustomWidgetInspector();
    });

    // Bar value
    this.rightBodyEl.querySelector("#gsValueRaw")?.addEventListener("input", (e) => {
      this._withFreshCustomNode(nodeId, (liveNode) => {
        liveNode.valueKind = "raw";
        liveNode.valueRaw = e.target.value;
      });
      this._queueSave("Updated bar value.");
    });
  }
}
