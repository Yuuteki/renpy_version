/* Ren'Py Visual Editor — Custom Transition & Screen VFX Studio (Standard Ren'Py 8.5.2 Built-ins) */

import { st } from "../stage/stage_i18n.js";

export const CROPMOVE_MODES = [
  "wiperight",
  "wipeleft",
  "wipeup",
  "wipedown",
  "slideright",
  "slideleft",
  "slideup",
  "slidedown",
  "slideawayright",
  "slideawayleft",
  "slideawayup",
  "slideawaydown",
  "irisout",
  "irisin",
];

export const PUSHMOVE_MODES = [
  "pushright",
  "pushleft",
  "pushup",
  "pushdown",
];

export const CUSTOM_TRANSITION_TYPES = [
  { id: "Dissolve", label: "Dissolve(t)", labelZh: "自定义溶解 Dissolve", labelZhTw: "自訂溶解 Dissolve", labelJa: "ディゾルブ Dissolve" },
  { id: "Fade", label: "Fade / Flash", labelZh: "淡入淡出 / 闪白闪红 Fade", labelZhTw: "淡入淡出 / 閃白閃紅 Fade", labelJa: "フェード / フラッシュ Fade" },
  { id: "CropMove", label: "CropMove (Wipe / Iris)", labelZh: "擦除 / 虹膜 CropMove", labelZhTw: "擦除 / 虹膜 CropMove", labelJa: "ワイプ / アイリス CropMove" },
  { id: "PushMove", label: "PushMove (Push)", labelZh: "推入换幕 PushMove", labelZhTw: "推入換幕 PushMove", labelJa: "プッシュ PushMove" },
  { id: "Pixellate", label: "Pixellate", labelZh: "像素化过渡 Pixellate", labelZhTw: "像素化過渡 Pixellate", labelJa: "モザイク Pixellate" },
  { id: "ImageDissolve", label: "ImageDissolve (Mask)", labelZh: "遮罩图转场 ImageDissolve", labelZhTw: "遮罩圖轉場 ImageDissolve", labelJa: "マスク溶解 ImageDissolve" },
  { id: "MoveTransition", label: "MoveTransition", labelZh: "平滑移位 MoveTransition", labelZhTw: "平滑移位 MoveTransition", labelJa: "スムーズ移動 MoveTransition" },
];

export const QUICK_VFX_PRESETS = [
  {
    id: "flash_white",
    label: "Flash White",
    labelZh: "闪白冲击",
    labelZhTw: "閃白衝擊",
    labelJa: "ホワイトフラッシュ",
    custom: { type: "Fade", outTime: 0.1, holdTime: 0.05, inTime: 0.35, color: "#ffffff" },
  },
  {
    id: "flash_crimson",
    label: "Impact Red",
    labelZh: "受击闪红",
    labelZhTw: "受擊閃紅",
    labelJa: "ダメージ閃赤",
    custom: { type: "Fade", outTime: 0.08, holdTime: 0.04, inTime: 0.28, color: "#dc2626" },
  },
  {
    id: "cinema_blackout",
    label: "Cinema Black",
    labelZh: "电影缓黑场",
    labelZhTw: "電影緩黑場",
    labelJa: "シネマ暗転",
    custom: { type: "Fade", outTime: 0.8, holdTime: 0.4, inTime: 0.8, color: "#000000" },
  },
  {
    id: "slow_dissolve",
    label: "Slow Dissolve",
    labelZh: "慢速溶解",
    labelZhTw: "慢速溶解",
    labelJa: "スロー溶解",
    custom: { type: "Dissolve", duration: 1.2 },
  },
  {
    id: "iris_out",
    label: "Iris Circle",
    labelZh: "圆形虹膜",
    labelZhTw: "圓形虹膜",
    labelJa: "アイリス開閉",
    custom: { type: "CropMove", duration: 0.7, mode: "irisout" },
  },
  {
    id: "push_left",
    label: "Push Left",
    labelZh: "左推切镜",
    labelZhTw: "左推切鏡",
    labelJa: "左プッシュ",
    custom: { type: "PushMove", duration: 0.5, mode: "pushleft" },
  },
  {
    id: "retro_pixel",
    label: "Retro Pixel",
    labelZh: "复古像素",
    labelZhTw: "復古像素",
    labelJa: "レトロモザイク",
    custom: { type: "Pixellate", duration: 0.6, steps: 6 },
  },
];

export const DEFAULT_TRANSITION_CUSTOM = {
  type: "Fade",
  duration: 0.5,
  outTime: 0.5,
  holdTime: 0.0,
  inTime: 0.5,
  color: "#000000",
  mode: "wiperight",
  pushMode: "pushright",
  steps: 5,
  maskImage: "",
  ramplen: 16,
  reverse: false,
};

function clampNum(v, min, max, fallback) {
  const n = Number(v);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, n));
}

function fmtFloat(v) {
  const rounded = Math.round(Number(v) * 1000) / 1000;
  const s = `${rounded}`;
  return s.includes(".") ? s : `${s}.0`;
}

function sanitizeHexColor(raw, fallback = "#000000") {
  const s = `${raw || ""}`.trim();
  return /^#[0-9a-f]{6}$/i.test(s) ? s.toLowerCase() : fallback;
}

function quoteRenpyString(raw) {
  const escaped = `${raw || ""}`
    .replaceAll("\\", "/")
    .replaceAll('"', '\\"');
  return `"${escaped}"`;
}

export function normalizeTransitionCustom(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const validTypes = new Set(CUSTOM_TRANSITION_TYPES.map((t) => t.id));
  const type = validTypes.has(src.type) ? src.type : "Dissolve";
  const mode = CROPMOVE_MODES.includes(src.mode) ? src.mode : "wiperight";
  const pushMode = PUSHMOVE_MODES.includes(src.pushMode || src.mode)
    ? (PUSHMOVE_MODES.includes(src.pushMode) ? src.pushMode : src.mode)
    : "pushright";

  return {
    type,
    duration: Math.round(clampNum(src.duration, 0.05, 10, 0.5) * 100) / 100,
    outTime: Math.round(clampNum(src.outTime, 0, 10, 0.5) * 100) / 100,
    holdTime: Math.round(clampNum(src.holdTime, 0, 10, 0.0) * 100) / 100,
    inTime: Math.round(clampNum(src.inTime, 0, 10, 0.5) * 100) / 100,
    color: sanitizeHexColor(src.color, "#000000"),
    mode,
    pushMode,
    steps: Math.round(clampNum(src.steps, 2, 16, 5)),
    maskImage: `${src.maskImage || ""}`.trim(),
    ramplen: Math.round(clampNum(src.ramplen, 1, 256, 16)),
    reverse: Boolean(src.reverse),
  };
}

export function buildTransitionExpression(node) {
  if (!node || typeof node !== "object") {
    return "dissolve";
  }
  if (node.transitionMode !== "custom" || !node.transitionCustom) {
    return `${node.animationTransition || "dissolve"}`.trim() || "dissolve";
  }
  const c = normalizeTransitionCustom(node.transitionCustom);
  switch (c.type) {
    case "Dissolve":
      return `Dissolve(${fmtFloat(c.duration)})`;
    case "Fade":
      return `Fade(${fmtFloat(c.outTime)}, ${fmtFloat(c.holdTime)}, ${fmtFloat(c.inTime)}, color=${quoteRenpyString(c.color)})`;
    case "CropMove":
      return `CropMove(${fmtFloat(c.duration)}, ${quoteRenpyString(c.mode)})`;
    case "PushMove":
      return `PushMove(${fmtFloat(c.duration)}, ${quoteRenpyString(c.pushMode)})`;
    case "Pixellate":
      return `Pixellate(${fmtFloat(c.duration)}, ${c.steps})`;
    case "ImageDissolve": {
      if (!c.maskImage) {
        return `Dissolve(${fmtFloat(c.duration)})`;
      }
      const args = [
        quoteRenpyString(c.maskImage),
        fmtFloat(c.duration),
        `ramplen=${c.ramplen}`,
      ];
      if (c.reverse) {
        args.push("reverse=True");
      }
      return `ImageDissolve(${args.join(", ")})`;
    }
    case "MoveTransition":
      return `MoveTransition(${fmtFloat(c.duration)})`;
    default:
      return `Dissolve(${fmtFloat(c.duration)})`;
  }
}

function esc(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function pickLabel(item) {
  const loc = window.visualEditorI18n?.getLocale?.() || "en";
  if (loc === "zh-TW" && item.labelZhTw) return item.labelZhTw;
  if (loc.startsWith("zh") && item.labelZh) return item.labelZh;
  if (loc === "ja" && item.labelJa) return item.labelJa;
  return item.label;
}

export class TransitionStudioController {
  constructor({ studio, assetLoader, onPreviewPip }) {
    this.studio = studio;
    this.assetLoader = assetLoader;
    this.onPreviewPip = onPreviewPip || null;

    this.modeTabsEl = document.getElementById("animationTransitionModeTabs");
    this.presetWrapEl = document.getElementById("animationPresetFieldWrap");
    this.presetSelectEl = document.getElementById("animationNodeTransitionInput");
    this.customHostEl = document.getElementById("animationCustomBuilderHost");
    this.codePreviewEl = document.getElementById("animationTransitionCodePreview");
    this.replayBtn = document.getElementById("animationTransitionReplayBtn");
    this.previewStageEl = document.getElementById("animationTransitionPreviewStage");

    this._runningAnims = [];
    this._currentNodeId = null;

    this._bindStaticEvents();
  }

  _getSelectedAnimationNode() {
    const graph = this.studio?.getActiveGraph?.();
    if (!graph?.selectedNodeId) return null;
    const node = graph.nodes.find((n) => n.id === graph.selectedNodeId);
    return node?.type === "animation" ? node : null;
  }

  _bindStaticEvents() {
    this.modeTabsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-trans-mode]");
      if (!btn) return;
      const node = this._getSelectedAnimationNode();
      if (!node) return;
      const nextMode = btn.dataset.transMode === "custom" ? "custom" : "preset";
      const custom = normalizeTransitionCustom(node.transitionCustom || { type: "Fade", outTime: 0.1, holdTime: 0.05, inTime: 0.35, color: "#ffffff" });
      this.studio.updateSelectedNode({
        transitionMode: nextMode,
        transitionCustom: custom,
      });
      this.sync(this._getSelectedAnimationNode());
      this.playPreview(this._getSelectedAnimationNode());
    });

    this.presetSelectEl?.addEventListener("change", () => {
      const node = this._getSelectedAnimationNode();
      if (!node) return;
      this.sync(node);
      this.playPreview(node);
    });

    this.replayBtn?.addEventListener("click", () => {
      const node = this._getSelectedAnimationNode();
      if (node) {
        this.playPreview(node);
      }
    });
  }

  _getMaskImageOptions() {
    const state = this.studio?.getState?.();
    const paths = new Set();
    (state?.images || []).forEach((img) => {
      const p = `${img?.sourcePath || img?.filePath || ""}`.trim();
      if (p) {
        paths.add(p);
      }
    });
    const assets = this.assetLoader?.getImagePaths?.() || [];
    assets.forEach((p) => {
      if (p) paths.add(p);
    });
    return Array.from(paths).sort();
  }

  sync(node) {
    if (!this.customHostEl || !node || node.type !== "animation") {
      return;
    }
    this._currentNodeId = node.id;
    const isCustom = node.transitionMode === "custom";

    this.modeTabsEl?.querySelectorAll("[data-trans-mode]").forEach((btn) => {
      btn.classList.toggle("is-active", (btn.dataset.transMode === "custom") === isCustom);
    });
    this.presetWrapEl?.classList.toggle("hidden", isCustom);
    this.customHostEl.classList.toggle("hidden", !isCustom);

    const expr = buildTransitionExpression(node);
    if (this.codePreviewEl) {
      this.codePreviewEl.textContent = `with ${expr}`;
    }

    if (!isCustom) {
      return;
    }

    const c = normalizeTransitionCustom(node.transitionCustom);
    this._renderCustomBuilder(c);
  }

  _updateCustom(patch, { replay = false } = {}) {
    const node = this._getSelectedAnimationNode();
    if (!node) return;
    const merged = normalizeTransitionCustom({
      ...(node.transitionCustom || {}),
      ...patch,
    });
    this.studio.updateSelectedNode({
      transitionMode: "custom",
      transitionCustom: merged,
    });
    const updated = this._getSelectedAnimationNode();
    if (this.codePreviewEl && updated) {
      this.codePreviewEl.textContent = `with ${buildTransitionExpression(updated)}`;
    }
    if (replay && updated) {
      this.playPreview(updated);
    }
  }

  _renderCustomBuilder(c) {
    const typeOpts = CUSTOM_TRANSITION_TYPES.map((t) => (
      `<option value="${t.id}" ${c.type === t.id ? "selected" : ""}>${esc(pickLabel(t))}</option>`
    )).join("");

    const quickChips = QUICK_VFX_PRESETS.map((p) => (
      `<button type="button" class="ve-trans-quick-chip" data-vfx-preset="${p.id}">${esc(pickLabel(p))}</button>`
    )).join("");

    let paramsHtml = "";
    if (c.type === "Dissolve" || c.type === "MoveTransition") {
      paramsHtml = `
        <label class="ve-dir-field">
          <span>${esc(st("trans.duration"))}</span>
          <input id="transCustomDur" type="number" min="0.05" max="10" step="0.05" value="${c.duration}" />
        </label>
      `;
    } else if (c.type === "Fade") {
      paramsHtml = `
        <div class="ve-trans-grid-3">
          <label class="ve-dir-field"><span>${esc(st("trans.fade_out"))}</span><input id="transFadeOut" type="number" min="0" max="10" step="0.05" value="${c.outTime}" /></label>
          <label class="ve-dir-field"><span>${esc(st("trans.fade_hold"))}</span><input id="transFadeHold" type="number" min="0" max="10" step="0.05" value="${c.holdTime}" /></label>
          <label class="ve-dir-field"><span>${esc(st("trans.fade_in"))}</span><input id="transFadeIn" type="number" min="0" max="10" step="0.05" value="${c.inTime}" /></label>
        </div>
        <div class="ve-trans-color-wrap">
          <span class="ve-dir-mini-label">${esc(st("trans.fade_color"))}</span>
          <input id="transFadeColor" type="color" value="${c.color}" />
          <code id="transFadeColorHex">${esc(c.color)}</code>
          <button type="button" class="ve-trans-quick-chip" data-fade-color="#000000">${esc(st("trans.color_black"))}</button>
          <button type="button" class="ve-trans-quick-chip" data-fade-color="#ffffff">${esc(st("trans.color_white"))}</button>
          <button type="button" class="ve-trans-quick-chip" data-fade-color="#dc2626">${esc(st("trans.color_red"))}</button>
        </div>
      `;
    } else if (c.type === "CropMove") {
      const modeOpts = CROPMOVE_MODES.map((m) => `<option value="${m}" ${c.mode === m ? "selected" : ""}>${m}</option>`).join("");
      paramsHtml = `
        <div class="ve-trans-grid-2">
          <label class="ve-dir-field"><span>${esc(st("trans.duration"))}</span><input id="transCustomDur" type="number" min="0.05" max="10" step="0.05" value="${c.duration}" /></label>
          <label class="ve-dir-field"><span>${esc(st("trans.direction"))}</span><select id="transCropMode">${modeOpts}</select></label>
        </div>
      `;
    } else if (c.type === "PushMove") {
      const pushOpts = PUSHMOVE_MODES.map((m) => `<option value="${m}" ${c.pushMode === m ? "selected" : ""}>${m}</option>`).join("");
      paramsHtml = `
        <div class="ve-trans-grid-2">
          <label class="ve-dir-field"><span>${esc(st("trans.duration"))}</span><input id="transCustomDur" type="number" min="0.05" max="10" step="0.05" value="${c.duration}" /></label>
          <label class="ve-dir-field"><span>${esc(st("trans.direction"))}</span><select id="transPushMode">${pushOpts}</select></label>
        </div>
      `;
    } else if (c.type === "Pixellate") {
      paramsHtml = `
        <div class="ve-trans-grid-2">
          <label class="ve-dir-field"><span>${esc(st("trans.duration"))}</span><input id="transCustomDur" type="number" min="0.05" max="10" step="0.05" value="${c.duration}" /></label>
          <label class="ve-dir-field"><span>${esc(st("trans.pixel_steps"))}</span><input id="transPixelSteps" type="number" min="2" max="16" step="1" value="${c.steps}" /></label>
        </div>
      `;
    } else if (c.type === "ImageDissolve") {
      const maskOptions = this._getMaskImageOptions();
      const datalistOpts = maskOptions.map((p) => `<option value="${esc(p)}"></option>`).join("");
      paramsHtml = `
        <label class="ve-dir-field">
          <span>${esc(st("trans.mask_image"))}</span>
          <input id="transMaskImage" type="text" list="transMaskImageList" value="${esc(c.maskImage)}" placeholder="images/mask_rule.png" />
          <datalist id="transMaskImageList">${datalistOpts}</datalist>
        </label>
        ${!c.maskImage ? `<p class="image-definition-help">${esc(st("trans.mask_empty_hint"))}</p>` : ""}
        <div class="ve-trans-grid-2">
          <label class="ve-dir-field"><span>${esc(st("trans.duration"))}</span><input id="transCustomDur" type="number" min="0.05" max="10" step="0.05" value="${c.duration}" /></label>
          <label class="ve-dir-field"><span>${esc(st("trans.ramplen"))}</span><input id="transRamplen" type="number" min="1" max="256" step="1" value="${c.ramplen}" /></label>
        </div>
        <label class="ve-dir-check">
          <input id="transMaskReverse" type="checkbox" ${c.reverse ? "checked" : ""} />
          <span>${esc(st("trans.reverse_mask"))}</span>
        </label>
      `;
    }

    this.customHostEl.innerHTML = `
      <div class="ve-dir-mini-label">${esc(st("trans.quick_vfx"))}</div>
      <div class="ve-trans-quick-chips">${quickChips}</div>
      <label class="ve-dir-field">
        <span>${esc(st("trans.type"))}</span>
        <select id="transCustomType">${typeOpts}</select>
      </label>
      ${paramsHtml}
    `;

    this.customHostEl.querySelectorAll("[data-vfx-preset]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const preset = QUICK_VFX_PRESETS.find((p) => p.id === btn.dataset.vfxPreset);
        if (!preset) return;
        this._updateCustom(preset.custom, { replay: true });
        this.sync(this._getSelectedAnimationNode());
      });
    });

    this.customHostEl.querySelector("#transCustomType")?.addEventListener("change", (e) => {
      this._updateCustom({ type: e.target.value }, { replay: true });
      this.sync(this._getSelectedAnimationNode());
    });

    this.customHostEl.querySelector("#transCustomDur")?.addEventListener("change", (e) => {
      this._updateCustom({ duration: Number(e.target.value) }, { replay: true });
    });
    this.customHostEl.querySelector("#transFadeOut")?.addEventListener("change", (e) => {
      this._updateCustom({ outTime: Number(e.target.value) }, { replay: true });
    });
    this.customHostEl.querySelector("#transFadeHold")?.addEventListener("change", (e) => {
      this._updateCustom({ holdTime: Number(e.target.value) }, { replay: true });
    });
    this.customHostEl.querySelector("#transFadeIn")?.addEventListener("change", (e) => {
      this._updateCustom({ inTime: Number(e.target.value) }, { replay: true });
    });
    this.customHostEl.querySelector("#transFadeColor")?.addEventListener("input", (e) => {
      const hexEl = this.customHostEl.querySelector("#transFadeColorHex");
      if (hexEl) hexEl.textContent = e.target.value;
      this._updateCustom({ color: e.target.value }, { replay: true });
    });
    this.customHostEl.querySelectorAll("[data-fade-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const col = btn.dataset.fadeColor;
        this._updateCustom({ color: col }, { replay: true });
        this.sync(this._getSelectedAnimationNode());
      });
    });
    this.customHostEl.querySelector("#transCropMode")?.addEventListener("change", (e) => {
      this._updateCustom({ mode: e.target.value }, { replay: true });
    });
    this.customHostEl.querySelector("#transPushMode")?.addEventListener("change", (e) => {
      this._updateCustom({ pushMode: e.target.value }, { replay: true });
    });
    this.customHostEl.querySelector("#transPixelSteps")?.addEventListener("change", (e) => {
      this._updateCustom({ steps: Number(e.target.value) }, { replay: true });
    });
    this.customHostEl.querySelector("#transMaskImage")?.addEventListener("change", (e) => {
      this._updateCustom({ maskImage: e.target.value }, { replay: true });
      this.sync(this._getSelectedAnimationNode());
    });
    this.customHostEl.querySelector("#transRamplen")?.addEventListener("change", (e) => {
      this._updateCustom({ ramplen: Number(e.target.value) }, { replay: true });
    });
    this.customHostEl.querySelector("#transMaskReverse")?.addEventListener("change", (e) => {
      this._updateCustom({ reverse: e.target.checked }, { replay: true });
    });
  }

  _cancelPreviewAnimations() {
    this._runningAnims.forEach((a) => {
      try { a.cancel(); } catch { /* noop */ }
    });
    this._runningAnims = [];
  }

  playPreview(node) {
    if (!this.previewStageEl || !node) return;
    this._cancelPreviewAnimations();

    const sceneA = this.previewStageEl.querySelector(".ve-trans-scene-a");
    const sceneB = this.previewStageEl.querySelector(".ve-trans-scene-b");
    const curtain = this.previewStageEl.querySelector(".ve-trans-fade-curtain");
    if (!sceneA || !sceneB || !curtain) return;

    // Reset base styles cleanly
    sceneA.style.cssText = "";
    sceneB.style.cssText = "opacity:0;";
    curtain.style.cssText = "opacity:0;";

    const runAnim = (el, keyframes, opts) => {
      if (!el?.animate) return;
      const a = el.animate(keyframes, { fill: "forwards", ...opts });
      this._runningAnims.push(a);
    };

    const isCustom = node.transitionMode === "custom" && node.transitionCustom;
    const c = isCustom ? normalizeTransitionCustom(node.transitionCustom) : null;
    const preset = `${node.animationTransition || "dissolve"}`.toLowerCase();

    if (!isCustom && preset === "none") {
      sceneB.style.opacity = "1";
      return;
    }

    if (!isCustom && (preset === "hpunch" || preset === "vpunch")) {
      sceneB.style.opacity = "1";
      const axis = preset === "hpunch" ? "X" : "Y";
      runAnim(this.previewStageEl, [
        { transform: `translate${axis}(0px)` },
        { transform: `translate${axis}(-10px)` },
        { transform: `translate${axis}(9px)` },
        { transform: `translate${axis}(-6px)` },
        { transform: `translate${axis}(4px)` },
        { transform: `translate${axis}(0px)` },
      ], { duration: 380, easing: "linear" });
      this.onPreviewPip?.(preset);
      return;
    }

    // Fade / Flash
    if ((isCustom && c.type === "Fade") || (!isCustom && preset === "fade")) {
      const outMs = Math.max(40, Math.round((isCustom ? c.outTime : 0.45) * 1000));
      const holdMs = Math.max(0, Math.round((isCustom ? c.holdTime : 0.05) * 1000));
      const inMs = Math.max(40, Math.round((isCustom ? c.inTime : 0.45) * 1000));
      const total = Math.max(120, outMs + holdMs + inMs);
      const o1 = outMs / total;
      const o2 = (outMs + holdMs) / total;
      curtain.style.background = isCustom ? c.color : "#000000";

      runAnim(curtain, [
        { opacity: 0, offset: 0 },
        { opacity: 1, offset: Math.min(0.95, o1) },
        { opacity: 1, offset: Math.min(0.98, Math.max(o1, o2)) },
        { opacity: 0, offset: 1 },
      ], { duration: total, easing: "ease-in-out" });

      runAnim(sceneB, [
        { opacity: 0, offset: 0 },
        { opacity: 0, offset: Math.max(0.01, Math.min(0.96, o1)) },
        { opacity: 1, offset: Math.min(0.99, Math.max(o1 + 0.01, o2)) },
        { opacity: 1, offset: 1 },
      ], { duration: total, easing: "linear" });
      this.onPreviewPip?.("fade");
      return;
    }

    // CropMove / Wipe / Slide / Iris
    const cropMode = isCustom && c.type === "CropMove"
      ? c.mode
      : (!isCustom && CROPMOVE_MODES.includes(preset) ? preset : null);
    if (cropMode) {
      const durMs = Math.max(120, Math.round((isCustom ? c.duration : 0.55) * 1000));
      sceneB.style.opacity = "1";
      if (cropMode === "irisout" || cropMode === "irisin") {
        const fromClip = cropMode === "irisin" ? "circle(0% at 50% 50%)" : "circle(75% at 50% 50%)";
        const toClip = cropMode === "irisin" ? "circle(75% at 50% 50%)" : "circle(0% at 50% 50%)";
        if (cropMode === "irisin") {
          runAnim(sceneB, [{ clipPath: fromClip }, { clipPath: toClip }], { duration: durMs, easing: "ease-out" });
        } else {
          sceneB.style.opacity = "1";
          sceneA.style.zIndex = "2";
          runAnim(sceneA, [{ clipPath: fromClip }, { clipPath: toClip }], { duration: durMs, easing: "ease-in" });
        }
      } else if (cropMode.startsWith("slideaway")) {
        const map = {
          slideawayright: "translateX(100%)",
          slideawayleft: "translateX(-100%)",
          slideawayup: "translateY(-100%)",
          slideawaydown: "translateY(100%)",
        };
        sceneA.style.zIndex = "2";
        runAnim(sceneA, [{ transform: "translate(0,0)" }, { transform: map[cropMode] || "translateX(100%)" }], { duration: durMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      } else if (cropMode.startsWith("slide")) {
        const map = {
          slideright: "translateX(-100%)",
          slideleft: "translateX(100%)",
          slideup: "translateY(100%)",
          slidedown: "translateY(-100%)",
        };
        runAnim(sceneB, [{ transform: map[cropMode] || "translateX(-100%)" }, { transform: "translate(0,0)" }], { duration: durMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      } else {
        const clips = {
          wiperight: ["inset(0 100% 0 0)", "inset(0 0 0 0)"],
          wipeleft: ["inset(0 0 0 100%)", "inset(0 0 0 0)"],
          wipeup: ["inset(100% 0 0 0)", "inset(0 0 0 0)"],
          wipedown: ["inset(0 0 100% 0)", "inset(0 0 0 0)"],
        };
        const [from, to] = clips[cropMode] || clips.wiperight;
        runAnim(sceneB, [{ clipPath: from }, { clipPath: to }], { duration: durMs, easing: "ease-out" });
      }
      this.onPreviewPip?.(cropMode);
      return;
    }

    // PushMove
    if (isCustom && c.type === "PushMove") {
      const durMs = Math.max(120, Math.round(c.duration * 1000));
      sceneB.style.opacity = "1";
      const vec = {
        pushright: ["translateX(100%)", "translateX(-100%)"],
        pushleft: ["translateX(-100%)", "translateX(100%)"],
        pushup: ["translateY(-100%)", "translateY(100%)"],
        pushdown: ["translateY(100%)", "translateY(-100%)"],
      }[c.pushMode] || ["translateX(100%)", "translateX(-100%)"];
      runAnim(sceneA, [{ transform: "translate(0,0)" }, { transform: vec[0] }], { duration: durMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      runAnim(sceneB, [{ transform: vec[1] }, { transform: "translate(0,0)" }], { duration: durMs, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
      this.onPreviewPip?.("slideright");
      return;
    }

    // Pixellate
    if ((isCustom && c.type === "Pixellate") || (!isCustom && preset === "pixellate")) {
      const durMs = Math.max(160, Math.round((isCustom ? c.duration : 0.6) * 1000));
      const steps = isCustom ? c.steps : 5;
      runAnim(sceneA, [
        { filter: "blur(0px) contrast(1)", opacity: 1 },
        { filter: "blur(7px) contrast(1.6)", opacity: 0.4 },
        { filter: "blur(0px) contrast(1)", opacity: 0 },
      ], { duration: durMs, easing: `steps(${Math.max(2, steps)}, end)` });
      runAnim(sceneB, [
        { filter: "blur(8px) contrast(1.6)", opacity: 0 },
        { filter: "blur(5px) contrast(1.4)", opacity: 0.7 },
        { filter: "blur(0px) contrast(1)", opacity: 1 },
      ], { duration: durMs, easing: `steps(${Math.max(2, steps)}, end)` });
      this.onPreviewPip?.("dissolve");
      return;
    }

    // ImageDissolve (gradient mask reveal simulation)
    if (isCustom && c.type === "ImageDissolve") {
      const durMs = Math.max(150, Math.round(c.duration * 1000));
      sceneB.style.opacity = "1";
      const fromClip = c.reverse ? "inset(0 0 0 100%)" : "inset(0 100% 0 0)";
      runAnim(sceneB, [
        { clipPath: fromClip, filter: "blur(4px)", opacity: 0.4 },
        { clipPath: "inset(0 0 0 0)", filter: "blur(0px)", opacity: 1 },
      ], { duration: durMs, easing: "ease-in-out" });
      this.onPreviewPip?.("dissolve");
      return;
    }

    // Default: Dissolve / Move / Ease / MoveTransition
    const durMs = Math.max(120, Math.round((isCustom ? c.duration : 0.5) * 1000));
    runAnim(sceneB, [
      { opacity: 0, transform: (isCustom && c.type === "MoveTransition") || preset === "move" || preset === "ease" ? "translateX(-16px)" : "none" },
      { opacity: 1, transform: "translateX(0)" },
    ], { duration: durMs, easing: "ease-out" });
    this.onPreviewPip?.("dissolve");
  }
}
