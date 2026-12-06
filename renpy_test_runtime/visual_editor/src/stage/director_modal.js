/* Ren'Py Visual Editor — CapCut-Grade 16:9 Stage Director, Per-Property Keyframe Channels & Multi-Actor Choreography */

import {
  BLEND_MODES,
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
  CHANNEL_IDS,
  MOTION_PRESETS,
  PARALLEL_TRACK_TEMPLATES,
  WARPER_LIST,
  compileStageMotion,
  convertKeyframesToChannels,
  createKeyframe,
  createParallelTrack,
  evaluateMotionAtTime,
  extractChannelProps,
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
    this.activeInspectorTab = "basic"; // "basic" | "fx" | "color"
    this.uniformScale = true;
    this.blendSectionEnabled = true;

    // Whole-frame timeline selection (legacy keyframes mode)
    this.activeTrackId = "main";
    this.selectedKeyframeIndex = -1;
    // Per-property channel timeline selection (CapCut channels mode)
    this.selectedChannelId = null;
    this.selectedChannelKfId = null;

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

          <aside class="ve-director-inspector ve-capcut-inspector" id="directorInspector">
            <div id="directorTransformNameRow" class="ve-dir-section hidden">
              <label class="ve-dir-field">
                <span>Transform Name</span>
                <input id="directorTransformNameInput" type="text" placeholder="e.g. hero_slide_in" />
              </label>
            </div>

            <!-- Compact Stage Layer Switcher Strip -->
            <div class="ve-cc-layers-strip">
              <span class="ve-cc-strip-label" data-dir-i18n="stage.director.layers">${st("stage.director.layers")}</span>
              <div id="directorLayersList" class="ve-cc-layer-pills"></div>
            </div>

            <!-- CapCut-Style Top Inspector Tabs -->
            <div class="ve-cc-insp-tabs" id="directorInspTabs">
              <button type="button" class="ve-cc-insp-tab is-active" data-insp-tab="basic" data-dir-i18n="stage.cc.tab_basic">${st("stage.cc.tab_basic")}</button>
              <button type="button" class="ve-cc-insp-tab" data-insp-tab="fx" data-dir-i18n="stage.cc.tab_fx">${st("stage.cc.tab_fx")}</button>
              <button type="button" class="ve-cc-insp-tab" data-insp-tab="color" data-dir-i18n="stage.cc.tab_color">${st("stage.cc.tab_color")}</button>
            </div>

            <!-- TAB 1: BASIC (Position, Scale, Rotation Dial, 6-Way Align, Blend & Opacity) -->
            <div class="ve-cc-tab-panel" data-insp-panel="basic">
              <!-- Group 1: Position & Size -->
              <section class="ve-cc-group">
                <div class="ve-cc-group-head">
                  <strong data-dir-i18n="stage.cc.pos_size">${st("stage.cc.pos_size")}</strong>
                  <div class="ve-cc-group-tools">
                    <button id="dirResetPoseBtn" type="button" class="ve-cc-icon-btn" data-reset-group="transform" title="${esc(st("stage.cc.reset_group"))}">↺</button>
                    ${buildKfWidgetHtml("data-kf-group", "transform")}
                  </div>
                </div>

                <!-- Scale row (Slider + % + < ◇ >) -->
                <div class="ve-cc-row">
                  <span class="ve-cc-label" data-dir-i18n="stage.cc.scale">${st("stage.cc.scale")}</span>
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

                <!-- Non-uniform X/Y Scale (shown when Uniform Scale is OFF) -->
                <div id="dirNonUniformScaleWrap" class="ve-cc-subblock hidden">
                  <div class="ve-cc-row">
                    <span class="ve-cc-label">X</span>
                    <input id="dirXzoomSlider" class="ve-cc-slider" type="range" min="10" max="300" step="1" value="100" />
                    <div class="ve-cc-num-unit">
                      <input id="dirXzoomPct" type="number" min="-800" max="800" step="1" value="100" />
                      <span>%</span>
                    </div>
                  </div>
                  <div class="ve-cc-row">
                    <span class="ve-cc-label">Y</span>
                    <input id="dirYzoomSlider" class="ve-cc-slider" type="range" min="10" max="300" step="1" value="100" />
                    <div class="ve-cc-num-unit">
                      <input id="dirYzoomPct" type="number" min="-800" max="800" step="1" value="100" />
                      <span>%</span>
                    </div>
                  </div>
                </div>
                <input id="dirXzoom" type="number" step="0.05" class="ve-sr-only" tabindex="-1" />
                <input id="dirYzoom" type="number" step="0.05" class="ve-sr-only" tabindex="-1" />

                <!-- Position X / Y + Coord Mode + < ◇ > -->
                <div class="ve-cc-row">
                  <span class="ve-cc-label" data-dir-i18n="stage.cc.position">${st("stage.cc.position")}</span>
                  <div class="ve-cc-xy-pair">
                    <label class="ve-cc-xy-box"><span>X</span><input id="dirXpos" type="number" step="0.01" /></label>
                    <label class="ve-cc-xy-box"><span>Y</span><input id="dirYpos" type="number" step="0.01" /></label>
                  </div>
                  ${buildKfWidgetHtml("data-kf-channel", "position")}
                </div>

                <!-- Unit switch + offset compact row -->
                <div class="ve-cc-row ve-cc-row-compact">
                  <div class="ve-dir-seg">
                    <button id="directorCoordRelBtn" class="ve-dir-seg-btn is-active" type="button">0–1</button>
                    <button id="directorCoordPxBtn" class="ve-dir-seg-btn" type="button">px</button>
                  </div>
                  <div class="ve-cc-xy-pair ve-cc-xy-mini">
                    <label class="ve-cc-xy-box"><span>ΔX</span><input id="dirXoffset" type="number" step="1" /></label>
                    <label class="ve-cc-xy-box"><span>ΔY</span><input id="dirYoffset" type="number" step="1" /></label>
                  </div>
                </div>

                <!-- Rotation + Visual 360° Dial + < ◇ > -->
                <div class="ve-cc-row">
                  <span class="ve-cc-label" data-dir-i18n="stage.cc.rotation">${st("stage.cc.rotation")}</span>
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

                <!-- 6-Way Align + Flip Icon Toolbar (CapCut signature bar) -->
                <div class="ve-cc-align-bar" id="directorAlignBar">
                  <button type="button" class="ve-cc-align-btn" data-align="left" title="${esc(st("stage.cc.align_left"))}">
                    <svg viewBox="0 0 20 20"><path d="M3 3v14M6 6h9v3H6zM6 11h6v3H6z"/></svg>
                  </button>
                  <button type="button" class="ve-cc-align-btn" data-align="center-h" title="${esc(st("stage.cc.align_ch"))}">
                    <svg viewBox="0 0 20 20"><path d="M10 2v16M5 6h10v3H5zM7 11h6v3H7z"/></svg>
                  </button>
                  <button type="button" class="ve-cc-align-btn" data-align="right" title="${esc(st("stage.cc.align_right"))}">
                    <svg viewBox="0 0 20 20"><path d="M17 3v14M5 6h9v3H5zM8 11h6v3H8z"/></svg>
                  </button>
                  <button type="button" class="ve-cc-align-btn" data-align="top" title="${esc(st("stage.cc.align_top"))}">
                    <svg viewBox="0 0 20 20"><path d="M3 3h14M6 6v9h3V6zM11 6v6h3V6z"/></svg>
                  </button>
                  <button type="button" class="ve-cc-align-btn" data-align="center-v" title="${esc(st("stage.cc.align_cv"))}">
                    <svg viewBox="0 0 20 20"><path d="M2 10h16M6 5v10h3V5zM11 7v6h3V7z"/></svg>
                  </button>
                  <button type="button" class="ve-cc-align-btn" data-align="bottom" title="${esc(st("stage.cc.align_bottom"))}">
                    <svg viewBox="0 0 20 20"><path d="M3 17h14M6 5v9h3V5zM11 8v6h3V8z"/></svg>
                  </button>
                  <span class="ve-cc-align-sep"></span>
                  <button id="dirFlipHBtn" type="button" class="ve-cc-align-btn" title="${esc(st("stage.director.flip_h"))}">
                    <svg viewBox="0 0 20 20"><path d="M10 3v14M4 7l3 3-3 3V7zM16 7l-3 3 3 3V7z"/></svg>
                  </button>
                  <button id="dirFlipVBtn" type="button" class="ve-cc-align-btn" title="${esc(st("stage.cc.flip_v"))}">
                    <svg viewBox="0 0 20 20"><path d="M3 10h14M7 4l3 3 3-3H7zM7 16l3-3 3 3H7z"/></svg>
                  </button>
                </div>

                <!-- Quick Ren'Py Stage Presets & Collapsible Anchor -->
                <div class="ve-dir-preset-chips" id="directorPositionPresets">
                  <button type="button" data-pos-preset="left">left</button>
                  <button type="button" data-pos-preset="center">center</button>
                  <button type="button" data-pos-preset="right">right</button>
                  <button type="button" data-pos-preset="truecenter">truecenter</button>
                  <button type="button" data-pos-preset="offscreenleft">off-L</button>
                  <button type="button" data-pos-preset="offscreenright">off-R</button>
                </div>

                <details class="ve-cc-anchor-details">
                  <summary data-dir-i18n="stage.director.anchor">${st("stage.director.anchor")}</summary>
                  <div class="ve-dir-anchor-row">
                    <div id="directorAnchorGrid" class="ve-dir-anchor-grid"></div>
                    <div class="ve-dir-anchor-nums">
                      <label class="ve-dir-field"><span>xanchor</span><input id="dirXanchor" type="number" step="0.05" min="0" max="1" /></label>
                      <label class="ve-dir-field"><span>yanchor</span><input id="dirYanchor" type="number" step="0.05" min="0" max="1" /></label>
                    </div>
                  </div>
                </details>
              </section>

              <!-- Group 2: Blend & Opacity (Exact CapCut "混合" Section) -->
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
                  <span class="ve-cc-label" data-dir-i18n="stage.cc.opacity">${st("stage.cc.opacity")}</span>
                  <input id="dirAlphaSlider" class="ve-cc-slider" type="range" min="0" max="100" step="1" value="100" />
                  <div class="ve-cc-num-unit">
                    <input id="dirAlphaPct" type="number" min="0" max="100" step="1" value="100" />
                    <span>%</span>
                  </div>
                  ${buildKfWidgetHtml("data-kf-channel", "opacity")}
                </div>
                <input id="dirAlpha" type="number" step="0.05" min="0" max="1" class="ve-sr-only" tabindex="-1" />
              </section>
            </div>

            <!-- TAB 2: MASK / BLUR / 3D FX -->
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
                  <div class="ve-cc-num-unit">
                    <output id="dirBlurVal">0</output>
                    <span>px</span>
                  </div>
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
                <div class="ve-cc-group-head">
                  <strong data-dir-i18n="stage.cc.depth_group">${st("stage.cc.depth_group")}</strong>
                </div>
                <label class="ve-dir-field"><span>zpos (3D Camera Stage)</span><input id="dirZpos" type="number" step="10" /></label>
              </section>
            </div>

            <!-- TAB 3: COLOR GRADING (matrixcolor) -->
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
          </aside>
        </div>

        <footer class="ve-director-dock">
          <div class="ve-director-dock-bar">
            <div class="ve-dir-tabs" id="directorMotionTabs">
              <button type="button" class="ve-dir-tab is-active" data-motion-mode="channels" data-dir-i18n="stage.director.tab.channels">${st("stage.director.tab.channels")}</button>
              <button type="button" class="ve-dir-tab" data-motion-mode="preset" data-dir-i18n="stage.director.tab.presets">${st("stage.director.tab.presets")}</button>
              <button type="button" class="ve-dir-tab" data-motion-mode="keyframes" data-dir-i18n="stage.director.tab.keyframes">${st("stage.director.tab.keyframes")}</button>
              <button type="button" class="ve-dir-tab" data-motion-mode="none" data-dir-i18n="stage.director.tab.static">${st("stage.director.tab.static")}</button>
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
    };

    this._bindControls();
  }

  _bindControls() {
    this.backdropEl.querySelector("#directorBackBtn").addEventListener("click", () => this.close(true));
    this.backdropEl.querySelector("#directorDiscardBtn").addEventListener("click", () => this.close(false));
    this.backdropEl.querySelector("#directorApplyBtn").addEventListener("click", () => this.close(true));

    // Top inspector sub-tabs (Basic / Mask & Blur / Color)
    this.backdropEl.querySelectorAll("[data-insp-tab]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeInspectorTab = btn.dataset.inspTab;
        this._syncInspectorTabs();
      });
    });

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
        this.draftMotion.mode = "channels";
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

    // Coordinate mode toggle (Relative 0-1 vs Pixel)
    const relBtn = this.backdropEl.querySelector("#directorCoordRelBtn");
    const pxBtn = this.backdropEl.querySelector("#directorCoordPxBtn");
    relBtn.addEventListener("click", () => {
      const next = convertTransformCoordMode(this.draftTransform, "relative", this.viewport.stageW, this.viewport.stageH);
      this.draftTransform = { ...next, enabled: true };
      this._markActiveActorDirty();
      this._syncAllUi();
    });
    pxBtn.addEventListener("click", () => {
      const next = convertTransformCoordMode(this.draftTransform, "pixel", this.viewport.stageW, this.viewport.stageH);
      this.draftTransform = { ...next, enabled: true };
      this._markActiveActorDirty();
      this._syncAllUi();
    });

    // Position preset chips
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
        });
      });
    });

    // 6-Way Align Toolbar (CapCut exact ergonomics)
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
        this._patchActivePose(patch);
      });
    });

    // Flip H & Flip V
    this.backdropEl.querySelector("#dirFlipHBtn").addEventListener("click", () => {
      const cur = this._getActiveEditablePose();
      this._patchActivePose({ enabled: true, xzoom: roundFloat(-cur.xzoom, 3) });
    });
    this.backdropEl.querySelector("#dirFlipVBtn").addEventListener("click", () => {
      const cur = this._getActiveEditablePose();
      this._patchActivePose({ enabled: true, yzoom: roundFloat(-cur.yzoom, 3) });
    });

    // Group Reset buttons (`↺`)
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
          });
        } else if (g === "blend") {
          this.blendSectionEnabled = true;
          this._patchActivePose({ enabled: true, blend: "normal", alpha: 1.0 });
        } else if (g === "blur") {
          this._patchActivePose({ enabled: true, blur: 0 });
        } else if (g === "crop") {
          this._patchActivePose({ enabled: true, crop: null });
        } else if (g === "color") {
          this._patchActivePose({ enabled: true, matrixcolor: { ...DEFAULT_MATRIX_COLOR } });
        }
      });
    });

    // CapCut Per-Channel & Per-Group `< ◇ >` Keyframe Controls!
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

    // Uniform Scale Switch
    this.uniformScaleToggle.addEventListener("change", () => {
      this.uniformScale = this.uniformScaleToggle.checked;
      this.nonUniformScaleWrap.classList.toggle("hidden", this.uniformScale);
      if (this.uniformScale) {
        const cur = this._getActiveEditablePose();
        const sx = cur.xzoom < 0 ? -1 : 1;
        const sy = cur.yzoom < 0 ? -1 : 1;
        this._patchActivePose({ enabled: true, xzoom: sx, yzoom: sy });
      }
    });

    // Scale slider & % input (synced to zoom!)
    const applyZoomPct = (pct) => {
      const z = roundFloat(clamp((Number(pct) || 100) / 100, 0.05, 8), 3);
      this._patchActivePose({ enabled: true, zoom: z });
    };
    this.inputs.zoomSlider.addEventListener("input", () => applyZoomPct(this.inputs.zoomSlider.value));
    this.inputs.zoomPct.addEventListener("input", () => applyZoomPct(this.inputs.zoomPct.value));
    this.inputs.zoom.addEventListener("input", () => {
      const v = Number(this.inputs.zoom.value);
      if (Number.isFinite(v)) this._patchActivePose({ enabled: true, zoom: clamp(v, 0.05, 8) });
    });

    // Non-uniform X / Y scale sliders & % inputs
    const applyAxisZoomPct = (axis, pct) => {
      const cur = this._getActiveEditablePose();
      const sign = cur[axis] < 0 ? -1 : 1;
      const raw = Number(pct);
      if (!Number.isFinite(raw)) return;
      const factor = raw < 0 ? roundFloat(clamp(raw / 100, -8, -0.05), 3) : roundFloat(sign * clamp(Math.abs(raw) / 100, 0.05, 8), 3);
      this._patchActivePose({ enabled: true, [axis]: factor });
    };
    this.inputs.xzoomSlider.addEventListener("input", () => applyAxisZoomPct("xzoom", this.inputs.xzoomSlider.value));
    this.inputs.xzoomPct.addEventListener("input", () => applyAxisZoomPct("xzoom", this.inputs.xzoomPct.value));
    this.inputs.yzoomSlider.addEventListener("input", () => applyAxisZoomPct("yzoom", this.inputs.yzoomSlider.value));
    this.inputs.yzoomPct.addEventListener("input", () => applyAxisZoomPct("yzoom", this.inputs.yzoomPct.value));

    // Blend & Opacity % slider
    this.blendEnableToggle.addEventListener("change", () => {
      this.blendSectionEnabled = this.blendEnableToggle.checked;
      if (!this.blendSectionEnabled) {
        this._patchActivePose({ enabled: true, blend: "normal", alpha: 1.0 });
      }
    });
    this.inputs.blend.addEventListener("change", () => {
      this.blendSectionEnabled = true;
      this.blendEnableToggle.checked = true;
      this._patchActivePose({ enabled: true, blend: normalizeBlendMode(this.inputs.blend.value) });
    });
    const applyAlphaPct = (pct) => {
      const a = roundFloat(clamp((Number(pct) || 0) / 100, 0, 1), 3);
      this.blendSectionEnabled = true;
      this.blendEnableToggle.checked = true;
      this._patchActivePose({ enabled: true, alpha: a });
    };
    this.inputs.alphaSlider.addEventListener("input", () => applyAlphaPct(this.inputs.alphaSlider.value));
    this.inputs.alphaPct.addEventListener("input", () => applyAlphaPct(this.inputs.alphaPct.value));
    this.inputs.alpha.addEventListener("input", () => {
      const v = Number(this.inputs.alpha.value);
      if (Number.isFinite(v)) this._patchActivePose({ enabled: true, alpha: clamp(v, 0, 1) });
    });

    // Interactive 360° Rotation Dial!
    this._bindRotationDial();

    // Anchor 9-point grid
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
        });
      });
    });

    // Direct numeric inputs
    const numericKeys = ["xpos", "ypos", "xoffset", "yoffset", "xzoom", "yzoom", "rotate", "zpos", "xanchor", "yanchor"];
    numericKeys.forEach((key) => {
      this.inputs[key].addEventListener("input", () => {
        const val = Number(this.inputs[key].value);
        if (!Number.isFinite(val)) return;
        this._patchActivePose({ enabled: true, [key]: val });
      });
    });

    // Blur & Cut-in Crop controls
    this.inputs.blur.addEventListener("input", () => {
      const val = roundFloat(clamp(Number(this.inputs.blur.value) || 0, 0, 100), 1);
      this.inputs.blurVal.textContent = `${val}`;
      this._patchActivePose({ enabled: true, blur: val });
    });

    const applyCropInputs = () => {
      const nextCrop = normalizeStageCrop({
        x: Number(this.inputs.cropX.value) || 0,
        y: Number(this.inputs.cropY.value) || 0,
        w: Number(this.inputs.cropW.value) || 1,
        h: Number(this.inputs.cropH.value) || 1,
      });
      this._patchActivePose({ enabled: true, crop: nextCrop });
    };
    ["cropX", "cropY", "cropW", "cropH"].forEach((k) => {
      this.inputs[k].addEventListener("input", applyCropInputs);
    });
    this.backdropEl.querySelector("#dirCropFullBtn").addEventListener("click", () => {
      this._patchActivePose({ enabled: true, crop: null });
    });
    this.backdropEl.querySelector("#dirCropCutinBtn").addEventListener("click", () => {
      this._patchActivePose({ enabled: true, crop: { x: 0, y: 0.14, w: 1, h: 0.42 } });
    });
    this.backdropEl.querySelector("#dirCropPortraitBtn").addEventListener("click", () => {
      this._patchActivePose({ enabled: true, crop: { x: 0, y: 0, w: 1, h: 0.55 } });
    });

    // Color mood presets & sliders
    const colorPresetsEl = this.backdropEl.querySelector("#directorColorPresets");
    colorPresetsEl.innerHTML = COLOR_MOOD_PRESETS.map((c) => (
      `<button type="button" data-color-preset="${c.id}">${esc(this._pickLabel(c))}</button>`
    )).join("");
    colorPresetsEl.querySelectorAll("[data-color-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = COLOR_MOOD_PRESETS.find((c) => c.id === btn.dataset.colorPreset);
        if (!preset) return;
        this._patchActivePose({ enabled: true, matrixcolor: { ...preset.mc } });
      });
    });

    const syncMcFromSliders = () => {
      const mc = normalizeMatrixColor({
        brightness: Number(this.inputs.mcBright.value),
        saturation: Number(this.inputs.mcSat.value),
        contrast: Number(this.inputs.mcContrast.value),
        sepia: Number(this.inputs.mcSepia.value),
        tint: this.inputs.mcTint.value,
      });
      this._patchActivePose({ enabled: true, matrixcolor: mc });
    };
    ["mcBright", "mcSat", "mcContrast", "mcSepia", "mcTint"].forEach((key) => {
      this.inputs[key].addEventListener("input", syncMcFromSliders);
    });

    // Motion mode tabs
    this.backdropEl.querySelectorAll("[data-motion-mode]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const nextMode = btn.dataset.motionMode;
        this.viewport.stopPlayback();
        this.isPlaying = false;
        this._syncPlayButton();

        if (nextMode === "channels" && this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length && !hasAnyChannelKeyframes(this.draftMotion)) {
          this.draftMotion.channels = convertKeyframesToChannels(this.draftMotion.keyframes, this.draftTransform);
        }

        this.draftMotion.mode = nextMode;
        if (nextMode === "preset" && !this.draftMotion.presetId) {
          this.draftMotion.presetId = this.isCamera ? "cam_zoom_in" : "slide_left_in";
          const preset = getMotionPresetById(this.draftMotion.presetId);
          if (preset) {
            this.draftMotion.presetDuration = preset.defaultDuration;
            this.draftMotion.presetWarper = preset.defaultWarper;
          }
        }
        if (nextMode === "keyframes" && !this.draftMotion.keyframes.length) {
          this.draftMotion.keyframes = [
            createKeyframe(0, {
              duration: 0.5,
              warper: "easeout_quad",
              props: {
                xpos: this.draftTransform.xpos,
                ypos: this.draftTransform.ypos,
                zoom: this.draftTransform.zoom,
                alpha: this.draftTransform.alpha,
              },
            }),
          ];
          this.activeTrackId = "main";
          this.selectedKeyframeIndex = 0;
        }
        if (nextMode !== "channels" && nextMode !== "keyframes") {
          this.choreographyMode = false;
          this.choreoBtn.classList.remove("is-active");
        }
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    // Export mode & save reusable transform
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
      this._markActiveActorDirty();
      this._syncAtlPreview();
    });
  }

  _bindRotationDial() {
    if (!this.rotateDialEl) return;
    const updateFromPointer = (ev) => {
      const rect = this.rotateDialEl.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      let deg = (Math.atan2(ev.clientY - cy, ev.clientX - cx) * 180) / Math.PI;
      if (ev.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      }
      deg = roundFloat(deg, 1);
      this._patchActivePose({ enabled: true, rotate: deg });
    };
    this.rotateDialEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      updateFromPointer(e);
      const onMove = (ev) => updateFromPointer(ev);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    this.rotateDialEl.addEventListener("dblclick", () => {
      this._patchActivePose({ enabled: true, rotate: 0 });
    });
  }

  _bindGlobalKeys() {
    window.addEventListener("keydown", (event) => {
      if (!this.isOpen) return;
      const tag = document.activeElement?.tagName;
      const isTyping = tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
      if (event.key === "Escape") {
        event.preventDefault();
        this.close(false);
        return;
      }
      if (event.key === " " && !isTyping) {
        event.preventDefault();
        this.togglePlayback();
        return;
      }
      if (!isTyping && ["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight"].includes(event.key)) {
        event.preventDefault();
        const step = event.shiftKey ? 10 : 1;
        const dx = event.key === "ArrowLeft" ? -step : event.key === "ArrowRight" ? step : 0;
        const dy = event.key === "ArrowUp" ? -step : event.key === "ArrowDown" ? step : 0;
        const cur = this._getActiveEditablePose();
        this._patchActivePose({
          enabled: true,
          xoffset: cur.xoffset + dx,
          yoffset: cur.yoffset + dy,
        });
      }
    });

    window.addEventListener("click", (e) => {
      if (!this.isOpen) return;
      if (!e.target.closest(".ve-dir-pop-anchor")) {
        this.backdropEl.querySelectorAll(".ve-dir-popover").forEach((el) => el.classList.add("hidden"));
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
    this.selectedChannelId = null;
    this.selectedChannelKfId = null;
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

    // Default to CapCut per-property Channels dock if static so user immediately sees ruler + playhead + `< ◇ >` workflow
    if (this.draftMotion.mode === "none") {
      this.draftMotion.mode = "channels";
    }
    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length) {
      this.selectedKeyframeIndex = this.draftMotion.keyframes.length - 1;
    }
    this.uniformScale = Math.abs(Math.abs(this.draftTransform.xzoom) - Math.abs(this.draftTransform.yzoom)) < 0.005;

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
    this.selectedChannelId = null;
    this.selectedChannelKfId = null;
    this.playheadTime = 0;
    this.choreographyMode = false;
    this.choreoBtn.classList.remove("is-active");
    this.choreoBtn.classList.add("hidden");
    this.actorDrafts.clear();

    this.draftTransform = normalizeStageTransform(def.stageTransform || { enabled: true }, this.isCamera ? "truecenter" : "center");
    this.draftTransform.enabled = true;
    this.draftMotion = normalizeStageMotion(def.stageMotion);
    if (this.draftMotion.mode === "none") {
      this.draftMotion.mode = "channels";
    }
    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length) {
      this.selectedKeyframeIndex = this.draftMotion.keyframes.length - 1;
    }
    this.uniformScale = Math.abs(Math.abs(this.draftTransform.xzoom) - Math.abs(this.draftTransform.yzoom)) < 0.005;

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
    this.backdropEl.querySelectorAll("[data-blend-opt]").forEach((opt) => {
      const item = BLEND_MODE_META.find((b) => b.id === opt.dataset.blendOpt);
      if (item) {
        opt.textContent = this._pickLabel(item);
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

  _getDefaultPresetName() {
    if (this.isCamera) return "truecenter";
    if (this.activeTargetKey === "__background__") return "topleft";
    return "center";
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
      if (this.draftMotion.mode === "none") {
        this.draftMotion.mode = "channels";
      }
      this.activeTrackId = "main";
      this.selectedChannelId = null;
      this.selectedChannelKfId = null;
      this.selectedKeyframeIndex = this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length
        ? this.draftMotion.keyframes.length - 1
        : -1;
      this.uniformScale = Math.abs(Math.abs(this.draftTransform.xzoom) - Math.abs(this.draftTransform.yzoom)) < 0.005;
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
    if (this.draftMotion.mode === "channels" && hasAnyChannelKeyframes(this.draftMotion)) {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      return normalizeStageTransform(
        evaluateMotionAtTime(compiled, this.draftTransform, this.playheadTime),
        this._getDefaultPresetName(),
      );
    }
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

  // Ensure channels mode is active (migrating legacy keyframes seamlessly if user clicks `< ◇ >`)
  _ensureChannelsMode() {
    if (this.draftMotion.mode === "keyframes" && this.draftMotion.keyframes.length && !hasAnyChannelKeyframes(this.draftMotion)) {
      this.draftMotion.channels = convertKeyframesToChannels(this.draftMotion.keyframes, this.draftTransform);
    }
    this.draftMotion.mode = "channels";
  }

  _toggleChannelKfAtPlayhead(channelId) {
    this.viewport.stopPlayback();
    this.isPlaying = false;
    this._ensureChannelsMode();
    const existing = findChannelKeyframeAtTime(this.draftMotion, channelId, this.playheadTime, 0.03);
    if (existing) {
      removeChannelKeyframe(this.draftMotion, channelId, existing.kf.id);
      if (this.selectedChannelKfId === existing.kf.id) {
        this.selectedChannelKfId = null;
      }
    } else {
      const curPose = this._getActiveEditablePose();
      const created = upsertChannelKeyframe(this.draftMotion, channelId, this.playheadTime, curPose);
      this.draftTransform.enabled = true;
      this.selectedChannelId = channelId;
      this.selectedChannelKfId = created?.id || null;
    }
    this._markActiveActorDirty();
    this._syncAllUi();
  }

  _toggleGroupKfAtPlayhead(channelIds) {
    this.viewport.stopPlayback();
    this.isPlaying = false;
    this._ensureChannelsMode();
    const allHave = channelIds.every((cid) => Boolean(findChannelKeyframeAtTime(this.draftMotion, cid, this.playheadTime, 0.03)));
    const curPose = this._getActiveEditablePose();
    if (allHave) {
      channelIds.forEach((cid) => removeChannelKeyframe(this.draftMotion, cid, this.playheadTime));
    } else {
      channelIds.forEach((cid) => {
        const created = upsertChannelKeyframe(this.draftMotion, cid, this.playheadTime, curPose);
        if (created) {
          this.selectedChannelId = cid;
          this.selectedChannelKfId = created.id;
        }
      });
      this.draftTransform.enabled = true;
    }
    this._markActiveActorDirty();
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
    this._syncMotionTabsAndDock();
    this._syncInspectorFields();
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
    this._syncMotionTabsAndDock();
    this._syncInspectorFields();
  }

  _patchActivePose(patch) {
    this.viewport.stopPlayback();
    this.isPlaying = false;

    const touchedChannels = new Set();
    Object.keys(patch).forEach((k) => {
      if (PROP_TO_CHANNEL[k]) touchedChannels.add(PROP_TO_CHANNEL[k]);
    });

    if (this.draftMotion.mode === "channels") {
      // Auto-keyframe any channel that ALREADY has >= 1 keyframe!
      const curPose = this._getActiveEditablePose();
      const nextPose = normalizeStageTransform({
        ...curPose,
        ...patch,
        crop: patch.crop !== undefined ? (patch.crop === null ? null : normalizeStageCrop(patch.crop)) : curPose.crop,
        matrixcolor: patch.matrixcolor ? normalizeMatrixColor(patch.matrixcolor) : curPose.matrixcolor,
      }, this._getDefaultPresetName());

      let updatedAnyChannel = false;
      touchedChannels.forEach((cid) => {
        const list = this.draftMotion.channels?.[cid] || [];
        if (list.length > 0) {
          const kf = upsertChannelKeyframe(this.draftMotion, cid, this.playheadTime, nextPose);
          this.selectedChannelId = cid;
          if (kf) this.selectedChannelKfId = kf.id;
          updatedAnyChannel = true;
        }
      });

      // Always keep base transform updated for non-keyframed channels & static props (blend, anchor, coordMode, zpos)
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
      if (updatedAnyChannel) {
        this._syncMotionTabsAndDock();
      }
      this._syncMotionPathOverlay();
      this._syncOnionSkin();
      this._syncAtlPreview();
      return;
    }

    if (this._isEditingSelectedKeyframe()) {
      const kfs = this._getActiveKeyframesList();
      const kf = kfs[this.selectedKeyframeIndex];
      const nextProps = { ...(kf.props || {}) };
      Object.entries(patch).forEach(([k, v]) => {
        if (k === "enabled" || k === "coordMode" || k === "blend") return;
        if (k === "matrixcolor") nextProps[k] = normalizeMatrixColor(v);
        else if (k === "crop") nextProps[k] = v === null ? null : normalizeStageCrop(v);
        else nextProps[k] = v;
      });
      kf.props = nextProps;
      if (patch.coordMode) this.draftTransform.coordMode = patch.coordMode;
      if (patch.blend !== undefined) this.draftTransform.blend = normalizeBlendMode(patch.blend);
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
    if (this.draftMotion.mode === "channels") {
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
      // Apply directly without re-rendering heavy DOM on every mousemove; full sync on commit
      let touchedChannel = false;
      Object.keys(patch).forEach((k) => {
        const cid = PROP_TO_CHANNEL[k];
        if (cid && (this.draftMotion.channels?.[cid]?.length > 0)) {
          const kf = upsertChannelKeyframe(this.draftMotion, cid, this.playheadTime, nextTransform);
          this.selectedChannelId = cid;
          if (kf) this.selectedChannelKfId = kf.id;
          touchedChannel = true;
        }
      });
      if (!touchedChannel || this.playheadTime <= 0.01) {
        this.draftTransform = normalizeStageTransform({ ...this.draftTransform, ...patch, enabled: true }, this._getDefaultPresetName());
      } else {
        this.draftTransform.enabled = true;
      }
      this._markActiveActorDirty();
      this._syncInspectorFields();
      this._syncMotionPathOverlay();
      if (isCommit) {
        this._syncOnionSkin();
        this._syncMotionTabsAndDock();
        this._syncAtlPreview();
      }
      return;
    }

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
    if (isCommit) {
      this._syncOnionSkin();
      this._syncMotionTabsAndDock();
      this._syncAtlPreview();
    }
  }

  _handleMotionKnotDrag(kfIdx, stagePt, isCommit) {
    let targetKf = null;
    if (this.draftMotion.mode === "channels") {
      const posKfs = this.draftMotion.channels?.position || [];
      targetKf = posKfs[kfIdx] || null;
    } else if (this.draftMotion.mode === "keyframes") {
      const kfs = this._getActiveKeyframesList();
      targetKf = kfs[kfIdx] || null;
    }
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
      this._syncMotionTabsAndDock();
      this._syncAtlPreview();
    }
  }

  _syncAllUi() {
    this._syncInspectorTabs();
    this._syncLayersList();
    this._syncStagePreview();
    this._syncInspectorFields();
    this._syncMotionTabsAndDock();
    this._syncMotionPathOverlay();
    this._syncOnionSkin();
    this._syncAtlPreview();
  }

  _syncInspectorTabs() {
    this.backdropEl.querySelectorAll("[data-insp-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.inspTab === this.activeInspectorTab);
    });
    this.backdropEl.querySelectorAll("[data-insp-panel]").forEach((panel) => {
      panel.classList.toggle("hidden", panel.dataset.inspPanel !== this.activeInspectorTab);
    });
  }

  _syncLayersList() {
    if (!this.snapshot) return;
    const rows = [];
    const camNodeId = this.snapshot.camera?.nodeId || "";
    const camDirty = camNodeId && this.actorDrafts.get(camNodeId)?.dirty;
    rows.push({
      label: `Camera${camDirty ? " •" : ""}`,
      active: this.activeTargetKey === "__camera__",
      nodeId: camNodeId,
    });
    (this.snapshot.sprites || []).forEach((s) => {
      const d = s.nodeId && this.actorDrafts.get(s.nodeId)?.dirty;
      rows.push({
        label: `${s.name || s.key}${d ? " •" : ""}`,
        active: this.activeTargetKey === s.key,
        nodeId: s.nodeId || "",
      });
    });
    if (this.snapshot.background) {
      const bgId = this.snapshot.background.nodeId || "";
      const d = bgId && this.actorDrafts.get(bgId)?.dirty;
      rows.push({
        label: `${this.snapshot.background.name || "BG"}${d ? " •" : ""}`,
        active: this.activeTargetKey === "__background__",
        nodeId: bgId,
      });
    }

    this.layersListEl.innerHTML = rows.map((r) => {
      const canSwitch = this.mode === "node" && Boolean(r.nodeId) && !`${r.nodeId}`.startsWith("__") && !r.active;
      return `
        <button type="button" class="ve-cc-layer-pill ${r.active ? "is-active" : ""}" ${canSwitch ? `data-layer-node-id="${esc(r.nodeId)}"` : ""}>
          ${esc(r.label)}
        </button>
      `;
    }).join("");

    this.layersListEl.querySelectorAll("[data-layer-node-id]").forEach((el) => {
      el.addEventListener("click", () => this._handleSwitchToLayerNode(el.dataset.layerNodeId));
    });
  }

  _syncStagePreview() {
    if (!this.activeTargetKey) return;
    if (this.choreographyMode && this.mode === "node") {
      this.actorDrafts.forEach((actor) => {
        if (actor.nodeId === this.targetNodeId) return;
        const comp = compileStageMotion(actor.stageMotion, actor.stageTransform);
        const pose = evaluateMotionAtTime(comp, actor.stageTransform, this.playheadTime);
        this.viewport.activeOverrides.set(actor.targetKey, pose);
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

    // Scale % & Uniform Scale sync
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

    // Rotation & 360° Dial hand
    const rot = roundFloat(pose.rotate, 1);
    this.inputs.rotate.value = `${rot}`;
    if (this.rotateDialHandEl) {
      const rad = (rot * Math.PI) / 180;
      const x2 = 16 + Math.cos(rad) * 12;
      const y2 = 16 + Math.sin(rad) * 12;
      this.rotateDialHandEl.setAttribute("x2", `${x2.toFixed(2)}`);
      this.rotateDialHandEl.setAttribute("y2", `${y2.toFixed(2)}`);
    }

    // Flip button highlights
    this.backdropEl.querySelector("#dirFlipHBtn")?.classList.toggle("is-active", pose.xzoom < 0);
    this.backdropEl.querySelector("#dirFlipVBtn")?.classList.toggle("is-active", pose.yzoom < 0);

    // Blend & Opacity %
    const alphaPct = Math.round(pose.alpha * 100);
    this.inputs.alpha.value = `${roundFloat(pose.alpha, 3)}`;
    this.inputs.alphaSlider.value = `${clamp(alphaPct, 0, 100)}`;
    this.inputs.alphaPct.value = `${alphaPct}`;
    this.inputs.blend.value = normalizeBlendMode(this.draftTransform.blend);

    this.inputs.zpos.value = `${Math.round(pose.zpos)}`;
    this.inputs.xanchor.value = `${roundFloat(pose.xanchor, 2)}`;
    this.inputs.yanchor.value = `${roundFloat(pose.yanchor, 2)}`;

    // Blur & Crop
    this.inputs.blur.value = `${roundFloat(pose.blur || 0, 1)}`;
    this.inputs.blurVal.textContent = `${roundFloat(pose.blur || 0, 1)}`;
    const c = pose.crop || { x: 0, y: 0, w: 1, h: 1 };
    this.inputs.cropX.value = `${roundFloat(c.x, 3)}`;
    this.inputs.cropY.value = `${roundFloat(c.y, 3)}`;
    this.inputs.cropW.value = `${roundFloat(c.w, 3)}`;
    this.inputs.cropH.value = `${roundFloat(c.h, 3)}`;

    // Anchor 9-grid
    this.backdropEl.querySelectorAll(".ve-dir-anchor-cell").forEach((btn) => {
      const ax = Number(btn.dataset.ax);
      const ay = Number(btn.dataset.ay);
      btn.classList.toggle("is-active", Math.abs(pose.xanchor - ax) < 0.04 && Math.abs(pose.yanchor - ay) < 0.04);
    });

    // MatrixColor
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

    // Sync EVERY CapCut `< ◇ >` Keyframe Widget state!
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
    if (!this.showOnionSkin || this.isCamera || (this.draftMotion.mode !== "keyframes" && this.draftMotion.mode !== "channels")) {
      this.viewport.setOnionSkin(null);
      return;
    }
    const item = this._findActiveSnapshotObject();
    if (!item) {
      this.viewport.setOnionSkin(null);
      return;
    }
    const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
    const ghosts = [];

    if (this.draftMotion.mode === "channels" && compiled.totalDuration > 0) {
      const prevT = Math.max(0, roundFloat(this.playheadTime - 0.25, 2));
      const nextT = Math.min(compiled.totalDuration, roundFloat(this.playheadTime + 0.25, 2));
      if (this.playheadTime > 0.05) {
        ghosts.push({ kind: "prev", pose: evaluateMotionAtTime(compiled, this.draftTransform, prevT), opacity: 0.34 });
      }
      if (nextT > this.playheadTime + 0.05) {
        ghosts.push({ kind: "next", pose: evaluateMotionAtTime(compiled, this.draftTransform, nextT), opacity: 0.24 });
      }
      this.viewport.setOnionSkin(ghosts.length ? { item, ghosts } : null);
      return;
    }

    const trk = this._getActiveTrack();
    const segs = (trk
      ? (compiled.parallelTracks || []).find((ct) => ct.id === trk.id)?.segments || []
      : compiled.segments).filter((s) => s.kind !== "pause");

    if (this.selectedKeyframeIndex === -1) {
      if (segs[0]?.to) ghosts.push({ kind: "next", pose: segs[0].to, opacity: 0.28 });
    } else if (this.selectedKeyframeIndex >= 0) {
      const prevPose = this.selectedKeyframeIndex === 0 ? this.draftTransform : segs[this.selectedKeyframeIndex - 1]?.to;
      const nextPose = segs[this.selectedKeyframeIndex + 1]?.to;
      if (prevPose) ghosts.push({ kind: "prev", pose: prevPose, opacity: 0.34 });
      if (nextPose) ghosts.push({ kind: "next", pose: nextPose, opacity: 0.24 });
    }
    this.viewport.setOnionSkin(ghosts.length ? { item, ghosts } : null);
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

    if (this.draftMotion.mode === "channels") {
      const posKfs = this.draftMotion.channels?.position || [];
      if (posKfs.length < 2) {
        this.viewport.setMotionPath(null);
        return;
      }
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
      return;
    }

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

    if (this.draftMotion.mode === "channels" && !this.choreographyMode) {
      this._renderChannelsDock(compiled, payloads, totalDur);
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
            <button id="dirConvertChannelsBtn" class="primary ve-dir-mini-btn" type="button">${esc(st("stage.cc.convert_channels"))}</button>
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

    this.motionBodyEl.querySelector("#dirConvertChannelsBtn").addEventListener("click", () => {
      const compiled = compileStageMotion(this.draftMotion, this.draftTransform);
      this.draftMotion.channels = convertKeyframesToChannels(compiled.keyframes, this.draftTransform);
      this.draftMotion.mode = "channels";
      this.draftMotion.repeat = compiled.mainRepeat;
      this._markActiveActorDirty();
      this._syncAllUi();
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

  _formatChannelKfValueTip(channelId, kf) {
    const p = kf.props || {};
    if (channelId === "scale") return `${Math.round((p.zoom ?? 1) * 100)}%`;
    if (channelId === "opacity") return `${Math.round((p.alpha ?? 1) * 100)}%`;
    if (channelId === "rotate") return `${roundFloat(p.rotate ?? 0, 1)}°`;
    if (channelId === "blur") return `${roundFloat(p.blur ?? 0, 1)}px`;
    if (channelId === "position") return `(${roundFloat(p.xpos ?? 0, 2)}, ${roundFloat(p.ypos ?? 0, 2)})`;
    return `${kf.time.toFixed(2)}s`;
  }

  _renderChannelsDock(compiled, payloads, maxDuration) {
    this.rulerMaxSec = Math.max(2.0, Math.ceil((Math.max(maxDuration, this.playheadTime, 0.8) + 0.5) * 2) / 2);
    const playheadPct = clamp((this.playheadTime / this.rulerMaxSec) * 100, 0, 100);

    const activeRepeatInfinite = this.draftMotion.repeat;
    const activeRepeatCount = this.draftMotion.repeatCount || 0;
    const loopMode = activeRepeatInfinite ? "infinite" : (activeRepeatCount > 0 ? "count" : "none");

    const parallelTemplatesHtml = PARALLEL_TRACK_TEMPLATES.map((tpl) => `
      <button type="button" class="ve-dir-pop-item" data-add-parallel="${tpl.id}">${esc(this._pickLabel(tpl))}</button>
    `).join("");

    // Resolve currently selected channel keyframe (if any)
    let selectedChDef = null;
    let selectedChKf = null;
    if (this.selectedChannelId && this.selectedChannelKfId) {
      const list = this.draftMotion.channels?.[this.selectedChannelId] || [];
      const found = list.find((k) => k.id === this.selectedChannelKfId);
      if (found) {
        selectedChDef = getChannelDef(this.selectedChannelId);
        selectedChKf = found;
      }
    }

    const activeChannels = CHANNEL_DEFS.filter((def) => (this.draftMotion.channels?.[def.id]?.length || 0) > 0);
    let lanesHtml = "";

    activeChannels.forEach((def) => {
      const list = this.draftMotion.channels[def.id] || [];
      const isSelectedLane = this.selectedChannelId === def.id;
      const segsHtml = [];
      for (let i = 1; i < list.length; i += 1) {
        const leftPct = Math.min(100, (list[i - 1].time / this.rulerMaxSec) * 100);
        const rightPct = Math.min(100, (list[i].time / this.rulerMaxSec) * 100);
        const widthPct = Math.max(0, rightPct - leftPct);
        segsHtml.push(`<div class="ve-tl-seg-bar ${list[i].knot ? "is-curved" : ""}" style="left:${leftPct.toFixed(2)}%;width:${widthPct.toFixed(2)}%"></div>`);
      }
      const dotsHtml = list.map((kf, idx) => {
        const pct = Math.min(100, (kf.time / this.rulerMaxSec) * 100);
        const isAct = isSelectedLane && this.selectedChannelKfId === kf.id;
        const tip = `${this._pickLabel(def)} ${this._formatChannelKfValueTip(def.id, kf)} @ ${kf.time.toFixed(2)}s`;
        return `
          <button type="button" class="ve-kf-diamond ve-kf-ch-diamond ${isAct ? "is-active" : ""} ${kf.knot ? "has-knot" : ""}"
            style="left:${pct.toFixed(2)}%"
            data-ch-id="${def.id}"
            data-ch-kf-id="${esc(kf.id)}"
            data-ch-kf-idx="${idx}"
            title="${esc(tip)}">
            <span></span>
          </button>
        `;
      }).join("");

      lanesHtml += `
        <div class="ve-tl-lane ${isSelectedLane ? "is-active-lane" : ""}">
          <div class="ve-tl-lane-label">
            <button type="button" class="ve-tl-lane-select" data-focus-channel="${def.id}">
              <strong>${esc(this._pickLabel(def))}</strong>
              <span>${list.length}◇</span>
            </button>
            <button type="button" class="ve-tl-lane-icon" data-ch-add-now="${def.id}" title="${esc(st("stage.kf.toggle"))}">+</button>
            <button type="button" class="ve-tl-lane-icon is-danger" data-ch-clear="${def.id}" title="${esc(st("stage.cc.clear_channel"))}">×</button>
          </div>
          <div class="ve-tl-lane-track" data-ch-lane-track="${def.id}">
            <div class="ve-dir-kf-rail"></div>
            ${segsHtml.join("")}
            ${dotsHtml}
          </div>
        </div>
      `;
    });

    // Also render any added parallel template tracks cleanly below channels
    (this.draftMotion.parallelTracks || []).forEach((trk) => {
      const loopTag = trk.repeat ? "∞" : (trk.repeatCount > 0 ? `×${trk.repeatCount}` : "");
      lanesHtml += `
        <div class="ve-tl-lane ${trk.enabled ? "" : "is-muted"}">
          <div class="ve-tl-lane-label">
            <span class="ve-tl-lane-select"><strong>${esc(trk.name)}</strong><span>${trk.keyframes.length}kf ${loopTag}</span></span>
            <button type="button" class="ve-tl-lane-icon" data-toggle-track="${esc(trk.id)}">${trk.enabled ? "●" : "○"}</button>
            <button type="button" class="ve-tl-lane-icon is-danger" data-del-track="${esc(trk.id)}">×</button>
          </div>
          <div class="ve-tl-lane-track">
            <div class="ve-dir-kf-rail"></div>
            ${this._buildDiamondsHtml(trk.keyframes, trk.id, this.rulerMaxSec, { showStart: false, isActiveTrack: false })}
          </div>
        </div>
      `;
    });

    if (!lanesHtml) {
      lanesHtml = `
        <div class="ve-tl-empty-channel-hint">
          <span>${esc(st("stage.cc.empty_channels_hint"))}</span>
        </div>
      `;
    }

    const activeWarper = selectedChKf?.warper || "easeout_quad";
    const warperOpts = WARPER_LIST.map((w) => (
      `<option value="${w}" ${activeWarper === w ? "selected" : ""}>${w}</option>`
    )).join("");
    const warperCurveCardsHtml = WARPER_LIST.map((w) => `
      <button type="button" class="ve-curve-card ${activeWarper === w ? "is-active" : ""}" data-pick-ch-warper="${w}">
        <svg viewBox="0 0 64 34" aria-hidden="true">
          <line class="ve-curve-ref" x1="4" y1="30" x2="60" y2="4" />
          <path class="ve-curve-path" d="${sampleWarperSvgPath(w, 64, 34, 4, 20)}" />
        </svg>
        <span>${w}</span>
      </button>
    `).join("");

    this.motionBodyEl.innerHTML = `
      <div class="ve-dir-kf-layout">
        <div class="ve-dir-kf-toolbar">
          <button id="dirChKeyAllBtn" class="primary ve-dir-mini-btn" type="button">${esc(st("stage.cc.key_all_now"))}</button>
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
          <input id="dirRepeatCountInput" class="ve-dir-count-input ${loopMode === "count" ? "" : "hidden"}" type="number" min="1" max="99" step="1" value="${activeRepeatCount || 2}" />
          <span class="ve-cc-auto-badge" title="${esc(st("stage.cc.auto_kf_tip"))}">● ${esc(st("stage.cc.auto_kf"))}</span>
          <input id="dirKfScrubber" class="ve-dir-scrubber" type="range" min="0" max="${this.rulerMaxSec}" step="0.01" value="${this.playheadTime}" />
        </div>

        <div class="ve-tl-shell">
          <div class="ve-tl-ruler-row">
            <div class="ve-tl-ruler-corner">${esc(st("stage.cc.channels_label"))}</div>
            <div id="dirTimelineRuler" class="ve-tl-ruler" title="Click or drag to move Playhead">
              ${this._buildRulerTicksHtml(this.rulerMaxSec)}
            </div>
          </div>
          <div class="ve-tl-lanes-wrap">
            ${lanesHtml}
            <div id="dirPlayhead" class="ve-tl-playhead" style="left:calc(168px + (100% - 168px) * ${(playheadPct / 100).toFixed(4)})"></div>
          </div>
        </div>

        ${selectedChKf && selectedChDef ? `
          <div class="ve-dir-kf-editor">
            <span class="ve-dir-kf-badge">${esc(this._pickLabel(selectedChDef))} · ${this._formatChannelKfValueTip(selectedChDef.id, selectedChKf)}</span>
            <label class="ve-dir-field-inline"><span>${esc(st("stage.cc.kf_time"))}</span><input id="dirChKfTime" type="number" step="0.05" min="0" value="${selectedChKf.time}" /></label>
            <label class="ve-dir-field-inline">
              <span>Warper</span>
              <select id="dirChKfWarper" class="ve-dir-select">${warperOpts}</select>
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
            ${selectedChKf.knot ? `<button id="dirClearKnotBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("stage.director.clear_arc"))}</button>` : ""}
            <button id="dirChKfDelBtn" class="danger-button ve-dir-mini-btn" type="button">${esc(st("transforms.delete"))}</button>
            <span class="ve-dir-kf-tip">${esc(st("stage.cc.ch_drag_tip"))}</span>
          </div>
        ` : `
          <div class="ve-dir-kf-editor">
            <span class="ve-dir-kf-badge is-start">${this.playheadTime.toFixed(2)}s</span>
            <span class="ve-dir-kf-tip">${esc(st("stage.cc.playhead_tip"))}</span>
          </div>
        `}
      </div>
    `;

    this._bindChannelsDockEvents(payloads, selectedChDef, selectedChKf);
  }

  _bindChannelsDockEvents(payloads, selectedChDef, selectedChKf) {
    // Keyframe All Basic Properties at Playhead
    this.motionBodyEl.querySelector("#dirChKeyAllBtn")?.addEventListener("click", () => {
      this._toggleGroupKfAtPlayhead(["position", "scale", "rotate", "opacity"]);
    });

    // Ruler click/drag & Scrubber
    const rulerEl = this.motionBodyEl.querySelector("#dirTimelineRuler");
    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    const scrubFromClientX = (clientX) => {
      if (!rulerEl) return;
      const rect = rulerEl.getBoundingClientRect();
      if (rect.width <= 10) return;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      const t = roundFloat(Math.round((ratio * this.rulerMaxSec) / 0.05) * 0.05, 2);
      this._scrubToTime(t, payloads);
      this._syncInspectorFields();
    };
    rulerEl?.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.preventDefault();
      scrubFromClientX(e.clientX);
      const onMove = (ev) => scrubFromClientX(ev.clientX);
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        this._syncMotionTabsAndDock();
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
    scrubber?.addEventListener("input", () => {
      this._scrubToTime(roundFloat(Number(scrubber.value) || 0, 2), payloads);
      this._syncInspectorFields();
    });
    scrubber?.addEventListener("change", () => {
      this._syncMotionTabsAndDock();
    });

    // Parallel template menu
    const addParBtn = this.motionBodyEl.querySelector("#dirAddParallelBtn");
    const parMenu = this.motionBodyEl.querySelector("#dirParallelMenu");
    addParBtn?.addEventListener("click", (e) => {
      e.stopPropagation();
      parMenu?.classList.toggle("hidden");
    });
    parMenu?.querySelectorAll("[data-add-parallel]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const tpl = PARALLEL_TRACK_TEMPLATES.find((t) => t.id === btn.dataset.addParallel);
        if (!tpl) return;
        const idx = (this.draftMotion.parallelTracks || []).length;
        this.draftMotion.parallelTracks.push(createParallelTrack(idx, tpl.build(this.draftTransform)));
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    // Toggle / remove parallel template tracks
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
        this.draftMotion.parallelTracks = (this.draftMotion.parallelTracks || []).filter((t) => t.id !== btn.dataset.delTrack);
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    // Channel lane quick buttons (+ add at playhead, x clear channel)
    this.motionBodyEl.querySelectorAll("[data-ch-add-now]").forEach((btn) => {
      btn.addEventListener("click", () => this._toggleChannelKfAtPlayhead(btn.dataset.chAddNow));
    });
    this.motionBodyEl.querySelectorAll("[data-ch-clear]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const cid = btn.dataset.chClear;
        if (this.draftMotion.channels?.[cid]) {
          this.draftMotion.channels[cid] = [];
        }
        if (this.selectedChannelId === cid) {
          this.selectedChannelId = null;
          this.selectedChannelKfId = null;
        }
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    });

    // Drag or click any channel keyframe diamond!
    this.motionBodyEl.querySelectorAll(".ve-kf-ch-diamond").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        const cid = btn.dataset.chId;
        const kfId = btn.dataset.chKfId;
        const list = this.draftMotion.channels?.[cid] || [];
        const kf = list.find((k) => k.id === kfId);
        if (!kf) return;

        this.selectedChannelId = cid;
        this.selectedChannelKfId = kfId;
        this.playheadTime = kf.time;

        const laneEl = btn.closest(".ve-tl-lane-track");
        const laneRect = laneEl?.getBoundingClientRect();
        const startX = e.clientX;
        const origTime = kf.time;
        let moved = false;

        const onMove = (ev) => {
          if (!laneRect || laneRect.width < 20) return;
          const dx = ev.clientX - startX;
          if (!moved && Math.abs(dx) < 4) return;
          moved = true;
          const dt = (dx / laneRect.width) * this.rulerMaxSec;
          const snap = ev.altKey ? 0.01 : 0.05;
          kf.time = Math.max(0, roundFloat(Math.round((origTime + dt) / snap) * snap, 2));
          this.playheadTime = kf.time;
          btn.style.left = `${clamp((kf.time / this.rulerMaxSec) * 100, 0, 100).toFixed(2)}%`;
          const timeIn = this.motionBodyEl.querySelector("#dirChKfTime");
          if (timeIn) timeIn.value = `${kf.time}`;
          this._updatePlayheadDom(kf.time, this.rulerMaxSec);
        };

        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          if (moved) {
            list.sort((a, b) => a.time - b.time);
            this._markActiveActorDirty();
          }
          this._scrubToTime(kf.time, payloads);
          this._syncAllUi();
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });

    // Loop mode
    const loopSel = this.motionBodyEl.querySelector("#dirLoopModeSelect");
    const countIn = this.motionBodyEl.querySelector("#dirRepeatCountInput");
    const applyLoop = () => {
      const mode = loopSel?.value || "none";
      if (mode === "infinite") {
        this.draftMotion.repeat = true;
        this.draftMotion.repeatCount = 0;
        countIn?.classList.add("hidden");
      } else if (mode === "count") {
        this.draftMotion.repeat = false;
        this.draftMotion.repeatCount = Math.max(1, Math.round(Number(countIn?.value) || 2));
        countIn?.classList.remove("hidden");
      } else {
        this.draftMotion.repeat = false;
        this.draftMotion.repeatCount = 0;
        countIn?.classList.add("hidden");
      }
      this._markActiveActorDirty();
      this._syncAtlPreview();
    };
    loopSel?.addEventListener("change", applyLoop);
    countIn?.addEventListener("input", applyLoop);
    countIn?.addEventListener("change", applyLoop);

    // Selected channel KF editor controls
    if (selectedChKf && selectedChDef) {
      this.motionBodyEl.querySelector("#dirChKfTime")?.addEventListener("change", (e) => {
        selectedChKf.time = Math.max(0, roundFloat(Number(e.target.value) || 0, 2));
        this.draftMotion.channels[selectedChDef.id].sort((a, b) => a.time - b.time);
        this.playheadTime = selectedChKf.time;
        this._markActiveActorDirty();
        this._syncAllUi();
      });
      this.motionBodyEl.querySelector("#dirChKfWarper")?.addEventListener("change", (e) => {
        selectedChKf.warper = e.target.value;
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
      curvePop?.querySelectorAll("[data-pick-ch-warper]").forEach((btn) => {
        btn.addEventListener("click", () => {
          selectedChKf.warper = btn.dataset.pickChWarper;
          this._markActiveActorDirty();
          this._syncMotionTabsAndDock();
          this._syncAtlPreview();
        });
      });
      this.motionBodyEl.querySelector("#dirClearKnotBtn")?.addEventListener("click", () => {
        selectedChKf.knot = null;
        this._markActiveActorDirty();
        this._syncAllUi();
      });
      this.motionBodyEl.querySelector("#dirChKfDelBtn")?.addEventListener("click", () => {
        removeChannelKeyframe(this.draftMotion, selectedChDef.id, selectedChKf.id);
        this.selectedChannelKfId = null;
        this._markActiveActorDirty();
        this._syncAllUi();
      });
    }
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

    this.motionBodyEl.querySelectorAll("[data-select-track]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeTrackId = btn.dataset.selectTrack;
        const nextList = this._getActiveKeyframesList();
        this.selectedKeyframeIndex = nextList.length ? 0 : -1;
        this._syncAllUi();
      });
    });

    this.motionBodyEl.querySelectorAll("[data-choreo-select]").forEach((btn) => {
      btn.addEventListener("click", () => this._handleSwitchToLayerNode(btn.dataset.choreoSelect));
    });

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

    this.motionBodyEl.querySelectorAll(".ve-kf-diamond").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        const trkId = btn.dataset.trackId;
        const idx = Number(btn.dataset.kfIdx);

        if (trkId.startsWith("actor:")) {
          this._handleSwitchToLayerNode(trkId.slice(6));
          return;
        }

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
          } else {
            this._syncAllUi();
          }
        };

        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
    });

    const rulerEl = this.motionBodyEl.querySelector("#dirTimelineRuler");
    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    const scrubFromClientX = (clientX) => {
      if (!rulerEl) return;
      const rect = rulerEl.getBoundingClientRect();
      if (rect.width <= 10) return;
      const ratio = clamp((clientX - rect.left) / rect.width, 0, 1);
      const t = roundFloat(ratio * this.rulerMaxSec, 2);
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
    scrubber?.addEventListener("input", () => {
      this._scrubToTime(Number(scrubber.value) || 0, payloads);
    });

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
        this._syncAllUi();
      });
    }
  }

  _updatePlayheadDom(timeSec, totalSec) {
    const pct = clamp((timeSec / Math.max(0.1, this.rulerMaxSec)) * 100, 0, 100);
    const playhead = this.motionBodyEl.querySelector("#dirPlayhead");
    if (playhead) {
      playhead.style.left = `calc(168px + (100% - 168px) * ${(pct / 100).toFixed(4)})`;
    }
    const scrubber = this.motionBodyEl.querySelector("#dirKfScrubber");
    if (scrubber) {
      scrubber.value = `${roundFloat(timeSec, 2)}`;
    }
    this.timeReadoutEl.textContent = `${timeSec.toFixed(2)}s / ${totalSec.toFixed(2)}s`;
  }

  _scrubToTime(timeSec, payloads = null) {
    this.isPlaying = false;
    this._syncPlayButton();
    this.playheadTime = Math.max(0, roundFloat(timeSec, 2));
    const list = payloads || this._getChoreographyPayloads();
    this.viewport.scrubChoreography(list, this.playheadTime);
    const maxDur = Math.max(0, ...list.map((p) => p.compiled.totalDuration || 0));
    this._updatePlayheadDom(this.playheadTime, maxDur);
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
    if (this.draftMotion.mode === "channels") {
      this._syncInspectorFields();
    }
  }

  playMotionNow() {
    const payloads = this._getChoreographyPayloads();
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
