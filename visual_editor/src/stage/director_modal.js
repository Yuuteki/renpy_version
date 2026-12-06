/* Ren'Py Visual Editor — Fullscreen 16:9 Stage Director, Multi-Track ATL Timeline & Multi-Actor Choreography */

import {
  BUILTIN_POSITIONS,
  DEFAULT_MATRIX_COLOR,
  clamp,
  computeSpriteRect,
  convertTransformCoordMode,
  normalizeMatrixColor,
  normalizeStageCrop,
  normalizeStageTransform,
  reanchorWithoutJump,
  roundFloat,
} from "./stage_math.js";
import {
  MOTION_PRESETS,
  PARALLEL_TRACK_TEMPLATES,
  WARPER_LIST,
  compileStageMotion,
  createKeyframe,
  createParallelTrack,
  evaluateMotionAtTime,
  generateStageAtlLines,
  getMotionPresetById,
  normalizeStageMotion,
  sampleWarperSvgPath,
  sanitizeTransformName,
} from "./atl_engine.js";
import { buildStageContextSnapshot } from "./context_replay.js";
import { launchRealRenpyPreview } from "./preview_launcher.js";
import { StageViewport } from "./stage_renderer.js";
import { st } from "./stage_i18n.js";

const COLOR_MOOD_PRESETS = [
  { id: "neutral", label: "Reset", labelZh: "还原", labelZhTw: "還原", labelJa: "リセット", mc: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: "#ffffff" } },
  { id: "dim", label: "Dim", labelZh: "非说话变暗", labelZhTw: "非說話變暗", labelJa: "非発話ディム", mc: { brightness: -0.28, saturation: 0.78, contrast: 1, sepia: 0, tint: "#ffffff" } },
  { id: "sepia", label: "Flashback", labelZh: "回忆泛黄", labelZhTw: "回憶泛黃", labelJa: "回想セピア", mc: { brightness: -0.05, saturation: 0.8, contrast: 1.05, sepia: 0.72, tint: "#ffeed4" } },
  { id: "sunset", label: "Sunset", labelZh: "黄昏暖调", labelZhTw: "黃昏暖調", labelJa: "夕焼け暖色", mc: { brightness: 0.04, saturation: 1.15, contrast: 1.04, sepia: 0.15, tint: "#ffc999" } },
  { id: "night", label: "Night", labelZh: "夜晚冷调", labelZhTw: "夜晚冷調", labelJa: "夜・寒色", mc: { brightness: -0.18, saturation: 0.85, contrast: 1.08, sepia: 0, tint: "#9cb8e8" } },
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

function esc(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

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
    this.activeTrackId = "main"; // "main" | parallelTrack.id
    this.selectedKeyframeIndex = -1; // -1 = Start Pose (0.00s)

    this.showSafeZone = true;
    this.showGrid = true;
    this.showMotionPath = true;
    this.showOnionSkin = false;
    this.choreographyMode = false;
    this.showAtlPreview = false;
    this.isPlaying = false;
    this.playheadTime = 0;
    this.rulerMaxSec = 2.0;
    this.snapshot = null;
    this.actorDrafts = new Map(); // nodeId -> { nodeId, targetKey, label, isCamera, defaultPreset, stageTransform, stageMotion, dirty }

    this._buildDom();
    this.viewport = new StageViewport(this.stageMountEl, {
      interactive: true,
      assetLoader: this.assetLoader,
      showSafeZone: this.showSafeZone,
      showGrid: this.showGrid,
      showMotionPath: this.showMotionPath,
      showOnionSkin: this.showOnionSkin,
      onTransformChange: (nextTransform) => this._handleStageDrag(nextTransform, false),
      onTransformCommit: (nextTransform) => this._handleStageDrag(nextTransform, true),
      onSelectSprite: (sprite) => this._handleSwitchToLayerNode(sprite?.nodeId),
      onMotionKnotChange: (kfIdx, stagePt, isCommit) => this._handleMotionKnotDrag(kfIdx, stagePt, isCommit),
      onBubbleAreaChange: (nodeId, area, isCommit) => {
        this.studio.updateNodeById?.(nodeId, {
          dialogueBubbleEnabled: true,
          dialogueBubbleArea: area,
        }, isCommit ? "Updated speech bubble placement." : "");
      },
      onNaturalDimensionsUpdated: () => {
        this._syncMotionPathOverlay();
        this._syncOnionSkin();
      },
      onPlaybackTick: (cur, total) => this._updatePlaybackReadout(cur, total),
      onPlaybackEnd: () => {
        this.isPlaying = false;
        this._syncPlayButton();
      },
    });
    this._bindGlobalKeys();
  }

  _getLocale() {
    return window.visualEditorI18n?.getLocale?.() || "en";
  }

  _pickLabel(item) {
    const loc = this._getLocale();
    if (loc === "zh-TW" && item.labelZhTw) return item.labelZhTw;
    if (loc.startsWith("zh") && item.labelZh) return item.labelZh;
    if (loc === "ja" && item.labelJa) return item.labelJa;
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
            <button id="directorOnionBtn" class="ve-dir-toggle" type="button" data-dir-i18n="stage.director.onion">${st("stage.director.onion")}</button>
            <button id="directorChoreoBtn" class="ve-dir-toggle" type="button" data-dir-i18n="stage.director.choreo">${st("stage.director.choreo")}</button>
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
                <label class="ve-dir-field"><span>xzoom</span><input id="dirXzoom" type="number" step="0.05" min="-8" max="8" /></label>
                <label class="ve-dir-field"><span>yzoom</span><input id="dirYzoom" type="number" step="0.05" min="-8" max="8" /></label>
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
              <div class="ve-dir-section-title" data-dir-i18n="stage.director.fx">${st("stage.director.fx")}</div>
              <div class="ve-dir-slider-stack">
                <label class="ve-dir-slider-row"><span>Blur (px)</span><input id="dirBlur" type="range" min="0" max="40" step="0.5" value="0" /><output id="dirBlurVal">0</output></label>
              </div>
              <div class="ve-dir-preset-chips">
                <button id="dirCropFullBtn" type="button" data-dir-i18n="stage.director.crop_full">${st("stage.director.crop_full")}</button>
                <button id="dirCropCutinBtn" type="button" data-dir-i18n="stage.director.crop_cutin">${st("stage.director.crop_cutin")}</button>
                <button id="dirCropPortraitBtn" type="button" data-dir-i18n="stage.director.crop_portrait">${st("stage.director.crop_portrait")}</button>
              </div>
              <div class="ve-dir-grid-2">
                <label class="ve-dir-field"><span>crop X</span><input id="dirCropX" type="number" step="0.02" min="0" max="0.95" /></label>
                <label class="ve-dir-field"><span>crop Y</span><input id="dirCropY" type="number" step="0.02" min="0" max="0.95" /></label>
                <label class="ve-dir-field"><span>crop W</span><input id="dirCropW" type="number" step="0.02" min="0.05" max="1" /></label>
                <label class="ve-dir-field"><span>crop H</span><input id="dirCropH" type="number" step="0.02" min="0.05" max="1" /></label>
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
    this.onionBtn = this.backdropEl.querySelector("#directorOnionBtn");
    this.choreoBtn = this.backdropEl.querySelector("#directorChoreoBtn");

    this.inputs = {
      xpos: this.backdropEl.querySelector("#dirXpos"),
      ypos: this.backdropEl.querySelector("#dirYpos"),
      xoffset: this.backdropEl.querySelector("#dirXoffset"),
      yoffset: this.backdropEl.querySelector("#dirYoffset"),
      zoom: this.backdropEl.querySelector("#dirZoom"),
      xzoom: this.backdropEl.querySelector("#dirXzoom"),
      yzoom: this.backdropEl.querySelector("#dirYzoom"),
      rotate: this.backdropEl.querySelector("#dirRotate"),
      alpha: this.backdropEl.querySelector("#dirAlpha"),
      zpos: this.backdropEl.querySelector("#dirZpos"),
      xanchor: this.backdropEl.querySelector("#dirXanchor"),
      yanchor: this.backdropEl.querySelector("#dirYanchor"),
      blur: this.backdropEl.querySelector("#dirBlur"),
      blurVal: this.backdropEl.querySelector("#dirBlurVal"),
      cropX: this.backdropEl.querySelector("#dirCropX"),
      cropY: this.backdropEl.querySelector("#dirCropY"),
      cropW: this.backdropEl.querySelector("#dirCropW"),
      cropH: this.backdropEl.querySelector("#dirCropH"),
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
    this.onionBtn.addEventListener("click", () => {
      this.showOnionSkin = !this.showOnionSkin;
      this.onionBtn.classList.toggle("is-active", this.showOnionSkin);
      this.viewport.setOptions({ showOnionSkin: this.showOnionSkin });
      this._syncOnionSkin();
    });
    this.choreoBtn.addEventListener("click", () => {
      if (this.mode !== "node") return;
      this.choreographyMode = !this.choreographyMode;
      this.choreoBtn.classList.toggle("is-active", this.choreographyMode);
      if (this.choreographyMode && this.draftMotion.mode === "none") {
        this.draftMotion.mode = "keyframes";
      }
      this._saveActiveActorDraft();
      this._syncMotionTabsAndDock();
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

    this.coordRelBtn = this.backdropEl.querySelector("#directorCoordRelBtn");
    this.coordPxBtn = this.backdropEl.querySelector("#directorCoordPxBtn");
    this.coordRelBtn.addEventListener("click", () => this._switchCoordMode("relative"));
    this.coordPxBtn.addEventListener("click", () => this._switchCoordMode("pixel"));

    this.backdropEl.querySelectorAll("[data-pos-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = BUILTIN_POSITIONS[btn.dataset.posPreset];
        if (!preset) return;
        this._patchActivePose({ ...preset, enabled: true });
      });
    });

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

    this.backdropEl.querySelector("#dirFlipHBtn").addEventListener("click", () => {
      const cur = this._getActiveEditablePose();
      this._patchActivePose({ xzoom: roundFloat(-(cur.xzoom || 1), 3), enabled: true });
    });
    this.backdropEl.querySelector("#dirResetPoseBtn").addEventListener("click", () => {
      const reset = normalizeStageTransform(null, this._getDefaultPresetName());
      this._patchActivePose({ ...reset, enabled: true });
    });

    const numericMap = [
      ["xpos", "xpos"], ["ypos", "ypos"], ["xoffset", "xoffset"], ["yoffset", "yoffset"],
      ["zoom", "zoom"], ["xzoom", "xzoom"], ["yzoom", "yzoom"], ["rotate", "rotate"],
      ["alpha", "alpha"], ["zpos", "zpos"], ["xanchor", "xanchor"], ["yanchor", "yanchor"],
    ];
    numericMap.forEach(([inputKey, propKey]) => {
      this.inputs[inputKey].addEventListener("input", () => {
        const val = Number(this.inputs[inputKey].value);
        if (!Number.isFinite(val)) return;
        this._patchActivePose({ [propKey]: val, enabled: true });
      });
    });

    // Blur & Crop FX controls
    this.inputs.blur.addEventListener("input", () => {
      const val = roundFloat(clamp(Number(this.inputs.blur.value) || 0, 0, 100), 1);
      this.inputs.blurVal.textContent = `${val}`;
      this._patchActivePose({ blur: val, enabled: true });
    });

    const bindCropInputs = () => {
      const nextCrop = normalizeStageCrop({
        x: Number(this.inputs.cropX.value),
        y: Number(this.inputs.cropY.value),
        w: Number(this.inputs.cropW.value),
        h: Number(this.inputs.cropH.value),
      });
      this._patchActivePose({ crop: nextCrop, enabled: true });
    };
    ["cropX", "cropY", "cropW", "cropH"].forEach((k) => {
      this.inputs[k].addEventListener("input", bindCropInputs);
    });

    this.backdropEl.querySelector("#dirCropFullBtn").addEventListener("click", () => {
      this._patchActivePose({ crop: null, enabled: true });
    });
    this.backdropEl.querySelector("#dirCropCutinBtn").addEventListener("click", () => {
      this._patchActivePose({ crop: { x: 0, y: 0.14, w: 1, h: 0.42 }, enabled: true });
    });
    this.backdropEl.querySelector("#dirCropPortraitBtn").addEventListener("click", () => {
      this._patchActivePose({ crop: { x: 0.1, y: 0.0, w: 0.8, h: 0.58 }, enabled: true });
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
            createKeyframe(0, { duration: 0.5, warper: "easeout_quad", props: { xpos: base.xpos, ypos: base.ypos, zoom: base.zoom, alpha: 1 } }),
          ];
          this.activeTrackId = "main";
          this.selectedKeyframeIndex = 0;
        }
        if (nextMode !== "keyframes") {
          this.selectedKeyframeIndex = -1;
          this.activeTrackId = "main";
        }
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    this.exportModeSelect.addEventListener("change", () => {
      this.draftMotion.exportMode = this.exportModeSelect.value === "transform" ? "transform" : "inline";
      this._markActiveActorDirty();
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
      this._markActiveActorDirty();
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
        const pop = this.motionBodyEl.querySelector(".ve-dir-popover:not(.hidden)");
        if (pop) {
          pop.classList.add("hidden");
          return;
        }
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

  _seedActorDrafts(state, graph, snap) {
    this.actorDrafts.clear();
    const registerActor = (nodeId, targetKey, label, isCamera, defaultPreset, fallbackBase) => {
      if (!nodeId || `${nodeId}`.startsWith("__")) return;
      const node = graph.nodes.find((n) => n.id === nodeId);
      if (!node || (node.type !== "image" && node.type !== "camera") || node.imageMode === "hide") return;
      const base = node.stageTransform?.enabled
        ? normalizeStageTransform(node.stageTransform, defaultPreset)
        : normalizeStageTransform(fallbackBase || node.stageTransform, defaultPreset);
      if (!node.stageTransform?.enabled) base.enabled = false;
      this.actorDrafts.set(nodeId, {
        nodeId,
        targetKey,
        label,
        isCamera,
        defaultPreset,
        stageTransform: base,
        stageMotion: normalizeStageMotion(node.stageMotion),
        dirty: false,
      });
    };

    if (snap.camera?.nodeId) {
      registerActor(snap.camera.nodeId, "__camera__", "Camera", true, "truecenter", snap.camera.transform);
    }
    (snap.sprites || []).forEach((s) => {
      registerActor(s.nodeId, s.key, s.name || s.key, false, "center", s.baseTransform || s.transform);
    });
    if (snap.background?.nodeId) {
      registerActor(snap.background.nodeId, "__background__", snap.background.name || "Background", false, "topleft", snap.background.transform);
    }
  }

  _saveActiveActorDraft() {
    if (this.mode !== "node" || !this.targetNodeId) return;
    const entry = this.actorDrafts.get(this.targetNodeId);
    if (!entry) return;
    entry.stageTransform = structuredClone(this.draftTransform);
    entry.stageMotion = structuredClone(this.draftMotion);
  }

  _markActiveActorDirty() {
    if (this.mode !== "node" || !this.targetNodeId) return;
    const entry = this.actorDrafts.get(this.targetNodeId);
    if (entry) {
      entry.stageTransform = structuredClone(this.draftTransform);
      entry.stageMotion = structuredClone(this.draftMotion);
      entry.dirty = true;
    }
  }

  openForNode(nodeId) {
    const state = this.studio.getState();
    const graph = this.studio.getActiveGraph();
    if (!state || !graph) return;

    let target = graph.nodes.find((n) => n.id === nodeId);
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
    this.activeTrackId = "main";
    this.selectedKeyframeIndex = -1;
    this.playheadTime = 0;

    this.snapshot = buildStageContextSnapshot(state, graph, target.id, this.assetLoader);
    this.activeTargetKey = this.snapshot.activeSpriteKey || (this.isCamera ? "__camera__" : null);
    this._seedActorDrafts(state, graph, this.snapshot);

    const activeDraft = this.actorDrafts.get(target.id);
    const defaultPreset = this._getDefaultPresetName();
    if (activeDraft) {
      this.draftTransform = structuredClone(activeDraft.stageTransform);
      this.draftMotion = structuredClone(activeDraft.stageMotion);
    } else {
      const activeObj = this._findActiveSnapshotObject();
      const existingBase = activeObj?.baseTransform || normalizeStageTransform(target.stageTransform, defaultPreset);
      this.draftTransform = normalizeStageTransform(
        target.stageTransform?.enabled ? target.stageTransform : { ...existingBase, enabled: Boolean(target.stageTransform?.enabled) },
        defaultPreset,
      );
      this.draftMotion = normalizeStageMotion(target.stageMotion);
    }

    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length) {
      this.selectedKeyframeIndex = this.draftMotion.keyframes.length - 1;
    }

    const display = this.studio.getNodeDisplay?.(target);
    this.targetTitleEl.textContent = display?.title || "Stage Director";
    this.targetSubEl.textContent = display?.content || "";
    this.transformNameRowEl.classList.add("hidden");
    this.exportBarEl.classList.remove("hidden");
    this.launchBtn.classList.remove("hidden");
    this.choreoBtn.classList.remove("hidden");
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
    this.activeTrackId = "main";
    this.selectedKeyframeIndex = -1;
    this.choreographyMode = false;
    this.choreoBtn.classList.remove("is-active");
    this.choreoBtn.classList.add("hidden");
    this.actorDrafts.clear();

    this.draftTransform = normalizeStageTransform(def.stageTransform || { enabled: true }, this.isCamera ? "truecenter" : "center");
    this.draftTransform.enabled = true;
    this.draftMotion = normalizeStageMotion(def.stageMotion);
    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length) {
      this.selectedKeyframeIndex = this.draftMotion.keyframes.length - 1;
    }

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
      this._saveActiveActorDraft();
      const dirtyEntries = Array.from(this.actorDrafts.values()).filter((e) => e.dirty || e.nodeId === this.targetNodeId);
      dirtyEntries.forEach((entry, idx) => {
        const isLast = idx === dirtyEntries.length - 1;
        this.studio.updateNodeById(
          entry.nodeId,
          {
            stageTransform: structuredClone(entry.stageTransform),
            stageMotion: structuredClone(entry.stageMotion),
          },
          isLast ? "Updated 16:9 Stage position and motion." : "",
        );
      });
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

    // Seamless in-session actor switching (preserves edits across all actors for Multi-Actor Choreography!)
    const actor = this.actorDrafts.get(nodeId);
    if (actor) {
      this._saveActiveActorDraft();
      this.viewport.stopPlayback();
      this.isPlaying = false;
      this.targetNodeId = actor.nodeId;
      this.activeTargetKey = actor.targetKey;
      this.isCamera = actor.isCamera;
      this.draftTransform = structuredClone(actor.stageTransform);
      this.draftMotion = structuredClone(actor.stageMotion);
      this.activeTrackId = "main";
      this.selectedKeyframeIndex = this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length
        ? this.draftMotion.keyframes.length - 1
        : -1;
      if (this.snapshot) {
        this.snapshot.activeSpriteKey = this.activeTargetKey;
      }
      const graph = this.studio.getActiveGraph?.();
      const node = graph?.nodes?.find((n) => n.id === nodeId);
      const display = node ? this.studio.getNodeDisplay?.(node) : null;
      this.targetTitleEl.textContent = display?.title || actor.label;
      this.targetSubEl.textContent = display?.content || "";
      this.exportModeSelect.value = this.draftMotion.exportMode || "inline";
      this.saveTransformNameInput.value = this.draftMotion.transformRef || "";
      this.viewport.render();
      this._syncAllUi();
      return;
    }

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

  _getActiveTrack() {
    if (this.activeTrackId !== "main") {
      const trk = (this.draftMotion.parallelTracks || []).find((t) => t.id === this.activeTrackId);
      if (trk) return trk;
      this.activeTrackId = "main";
    }
    return null;
  }

  _getActiveKeyframesList() {
    const trk = this._getActiveTrack();
    return trk ? trk.keyframes : this.draftMotion.keyframes;
  }

  _isEditingSelectedKeyframe() {
    const kfs = this._getActiveKeyframesList();
    return (
      this.draftMotion.mode === "keyframes"
      && this.selectedKeyframeIndex >= 0
      && this.selectedKeyframeIndex < kfs.length
    );
  }

  _getActiveEditablePose() {
    if (this._isEditingSelectedKeyframe()) {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      const trk = this._getActiveTrack();
      const segSource = trk
        ? (compiled.parallelTracks || []).find((ct) => ct.id === trk.id)?.segments || []
        : compiled.segments;
      const seg = segSource.filter((s) => s.kind !== "pause")[this.selectedKeyframeIndex];
      return normalizeStageTransform(seg?.to || this.draftTransform, this._getDefaultPresetName());
    }
    return this.draftTransform;
  }

  _patchActivePose(patch) {
    this.viewport.stopPlayback();
    this.isPlaying = false;

    if (this._isEditingSelectedKeyframe()) {
      const kfs = this._getActiveKeyframesList();
      const kf = kfs[this.selectedKeyframeIndex];
      const nextProps = { ...(kf.props || {}) };
      Object.entries(patch).forEach(([k, v]) => {
        if (k === "enabled" || k === "coordMode") return;
        if (k === "matrixcolor") nextProps[k] = normalizeMatrixColor(v);
        else if (k === "crop") nextProps[k] = v === null ? null : normalizeStageCrop(v);
        else nextProps[k] = v;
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
        crop: patch.crop !== undefined ? (patch.crop === null ? null : normalizeStageCrop(patch.crop)) : this.draftTransform.crop,
        matrixcolor: patch.matrixcolor
          ? normalizeMatrixColor(patch.matrixcolor)
          : this.draftTransform.matrixcolor,
      }, this._getDefaultPresetName());
    }

    this._markActiveActorDirty();
    this._syncStagePreview();
    this._syncInspectorFields();
    this._syncAtlPreview();
  }

  _handleStageDrag(nextTransform, isCommit) {
    if (this._isEditingSelectedKeyframe()) {
      const kfs = this._getActiveKeyframesList();
      const kf = kfs[this.selectedKeyframeIndex];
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
    this._markActiveActorDirty();
    this._syncInspectorFields();
    this._syncMotionPathOverlay();
    this._syncOnionSkin();
    if (isCommit) {
      this._syncAtlPreview();
    }
  }

  _handleMotionKnotDrag(kfIdx, stagePt, isCommit) {
    if (this.draftMotion.mode !== "keyframes" || this.activeTrackId !== "main") return;
    const kf = this.draftMotion.keyframes[kfIdx];
    if (!kf) return;
    if (!stagePt) {
      kf.knot = null;
    } else {
      const isPx = this.draftTransform.coordMode === "pixel";
      kf.knot = isPx
        ? { x: Math.round(stagePt.stageX), y: Math.round(stagePt.stageY) }
        : { x: roundFloat(stagePt.stageX / this.viewport.stageW, 4), y: roundFloat(stagePt.stageY / this.viewport.stageH, 4) };
      if (kf.props.xpos === undefined || kf.props.ypos === undefined) {
        const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
        const seg = compiled.segments.filter((s) => s.kind !== "pause")[kfIdx];
        if (seg?.to) {
          kf.props.xpos = seg.to.xpos;
          kf.props.ypos = seg.to.ypos;
        }
      }
    }
    this._markActiveActorDirty();
    this._syncMotionPathOverlay();
    if (isCommit) {
      this._syncMotionTabsAndDock();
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
    this._markActiveActorDirty();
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
      const draft = this.actorDrafts.get(row.nodeId);
      const dirtyDot = draft?.dirty ? " •" : "";
      return `
        <div class="ve-dir-layer-item ${row.key === this.activeTargetKey ? "is-active" : ""} ${clickable ? "is-clickable" : ""}" data-layer-node-id="${esc(row.nodeId)}">
          <span>${esc(row.label)}${dirtyDot}</span>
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
    this.inputs.xzoom.value = `${pose.xzoom}`;
    this.inputs.yzoom.value = `${pose.yzoom}`;
    this.inputs.rotate.value = `${pose.rotate}`;
    this.inputs.alpha.value = `${pose.alpha}`;
    this.inputs.zpos.value = `${pose.zpos}`;
    this.inputs.xanchor.value = `${pose.xanchor}`;
    this.inputs.yanchor.value = `${pose.yanchor}`;

    this.inputs.blur.value = `${pose.blur || 0}`;
    this.inputs.blurVal.textContent = `${pose.blur || 0}`;

    const crop = pose.crop || { x: 0, y: 0, w: 1, h: 1 };
    this.inputs.cropX.value = `${crop.x}`;
    this.inputs.cropY.value = `${crop.y}`;
    this.inputs.cropW.value = `${crop.w}`;
    this.inputs.cropH.value = `${crop.h}`;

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
    this._syncOnionSkin();
  }

  _syncOnionSkin() {
    if (!this.showOnionSkin || this.isCamera || this.draftMotion.mode !== "keyframes") {
      this.viewport.setOnionSkin(null);
      return;
    }
    const item = this._findActiveSnapshotObject();
    if (!item) {
      this.viewport.setOnionSkin(null);
      return;
    }
    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    const trk = this._getActiveTrack();
    const segs = (trk
      ? (compiled.parallelTracks || []).find((ct) => ct.id === trk.id)?.segments || []
      : compiled.segments
    ).filter((s) => s.kind !== "pause");

    const ghosts = [];
    if (this.selectedKeyframeIndex === -1) {
      if (segs[0]?.to) ghosts.push({ kind: "next", pose: segs[0].to, opacity: 0.24 });
    } else {
      const prevPose = this.selectedKeyframeIndex === 0 ? this.draftTransform : segs[this.selectedKeyframeIndex - 1]?.to;
      const nextPose = segs[this.selectedKeyframeIndex + 1]?.to;
      if (prevPose) ghosts.push({ kind: "prev", pose: prevPose, opacity: 0.30 });
      if (nextPose) ghosts.push({ kind: "next", pose: nextPose, opacity: 0.20 });
    }
    this.viewport.setOnionSkin({ item, ghosts });
  }

  _syncMotionPathOverlay() {
    if (this.draftMotion.mode === "none" || this.isCamera) {
      this.viewport.setMotionPath(null);
      return;
    }
    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    const nat = this._getActiveNaturalSize();
    const stageW = this.viewport.stageW;
    const stageH = this.viewport.stageH;
    const baseRect = computeSpriteRect(this.draftTransform, nat.w, nat.h, stageW, stageH);

    const points = [{ x: baseRect.anchorStageX, y: baseRect.anchorStageY }];
    const segments = [];
    let prevPt = points[0];

    compiled.segments.filter((s) => s.kind !== "pause").forEach((seg, segOrd) => {
      const rect = computeSpriteRect(seg.to, nat.w, nat.h, stageW, stageH);
      const nextPt = { x: rect.anchorStageX, y: rect.anchorStageY };
      points.push(nextPt);

      let knotStage = null;
      if (seg.knot) {
        const isPx = this.draftTransform.coordMode === "pixel";
        knotStage = {
          x: isPx ? seg.knot.x : seg.knot.x * stageW,
          y: isPx ? seg.knot.y : seg.knot.y * stageH,
        };
      }
      segments.push({
        from: prevPt,
        to: nextPt,
        knot: knotStage,
        keyframeIndex: this.draftMotion.mode === "keyframes" && this.activeTrackId === "main" ? seg.keyframeIndex : -1,
        active: this.activeTrackId === "main" && segOrd === this.selectedKeyframeIndex,
      });
      prevPt = nextPt;
    });

    this.viewport.setMotionPath({
      points,
      segments,
      activeIndex: this.activeTrackId === "main" ? (this.selectedKeyframeIndex >= 0 ? this.selectedKeyframeIndex + 1 : 0) : -1,
    });
  }

  _getChoreographyPayloads() {
    this._saveActiveActorDraft();
    if (!this.choreographyMode || this.mode !== "node" || this.actorDrafts.size <= 1) {
      return [{
        nodeId: this.targetNodeId,
        targetKey: this.activeTargetKey,
        label: this.targetTitleEl.textContent || "Active",
        baseTransform: this.draftTransform,
        motion: this.draftMotion,
        compiled: compileStageMotion(this.draftMotion, this.draftTransform),
      }];
    }
    return Array.from(this.actorDrafts.values()).map((a) => ({
      nodeId: a.nodeId,
      targetKey: a.targetKey,
      label: a.label,
      baseTransform: a.stageTransform,
      motion: a.stageMotion,
      compiled: compileStageMotion(a.stageMotion, a.stageTransform),
    }));
  }

  _syncMotionTabsAndDock() {
    this.backdropEl.querySelectorAll("[data-motion-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.motionMode === this.draftMotion.mode);
    });

    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    const payloads = this._getChoreographyPayloads();
    const totalDur = Math.max(compiled.totalDuration, ...payloads.map((p) => p.compiled.totalDuration || 0));
    this.timeReadoutEl.textContent = `${this.playheadTime.toFixed(2)}s / ${totalDur.toFixed(2)}s`;

    if (this.draftMotion.mode === "none" && !this.choreographyMode) {
      this.motionBodyEl.innerHTML = `
        <div class="ve-dir-empty-dock">
          <span>${esc(st("stage.director.empty_hint"))}</span>
        </div>
      `;
      return;
    }

    if (this.draftMotion.mode === "preset" && !this.choreographyMode) {
      this._renderPresetsDock();
      return;
    }

    this._renderKeyframesDock(compiled, payloads, totalDur);
  }

  _renderPresetsDock() {
    const scopePresets = MOTION_PRESETS.filter((p) => (
      this.isCamera ? (p.scope === "camera" || p.scope === "both") : (p.scope === "sprite" || p.scope === "both")
    ));

    const chipsHtml = scopePresets.map((p) => `
      <button type="button" class="ve-dir-motion-chip ${this.draftMotion.presetId === p.id ? "is-active" : ""}" data-preset-id="${p.id}">
        <span>${esc(this._pickLabel(p))}</span>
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
            <button id="dirConvertKfBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("stage.director.convert_keyframes"))}</button>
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
        this._markActiveActorDirty();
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
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });

    const intEl = this.motionBodyEl.querySelector("#dirPresetInt");
    const intOut = this.motionBodyEl.querySelector("#dirPresetIntVal");
    intEl.addEventListener("input", () => {
      this.draftMotion.presetIntensity = Number(intEl.value);
      intOut.textContent = `${this.draftMotion.presetIntensity}x`;
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });

    this.motionBodyEl.querySelector("#dirPresetWarper").addEventListener("change", (e) => {
      this.draftMotion.presetWarper = e.target.value;
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });

    this.motionBodyEl.querySelector("#dirPresetRepeat").addEventListener("change", (e) => {
      this.draftMotion.repeat = e.target.checked;
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });

    this.motionBodyEl.querySelector("#dirConvertKfBtn").addEventListener("click", () => {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      this.draftMotion.mode = "keyframes";
      this.draftMotion.keyframes = compiled.keyframes.map((kf, idx) => createKeyframe(idx, structuredClone(kf)));
      this.draftMotion.startFromCurrent = compiled.startFromCurrent;
      this.draftMotion.repeat = compiled.mainRepeat;
      this.activeTrackId = "main";
      this.selectedKeyframeIndex = Math.max(0, this.draftMotion.keyframes.length - 1);
      this._markActiveActorDirty();
      this._syncAllUi();
    });
  }

  _buildRulerTicksHtml(rulerMax) {
    const step = rulerMax <= 2.5 ? 0.5 : (rulerMax <= 6 ? 1.0 : 2.0);
    const ticks = [];
    for (let t = 0; t <= rulerMax + 0.001; t += step) {
      const pct = Math.min(100, (t / rulerMax) * 100);
      ticks.push(`<span class="ve-tl-tick" style="left:${pct.toFixed(2)}%">${t.toFixed(1)}s</span>`);
    }
    return ticks.join("");
  }

  _buildDiamondsHtml(keyframes, trackId, rulerMax, { showStart = false, isActiveTrack = false } = {}) {
    const parts = [];
    if (showStart) {
      const startActive = isActiveTrack && this.selectedKeyframeIndex === -1;
      parts.push(`
        <button type="button" id="dirKfStartBtn" class="ve-kf-diamond ve-kf-start ${startActive ? "is-active" : ""}" style="left:0%" data-track-id="${esc(trackId)}" data-kf-idx="-1" title="${esc(st("stage.director.start_pose"))} (0.00s)">
          <span>0</span>
        </button>
      `);
    }
    let cursor = 0;
    (keyframes || []).forEach((kf, idx) => {
      const segStart = cursor;
      const pauseBefore = kf.pauseBefore || 0;
      const dur = kf.duration || 0;
      if (pauseBefore > 0) {
        const pLeft = Math.min(100, (segStart / rulerMax) * 100);
        const pWidth = Math.min(100 - pLeft, (pauseBefore / rulerMax) * 100);
        parts.push(`<div class="ve-tl-pause-bar" style="left:${pLeft.toFixed(2)}%;width:${pWidth.toFixed(2)}%"></div>`);
      }
      cursor += pauseBefore;
      if (dur > 0) {
        const dLeft = Math.min(100, (cursor / rulerMax) * 100);
        const dWidth = Math.min(100 - dLeft, (dur / rulerMax) * 100);
        parts.push(`<div class="ve-tl-seg-bar ${kf.knot ? "is-curved" : ""}" style="left:${dLeft.toFixed(2)}%;width:${dWidth.toFixed(2)}%"></div>`);
      }
      cursor += dur;
      const pct = Math.min(100, (cursor / rulerMax) * 100);
      const isAct = isActiveTrack && idx === this.selectedKeyframeIndex;
      parts.push(`
        <button type="button" class="ve-kf-diamond ${isAct ? "is-active" : ""} ${kf.knot ? "has-knot" : ""}" style="left:${pct.toFixed(2)}%" data-track-id="${esc(trackId)}" data-kf-idx="${idx}" data-kf-time="${cursor.toFixed(3)}" title="KF #${idx + 1} (${cursor.toFixed(2)}s)">
          <span>${idx + 1}</span>
        </button>
      `);
    });
    return parts.join("");
  }

  _renderKeyframesDock(compiled, payloads, maxDuration) {
    const activeTrk = this._getActiveTrack();
    const kfs = this._getActiveKeyframesList();
    if (this.selectedKeyframeIndex >= kfs.length) {
      this.selectedKeyframeIndex = kfs.length - 1;
    }
    const selectedKf = this.selectedKeyframeIndex >= 0 ? kfs[this.selectedKeyframeIndex] : null;
    this.rulerMaxSec = Math.max(1.5, Math.ceil((Math.max(maxDuration, 0.5) + 0.4) * 2) / 2);
    const playheadPct = clamp((this.playheadTime / this.rulerMaxSec) * 100, 0, 100);

    const activeRepeatInfinite = activeTrk ? activeTrk.repeat : this.draftMotion.repeat;
    const activeRepeatCount = activeTrk ? (activeTrk.repeatCount || 0) : (this.draftMotion.repeatCount || 0);
    const loopMode = activeRepeatInfinite ? "infinite" : (activeRepeatCount > 0 ? "count" : "none");

    const parallelTemplatesHtml = PARALLEL_TRACK_TEMPLATES.map((tpl) => `
      <button type="button" class="ve-dir-pop-item" data-add-parallel="${tpl.id}">${esc(this._pickLabel(tpl))}</button>
    `).join("") + `<button type="button" class="ve-dir-pop-item" data-add-parallel="blank">${esc(st("stage.director.parallel_blank"))}</button>`;

    const warperOpts = WARPER_LIST.map((w) => (
      `<option value="${w}" ${selectedKf?.warper === w ? "selected" : ""}>${w}</option>`
    )).join("");

    const warperCurveCardsHtml = WARPER_LIST.map((w) => `
      <button type="button" class="ve-curve-card ${selectedKf?.warper === w ? "is-active" : ""}" data-pick-warper="${w}">
        <svg viewBox="0 0 64 34" aria-hidden="true">
          <line class="ve-curve-ref" x1="4" y1="30" x2="60" y2="4" />
          <path class="ve-curve-path" d="${sampleWarperSvgPath(w, 64, 34, 4, 20)}" />
        </svg>
        <span>${w}</span>
      </button>
    `).join("");

    // Build lanes: either Multi-Actor Choreography lanes OR Single-Actor Main + Parallel ATL lanes
    let lanesHtml = "";
    if (this.choreographyMode && this.mode === "node" && payloads.length > 0) {
      lanesHtml = payloads.map((actor) => {
        const isCurrent = actor.nodeId === this.targetNodeId;
        const kfsForActor = actor.compiled.keyframes || [];
        return `
          <div class="ve-tl-lane ${isCurrent ? "is-active-lane" : ""}" data-choreo-node="${esc(actor.nodeId)}">
            <div class="ve-tl-lane-label">
              <button type="button" class="ve-tl-lane-select" data-choreo-select="${esc(actor.nodeId)}">
                <strong>${esc(actor.label)}</strong>
                <span>${actor.compiled.totalDuration.toFixed(2)}s</span>
              </button>
            </div>
            <div class="ve-tl-lane-track" data-lane-track="${isCurrent ? "main" : `actor:${esc(actor.nodeId)}`}">
              <div class="ve-dir-kf-rail"></div>
              ${this._buildDiamondsHtml(kfsForActor, isCurrent ? "main" : `actor:${actor.nodeId}`, this.rulerMaxSec, { showStart: isCurrent, isActiveTrack: isCurrent && this.activeTrackId === "main" })}
            </div>
          </div>
        `;
      }).join("");
    } else {
      const mainActive = this.activeTrackId === "main";
      lanesHtml = `
        <div class="ve-tl-lane ${mainActive ? "is-active-lane" : ""}">
          <div class="ve-tl-lane-label">
            <button type="button" class="ve-tl-lane-select" data-select-track="main">
              <strong>${esc(st("stage.director.main_track"))}</strong>
              <span>${this.draftMotion.keyframes.length}kf</span>
            </button>
          </div>
          <div class="ve-tl-lane-track" data-lane-track="main">
            <div class="ve-dir-kf-rail"></div>
            ${this._buildDiamondsHtml(this.draftMotion.keyframes, "main", this.rulerMaxSec, { showStart: true, isActiveTrack: mainActive })}
          </div>
        </div>
      `;

      (this.draftMotion.parallelTracks || []).forEach((trk) => {
        const isAct = this.activeTrackId === trk.id;
        const loopTag = trk.repeat ? "∞" : (trk.repeatCount > 0 ? `×${trk.repeatCount}` : "");
        lanesHtml += `
          <div class="ve-tl-lane ${isAct ? "is-active-lane" : ""} ${trk.enabled ? "" : "is-muted"}">
            <div class="ve-tl-lane-label">
              <button type="button" class="ve-tl-lane-select" data-select-track="${esc(trk.id)}">
                <strong>parallel: ${esc(trk.name)}</strong>
                <span>${trk.keyframes.length}kf ${loopTag}</span>
              </button>
              <button type="button" class="ve-tl-lane-icon" data-toggle-track="${esc(trk.id)}" title="Toggle Track">${trk.enabled ? "●" : "○"}</button>
              <button type="button" class="ve-tl-lane-icon is-danger" data-del-track="${esc(trk.id)}" title="Remove Parallel Track">×</button>
            </div>
            <div class="ve-tl-lane-track" data-lane-track="${esc(trk.id)}">
              <div class="ve-dir-kf-rail"></div>
              ${this._buildDiamondsHtml(trk.keyframes, trk.id, this.rulerMaxSec, { showStart: false, isActiveTrack: isAct })}
            </div>
          </div>
        `;
      });
    }

    const activeWarper = selectedKf?.warper || "easeout_quad";

    this.motionBodyEl.innerHTML = `
      <div class="ve-dir-kf-layout">
        <div class="ve-dir-kf-toolbar">
          <button id="dirKfAddBtn" class="primary ve-dir-mini-btn" type="button">${esc(st("stage.director.add_keyframe"))}</button>
          <button id="dirKfDupBtn" class="secondary ve-dir-mini-btn" type="button" ${selectedKf ? "" : "disabled"}>Duplicate</button>
          <button id="dirKfDelBtn" class="danger-button ve-dir-mini-btn" type="button" ${selectedKf && kfs.length > 0 ? "" : "disabled"}>Delete</button>
          <div class="ve-dir-sep"></div>
          <div class="ve-dir-pop-anchor">
            <button id="dirAddParallelBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("stage.director.add_parallel"))}</button>
            <div id="dirParallelMenu" class="ve-dir-popover hidden">${parallelTemplatesHtml}</div>
          </div>
          <div class="ve-dir-sep"></div>
          <label class="ve-dir-field-inline">
            <span>${esc(st("stage.director.loop_label"))}</span>
            <select id="dirLoopModeSelect" class="ve-dir-select">
              <option value="none" ${loopMode === "none" ? "selected" : ""}>${esc(st("stage.director.loop_once"))}</option>
              <option value="infinite" ${loopMode === "infinite" ? "selected" : ""}>${esc(st("stage.director.loop_infinite"))}</option>
              <option value="count" ${loopMode === "count" ? "selected" : ""}>${esc(st("stage.director.loop_count"))}</option>
            </select>
          </label>
          <input id="dirRepeatCountInput" class="ve-dir-count-input ${loopMode === "count" ? "" : "hidden"}" type="number" min="1" max="99" step="1" value="${activeRepeatCount || 2}" title="repeat N" />
          <label class="ve-dir-check hidden"><input id="dirKfRepeat" type="checkbox" ${activeRepeatInfinite ? "checked" : ""} /></label>
          <input id="dirKfScrubber" class="ve-dir-scrubber" type="range" min="0" max="${this.rulerMaxSec}" step="0.01" value="${this.playheadTime}" />
        </div>

        <div class="ve-tl-shell">
          <div class="ve-tl-ruler-row">
            <div class="ve-tl-ruler-corner">${this.choreographyMode ? esc(st("stage.director.choreo_label")) : esc(st("stage.director.tracks_label"))}</div>
            <div id="dirTimelineRuler" class="ve-tl-ruler" title="Click or drag to scrub Playhead">
              ${this._buildRulerTicksHtml(this.rulerMaxSec)}
            </div>
          </div>
          <div class="ve-tl-lanes-wrap">
            ${lanesHtml}
            <div id="dirPlayhead" class="ve-tl-playhead" style="left:calc(168px + (100% - 168px) * ${(playheadPct / 100).toFixed(4)})"></div>
          </div>
        </div>

        ${selectedKf ? `
          <div class="ve-dir-kf-editor">
            <span class="ve-dir-kf-badge">${activeTrk ? `${esc(activeTrk.name)} · ` : ""}KF #${this.selectedKeyframeIndex + 1}</span>
            <label class="ve-dir-field-inline"><span>Duration (s)</span><input id="dirKfDur" type="number" step="0.05" min="0" value="${selectedKf.duration}" /></label>
            <label class="ve-dir-field-inline"><span>Pause Before (s)</span><input id="dirKfPause" type="number" step="0.05" min="0" value="${selectedKf.pauseBefore}" /></label>
            <label class="ve-dir-field-inline">
              <span>Warper</span>
              <select id="dirKfWarper" class="ve-dir-select">${warperOpts}</select>
            </label>
            <div class="ve-dir-pop-anchor">
              <button id="dirWarperCurveBtn" class="secondary ve-dir-curve-btn" type="button" title="${esc(st("stage.director.curve_picker"))}">
                <svg viewBox="0 0 64 34" aria-hidden="true">
                  <path class="ve-curve-path" d="${sampleWarperSvgPath(activeWarper, 64, 34, 4, 18)}" />
                </svg>
                <span>${esc(st("stage.director.curve_btn"))}</span>
              </button>
              <div id="dirWarperPopover" class="ve-dir-popover ve-curve-popover hidden">${warperCurveCardsHtml}</div>
            </div>
            ${selectedKf.knot ? `<button id="dirClearKnotBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("stage.director.clear_arc"))}</button>` : ""}
            <span class="ve-dir-kf-tip">${esc(st("stage.director.kf_drag_tip"))}</span>
          </div>
        ` : `
          <div class="ve-dir-kf-editor">
            <span class="ve-dir-kf-badge is-start">${esc(st("stage.director.start_pose"))} (0.00s)</span>
            <span class="ve-dir-kf-tip">${esc(st("stage.director.start_pose_tip"))}</span>
          </div>
        `}
      </div>
    `;

    this._bindTimelineEvents(payloads);
  }

  _bindTimelineEvents(payloads) {
    const activeTrk = this._getActiveTrack();
    const kfs = this._getActiveKeyframesList();
    const selectedKf = this.selectedKeyframeIndex >= 0 ? kfs[this.selectedKeyframeIndex] : null;

    // Track switching
    this.motionBodyEl.querySelectorAll("[data-select-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTrackId = btn.dataset.selectTrack;
        const nextList = this._getActiveKeyframesList();
        this.selectedKeyframeIndex = nextList.length ? 0 : -1;
        this._syncAllUi();
      });
    });

    // Choreography actor lane selection
    this.motionBodyEl.querySelectorAll("[data-choreo-select]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._handleSwitchToLayerNode(btn.dataset.choreoSelect);
      });
    });

    // Toggle / delete parallel track
    this.motionBodyEl.querySelectorAll("[data-toggle-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const trk = (this.draftMotion.parallelTracks || []).find((t) => t.id === btn.dataset.toggleTrack);
        if (!trk) return;
        trk.enabled = !trk.enabled;
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });
    this.motionBodyEl.querySelectorAll("[data-del-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.delTrack;
        this.draftMotion.parallelTracks = (this.draftMotion.parallelTracks || []).filter((t) => t.id !== id);
        if (this.activeTrackId === id) {
          this.activeTrackId = "main";
          this.selectedKeyframeIndex = this.draftMotion.keyframes.length ? 0 : -1;
        }
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    // Parallel track menu popover
    const addParBtn = this.motionBodyEl.querySelector("#dirAddParallelBtn");
    const parMenu = this.motionBodyEl.querySelector("#dirParallelMenu");
    addParBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      parMenu?.classList.toggle("hidden");
    });
    parMenu?.querySelectorAll("[data-add-parallel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tplId = btn.dataset.addParallel;
        this.draftMotion.mode = "keyframes";
        const idx = (this.draftMotion.parallelTracks || []).length;
        let created;
        if (tplId === "blank") {
          created = createParallelTrack(idx, {
            name: `Parallel ${idx + 1}`,
            keyframes: [createKeyframe(0, { duration: 0.5, warper: "ease", props: { alpha: 1 } })],
          });
        } else {
          const tpl = PARALLEL_TRACK_TEMPLATES.find((t) => t.id === tplId);
          created = createParallelTrack(idx, tpl ? tpl.build(this.draftTransform) : {});
        }
        this.draftMotion.parallelTracks.push(created);
        this.choreographyMode = false;
        this.choreoBtn.classList.remove("is-active");
        this.activeTrackId = created.id;
        this.selectedKeyframeIndex = 0;
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    // Click & horizontal drag on Keyframe Diamonds!
    this.motionBodyEl.querySelectorAll(".ve-kf-diamond").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const trkId = btn.dataset.trackId;
        const idx = Number(btn.dataset.kfIdx);

        if (trkId.startsWith("actor:")) {
          this._handleSwitchToLayerNode(trkId.slice(6));
          return;
        }

        const wasDifferent = this.activeTrackId !== trkId || this.selectedKeyframeIndex !== idx;
        this.activeTrackId = trkId;
        this.selectedKeyframeIndex = idx;

        if (idx < 0) {
          this._syncAllUi();
          return;
        }

        const laneEl = btn.closest(".ve-tl-lane-track");
        const laneRect = laneEl ? laneEl.getBoundingClientRect() : null;
        const list = this._getActiveKeyframesList();
        const kf = list[idx];
        if (!kf || !laneRect || laneRect.width < 20) {
          this._syncAllUi();
          return;
        }

        const startX = e.clientX;
        const origDur = kf.duration || 0;
        const origPause = kf.pauseBefore || 0;
        let moved = false;

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          if (!moved && Math.abs(dx) < 4) return;
          moved = true;
          const dt = (dx / laneRect.width) * this.rulerMaxSec;
          const snap = ev.altKey ? 0.01 : 0.05;
          const snapVal = (v) => Math.max(0, roundFloat(Math.round(v / snap) * snap, 2));

          if (ev.shiftKey) {
            kf.pauseBefore = snapVal(origPause + dt);
          } else {
            kf.duration = snapVal(origDur + dt);
          }
          // Live update diamond visual position smoothly
          let curT = 0;
          for (let i = 0; i <= idx; i += 1) {
            curT += (list[i].pauseBefore || 0) + (list[i].duration || 0);
          }
          btn.style.left = `${clamp((curT / this.rulerMaxSec) * 100, 0, 100).toFixed(2)}%`;
          btn.title = `KF #${idx + 1} (${curT.toFixed(2)}s)`;
          const durIn = this.motionBodyEl.querySelector("#dirKfDur");
          const pauseIn = this.motionBodyEl.querySelector("#dirKfPause");
          if (durIn) durIn.value = `${kf.duration}`;
          if (pauseIn) pauseIn.value = `${kf.pauseBefore}`;
          this.timeReadoutEl.textContent = `${curT.toFixed(2)}s / ${this.rulerMaxSec.toFixed(2)}s`;
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (moved) {
            this._markActiveActorDirty();
            this._syncAllUi();
          } else if (wasDifferent) {
            this._syncAllUi();
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });

    // Click & drag on Time Ruler to scrub Red Playhead
    const rulerEl = this.motionBodyEl.querySelector("#dirTimelineRuler");
    const scrubFromClientX = (clientX) => {
      if (!rulerEl) return;
      const rect = rulerEl.getBoundingClientRect();
      const frac = clamp((clientX - rect.left) / Math.max(1, rect.width), 0, 1);
      const t = roundFloat(frac * this.rulerMaxSec, 2);
      this._scrubToTime(t, payloads);
    };
    rulerEl?.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      scrubFromClientX(e.clientX);
      const onMove = (ev) => scrubFromClientX(ev.clientX);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });

    // Range scrubber (kept synced for keyboard accessibility & legacy test hooks)
    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    scrubber?.addEventListener("input", () => {
      this._scrubToTime(Number(scrubber.value) || 0, payloads);
    });

    // Add / Duplicate / Delete keyframe
    this.motionBodyEl.querySelector("#dirKfAddBtn")?.addEventListener("click", () => {
      this.draftMotion.mode = "keyframes";
      const curPose = this._getActiveEditablePose();
      const next = createKeyframe(kfs.length, {
        duration: 0.45,
        warper: "easeout_quad",
        pauseBefore: 0,
        props: {
          xpos: curPose.xpos,
          ypos: curPose.ypos,
          zoom: curPose.zoom,
          xzoom: curPose.xzoom,
          yzoom: curPose.yzoom,
          rotate: curPose.rotate,
          alpha: curPose.alpha,
          blur: curPose.blur,
          crop: curPose.crop ? { ...curPose.crop } : null,
          matrixcolor: normalizeMatrixColor(curPose.matrixcolor),
        },
      });
      kfs.push(next);
      this.selectedKeyframeIndex = kfs.length - 1;
      this._markActiveActorDirty();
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
      this._markActiveActorDirty();
      this._syncAllUi();
    });

    this.motionBodyEl.querySelector("#dirKfDelBtn")?.addEventListener("click", () => {
      if (!selectedKf) return;
      kfs.splice(this.selectedKeyframeIndex, 1);
      this.selectedKeyframeIndex = kfs.length ? Math.max(0, this.selectedKeyframeIndex - 1) : -1;
      this._markActiveActorDirty();
      this._syncAllUi();
    });

    // Loop mode (Off / Infinite / Repeat N)
    const loopSel = this.motionBodyEl.querySelector("#dirLoopModeSelect");
    const countIn = this.motionBodyEl.querySelector("#dirRepeatCountInput");
    const applyLoopSetting = () => {
      const targetObj = activeTrk || this.draftMotion;
      const mode = loopSel?.value || "none";
      if (mode === "infinite") {
        targetObj.repeat = true;
        targetObj.repeatCount = 0;
        countIn?.classList.add("hidden");
      } else if (mode === "count") {
        targetObj.repeat = false;
        targetObj.repeatCount = Math.max(1, Math.round(Number(countIn?.value) || 2));
        countIn?.classList.remove("hidden");
      } else {
        targetObj.repeat = false;
        targetObj.repeatCount = 0;
        countIn?.classList.add("hidden");
      }
      this._markActiveActorDirty();
      this._syncAtlPreview();
    };
    loopSel?.addEventListener("change", applyLoopSetting);
    countIn?.addEventListener("input", applyLoopSetting);
    countIn?.addEventListener("change", applyLoopSetting);

    // Selected keyframe fields & Visual SVG Easing Curve Picker
    if (selectedKf) {
      this.motionBodyEl.querySelector("#dirKfDur")?.addEventListener("input", (e) => {
        selectedKf.duration = Math.max(0, Number(e.target.value) || 0);
        this._markActiveActorDirty();
        this._syncAtlPreview();
        const comp = compileStageMotion(this.draftMotion, this.draftTransform);
        this.timeReadoutEl.textContent = `${this.playheadTime.toFixed(2)}s / ${comp.totalDuration.toFixed(2)}s`;
      });
      this.motionBodyEl.querySelector("#dirKfPause")?.addEventListener("input", (e) => {
        selectedKf.pauseBefore = Math.max(0, Number(e.target.value) || 0);
        this._markActiveActorDirty();
        this._syncAtlPreview();
      });
      this.motionBodyEl.querySelector("#dirKfWarper")?.addEventListener("change", (e) => {
        selectedKf.warper = e.target.value;
        this._markActiveActorDirty();
        this._syncMotionTabsAndDock();
        this._syncAtlPreview();
      });
      const curveBtn = this.motionBodyEl.querySelector("#dirWarperCurveBtn");
      const curvePop = this.motionBodyEl.querySelector("#dirWarperPopover");
      curveBtn?.addEventListener("click", (e) => {
        e.stopPropagation();
        curvePop?.classList.toggle("hidden");
      });
      curvePop?.querySelectorAll("[data-pick-warper]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedKf.warper = btn.dataset.pickWarper;
          this._markActiveActorDirty();
          this._syncMotionTabsAndDock();
          this._syncAtlPreview();
        });
      });
      this.motionBodyEl.querySelector("#dirClearKnotBtn")?.addEventListener("click", () => {
        selectedKf.knot = null;
        this._markActiveActorDirty();
        this._syncMotionPathOverlay();
        this._syncMotionTabsAndDock();
        this._syncAtlPreview();
      });
    }
  }

  _scrubToTime(timeSec, payloads = null) {
    this.playheadTime = Math.max(0, roundFloat(timeSec, 2));
    const list = payloads || this._getChoreographyPayloads();
    this.viewport.scrubChoreography(list, this.playheadTime);
    const total = Math.max(0.01, ...list.map((p) => p.compiled.totalDuration || 0));
    this._updatePlaybackReadout(this.playheadTime, total);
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
    const payloads = this._getChoreographyPayloads();
    const ok = this.viewport.playChoreography(payloads, { startTime: 0 });
    if (!ok) return;
    this.isPlaying = true;
    this._syncPlayButton();
  }

  _syncPlayButton() {
    this.playBtn.classList.toggle("is-playing", this.isPlaying);
    this.playLabelEl.textContent = this.isPlaying ? st("stage.director.stop") : st("stage.director.play");
  }

  _updatePlaybackReadout(cur, total) {
    this.playheadTime = Number(cur || 0);
    this.timeReadoutEl.textContent = `${this.playheadTime.toFixed(2)}s / ${Number(total || 0).toFixed(2)}s`;
    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    if (scrubber) {
      scrubber.value = `${this.playheadTime}`;
    }
    const playhead = this.motionBodyEl.querySelector("#dirPlayhead");
    if (playhead && this.rulerMaxSec > 0) {
      const frac = clamp(this.playheadTime / this.rulerMaxSec, 0, 1);
      playhead.style.left = `calc(168px + (100% - 168px) * ${frac.toFixed(4)})`;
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
