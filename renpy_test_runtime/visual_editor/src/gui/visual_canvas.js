/* Ren'Py Visual Editor — Tier 2 WYSIWYG 16:9 Screen Canvas Workbench (v0.8) */

import {
  formatBordersExpr,
  getGuiVarRaw,
  normalizeHexColor,
  parseBordersExpr,
  quoteRenpyString,
  setGuiVarRaw,
} from "./gui_state_helpers.js";
import {
  getScreenElements,
  renderGuiScreenMarkup,
  resolveExtendedGuiMetrics,
} from "./screen_preview.js";
import { gt } from "./gui_i18n.js";

const SCREEN_TABS = [
  { id: "say", i18n: "gui.vc.screen.say" },
  { id: "main_menu", i18n: "gui.vc.screen.main_menu" },
  { id: "choice", i18n: "gui.vc.screen.choice" },
  { id: "save", i18n: "gui.vc.screen.save" },
  { id: "preferences", i18n: "gui.vc.screen.preferences" },
  { id: "quick_menu", i18n: "gui.vc.screen.quick_menu" },
];

const WIDGET_STATES = [
  { id: "idle", i18n: "gui.vc.state.idle" },
  { id: "hover", i18n: "gui.vc.state.hover" },
  { id: "selected", i18n: "gui.vc.state.selected" },
  { id: "insensitive", i18n: "gui.vc.state.insensitive" },
];

export class VisualCanvasWorkbench {
  constructor(mountEl, { guiStudio, assetLoader, nineSliceModal, onChanged }) {
    this.mountEl = mountEl;
    this.guiStudio = guiStudio;
    this.assetLoader = assetLoader;
    this.nineSliceModal = nineSliceModal;
    this.onChanged = onChanged;

    this.activeScreen = "say";
    this.widgetState = "idle";
    this.showBoxModel = true;
    this.selectedElId = "textbox";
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

  _buildDom() {
    this.mountEl.innerHTML = `
      <div class="ve-vc-shell">
        <header class="ve-vc-toolbar">
          <div class="ve-vc-screen-tabs" id="vcScreenTabs">
            ${SCREEN_TABS.map((s) => `
              <button type="button" class="ve-vc-tab ${s.id === this.activeScreen ? "is-active" : ""}" data-vc-screen="${s.id}" data-vc-i18n="${s.i18n}">${gt(s.i18n)}</button>
            `).join("")}
          </div>

          <div class="ve-vc-toolbar-right">
            <div class="ve-vc-state-seg" id="vcStateSeg">
              ${WIDGET_STATES.map((st) => `
                <button type="button" class="ve-vc-seg-btn ${st.id === this.widgetState ? "is-active" : ""}" data-vc-state="${st.id}" data-vc-i18n="${st.i18n}">${gt(st.i18n)}</button>
              `).join("")}
            </div>
            <button type="button" id="vcBoxModelBtn" class="ve-vc-toggle is-active" data-vc-i18n="gui.vc.box_model">${gt("gui.vc.box_model")}</button>
            <button type="button" id="vcOpenTreeBtn" class="secondary ve-qt-mini-btn" data-vc-i18n="gui.vc.open_tree">${gt("gui.vc.open_tree")}</button>
          </div>
        </header>

        <div class="ve-vc-body">
          <aside class="ve-vc-layers-col">
            <div class="ve-vc-col-head" data-vc-i18n="gui.vc.layers">${gt("gui.vc.layers")}</div>
            <div id="vcLayersList" class="ve-vc-layers-list"></div>
            <p class="ve-vc-hint" data-vc-i18n="gui.vc.hint">${gt("gui.vc.hint")}</p>
          </aside>

          <div class="ve-vc-canvas-col">
            <div class="ve-vc-frame" id="vcStageFrame">
              <div class="ve-vc-canvas" id="vcStageCanvas">
                <div class="ve-vc-screen-layer" id="vcScreenLayer"></div>
                <div class="ve-vc-overlay-layer" id="vcOverlayLayer"></div>
              </div>
            </div>
          </div>

          <aside class="ve-vc-inspector-col">
            <div class="ve-vc-col-head" data-vc-i18n="gui.vc.inspector">${gt("gui.vc.inspector")}</div>
            <div id="vcInspectorBody" class="ve-vc-inspector-body"></div>
          </aside>
        </div>
      </div>
    `;

    this.layersListEl = this.mountEl.querySelector("#vcLayersList");
    this.frameEl = this.mountEl.querySelector("#vcStageFrame");
    this.canvasEl = this.mountEl.querySelector("#vcStageCanvas");
    this.screenLayerEl = this.mountEl.querySelector("#vcScreenLayer");
    this.overlayLayerEl = this.mountEl.querySelector("#vcOverlayLayer");
    this.inspectorBodyEl = this.mountEl.querySelector("#vcInspectorBody");
    this.boxModelBtn = this.mountEl.querySelector("#vcBoxModelBtn");
  }

  _bindEvents() {
    this.mountEl.querySelectorAll("[data-vc-screen]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeScreen = btn.dataset.vcScreen;
        this.mountEl.querySelectorAll("[data-vc-screen]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.vcScreen === this.activeScreen);
        });
        const m = resolveExtendedGuiMetrics(this.guiStudio.getState(), this.assetLoader);
        const els = getScreenElements(this.activeScreen, m);
        this.selectedElId = els[0]?.id || null;
        this.render();
      });
    });

    this.mountEl.querySelectorAll("[data-vc-state]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.widgetState = btn.dataset.vcState;
        this.mountEl.querySelectorAll("[data-vc-state]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.vcState === this.widgetState);
        });
        this.renderCanvas();
      });
    });

    this.boxModelBtn.addEventListener("click", () => {
      this.showBoxModel = !this.showBoxModel;
      this.boxModelBtn.classList.toggle("is-active", this.showBoxModel);
      this.renderCanvas();
    });

    this.mountEl.querySelector("#vcOpenTreeBtn").addEventListener("click", () => {
      this.guiStudio.openScreenInTree?.(this.activeScreen);
    });

    window.addEventListener("pointermove", (e) => this._handlePointerMove(e));
    window.addEventListener("pointerup", () => this._handlePointerUp());
  }

  _queueSave(message) {
    this.renderCanvas();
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

  render() {
    const state = this.guiStudio.getState();
    if (!state) return;

    this.mountEl.querySelectorAll("[data-vc-i18n]").forEach((el) => {
      el.textContent = gt(el.dataset.vcI18n);
    });

    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    this.stageW = m.W;
    this.stageH = m.H;
    const elements = getScreenElements(this.activeScreen, m);
    if (!elements.some((e) => e.id === this.selectedElId)) {
      this.selectedElId = elements[0]?.id || null;
    }

    const isZh = this._isZh();
    this.layersListEl.innerHTML = elements.map((el) => `
      <button type="button" class="ve-vc-layer-btn ${el.id === this.selectedElId ? "is-active" : ""}" data-layer-id="${el.id}">
        <span>${isZh ? el.labelZh : el.label}</span>
        <code>${Math.round(el.rect.w)}×${Math.round(el.rect.h)}</code>
      </button>
    `).join("");

    this.layersListEl.querySelectorAll("[data-layer-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selectedElId = btn.dataset.layerId;
        this.render();
      });
    });

    this.renderCanvas();
    this._renderInspector(m, elements.find((e) => e.id === this.selectedElId) || null);
  }

  renderCanvas() {
    const state = this.guiStudio.getState();
    if (!state) return;
    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    this.stageW = m.W;
    this.stageH = m.H;
    this._updateScale();

    this.screenLayerEl.innerHTML = renderGuiScreenMarkup(this.activeScreen, m, {
      widgetState: this.widgetState,
    });

    const elements = getScreenElements(this.activeScreen, m);
    this.overlayLayerEl.innerHTML = "";
    const inv = 1 / Math.max(0.2, this.fitScale);

    elements.forEach((el) => {
      const isSel = el.id === this.selectedElId;
      const box = document.createElement("div");
      box.className = `ve-vc-el-box ${isSel ? "is-selected" : ""}`;
      box.dataset.vcBoxId = el.id;
      box.style.left = `${el.rect.x}px`;
      box.style.top = `${el.rect.y}px`;
      box.style.width = `${el.rect.w}px`;
      box.style.height = `${el.rect.h}px`;
      box.style.setProperty("--vc-inv", `${inv}`);

      // Box-Model overlay (padding + margin bands)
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

      const canMove = Boolean(el.moveVars?.xVar || el.moveVars?.yVar || el.moveVars?.yAlignVar);
      if (isSel && canMove) {
        box.style.cursor = "move";
      }

      box.addEventListener("pointerdown", (e) => {
        if (e.button !== 0 || e.target.closest(".ve-vc-resize-handle")) return;
        e.stopPropagation();
        const wasSelected = this.selectedElId === el.id;
        this.selectedElId = el.id;
        if (!wasSelected) {
          this.render();
        }
        if (canMove) {
          this.dragCtx = {
            mode: "move",
            el,
            startClientX: e.clientX,
            startClientY: e.clientY,
            startRect: { ...el.rect },
            startYalign: m.textboxYalign,
          };
        }
      });

      if (isSel && el.resizeVars?.wVar) {
        const hE = document.createElement("div");
        hE.className = "ve-vc-resize-handle ve-vc-handle-e";
        hE.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.dragCtx = { mode: "resize-w", el, startClientX: e.clientX, startClientY: e.clientY, startRect: { ...el.rect } };
        });
        box.appendChild(hE);
      }
      if (isSel && el.resizeVars?.hVar) {
        const hN = document.createElement("div");
        hN.className = "ve-vc-resize-handle ve-vc-handle-n";
        hN.addEventListener("pointerdown", (e) => {
          e.stopPropagation();
          this.dragCtx = { mode: "resize-h", el, startClientX: e.clientX, startClientY: e.clientY, startRect: { ...el.rect } };
        });
        box.appendChild(hN);
      }

      this.overlayLayerEl.appendChild(box);
    });
  }

  _handlePointerMove(e) {
    if (!this.dragCtx) return;
    const dx = (e.clientX - this.dragCtx.startClientX) / this.fitScale;
    const dy = (e.clientY - this.dragCtx.startClientY) / this.fitScale;
    const state = this.guiStudio.getState();
    const { mode, el, startRect } = this.dragCtx;

    if (mode === "move") {
      if (el.moveVars?.xVar) {
        setGuiVarRaw(state, el.moveVars.xVar, `${Math.round(startRect.x + dx)}`);
      }
      if (el.moveVars?.yVar) {
        const relY = Math.round((startRect.y - (el.moveVars.baseTop || 0)) + dy);
        setGuiVarRaw(state, el.moveVars.yVar, `${relY}`);
      }
      if (el.moveVars?.yAlignVar) {
        const avail = Math.max(1, this.stageH - startRect.h);
        const nextAlign = Math.max(0, Math.min(1, Number(((startRect.y + dy) / avail).toFixed(3))));
        setGuiVarRaw(state, el.moveVars.yAlignVar, `${nextAlign}`);
      }
    } else if (mode === "resize-w" && el.resizeVars?.wVar) {
      const nextW = Math.max(80, Math.min(this.stageW, Math.round(startRect.w + dx)));
      setGuiVarRaw(state, el.resizeVars.wVar, `${nextW}`);
    } else if (mode === "resize-h" && el.resizeVars?.hVar) {
      const deltaH = el.id === "textbox" ? -dy : dy;
      const nextH = Math.max(36, Math.min(Math.round(this.stageH * 0.7), Math.round(startRect.h + deltaH)));
      setGuiVarRaw(state, el.resizeVars.hVar, `${nextH}`);
    }

    this.renderCanvas();
    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    const updated = getScreenElements(this.activeScreen, m).find((x) => x.id === el.id);
    if (updated) this._renderInspector(m, updated);
  }

  _handlePointerUp() {
    if (!this.dragCtx) return;
    this.dragCtx = null;
    this.guiStudio.saveProjectState("Updated GUI layout from 16:9 canvas.");
    this.onChanged?.();
  }

  _renderInspector(m, el) {
    if (!el) {
      this.inspectorBodyEl.innerHTML = "";
      return;
    }
    const state = this.guiStudio.getState();
    const isZh = this._isZh();

    const sliders = [];
    if (el.id === "textbox") {
      sliders.push(
        { label: "textbox_height", varName: "textbox_height", min: 80, max: Math.round(m.H * 0.6), val: m.textboxHeight },
        { label: "textbox_yalign", varName: "textbox_yalign", min: 0, max: 1, step: 0.02, val: m.textboxYalign },
      );
    } else if (el.id === "namebox") {
      sliders.push(
        { label: "name_xpos", varName: "name_xpos", min: 0, max: m.W, val: m.nameXpos },
        { label: "name_ypos", varName: "name_ypos", min: -120, max: m.textboxHeight, val: m.nameYpos },
        { label: "name_text_size", varName: "name_text_size", min: 14, max: 72, val: m.nameTextSize },
      );
    } else if (el.id === "dialogue_text") {
      sliders.push(
        { label: "dialogue_xpos", varName: "dialogue_xpos", min: 0, max: m.W, val: m.dialogueXpos },
        { label: "dialogue_ypos", varName: "dialogue_ypos", min: 0, max: m.textboxHeight, val: m.dialogueYpos },
        { label: "dialogue_width", varName: "dialogue_width", min: 200, max: m.W, val: m.dialogueWidth },
        { label: "text_size", varName: "text_size", min: 12, max: 64, val: m.textSize },
      );
    } else if (el.id === "main_nav") {
      sliders.push(
        { label: "navigation_xpos", varName: "navigation_xpos", min: 0, max: Math.round(m.W * 0.6), val: m.navigationXpos },
        { label: "navigation_spacing", varName: "navigation_spacing", min: 0, max: 40, val: m.navigationSpacing },
        { label: "interface_text_size", varName: "interface_text_size", min: 12, max: 64, val: m.interfaceTextSize },
      );
    } else if (el.id === "main_title") {
      sliders.push(
        { label: "title_text_size", varName: "title_text_size", min: 20, max: 120, val: m.titleTextSize },
      );
    } else if (el.id === "choice_stack") {
      sliders.push(
        { label: "choice_button_width", varName: "choice_button_width", min: 260, max: m.W, val: m.choiceButtonWidth },
        { label: "choice_spacing", varName: "choice_spacing", min: 4, max: 80, val: m.choiceSpacing },
      );
    } else if (el.id === "save_grid") {
      sliders.push(
        { label: "file_slot_cols", varName: "file_slot_cols", min: 1, max: 5, val: m.fileSlotCols },
        { label: "file_slot_rows", varName: "file_slot_rows", min: 1, max: 4, val: m.fileSlotRows },
        { label: "slot_button_width", varName: "slot_button_width", min: 140, max: 460, val: m.slotButtonWidth },
        { label: "slot_button_height", varName: "slot_button_height", min: 100, max: 360, val: m.slotButtonHeight },
      );
    } else if (el.id === "quick_menu_bar") {
      sliders.push(
        { label: "quick_text_size", varName: "quick_text_size", min: 10, max: 36, val: m.quickTextSize },
      );
    }

    const accentHex = normalizeHexColor(getGuiVarRaw(state, "accent_color"), m.accentColor);
    const hoverHex = normalizeHexColor(getGuiVarRaw(state, "hover_color"), m.hoverColor);
    const bordersVals = el.bordersVar ? parseBordersExpr(getGuiVarRaw(state, el.bordersVar), el.padding || [5, 5, 5, 5]) : null;

    this.inspectorBodyEl.innerHTML = `
      <div class="ve-vc-insp-title">${isZh ? el.labelZh : el.label}</div>
      <div class="ve-vc-insp-meta">X:${Math.round(el.rect.x)} Y:${Math.round(el.rect.y)} · ${Math.round(el.rect.w)}×${Math.round(el.rect.h)}px</div>

      ${sliders.map((s) => `
        <div class="ve-vc-slider-block">
          <div class="ve-qt-slider-head">
            <span>${s.label}</span>
            <input type="number" class="ve-qt-num-mini" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${s.val}" data-vc-num="${s.varName}" />
          </div>
          <input type="range" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${s.val}" data-vc-range="${s.varName}" />
        </div>
      `).join("")}

      <div class="ve-vc-color-pair">
        <label class="ve-qt-color-item">
          <span>accent_color</span>
          <div class="ve-qt-color-row">
            <input type="color" value="${accentHex}" data-vc-color="accent_color" />
            <code>${accentHex}</code>
          </div>
        </label>
        <label class="ve-qt-color-item">
          <span>hover_color</span>
          <div class="ve-qt-color-row">
            <input type="color" value="${hoverHex}" data-vc-color="hover_color" />
            <code>${hoverHex}</code>
          </div>
        </label>
      </div>

      ${el.bordersVar ? `
        <div class="ve-vc-9slice-box">
          <div class="ve-qt-slider-head">
            <span>gui.${el.bordersVar}</span>
            <code>${formatBordersExpr(bordersVals)}</code>
          </div>
          <button type="button" id="vcOpen9SliceBtn" class="primary ve-qt-mini-btn">${gt("gui.vc.open_9slice")}</button>
        </div>
      ` : ""}
    `;

    this.inspectorBodyEl.querySelectorAll("[data-vc-range]").forEach((range) => {
      const varName = range.dataset.vcRange;
      const num = this.inspectorBodyEl.querySelector(`[data-vc-num="${varName}"]`);
      const apply = (val) => {
        range.value = `${val}`;
        num.value = `${val}`;
        setGuiVarRaw(this.guiStudio.getState(), varName, `${val}`);
        this._queueSave(`Updated gui.${varName}.`);
      };
      range.addEventListener("input", () => apply(range.value));
      num.addEventListener("input", () => apply(num.value));
    });

    this.inspectorBodyEl.querySelectorAll("[data-vc-color]").forEach((picker) => {
      picker.addEventListener("input", () => {
        setGuiVarRaw(this.guiStudio.getState(), picker.dataset.vcColor, quoteRenpyString(picker.value));
        this._queueSave(`Updated gui.${picker.dataset.vcColor}.`);
      });
    });

    this.inspectorBodyEl.querySelector("#vcOpen9SliceBtn")?.addEventListener("click", () => {
      const path = el.imageSlot || "gui/frame.png";
      const meta = this.assetLoader.findImageMeta(path);
      const url = meta ? this.assetLoader.buildProjectFileUrl(meta.path) : "";
      this.nineSliceModal.open({
        imageUrl: url,
        imagePath: path,
        bordersVar: el.bordersVar,
        rawBorders: getGuiVarRaw(this.guiStudio.getState(), el.bordersVar),
        onApply: ({ expr }) => {
          setGuiVarRaw(this.guiStudio.getState(), el.bordersVar, expr);
          this.guiStudio.saveProjectState(`Updated gui.${el.bordersVar} = ${expr}.`);
          this.render();
          this.onChanged?.();
        },
      });
    });
  }
}
