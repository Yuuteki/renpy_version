/* Ren'Py Visual Editor — Unified NLE + CapCut-Grade 16:9 Stage Director & Multi-Actor Animation Studio */

import {
  BUILTIN_POSITIONS,
  DEFAULT_MATRIX_COLOR,
  clamp,
  computeSpriteRect,
  convertTransformCoordMode,
  normalizeBlendMode,
  normalizeMatrixColor,
  normalizeStageCrop,
  normalizeStageTransform,
  reanchorWithoutJump,
  roundFloat,
} from "./stage_math.js";
import {
  CHANNEL_DEFS,
  MOTION_PRESETS,
  PARALLEL_TRACK_TEMPLATES,
  WARPER_LIST,
  compileStageMotion,
  convertKeyframesToChannels,
  createParallelTrack,
  evaluateMotionAtTime,
  findChannelKeyframeAtTime,
  generateStageAtlLines,
  getChannelDef,
  getMotionPresetById,
  getPrevNextChannelKeyframeTime,
  hasAnyChannelKeyframes,
  normalizeStageMotion,
  removeChannelKeyframe,
  sampleWarperSvgPath,
  sanitizeTransformName,
  upsertChannelKeyframe,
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

const BLEND_MODE_META = [
  { id: "normal", label: "Normal (normal)", labelZh: "正常 (normal)", labelZhTw: "正常 (normal)", labelJa: "通常 (normal)" },
  { id: "add", label: "Add / Glow (add)", labelZh: "线性减淡 / 发光 (add)", labelZhTw: "線性加亮 / 發光 (add)", labelJa: "加算 / 発光 (add)" },
  { id: "multiply", label: "Multiply (multiply)", labelZh: "正片叠底 (multiply)", labelZhTw: "色彩增值 (multiply)", labelJa: "乗算 (multiply)" },
  { id: "min", label: "Darken (min)", labelZh: "变暗 (min)", labelZhTw: "變暗 (min)", labelJa: "比較(暗) (min)" },
  { id: "max", label: "Lighten (max)", labelZh: "变亮 (max)", labelZhTw: "變亮 (max)", labelJa: "比較(明) (max)" },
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

const PROP_TO_CHANNEL = {
  xpos: "position",
  ypos: "position",
  xoffset: "position",
  yoffset: "position",
  zoom: "scale",
  xzoom: "scale",
  yzoom: "scale",
  rotate: "rotate",
  alpha: "opacity",
  blur: "blur",
  crop: "crop",
  matrixcolor: "color",
};

const ENTRANCE_PRESET_IDS = new Set([
  "slide_left_in",
  "slide_right_in",
  "rise_bottom_in",
  "fade_zoom_in",
  "cam_zoom_in",
  "cam_zoom_out",
]);

function esc(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildKfWidgetHtml(attrName, attrVal) {
  return `
    <div class="ve-kf-ctrl" ${attrName}="${esc(attrVal)}">
      <button type="button" class="ve-kf-nav-btn" data-kf-nav="prev" title="${esc(st("stage.kf.prev"))}">‹</button>
      <button type="button" class="ve-kf-dot-btn" data-kf-nav="toggle" title="${esc(st("stage.kf.toggle"))}"><span class="ve-kf-dot-shape"></span></button>
      <button type="button" class="ve-kf-nav-btn" data-kf-nav="next" title="${esc(st("stage.kf.next"))}">›</button>
    </div>
  `;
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

    // Right panel navigation: 2 CapCut top tabs ("visual" | "anim")
    this.activeMainTab = "visual";
    this.activeVisualSubTab = "basic"; // "basic" | "fx" | "color"
    this.activeAnimSubTab = "in"; // "in" | "react" | "loop"
    this.activePresetId = "";
    this.presetDuration = 0.45;
    this.presetIntensity = 1.0;
    this.presetWarper = "easeout_quad";

    this.uniformScale = true;
    this.blendSectionEnabled = true;

    // Static vs Animation mode (default Static; switching to Animate silently enables Auto-Key with no toggle clutter)
    this.editorMode = "static"; // "static" | "animate"
    this.stashedMotionByActor = new Map(); // actorKey -> stashed stageMotion when temporarily switched to Static
    this.pxPerSec = 150;
    this.timelineHorizonSec = 4.0;
    this.clipDurationByActor = new Map(); // nodeId -> seconds
    this.expandedActors = new Set(); // nodeIds expanded in timeline tree
    this.selectedChannelId = null;
    this.selectedChannelKfId = null;
    this.copiedKeyframe = null; // { channelId, props, warper, knot }

    // Undo / Redo stack inside modal
    this.history = [];
    this.historyIndex = -1;

    // Stage overlays & playback
    this.showSafeZone = true;
    this.showGrid = true;
    this.showMotionPath = true;
    this.showOnionSkin = false;
    this.showAtlPreview = false;
    this.isPlaying = false;
    this.playheadTime = 0;
    this.snapshot = null;
    this.actorDrafts = new Map();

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
      onViewportZoomChange: (z) => this._updateCanvasZoomReadout(z),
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

    const blendOptsHtml = BLEND_MODE_META.map((b) => (
      `<option value="${b.id}" data-blend-opt="${b.id}">${esc(this._pickLabel(b))}</option>`
    )).join("");

    const warperOptsHtml = WARPER_LIST.map((w) => `<option value="${w}">${w}</option>`).join("");

    this.backdropEl.innerHTML = `
      <div class="ve-director-shell ve-nle-shell">
        <!-- SLIM 3-ZONE TOPBAR -->
        <header class="ve-director-topbar ve-nle-topbar">
          <div class="ve-director-topbar-left">
            <button id="directorBackBtn" class="secondary ve-dir-btn" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 6-6 6 6 6"></path></svg>
              <span data-dir-i18n="stage.director.back">${st("stage.director.back")}</span>
            </button>
            <div class="ve-director-title-wrap">
              <strong id="directorTargetTitle">16:9 Stage Director</strong>
              <span id="directorTargetSub" class="ve-director-subtitle"></span>
            </div>
            <div class="ve-dir-sep"></div>
            <div class="ve-nle-undo-group">
              <button id="directorUndoBtn" class="ve-cc-icon-btn" type="button" title="${esc(st("stage.nle.undo"))}" disabled>↶</button>
              <button id="directorRedoBtn" class="ve-cc-icon-btn" type="button" title="${esc(st("stage.nle.redo"))}" disabled>↷</button>
            </div>
          </div>

          <div class="ve-director-topbar-center">
            <div class="ve-nle-mode-switch" id="directorModeSwitch" role="tablist">
              <button id="directorModeStaticBtn" type="button" class="ve-nle-mode-btn is-active" data-editor-mode="static" data-dir-i18n="stage.nle.mode_static">${st("stage.nle.mode_static")}</button>
              <button id="directorModeAnimBtn" type="button" class="ve-nle-mode-btn" data-editor-mode="animate" data-dir-i18n="stage.nle.mode_animate">${st("stage.nle.mode_animate")}</button>
            </div>
            <div class="ve-dir-sep ve-anim-only-ctrl"></div>
            <button id="directorPlayBtn" class="ve-dir-play-btn ve-anim-only-ctrl" type="button">
              <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
              <span id="directorPlayLabel">${st("stage.director.play")}</span>
            </button>
            <span id="directorTimeReadout" class="ve-dir-time-readout ve-anim-only-ctrl">0.00s / 2.00s</span>
            <div class="ve-dir-sep"></div>
            <div class="ve-nle-zoom-pill">
              <button id="directorCanvasZoomOutBtn" type="button" class="ve-cc-icon-btn" title="Zoom Out">−</button>
              <button id="directorCanvasZoomResetBtn" type="button" class="ve-nle-zoom-val" title="Fit 16:9 Frame">Fit</button>
              <button id="directorCanvasZoomInBtn" type="button" class="ve-cc-icon-btn" title="Zoom In">+</button>
            </div>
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

        <!-- MAIN WORKSPACE: ZOOMABLE PASTEBOARD STAGE + CAPCUT INSPECTOR -->
        <div class="ve-director-main">
          <div class="ve-director-stage-area ve-nle-stage-area">
            <div id="directorStageMount" class="ve-director-stage-mount"></div>

            <!-- Floating Frosted Canvas View Controls (keeps topbar clean!) -->
            <div class="ve-stage-float-bar">
              <button id="directorSafeZoneBtn" class="ve-float-pill is-active" type="button" data-dir-i18n="stage.director.safezone">${st("stage.director.safezone")}</button>
              <button id="directorGridBtn" class="ve-float-pill is-active" type="button" data-dir-i18n="stage.director.grid">${st("stage.director.grid")}</button>
              <button id="directorPathBtn" class="ve-float-pill is-active ve-anim-only-ctrl" type="button" data-dir-i18n="stage.director.path">${st("stage.director.path")}</button>
              <button id="directorOnionBtn" class="ve-float-pill ve-anim-only-ctrl" type="button" data-dir-i18n="stage.director.onion">${st("stage.director.onion")}</button>
            </div>

            <div id="directorAtlDrawer" class="ve-director-atl-drawer hidden">
              <div class="ve-director-atl-head">
                <strong>Ren'Py 8.5.2 ATL</strong>
                <button id="directorAtlCopyBtn" class="secondary ve-dir-mini-btn" type="button">Copy</button>
              </div>
              <pre id="directorAtlCode" class="ve-director-atl-code"></pre>
            </div>
          </div>

          <!-- CAPCUT-EXACT RIGHT INSPECTOR: 画面 (Visual) | 动画 (Animation Presets) -->
          <aside class="ve-director-inspector ve-capcut-inspector" id="directorInspector">
            <div id="directorTransformNameRow" class="ve-dir-section hidden">
              <label class="ve-dir-field">
                <span>Transform Name</span>
                <input id="directorTransformNameInput" type="text" placeholder="e.g. hero_slide_in" />
              </label>
            </div>

            <!-- Primary CapCut Top Bar: 画面 | 动画 -->
            <div class="ve-cc-main-tabs" id="directorMainTabs">
              <button type="button" class="ve-cc-main-tab is-active" data-main-tab="visual" data-dir-i18n="stage.nle.tab_visual">${st("stage.nle.tab_visual")}</button>
              <button type="button" class="ve-cc-main-tab" data-main-tab="anim" data-dir-i18n="stage.nle.tab_anim">${st("stage.nle.tab_anim")}</button>
            </div>

            <!-- ============ MAIN TAB 1: 画面 (Visual) ============ -->
            <div class="ve-cc-main-panel" data-main-panel="visual">
              <div class="ve-cc-insp-tabs" id="directorInspTabs">
                <button type="button" class="ve-cc-insp-tab is-active" data-insp-tab="basic" data-dir-i18n="stage.cc.tab_basic">${st("stage.cc.tab_basic")}</button>
                <button type="button" class="ve-cc-insp-tab" data-insp-tab="fx" data-dir-i18n="stage.cc.tab_fx">${st("stage.cc.tab_fx")}</button>
                <button type="button" class="ve-cc-insp-tab" data-insp-tab="color" data-dir-i18n="stage.cc.tab_color">${st("stage.cc.tab_color")}</button>
              </div>

              <!-- SUB-TAB: 基础 (Fits 100% Above-the-Fold: Position/Size + Align + Blend + Opacity!) -->
              <div class="ve-cc-tab-panel" data-insp-panel="basic">
                <section class="ve-cc-group">
                  <div class="ve-cc-group-head">
                    <div class="ve-cc-group-title-left">
                      <strong data-dir-i18n="stage.cc.pos_size">${st("stage.cc.pos_size")}</strong>
                      <div class="ve-dir-seg ve-dir-seg-mini">
                        <button id="directorCoordRelBtn" class="ve-dir-seg-btn is-active" type="button" title="Ren'Py Relative (0.0–1.0)">0–1</button>
                        <button id="directorCoordPxBtn" class="ve-dir-seg-btn" type="button" title="Stage Pixels (px)">px</button>
                      </div>
                    </div>
                    <div class="ve-cc-group-tools">
                      <button id="dirResetPoseBtn" type="button" class="ve-cc-icon-btn" data-reset-group="transform" title="${esc(st("stage.cc.reset_group"))}">↺</button>
                      ${buildKfWidgetHtml("data-kf-group", "transform")}
                    </div>
                  </div>

                  <!-- Scale -->
                  <div class="ve-cc-row">
                    <span class="ve-cc-label ve-scrub-handle" data-scrub="zoomPct" data-dir-i18n="stage.cc.scale" title="${esc(st("stage.nle.scrub_tip"))}">${st("stage.cc.scale")}</span>
                    <input id="dirZoomSlider" class="ve-cc-slider" type="range" min="10" max="300" step="1" value="100" />
                    <div class="ve-cc-num-unit">
                      <input id="dirZoomPct" type="number" min="5" max="800" step="1" value="100" />
                      <span>%</span>
                    </div>
                    ${buildKfWidgetHtml("data-kf-channel", "scale")}
                  </div>
                  <input id="dirZoom" type="number" step="0.05" min="0.05" max="8" class="ve-sr-only" tabindex="-1" />

                  <!-- Uniform Scale Toggle -->
                  <div class="ve-cc-row ve-cc-row-between">
                    <span class="ve-cc-label" data-dir-i18n="stage.cc.uniform_scale">${st("stage.cc.uniform_scale")}</span>
                    <label class="ve-cc-switch">
                      <input id="dirUniformScaleToggle" type="checkbox" checked />
                      <span class="ve-cc-switch-track"></span>
                    </label>
                  </div>

                  <!-- Non-uniform X / Y Scale -->
                  <div id="dirNonUniformScaleWrap" class="ve-cc-subblock hidden">
                    <div class="ve-cc-row">
                      <span class="ve-cc-label ve-scrub-handle" data-scrub="xzoomPct">X</span>
                      <input id="dirXzoomSlider" class="ve-cc-slider" type="range" min="10" max="300" step="1" value="100" />
                      <div class="ve-cc-num-unit"><input id="dirXzoomPct" type="number" min="-800" max="800" step="1" value="100" /><span>%</span></div>
                    </div>
                    <div class="ve-cc-row">
                      <span class="ve-cc-label ve-scrub-handle" data-scrub="yzoomPct">Y</span>
                      <input id="dirYzoomSlider" class="ve-cc-slider" type="range" min="10" max="300" step="1" value="100" />
                      <div class="ve-cc-num-unit"><input id="dirYzoomPct" type="number" min="-800" max="800" step="1" value="100" /><span>%</span></div>
                    </div>
                  </div>
                  <input id="dirXzoom" type="number" step="0.05" class="ve-sr-only" tabindex="-1" />
                  <input id="dirYzoom" type="number" step="0.05" class="ve-sr-only" tabindex="-1" />

                  <!-- Position X / Y (Scrubbable!) -->
                  <div class="ve-cc-row">
                    <span class="ve-cc-label" data-dir-i18n="stage.cc.position">${st("stage.cc.position")}</span>
                    <div class="ve-cc-xy-pair">
                      <label class="ve-cc-xy-box"><span class="ve-scrub-handle" data-scrub="xpos" title="${esc(st("stage.nle.scrub_tip"))}">X</span><input id="dirXpos" type="number" step="0.01" /></label>
                      <label class="ve-cc-xy-box"><span class="ve-scrub-handle" data-scrub="ypos" title="${esc(st("stage.nle.scrub_tip"))}">Y</span><input id="dirYpos" type="number" step="0.01" /></label>
                    </div>
                    ${buildKfWidgetHtml("data-kf-channel", "position")}
                  </div>

                  <!-- Rotation + 360° Interactive Dial -->
                  <div class="ve-cc-row">
                    <span class="ve-cc-label ve-scrub-handle" data-scrub="rotate" data-dir-i18n="stage.cc.rotation" title="${esc(st("stage.nle.scrub_tip"))}">${st("stage.cc.rotation")}</span>
                    <div class="ve-cc-rot-wrap">
                      <div class="ve-cc-num-unit ve-cc-rot-box">
                        <input id="dirRotate" type="number" step="1" value="0" />
                        <span>°</span>
                      </div>
                      <div id="dirRotateDial" class="ve-cc-dial" title="${esc(st("stage.cc.dial_tip"))}">
                        <svg viewBox="0 0 32 32" aria-hidden="true">
                          <circle class="ve-cc-dial-ring" cx="16" cy="16" r="12" />
                          <line id="dirRotateDialHand" class="ve-cc-dial-hand" x1="16" y1="16" x2="28" y2="16" />
                          <circle class="ve-cc-dial-center" cx="16" cy="16" r="2.2" />
                        </svg>
                      </div>
                    </div>
                    ${buildKfWidgetHtml("data-kf-channel", "rotate")}
                  </div>

                  <!-- 6-Way Align + Flip H/V Bar -->
                  <div class="ve-cc-align-bar" id="directorAlignBar">
                    <button type="button" class="ve-cc-align-btn" data-align="left" title="${esc(st("stage.cc.align_left"))}"><svg viewBox="0 0 20 20"><path d="M3 3v14M6 6h9v3H6zM6 11h6v3H6z"/></svg></button>
                    <button type="button" class="ve-cc-align-btn" data-align="center-h" title="${esc(st("stage.cc.align_ch"))}"><svg viewBox="0 0 20 20"><path d="M10 2v16M5 6h10v3H5zM7 11h6v3H7z"/></svg></button>
                    <button type="button" class="ve-cc-align-btn" data-align="right" title="${esc(st("stage.cc.align_right"))}"><svg viewBox="0 0 20 20"><path d="M17 3v14M5 6h9v3H5zM8 11h6v3H8z"/></svg></button>
                    <button type="button" class="ve-cc-align-btn" data-align="top" title="${esc(st("stage.cc.align_top"))}"><svg viewBox="0 0 20 20"><path d="M3 3h14M6 6v9h3V6zM11 6v6h3V6z"/></svg></button>
                    <button type="button" class="ve-cc-align-btn" data-align="center-v" title="${esc(st("stage.cc.align_cv"))}"><svg viewBox="0 0 20 20"><path d="M2 10h16M6 5v10h3V5zM11 7v6h3V7z"/></svg></button>
                    <button type="button" class="ve-cc-align-btn" data-align="bottom" title="${esc(st("stage.cc.align_bottom"))}"><svg viewBox="0 0 20 20"><path d="M3 17h14M6 5v9h3V5zM11 8v6h3V8z"/></svg></button>
                    <span class="ve-cc-align-sep"></span>
                    <button id="dirFlipHBtn" type="button" class="ve-cc-align-btn" title="${esc(st("stage.director.flip_h"))}"><svg viewBox="0 0 20 20"><path d="M10 3v14M4 7l3 3-3 3V7zM16 7l-3 3 3 3V7z"/></svg></button>
                    <button id="dirFlipVBtn" type="button" class="ve-cc-align-btn" title="${esc(st("stage.cc.flip_v"))}"><svg viewBox="0 0 20 20"><path d="M3 10h14M7 4l3 3 3-3H7zM7 16l3-3 3 3H7z"/></svg></button>
                  </div>
                </section>

                <!-- Blend & Opacity Group (Immediately visible above the fold!) -->
                <section class="ve-cc-group">
                  <div class="ve-cc-group-head">
                    <label class="ve-cc-group-check">
                      <input id="dirBlendEnableToggle" type="checkbox" checked />
                      <strong data-dir-i18n="stage.cc.blend_group">${st("stage.cc.blend_group")}</strong>
                    </label>
                    <div class="ve-cc-group-tools">
                      <button type="button" class="ve-cc-icon-btn" data-reset-group="blend" title="${esc(st("stage.cc.reset_group"))}">↺</button>
                      ${buildKfWidgetHtml("data-kf-group", "blend")}
                    </div>
                  </div>

                  <div class="ve-cc-row">
                    <span class="ve-cc-label" data-dir-i18n="stage.cc.blend_mode">${st("stage.cc.blend_mode")}</span>
                    <select id="dirBlendMode" class="ve-cc-select">${blendOptsHtml}</select>
                  </div>

                  <div class="ve-cc-row">
                    <span class="ve-cc-label ve-scrub-handle" data-scrub="alphaPct" data-dir-i18n="stage.cc.opacity" title="${esc(st("stage.nle.scrub_tip"))}">${st("stage.cc.opacity")}</span>
                    <input id="dirAlphaSlider" class="ve-cc-slider" type="range" min="0" max="100" step="1" value="100" />
                    <div class="ve-cc-num-unit">
                      <input id="dirAlphaPct" type="number" min="0" max="100" step="1" value="100" />
                      <span>%</span>
                    </div>
                    ${buildKfWidgetHtml("data-kf-channel", "opacity")}
                  </div>
                  <input id="dirAlpha" type="number" step="0.05" min="0" max="1" class="ve-sr-only" tabindex="-1" />
                </section>

                <!-- Collapsible Advanced Placement (Offset, Presets, Anchor) so Basic stays clutter-free -->
                <details class="ve-cc-anchor-details ve-cc-adv-box">
                  <summary data-dir-i18n="stage.nle.adv_placement">${st("stage.nle.adv_placement")}</summary>
                  <div class="ve-cc-adv-body">
                    <div class="ve-dir-preset-chips" id="directorPositionPresets">
                      <button type="button" data-pos-preset="left">left</button>
                      <button type="button" data-pos-preset="center">center</button>
                      <button type="button" data-pos-preset="right">right</button>
                      <button type="button" data-pos-preset="truecenter">truecenter</button>
                      <button type="button" data-pos-preset="offscreenleft">off-L</button>
                      <button type="button" data-pos-preset="offscreenright">off-R</button>
                    </div>
                    <div class="ve-cc-xy-pair">
                      <label class="ve-cc-xy-box"><span class="ve-scrub-handle" data-scrub="xoffset">ΔX</span><input id="dirXoffset" type="number" step="1" /></label>
                      <label class="ve-cc-xy-box"><span class="ve-scrub-handle" data-scrub="yoffset">ΔY</span><input id="dirYoffset" type="number" step="1" /></label>
                    </div>
                    <div class="ve-dir-anchor-row">
                      <div id="directorAnchorGrid" class="ve-dir-anchor-grid"></div>
                      <div class="ve-dir-anchor-nums">
                        <label class="ve-dir-field"><span>xanchor</span><input id="dirXanchor" type="number" step="0.05" min="0" max="1" /></label>
                        <label class="ve-dir-field"><span>yanchor</span><input id="dirYanchor" type="number" step="0.05" min="0" max="1" /></label>
                      </div>
                    </div>
                  </div>
                </details>
              </div>

              <!-- SUB-TAB: 模糊裁剪 -->
              <div class="ve-cc-tab-panel hidden" data-insp-panel="fx">
                <section class="ve-cc-group">
                  <div class="ve-cc-group-head">
                    <strong data-dir-i18n="stage.cc.blur_group">${st("stage.cc.blur_group")}</strong>
                    <div class="ve-cc-group-tools">
                      <button type="button" class="ve-cc-icon-btn" data-reset-group="blur" title="${esc(st("stage.cc.reset_group"))}">↺</button>
                      ${buildKfWidgetHtml("data-kf-channel", "blur")}
                    </div>
                  </div>
                  <div class="ve-cc-row">
                    <span class="ve-cc-label">Blur</span>
                    <input id="dirBlur" class="ve-cc-slider" type="range" min="0" max="40" step="0.5" value="0" />
                    <div class="ve-cc-num-unit"><output id="dirBlurVal">0</output><span>px</span></div>
                  </div>
                </section>

                <section class="ve-cc-group">
                  <div class="ve-cc-group-head">
                    <strong data-dir-i18n="stage.cc.crop_group">${st("stage.cc.crop_group")}</strong>
                    <div class="ve-cc-group-tools">
                      <button type="button" class="ve-cc-icon-btn" data-reset-group="crop" title="${esc(st("stage.cc.reset_group"))}">↺</button>
                      ${buildKfWidgetHtml("data-kf-channel", "crop")}
                    </div>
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
                </section>

                <section class="ve-cc-group">
                  <div class="ve-cc-group-head"><strong data-dir-i18n="stage.cc.depth_group">${st("stage.cc.depth_group")}</strong></div>
                  <label class="ve-dir-field"><span>zpos (3D Camera Stage)</span><input id="dirZpos" type="number" step="10" /></label>
                </section>
              </div>

              <!-- SUB-TAB: 调色 -->
              <div class="ve-cc-tab-panel hidden" data-insp-panel="color">
                <section class="ve-cc-group">
                  <div class="ve-cc-group-head">
                    <strong data-dir-i18n="stage.director.color">${st("stage.director.color")}</strong>
                    <div class="ve-cc-group-tools">
                      <button type="button" class="ve-cc-icon-btn" data-reset-group="color" title="${esc(st("stage.cc.reset_group"))}">↺</button>
                      ${buildKfWidgetHtml("data-kf-channel", "color")}
                    </div>
                  </div>
                  <div id="directorColorPresets" class="ve-dir-preset-chips"></div>
                  <div class="ve-dir-slider-stack">
                    <label class="ve-dir-slider-row"><span>Brightness</span><input id="dirMcBright" type="range" min="-1" max="1" step="0.02" /><output id="dirMcBrightVal">0</output></label>
                    <label class="ve-dir-slider-row"><span>Saturation</span><input id="dirMcSat" type="range" min="0" max="2" step="0.02" /><output id="dirMcSatVal">1</output></label>
                    <label class="ve-dir-slider-row"><span>Contrast</span><input id="dirMcContrast" type="range" min="0" max="2" step="0.02" /><output id="dirMcContrastVal">1</output></label>
                    <label class="ve-dir-slider-row"><span>Sepia</span><input id="dirMcSepia" type="range" min="0" max="1" step="0.02" /><output id="dirMcSepiaVal">0</output></label>
                    <label class="ve-dir-color-row"><span>Tint</span><input id="dirMcTint" type="color" value="#ffffff" /><code id="dirMcTintVal">#ffffff</code></label>
                  </div>
                </section>
              </div>
            </div>

            <!-- ============ MAIN TAB 2: 动画 (CapCut Preset Gallery: 入场 | 反应/出场 | 循环) ============ -->
            <div class="ve-cc-main-panel hidden" data-main-panel="anim">
              <div class="ve-cc-insp-tabs" id="directorAnimSubTabs">
                <button type="button" class="ve-cc-insp-tab is-active" data-anim-sub="in" data-dir-i18n="stage.nle.anim_in">${st("stage.nle.anim_in")}</button>
                <button type="button" class="ve-cc-insp-tab" data-anim-sub="react" data-dir-i18n="stage.nle.anim_react">${st("stage.nle.anim_react")}</button>
                <button type="button" class="ve-cc-insp-tab" data-anim-sub="loop" data-dir-i18n="stage.nle.anim_loop">${st("stage.nle.anim_loop")}</button>
              </div>

              <div id="directorAnimPresetGrid" class="ve-nle-preset-grid"></div>

              <section class="ve-cc-group" id="directorAnimPresetParams">
                <div class="ve-cc-row">
                  <span class="ve-cc-label" data-dir-i18n="trans.duration">${st("trans.duration")}</span>
                  <input id="dirPresetDur" class="ve-cc-slider" type="range" min="0.1" max="4" step="0.05" value="0.45" />
                  <div class="ve-cc-num-unit"><output id="dirPresetDurVal">0.45</output><span>s</span></div>
                </div>
                <div class="ve-cc-row">
                  <span class="ve-cc-label" data-dir-i18n="stage.nle.intensity">${st("stage.nle.intensity")}</span>
                  <input id="dirPresetInt" class="ve-cc-slider" type="range" min="0.2" max="2.5" step="0.05" value="1" />
                  <div class="ve-cc-num-unit"><output id="dirPresetIntVal">1.0</output><span>x</span></div>
                </div>
                <div class="ve-cc-row">
                  <span class="ve-cc-label">Warper</span>
                  <select id="dirPresetWarper" class="ve-cc-select">${warperOptsHtml}</select>
                </div>
              </section>
            </div>
          </aside>
        </div>

        <!-- UNIFIED SINGLE-TIMELINE NLE DOCK (Fixed px/s Scale + Multi-Actor Tree + Clip Bars) -->
        <footer class="ve-director-dock ve-nle-dock">
          <div class="ve-nle-tl-bar">
            <div class="ve-nle-tl-bar-left">
              <button id="dirChKeyAllBtn" class="secondary ve-dir-mini-btn" type="button" data-dir-i18n="stage.cc.key_all_now">${st("stage.cc.key_all_now")}</button>
              <div class="ve-dir-sep"></div>

              <!-- Inline Selected Keyframe Inspector (Zero extra stacked bar!) -->
              <div id="dirInlineKfBar" class="ve-nle-inline-kf"></div>
            </div>

            <div class="ve-nle-tl-bar-right">
              <label class="ve-dir-field-inline">
                <span data-dir-i18n="stage.director.loop_label">${st("stage.director.loop_label")}</span>
                <select id="dirLoopModeSelect" class="ve-dir-select">
                  <option value="none" data-dir-i18n="stage.director.loop_once">${st("stage.director.loop_once")}</option>
                  <option value="infinite" data-dir-i18n="stage.director.loop_infinite">${st("stage.director.loop_infinite")}</option>
                  <option value="count" data-dir-i18n="stage.director.loop_count">${st("stage.director.loop_count")}</option>
                </select>
              </label>
              <input id="dirRepeatCountInput" class="ve-dir-count-input hidden" type="number" min="1" max="99" step="1" value="2" />
              <div class="ve-dir-sep"></div>

              <div class="ve-nle-tl-zoom" title="${esc(st("stage.nle.tl_zoom_tip"))}">
                <span>−</span>
                <input id="dirTlZoomSlider" type="range" min="60" max="280" step="10" value="150" />
                <span>+</span>
              </div>

              <div id="directorExportBar" class="ve-director-export-bar">
                <div class="ve-dir-pop-anchor">
                  <button id="dirTransformMenuBtn" class="secondary ve-dir-mini-btn" type="button" data-dir-i18n="stage.director.save_transform">${st("stage.director.save_transform")}</button>
                  <div id="dirTransformPopover" class="ve-dir-popover ve-dir-popover-right hidden">
                    <label class="ve-dir-field">
                      <span data-dir-i18n="stage.nle.export_mode">${st("stage.nle.export_mode")}</span>
                      <select id="directorExportModeSelect" class="ve-dir-select">
                        <option value="inline">${st("stage.director.export_inline")}</option>
                        <option value="transform">${st("stage.director.export_transform")}</option>
                      </select>
                    </label>
                    <label class="ve-dir-field">
                      <span>Transform Name</span>
                      <input id="directorSaveTransformName" type="text" placeholder="hero_enter" />
                    </label>
                    <button id="directorSaveTransformBtn" class="primary ve-dir-mini-btn" type="button" data-dir-i18n="stage.director.save_transform">${st("stage.director.save_transform")}</button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Scrollable Fixed-Scale NLE Timeline Grid -->
          <div id="directorTimelineBody" class="ve-nle-tl-grid"></div>
        </footer>
      </div>
    `;

    this.hostEl.appendChild(this.backdropEl);

    this.shellEl = this.backdropEl.querySelector(".ve-director-shell");
    this.stageMountEl = this.backdropEl.querySelector("#directorStageMount");
    this.targetTitleEl = this.backdropEl.querySelector("#directorTargetTitle");
    this.targetSubEl = this.backdropEl.querySelector("#directorTargetSub");
    this.undoBtn = this.backdropEl.querySelector("#directorUndoBtn");
    this.redoBtn = this.backdropEl.querySelector("#directorRedoBtn");
    this.modeStaticBtn = this.backdropEl.querySelector("#directorModeStaticBtn");
    this.modeAnimBtn = this.backdropEl.querySelector("#directorModeAnimBtn");
    this.canvasZoomResetBtn = this.backdropEl.querySelector("#directorCanvasZoomResetBtn");
    this.transformNameRowEl = this.backdropEl.querySelector("#directorTransformNameRow");
    this.transformNameInput = this.backdropEl.querySelector("#directorTransformNameInput");
    this.atlDrawerEl = this.backdropEl.querySelector("#directorAtlDrawer");
    this.atlCodeEl = this.backdropEl.querySelector("#directorAtlCode");
    this.launchBtn = this.backdropEl.querySelector("#directorLaunchBtn");
    this.playBtn = this.backdropEl.querySelector("#directorPlayBtn");
    this.playLabelEl = this.backdropEl.querySelector("#directorPlayLabel");
    this.timeReadoutEl = this.backdropEl.querySelector("#directorTimeReadout");
    this.timelineBodyEl = this.backdropEl.querySelector("#directorTimelineBody");
    this.inlineKfBarEl = this.backdropEl.querySelector("#dirInlineKfBar");
    this.loopModeSelect = this.backdropEl.querySelector("#dirLoopModeSelect");
    this.repeatCountInput = this.backdropEl.querySelector("#dirRepeatCountInput");
    this.tlZoomSlider = this.backdropEl.querySelector("#dirTlZoomSlider");
    this.exportBarEl = this.backdropEl.querySelector("#directorExportBar");
    this.exportModeSelect = this.backdropEl.querySelector("#directorExportModeSelect");
    this.saveTransformNameInput = this.backdropEl.querySelector("#directorSaveTransformName");
    this.animPresetGridEl = this.backdropEl.querySelector("#directorAnimPresetGrid");
    this.animPresetParamsEl = this.backdropEl.querySelector("#directorAnimPresetParams");
    this.onionBtn = this.backdropEl.querySelector("#directorOnionBtn");
    this.rotateDialEl = this.backdropEl.querySelector("#dirRotateDial");
    this.rotateDialHandEl = this.backdropEl.querySelector("#dirRotateDialHand");
    this.uniformScaleToggle = this.backdropEl.querySelector("#dirUniformScaleToggle");
    this.nonUniformScaleWrap = this.backdropEl.querySelector("#dirNonUniformScaleWrap");
    this.blendEnableToggle = this.backdropEl.querySelector("#dirBlendEnableToggle");

    this.inputs = {
      xpos: this.backdropEl.querySelector("#dirXpos"),
      ypos: this.backdropEl.querySelector("#dirYpos"),
      xoffset: this.backdropEl.querySelector("#dirXoffset"),
      yoffset: this.backdropEl.querySelector("#dirYoffset"),
      zoom: this.backdropEl.querySelector("#dirZoom"),
      zoomSlider: this.backdropEl.querySelector("#dirZoomSlider"),
      zoomPct: this.backdropEl.querySelector("#dirZoomPct"),
      xzoom: this.backdropEl.querySelector("#dirXzoom"),
      xzoomSlider: this.backdropEl.querySelector("#dirXzoomSlider"),
      xzoomPct: this.backdropEl.querySelector("#dirXzoomPct"),
      yzoom: this.backdropEl.querySelector("#dirYzoom"),
      yzoomSlider: this.backdropEl.querySelector("#dirYzoomSlider"),
      yzoomPct: this.backdropEl.querySelector("#dirYzoomPct"),
      rotate: this.backdropEl.querySelector("#dirRotate"),
      alpha: this.backdropEl.querySelector("#dirAlpha"),
      alphaSlider: this.backdropEl.querySelector("#dirAlphaSlider"),
      alphaPct: this.backdropEl.querySelector("#dirAlphaPct"),
      blend: this.backdropEl.querySelector("#dirBlendMode"),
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
      presetDur: this.backdropEl.querySelector("#dirPresetDur"),
      presetDurVal: this.backdropEl.querySelector("#dirPresetDurVal"),
      presetInt: this.backdropEl.querySelector("#dirPresetInt"),
      presetIntVal: this.backdropEl.querySelector("#dirPresetIntVal"),
      presetWarper: this.backdropEl.querySelector("#dirPresetWarper"),
    };

    this._bindControls();
  }

  // ==================== UNDO / REDO HISTORY ====================
  _captureHistorySnapshot() {
    this._saveActiveActorDraft();
    return {
      editorMode: this.editorMode,
      activeMainTab: this.activeMainTab,
      targetNodeId: this.targetNodeId,
      activeTargetKey: this.activeTargetKey,
      isCamera: this.isCamera,
      draftTransform: structuredClone(this.draftTransform),
      draftMotion: structuredClone(this.draftMotion),
      actorDrafts: Array.from(this.actorDrafts.entries()).map(([k, v]) => [k, structuredClone(v)]),
      clipDurations: Array.from(this.clipDurationByActor.entries()),
      stashedMotionByActor: Array.from(this.stashedMotionByActor.entries()).map(([k, v]) => [k, structuredClone(v)]),
    };
  }

  _resetHistory() {
    this.history = [this._captureHistorySnapshot()];
    this.historyIndex = 0;
    this._syncUndoRedoButtons();
  }

  _pushHistory() {
    const snap = this._captureHistorySnapshot();
    if (this.historyIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.historyIndex + 1);
    }
    this.history.push(snap);
    if (this.history.length > 60) {
      this.history.shift();
    }
    this.historyIndex = this.history.length - 1;
    this._syncUndoRedoButtons();
  }

  _applyHistorySnapshot(snap) {
    if (!snap) return;
    const prevMode = this.editorMode;
    this.viewport.stopPlayback();
    this.isPlaying = false;
    this.editorMode = snap.editorMode === "animate" ? "animate" : "static";
    this.activeMainTab = snap.activeMainTab || "visual";
    this.targetNodeId = snap.targetNodeId;
    this.activeTargetKey = snap.activeTargetKey;
    this.isCamera = snap.isCamera;
    this.draftTransform = structuredClone(snap.draftTransform);
    this.draftMotion = structuredClone(snap.draftMotion);
    this.actorDrafts = new Map(snap.actorDrafts.map(([k, v]) => [k, structuredClone(v)]));
    this.clipDurationByActor = new Map(snap.clipDurations);
    this.stashedMotionByActor = new Map((snap.stashedMotionByActor || []).map(([k, v]) => [k, structuredClone(v)]));
    if (this.snapshot) {
      this.snapshot.activeSpriteKey = this.activeTargetKey;
    }
    this._syncEditorModeUi();
    this.viewport.render();
    this._syncAllUi();
    this._syncUndoRedoButtons();
    if (prevMode !== this.editorMode) {
      requestAnimationFrame(() => this.viewport.updateScale());
    }
  }

  undo() {
    if (this.historyIndex <= 0) return;
    this.historyIndex -= 1;
    this._applyHistorySnapshot(this.history[this.historyIndex]);
  }

  redo() {
    if (this.historyIndex >= this.history.length - 1) return;
    this.historyIndex += 1;
    this._applyHistorySnapshot(this.history[this.historyIndex]);
  }

  _syncUndoRedoButtons() {
    if (this.undoBtn) this.undoBtn.disabled = this.historyIndex <= 0;
    if (this.redoBtn) this.redoBtn.disabled = this.historyIndex >= this.history.length - 1;
  }

  // ==================== CONTROL BINDINGS ====================
  _bindControls() {
    this.backdropEl.querySelector("#directorBackBtn").addEventListener("click", () => this.close(true));
    this.backdropEl.querySelector("#directorDiscardBtn").addEventListener("click", () => this.close(false));
    this.backdropEl.querySelector("#directorApplyBtn").addEventListener("click", () => this.close(true));
    this.undoBtn.addEventListener("click", () => this.undo());
    this.redoBtn.addEventListener("click", () => this.redo());

    // Canvas zoom buttons
    this.backdropEl.querySelector("#directorCanvasZoomOutBtn").addEventListener("click", () => {
      this.viewport.setViewportZoom(this.viewport.userZoom / 1.2);
    });
    this.backdropEl.querySelector("#directorCanvasZoomInBtn").addEventListener("click", () => {
      this.viewport.setViewportZoom(this.viewport.userZoom * 1.2);
    });
    this.canvasZoomResetBtn.addEventListener("click", () => {
      this.viewport.resetViewportView();
    });

    // Static vs Animation mode switch in topbar
    this.modeStaticBtn.addEventListener("click", () => {
      this._setEditorMode("static", { pushUndo: true });
    });
    this.modeAnimBtn.addEventListener("click", () => {
      this._setEditorMode("animate", { pushUndo: true });
    });

    // Main CapCut tabs: 画面 | 动画 (clicking 动画 tab automatically enters Animation mode!)
    this.backdropEl.querySelectorAll("[data-main-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeMainTab = btn.dataset.mainTab;
        if (this.activeMainTab === "anim" && this.editorMode !== "animate") {
          this._setEditorMode("animate", { pushUndo: false, keepMainTab: true });
        } else {
          this._syncInspectorTabs();
          if (this.activeMainTab === "anim") {
            this._renderAnimPresetGallery();
          }
        }
      });
    });

    // Visual sub-tabs: 基础 | 模糊裁剪 | 调色
    this.backdropEl.querySelectorAll("[data-insp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeVisualSubTab = btn.dataset.inspTab;
        this._syncInspectorTabs();
      });
    });

    // Animation preset sub-tabs: 入场 | 反应/出场 | 循环
    this.backdropEl.querySelectorAll("[data-anim-sub]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeAnimSubTab = btn.dataset.animSub;
        this._syncInspectorTabs();
        this._renderAnimPresetGallery();
      });
    });

    // Floating Stage View pills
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
      launchRealRenpyPreview({
        studio: this.studio,
        assetLoader: this.assetLoader,
        nodeId: this.targetNodeId,
        buttonEl: this.launchBtn,
      });
    });

    this.transformNameInput.addEventListener("input", () => {
      this.draftTransformName = this.transformNameInput.value;
      this._syncAtlPreview();
    });

    // Key All button (Auto-Key is silently active in Animate mode — no toggle button!)
    this.backdropEl.querySelector("#dirChKeyAllBtn").addEventListener("click", () => {
      this._toggleGroupKfAtPlayhead(["position", "scale", "rotate", "opacity"]);
    });

    // Loop mode & Timeline zoom
    const applyLoop = () => {
      const mode = this.loopModeSelect.value || "none";
      if (mode === "infinite") {
        this.draftMotion.repeat = true;
        this.draftMotion.repeatCount = 0;
        this.repeatCountInput.classList.add("hidden");
      } else if (mode === "count") {
        this.draftMotion.repeat = false;
        this.draftMotion.repeatCount = Math.max(1, Math.round(Number(this.repeatCountInput.value) || 2));
        this.repeatCountInput.classList.remove("hidden");
      } else {
        this.draftMotion.repeat = false;
        this.draftMotion.repeatCount = 0;
        this.repeatCountInput.classList.add("hidden");
      }
      this._markActiveActorDirty();
      this._pushHistory();
      this._syncAtlPreview();
    };
    this.loopModeSelect.addEventListener("change", applyLoop);
    this.repeatCountInput.addEventListener("input", applyLoop);
    this.repeatCountInput.addEventListener("change", applyLoop);

    this.tlZoomSlider.addEventListener("input", () => {
      this.pxPerSec = clamp(Number(this.tlZoomSlider.value) || 150, 60, 280);
      this._renderUnifiedTimeline();
    });

    // Reusable Transform Popover
    const trMenuBtn = this.backdropEl.querySelector("#dirTransformMenuBtn");
    const trPop = this.backdropEl.querySelector("#dirTransformPopover");
    trMenuBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      trPop.classList.toggle("hidden");
    });
    this.exportModeSelect.addEventListener("change", () => {
      this.draftMotion.exportMode = this.exportModeSelect.value === "transform" ? "transform" : "inline";
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });
    this.backdropEl.querySelector("#directorSaveTransformBtn").addEventListener("click", () => {
      const rawName = this.saveTransformNameInput.value.trim() || `${this.activeTargetKey || "stage"}_motion`;
      const safeName = sanitizeTransformName(rawName);
      this.saveTransformNameInput.value = safeName;
      this.studio.upsertTransform({
        name: safeName,
        scope: this.isCamera ? "camera" : "sprite",
        stageTransform: structuredClone(this.draftTransform),
        stageMotion: structuredClone(this.draftMotion),
      }, `Saved reusable transform "${safeName}".`);
      this.draftMotion.exportMode = "transform";
      this.draftMotion.transformRef = safeName;
      this.exportModeSelect.value = "transform";
      trPop.classList.add("hidden");
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });

    // Coord mode switch (0-1 vs px)
    this.backdropEl.querySelector("#directorCoordRelBtn").addEventListener("click", () => {
      this._convertActorCoordMode("relative");
    });
    this.backdropEl.querySelector("#directorCoordPxBtn").addEventListener("click", () => {
      this._convertActorCoordMode("pixel");
    });

    // Position presets & 6-Way Align & Flip
    this.backdropEl.querySelectorAll("[data-pos-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = BUILTIN_POSITIONS[btn.dataset.posPreset];
        if (!preset) return;
        this._patchActivePose({
          enabled: true,
          coordMode: "relative",
          xpos: preset.xpos,
          ypos: preset.ypos,
          xanchor: preset.xanchor,
          yanchor: preset.yanchor,
          xoffset: 0,
          yoffset: 0,
        }, { commit: true });
      });
    });

    this.backdropEl.querySelectorAll("[data-align]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const a = btn.dataset.align;
        const cur = this._getActiveEditablePose();
        const isPx = cur.coordMode === "pixel";
        const W = this.viewport.stageW;
        const H = this.viewport.stageH;
        const patch = { enabled: true };
        if (a === "left") { patch.xpos = 0; patch.xanchor = 0; patch.xoffset = 0; }
        else if (a === "center-h") { patch.xpos = isPx ? Math.round(W * 0.5) : 0.5; patch.xanchor = 0.5; patch.xoffset = 0; }
        else if (a === "right") { patch.xpos = isPx ? W : 1.0; patch.xanchor = 1.0; patch.xoffset = 0; }
        else if (a === "top") { patch.ypos = 0; patch.yanchor = 0; patch.yoffset = 0; }
        else if (a === "center-v") { patch.ypos = isPx ? Math.round(H * 0.5) : 0.5; patch.yanchor = 0.5; patch.yoffset = 0; }
        else if (a === "bottom") { patch.ypos = isPx ? H : 1.0; patch.yanchor = 1.0; patch.yoffset = 0; }
        this._patchActivePose(patch, { commit: true });
      });
    });

    this.backdropEl.querySelector("#dirFlipHBtn").addEventListener("click", () => {
      const cur = this._getActiveEditablePose();
      this._patchActivePose({ enabled: true, xzoom: roundFloat(-cur.xzoom, 3) }, { commit: true });
    });
    this.backdropEl.querySelector("#dirFlipVBtn").addEventListener("click", () => {
      const cur = this._getActiveEditablePose();
      this._patchActivePose({ enabled: true, yzoom: roundFloat(-cur.yzoom, 3) }, { commit: true });
    });

    // Group Reset (`↺`)
    this.backdropEl.querySelectorAll("[data-reset-group]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const g = btn.dataset.resetGroup;
        if (g === "transform") {
          const def = BUILTIN_POSITIONS[this._getDefaultPresetName()] || BUILTIN_POSITIONS.center;
          this.uniformScale = true;
          this._patchActivePose({
            enabled: true,
            coordMode: "relative",
            xpos: def.xpos,
            ypos: def.ypos,
            xanchor: def.xanchor,
            yanchor: def.yanchor,
            xoffset: 0,
            yoffset: 0,
            zoom: 1.0,
            xzoom: 1.0,
            yzoom: 1.0,
            rotate: 0,
          }, { commit: true });
        } else if (g === "blend") {
          this.blendSectionEnabled = true;
          this._patchActivePose({ enabled: true, blend: "normal", alpha: 1.0 }, { commit: true });
        } else if (g === "blur") {
          this._patchActivePose({ enabled: true, blur: 0 }, { commit: true });
        } else if (g === "crop") {
          this._patchActivePose({ enabled: true, crop: null }, { commit: true });
        } else if (g === "color") {
          this._patchActivePose({ enabled: true, matrixcolor: { ...DEFAULT_MATRIX_COLOR } }, { commit: true });
        }
      });
    });

    // CapCut `< ◇ >` Keyframe Controls
    this.backdropEl.querySelectorAll("[data-kf-channel]").forEach((wrap) => {
      const chId = wrap.dataset.kfChannel;
      wrap.querySelector("[data-kf-nav='prev']")?.addEventListener("click", () => this._jumpChannelKf(chId, "prev"));
      wrap.querySelector("[data-kf-nav='toggle']")?.addEventListener("click", () => this._toggleChannelKfAtPlayhead(chId));
      wrap.querySelector("[data-kf-nav='next']")?.addEventListener("click", () => this._jumpChannelKf(chId, "next"));
    });
    this.backdropEl.querySelectorAll("[data-kf-group]").forEach((wrap) => {
      const grp = wrap.dataset.kfGroup;
      const chList = grp === "transform" ? ["position", "scale", "rotate"] : ["opacity"];
      wrap.querySelector("[data-kf-nav='prev']")?.addEventListener("click", () => this._jumpGroupKf(chList, "prev"));
      wrap.querySelector("[data-kf-nav='toggle']")?.addEventListener("click", () => this._toggleGroupKfAtPlayhead(chList));
      wrap.querySelector("[data-kf-nav='next']")?.addEventListener("click", () => this._jumpGroupKf(chList, "next"));
    });

    // Scale controls (Zero-flicker live input + Undo on change!)
    this.uniformScaleToggle.addEventListener("change", () => {
      this.uniformScale = this.uniformScaleToggle.checked;
      this.nonUniformScaleWrap.classList.toggle("hidden", this.uniformScale);
      if (this.uniformScale) {
        const cur = this._getActiveEditablePose();
        this._patchActivePose({ enabled: true, xzoom: cur.xzoom < 0 ? -1 : 1, yzoom: cur.yzoom < 0 ? -1 : 1 }, { commit: true });
      }
    });

    const applyZoomPct = (pct, commit = false) => {
      const z = roundFloat(clamp((Number(pct) || 100) / 100, 0.05, 8), 3);
      this._patchActivePose({ enabled: true, zoom: z }, { commit });
    };
    this.inputs.zoomSlider.addEventListener("input", () => applyZoomPct(this.inputs.zoomSlider.value, false));
    this.inputs.zoomSlider.addEventListener("change", () => applyZoomPct(this.inputs.zoomSlider.value, true));
    this.inputs.zoomPct.addEventListener("input", () => applyZoomPct(this.inputs.zoomPct.value, false));
    this.inputs.zoomPct.addEventListener("change", () => applyZoomPct(this.inputs.zoomPct.value, true));
    this.inputs.zoom.addEventListener("input", () => {
      const v = Number(this.inputs.zoom.value);
      if (Number.isFinite(v)) this._patchActivePose({ enabled: true, zoom: clamp(v, 0.05, 8) }, { commit: true });
    });

    const applyAxisZoomPct = (axis, pct, commit = false) => {
      const cur = this._getActiveEditablePose();
      const sign = cur[axis] < 0 ? -1 : 1;
      const raw = Number(pct);
      if (!Number.isFinite(raw)) return;
      const factor = raw < 0 ? roundFloat(clamp(raw / 100, -8, -0.05), 3) : roundFloat(sign * clamp(Math.abs(raw) / 100, 0.05, 8), 3);
      this._patchActivePose({ enabled: true, [axis]: factor }, { commit });
    };
    this.inputs.xzoomSlider.addEventListener("input", () => applyAxisZoomPct("xzoom", this.inputs.xzoomSlider.value, false));
    this.inputs.xzoomSlider.addEventListener("change", () => applyAxisZoomPct("xzoom", this.inputs.xzoomSlider.value, true));
    this.inputs.xzoomPct.addEventListener("input", () => applyAxisZoomPct("xzoom", this.inputs.xzoomPct.value, false));
    this.inputs.xzoomPct.addEventListener("change", () => applyAxisZoomPct("xzoom", this.inputs.xzoomPct.value, true));
    this.inputs.yzoomSlider.addEventListener("input", () => applyAxisZoomPct("yzoom", this.inputs.yzoomSlider.value, false));
    this.inputs.yzoomSlider.addEventListener("change", () => applyAxisZoomPct("yzoom", this.inputs.yzoomSlider.value, true));
    this.inputs.yzoomPct.addEventListener("input", () => applyAxisZoomPct("yzoom", this.inputs.yzoomPct.value, false));
    this.inputs.yzoomPct.addEventListener("change", () => applyAxisZoomPct("yzoom", this.inputs.yzoomPct.value, true));

    // Blend & Opacity %
    this.blendEnableToggle.addEventListener("change", () => {
      this.blendSectionEnabled = this.blendEnableToggle.checked;
      if (!this.blendSectionEnabled) {
        this._patchActivePose({ enabled: true, blend: "normal", alpha: 1.0 }, { commit: true });
      }
    });
    this.inputs.blend.addEventListener("change", () => {
      this.blendSectionEnabled = true;
      this.blendEnableToggle.checked = true;
      this._patchActivePose({ enabled: true, blend: normalizeBlendMode(this.inputs.blend.value) }, { commit: true });
    });
    const applyAlphaPct = (pct, commit = false) => {
      const a = roundFloat(clamp((Number(pct) || 0) / 100, 0, 1), 3);
      this.blendSectionEnabled = true;
      this.blendEnableToggle.checked = true;
      this._patchActivePose({ enabled: true, alpha: a }, { commit });
    };
    this.inputs.alphaSlider.addEventListener("input", () => applyAlphaPct(this.inputs.alphaSlider.value, false));
    this.inputs.alphaSlider.addEventListener("change", () => applyAlphaPct(this.inputs.alphaSlider.value, true));
    this.inputs.alphaPct.addEventListener("input", () => applyAlphaPct(this.inputs.alphaPct.value, false));
    this.inputs.alphaPct.addEventListener("change", () => applyAlphaPct(this.inputs.alphaPct.value, true));

    // Rotation dial + Scrubbable labels
    this._bindRotationDial();
    this._bindScrubHandles();

    // Anchor 9-grid
    const anchorGridEl = this.backdropEl.querySelector("#directorAnchorGrid");
    anchorGridEl.innerHTML = ANCHOR_GRID.map((pt) => (
      `<button type="button" class="ve-dir-anchor-cell" data-ax="${pt.x}" data-ay="${pt.y}" title="${pt.label} (${pt.x}, ${pt.y})"></button>`
    )).join("");
    anchorGridEl.querySelectorAll(".ve-dir-anchor-cell").forEach((btn) => {
      btn.addEventListener("click", () => {
        const ax = Number(btn.dataset.ax);
        const ay = Number(btn.dataset.ay);
        const nat = this._getActiveNaturalSize();
        const cur = this._getActiveEditablePose();
        const reanchored = reanchorWithoutJump(cur, ax, ay, nat.w, nat.h, this.viewport.stageW, this.viewport.stageH);
        this._patchActivePose({
          enabled: true,
          xpos: reanchored.xpos,
          ypos: reanchored.ypos,
          xanchor: ax,
          yanchor: ay,
        }, { commit: true });
      });
    });

    // Numeric inputs
    const numericKeys = ["xpos", "ypos", "xoffset", "yoffset", "xzoom", "yzoom", "rotate", "zpos", "xanchor", "yanchor"];
    numericKeys.forEach((key) => {
      this.inputs[key].addEventListener("input", () => {
        const val = Number(this.inputs[key].value);
        if (!Number.isFinite(val)) return;
        this._patchActivePose({ enabled: true, [key]: val }, { commit: false });
      });
      this.inputs[key].addEventListener("change", () => {
        const val = Number(this.inputs[key].value);
        if (!Number.isFinite(val)) return;
        this._patchActivePose({ enabled: true, [key]: val }, { commit: true });
      });
    });

    // Blur & Crop
    this.inputs.blur.addEventListener("input", () => {
      const val = roundFloat(clamp(Number(this.inputs.blur.value) || 0, 0, 100), 1);
      this.inputs.blurVal.textContent = `${val}`;
      this._patchActivePose({ enabled: true, blur: val }, { commit: false });
    });
    this.inputs.blur.addEventListener("change", () => {
      const val = roundFloat(clamp(Number(this.inputs.blur.value) || 0, 0, 100), 1);
      this._patchActivePose({ enabled: true, blur: val }, { commit: true });
    });

    const applyCropInputs = (commit = false) => {
      const nextCrop = normalizeStageCrop({
        x: Number(this.inputs.cropX.value) || 0,
        y: Number(this.inputs.cropY.value) || 0,
        w: Number(this.inputs.cropW.value) || 1,
        h: Number(this.inputs.cropH.value) || 1,
      });
      this._patchActivePose({ enabled: true, crop: nextCrop }, { commit });
    };
    ["cropX", "cropY", "cropW", "cropH"].forEach((k) => {
      this.inputs[k].addEventListener("input", () => applyCropInputs(false));
      this.inputs[k].addEventListener("change", () => applyCropInputs(true));
    });
    this.backdropEl.querySelector("#dirCropFullBtn").addEventListener("click", () => {
      this._patchActivePose({ enabled: true, crop: null }, { commit: true });
    });
    this.backdropEl.querySelector("#dirCropCutinBtn").addEventListener("click", () => {
      this._patchActivePose({ enabled: true, crop: { x: 0, y: 0.14, w: 1, h: 0.42 } }, { commit: true });
    });
    this.backdropEl.querySelector("#dirCropPortraitBtn").addEventListener("click", () => {
      this._patchActivePose({ enabled: true, crop: { x: 0, y: 0, w: 1, h: 0.55 } }, { commit: true });
    });

    // Color moods & sliders
    const colorPresetsEl = this.backdropEl.querySelector("#directorColorPresets");
    colorPresetsEl.innerHTML = COLOR_MOOD_PRESETS.map((c) => (
      `<button type="button" data-color-preset="${c.id}">${esc(this._pickLabel(c))}</button>`
    )).join("");
    colorPresetsEl.querySelectorAll("[data-color-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = COLOR_MOOD_PRESETS.find((c) => c.id === btn.dataset.colorPreset);
        if (!preset) return;
        this._patchActivePose({ enabled: true, matrixcolor: { ...preset.mc } }, { commit: true });
      });
    });

    const syncMcFromSliders = (commit = false) => {
      const mc = normalizeMatrixColor({
        brightness: Number(this.inputs.mcBright.value),
        saturation: Number(this.inputs.mcSat.value),
        contrast: Number(this.inputs.mcContrast.value),
        sepia: Number(this.inputs.mcSepia.value),
        tint: this.inputs.mcTint.value,
      });
      this._patchActivePose({ enabled: true, matrixcolor: mc }, { commit });
    };
    ["mcBright", "mcSat", "mcContrast", "mcSepia", "mcTint"].forEach((key) => {
      this.inputs[key].addEventListener("input", () => syncMcFromSliders(false));
      this.inputs[key].addEventListener("change", () => syncMcFromSliders(true));
    });

    // Animation Preset Parameter Sliders (live-rebuilds active preset onto the SAME unified timeline!)
    this.inputs.presetDur.addEventListener("input", () => {
      this.presetDuration = Number(this.inputs.presetDur.value) || 0.45;
      this.inputs.presetDurVal.textContent = `${this.presetDuration.toFixed(2)}`;
      if (this.activePresetId) this._applyPresetById(this.activePresetId, { play: false, pushUndo: false });
    });
    this.inputs.presetDur.addEventListener("change", () => {
      if (this.activePresetId) this._pushHistory();
    });
    this.inputs.presetInt.addEventListener("input", () => {
      this.presetIntensity = Number(this.inputs.presetInt.value) || 1.0;
      this.inputs.presetIntVal.textContent = `${this.presetIntensity.toFixed(2)}`;
      if (this.activePresetId) this._applyPresetById(this.activePresetId, { play: false, pushUndo: false });
    });
    this.inputs.presetInt.addEventListener("change", () => {
      if (this.activePresetId) this._pushHistory();
    });
    this.inputs.presetWarper.addEventListener("change", () => {
      this.presetWarper = this.inputs.presetWarper.value;
      if (this.activePresetId) this._applyPresetById(this.activePresetId, { play: true, pushUndo: true });
    });
  }

  _bindScrubHandles() {
    this.backdropEl.querySelectorAll("[data-scrub]").forEach((el) => {
      const target = el.dataset.scrub;
      el.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.preventDefault();
        const startX = e.clientX;
        const pose = this._getActiveEditablePose();
        const isPx = pose.coordMode === "pixel";
        let startVal = 0;
        let scale = 1;
        if (target === "zoomPct") { startVal = pose.zoom * 100; scale = 0.6; }
        else if (target === "xzoomPct") { startVal = Math.abs(pose.xzoom) * 100; scale = 0.6; }
        else if (target === "yzoomPct") { startVal = Math.abs(pose.yzoom) * 100; scale = 0.6; }
        else if (target === "alphaPct") { startVal = pose.alpha * 100; scale = 0.5; }
        else if (target === "rotate") { startVal = pose.rotate; scale = 0.5; }
        else if (target === "xpos") { startVal = pose.xpos; scale = isPx ? 2 : 0.002; }
        else if (target === "ypos") { startVal = pose.ypos; scale = isPx ? 2 : 0.002; }
        else if (target === "xoffset") { startVal = pose.xoffset; scale = 1; }
        else if (target === "yoffset") { startVal = pose.yoffset; scale = 1; }

        let moved = false;
        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          if (!moved && Math.abs(dx) < 2) return;
          moved = true;
          const mult = ev.shiftKey ? 4 : (ev.altKey ? 0.25 : 1);
          const v = startVal + dx * scale * mult;
          if (target === "zoomPct") this._patchActivePose({ enabled: true, zoom: roundFloat(clamp(v / 100, 0.05, 8), 3) }, { commit: false });
          else if (target === "xzoomPct") this._patchActivePose({ enabled: true, xzoom: roundFloat((pose.xzoom < 0 ? -1 : 1) * clamp(v / 100, 0.05, 8), 3) }, { commit: false });
          else if (target === "yzoomPct") this._patchActivePose({ enabled: true, yzoom: roundFloat((pose.yzoom < 0 ? -1 : 1) * clamp(v / 100, 0.05, 8), 3) }, { commit: false });
          else if (target === "alphaPct") this._patchActivePose({ enabled: true, alpha: roundFloat(clamp(v / 100, 0, 1), 3) }, { commit: false });
          else if (target === "rotate") this._patchActivePose({ enabled: true, rotate: roundFloat(v, 1) }, { commit: false });
          else if (target === "xpos") this._patchActivePose({ enabled: true, xpos: isPx ? Math.round(v) : roundFloat(v, 3) }, { commit: false });
          else if (target === "ypos") this._patchActivePose({ enabled: true, ypos: isPx ? Math.round(v) : roundFloat(v, 3) }, { commit: false });
          else if (target === "xoffset") this._patchActivePose({ enabled: true, xoffset: Math.round(v) }, { commit: false });
          else if (target === "yoffset") this._patchActivePose({ enabled: true, yoffset: Math.round(v) }, { commit: false });
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (moved) {
            this._pushHistory();
            this._renderUnifiedTimeline();
          }
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
      el.addEventListener("dblclick", () => {
        if (target === "zoomPct") this._patchActivePose({ enabled: true, zoom: 1.0 }, { commit: true });
        else if (target === "alphaPct") this._patchActivePose({ enabled: true, alpha: 1.0 }, { commit: true });
        else if (target === "rotate") this._patchActivePose({ enabled: true, rotate: 0 }, { commit: true });
        else if (target === "xoffset") this._patchActivePose({ enabled: true, xoffset: 0 }, { commit: true });
        else if (target === "yoffset") this._patchActivePose({ enabled: true, yoffset: 0 }, { commit: true });
      });
    });
  }

  _bindRotationDial() {
    if (!this.rotateDialEl) return;
    const updateFromPointer = (ev, commit = false) => {
      const rect = this.rotateDialEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let deg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
      if (ev.shiftKey) deg = Math.round(deg / 15) * 15;
      this._patchActivePose({ enabled: true, rotate: roundFloat(deg, 1) }, { commit });
    };
    this.rotateDialEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      updateFromPointer(e, false);
      const onMove = (ev) => updateFromPointer(ev, false);
      const onUp = (ev) => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        updateFromPointer(ev, true);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    this.rotateDialEl.addEventListener("dblclick", () => {
      this._patchActivePose({ enabled: true, rotate: 0 }, { commit: true });
    });
  }

  _bindGlobalKeys() {
    window.addEventListener("keydown", (event) => {
      if (!this.isOpen) return;
      const tag = document.activeElement?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      const mod = event.ctrlKey || event.metaKey;

      if (event.key === "Escape") {
        event.preventDefault();
        this.close(false);
        return;
      }
      if (mod && event.key.toLowerCase() === "z" && !event.shiftKey) {
        event.preventDefault();
        this.undo();
        return;
      }
      if (mod && (event.key.toLowerCase() === "y" || (event.key.toLowerCase() === "z" && event.shiftKey))) {
        event.preventDefault();
        this.redo();
        return;
      }
      if (isTyping) return;

      if (event.key === " ") {
        if (this.editorMode !== "animate") return;
        event.preventDefault();
        this.togglePlayback();
        return;
      }
      if ((event.key === "Delete" || event.key === "Backspace") && this.editorMode === "animate" && this.selectedChannelId && this.selectedChannelKfId) {
        event.preventDefault();
        removeChannelKeyframe(this.draftMotion, this.selectedChannelId, this.selectedChannelKfId);
        this.selectedChannelKfId = null;
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncAllUi();
        return;
      }
      if (mod && event.key.toLowerCase() === "c" && this.editorMode === "animate" && this.selectedChannelId && this.selectedChannelKfId) {
        const kf = (this.draftMotion.channels?.[this.selectedChannelId] || []).find((k) => k.id === this.selectedChannelKfId);
        if (kf) {
          this.copiedKeyframe = {
            channelId: this.selectedChannelId,
            props: structuredClone(kf.props),
            warper: kf.warper,
            knot: kf.knot ? { ...kf.knot } : null,
          };
          this.studio.setStatus?.(st("stage.nle.copied_kf"));
        }
        return;
      }
      if (mod && event.key.toLowerCase() === "v" && this.editorMode === "animate" && this.copiedKeyframe) {
        event.preventDefault();
        const created = upsertChannelKeyframe(
          this.draftMotion,
          this.copiedKeyframe.channelId,
          this.playheadTime,
          structuredClone(this.copiedKeyframe.props),
          { warper: this.copiedKeyframe.warper, knot: this.copiedKeyframe.knot },
        );
        this.draftTransform.enabled = true;
        this.selectedChannelId = this.copiedKeyframe.channelId;
        this.selectedChannelKfId = created?.id || null;
        this._ensureActiveActorExpanded();
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncAllUi();
        return;
      }
      if ((event.key === "," || event.key === ".") && this.editorMode === "animate") {
        event.preventDefault();
        const delta = event.key === "." ? 0.05 : -0.05;
        this._scrubToTime(Math.max(0, roundFloat(this.playheadTime + delta, 2)));
        this._syncInspectorFields();
        return;
      }
      if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
        const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
        const cur = this._getActiveEditablePose();
        this._patchActivePose({ enabled: true, xoffset: cur.xoffset + dx, yoffset: cur.yoffset + dy }, { commit: true });
      }
    });

    window.addEventListener("click", (e) => {
      if (!this.isOpen) return;
      if (!e.target.closest(".ve-dir-pop-anchor")) {
        this.backdropEl.querySelectorAll(".ve-dir-popover").forEach((el) => el.classList.add("hidden"));
      }
    });
  }

  _convertActorCoordMode(nextCoordMode) {
    const prevMode = this.draftTransform.coordMode;
    if (prevMode === nextCoordMode) return;
    const W = this.viewport.stageW;
    const H = this.viewport.stageH;
    this.draftTransform = { ...convertTransformCoordMode(this.draftTransform, nextCoordMode, W, H), enabled: true };
    // Also convert all position channel keyframes & knots so there is zero jump!
    (this.draftMotion.channels?.position || []).forEach((kf) => {
      if (kf.props.xpos !== undefined) {
        kf.props.xpos = nextCoordMode === "pixel" ? Math.round(kf.props.xpos * W) : roundFloat(kf.props.xpos / W, 4);
      }
      if (kf.props.ypos !== undefined) {
        kf.props.ypos = nextCoordMode === "pixel" ? Math.round(kf.props.ypos * H) : roundFloat(kf.props.ypos / H, 4);
      }
      if (kf.knot) {
        kf.knot = {
          x: nextCoordMode === "pixel" ? Math.round(kf.knot.x * W) : roundFloat(kf.knot.x / W, 4),
          y: nextCoordMode === "pixel" ? Math.round(kf.knot.y * H) : roundFloat(kf.knot.y / H, 4),
        };
      }
    });
    this._markActiveActorDirty();
    this._pushHistory();
    this._syncAllUi();
  }

  _upgradeLegacyMotionToUnified(rawMotion, baseTransform) {
    const m = normalizeStageMotion(rawMotion);
    if (m.mode === "preset" && m.presetId) {
      const compiled = compileStageMotion(m, baseTransform);
      m.channels = convertKeyframesToChannels(compiled.keyframes, baseTransform);
      m.mode = "channels";
      m.keyframes = [];
    } else if (m.mode === "keyframes" && m.keyframes.length && !hasAnyChannelKeyframes(m)) {
      m.channels = convertKeyframesToChannels(m.keyframes, baseTransform);
      m.mode = "channels";
      m.keyframes = [];
    } else if (m.mode === "none") {
      m.mode = "channels";
    }
    return m;
  }

  _seedActorDrafts(state, graph, snap) {
    this.actorDrafts.clear();
    this.clipDurationByActor.clear();
    this.expandedActors.clear();

    const registerActor = (nodeId, targetKey, label, isCamera, defaultPreset, fallbackBase) => {
      if (!nodeId || `${nodeId}`.startsWith("__")) return;
      const node = graph.nodes.find((n) => n.id === nodeId);
      if (!node || (node.type !== "image" && node.type !== "camera") || node.imageMode === "hide") return;
      const base = node.stageTransform?.enabled
        ? normalizeStageTransform(node.stageTransform, defaultPreset)
        : normalizeStageTransform(fallbackBase || node.stageTransform, defaultPreset);
      if (!node.stageTransform?.enabled) base.enabled = false;
      const unifiedMotion = this._upgradeLegacyMotionToUnified(node.stageMotion, base);
      const comp = compileStageMotion(unifiedMotion, base);
      this.actorDrafts.set(nodeId, {
        nodeId,
        targetKey,
        label,
        isCamera,
        defaultPreset,
        stageTransform: base,
        stageMotion: unifiedMotion,
        dirty: false,
      });
      this.clipDurationByActor.set(nodeId, Math.max(2.0, roundFloat(Math.max(comp.totalDuration || 0, 2.0), 1)));
      if (hasAnyChannelKeyframes(unifiedMotion) || (unifiedMotion.parallelTracks?.length || 0) > 0) {
        this.expandedActors.add(nodeId);
      }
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

  _ensureActiveActorExpanded() {
    if (this.mode === "node" && this.targetNodeId) {
      this.expandedActors.add(this.targetNodeId);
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
    // Expand clip bar gracefully if keyframes go past current clip duration
    const comp = compileStageMotion(this.draftMotion, this.draftTransform);
    const curClip = this.clipDurationByActor.get(this.targetNodeId) || 2.0;
    if (comp.totalDuration > curClip) {
      this.clipDurationByActor.set(this.targetNodeId, roundFloat(Math.ceil(comp.totalDuration * 2) / 2, 1));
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
      if (fallbackId) target = graph.nodes.find((n) => n.id === fallbackId);
    }
    if (!target || (target.type !== "image" && target.type !== "camera") || target.imageMode === "hide") {
      this.studio.setStatus?.("Select a Show Image, Scene, or Camera block first to edit on the 16:9 Stage.");
      return;
    }

    this.mode = "node";
    this.targetNodeId = target.id;
    this.targetTransformId = null;
    this.isCamera = target.type === "camera";
    this.selectedChannelId = null;
    this.selectedChannelKfId = null;
    this.playheadTime = 0;
    this.activeMainTab = "visual";
    this.activeVisualSubTab = "basic";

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
      this.draftMotion = this._upgradeLegacyMotionToUnified(target.stageMotion, this.draftTransform);
    }

    this.activePresetId = this.draftMotion.presetId || "";
    this.presetDuration = this.draftMotion.presetDuration || 0.45;
    this.presetIntensity = this.draftMotion.presetIntensity || 1.0;
    this.presetWarper = this.draftMotion.presetWarper || "easeout_quad";
    this.uniformScale = Math.abs(Math.abs(this.draftTransform.xzoom) - Math.abs(this.draftTransform.yzoom)) < 0.005;
    this.expandedActors.add(target.id);
    this.stashedMotionByActor.clear();
    this.editorMode = this._actorHasMotion(this.draftMotion) ? "animate" : "static";
    this._syncEditorModeUi();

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
    this.selectedChannelId = null;
    this.selectedChannelKfId = null;
    this.playheadTime = 0;
    this.activeMainTab = "visual";
    this.activeVisualSubTab = "basic";
    this.actorDrafts.clear();
    this.clipDurationByActor.clear();
    this.expandedActors.clear();

    this.draftTransform = normalizeStageTransform(def.stageTransform || { enabled: true }, this.isCamera ? "truecenter" : "center");
    this.draftTransform.enabled = true;
    this.draftMotion = this._upgradeLegacyMotionToUnified(def.stageMotion, this.draftTransform);
    this.activePresetId = this.draftMotion.presetId || "";
    this.uniformScale = Math.abs(Math.abs(this.draftTransform.xzoom) - Math.abs(this.draftTransform.yzoom)) < 0.005;
    this.clipDurationByActor.set("__transform__", 2.0);
    this.expandedActors.add("__transform__");
    this.stashedMotionByActor.clear();
    this.editorMode = this._actorHasMotion(this.draftMotion) ? "animate" : "static";
    this._syncEditorModeUi();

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
      if (key) el.textContent = st(key);
    });
    this.backdropEl.querySelectorAll("[data-color-preset]").forEach((btn) => {
      const item = COLOR_MOOD_PRESETS.find((c) => c.id === btn.dataset.colorPreset);
      if (item) btn.textContent = this._pickLabel(item);
    });
    this.backdropEl.querySelectorAll("[data-blend-opt]").forEach((opt) => {
      const item = BLEND_MODE_META.find((b) => b.id === opt.dataset.blendOpt);
      if (item) opt.textContent = this._pickLabel(item);
    });
  }

  _openModal() {
    this._refreshLocaleLabels();
    this.isOpen = true;
    this.backdropEl.classList.remove("hidden");
    this._resetHistory();
    requestAnimationFrame(() => {
      this.backdropEl.classList.add("is-open");
      this.viewport.resetViewportView();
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
    const cleanMotionForSave = (m) => {
      const cloned = structuredClone(m);
      if (cloned.mode === "channels" && !hasAnyChannelKeyframes(cloned) && !(cloned.parallelTracks || []).length) {
        cloned.mode = "none";
      }
      return cloned;
    };

    if (this.mode === "transform" && this.targetTransformId) {
      const safeName = sanitizeTransformName(this.draftTransformName || "custom_transform");
      this.studio.upsertTransform({
        id: this.targetTransformId,
        name: safeName,
        scope: this.isCamera ? "camera" : "sprite",
        stageTransform: structuredClone(this.draftTransform),
        stageMotion: cleanMotionForSave(this.draftMotion),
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
            stageMotion: cleanMotionForSave(entry.stageMotion),
          },
          isLast ? "Updated 16:9 Stage position and motion." : "",
        );
      });
      this.onApplied?.();
    }
  }

  _actorHasMotion(m) {
    if (!m) return false;
    return hasAnyChannelKeyframes(m) || (m.parallelTracks?.length || 0) > 0 || (m.mode === "preset" && Boolean(m.presetId));
  }

  _getCurrentStashKey() {
    return this.mode === "transform" ? "__transform__" : (this.targetNodeId || "__active__");
  }

  _syncEditorModeUi() {
    const isStatic = this.editorMode !== "animate";
    this.shellEl?.classList.toggle("is-static-mode", isStatic);
    this.modeStaticBtn?.classList.toggle("is-active", isStatic);
    this.modeAnimBtn?.classList.toggle("is-active", !isStatic);
    const hasStashed = this.stashedMotionByActor.has(this._getCurrentStashKey());
    this.modeAnimBtn?.classList.toggle("has-stashed-anim", isStatic && hasStashed);
  }

  _setEditorMode(nextMode, { pushUndo = true, keepMainTab = false } = {}) {
    const normalized = nextMode === "animate" ? "animate" : "static";
    if (this.editorMode === normalized) {
      this._syncEditorModeUi();
      return;
    }
    this.viewport.stopPlayback();
    this.isPlaying = false;
    this._syncPlayButton();

    const stashKey = this._getCurrentStashKey();
    if (normalized === "static") {
      if (this._actorHasMotion(this.draftMotion)) {
        this.stashedMotionByActor.set(stashKey, structuredClone(this.draftMotion));
      }
      this.draftMotion = normalizeStageMotion({
        mode: "none",
        exportMode: this.draftMotion.exportMode,
        transformRef: this.draftMotion.transformRef,
      });
      this.activePresetId = "";
      this.selectedChannelId = null;
      this.selectedChannelKfId = null;
      this.playheadTime = 0;
      if (!keepMainTab) this.activeMainTab = "visual";
      this.editorMode = "static";
      this._markActiveActorDirty();
    } else {
      this.editorMode = "animate";
      const stashed = this.stashedMotionByActor.get(stashKey);
      if (stashed && !this._actorHasMotion(this.draftMotion)) {
        this.draftMotion = structuredClone(stashed);
        this.stashedMotionByActor.delete(stashKey);
        this.activePresetId = this.draftMotion.presetId || "";
        this._markActiveActorDirty();
      } else {
        this.draftMotion.mode = "channels";
      }
      this._ensureActiveActorExpanded();
    }

    this._syncEditorModeUi();
    if (pushUndo) this._pushHistory();
    this._syncAllUi();
    requestAnimationFrame(() => {
      this.viewport.updateScale();
    });
  }

  _getDefaultPresetName() {
    if (this.isCamera) return "truecenter";
    if (this.activeTargetKey === "__background__") return "topleft";
    return "center";
  }

  _updateCanvasZoomReadout(z) {
    if (!this.canvasZoomResetBtn) return;
    this.canvasZoomResetBtn.textContent = Math.abs(z - 1) < 0.02 ? "Fit" : `${Math.round(z * 100)}%`;
  }

  _handleSwitchToLayerNode(nodeId) {
    if (this.mode !== "node" || !nodeId || nodeId === this.targetNodeId) return;
    if (`${nodeId}`.startsWith("__")) return;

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
      this.activePresetId = this.draftMotion.presetId || "";
      this.selectedChannelId = null;
      this.selectedChannelKfId = null;
      this.uniformScale = Math.abs(Math.abs(this.draftTransform.xzoom) - Math.abs(this.draftTransform.yzoom)) < 0.005;
      this.expandedActors.add(actor.nodeId);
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
      let modeChanged = false;
      if (this.editorMode !== "animate" && this._actorHasMotion(this.draftMotion)) {
        this.editorMode = "animate";
        modeChanged = true;
      }
      this._syncEditorModeUi();
      this.viewport.render();
      this._syncAllUi();
      if (modeChanged) {
        requestAnimationFrame(() => this.viewport.updateScale());
      }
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
    return { w: Math.max(1, rawW * sx), h: Math.max(1, rawH * sy) };
  }

  _getActiveEditablePose() {
    if (this.editorMode === "animate" && (hasAnyChannelKeyframes(this.draftMotion) || (this.draftMotion.parallelTracks?.length || 0) > 0)) {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      return normalizeStageTransform(
        evaluateMotionAtTime(compiled, this.draftTransform, this.playheadTime),
        this._getDefaultPresetName(),
      );
    }
    return this.draftTransform;
  }

  // ==================== CAPCUT INTUITIVE KEYFRAMING (AUTO-0s ANCHOR!) ====================
  _toggleChannelKfAtPlayhead(channelId) {
    this.viewport.stopPlayback();
    this.isPlaying = false;
    this.draftMotion.mode = "channels";
    const existing = findChannelKeyframeAtTime(this.draftMotion, channelId, this.playheadTime, 0.03);
    if (existing) {
      removeChannelKeyframe(this.draftMotion, channelId, existing.kf.id);
      if (this.selectedChannelKfId === existing.kf.id) {
        this.selectedChannelKfId = null;
      }
    } else {
      const list = this.draftMotion.channels?.[channelId] || [];
      const curPose = this._getActiveEditablePose();
      // CapCut intuitive magic: if adding the VERY FIRST keyframe at t > 0, seed 0.00s anchor automatically!
      if (list.length === 0 && this.playheadTime > 0.03) {
        upsertChannelKeyframe(this.draftMotion, channelId, 0, this.draftTransform, { warper: "linear" });
      }
      const created = upsertChannelKeyframe(this.draftMotion, channelId, this.playheadTime, curPose);
      this.draftTransform.enabled = true;
      this.selectedChannelId = channelId;
      this.selectedChannelKfId = created?.id || null;
      this._ensureActiveActorExpanded();
    }
    this._markActiveActorDirty();
    this._pushHistory();
    this._syncAllUi();
  }

  _toggleGroupKfAtPlayhead(channelIds) {
    this.viewport.stopPlayback();
    this.isPlaying = false;
    this.draftMotion.mode = "channels";
    const allHave = channelIds.every((cid) => Boolean(findChannelKeyframeAtTime(this.draftMotion, cid, this.playheadTime, 0.03)));
    const curPose = this._getActiveEditablePose();
    if (allHave) {
      channelIds.forEach((cid) => removeChannelKeyframe(this.draftMotion, cid, this.playheadTime));
    } else {
      channelIds.forEach((cid) => {
        const list = this.draftMotion.channels?.[cid] || [];
        if (list.length === 0 && this.playheadTime > 0.03) {
          upsertChannelKeyframe(this.draftMotion, cid, 0, this.draftTransform, { warper: "linear" });
        }
        const created = upsertChannelKeyframe(this.draftMotion, cid, this.playheadTime, curPose);
        if (created) {
          this.selectedChannelId = cid;
          this.selectedChannelKfId = created.id;
        }
      });
      this.draftTransform.enabled = true;
      this._ensureActiveActorExpanded();
    }
    this._markActiveActorDirty();
    this._pushHistory();
    this._syncAllUi();
  }

  _jumpChannelKf(channelId, dir) {
    const { prevTime, nextTime } = getPrevNextChannelKeyframeTime(this.draftMotion, channelId, this.playheadTime);
    const targetTime = dir === "prev" ? prevTime : nextTime;
    if (targetTime === null) return;
    this.selectedChannelId = channelId;
    const hit = findChannelKeyframeAtTime(this.draftMotion, channelId, targetTime, 0.02);
    this.selectedChannelKfId = hit?.kf?.id || null;
    this._scrubToTime(targetTime);
    this._syncInlineKfBar();
    this._syncInspectorFields();
    this._highlightSelectedDiamondInDom();
  }

  _jumpGroupKf(channelIds, dir) {
    let candidate = null;
    let bestChannel = channelIds[0];
    channelIds.forEach((cid) => {
      const { prevTime, nextTime } = getPrevNextChannelKeyframeTime(this.draftMotion, cid, this.playheadTime);
      const t = dir === "prev" ? prevTime : nextTime;
      if (t === null) return;
      if (candidate === null || (dir === "prev" ? t > candidate : t < candidate)) {
        candidate = t;
        bestChannel = cid;
      }
    });
    if (candidate === null) return;
    this.selectedChannelId = bestChannel;
    const hit = findChannelKeyframeAtTime(this.draftMotion, bestChannel, candidate, 0.02);
    this.selectedChannelKfId = hit?.kf?.id || null;
    this._scrubToTime(candidate);
    this._syncInlineKfBar();
    this._syncInspectorFields();
    this._highlightSelectedDiamondInDom();
  }

  /**
   * ZERO-FLICKER POSE PATCH:
   * - During live slider drag (`commit: false`), updates stage + inspector numbers in-place WITHOUT rebuilding timeline DOM
   *   unless a brand-new channel/diamond was just created!
   * - On release / click (`commit: true`), records Undo snapshot & refreshes timeline cleanly.
   */
  _patchActivePose(patch, { commit = false } = {}) {
    this.viewport.stopPlayback();
    this.isPlaying = false;

    const isAnimMode = this.editorMode === "animate";
    if (!isAnimMode) {
      this.draftTransform = normalizeStageTransform({
        ...this.draftTransform,
        ...patch,
        enabled: true,
        crop: patch.crop !== undefined ? (patch.crop === null ? null : normalizeStageCrop(patch.crop)) : this.draftTransform.crop,
        matrixcolor: patch.matrixcolor ? normalizeMatrixColor(patch.matrixcolor) : this.draftTransform.matrixcolor,
      }, this._getDefaultPresetName());
      this._markActiveActorDirty();
      this._syncStagePreview();
      this._syncInspectorFields();
      this._syncAtlPreview();
      if (commit) this._pushHistory();
      return;
    }

    this.draftMotion.mode = "channels";

    const touchedChannels = new Set();
    Object.keys(patch).forEach((k) => {
      if (PROP_TO_CHANNEL[k]) touchedChannels.add(PROP_TO_CHANNEL[k]);
    });

    const prevPose = this._getActiveEditablePose();
    const nextPose = normalizeStageTransform({
      ...prevPose,
      ...patch,
      crop: patch.crop !== undefined ? (patch.crop === null ? null : normalizeStageCrop(patch.crop)) : prevPose.crop,
      matrixcolor: patch.matrixcolor ? normalizeMatrixColor(patch.matrixcolor) : prevPose.matrixcolor,
    }, this._getDefaultPresetName());

    let structureChanged = false;
    touchedChannels.forEach((cid) => {
      const list = this.draftMotion.channels?.[cid] || [];
      const hadCount = list.length;
      // Silent Auto-Key is always active in Animate mode: moving playhead to t > 0 and editing auto-anchors 0.00s + creates KF at t!
      const shouldAutoKey = list.length > 0 || this.playheadTime > 0.03;
      if (shouldAutoKey) {
        if (list.length === 0 && this.playheadTime > 0.03) {
          upsertChannelKeyframe(this.draftMotion, cid, 0, this.draftTransform, { warper: "linear" });
        }
        const kf = upsertChannelKeyframe(this.draftMotion, cid, this.playheadTime, nextPose);
        this.selectedChannelId = cid;
        if (kf) this.selectedChannelKfId = kf.id;
        this._ensureActiveActorExpanded();
        if (this.draftMotion.channels[cid].length !== hadCount) {
          structureChanged = true;
        }
      }
    });

    // Keep base transform updated for non-keyframed channels & static properties (blend, anchor, coordMode, zpos)
    const basePatch = {};
    Object.entries(patch).forEach(([k, v]) => {
      const cid = PROP_TO_CHANNEL[k];
      if (!cid || !(this.draftMotion.channels?.[cid]?.length > 0) || this.playheadTime <= 0.01) {
        basePatch[k] = v;
      }
    });
    this.draftTransform = normalizeStageTransform({
      ...this.draftTransform,
      ...basePatch,
      enabled: true,
      crop: basePatch.crop !== undefined ? (basePatch.crop === null ? null : normalizeStageCrop(basePatch.crop)) : this.draftTransform.crop,
      matrixcolor: basePatch.matrixcolor ? normalizeMatrixColor(basePatch.matrixcolor) : this.draftTransform.matrixcolor,
    }, this._getDefaultPresetName());

    this._markActiveActorDirty();
    this._syncStagePreview();
    this._syncInspectorFields();
    this._syncMotionPathOverlay();
    this._syncOnionSkin();
    this._syncInlineKfBar();
    this._syncAtlPreview();

    if (structureChanged || commit) {
      this._renderUnifiedTimeline();
    }
    if (commit) {
      this._pushHistory();
    }
  }

  _handleStageDrag(nextTransform, isCommit) {
    const prevPose = this._getActiveEditablePose();
    const patch = { enabled: true };
    if (Math.abs(nextTransform.xpos - prevPose.xpos) > 0.0001 || Math.abs(nextTransform.ypos - prevPose.ypos) > 0.0001) {
      patch.xpos = nextTransform.xpos;
      patch.ypos = nextTransform.ypos;
    }
    if (Math.abs(nextTransform.zoom - prevPose.zoom) > 0.0005) {
      patch.zoom = nextTransform.zoom;
    }
    if (Math.abs(nextTransform.rotate - prevPose.rotate) > 0.02) {
      patch.rotate = nextTransform.rotate;
    }

    if (this.editorMode !== "animate") {
      this.draftTransform = normalizeStageTransform({ ...this.draftTransform, ...patch, enabled: true }, this._getDefaultPresetName());
      this._markActiveActorDirty();
      this._syncInspectorFields();
      if (isCommit) {
        this._syncAtlPreview();
        this._pushHistory();
      }
      return;
    }

    let structureChanged = false;
    Object.keys(patch).forEach((k) => {
      const cid = PROP_TO_CHANNEL[k];
      if (!cid) return;
      const list = this.draftMotion.channels?.[cid] || [];
      const hadCount = list.length;
      if (list.length > 0 || this.playheadTime > 0.03) {
        if (list.length === 0 && this.playheadTime > 0.03) {
          upsertChannelKeyframe(this.draftMotion, cid, 0, this.draftTransform, { warper: "linear" });
        }
        const kf = upsertChannelKeyframe(this.draftMotion, cid, this.playheadTime, nextTransform);
        this.selectedChannelId = cid;
        if (kf) this.selectedChannelKfId = kf.id;
        this._ensureActiveActorExpanded();
        if (this.draftMotion.channels[cid].length !== hadCount) structureChanged = true;
      }
    });

    if (this.playheadTime <= 0.01 || !hasAnyChannelKeyframes(this.draftMotion)) {
      this.draftTransform = normalizeStageTransform({ ...this.draftTransform, ...patch, enabled: true }, this._getDefaultPresetName());
    } else {
      this.draftTransform.enabled = true;
    }

    this._markActiveActorDirty();
    this._syncInspectorFields();
    this._syncMotionPathOverlay();
    if (structureChanged) {
      this._renderUnifiedTimeline();
    }
    if (isCommit) {
      this._syncOnionSkin();
      this._renderUnifiedTimeline();
      this._syncInlineKfBar();
      this._syncAtlPreview();
      this._pushHistory();
    }
  }

  _handleMotionKnotDrag(kfIdx, stagePt, isCommit) {
    const posKfs = this.draftMotion.channels?.position || [];
    const targetKf = posKfs[kfIdx] || null;
    if (!targetKf) return;
    if (!stagePt) {
      targetKf.knot = null;
    } else {
      const isPx = this.draftTransform.coordMode === "pixel";
      targetKf.knot = {
        x: isPx ? Math.round(stagePt.stageX) : roundFloat(stagePt.stageX / this.viewport.stageW, 4),
        y: isPx ? Math.round(stagePt.stageY) : roundFloat(stagePt.stageY / this.viewport.stageH, 4),
      };
    }
    this.draftTransform.enabled = true;
    this._markActiveActorDirty();
    this._syncMotionPathOverlay();
    if (isCommit) {
      this._renderUnifiedTimeline();
      this._syncInlineKfBar();
      this._syncAtlPreview();
      this._pushHistory();
    }
  }

  // ==================== ANIMATION PRESETS TAB (IN / REACT / LOOP) ====================
  _renderAnimPresetGallery() {
    if (!this.animPresetGridEl) return;
    const isLoop = this.activeAnimSubTab === "loop";
    this.animPresetParamsEl.classList.toggle("hidden", isLoop);

    const clearCardHtml = `
      <button type="button" class="ve-nle-preset-card ve-nle-preset-clear ${!this.activePresetId && !hasAnyChannelKeyframes(this.draftMotion) && !(this.draftMotion.parallelTracks?.length) ? "is-active" : ""}" data-clear-anim="1">
        <span class="ve-nle-preset-glyph">⊘</span>
        <span>${esc(st("stage.nle.anim_none"))}</span>
      </button>
    `;

    let cardsHtml = "";
    if (isLoop) {
      const activeNames = new Set((this.draftMotion.parallelTracks || []).map((t) => t.name));
      cardsHtml = PARALLEL_TRACK_TEMPLATES.map((tpl) => {
        const previewBuilt = tpl.build(this.draftTransform);
        const isActive = activeNames.has(previewBuilt.name);
        return `
          <button type="button" class="ve-nle-preset-card ${isActive ? "is-active" : ""}" data-loop-tpl="${tpl.id}">
            <span class="ve-nle-preset-glyph">∞</span>
            <span>${esc(this._pickLabel(tpl))}</span>
          </button>
        `;
      }).join("");
    } else {
      const list = MOTION_PRESETS.filter((p) => {
        const scopeOk = this.isCamera ? (p.scope === "camera" || p.scope === "both") : (p.scope === "sprite" || p.scope === "both");
        if (!scopeOk) return false;
        return this.activeAnimSubTab === "in" ? ENTRANCE_PRESET_IDS.has(p.id) : !ENTRANCE_PRESET_IDS.has(p.id);
      });
      cardsHtml = list.map((p) => `
        <button type="button" class="ve-nle-preset-card ${this.activePresetId === p.id ? "is-active" : ""}" data-apply-preset="${p.id}">
          <span class="ve-nle-preset-glyph">${this.activeAnimSubTab === "in" ? "⇢" : "⚡"}</span>
          <span>${esc(this._pickLabel(p))}</span>
        </button>
      `).join("");
    }

    this.animPresetGridEl.innerHTML = clearCardHtml + cardsHtml;

    this.inputs.presetDur.value = `${this.presetDuration}`;
    this.inputs.presetDurVal.textContent = `${this.presetDuration.toFixed(2)}`;
    this.inputs.presetInt.value = `${this.presetIntensity}`;
    this.inputs.presetIntVal.textContent = `${this.presetIntensity.toFixed(2)}`;
    this.inputs.presetWarper.value = this.presetWarper;

    this.animPresetGridEl.querySelector("[data-clear-anim]")?.addEventListener("click", () => {
      this.activePresetId = "";
      this.draftMotion.presetId = "";
      this.draftMotion.channels = convertKeyframesToChannels([], this.draftTransform);
      this.draftMotion.parallelTracks = [];
      this.draftMotion.repeat = false;
      this.draftMotion.repeatCount = 0;
      this.selectedChannelId = null;
      this.selectedChannelKfId = null;
      this.stashedMotionByActor.delete(this._getCurrentStashKey());
      this._markActiveActorDirty();
      this._pushHistory();
      this._syncAllUi();
    });

    this.animPresetGridEl.querySelectorAll("[data-apply-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = getMotionPresetById(btn.dataset.applyPreset);
        if (!preset) return;
        this.activePresetId = preset.id;
        this.presetDuration = preset.defaultDuration;
        this.presetWarper = preset.defaultWarper;
        this._applyPresetById(preset.id, { play: true, pushUndo: true });
      });
    });

    this.animPresetGridEl.querySelectorAll("[data-loop-tpl]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tpl = PARALLEL_TRACK_TEMPLATES.find((t) => t.id === btn.dataset.loopTpl);
        if (!tpl) return;
        const built = tpl.build(this.draftTransform);
        const existingIdx = (this.draftMotion.parallelTracks || []).findIndex((t) => t.name === built.name);
        if (existingIdx >= 0) {
          this.draftMotion.parallelTracks.splice(existingIdx, 1);
        } else {
          this.draftMotion.parallelTracks.push(createParallelTrack(this.draftMotion.parallelTracks.length, built));
        }
        this.draftTransform.enabled = true;
        this.draftMotion.mode = "channels";
        this._ensureActiveActorExpanded();
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncAllUi();
        if (existingIdx < 0) this.playMotionNow();
      });
    });
  }

  _applyPresetById(presetId, { play = true, pushUndo = true } = {}) {
    const preset = getMotionPresetById(presetId);
    if (!preset) return;
    const built = preset.build(this.draftTransform, {
      duration: this.presetDuration || preset.defaultDuration,
      intensity: this.presetIntensity || 1.0,
      warper: this.presetWarper || preset.defaultWarper,
    });
    this.draftMotion.mode = "channels";
    this.draftMotion.presetId = presetId;
    this.draftMotion.presetDuration = this.presetDuration;
    this.draftMotion.presetIntensity = this.presetIntensity;
    this.draftMotion.presetWarper = this.presetWarper;
    this.draftMotion.channels = convertKeyframesToChannels(built.keyframes, this.draftTransform);
    this.draftMotion.repeat = Boolean(built.repeat);
    this.draftTransform.enabled = true;
    this._ensureActiveActorExpanded();
    this._markActiveActorDirty();
    if (pushUndo) this._pushHistory();
    this._syncAllUi();
    if (play) this.playMotionNow();
  }

  // ==================== UI SYNC ====================
  _syncAllUi() {
    this._syncEditorModeUi();
    this._syncInspectorTabs();
    this._syncStagePreview();
    this._syncInspectorFields();
    this._syncLoopUi();
    if (this.editorMode === "animate") {
      this._renderUnifiedTimeline();
      this._syncInlineKfBar();
    }
    this._syncMotionPathOverlay();
    this._syncOnionSkin();
    this._syncAtlPreview();
    if (this.activeMainTab === "anim") {
      this._renderAnimPresetGallery();
    }
  }

  _syncInspectorTabs() {
    this.backdropEl.querySelectorAll("[data-main-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.mainTab === this.activeMainTab);
    });
    this.backdropEl.querySelectorAll("[data-main-panel]").forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.mainPanel !== this.activeMainTab);
    });
    this.backdropEl.querySelectorAll("[data-insp-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.inspTab === this.activeVisualSubTab);
    });
    this.backdropEl.querySelectorAll("[data-insp-panel]").forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.inspPanel !== this.activeVisualSubTab);
    });
    this.backdropEl.querySelectorAll("[data-anim-sub]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.animSub === this.activeAnimSubTab);
    });
  }

  _syncLoopUi() {
    const mode = this.draftMotion.repeat ? "infinite" : ((this.draftMotion.repeatCount || 0) > 0 ? "count" : "none");
    this.loopModeSelect.value = mode;
    this.repeatCountInput.classList.toggle("hidden", mode !== "count");
    if (mode === "count") this.repeatCountInput.value = `${this.draftMotion.repeatCount}`;
  }

  _syncStagePreview() {
    if (!this.activeTargetKey) return;
    // Always keep ALL stage actors synced cleanly (static pose in Static mode, evaluated at playheadTime in Animate mode)
    if (this.mode === "node") {
      this.actorDrafts.forEach((actor) => {
        if (actor.nodeId === this.targetNodeId) return;
        if (this.editorMode !== "animate") {
          this.viewport.activeOverrides.set(actor.targetKey, actor.stageTransform);
        } else {
          const comp = compileStageMotion(actor.stageMotion, actor.stageTransform);
          const pose = evaluateMotionAtTime(comp, actor.stageTransform, this.playheadTime);
          this.viewport.activeOverrides.set(actor.targetKey, pose);
        }
      });
    }
    const pose = this._getActiveEditablePose();
    this.viewport.setActiveTransformOverride(this.activeTargetKey, pose);
  }

  _syncInspectorFields() {
    const pose = this._getActiveEditablePose();
    const isPx = pose.coordMode === "pixel";
    this.backdropEl.querySelector("#directorCoordRelBtn").classList.toggle("is-active", !isPx);
    this.backdropEl.querySelector("#directorCoordPxBtn").classList.toggle("is-active", isPx);
    this.inputs.xpos.step = isPx ? "1" : "0.01";
    this.inputs.ypos.step = isPx ? "1" : "0.01";

    this.inputs.xpos.value = `${roundFloat(pose.xpos, isPx ? 0 : 3)}`;
    this.inputs.ypos.value = `${roundFloat(pose.ypos, isPx ? 0 : 3)}`;
    this.inputs.xoffset.value = `${Math.round(pose.xoffset)}`;
    this.inputs.yoffset.value = `${Math.round(pose.yoffset)}`;

    const zoomPct = Math.round(pose.zoom * 100);
    this.inputs.zoom.value = `${roundFloat(pose.zoom, 3)}`;
    this.inputs.zoomSlider.value = `${clamp(zoomPct, 10, 300)}`;
    this.inputs.zoomPct.value = `${zoomPct}`;

    const xZoomPct = Math.round(Math.abs(pose.xzoom) * 100);
    const yZoomPct = Math.round(Math.abs(pose.yzoom) * 100);
    this.inputs.xzoom.value = `${roundFloat(pose.xzoom, 3)}`;
    this.inputs.yzoom.value = `${roundFloat(pose.yzoom, 3)}`;
    this.inputs.xzoomSlider.value = `${clamp(xZoomPct, 10, 300)}`;
    this.inputs.xzoomPct.value = `${xZoomPct}`;
    this.inputs.yzoomSlider.value = `${clamp(yZoomPct, 10, 300)}`;
    this.inputs.yzoomPct.value = `${yZoomPct}`;
    this.uniformScaleToggle.checked = this.uniformScale;
    this.nonUniformScaleWrap.classList.toggle("hidden", this.uniformScale);

    const rot = roundFloat(pose.rotate, 1);
    this.inputs.rotate.value = `${rot}`;
    if (this.rotateDialHandEl) {
      const rad = (rot * Math.PI) / 180;
      this.rotateDialHandEl.setAttribute("x2", `${(16 + Math.cos(rad) * 12).toFixed(2)}`);
      this.rotateDialHandEl.setAttribute("y2", `${(16 + Math.sin(rad) * 12).toFixed(2)}`);
    }

    this.backdropEl.querySelector("#dirFlipHBtn")?.classList.toggle("is-active", pose.xzoom < 0);
    this.backdropEl.querySelector("#dirFlipVBtn")?.classList.toggle("is-active", pose.yzoom < 0);

    const alphaPct = Math.round(pose.alpha * 100);
    this.inputs.alpha.value = `${roundFloat(pose.alpha, 3)}`;
    this.inputs.alphaSlider.value = `${clamp(alphaPct, 0, 100)}`;
    this.inputs.alphaPct.value = `${alphaPct}`;
    this.inputs.blend.value = normalizeBlendMode(this.draftTransform.blend);

    this.inputs.zpos.value = `${Math.round(pose.zpos)}`;
    this.inputs.xanchor.value = `${roundFloat(pose.xanchor, 2)}`;
    this.inputs.yanchor.value = `${roundFloat(pose.yanchor, 2)}`;

    this.inputs.blur.value = `${roundFloat(pose.blur || 0, 1)}`;
    this.inputs.blurVal.textContent = `${roundFloat(pose.blur || 0, 1)}`;
    const c = pose.crop || { x: 0, y: 0, w: 1, h: 1 };
    this.inputs.cropX.value = `${roundFloat(c.x, 3)}`;
    this.inputs.cropY.value = `${roundFloat(c.y, 3)}`;
    this.inputs.cropW.value = `${roundFloat(c.w, 3)}`;
    this.inputs.cropH.value = `${roundFloat(c.h, 3)}`;

    this.backdropEl.querySelectorAll(".ve-dir-anchor-cell").forEach((btn) => {
      const ax = Number(btn.dataset.ax);
      const ay = Number(btn.dataset.ay);
      btn.classList.toggle("is-active", Math.abs(pose.xanchor - ax) < 0.04 && Math.abs(pose.yanchor - ay) < 0.04);
    });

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

    this._syncKfWidgets();
  }

  _syncKfWidgets() {
    this.backdropEl.querySelectorAll("[data-kf-channel]").forEach((wrap) => {
      const cid = wrap.dataset.kfChannel;
      const list = this.draftMotion.channels?.[cid] || [];
      const atNow = Boolean(findChannelKeyframeAtTime(this.draftMotion, cid, this.playheadTime, 0.03));
      const { prevTime, nextTime } = getPrevNextChannelKeyframeTime(this.draftMotion, cid, this.playheadTime);
      const prevBtn = wrap.querySelector("[data-kf-nav='prev']");
      const dotBtn = wrap.querySelector("[data-kf-nav='toggle']");
      const nextBtn = wrap.querySelector("[data-kf-nav='next']");
      if (prevBtn) prevBtn.disabled = prevTime === null;
      if (nextBtn) nextBtn.disabled = nextTime === null;
      if (dotBtn) {
        dotBtn.classList.toggle("is-on-kf", atNow);
        dotBtn.classList.toggle("has-track-kfs", list.length > 0 && !atNow);
      }
    });

    this.backdropEl.querySelectorAll("[data-kf-group]").forEach((wrap) => {
      const grp = wrap.dataset.kfGroup;
      const chList = grp === "transform" ? ["position", "scale", "rotate"] : ["opacity"];
      const anyTrack = chList.some((cid) => (this.draftMotion.channels?.[cid]?.length || 0) > 0);
      const anyAtNow = chList.some((cid) => Boolean(findChannelKeyframeAtTime(this.draftMotion, cid, this.playheadTime, 0.03)));
      const hasPrev = chList.some((cid) => getPrevNextChannelKeyframeTime(this.draftMotion, cid, this.playheadTime).prevTime !== null);
      const hasNext = chList.some((cid) => getPrevNextChannelKeyframeTime(this.draftMotion, cid, this.playheadTime).nextTime !== null);
      const prevBtn = wrap.querySelector("[data-kf-nav='prev']");
      const dotBtn = wrap.querySelector("[data-kf-nav='toggle']");
      const nextBtn = wrap.querySelector("[data-kf-nav='next']");
      if (prevBtn) prevBtn.disabled = !hasPrev;
      if (nextBtn) nextBtn.disabled = !hasNext;
      if (dotBtn) {
        dotBtn.classList.toggle("is-on-kf", anyAtNow);
        dotBtn.classList.toggle("has-track-kfs", anyTrack && !anyAtNow);
      }
    });
  }

  _syncOnionSkin() {
    if (this.editorMode !== "animate" || !this.showOnionSkin || this.isCamera) {
      this.viewport.setOnionSkin(null);
      return;
    }
    const item = this._findActiveSnapshotObject();
    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    if (!item || compiled.totalDuration <= 0) {
      this.viewport.setOnionSkin(null);
      return;
    }
    const ghosts = [];
    const prevT = Math.max(0, roundFloat(this.playheadTime - 0.25, 2));
    const nextT = Math.min(compiled.totalDuration, roundFloat(this.playheadTime + 0.25, 2));
    if (this.playheadTime > 0.05) {
      ghosts.push({ kind: "prev", pose: evaluateMotionAtTime(compiled, this.draftTransform, prevT), opacity: 0.34 });
    }
    if (nextT > this.playheadTime + 0.05) {
      ghosts.push({ kind: "next", pose: evaluateMotionAtTime(compiled, this.draftTransform, nextT), opacity: 0.24 });
    }
    this.viewport.setOnionSkin(ghosts.length ? { item, ghosts } : null);
  }

  _syncMotionPathOverlay() {
    if (this.editorMode !== "animate" || this.isCamera) {
      this.viewport.setMotionPath(null);
      return;
    }
    const posKfs = this.draftMotion.channels?.position || [];
    if (posKfs.length < 2) {
      this.viewport.setMotionPath(null);
      return;
    }
    const nat = this._getActiveNaturalSize();
    const stageW = this.viewport.stageW;
    const stageH = this.viewport.stageH;
    const points = [];
    const segments = [];
    let prevPt = null;
    posKfs.forEach((kf, idx) => {
      const pose = { ...this.draftTransform, ...kf.props };
      const rect = computeSpriteRect(pose, nat.w, nat.h, stageW, stageH);
      const pt = { x: rect.anchorStageX, y: rect.anchorStageY };
      points.push(pt);
      if (idx > 0 && prevPt) {
        let knotStage = null;
        if (kf.knot) {
          const isPx = this.draftTransform.coordMode === "pixel";
          knotStage = {
            x: isPx ? kf.knot.x : kf.knot.x * stageW,
            y: isPx ? kf.knot.y : kf.knot.y * stageH,
          };
        }
        segments.push({
          from: prevPt,
          to: pt,
          knot: knotStage,
          keyframeIndex: idx,
          active: this.selectedChannelId === "position" && this.selectedChannelKfId === kf.id,
        });
      }
      prevPt = pt;
    });
    const activePtIdx = posKfs.findIndex((k) => k.id === this.selectedChannelKfId);
    this.viewport.setMotionPath({ points, segments, activeIndex: activePtIdx });
  }

  _getAllActorPayloads() {
    this._saveActiveActorDraft();
    if (this.mode !== "node" || this.actorDrafts.size === 0) {
      return [{
        nodeId: "__transform__",
        targetKey: this.activeTargetKey,
        label: this.draftTransformName || "Transform",
        isCamera: this.isCamera,
        baseTransform: this.draftTransform,
        motion: this.draftMotion,
        compiled: compileStageMotion(this.draftMotion, this.draftTransform),
      }];
    }
    return Array.from(this.actorDrafts.values()).map((a) => ({
      nodeId: a.nodeId,
      targetKey: a.targetKey,
      label: a.label,
      isCamera: a.isCamera,
      dirty: a.dirty,
      baseTransform: a.stageTransform,
      motion: a.stageMotion,
      compiled: compileStageMotion(a.stageMotion, a.stageTransform),
    }));
  }

  _formatChannelKfValueTip(channelId, kf) {
    const p = kf.props || {};
    if (channelId === "scale") return `${Math.round((p.zoom ?? 1) * 100)}%`;
    if (channelId === "opacity") return `${Math.round((p.alpha ?? 1) * 100)}%`;
    if (channelId === "rotate") return `${roundFloat(p.rotate ?? 0, 1)}°`;
    if (channelId === "blur") return `${roundFloat(p.blur ?? 0, 1)}px`;
    if (channelId === "position") return `(${roundFloat(p.xpos ?? 0, 2)}, ${roundFloat(p.ypos ?? 0, 2)})`;
    return `${kf.time.toFixed(2)}s`;
  }

  _getSelectedChannelKf() {
    if (!this.selectedChannelId || !this.selectedChannelKfId) return null;
    const list = this.draftMotion.channels?.[this.selectedChannelId] || [];
    const kf = list.find((k) => k.id === this.selectedChannelKfId);
    if (!kf) return null;
    return { def: getChannelDef(this.selectedChannelId), kf };
  }

  _syncInlineKfBar() {
    if (!this.inlineKfBarEl) return;
    const sel = this._getSelectedChannelKf();
    if (!sel) {
      this.inlineKfBarEl.innerHTML = `<span class="ve-nle-inline-hint">${esc(st("stage.nle.tl_hint"))}</span>`;
      return;
    }
    const { def, kf } = sel;
    const activeWarper = kf.warper || "easeout_quad";
    const warperCurveCardsHtml = WARPER_LIST.map((w) => `
      <button type="button" class="ve-curve-card ${activeWarper === w ? "is-active" : ""}" data-pick-ch-warper="${w}">
        <svg viewBox="0 0 64 34" aria-hidden="true">
          <line class="ve-curve-ref" x1="4" y1="30" x2="60" y2="4" />
          <path class="ve-curve-path" d="${sampleWarperSvgPath(w, 64, 34, 4, 20)}" />
        </svg>
        <span>${w}</span>
      </button>
    `).join("");

    this.inlineKfBarEl.innerHTML = `
      <span class="ve-dir-kf-badge">${esc(this._pickLabel(def))} · ${esc(this._formatChannelKfValueTip(def.id, kf))}</span>
      <label class="ve-dir-field-inline"><span>${esc(st("stage.cc.kf_time"))}</span><input id="dirChKfTime" type="number" step="0.05" min="0" value="${kf.time}" /></label>
      <div class="ve-dir-pop-anchor">
        <button id="dirWarperCurveBtn" class="secondary ve-dir-curve-btn" type="button" title="${esc(st("stage.director.curve_picker"))}">
          <svg viewBox="0 0 64 34" aria-hidden="true"><path class="ve-curve-path" d="${sampleWarperSvgPath(activeWarper, 64, 34, 4, 18)}" /></svg>
          <span>${esc(activeWarper)}</span>
        </button>
        <div id="dirWarperPopover" class="ve-dir-popover ve-curve-popover hidden">${warperCurveCardsHtml}</div>
      </div>
      ${kf.knot ? `<button id="dirClearKnotBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("stage.director.clear_arc"))}</button>` : ""}
      <button id="dirChKfDelBtn" class="danger-button ve-dir-mini-btn" type="button">${esc(st("transforms.delete"))}</button>
    `;

    this.inlineKfBarEl.querySelector("#dirChKfTime")?.addEventListener("change", (e) => {
      kf.time = Math.max(0, roundFloat(Number(e.target.value) || 0, 2));
      this.draftMotion.channels[def.id].sort((a, b) => a.time - b.time);
      this.playheadTime = kf.time;
      this._markActiveActorDirty();
      this._pushHistory();
      this._syncAllUi();
    });
    const curveBtn = this.inlineKfBarEl.querySelector("#dirWarperCurveBtn");
    const curvePop = this.inlineKfBarEl.querySelector("#dirWarperPopover");
    curveBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      curvePop?.classList.toggle("hidden");
    });
    curvePop?.querySelectorAll("[data-pick-ch-warper]").forEach((btn) => {
      btn.addEventListener("click", () => {
        kf.warper = btn.dataset.pickChWarper;
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncInlineKfBar();
        this._syncAtlPreview();
      });
    });
    this.inlineKfBarEl.querySelector("#dirClearKnotBtn")?.addEventListener("click", () => {
      kf.knot = null;
      this._markActiveActorDirty();
      this._pushHistory();
      this._syncAllUi();
    });
    this.inlineKfBarEl.querySelector("#dirChKfDelBtn")?.addEventListener("click", () => {
      removeChannelKeyframe(this.draftMotion, def.id, kf.id);
      this.selectedChannelKfId = null;
      this._markActiveActorDirty();
      this._pushHistory();
      this._syncAllUi();
    });
  }

  // ==================== FIXED-SCALE SCROLLABLE UNIFIED NLE TIMELINE ====================
  _renderUnifiedTimeline() {
    if (!this.timelineBodyEl) return;
    const prevScrollLeft = this.timelineBodyEl.querySelector(".ve-nle-scroll-tracks")?.scrollLeft || 0;

    const payloads = this._getAllActorPayloads();
    const maxClipDur = Math.max(
      2.0,
      ...payloads.map((p) => Math.max(p.compiled.totalDuration || 0, this.clipDurationByActor.get(p.nodeId) || 2.0)),
    );
    const maxActualDur = Math.max(0, ...payloads.map((p) => p.compiled.totalDuration || 0));
    this.timelineHorizonSec = Math.max(4.0, Math.ceil(Math.max(maxClipDur, this.playheadTime) + 2.0));
    const totalTrackPx = Math.round(this.timelineHorizonSec * this.pxPerSec);
    const playheadPx = Math.round(this.playheadTime * this.pxPerSec);

    this.timeReadoutEl.textContent = `${this.playheadTime.toFixed(2)}s / ${(maxActualDur || maxClipDur).toFixed(2)}s`;

    // Build fixed-scale ruler ticks (every 0.5s major, 0.1s minor ticks)
    const majorStep = this.pxPerSec >= 120 ? 0.5 : 1.0;
    const tickParts = [];
    for (let t = 0; t <= this.timelineHorizonSec + 0.001; t = roundFloat(t + 0.1, 2)) {
      const x = Math.round(t * this.pxPerSec);
      const isMajor = Math.abs((t / majorStep) - Math.round(t / majorStep)) < 0.01;
      if (isMajor) {
        tickParts.push(`<span class="ve-nle-tick is-major" style="left:${x}px">${t.toFixed(1)}s</span>`);
      } else if (this.pxPerSec >= 100) {
        tickParts.push(`<span class="ve-nle-tick is-minor" style="left:${x}px"></span>`);
      }
    }

    const headerRowsHtml = [];
    const trackRowsHtml = [];

    payloads.forEach((actor) => {
      const isCurrent = this.mode === "transform" || actor.nodeId === this.targetNodeId;
      const isExpanded = this.expandedActors.has(actor.nodeId);
      const clipDur = Math.max(actor.compiled.totalDuration || 0, this.clipDurationByActor.get(actor.nodeId) || 2.0);
      const clipPx = Math.max(48, Math.round(clipDur * this.pxPerSec));

      // Collect unique summary keyframe timestamps across all channels of this actor
      const summaryTimes = new Set();
      CHANNEL_DEFS.forEach((def) => {
        (actor.motion.channels?.[def.id] || []).forEach((kf) => summaryTimes.add(kf.time));
      });
      const activeChannels = CHANNEL_DEFS.filter((def) => (actor.motion.channels?.[def.id]?.length || 0) > 0);
      const loopTracks = actor.motion.parallelTracks || [];
      const hasSubRows = activeChannels.length > 0 || loopTracks.length > 0;

      // 1) Actor Summary / Clip Bar Row
      headerRowsHtml.push(`
        <div class="ve-nle-tree-row is-actor ${isCurrent ? "is-active-lane" : ""}" data-actor-row="${esc(actor.nodeId)}">
          <button type="button" class="ve-nle-caret ${hasSubRows ? "" : "is-empty"}" data-toggle-expand="${esc(actor.nodeId)}">${isExpanded ? "▾" : "▸"}</button>
          <button type="button" class="ve-tl-lane-select" data-select-actor="${esc(actor.nodeId)}">
            <strong>${esc(actor.label)}${actor.dirty ? " •" : ""}</strong>
            <span>${clipDur.toFixed(1)}s</span>
          </button>
        </div>
      `);

      const summaryDots = Array.from(summaryTimes).map((t) => (
        `<span class="ve-nle-summary-dot" style="left:${Math.round(t * this.pxPerSec)}px"></span>`
      )).join("");

      trackRowsHtml.push(`
        <div class="ve-nle-track-row is-actor ${isCurrent ? "is-active-lane" : ""}" data-actor-track="${esc(actor.nodeId)}">
          <div class="ve-nle-clip-bar ${isCurrent ? "is-active" : ""}" style="left:0px;width:${clipPx}px" data-clip-actor="${esc(actor.nodeId)}">
            <span class="ve-nle-clip-label">${esc(actor.label)}</span>
            ${summaryDots}
            <div class="ve-nle-clip-resize" data-resize-clip="${esc(actor.nodeId)}" title="${esc(st("stage.nle.resize_clip"))}"></div>
          </div>
        </div>
      `);

      // 2) Expanded Per-Property Sub-Lanes
      if (isExpanded && isCurrent) {
        activeChannels.forEach((def) => {
          const list = this.draftMotion.channels[def.id] || [];
          const isSelCh = this.selectedChannelId === def.id;
          headerRowsHtml.push(`
            <div class="ve-nle-tree-row is-sub ${isSelCh ? "is-active-lane" : ""}">
              <span class="ve-nle-sub-indent"></span>
              <span class="ve-tl-lane-select"><strong>${esc(this._pickLabel(def))}</strong><span>${list.length}◇</span></span>
              <button type="button" class="ve-tl-lane-icon" data-ch-add-now="${def.id}" title="${esc(st("stage.kf.toggle"))}">+</button>
              <button type="button" class="ve-tl-lane-icon is-danger" data-ch-clear="${def.id}" title="${esc(st("stage.cc.clear_channel"))}">×</button>
            </div>
          `);

          const segsHtml = [];
          for (let i = 1; i < list.length; i += 1) {
            const x1 = Math.round(list[i - 1].time * this.pxPerSec);
            const x2 = Math.round(list[i].time * this.pxPerSec);
            segsHtml.push(`
              <div class="ve-tl-seg-bar is-clickable ${list[i].knot ? "is-curved" : ""}"
                style="left:${x1}px;width:${Math.max(4, x2 - x1)}px"
                data-seg-ch="${def.id}" data-seg-kf-id="${esc(list[i].id)}"
                title="${esc(list[i].warper)}"></div>
            `);
          }
          const dotsHtml = list.map((kf) => {
            const x = Math.round(kf.time * this.pxPerSec);
            const isAct = isSelCh && this.selectedChannelKfId === kf.id;
            const tip = `${this._pickLabel(def)} ${this._formatChannelKfValueTip(def.id, kf)} @ ${kf.time.toFixed(2)}s`;
            return `
              <button type="button" class="ve-kf-diamond ve-kf-ch-diamond ${isAct ? "is-active" : ""} ${kf.knot ? "has-knot" : ""}"
                style="left:${x}px"
                data-ch-id="${def.id}"
                data-ch-kf-id="${esc(kf.id)}"
                title="${esc(tip)}"><span></span></button>
            `;
          }).join("");

          trackRowsHtml.push(`
            <div class="ve-nle-track-row is-sub ${isSelCh ? "is-active-lane" : ""}" data-ch-lane-track="${def.id}">
              <div class="ve-dir-kf-rail"></div>
              ${segsHtml.join("")}
              ${dotsHtml}
            </div>
          `);
        });

        // Parallel loop preset sub-lanes (e.g. Hover Bob, Breathing Pulse)
        loopTracks.forEach((trk) => {
          headerRowsHtml.push(`
            <div class="ve-nle-tree-row is-sub ${trk.enabled ? "" : "is-muted"}">
              <span class="ve-nle-sub-indent"></span>
              <span class="ve-tl-lane-select"><strong>∞ ${esc(trk.name)}</strong></span>
              <button type="button" class="ve-tl-lane-icon" data-toggle-track="${esc(trk.id)}">${trk.enabled ? "●" : "○"}</button>
              <button type="button" class="ve-tl-lane-icon is-danger" data-del-track="${esc(trk.id)}">×</button>
            </div>
          `);
          const trkDur = (trk.keyframes || []).reduce((s, k) => s + (k.pauseBefore || 0) + (k.duration || 0), 0);
          const loopBarW = Math.max(60, Math.round(Math.max(clipDur, trkDur) * this.pxPerSec));
          trackRowsHtml.push(`
            <div class="ve-nle-track-row is-sub ${trk.enabled ? "" : "is-muted"}">
              <div class="ve-nle-loop-strip" style="left:0px;width:${loopBarW}px">∞ ${esc(trk.name)} (${trkDur.toFixed(2)}s)</div>
            </div>
          `);
        });
      }
    });

    this.timelineBodyEl.innerHTML = `
      <div class="ve-nle-tree-col">
        <div class="ve-nle-tree-head" data-dir-i18n="stage.nle.layers_tracks">${esc(st("stage.nle.layers_tracks"))}</div>
        <div class="ve-nle-tree-rows">${headerRowsHtml.join("")}</div>
      </div>
      <div class="ve-nle-scroll-tracks">
        <div class="ve-nle-track-canvas" style="width:${totalTrackPx + 48}px">
          <div id="dirTimelineRuler" class="ve-nle-ruler">${tickParts.join("")}</div>
          <div class="ve-nle-track-rows">${trackRowsHtml.join("")}</div>
          <div id="dirPlayhead" class="ve-tl-playhead ve-nle-playhead" style="left:${playheadPx}px"></div>
        </div>
      </div>
    `;

    const scrollWrap = this.timelineBodyEl.querySelector(".ve-nle-scroll-tracks");
    if (scrollWrap) {
      scrollWrap.scrollLeft = prevScrollLeft;
    }

    this._bindUnifiedTimelineEvents(payloads);
  }

  _highlightSelectedDiamondInDom() {
    this.timelineBodyEl?.querySelectorAll(".ve-kf-ch-diamond").forEach((el) => {
      const match = el.dataset.chId === this.selectedChannelId && el.dataset.chKfId === this.selectedChannelKfId;
      el.classList.toggle("is-active", match);
    });
  }

  _bindUnifiedTimelineEvents(payloads) {
    const scrollWrap = this.timelineBodyEl.querySelector(".ve-nle-scroll-tracks");
    const canvasEl = this.timelineBodyEl.querySelector(".ve-nle-track-canvas");
    const treeRows = this.timelineBodyEl.querySelector(".ve-nle-tree-rows");
    const trackRows = this.timelineBodyEl.querySelector(".ve-nle-track-rows");

    // Sync vertical scrolling between tree column & track column
    scrollWrap?.addEventListener("scroll", () => {
      if (treeRows) treeRows.scrollTop = scrollWrap.scrollTop;
    });
    // Ctrl + Wheel zooms timeline horizontally!
    scrollWrap?.addEventListener("wheel", (e) => {
      if (e.ctrlKey) {
        e.preventDefault();
        const next = clamp(this.pxPerSec + (e.deltaY < 0 ? 20 : -20), 60, 280);
        this.pxPerSec = next;
        this.tlZoomSlider.value = `${next}`;
        this._renderUnifiedTimeline();
      }
    }, { passive: false });

    // Click/Drag ANYWHERE on ruler OR track canvas background to scrub playhead!
    const scrubFromClientX = (clientX) => {
      if (!canvasEl) return;
      const rect = canvasEl.getBoundingClientRect();
      const relX = Math.max(0, clientX - rect.left);
      const t = roundFloat(Math.round((relX / this.pxPerSec) / 0.05) * 0.05, 2);
      this._scrubToTime(t, payloads);
      this._syncInspectorFields();
    };
    canvasEl?.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      if (e.target.closest(".ve-kf-ch-diamond, .ve-nle-clip-resize, .ve-tl-seg-bar.is-clickable")) return;
      e.preventDefault();
      // Clicking an actor's clip bar also switches to that actor cleanly!
      const clipBar = e.target.closest("[data-clip-actor]");
      if (clipBar && this.mode === "node" && clipBar.dataset.clipActor !== this.targetNodeId) {
        this._handleSwitchToLayerNode(clipBar.dataset.clipActor);
      }
      scrubFromClientX(e.clientX);
      const onMove = (ev) => scrubFromClientX(ev.clientX);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        this._syncInlineKfBar();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });

    // Actor expand/collapse & selection
    this.timelineBodyEl.querySelectorAll("[data-toggle-expand]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleExpand;
        if (this.expandedActors.has(id)) this.expandedActors.delete(id);
        else this.expandedActors.add(id);
        this._renderUnifiedTimeline();
      });
    });
    this.timelineBodyEl.querySelectorAll("[data-select-actor]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (this.mode === "node") this._handleSwitchToLayerNode(btn.dataset.selectActor);
      });
    });

    // Clip bar right-edge resize handle (stretch/shrink animation clip duration!)
    this.timelineBodyEl.querySelectorAll("[data-resize-clip]").forEach((handle) => {
      handle.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        const actorId = handle.dataset.resizeClip;
        const startX = e.clientX;
        const origDur = this.clipDurationByActor.get(actorId) || 2.0;
        const barEl = handle.closest(".ve-nle-clip-bar");
        const onMove = (ev) => {
          const dt = (ev.clientX - startX) / this.pxPerSec;
          const nextDur = clamp(roundFloat(Math.round((origDur + dt) / 0.1) * 0.1, 1), 0.5, 20);
          this.clipDurationByActor.set(actorId, nextDur);
          if (barEl) barEl.style.width = `${Math.round(nextDur * this.pxPerSec)}px`;
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          this._pushHistory();
          this._renderUnifiedTimeline();
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });

    // Channel lane quick buttons (+ / x) & parallel loop tracks
    this.timelineBodyEl.querySelectorAll("[data-ch-add-now]").forEach((btn) => {
      btn.addEventListener("click", () => this._toggleChannelKfAtPlayhead(btn.dataset.chAddNow));
    });
    this.timelineBodyEl.querySelectorAll("[data-ch-clear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.chClear;
        if (this.draftMotion.channels?.[cid]) this.draftMotion.channels[cid] = [];
        if (this.selectedChannelId === cid) {
          this.selectedChannelId = null;
          this.selectedChannelKfId = null;
        }
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncAllUi();
      });
    });
    this.timelineBodyEl.querySelectorAll("[data-toggle-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const trk = (this.draftMotion.parallelTracks || []).find((t) => t.id === btn.dataset.toggleTrack);
        if (!trk) return;
        trk.enabled = !trk.enabled;
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncAllUi();
      });
    });
    this.timelineBodyEl.querySelectorAll("[data-del-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.draftMotion.parallelTracks = (this.draftMotion.parallelTracks || []).filter((t) => t.id !== btn.dataset.delTrack);
        this._markActiveActorDirty();
        this._pushHistory();
        this._syncAllUi();
      });
    });

    // Clicking a segment bar selects its target keyframe & opens the SVG Curve Picker immediately!
    this.timelineBodyEl.querySelectorAll("[data-seg-ch]").forEach((seg) => {
      seg.addEventListener("click", (e) => {
        e.stopPropagation();
        this.selectedChannelId = seg.dataset.segCh;
        this.selectedChannelKfId = seg.dataset.segKfId;
        this._highlightSelectedDiamondInDom();
        this._syncInlineKfBar();
        this.inlineKfBarEl.querySelector("#dirWarperPopover")?.classList.remove("hidden");
      });
    });

    // Dragging or clicking any keyframe diamond (FIXED px/s scale — ruler NEVER jumps!)
    this.timelineBodyEl.querySelectorAll(".ve-kf-ch-diamond").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        const cid = btn.dataset.chId;
        const kfId = btn.dataset.chKfId;
        const list = this.draftMotion.channels?.[cid] || [];
        const kf = list.find((k) => k.id === kfId);
        if (!kf) return;

        this.selectedChannelId = cid;
        this.selectedChannelKfId = kfId;
        this._highlightSelectedDiamondInDom();

        const startX = e.clientX;
        const origTime = kf.time;
        let moved = false;

        const onMove = (ev) => {
          const dx = ev.clientX - startX;
          if (!moved && Math.abs(dx) < 3) return;
          moved = true;
          const dt = dx / this.pxPerSec;
          const snap = ev.altKey ? 0.01 : 0.05;
          kf.time = Math.max(0, roundFloat(Math.round((origTime + dt) / snap) * snap, 2));
          this.playheadTime = kf.time;
          btn.style.left = `${Math.round(kf.time * this.pxPerSec)}px`;
          this._updatePlayheadDom(kf.time);
          const timeIn = this.inlineKfBarEl.querySelector("#dirChKfTime");
          if (timeIn) timeIn.value = `${kf.time}`;
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (moved) {
            list.sort((a, b) => a.time - b.time);
            this._markActiveActorDirty();
            this._pushHistory();
          }
          this._scrubToTime(kf.time, payloads);
          this._syncInspectorFields();
          this._syncInlineKfBar();
          this._syncAtlPreview();
          if (moved) this._renderUnifiedTimeline();
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });

    if (trackRows && treeRows) {
      treeRows.scrollTop = scrollWrap?.scrollTop || 0;
    }
  }

  _updatePlayheadDom(timeSec, totalSec = null) {
    const playhead = this.timelineBodyEl?.querySelector("#dirPlayhead");
    if (playhead) {
      playhead.style.left = `${Math.round(timeSec * this.pxPerSec)}px`;
    }
    const maxDur = totalSec !== null
      ? totalSec
      : Math.max(2.0, ...this._getAllActorPayloads().map((p) => p.compiled.totalDuration || 0));
    this.timeReadoutEl.textContent = `${timeSec.toFixed(2)}s / ${maxDur.toFixed(2)}s`;
  }

  _scrubToTime(timeSec, payloads = null) {
    this.isPlaying = false;
    this._syncPlayButton();
    this.playheadTime = Math.max(0, roundFloat(timeSec, 2));
    const list = payloads || this._getAllActorPayloads();
    this.viewport.scrubChoreography(list, this.playheadTime);
    const maxDur = Math.max(0, ...list.map((p) => p.compiled.totalDuration || 0));
    this._updatePlayheadDom(this.playheadTime, maxDur || 2.0);
    this._syncOnionSkin();
  }

  _syncAtlPreview() {
    if (!this.showAtlPreview) return;
    const lines = generateStageAtlLines(this.draftTransform, this.draftMotion, { isCamera: this.isCamera });
    if (this.mode === "transform") {
      const safeName = sanitizeTransformName(this.draftTransformName || "custom_transform");
      this.atlCodeEl.textContent = `transform ${safeName}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
    } else if (this.draftMotion.exportMode === "transform" && this.draftMotion.transformRef) {
      this.atlCodeEl.textContent = `at ${this.draftMotion.transformRef}\n\n# Reusable transform:\ntransform ${this.draftMotion.transformRef}:\n${lines.map((l) => `    ${l}`).join("\n")}`;
    } else {
      this.atlCodeEl.textContent = lines.length ? lines.join("\n") : "# Default static Ren'Py placement (no extra ATL emitted)";
    }
  }

  _syncPlayButton() {
    this.playBtn.classList.toggle("is-playing", this.isPlaying);
    this.playLabelEl.textContent = this.isPlaying ? st("stage.director.stop") : st("stage.director.play");
  }

  _updatePlaybackReadout(cur, total) {
    this.playheadTime = roundFloat(cur, 2);
    this._updatePlayheadDom(cur, total);
    this._syncInspectorFields();
  }

  playMotionNow() {
    const payloads = this._getAllActorPayloads();
    const started = this.viewport.playChoreography(payloads, { startTime: 0 });
    this.isPlaying = Boolean(started);
    this._syncPlayButton();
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
}
