/* Ren'Py Visual Editor — Fullscreen 16:9 Stage & Keyframe/Preset/MatrixColor Director (Option 2, State B) */

import {
  BUILTIN_POSITIONS,
  DEFAULT_MATRIX_COLOR,
  computeSpriteRect,
  convertTransformCoordMode,
  normalizeMatrixColor,
  normalizeStageTransform,
  reanchorWithoutJump,
  roundFloat,
} from "./stage_math.js";
import {
  MOTION_PRESETS,
  WARPER_LIST,
  compileStageMotion,
  createKeyframe,
  evaluateMotionAtTime,
  generateStageAtlLines,
  getMotionPresetById,
  normalizeStageMotion,
  sanitizeTransformName,
} from "./atl_engine.js";
import { buildStageContextSnapshot } from "./context_replay.js";
import { launchRealRenpyPreview } from "./preview_launcher.js";
import { StageViewport } from "./stage_renderer.js";
import { st } from "./stage_i18n.js";

const COLOR_MOOD_PRESETS = [
  { id: "neutral", label: "Reset", labelZh: "还原", labelJa: "リセット", mc: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: "#ffffff" } },
  { id: "dim", label: "Dim", labelZh: "非说话变暗", labelJa: "非発話ディム", mc: { brightness: -0.28, saturation: 0.78, contrast: 1, sepia: 0, tint: "#ffffff" } },
  { id: "sepia", label: "Flashback", labelZh: "回忆泛黄", labelJa: "回想セピア", mc: { brightness: -0.05, saturation: 0.8, contrast: 1.05, sepia: 0.72, tint: "#ffeed4" } },
  { id: "sunset", label: "Sunset", labelZh: "黄昏暖调", labelJa: "夕焼け暖色", mc: { brightness: 0.04, saturation: 1.15, contrast: 1.04, sepia: 0.15, tint: "#ffc999" } },
  { id: "night", label: "Night", labelZh: "夜晚冷调", labelJa: "夜・寒色", mc: { brightness: -0.18, saturation: 0.85, contrast: 1.08, sepia: 0, tint: "#9cb8e8" } },
];

const ANCHOR_GRID = [
  { x: 0, y: 0, label: "TL" },
  { x: 0.5, y: 0, label: "TC" },
  { x: 1, y: 0, label: "TR" },
  { x: 0, y: 0.5, label: "ML" },
  { x: 0.5, y: 0.5, label: "C" },
  { x: 1, y: 0.5, label: "MR" },
  { x: 0, y: 1, label: "BL" },
  { x: 0.5, y: 1, label: "BC" },
  { x: 1, y: 1, label: "BR" },
];

export class StageDirectorModal {
  constructor(hostEl, { studio, assetLoader, onApplied }) {
    this.hostEl = hostEl;
    this.studio = studio;
    this.assetLoader = assetLoader;
    this.onApplied = onApplied;

    this.isOpen = false;
    this.mode = "node"; // "node" | "transform"
    this.targetNodeId = null;
    this.targetTransformId = null;
    this.isCamera = false;
    this.activeTargetKey = null;

    this.draftTransform = normalizeStageTransform(null, "center");
    this.draftMotion = normalizeStageMotion(null);
    this.draftTransformName = "";
    this.selectedKeyframeIndex = -1;
    this.showSafeZone = true;
    this.showGrid = true;
    this.showMotionPath = true;
    this.showAtlPreview = false;
    this.isPlaying = false;
    this.snapshot = null;

    this._buildDom();
    this.viewport = new StageViewport(this.stageMountEl, {
      interactive: true,
      assetLoader: this.assetLoader,
      showSafeZone: this.showSafeZone,
      showGrid: this.showGrid,
      showMotionPath: this.showMotionPath,
      onTransformChange: (nextTransform) => this._handleStageDrag(nextTransform, false),
      onTransformCommit: (nextTransform) => this._handleStageDrag(nextTransform, true),
      onSelectSprite: (sprite) => this._handleSwitchToLayerNode(sprite?.nodeId),
      onBubbleAreaChange: (nodeId, area, isCommit) => {
        this.studio.updateNodeById?.(nodeId, {
          dialogueBubbleEnabled: true,
          dialogueBubbleArea: area,
        }, { render: isCommit, save: isCommit });
      },
      onNaturalDimensionsUpdated: () => this._syncMotionPathOverlay(),
      onPlaybackTick: (cur, total) => this._updatePlaybackReadout(cur, total),
      onPlaybackEnd: () => {
        this.isPlaying = false;
        this._syncPlayButton();
      },
    });
    this._bindGlobalKeys();
  }

  _isZh() {
    const loc = window.visualEditorI18n?.getLocale?.() || "en";
    return loc.startsWith("zh");
  }

  _isJa() {
    const loc = window.visualEditorI18n?.getLocale?.() || "en";
    return loc === "ja";
  }

  _pickLabel(item) {
    if (this._isZh() && item.labelZh) return item.labelZh;
    if (this._isJa() && item.labelJa) return item.labelJa;
    return item.label;
  }

  _buildDom() {
    this.hostEl.innerHTML = "";
    this.backdropEl = document.createElement("div");
    this.backdropEl.id = "stageDirectorBackdrop";
    this.backdropEl.className = "ve-director-backdrop hidden";
    this.backdropEl.setAttribute("role", "dialog");
    this.backdropEl.setAttribute("aria-modal", "true");

    this.backdropEl.innerHTML = `
      <div class="ve-director-shell">
        <header class="ve-director-topbar">
          <div class="ve-director-topbar-left">
            <button id="directorBackBtn" class="secondary ve-dir-btn" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>
              <span data-dir-i18n="stage.director.back">${st("stage.director.back")}</span>
            </button>
            <div class="ve-director-title-wrap">
              <strong id="directorTargetTitle">16:9 Stage Director</strong>
              <span id="directorTargetSub" class="ve-director-subtitle"></span>
            </div>
          </div>

          <div class="ve-director-topbar-center">
            <button id="directorSafeZoneBtn" class="ve-dir-toggle is-active" type="button" data-dir-i18n="stage.director.safezone">${st("stage.director.safezone")}</button>
            <button id="directorGridBtn" class="ve-dir-toggle is-active" type="button" data-dir-i18n="stage.director.grid">${st("stage.director.grid")}</button>
            <button id="directorPathBtn" class="ve-dir-toggle is-active" type="button" data-dir-i18n="stage.director.path">${st("stage.director.path")}</button>
            <div class="ve-dir-sep"></div>
            <button id="directorPlayBtn" class="ve-dir-play-btn" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
              <span id="directorPlayLabel">${st("stage.director.play")}</span>
            </button>
            <span id="directorTimeReadout" class="ve-dir-time-readout">0.00s</span>
          </div>

          <div class="ve-director-topbar-right">
            <button id="directorLaunchBtn" class="secondary ve-dir-btn" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
              <span data-dir-i18n="stage.director.run_renpy">${st("stage.director.run_renpy")}</span>
            </button>
            <button id="directorAtlToggleBtn" class="secondary ve-dir-btn" type="button" data-dir-i18n="stage.director.atl_preview">${st("stage.director.atl_preview")}</button>
            <button id="directorDiscardBtn" class="secondary ve-dir-btn" type="button" data-dir-i18n="stage.director.discard">${st("stage.director.discard")}</button>
            <button id="directorApplyBtn" class="primary ve-dir-btn" type="button" data-dir-i18n="stage.director.apply">${st("stage.director.apply")}</button>
          </div>
        </header>

        <div class="ve-director-main">
          <div class="ve-director-stage-area">
            <div id="directorStageMount" class="ve-director-stage-mount"></div>
            <div id="directorAtlDrawer" class="ve-director-atl-drawer hidden">
              <div class="ve-director-atl-head">
                <strong>Ren'Py ATL</strong>
                <button id="directorAtlCopyBtn" class="secondary ve-dir-mini-btn" type="button">Copy</button>
              </div>
              <pre id="directorAtlCode" class="ve-director-atl-code"></pre>
            </div>
          </div>

          <aside class="ve-director-inspector" id="directorInspector">
            <div id="directorTransformNameRow" class="ve-dir-section hidden">
              <label class="ve-dir-field">
                <span>Transform Name</span>
                <input id="directorTransformNameInput" type="text" placeholder="e.g. hero_slide_in" />
              </label>
            </div>

            <div class="ve-dir-section">
              <div class="ve-dir-section-title" data-dir-i18n="stage.director.layers">${st("stage.director.layers")}</div>
              <div id="directorLayersList" class="ve-dir-layers-list"></div>
            </div>

            <div class="ve-dir-section">
              <div class="ve-dir-section-head">
                <span class="ve-dir-section-title" data-dir-i18n="stage.director.transform">${st("stage.director.transform")}</span>
                <div class="ve-dir-seg">
                  <button id="directorCoordRelBtn" class="ve-dir-seg-btn is-active" type="button">0–1</button>
                  <button id="directorCoordPxBtn" class="ve-dir-seg-btn" type="button">px</button>
                </div>
              </div>

              <div class="ve-dir-preset-chips" id="directorPositionPresets">
                <button type="button" data-pos-preset="left">left</button>
                <button type="button" data-pos-preset="center">center</button>
                <button type="button" data-pos-preset="right">right</button>
                <button type="button" data-pos-preset="truecenter">truecenter</button>
                <button type="button" data-pos-preset="offscreenleft">off-L</button>
                <button type="button" data-pos-preset="offscreenright">off-R</button>
              </div>

              <div class="ve-dir-grid-2">
                <label class="ve-dir-field"><span>xpos</span><input id="dirXpos" type="number" step="0.01" /></label>
                <label class="ve-dir-field"><span>ypos</span><input id="dirYpos" type="number" step="0.01" /></label>
                <label class="ve-dir-field"><span>xoffset</span><input id="dirXoffset" type="number" step="1" /></label>
                <label class="ve-dir-field"><span>yoffset</span><input id="dirYoffset" type="number" step="1" /></label>
                <label class="ve-dir-field"><span>zoom</span><input id="dirZoom" type="number" step="0.05" min="0.05" max="8" /></label>
                <label class="ve-dir-field"><span>rotate (°)</span><input id="dirRotate" type="number" step="1" /></label>
                <label class="ve-dir-field"><span>alpha</span><input id="dirAlpha" type="number" step="0.05" min="0" max="1" /></label>
                <label class="ve-dir-field"><span>zpos (3D)</span><input id="dirZpos" type="number" step="10" /></label>
              </div>

              <div class="ve-dir-inline-row">
                <button id="dirFlipHBtn" class="secondary ve-dir-mini-btn" type="button" data-dir-i18n="stage.director.flip_h">${st("stage.director.flip_h")}</button>
                <button id="dirResetPoseBtn" class="secondary ve-dir-mini-btn" type="button">Reset Pose</button>
              </div>

              <div class="ve-dir-anchor-block">
                <span class="ve-dir-mini-label" data-dir-i18n="stage.director.anchor">${st("stage.director.anchor")}</span>
                <div class="ve-dir-anchor-row">
                  <div id="directorAnchorGrid" class="ve-dir-anchor-grid"></div>
                  <div class="ve-dir-anchor-nums">
                    <label class="ve-dir-field"><span>xanchor</span><input id="dirXanchor" type="number" step="0.05" min="0" max="1" /></label>
                    <label class="ve-dir-field"><span>yanchor</span><input id="dirYanchor" type="number" step="0.05" min="0" max="1" /></label>
                  </div>
                </div>
              </div>
            </div>

            <div class="ve-dir-section">
              <div class="ve-dir-section-title" data-dir-i18n="stage.director.color">${st("stage.director.color")}</div>
              <div id="directorColorPresets" class="ve-dir-preset-chips"></div>
              <div class="ve-dir-slider-stack">
                <label class="ve-dir-slider-row"><span>Brightness</span><input id="dirMcBright" type="range" min="-1" max="1" step="0.02" /><output id="dirMcBrightVal">0</output></label>
                <label class="ve-dir-slider-row"><span>Saturation</span><input id="dirMcSat" type="range" min="0" max="2" step="0.02" /><output id="dirMcSatVal">1</output></label>
                <label class="ve-dir-slider-row"><span>Contrast</span><input id="dirMcContrast" type="range" min="0" max="2" step="0.02" /><output id="dirMcContrastVal">1</output></label>
                <label class="ve-dir-slider-row"><span>Sepia</span><input id="dirMcSepia" type="range" min="0" max="1" step="0.02" /><output id="dirMcSepiaVal">0</output></label>
                <label class="ve-dir-color-row"><span>Tint</span><input id="dirMcTint" type="color" value="#ffffff" /><code id="dirMcTintVal">#ffffff</code></label>
              </div>
            </div>
          </aside>
        </div>

        <footer class="ve-director-dock">
          <div class="ve-director-dock-bar">
            <div class="ve-dir-tabs" id="directorMotionTabs">
              <button type="button" class="ve-dir-tab is-active" data-motion-mode="none" data-dir-i18n="stage.director.tab.static">${st("stage.director.tab.static")}</button>
              <button type="button" class="ve-dir-tab" data-motion-mode="preset" data-dir-i18n="stage.director.tab.presets">${st("stage.director.tab.presets")}</button>
              <button type="button" class="ve-dir-tab" data-motion-mode="keyframes" data-dir-i18n="stage.director.tab.keyframes">${st("stage.director.tab.keyframes")}</button>
            </div>

            <div id="directorExportBar" class="ve-director-export-bar">
              <select id="directorExportModeSelect" class="ve-dir-select">
                <option value="inline">${st("stage.director.export_inline")}</option>
                <option value="transform">${st("stage.director.export_transform")}</option>
              </select>
              <input id="directorSaveTransformName" class="ve-dir-inline-input" type="text" placeholder="transform_name" />
              <button id="directorSaveTransformBtn" class="secondary ve-dir-mini-btn" type="button" data-dir-i18n="stage.director.save_transform">${st("stage.director.save_transform")}</button>
            </div>
          </div>

          <div id="directorMotionBody" class="ve-director-dock-body"></div>
        </footer>
      </div>
    `;

    this.hostEl.appendChild(this.backdropEl);

    // Cache DOM refs
    this.stageMountEl = this.backdropEl.querySelector("#directorStageMount");
    this.targetTitleEl = this.backdropEl.querySelector("#directorTargetTitle");
    this.targetSubEl = this.backdropEl.querySelector("#directorTargetSub");
    this.layersListEl = this.backdropEl.querySelector("#directorLayersList");
    this.transformNameRowEl = this.backdropEl.querySelector("#directorTransformNameRow");
    this.transformNameInput = this.backdropEl.querySelector("#directorTransformNameInput");
    this.atlDrawerEl = this.backdropEl.querySelector("#directorAtlDrawer");
    this.atlCodeEl = this.backdropEl.querySelector("#directorAtlCode");
    this.launchBtn = this.backdropEl.querySelector("#directorLaunchBtn");
    this.playBtn = this.backdropEl.querySelector("#directorPlayBtn");
    this.playLabelEl = this.backdropEl.querySelector("#directorPlayLabel");
    this.timeReadoutEl = this.backdropEl.querySelector("#directorTimeReadout");
    this.motionBodyEl = this.backdropEl.querySelector("#directorMotionBody");
    this.exportBarEl = this.backdropEl.querySelector("#directorExportBar");
    this.exportModeSelect = this.backdropEl.querySelector("#directorExportModeSelect");
    this.saveTransformNameInput = this.backdropEl.querySelector("#directorSaveTransformName");

    this.inputs = {
      xpos: this.backdropEl.querySelector("#dirXpos"),
      ypos: this.backdropEl.querySelector("#dirYpos"),
      xoffset: this.backdropEl.querySelector("#dirXoffset"),
      yoffset: this.backdropEl.querySelector("#dirYoffset"),
      zoom: this.backdropEl.querySelector("#dirZoom"),
      rotate: this.backdropEl.querySelector("#dirRotate"),
      alpha: this.backdropEl.querySelector("#dirAlpha"),
      zpos: this.backdropEl.querySelector("#dirZpos"),
      xanchor: this.backdropEl.querySelector("#dirXanchor"),
      yanchor: this.backdropEl.querySelector("#dirYanchor"),
      mcBright: this.backdropEl.querySelector("#dirMcBright"),
      mcBrightVal: this.backdropEl.querySelector("#dirMcBrightVal"),
      mcSat: this.backdropEl.querySelector("#dirMcSat"),
      mcSatVal: this.backdropEl.querySelector("#dirMcSatVal"),
      mcContrast: this.backdropEl.querySelector("#dirMcContrast"),
      mcContrastVal: this.backdropEl.querySelector("#dirMcContrastVal"),
      mcSepia: this.backdropEl.querySelector("#dirMcSepia"),
      mcSepiaVal: this.backdropEl.querySelector("#dirMcSepiaVal"),
      mcTint: this.backdropEl.querySelector("#dirMcTint"),
      mcTintVal: this.backdropEl.querySelector("#dirMcTintVal"),
    };

    this._bindControls();
  }

  _bindControls() {
    // Clicking "Back to Graph" preserves edits by default; explicit "Discard" reverts changes
    this.backdropEl.querySelector("#directorBackBtn").addEventListener("click", () => this.close(true));
    this.backdropEl.querySelector("#directorDiscardBtn").addEventListener("click", () => this.close(false));
    this.backdropEl.querySelector("#directorApplyBtn").addEventListener("click", () => this.close(true));

    const safeBtn = this.backdropEl.querySelector("#directorSafeZoneBtn");
    const gridBtn = this.backdropEl.querySelector("#directorGridBtn");
    const pathBtn = this.backdropEl.querySelector("#directorPathBtn");
    const atlBtn = this.backdropEl.querySelector("#directorAtlToggleBtn");

    safeBtn.addEventListener("click", () => {
      this.showSafeZone = !this.showSafeZone;
      safeBtn.classList.toggle("is-active", this.showSafeZone);
      this.viewport.setOptions({ showSafeZone: this.showSafeZone });
    });
    gridBtn.addEventListener("click", () => {
      this.showGrid = !this.showGrid;
      gridBtn.classList.toggle("is-active", this.showGrid);
      this.viewport.setOptions({ showGrid: this.showGrid });
    });
    pathBtn.addEventListener("click", () => {
      this.showMotionPath = !this.showMotionPath;
      pathBtn.classList.toggle("is-active", this.showMotionPath);
      this.viewport.setOptions({ showMotionPath: this.showMotionPath });
    });
    atlBtn.addEventListener("click", () => {
      this.showAtlPreview = !this.showAtlPreview;
      this.atlDrawerEl.classList.toggle("hidden", !this.showAtlPreview);
      if (this.showAtlPreview) this._syncAtlPreview();
    });
    this.backdropEl.querySelector("#directorAtlCopyBtn").addEventListener("click", () => {
      navigator.clipboard?.writeText?.(this.atlCodeEl.textContent || "");
      this.studio.setStatus?.("Copied Ren'Py ATL to clipboard.");
    });

    this.playBtn.addEventListener("click", () => this.togglePlayback());
    this.launchBtn.addEventListener("click", () => {
      if (this.mode !== "node" || !this.targetNodeId) return;
      this._commitChanges();
      const state = this.studio.getState();
      const graph = this.studio.getActiveGraph();
      const freshSnap = buildStageContextSnapshot(state, graph, this.targetNodeId, this.assetLoader);
      launchRealRenpyPreview(this.studio, freshSnap, this.targetNodeId);
    });

    // Coord mode toggle
    this.coordRelBtn = this.backdropEl.querySelector("#directorCoordRelBtn");
    this.coordPxBtn = this.backdropEl.querySelector("#directorCoordPxBtn");
    this.coordRelBtn.addEventListener("click", () => this._switchCoordMode("relative"));
    this.coordPxBtn.addEventListener("click", () => this._switchCoordMode("pixel"));

    // Built-in position presets
    this.backdropEl.querySelectorAll("[data-pos-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = BUILTIN_POSITIONS[btn.dataset.posPreset];
        if (!preset) return;
        this._patchActivePose({ ...preset, enabled: true });
      });
    });

    // Anchor 9-grid
    const anchorGridEl = this.backdropEl.querySelector("#directorAnchorGrid");
    ANCHOR_GRID.forEach((pt) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "ve-dir-anchor-cell";
      btn.title = `${pt.label} (${pt.x}, ${pt.y})`;
      btn.dataset.ax = `${pt.x}`;
      btn.dataset.ay = `${pt.y}`;
      btn.addEventListener("click", () => {
        const cur = this._getActiveEditablePose();
        const nat = this._getActiveNaturalSize();
        const reanchored = reanchorWithoutJump(
          cur,
          pt.x,
          pt.y,
          nat.w,
          nat.h,
          this.viewport.stageW,
          this.viewport.stageH,
        );
        this._patchActivePose(reanchored);
      });
      anchorGridEl.appendChild(btn);
    });

    // Flip H & Reset pose
    this.backdropEl.querySelector("#dirFlipHBtn").addEventListener("click", () => {
      const cur = this._getActiveEditablePose();
      this._patchActivePose({ xzoom: roundFloat(-(cur.xzoom || 1), 3), enabled: true });
    });
    this.backdropEl.querySelector("#dirResetPoseBtn").addEventListener("click", () => {
      const reset = normalizeStageTransform(null, this._getDefaultPresetName());
      this._patchActivePose({ ...reset, enabled: true });
    });

    // Transform numeric inputs
    const numericMap = [
      ["xpos", "xpos"], ["ypos", "ypos"], ["xoffset", "xoffset"], ["yoffset", "yoffset"],
      ["zoom", "zoom"], ["rotate", "rotate"], ["alpha", "alpha"], ["zpos", "zpos"],
      ["xanchor", "xanchor"], ["yanchor", "yanchor"],
    ];
    numericMap.forEach(([inputKey, propKey]) => {
      this.inputs[inputKey].addEventListener("input", () => {
        const val = Number(this.inputs[inputKey].value);
        if (!Number.isFinite(val)) return;
        this._patchActivePose({ [propKey]: val, enabled: true });
      });
    });

    // Color mood quick buttons
    const colorPresetsEl = this.backdropEl.querySelector("#directorColorPresets");
    COLOR_MOOD_PRESETS.forEach((item) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.dataset.colorPreset = item.id;
      btn.textContent = this._pickLabel(item);
      btn.addEventListener("click", () => {
        this._patchActivePose({ matrixcolor: { ...item.mc }, enabled: true });
      });
      colorPresetsEl.appendChild(btn);
    });

    // MatrixColor sliders
    const bindMc = () => {
      const mc = {
        brightness: Number(this.inputs.mcBright.value),
        saturation: Number(this.inputs.mcSat.value),
        contrast: Number(this.inputs.mcContrast.value),
        sepia: Number(this.inputs.mcSepia.value),
        tint: this.inputs.mcTint.value,
      };
      this._patchActivePose({ matrixcolor: mc, enabled: true });
    };
    ["mcBright", "mcSat", "mcContrast", "mcSepia", "mcTint"].forEach((k) => {
      this.inputs[k].addEventListener("input", bindMc);
    });

    // Motion mode tabs
    this.backdropEl.querySelectorAll("[data-motion-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.motionMode;
        this.draftMotion.mode = nextMode;
        if (nextMode === "preset" && !this.draftMotion.presetId) {
          const fallback = this.isCamera ? "cam_zoom_in" : "slide_left_in";
          const preset = getMotionPresetById(fallback);
          this.draftMotion.presetId = fallback;
          this.draftMotion.presetDuration = preset?.defaultDuration || 0.45;
          this.draftMotion.presetWarper = preset?.defaultWarper || "easeout_quad";
        } else if (nextMode === "keyframes" && !this.draftMotion.keyframes.length) {
          const base = this.draftTransform;
          this.draftMotion.keyframes = [
            createKeyframe(0, { duration: 0, warper: "linear", props: { xpos: base.xpos, ypos: base.ypos, zoom: base.zoom, alpha: 0 } }),
            createKeyframe(1, { duration: 0.5, warper: "easeout_quad", props: { xpos: base.xpos, ypos: base.ypos, zoom: base.zoom, alpha: 1 } }),
          ];
          this.selectedKeyframeIndex = 1;
        }
        if (nextMode !== "keyframes") {
          this.selectedKeyframeIndex = -1;
        }
        this._syncAllUi();
      });
    });

    // Export mode & save to Transforms library
    this.exportModeSelect.addEventListener("change", () => {
      this.draftMotion.exportMode = this.exportModeSelect.value === "transform" ? "transform" : "inline";
      this._syncAtlPreview();
    });

    this.backdropEl.querySelector("#directorSaveTransformBtn").addEventListener("click", () => {
      const rawName = this.saveTransformNameInput.value.trim() || (this.isCamera ? "cam_motion" : "sprite_motion");
      const safeName = sanitizeTransformName(rawName);
      this.saveTransformNameInput.value = safeName;
      const saved = this.studio.upsertTransform({
        name: safeName,
        scope: this.isCamera ? "camera" : "sprite",
        stageTransform: structuredClone(this.draftTransform),
        stageMotion: structuredClone({ ...this.draftMotion, exportMode: "inline", transformRef: "" }),
      }, `Saved reusable transform "${safeName}".`);
      this.draftMotion.exportMode = "transform";
      this.draftMotion.transformRef = saved.name;
      this.exportModeSelect.value = "transform";
      this._syncAtlPreview();
    });

    this.transformNameInput.addEventListener("input", () => {
      this.draftTransformName = this.transformNameInput.value;
      this._syncAtlPreview();
    });
  }

  _bindGlobalKeys() {
    window.addEventListener("keydown", (event) => {
      if (!this.isOpen) return;
      const tag = event.target?.tagName;
      const typing = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";

      if (event.key === "Escape") {
        event.preventDefault();
        this.close(true);
        return;
      }
      if (typing) return;

      if (event.code === "Space") {
        event.preventDefault();
        this.togglePlayback();
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        const cur = this._getActiveEditablePose();
        const stageW = this.viewport.stageW;
        const stageH = this.viewport.stageH;
        const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
        const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
        const nextX = cur.coordMode === "pixel" ? Math.round(cur.xpos + dx) : roundFloat(cur.xpos + dx / stageW, 4);
        const nextY = cur.coordMode === "pixel" ? Math.round(cur.ypos + dy) : roundFloat(cur.ypos + dy / stageH, 4);
        this._patchActivePose({ xpos: nextX, ypos: nextY, enabled: true });
      }
    });
  }

  openForNode(nodeId) {
    const state = this.studio.getState();
    const graph = this.studio.getActiveGraph();
    if (!state || !graph) return;

    let target = graph.nodes.find((n) => n.id === nodeId);
    // If user double-clicked PiP while a dialogue/other node is selected, find nearest editable upstream show/scene/camera node
    if (!target || (target.type !== "image" && target.type !== "camera") || target.imageMode === "hide") {
      const snap = buildStageContextSnapshot(state, graph, nodeId || graph.selectedNodeId, this.assetLoader);
      const lastSprite = snap.sprites[snap.sprites.length - 1];
      const fallbackId = lastSprite?.nodeId || snap.camera?.nodeId || snap.background?.nodeId;
      if (fallbackId) {
        target = graph.nodes.find((n) => n.id === fallbackId);
      }
    }
    if (!target || (target.type !== "image" && target.type !== "camera") || target.imageMode === "hide") {
      this.studio.setStatus?.("Select a Show Image, Scene, or Camera block first to edit on the 16:9 Stage.");
      return;
    }

    this.mode = "node";
    this.targetNodeId = target.id;
    this.targetTransformId = null;
    this.isCamera = target.type === "camera";
    this.selectedKeyframeIndex = -1;

    this.snapshot = buildStageContextSnapshot(state, graph, target.id, this.assetLoader);
    this.activeTargetKey = this.snapshot.activeSpriteKey || (this.isCamera ? "__camera__" : null);

    // Seed draftTransform from node's resolved baseTransform so existing `at left` / `scene` starts accurately!
    const defaultPreset = this._getDefaultPresetName();
    const activeObj = this._findActiveSnapshotObject();
    const existingBase = activeObj?.baseTransform || normalizeStageTransform(target.stageTransform, defaultPreset);
    this.draftTransform = normalizeStageTransform(
      target.stageTransform?.enabled ? target.stageTransform : { ...existingBase, enabled: Boolean(target.stageTransform?.enabled) },
      defaultPreset,
    );
    this.draftMotion = normalizeStageMotion(target.stageMotion);
    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length) {
      this.selectedKeyframeIndex = this.draftMotion.keyframes.length - 1;
    }

    const display = this.studio.getNodeDisplay?.(target);
    this.targetTitleEl.textContent = display?.title || "Stage Director";
    this.targetSubEl.textContent = display?.content || "";
    this.transformNameRowEl.classList.add("hidden");
    this.exportBarEl.classList.remove("hidden");
    this.launchBtn.classList.remove("hidden");
    this.launchBtn.disabled = !this.studio.getHasBridge?.();
    this.exportModeSelect.value = this.draftMotion.exportMode || "inline";
    this.saveTransformNameInput.value = this.draftMotion.transformRef || "";

    this._openModal();
  }

  openForTransform(transformId) {
    const state = this.studio.getState();
    const def = (state?.transforms || []).find((t) => t.id === transformId);
    if (!def) return;

    this.mode = "transform";
    this.targetNodeId = null;
    this.targetTransformId = def.id;
    this.isCamera = def.scope === "camera";
    this.draftTransformName = def.name || "custom_transform";
    this.selectedKeyframeIndex = -1;

    this.draftTransform = normalizeStageTransform(def.stageTransform || { enabled: true }, this.isCamera ? "truecenter" : "center");
    this.draftTransform.enabled = true;
    this.draftMotion = normalizeStageMotion(def.stageMotion);
    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length) {
      this.selectedKeyframeIndex = this.draftMotion.keyframes.length - 1;
    }

    // Build a clean preview stage snapshot with a demo sprite (first static sprite in project or silhouette)
    const isStaticDef = (img) => !img.definitionType || img.definitionType === "static" || img.type === "static";
    const isBgDef = (img) => img.category === "bg" || /^bg\b/i.test(`${img.name || ""}`.trim());
    const firstSpriteDef = (state.images || []).find((img) => isStaticDef(img) && !isBgDef(img));
    const firstBgDef = (state.images || []).find((img) => isStaticDef(img) && isBgDef(img));
    const demoAsset = this.assetLoader.resolveImageAsset(firstSpriteDef, firstSpriteDef?.name || "Preview Sprite");
    const bgAsset = firstBgDef ? this.assetLoader.resolveImageAsset(firstBgDef, firstBgDef.name) : null;

    this.activeTargetKey = this.isCamera ? "__camera__" : "preview_sprite";
    this.snapshot = {
      screenSize: this.assetLoader.screenSize,
      background: bgAsset ? {
        nodeId: "__bg__",
        name: firstBgDef.name,
        asset: bgAsset,
        layers: [],
        defScaleX: 1,
        defScaleY: 1,
        transform: normalizeStageTransform(null, "topleft"),
      } : null,
      sprites: [{
        key: "preview_sprite",
        nodeId: "__preview__",
        name: firstSpriteDef?.name || "Preview Sprite",
        zorder: 0,
        order: 1,
        asset: demoAsset,
        layers: [],
        defScaleX: 1,
        defScaleY: 1,
        transform: this.draftTransform,
        baseTransform: this.draftTransform,
      }],
      camera: {
        transform: this.isCamera ? this.draftTransform : normalizeStageTransform(null, "truecenter"),
        perspective: false,
      },
      dialogue: null,
      menuOverlay: null,
      windowVisible: false,
      activeSpriteKey: this.activeTargetKey,
    };

    this.targetTitleEl.textContent = `transform ${this.draftTransformName}`;
    this.targetSubEl.textContent = this.isCamera ? "Reusable Camera Transform" : "Reusable Sprite Transform";
    this.transformNameRowEl.classList.remove("hidden");
    this.transformNameInput.value = this.draftTransformName;
    this.exportBarEl.classList.add("hidden");
    this.launchBtn.classList.add("hidden");

    this._openModal();
  }

  _refreshLocaleLabels() {
    this.backdropEl.querySelectorAll("[data-dir-i18n]").forEach((el) => {
      const key = el.dataset.dirI18n;
      if (key) {
        el.textContent = st(key);
      }
    });
    this.backdropEl.querySelectorAll("[data-color-preset]").forEach((btn) => {
      const item = COLOR_MOOD_PRESETS.find((c) => c.id === btn.dataset.colorPreset);
      if (item) {
        btn.textContent = this._pickLabel(item);
      }
    });
  }

  _openModal() {
    this._refreshLocaleLabels();
    this.isOpen = true;
    this.backdropEl.classList.remove("hidden");
    requestAnimationFrame(() => {
      this.backdropEl.classList.add("is-open");
      this.viewport.setSnapshot(this.snapshot, { projectState: this.studio.getState() });
      this.viewport.updateScale();
      this._syncAllUi();
    });
  }

  close(applyChanges) {
    this.viewport.stopPlayback();
    this.isPlaying = false;
    if (applyChanges) {
      this._commitChanges();
    }
    this.isOpen = false;
    this.backdropEl.classList.remove("is-open");
    this.backdropEl.classList.add("hidden");
  }

  _commitChanges() {
    if (this.mode === "transform" && this.targetTransformId) {
      const safeName = sanitizeTransformName(this.draftTransformName || "custom_transform");
      this.studio.upsertTransform({
        id: this.targetTransformId,
        name: safeName,
        scope: this.isCamera ? "camera" : "sprite",
        stageTransform: structuredClone(this.draftTransform),
        stageMotion: structuredClone(this.draftMotion),
      }, `Updated transform "${safeName}".`);
      this.onApplied?.();
      return;
    }

    if (this.mode === "node" && this.targetNodeId) {
      this.studio.updateNodeById(
        this.targetNodeId,
        {
          stageTransform: structuredClone(this.draftTransform),
          stageMotion: structuredClone(this.draftMotion),
        },
        "Updated 16:9 Stage position and motion.",
      );
      this.onApplied?.();
    }
  }

  _getDefaultPresetName() {
    if (this.isCamera) return "truecenter";
    if (this.activeTargetKey === "__background__") return "topleft";
    return "center";
  }

  _handleSwitchToLayerNode(nodeId) {
    if (this.mode !== "node" || !nodeId || nodeId === this.targetNodeId) return;
    if (`${nodeId}`.startsWith("__")) return;
    const graph = this.studio.getActiveGraph?.();
    const candidate = graph?.nodes?.find((n) => n.id === nodeId);
    if (!candidate || (candidate.type !== "image" && candidate.type !== "camera") || candidate.imageMode === "hide") {
      return;
    }
    this._commitChanges();
    this.openForNode(nodeId);
  }

  _findActiveSnapshotObject() {
    if (!this.snapshot) return null;
    if (this.activeTargetKey === "__camera__") return this.snapshot.camera;
    if (this.activeTargetKey === "__background__") return this.snapshot.background;
    return (this.snapshot.sprites || []).find((s) => s.key === this.activeTargetKey) || null;
  }

  _getActiveNaturalSize() {
    const obj = this._findActiveSnapshotObject();
    const isFullFrame = this.isCamera || this.activeTargetKey === "__background__";
    const rawW = obj?.asset?.width || (isFullFrame ? this.viewport.stageW : Math.round(this.viewport.stageH * 0.5));
    const rawH = obj?.asset?.height || (isFullFrame ? this.viewport.stageH : Math.round(this.viewport.stageH * 0.85));
    const sx = Math.abs(Number(obj?.defScaleX ?? 1)) || 1;
    const sy = Math.abs(Number(obj?.defScaleY ?? 1)) || 1;
    return {
      w: Math.max(1, rawW * sx),
      h: Math.max(1, rawH * sy),
    };
  }

  /**
   * When editing Keyframes mode with a keyframe selected, edits apply to that keyframe's resolved pose;
   * otherwise edits apply to the base static StageTransform.
   */
  _isEditingSelectedKeyframe() {
    return (
      this.draftMotion.mode === "keyframes"
      && this.selectedKeyframeIndex >= 0
      && this.selectedKeyframeIndex < this.draftMotion.keyframes.length
    );
  }

  _getActiveEditablePose() {
    if (this._isEditingSelectedKeyframe()) {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      const seg = compiled.segments.filter((s) => s.kind !== "pause")[this.selectedKeyframeIndex];
      return normalizeStageTransform(seg?.to || this.draftTransform, this._getDefaultPresetName());
    }
    return this.draftTransform;
  }

  _patchActivePose(patch) {
    this.viewport.stopPlayback();
    this.isPlaying = false;

    if (this._isEditingSelectedKeyframe()) {
      const kf = this.draftMotion.keyframes[this.selectedKeyframeIndex];
      const nextProps = { ...(kf.props || {}) };
      Object.entries(patch).forEach(([k, v]) => {
        if (k === "enabled" || k === "coordMode") return;
        nextProps[k] = k === "matrixcolor" ? normalizeMatrixColor(v) : v;
      });
      kf.props = nextProps;
      if (patch.coordMode) {
        this.draftTransform.coordMode = patch.coordMode;
      }
      this.draftTransform.enabled = true;
    } else {
      this.draftTransform = normalizeStageTransform({
        ...this.draftTransform,
        ...patch,
        matrixcolor: patch.matrixcolor
          ? normalizeMatrixColor(patch.matrixcolor)
          : this.draftTransform.matrixcolor,
      }, this._getDefaultPresetName());
    }

    this._syncStagePreview();
    this._syncInspectorFields();
    this._syncAtlPreview();
  }

  _handleStageDrag(nextTransform, isCommit) {
    if (this._isEditingSelectedKeyframe()) {
      const kf = this.draftMotion.keyframes[this.selectedKeyframeIndex];
      kf.props = {
        ...(kf.props || {}),
        xpos: nextTransform.xpos,
        ypos: nextTransform.ypos,
        zoom: nextTransform.zoom,
        rotate: nextTransform.rotate,
      };
      this.draftTransform.enabled = true;
    } else {
      this.draftTransform = normalizeStageTransform({ ...nextTransform, enabled: true }, this._getDefaultPresetName());
    }
    this._syncInspectorFields();
    this._syncMotionPathOverlay();
    if (isCommit) {
      this._syncAtlPreview();
    }
  }

  _switchCoordMode(nextMode) {
    this.draftTransform = convertTransformCoordMode(
      this.draftTransform,
      nextMode,
      this.viewport.stageW,
      this.viewport.stageH,
    );
    this._syncInspectorFields();
    this._syncAtlPreview();
  }

  _syncAllUi() {
    this._syncLayersList();
    this._syncInspectorFields();
    this._syncMotionTabsAndDock();
    this._syncStagePreview();
    this._syncPlayButton();
    this._syncAtlPreview();
  }

  _syncLayersList() {
    const snap = this.snapshot;
    if (!snap) return;
    const esc = (text) => `${text || ""}`.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
    const rows = [];
    rows.push({
      key: "__camera__",
      nodeId: snap.camera?.nodeId || "",
      label: "Camera",
      meta: snap.camera?.perspective ? "3D" : "2D",
    });
    (snap.sprites || []).forEach((s) => {
      rows.push({
        key: s.key,
        nodeId: s.nodeId || "",
        label: s.name || s.key,
        meta: `z:${s.zorder || 0}`,
      });
    });
    if (snap.background) {
      rows.push({
        key: "__background__",
        nodeId: snap.background.nodeId || "",
        label: snap.background.name || "Background",
        meta: "bg",
      });
    }
    this.layersListEl.innerHTML = rows.map((row) => {
      const clickable = this.mode === "node" && row.nodeId && !`${row.nodeId}`.startsWith("__") && row.key !== this.activeTargetKey;
      return `
        <div class="ve-dir-layer-item ${row.key === this.activeTargetKey ? "is-active" : ""} ${clickable ? "is-clickable" : ""}" data-layer-node-id="${esc(row.nodeId)}">
          <span>${esc(row.label)}</span>
          <code>${esc(row.meta)}</code>
        </div>
      `;
    }).join("");

    this.layersListEl.querySelectorAll(".ve-dir-layer-item.is-clickable").forEach((el) => {
      el.addEventListener("click", () => {
        this._handleSwitchToLayerNode(el.dataset.layerNodeId);
      });
    });
  }

  _syncInspectorFields() {
    const pose = this._getActiveEditablePose();
    const isPx = this.draftTransform.coordMode === "pixel";
    this.coordRelBtn.classList.toggle("is-active", !isPx);
    this.coordPxBtn.classList.toggle("is-active", isPx);
    this.inputs.xpos.step = isPx ? "1" : "0.01";
    this.inputs.ypos.step = isPx ? "1" : "0.01";

    this.inputs.xpos.value = `${pose.xpos}`;
    this.inputs.ypos.value = `${pose.ypos}`;
    this.inputs.xoffset.value = `${pose.xoffset}`;
    this.inputs.yoffset.value = `${pose.yoffset}`;
    this.inputs.zoom.value = `${pose.zoom}`;
    this.inputs.rotate.value = `${pose.rotate}`;
    this.inputs.alpha.value = `${pose.alpha}`;
    this.inputs.zpos.value = `${pose.zpos}`;
    this.inputs.xanchor.value = `${pose.xanchor}`;
    this.inputs.yanchor.value = `${pose.yanchor}`;

    const mc = normalizeMatrixColor(pose.matrixcolor);
    this.inputs.mcBright.value = `${mc.brightness}`;
    this.inputs.mcBrightVal.textContent = `${mc.brightness}`;
    this.inputs.mcSat.value = `${mc.saturation}`;
    this.inputs.mcSatVal.textContent = `${mc.saturation}`;
    this.inputs.mcContrast.value = `${mc.contrast}`;
    this.inputs.mcContrastVal.textContent = `${mc.contrast}`;
    this.inputs.mcSepia.value = `${mc.sepia}`;
    this.inputs.mcSepiaVal.textContent = `${mc.sepia}`;
    this.inputs.mcTint.value = mc.tint;
    this.inputs.mcTintVal.textContent = mc.tint;

    this.backdropEl.querySelectorAll(".ve-dir-anchor-cell").forEach((cell) => {
      const match = Math.abs(Number(cell.dataset.ax) - pose.xanchor) < 0.02
        && Math.abs(Number(cell.dataset.ay) - pose.yanchor) < 0.02;
      cell.classList.toggle("is-active", match);
    });
  }

  _syncStagePreview() {
    const pose = this._getActiveEditablePose();
    this.viewport.setActiveTransformOverride(this.activeTargetKey, pose);
    this._syncMotionPathOverlay();
  }

  _syncMotionPathOverlay() {
    if (this.draftMotion.mode === "none" || this.isCamera) {
      this.viewport.setMotionPath(null);
      return;
    }
    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    const nat = this._getActiveNaturalSize();
    const points = [];
    const baseRect = computeSpriteRect(this.draftTransform, nat.w, nat.h, this.viewport.stageW, this.viewport.stageH);
    points.push({ x: baseRect.anchorStageX, y: baseRect.anchorStageY });

    compiled.segments.filter((s) => s.kind !== "pause").forEach((seg) => {
      const rect = computeSpriteRect(seg.to, nat.w, nat.h, this.viewport.stageW, this.viewport.stageH);
      points.push({ x: rect.anchorStageX, y: rect.anchorStageY });
    });

    this.viewport.setMotionPath({
      points,
      activeIndex: this.selectedKeyframeIndex >= 0 ? this.selectedKeyframeIndex + 1 : -1,
    });
  }

  _syncMotionTabsAndDock() {
    this.backdropEl.querySelectorAll("[data-motion-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.motionMode === this.draftMotion.mode);
    });

    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    this.timeReadoutEl.textContent = `0.00s / ${compiled.totalDuration.toFixed(2)}s`;

    if (this.draftMotion.mode === "none") {
      this.motionBodyEl.innerHTML = `
        <div class="ve-dir-empty-dock">
          <span>Drag the sprite directly on the 16:9 stage or switch to <strong>Presets</strong> / <strong>Keyframes</strong> to animate movement, acting, or color moods.</span>
        </div>
      `;
      return;
    }

    if (this.draftMotion.mode === "preset") {
      this._renderPresetsDock();
      return;
    }

    this._renderKeyframesDock(compiled);
  }

  _renderPresetsDock() {
    const isZh = this._isZh();
    const scopePresets = MOTION_PRESETS.filter((p) => (
      this.isCamera ? (p.scope === "camera" || p.scope === "both") : (p.scope === "sprite" || p.scope === "both")
    ));

    const chipsHtml = scopePresets.map((p) => `
      <button type="button" class="ve-dir-motion-chip ${this.draftMotion.presetId === p.id ? "is-active" : ""}" data-preset-id="${p.id}">
        <span>${this._pickLabel(p)}</span>
      </button>
    `).join("");

    const warperOpts = WARPER_LIST.map((w) => (
      `<option value="${w}" ${this.draftMotion.presetWarper === w ? "selected" : ""}>${w}</option>`
    )).join("");

    this.motionBodyEl.innerHTML = `
      <div class="ve-dir-presets-layout">
        <div class="ve-dir-motion-chip-grid">${chipsHtml}</div>
        <div class="ve-dir-preset-params">
          <label class="ve-dir-slider-row">
            <span>Duration</span>
            <input id="dirPresetDur" type="range" min="0.1" max="4" step="0.05" value="${this.draftMotion.presetDuration}" />
            <output id="dirPresetDurVal">${this.draftMotion.presetDuration}s</output>
          </label>
          <label class="ve-dir-slider-row">
            <span>Intensity</span>
            <input id="dirPresetInt" type="range" min="0.2" max="2.5" step="0.05" value="${this.draftMotion.presetIntensity}" />
            <output id="dirPresetIntVal">${this.draftMotion.presetIntensity}x</output>
          </label>
          <label class="ve-dir-field">
            <span>Warper</span>
            <select id="dirPresetWarper">${warperOpts}</select>
          </label>
          <div class="ve-dir-preset-footer">
            <label class="ve-dir-check"><input id="dirPresetRepeat" type="checkbox" ${this.draftMotion.repeat ? "checked" : ""} /> <span>Repeat loop</span></label>
            <button id="dirConvertKfBtn" class="secondary ve-dir-mini-btn" type="button">${st("stage.director.convert_keyframes")}</button>
          </div>
        </div>
      </div>
    `;

    this.motionBodyEl.querySelectorAll("[data-preset-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = getMotionPresetById(btn.dataset.presetId);
        if (!preset) return;
        this.draftMotion.presetId = preset.id;
        this.draftMotion.presetDuration = preset.defaultDuration;
        this.draftMotion.presetWarper = preset.defaultWarper;
        this._syncMotionTabsAndDock();
        this._syncAtlPreview();
        this.playMotionNow();
      });
    });

    const durEl = this.motionBodyEl.querySelector("#dirPresetDur");
    const durOut = this.motionBodyEl.querySelector("#dirPresetDurVal");
    durEl.addEventListener("input", () => {
      this.draftMotion.presetDuration = Number(durEl.value);
      durOut.textContent = `${this.draftMotion.presetDuration}s`;
      this._syncAtlPreview();
    });

    const intEl = this.motionBodyEl.querySelector("#dirPresetInt");
    const intOut = this.motionBodyEl.querySelector("#dirPresetIntVal");
    intEl.addEventListener("input", () => {
      this.draftMotion.presetIntensity = Number(intEl.value);
      intOut.textContent = `${this.draftMotion.presetIntensity}x`;
      this._syncAtlPreview();
    });

    this.motionBodyEl.querySelector("#dirPresetWarper").addEventListener("change", (e) => {
      this.draftMotion.presetWarper = e.target.value;
      this._syncAtlPreview();
    });

    this.motionBodyEl.querySelector("#dirPresetRepeat").addEventListener("change", (e) => {
      this.draftMotion.repeat = e.target.checked;
      this._syncAtlPreview();
    });

    this.motionBodyEl.querySelector("#dirConvertKfBtn").addEventListener("click", () => {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      this.draftMotion.mode = "keyframes";
      this.draftMotion.keyframes = compiled.keyframes.map((kf, idx) => createKeyframe(idx, structuredClone(kf)));
      this.draftMotion.startFromCurrent = compiled.startFromCurrent;
      this.draftMotion.repeat = compiled.repeat;
      this.selectedKeyframeIndex = Math.max(0, this.draftMotion.keyframes.length - 1);
      this._syncAllUi();
    });
  }

  _renderKeyframesDock(compiled) {
    const kfs = this.draftMotion.keyframes;
    if (this.selectedKeyframeIndex < 0 && kfs.length) {
      this.selectedKeyframeIndex = kfs.length - 1;
    }
    const selectedKf = kfs[this.selectedKeyframeIndex] || null;
    const totalDur = Math.max(0.01, compiled.totalDuration);

    let cursor = 0;
    const markersHtml = kfs.map((kf, idx) => {
      cursor += (kf.pauseBefore || 0) + (kf.duration || 0);
      const pct = Math.min(100, (cursor / totalDur) * 100);
      return `
        <button type="button" class="ve-kf-diamond ${idx === this.selectedKeyframeIndex ? "is-active" : ""}" style="left:${pct}%" data-kf-idx="${idx}" title="KF ${idx + 1} (${cursor.toFixed(2)}s)">
          <span>${idx + 1}</span>
        </button>
      `;
    }).join("");

    const warperOpts = WARPER_LIST.map((w) => (
      `<option value="${w}" ${selectedKf?.warper === w ? "selected" : ""}>${w}</option>`
    )).join("");

    this.motionBodyEl.innerHTML = `
      <div class="ve-dir-kf-layout">
        <div class="ve-dir-kf-toolbar">
          <button id="dirKfAddBtn" class="primary ve-dir-mini-btn" type="button">${st("stage.director.add_keyframe")}</button>
          <button id="dirKfDupBtn" class="secondary ve-dir-mini-btn" type="button" ${selectedKf ? "" : "disabled"}>Duplicate</button>
          <button id="dirKfDelBtn" class="danger-button ve-dir-mini-btn" type="button" ${kfs.length > 1 ? "" : "disabled"}>Delete</button>
          <div class="ve-dir-sep"></div>
          <label class="ve-dir-check"><input id="dirKfRepeat" type="checkbox" ${this.draftMotion.repeat ? "checked" : ""} /> <span>Repeat</span></label>
          <input id="dirKfScrubber" class="ve-dir-scrubber" type="range" min="0" max="${compiled.totalDuration || 1}" step="0.01" value="${compiled.totalDuration || 0}" />
        </div>

        <div class="ve-dir-kf-track">
          <div class="ve-dir-kf-rail"></div>
          ${markersHtml}
        </div>

        ${selectedKf ? `
          <div class="ve-dir-kf-editor">
            <span class="ve-dir-kf-badge">KF #${this.selectedKeyframeIndex + 1}</span>
            <label class="ve-dir-field-inline"><span>Duration (s)</span><input id="dirKfDur" type="number" step="0.05" min="0" value="${selectedKf.duration}" /></label>
            <label class="ve-dir-field-inline"><span>Pause Before (s)</span><input id="dirKfPause" type="number" step="0.05" min="0" value="${selectedKf.pauseBefore}" /></label>
            <label class="ve-dir-field-inline"><span>Warper</span><select id="dirKfWarper">${warperOpts}</select></label>
            <span class="ve-dir-kf-tip">Drag sprite or edit transform/color controls to modify this keyframe.</span>
          </div>
        ` : ""}
      </div>
    `;

    this.motionBodyEl.querySelectorAll("[data-kf-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.selectedKeyframeIndex = Number(btn.dataset.kfIdx);
        this._syncAllUi();
      });
    });

    this.motionBodyEl.querySelector("#dirKfAddBtn").addEventListener("click", () => {
      const curPose = this._getActiveEditablePose();
      const next = createKeyframe(kfs.length, {
        duration: 0.45,
        warper: "easeout_quad",
        pauseBefore: 0,
        props: {
          xpos: curPose.xpos,
          ypos: curPose.ypos,
          zoom: curPose.zoom,
          rotate: curPose.rotate,
          alpha: curPose.alpha,
          matrixcolor: normalizeMatrixColor(curPose.matrixcolor),
        },
      });
      kfs.push(next);
      this.selectedKeyframeIndex = kfs.length - 1;
      this._syncAllUi();
    });

    this.motionBodyEl.querySelector("#dirKfDupBtn")?.addEventListener("click", () => {
      if (!selectedKf) return;
      const copy = createKeyframe(kfs.length, {
        ...structuredClone(selectedKf),
        id: undefined,
        duration: selectedKf.duration || 0.4,
      });
      kfs.splice(this.selectedKeyframeIndex + 1, 0, copy);
      this.selectedKeyframeIndex += 1;
      this._syncAllUi();
    });

    this.motionBodyEl.querySelector("#dirKfDelBtn")?.addEventListener("click", () => {
      if (kfs.length <= 1 || this.selectedKeyframeIndex < 0) return;
      kfs.splice(this.selectedKeyframeIndex, 1);
      this.selectedKeyframeIndex = Math.max(0, this.selectedKeyframeIndex - 1);
      this._syncAllUi();
    });

    this.motionBodyEl.querySelector("#dirKfRepeat").addEventListener("change", (e) => {
      this.draftMotion.repeat = e.target.checked;
      this._syncAtlPreview();
    });

    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    scrubber.addEventListener("input", () => {
      const t = Number(scrubber.value);
      const comp = compileStageMotion(this.draftMotion, this.draftTransform);
      this.viewport.scrubMotion(this.activeTargetKey, comp, this.draftTransform, t);
      this._updatePlaybackReadout(t, comp.totalDuration);
    });

    if (selectedKf) {
      this.motionBodyEl.querySelector("#dirKfDur").addEventListener("input", (e) => {
        selectedKf.duration = Math.max(0, Number(e.target.value) || 0);
        this._syncAtlPreview();
        const comp = compileStageMotion(this.draftMotion, this.draftTransform);
        this.timeReadoutEl.textContent = `0.00s / ${comp.totalDuration.toFixed(2)}s`;
      });
      this.motionBodyEl.querySelector("#dirKfPause").addEventListener("input", (e) => {
        selectedKf.pauseBefore = Math.max(0, Number(e.target.value) || 0);
        this._syncAtlPreview();
      });
      this.motionBodyEl.querySelector("#dirKfWarper").addEventListener("change", (e) => {
        selectedKf.warper = e.target.value;
        this._syncAtlPreview();
      });
    }
  }

  togglePlayback() {
    if (this.isPlaying) {
      this.viewport.stopPlayback();
      this.isPlaying = false;
      this._syncPlayButton();
      this._syncStagePreview();
      return;
    }
    this.playMotionNow();
  }

  playMotionNow() {
    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    if (!compiled.segments.length || compiled.totalDuration <= 0) {
      return;
    }
    this.isPlaying = true;
    this._syncPlayButton();
    this.viewport.playMotion(this.activeTargetKey, compiled, this.draftTransform, { startTime: 0 });
  }

  _syncPlayButton() {
    this.playBtn.classList.toggle("is-playing", this.isPlaying);
    this.playLabelEl.textContent = this.isPlaying ? st("stage.director.stop") : st("stage.director.play");
  }

  _updatePlaybackReadout(cur, total) {
    this.timeReadoutEl.textContent = `${Number(cur || 0).toFixed(2)}s / ${Number(total || 0).toFixed(2)}s`;
    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    if (scrubber) {
      scrubber.value = `${cur}`;
    }
  }

  _syncAtlPreview() {
    if (!this.atlCodeEl) return;
    const lines = generateStageAtlLines(this.draftTransform, this.draftMotion, { isCamera: this.isCamera });
    if (this.mode === "transform") {
      const safe = sanitizeTransformName(this.draftTransformName || "custom_transform");
      this.atlCodeEl.textContent = lines.length
        ? `transform ${safe}:\n${lines.map((l) => `    ${l}`).join("\n")}`
        : `transform ${safe}:\n    subpixel True`;
    } else if (this.draftMotion.exportMode === "transform" && this.draftMotion.transformRef) {
      this.atlCodeEl.textContent = `# Uses reusable transform: at ${this.draftMotion.transformRef}\n` + lines.join("\n");
    } else {
      this.atlCodeEl.textContent = lines.length ? lines.join("\n") : "# Default placement (no inline ATL needed)";
    }
  }
}
