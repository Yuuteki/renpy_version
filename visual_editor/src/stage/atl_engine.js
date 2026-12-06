/* Ren'Py Visual Editor — Native ATL Warper Engine, Galgame Presets & Codegen (v0.7+) */

import {
  clamp,
  formatRenpyCoordLiteral,
  formatRenpyCropExpr,
  formatRenpyFloatLiteral,
  formatRenpyMatrixColorExpr,
  hexToRgb,
  isNeutralCrop,
  isNeutralMatrixColor,
  normalizeBlendMode,
  normalizeMatrixColor,
  normalizeStageCrop,
  normalizeStageTransform,
  rgbToHex,
  roundFloat,
  toFiniteNumber,
} from "./stage_math.js";

/**
 * Exact mathematical parity with Ren'Py 8.5.2 built-in ATL warpers (renpy/common/000atl.rpy).
 * Note Ren'Py's official ATL convention:
 *   - easein_*  = fast start, smooth deceleration into resting pose (CSS ease-out)
 *   - easeout_* = slow start, accelerates out of starting pose (CSS ease-in)
 */
export const WARPER_LIST = Object.freeze([
  "linear",
  "ease",
  "easein",
  "easeout",
  "easein_quad",
  "easeout_quad",
  "easein_cubic",
  "easeout_cubic",
  "easein_back",
  "easeout_back",
  "easein_bounce",
  "easeout_bounce",
]);

function renpyEaseoutBack(t) {
  const s = 1.7015;
  return t * t * ((s + 1) * t - s);
}

function renpyEaseinBounce(t) {
  const p = 2.75;
  const s = p * p;
  if (t < 1 / p) return s * t * t;
  if (t < 2 / p) {
    const u = t - 1.5 / p;
    return 1 + s * (u * u - 0.25 / s);
  }
  if (t < 2.5 / p) {
    const u = t - 2.25 / p;
    return 1 + s * (u * u - 0.0625 / s);
  }
  const u = t - 2.625 / p;
  return 1 + s * (u * u - 0.015625 / s);
}

export function evaluateWarper(warperName, rawT) {
  const t = clamp(toFiniteNumber(rawT, 1), 0, 1);
  switch (warperName) {
    case "instant":
      return t >= 1 ? 1 : 0;
    case "linear":
      return t;
    case "ease":
      return 0.5 - Math.cos(Math.PI * t) / 2;
    case "easein":
      return Math.cos((1 - t) * (Math.PI / 2));
    case "easeout":
      return 1 - Math.cos(t * (Math.PI / 2));
    case "easeout_quad":
      return t * t;
    case "easein_quad":
      return 1 - (1 - t) * (1 - t);
    case "easeout_cubic":
      return t * t * t;
    case "easein_cubic":
      return 1 - (1 - t) ** 3;
    case "easeout_back":
      return renpyEaseoutBack(t);
    case "easein_back":
      return 1 - renpyEaseoutBack(1 - t);
    case "easein_bounce":
      return renpyEaseinBounce(t);
    case "easeout_bounce":
      return 1 - renpyEaseinBounce(1 - t);
    default:
      return 0.5 - Math.cos(Math.PI * t) / 2;
  }
}

/**
 * 16 curated Galgame & Camera presets (Entrance, Exit, Acting/MatrixColor, Camera).
 */
export const MOTION_PRESETS = Object.freeze([
  // Entrance
  {
    id: "slide_left_in",
    category: "entrance",
    scope: "sprite",
    label: "Slide In (Left)",
    labelZh: "左侧滑入",
    labelJa: "左からスライドイン",
    defaultDuration: 0.48,
    defaultWarper: "easein_quad",
    build(base, { duration, intensity, warper }) {
      const offset = Math.round(280 * intensity);
      return {
        startFromCurrent: false,
        repeat: false,
        keyframes: [
          { id: "kf_0", duration: 0, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset - offset, alpha: 0 } },
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { xoffset: base.xoffset, alpha: base.alpha } },
        ],
      };
    },
  },
  {
    id: "slide_right_in",
    category: "entrance",
    scope: "sprite",
    label: "Slide In (Right)",
    labelZh: "右侧滑入",
    labelJa: "右からスライドイン",
    defaultDuration: 0.48,
    defaultWarper: "easein_quad",
    build(base, { duration, intensity, warper }) {
      const offset = Math.round(280 * intensity);
      return {
        startFromCurrent: false,
        repeat: false,
        keyframes: [
          { id: "kf_0", duration: 0, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset + offset, alpha: 0 } },
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { xoffset: base.xoffset, alpha: base.alpha } },
        ],
      };
    },
  },
  {
    id: "rise_bottom_in",
    category: "entrance",
    scope: "sprite",
    label: "Rise From Bottom",
    labelZh: "底部升起",
    labelJa: "下から浮上",
    defaultDuration: 0.45,
    defaultWarper: "easein_cubic",
    build(base, { duration, intensity, warper }) {
      const dy = Math.round(140 * intensity);
      return {
        startFromCurrent: false,
        repeat: false,
        keyframes: [
          { id: "kf_0", duration: 0, warper: "linear", pauseBefore: 0, props: { yoffset: base.yoffset + dy, alpha: 0 } },
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { yoffset: base.yoffset, alpha: base.alpha } },
        ],
      };
    },
  },
  {
    id: "fade_zoom_in",
    category: "entrance",
    scope: "sprite",
    label: "Fade & Zoom In",
    labelZh: "淡入放大",
    labelJa: "フェード＆ズームイン",
    defaultDuration: 0.42,
    defaultWarper: "easein_quad",
    build(base, { duration, intensity, warper }) {
      const startZoom = roundFloat(Math.max(0.4, base.zoom * (1 - 0.12 * intensity)), 3);
      return {
        startFromCurrent: false,
        repeat: false,
        keyframes: [
          { id: "kf_0", duration: 0, warper: "linear", pauseBefore: 0, props: { zoom: startZoom, alpha: 0 } },
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { zoom: base.zoom, alpha: base.alpha } },
        ],
      };
    },
  },

  // Exit
  {
    id: "slide_left_out",
    category: "exit",
    scope: "sprite",
    label: "Slide Out (Left)",
    labelZh: "向左滑出",
    labelJa: "左へスライドアウト",
    defaultDuration: 0.42,
    defaultWarper: "easeout_quad",
    build(base, { duration, intensity, warper }) {
      const offset = Math.round(280 * intensity);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { xoffset: base.xoffset - offset, alpha: 0 } },
        ],
      };
    },
  },
  {
    id: "slide_right_out",
    category: "exit",
    scope: "sprite",
    label: "Slide Out (Right)",
    labelZh: "向右滑出",
    labelJa: "右へスライドアウト",
    defaultDuration: 0.42,
    defaultWarper: "easeout_quad",
    build(base, { duration, intensity, warper }) {
      const offset = Math.round(280 * intensity);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { xoffset: base.xoffset + offset, alpha: 0 } },
        ],
      };
    },
  },
  {
    id: "fade_out",
    category: "exit",
    scope: "sprite",
    label: "Fade Out",
    labelZh: "渐隐退场",
    labelJa: "フェードアウト",
    defaultDuration: 0.35,
    defaultWarper: "easeout",
    build(_base, { duration, warper }) {
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { alpha: 0 } },
        ],
      };
    },
  },

  // Acting / Emotion
  {
    id: "nod",
    category: "acting",
    scope: "sprite",
    label: "Nod",
    labelZh: "点头确认",
    labelJa: "うなずく",
    defaultDuration: 0.36,
    defaultWarper: "ease",
    build(base, { duration, intensity, warper }) {
      const dy = Math.round(28 * intensity);
      const half = roundFloat(Math.max(0.08, duration / 2), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration: half, warper, pauseBefore: 0, props: { yoffset: base.yoffset + dy } },
          { id: "kf_2", duration: half, warper, pauseBefore: 0, props: { yoffset: base.yoffset } },
        ],
      };
    },
  },
  {
    id: "surprise_hop",
    category: "acting",
    scope: "sprite",
    label: "Surprise Hop",
    labelZh: "惊讶小跳",
    labelJa: "驚きジャンプ",
    defaultDuration: 0.34,
    defaultWarper: "easein_quad",
    build(base, { duration, intensity }) {
      const dy = Math.round(46 * intensity);
      const up = roundFloat(Math.max(0.06, duration * 0.42), 3);
      const down = roundFloat(Math.max(0.08, duration * 0.58), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration: up, warper: "easein_quad", pauseBefore: 0, props: { yoffset: base.yoffset - dy } },
          { id: "kf_2", duration: down, warper: "easeout_quad", pauseBefore: 0, props: { yoffset: base.yoffset } },
        ],
      };
    },
  },
  {
    id: "hit_shake",
    category: "acting",
    scope: "sprite",
    label: "Impact Shake",
    labelZh: "受击抖动",
    labelJa: "衝撃シェイク",
    defaultDuration: 0.32,
    defaultWarper: "linear",
    build(base, { duration, intensity }) {
      const dx = Math.round(24 * intensity);
      const step = roundFloat(Math.max(0.04, duration / 5), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset - dx } },
          { id: "kf_2", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset + dx } },
          { id: "kf_3", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset - Math.round(dx * 0.6) } },
          { id: "kf_4", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset + Math.round(dx * 0.4) } },
          { id: "kf_5", duration: step, warper: "easein", pauseBefore: 0, props: { xoffset: base.xoffset } },
        ],
      };
    },
  },
  {
    id: "lean_in",
    category: "acting",
    scope: "sprite",
    label: "Step Closer",
    labelZh: "凑近镜头",
    labelJa: "一歩近づく",
    defaultDuration: 0.45,
    defaultWarper: "easein_cubic",
    build(base, { duration, intensity, warper }) {
      const nextZoom = roundFloat(base.zoom * (1 + 0.14 * intensity), 3);
      const dy = Math.round(24 * intensity);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { zoom: nextZoom, yoffset: base.yoffset + dy } },
        ],
      };
    },
  },
  {
    id: "breathing_idle",
    category: "acting",
    scope: "sprite",
    label: "Breathing Loop",
    labelZh: "轻微呼吸循环",
    labelJa: "呼吸ループ",
    defaultDuration: 2.4,
    defaultWarper: "ease",
    build(base, { duration, intensity }) {
      const dy = Math.round(6 * intensity);
      const half = roundFloat(Math.max(0.4, duration / 2), 3);
      return {
        startFromCurrent: true,
        repeat: true,
        keyframes: [
          { id: "kf_1", duration: half, warper: "ease", pauseBefore: 0, props: { yoffset: base.yoffset - dy } },
          { id: "kf_2", duration: half, warper: "ease", pauseBefore: 0, props: { yoffset: base.yoffset } },
        ],
      };
    },
  },
  {
    id: "dim_inactive",
    category: "acting",
    scope: "sprite",
    label: "Dim (Not Speaking)",
    labelZh: "非说话变暗",
    labelJa: "非発話ディム",
    defaultDuration: 0.25,
    defaultWarper: "ease",
    build(_base, { duration, intensity, warper }) {
      const dim = roundFloat(clamp(-0.28 * intensity, -0.75, -0.05), 3);
      const sat = roundFloat(clamp(1 - 0.22 * intensity, 0.2, 1), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          {
            id: "kf_1",
            duration,
            warper,
            pauseBefore: 0,
            props: {
              matrixcolor: { brightness: dim, saturation: sat, contrast: 1, sepia: 0, tint: "#ffffff" },
            },
          },
        ],
      };
    },
  },
  {
    id: "focus_brighten",
    category: "acting",
    scope: "sprite",
    label: "Highlight Speaker",
    labelZh: "聚焦提亮复位",
    labelJa: "話者ハイライト復帰",
    defaultDuration: 0.22,
    defaultWarper: "easein_quad",
    build(base, { duration, intensity, warper }) {
      const nextZoom = roundFloat(base.zoom * (1 + 0.03 * intensity), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          {
            id: "kf_1",
            duration,
            warper,
            pauseBefore: 0,
            props: {
              zoom: nextZoom,
              matrixcolor: { brightness: 0, saturation: 1, contrast: 1, sepia: 0, tint: "#ffffff" },
            },
          },
        ],
      };
    },
  },
  {
    id: "flashback_sepia",
    category: "acting",
    scope: "both",
    label: "Flashback Sepia",
    labelZh: "回忆泛黄滤镜",
    labelJa: "回想セピア調",
    defaultDuration: 0.6,
    defaultWarper: "ease",
    build(_base, { duration, intensity, warper }) {
      const sepia = roundFloat(clamp(0.75 * intensity, 0.1, 1), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          {
            id: "kf_1",
            duration,
            warper,
            pauseBefore: 0,
            props: {
              matrixcolor: { brightness: -0.06, saturation: 0.8, contrast: 1.05, sepia, tint: "#ffeed4" },
            },
          },
        ],
      };
    },
  },

  // Camera
  {
    id: "cam_zoom_in",
    category: "camera",
    scope: "camera",
    label: "Camera Push In",
    labelZh: "镜头推进特写",
    labelJa: "カメラズームイン",
    defaultDuration: 0.8,
    defaultWarper: "easein_cubic",
    build(base, { duration, intensity, warper }) {
      const nextZoom = roundFloat(base.zoom * (1 + 0.18 * intensity), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { zoom: nextZoom } },
        ],
      };
    },
  },
  {
    id: "cam_zoom_out",
    category: "camera",
    scope: "camera",
    label: "Camera Pull Back",
    labelZh: "镜头拉远复位",
    labelJa: "カメラズームアウト",
    defaultDuration: 0.8,
    defaultWarper: "easein_cubic",
    build(_base, { duration, warper }) {
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration, warper, pauseBefore: 0, props: { xpos: 0.5, ypos: 0.5, zoom: 1.0, rotate: 0 } },
        ],
      };
    },
  },
  {
    id: "cam_shake",
    category: "camera",
    scope: "camera",
    label: "Camera Shake",
    labelZh: "镜头震动",
    labelJa: "カメラシェイク",
    defaultDuration: 0.35,
    defaultWarper: "linear",
    build(base, { duration, intensity }) {
      const dx = Math.round(18 * intensity);
      const dy = Math.round(12 * intensity);
      const step = roundFloat(Math.max(0.04, duration / 5), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset - dx, yoffset: base.yoffset - dy } },
          { id: "kf_2", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset + dx, yoffset: base.yoffset + dy } },
          { id: "kf_3", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset - Math.round(dx * 0.5), yoffset: base.yoffset + Math.round(dy * 0.5) } },
          { id: "kf_4", duration: step, warper: "linear", pauseBefore: 0, props: { xoffset: base.xoffset + Math.round(dx * 0.35), yoffset: base.yoffset - Math.round(dy * 0.35) } },
          { id: "kf_5", duration: step, warper: "easein", pauseBefore: 0, props: { xoffset: base.xoffset, yoffset: base.yoffset } },
        ],
      };
    },
  },
]);

export function getMotionPresetById(presetId) {
  return MOTION_PRESETS.find((preset) => preset.id === presetId) || null;
}

export function sampleWarperSvgPath(warperName, width = 64, height = 34, pad = 4, steps = 20) {
  const innerW = Math.max(4, width - pad * 2);
  const innerH = Math.max(4, height - pad * 2);
  const pts = [];
  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const v = evaluateWarper(warperName, t);
    const x = roundFloat(pad + t * innerW, 2);
    const y = roundFloat(height - pad - clamp(v, -0.35, 1.35) * innerH, 2);
    pts.push(`${i === 0 ? "M" : "L"} ${x} ${y}`);
  }
  return pts.join(" ");
}

export const PARALLEL_TRACK_TEMPLATES = Object.freeze([
  {
    id: "hover_bob",
    group: "position",
    label: "Hover / Breathing Bob",
    labelZh: "悬浮上下呼吸",
    labelZhTw: "懸浮上下呼吸",
    labelJa: "上下の浮遊・呼吸",
    build(rawBase) {
      const base = normalizeStageTransform(rawBase);
      return {
        name: "Hover Bob",
        group: "position",
        repeat: true,
        repeatCount: 0,
        keyframes: [
          createKeyframe(0, { duration: 0.75, warper: "ease", props: { yoffset: base.yoffset - 14 } }),
          createKeyframe(1, { duration: 0.75, warper: "ease", props: { yoffset: base.yoffset } }),
        ],
      };
    },
  },
  {
    id: "pulse_scale",
    group: "scale",
    label: "Breathing Pulse (Zoom)",
    labelZh: "呼吸微缩放",
    labelZhTw: "呼吸微縮放",
    labelJa: "呼吸ズーム脈動",
    build(rawBase) {
      const base = normalizeStageTransform(rawBase);
      return {
        name: "Breathing Pulse",
        group: "scale",
        repeat: true,
        repeatCount: 0,
        keyframes: [
          createKeyframe(0, { duration: 0.9, warper: "ease", props: { yzoom: roundFloat(base.yzoom * 1.028, 3) } }),
          createKeyframe(1, { duration: 0.9, warper: "ease", props: { yzoom: base.yzoom } }),
        ],
      };
    },
  },
  {
    id: "gentle_sway",
    group: "rotate",
    label: "Gentle Sway (Rotate)",
    labelZh: "轻柔左右摇摆",
    labelZhTw: "輕柔左右搖擺",
    labelJa: "ゆったり揺れ回転",
    build(rawBase) {
      const base = normalizeStageTransform(rawBase);
      return {
        name: "Gentle Sway",
        group: "rotate",
        repeat: true,
        repeatCount: 0,
        keyframes: [
          createKeyframe(0, { duration: 0.9, warper: "ease", props: { rotate: roundFloat(base.rotate - 2.5, 2) } }),
          createKeyframe(1, { duration: 0.9, warper: "ease", props: { rotate: roundFloat(base.rotate + 2.5, 2) } }),
          createKeyframe(2, { duration: 0.9, warper: "ease", props: { rotate: base.rotate } }),
        ],
      };
    },
  },
  {
    id: "fade_in_parallel",
    group: "alpha",
    label: "Parallel Fade In",
    labelZh: "并行渐显淡入",
    labelZhTw: "並行漸顯淡入",
    labelJa: "並列フェードイン",
    build(rawBase) {
      const base = normalizeStageTransform(rawBase);
      return {
        name: "Fade In",
        group: "alpha",
        repeat: false,
        repeatCount: 0,
        keyframes: [
          createKeyframe(0, { duration: 0, warper: "linear", props: { alpha: 0 } }),
          createKeyframe(1, { duration: 0.55, warper: "easein", props: { alpha: base.alpha } }),
        ],
      };
    },
  },
  {
    id: "focus_blur_clear",
    group: "fx",
    label: "Defocus -> Sharp Focus (Blur)",
    labelZh: "景深失焦转清晰",
    labelZhTw: "景深失焦轉清晰",
    labelJa: "ピンボケ→ピント合焦",
    build() {
      return {
        name: "Focus Pull",
        group: "fx",
        repeat: false,
        repeatCount: 0,
        keyframes: [
          createKeyframe(0, { duration: 0, warper: "linear", props: { blur: 16 } }),
          createKeyframe(1, { duration: 0.7, warper: "easein_cubic", props: { blur: 0 } }),
        ],
      };
    },
  },
  {
    id: "cutin_reveal",
    group: "fx",
    label: "Cut-In Strip Reveal (Crop)",
    labelZh: "立绘特写条展开 (Cut-in)",
    labelZhTw: "立繪特寫條展開 (Cut-in)",
    labelJa: "カットイン帯展開 (Crop)",
    build() {
      return {
        name: "Cut-In Strip",
        group: "fx",
        repeat: false,
        repeatCount: 0,
        keyframes: [
          createKeyframe(0, { duration: 0, warper: "linear", props: { crop: { x: 0, y: 0.34, w: 1, h: 0.06 } } }),
          createKeyframe(1, { duration: 0.32, warper: "easein_cubic", props: { crop: { x: 0, y: 0.14, w: 1, h: 0.42 } } }),
        ],
      };
    },
  },
]);

export function createKeyframe(index = 0, overrides = {}) {
  const knot = normalizeKnot(overrides.knot);
  return {
    id: overrides.id || `kf_${Date.now()}_${index}`,
    duration: roundFloat(Math.max(0, toFiniteNumber(overrides.duration, index === 0 ? 0 : 0.45)), 3),
    warper: WARPER_LIST.includes(overrides.warper) ? overrides.warper : "easein_quad",
    pauseBefore: roundFloat(Math.max(0, toFiniteNumber(overrides.pauseBefore, 0)), 3),
    knot,
    props: normalizeKeyframeProps(overrides.props),
  };
}

export function normalizeKnot(rawKnot = null) {
  if (!rawKnot || typeof rawKnot !== "object") {
    return null;
  }
  const x = Number(rawKnot.x);
  const y = Number(rawKnot.y);
  if (!Number.isFinite(x) || !Number.isFinite(y)) {
    return null;
  }
  return { x: roundFloat(x, 4), y: roundFloat(y, 4) };
}

const KEYFRAME_NUMERIC_KEYS = [
  "xpos", "ypos", "xanchor", "yanchor", "xoffset", "yoffset",
  "zoom", "xzoom", "yzoom", "rotate", "alpha", "zpos", "blur",
];

export function normalizeKeyframeProps(rawProps = null) {
  if (!rawProps || typeof rawProps !== "object") {
    return {};
  }
  const out = {};
  KEYFRAME_NUMERIC_KEYS.forEach((key) => {
    if (rawProps[key] !== undefined && rawProps[key] !== null && rawProps[key] !== "") {
      const val = Number(rawProps[key]);
      if (Number.isFinite(val)) {
        out[key] = (key === "xoffset" || key === "yoffset" || key === "zpos")
          ? Math.round(val)
          : roundFloat(val, key === "blur" ? 1 : 3);
      }
    }
  });
  if (rawProps.matrixcolor && typeof rawProps.matrixcolor === "object") {
    out.matrixcolor = normalizeMatrixColor(rawProps.matrixcolor);
  }
  if (rawProps.crop !== undefined) {
    out.crop = rawProps.crop === null ? null : normalizeStageCrop(rawProps.crop);
  }
  return out;
}

export function createParallelTrack(index = 0, overrides = {}) {
  const kfs = Array.isArray(overrides.keyframes)
    ? overrides.keyframes.map((kf, idx) => createKeyframe(idx, kf))
    : [];
  const rawRepeatCount = Math.max(0, Math.round(toFiniteNumber(overrides.repeatCount, 0)));
  return {
    id: overrides.id || `trk_${Date.now()}_${index}`,
    name: `${overrides.name || `Track ${index + 1}`}`.trim(),
    group: `${overrides.group || "all"}`,
    enabled: overrides.enabled !== false,
    repeat: Boolean(overrides.repeat),
    repeatCount: overrides.repeat ? 0 : rawRepeatCount,
    keyframes: kfs,
  };
}

export const CHANNEL_DEFS = Object.freeze([
  { id: "position", keys: ["xpos", "ypos", "xoffset", "yoffset"], label: "Position", labelZh: "位置", labelZhTw: "位置", labelJa: "位置" },
  { id: "scale", keys: ["zoom", "xzoom", "yzoom"], label: "Scale", labelZh: "缩放", labelZhTw: "縮放", labelJa: "拡大縮小" },
  { id: "rotate", keys: ["rotate"], label: "Rotation", labelZh: "旋转", labelZhTw: "旋轉", labelJa: "回転" },
  { id: "opacity", keys: ["alpha"], label: "Opacity", labelZh: "不透明度", labelZhTw: "不透明度", labelJa: "不透明度" },
  { id: "blur", keys: ["blur"], label: "Blur", labelZh: "模糊", labelZhTw: "模糊", labelJa: "ぼかし" },
  { id: "crop", keys: ["crop"], label: "Crop / Mask", labelZh: "裁剪蒙版", labelZhTw: "裁切遮罩", labelJa: "切り抜き" },
  { id: "color", keys: ["matrixcolor"], label: "Color", labelZh: "调色", labelZhTw: "調色", labelJa: "色調補正" },
]);

export const CHANNEL_IDS = Object.freeze(CHANNEL_DEFS.map((c) => c.id));

export function getChannelDef(channelId) {
  return CHANNEL_DEFS.find((c) => c.id === channelId) || null;
}

export function extractChannelProps(pose, channelId) {
  const def = getChannelDef(channelId);
  if (!def || !pose) return {};
  const t = normalizeStageTransform(pose);
  const out = {};
  def.keys.forEach((k) => {
    if (k === "matrixcolor") {
      out.matrixcolor = normalizeMatrixColor(t.matrixcolor);
    } else if (k === "crop") {
      out.crop = t.crop ? { ...t.crop } : null;
    } else {
      out[k] = t[k];
    }
  });
  return out;
}

export function createChannelKeyframe(channelId, index = 0, overrides = {}) {
  const def = getChannelDef(channelId);
  const rawProps = normalizeKeyframeProps(overrides.props);
  const filteredProps = {};
  if (def) {
    def.keys.forEach((k) => {
      if (rawProps[k] !== undefined) {
        filteredProps[k] = rawProps[k];
      }
    });
  } else {
    Object.assign(filteredProps, rawProps);
  }
  return {
    id: overrides.id || `ckf_${channelId}_${Date.now()}_${index}`,
    time: roundFloat(Math.max(0, toFiniteNumber(overrides.time, 0)), 2),
    warper: WARPER_LIST.includes(overrides.warper) ? overrides.warper : "easein_quad",
    knot: channelId === "position" ? normalizeKnot(overrides.knot) : null,
    props: filteredProps,
  };
}

export function normalizeChannelsMap(rawChannels = null) {
  const out = {};
  CHANNEL_IDS.forEach((cid) => {
    const arr = rawChannels && Array.isArray(rawChannels[cid]) ? rawChannels[cid] : [];
    out[cid] = arr
      .map((kf, idx) => createChannelKeyframe(cid, idx, kf))
      .sort((a, b) => a.time - b.time);
  });
  return out;
}

export function hasAnyChannelKeyframes(motion) {
  if (!motion?.channels) return false;
  return CHANNEL_IDS.some((cid) => Array.isArray(motion.channels[cid]) && motion.channels[cid].length > 0);
}

export function findChannelKeyframeAtTime(motion, channelId, timeSec, tolerance = 0.03) {
  const list = motion?.channels?.[channelId];
  if (!Array.isArray(list) || !list.length) return null;
  const t = roundFloat(Math.max(0, toFiniteNumber(timeSec, 0)), 2);
  let bestIdx = -1;
  let bestDist = Infinity;
  list.forEach((kf, idx) => {
    const d = Math.abs(kf.time - t);
    if (d <= tolerance && d < bestDist) {
      bestDist = d;
      bestIdx = idx;
    }
  });
  return bestIdx >= 0 ? { kf: list[bestIdx], index: bestIdx } : null;
}

export function getPrevNextChannelKeyframeTime(motion, channelId, timeSec, eps = 0.02) {
  const list = motion?.channels?.[channelId];
  if (!Array.isArray(list) || !list.length) return { prevTime: null, nextTime: null };
  const t = roundFloat(Math.max(0, toFiniteNumber(timeSec, 0)), 2);
  let prevTime = null;
  let nextTime = null;
  list.forEach((kf) => {
    if (kf.time < t - eps) {
      prevTime = kf.time;
    } else if (kf.time > t + eps && nextTime === null) {
      nextTime = kf.time;
    }
  });
  return { prevTime, nextTime };
}

export function upsertChannelKeyframe(motion, channelId, timeSec, poseOrProps, { warper = null, knot = undefined } = {}) {
  if (!motion || !CHANNEL_IDS.includes(channelId)) return null;
  if (!motion.channels) {
    motion.channels = normalizeChannelsMap(null);
  }
  const list = motion.channels[channelId] || (motion.channels[channelId] = []);
  const t = roundFloat(Math.max(0, toFiniteNumber(timeSec, 0)), 2);
  const props = poseOrProps && typeof poseOrProps === "object" && "coordMode" in poseOrProps
    ? extractChannelProps(poseOrProps, channelId)
    : createChannelKeyframe(channelId, 0, { props: poseOrProps }).props;

  const existing = findChannelKeyframeAtTime(motion, channelId, t, 0.025);
  if (existing) {
    existing.kf.props = { ...existing.kf.props, ...props };
    if (warper && WARPER_LIST.includes(warper)) {
      existing.kf.warper = warper;
    }
    if (knot !== undefined && channelId === "position") {
      existing.kf.knot = normalizeKnot(knot);
    }
    motion.mode = "channels";
    return existing.kf;
  }

  const created = createChannelKeyframe(channelId, list.length, {
    time: t,
    warper: warper || "easein_quad",
    knot: channelId === "position" ? knot : null,
    props,
  });
  list.push(created);
  list.sort((a, b) => a.time - b.time);
  motion.mode = "channels";
  return created;
}

export function removeChannelKeyframe(motion, channelId, timeSecOrId) {
  const list = motion?.channels?.[channelId];
  if (!Array.isArray(list) || !list.length) return false;
  let idx = -1;
  if (typeof timeSecOrId === "string") {
    idx = list.findIndex((k) => k.id === timeSecOrId);
  } else {
    const found = findChannelKeyframeAtTime(motion, channelId, Number(timeSecOrId), 0.03);
    if (found) idx = found.index;
  }
  if (idx < 0) return false;
  list.splice(idx, 1);
  if (motion.mode === "channels" && !hasAnyChannelKeyframes(motion) && !(motion.parallelTracks || []).length) {
    motion.mode = "none";
  }
  return true;
}

export function convertChannelToSequentialKeyframes(channelKfs = [], channelId = "position") {
  const sorted = (channelKfs || [])
    .map((kf, idx) => createChannelKeyframe(channelId, idx, kf))
    .sort((a, b) => a.time - b.time);
  if (!sorted.length) return [];

  const seq = [];
  const first = sorted[0];
  seq.push(createKeyframe(0, {
    id: first.id,
    duration: 0,
    pauseBefore: 0,
    warper: "linear",
    knot: null,
    props: first.props,
  }));

  for (let i = 1; i < sorted.length; i += 1) {
    const prev = sorted[i - 1];
    const cur = sorted[i];
    const pauseBefore = i === 1 && prev.time > 0 ? roundFloat(prev.time, 3) : 0;
    const duration = roundFloat(Math.max(0, cur.time - prev.time), 3);
    seq.push(createKeyframe(i, {
      id: cur.id,
      duration,
      pauseBefore,
      warper: cur.warper || "easein_quad",
      knot: channelId === "position" ? cur.knot : null,
      props: cur.props,
    }));
  }
  return seq;
}

export function convertKeyframesToChannels(keyframes = [], baseTransform = null) {
  const base = normalizeStageTransform(baseTransform);
  const channels = normalizeChannelsMap(null);
  if (!Array.isArray(keyframes) || !keyframes.length) {
    return channels;
  }
  let cursor = 0;
  const touchedChannels = new Set();
  keyframes.forEach((kf) => {
    const props = kf.props || {};
    CHANNEL_DEFS.forEach((def) => {
      if (def.keys.some((k) => props[k] !== undefined)) {
        touchedChannels.add(def.id);
      }
    });
  });

  // Seed t=0.00s for touched channels from base transform if first keyframe occurs after 0s
  const firstTime = (keyframes[0]?.pauseBefore || 0) + (keyframes[0]?.duration || 0);
  if (firstTime > 0.001) {
    touchedChannels.forEach((cid) => {
      channels[cid].push(createChannelKeyframe(cid, 0, {
        time: 0,
        warper: "linear",
        props: extractChannelProps(base, cid),
      }));
    });
  }

  let running = { ...base, crop: base.crop ? { ...base.crop } : null, matrixcolor: { ...base.matrixcolor } };
  keyframes.forEach((kf, idx) => {
    cursor = roundFloat(cursor + (kf.pauseBefore || 0) + (kf.duration || 0), 2);
    const props = kf.props || {};
    running = {
      ...running,
      ...props,
      crop: props.crop !== undefined ? (props.crop ? { ...props.crop } : null) : running.crop,
      matrixcolor: props.matrixcolor ? normalizeMatrixColor(props.matrixcolor) : running.matrixcolor,
    };
    CHANNEL_DEFS.forEach((def) => {
      if (def.keys.some((k) => props[k] !== undefined)) {
        channels[def.id].push(createChannelKeyframe(def.id, idx + 1, {
          time: cursor,
          warper: kf.warper || "easein_quad",
          knot: def.id === "position" ? kf.knot : null,
          props: extractChannelProps(running, def.id),
        }));
      }
    });
  });

  CHANNEL_IDS.forEach((cid) => {
    channels[cid].sort((a, b) => a.time - b.time);
  });
  return channels;
}

export function normalizeStageMotion(raw = null) {
  if (!raw || typeof raw !== "object") {
    return {
      mode: "none",
      exportMode: "inline",
      transformRef: "",
      presetId: "",
      presetDuration: 0.45,
      presetIntensity: 1.0,
      presetWarper: "easein_quad",
      startFromCurrent: false,
      repeat: false,
      repeatCount: 0,
      keyframes: [],
      parallelTracks: [],
      channels: normalizeChannelsMap(null),
    };
  }
  const mode = ["none", "preset", "keyframes", "channels"].includes(raw.mode) ? raw.mode : "none";
  const exportMode = raw.exportMode === "transform" ? "transform" : "inline";
  const keyframes = Array.isArray(raw.keyframes)
    ? raw.keyframes.map((kf, idx) => createKeyframe(idx, kf))
    : [];
  const parallelTracks = Array.isArray(raw.parallelTracks)
    ? raw.parallelTracks.map((trk, idx) => createParallelTrack(idx, trk))
    : [];
  const channels = normalizeChannelsMap(raw.channels);
  const repeat = Boolean(raw.repeat);
  const repeatCount = repeat ? 0 : Math.max(0, Math.round(toFiniteNumber(raw.repeatCount, 0)));

  return {
    mode,
    exportMode,
    transformRef: `${raw.transformRef || ""}`.trim(),
    presetId: `${raw.presetId || ""}`.trim(),
    presetDuration: roundFloat(clamp(toFiniteNumber(raw.presetDuration, 0.45), 0.05, 20), 3),
    presetIntensity: roundFloat(clamp(toFiniteNumber(raw.presetIntensity, 1.0), 0.1, 3.0), 2),
    presetWarper: WARPER_LIST.includes(raw.presetWarper) ? raw.presetWarper : "easein_quad",
    startFromCurrent: Boolean(raw.startFromCurrent),
    repeat,
    repeatCount,
    keyframes,
    parallelTracks,
    channels,
  };
}

function compileKeyframeSequence(keyframes, base) {
  let current = {
    ...base,
    crop: base.crop ? { ...base.crop } : null,
    matrixcolor: { ...base.matrixcolor },
  };
  let cursor = 0;
  const segments = [];
  const touchedKeys = new Set();

  (keyframes || []).forEach((kf, idx) => {
    const pauseBefore = Math.max(0, toFiniteNumber(kf.pauseBefore, 0));
    if (pauseBefore > 0) {
      segments.push({
        kind: "pause",
        keyframeIndex: idx,
        startTime: cursor,
        endTime: cursor + pauseBefore,
        duration: pauseBefore,
        warper: "linear",
        knot: null,
        from: { ...current, crop: current.crop ? { ...current.crop } : null, matrixcolor: { ...current.matrixcolor } },
        to: { ...current, crop: current.crop ? { ...current.crop } : null, matrixcolor: { ...current.matrixcolor } },
      });
      cursor += pauseBefore;
    }

    const fromState = {
      ...current,
      crop: current.crop ? { ...current.crop } : null,
      matrixcolor: { ...current.matrixcolor },
    };
    Object.keys(kf.props || {}).forEach((k) => touchedKeys.add(k));

    const toState = {
      ...current,
      ...kf.props,
      crop: kf.props.crop !== undefined
        ? (kf.props.crop ? { ...kf.props.crop } : null)
        : (current.crop ? { ...current.crop } : null),
      matrixcolor: kf.props.matrixcolor
        ? normalizeMatrixColor(kf.props.matrixcolor)
        : { ...current.matrixcolor },
    };
    const duration = Math.max(0, toFiniteNumber(kf.duration, 0));

    segments.push({
      kind: duration <= 0 ? "instant" : "tween",
      keyframeIndex: idx,
      startTime: cursor,
      endTime: cursor + duration,
      duration,
      warper: kf.warper || "easein_quad",
      knot: normalizeKnot(kf.knot),
      from: fromState,
      to: toState,
      props: kf.props,
    });
    cursor += duration;
    current = toState;
  });

  return {
    segments,
    totalDuration: roundFloat(cursor, 4),
    finalState: current,
    touchedKeys: Array.from(touchedKeys),
  };
}

/**
 * Compile a StageMotion (preset or custom keyframes + parallel tracks) into concrete sequential segments.
 */
export function compileStageMotion(rawMotion, rawBaseTransform) {
  const motion = normalizeStageMotion(rawMotion);
  const base = normalizeStageTransform(rawBaseTransform);

  let effectiveKeyframes = [];
  let startFromCurrent = motion.startFromCurrent;
  let repeat = motion.repeat;
  let repeatCount = motion.repeatCount;

  if (motion.mode === "preset" && motion.presetId) {
    const preset = getMotionPresetById(motion.presetId);
    if (preset) {
      const built = preset.build(base, {
        duration: motion.presetDuration || preset.defaultDuration,
        intensity: motion.presetIntensity || 1,
        warper: motion.presetWarper || preset.defaultWarper,
      });
      effectiveKeyframes = built.keyframes.map((kf, idx) => createKeyframe(idx, kf));
      startFromCurrent = built.startFromCurrent;
      repeat = motion.repeat || built.repeat;
      if (repeat) repeatCount = 0;
    }
  } else if (motion.mode === "keyframes") {
    effectiveKeyframes = motion.keyframes;
  }

  const compiledTracks = ((motion.mode === "keyframes" || motion.mode === "channels") ? motion.parallelTracks : [])
    .filter((trk) => trk.enabled && trk.keyframes.length > 0)
    .map((trk) => {
      const seq = compileKeyframeSequence(trk.keyframes, base);
      const effectiveDur = trk.repeatCount > 0 ? roundFloat(seq.totalDuration * trk.repeatCount, 4) : seq.totalDuration;
      return {
        id: trk.id,
        name: trk.name,
        group: trk.group,
        repeat: trk.repeat,
        repeatCount: trk.repeatCount,
        keyframes: trk.keyframes,
        segments: seq.segments,
        cycleDuration: seq.totalDuration,
        totalDuration: effectiveDur,
        finalState: seq.finalState,
        touchedKeys: seq.touchedKeys,
      };
    });

  // Compile per-property independent channels (CapCut / AE mode)
  if (motion.mode === "channels") {
    const channelTracks = [];
    let maxChannelCycle = 0;
    CHANNEL_DEFS.forEach((def) => {
      const chKfs = motion.channels?.[def.id] || [];
      if (!chKfs.length) return;
      const seqKfs = convertChannelToSequentialKeyframes(chKfs, def.id);
      const seq = compileKeyframeSequence(seqKfs, base);
      const span = Math.max(seq.totalDuration, chKfs[chKfs.length - 1]?.time || 0);
      maxChannelCycle = Math.max(maxChannelCycle, span);
      channelTracks.push({
        id: `ch_${def.id}`,
        channelId: def.id,
        name: def.label,
        group: def.id,
        repeat,
        repeatCount,
        keyframes: seqKfs,
        rawChannelKeyframes: chKfs,
        segments: seq.segments,
        cycleDuration: roundFloat(span, 4),
        totalDuration: repeatCount > 0 ? roundFloat(span * repeatCount, 4) : roundFloat(span, 4),
        finalState: seq.finalState,
        touchedKeys: def.keys,
      });
    });

    // Keep all channel tracks phase-locked when looping
    if ((repeat || repeatCount > 0) && maxChannelCycle > 0) {
      channelTracks.forEach((ct) => {
        ct.cycleDuration = roundFloat(maxChannelCycle, 4);
        ct.totalDuration = repeatCount > 0 ? roundFloat(maxChannelCycle * repeatCount, 4) : roundFloat(maxChannelCycle, 4);
      });
    }

    const allParallel = [...channelTracks, ...compiledTracks];
    const maxDur = Math.max(0, ...allParallel.map((t) => t.totalDuration || 0));
    const anyInfinite = repeat || allParallel.some((t) => t.repeat);
    const posTrack = channelTracks.find((t) => t.channelId === "position");

    return {
      mode: "channels",
      startFromCurrent: false,
      repeat: anyInfinite,
      mainRepeat: repeat,
      repeatCount,
      keyframes: posTrack ? posTrack.keyframes : [],
      segments: posTrack ? posTrack.segments : [],
      cycleDuration: roundFloat(maxChannelCycle, 4),
      totalDuration: roundFloat(maxDur, 4),
      finalState: base,
      parallelTracks: allParallel,
      channelTracks,
    };
  }

  const mainSeq = compileKeyframeSequence(effectiveKeyframes, base);

  const mainEffectiveDur = repeatCount > 0 ? roundFloat(mainSeq.totalDuration * repeatCount, 4) : mainSeq.totalDuration;
  const maxDur = Math.max(
    mainEffectiveDur,
    ...compiledTracks.map((t) => t.totalDuration || 0),
  );
  const anyInfinite = repeat || compiledTracks.some((t) => t.repeat);

  return {
    mode: motion.mode,
    startFromCurrent,
    repeat: anyInfinite,
    mainRepeat: repeat,
    repeatCount,
    keyframes: effectiveKeyframes,
    segments: mainSeq.segments,
    cycleDuration: mainSeq.totalDuration,
    totalDuration: roundFloat(maxDur, 4),
    finalState: mainSeq.finalState,
    parallelTracks: compiledTracks,
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function quadBezier(p0, k, p1, t) {
  const u = 1 - t;
  return u * u * p0 + 2 * u * t * k + t * t * p1;
}

function lerpCrop(fromCrop, toCrop, t) {
  if (!fromCrop && !toCrop) return null;
  const a = fromCrop || { x: 0, y: 0, w: 1, h: 1 };
  const b = toCrop || { x: 0, y: 0, w: 1, h: 1 };
  return normalizeStageCrop({
    x: lerp(a.x, b.x, t),
    y: lerp(a.y, b.y, t),
    w: lerp(a.w, b.w, t),
    h: lerp(a.h, b.h, t),
  });
}

function lerpMatrixColor(fromMc, toMc, t) {
  const a = normalizeMatrixColor(fromMc);
  const b = normalizeMatrixColor(toMc);
  const cA = hexToRgb(a.tint);
  const cB = hexToRgb(b.tint);
  return {
    brightness: roundFloat(lerp(a.brightness, b.brightness, t), 3),
    saturation: roundFloat(lerp(a.saturation, b.saturation, t), 3),
    contrast: roundFloat(lerp(a.contrast, b.contrast, t), 3),
    sepia: roundFloat(lerp(a.sepia, b.sepia, t), 3),
    tint: rgbToHex(lerp(cA.r, cB.r, t), lerp(cA.g, cB.g, t), lerp(cA.b, cB.b, t)),
  };
}

function evaluateSequenceAtTime(segments, cycleDuration, repeat, repeatCount, finalState, base, rawTimeSec) {
  if (!segments || !segments.length) {
    return base;
  }
  let timeSec = Math.max(0, toFiniteNumber(rawTimeSec, 0));
  if (cycleDuration > 0 && repeat) {
    timeSec = timeSec % cycleDuration;
  } else if (cycleDuration > 0 && repeatCount > 0) {
    const maxTime = cycleDuration * repeatCount;
    if (timeSec >= maxTime) {
      return finalState;
    }
    timeSec = timeSec % cycleDuration;
  } else if (timeSec >= cycleDuration) {
    return finalState;
  }

  let active = segments[0];
  for (const seg of segments) {
    if (seg.duration === 0 && timeSec >= seg.startTime) {
      active = seg;
      continue;
    }
    if (timeSec >= seg.startTime && timeSec <= seg.endTime) {
      active = seg;
      break;
    }
    if (timeSec > seg.endTime) {
      active = seg;
    }
  }

  if (active.kind === "instant" || active.duration <= 0) {
    return active.to;
  }
  if (active.kind === "pause") {
    return active.from;
  }

  const localT = clamp((timeSec - active.startTime) / active.duration, 0, 1);
  const eased = evaluateWarper(active.warper, localT);

  const interpolated = { ...active.from };
  KEYFRAME_NUMERIC_KEYS.forEach((key) => {
    if (active.from[key] !== active.to[key]) {
      interpolated[key] = lerp(active.from[key], active.to[key], eased);
    }
  });
  if (active.knot) {
    interpolated.xpos = quadBezier(active.from.xpos, active.knot.x, active.to.xpos, eased);
    interpolated.ypos = quadBezier(active.from.ypos, active.knot.y, active.to.ypos, eased);
  }
  interpolated.crop = lerpCrop(active.from.crop, active.to.crop, eased);
  interpolated.matrixcolor = lerpMatrixColor(active.from.matrixcolor, active.to.matrixcolor, eased);
  return interpolated;
}

export function evaluateMotionAtTime(compiled, baseTransform, rawTimeSec) {
  const base = normalizeStageTransform(baseTransform);
  if (!compiled) {
    return base;
  }
  const isChannelsMode = compiled.mode === "channels";
  const hasMain = !isChannelsMode && compiled.segments && compiled.segments.length > 0;
  const hasParallel = compiled.parallelTracks && compiled.parallelTracks.length > 0;
  if (!hasMain && !hasParallel) {
    return base;
  }

  const result = hasMain
    ? {
      ...evaluateSequenceAtTime(
        compiled.segments,
        compiled.cycleDuration ?? compiled.totalDuration,
        compiled.mainRepeat ?? compiled.repeat,
        compiled.repeatCount || 0,
        compiled.finalState,
        base,
        rawTimeSec,
      ),
    }
    : { ...base, crop: base.crop ? { ...base.crop } : null, matrixcolor: { ...base.matrixcolor } };

  if (hasParallel) {
    compiled.parallelTracks.forEach((trk) => {
      const trkPose = evaluateSequenceAtTime(
        trk.segments,
        trk.cycleDuration,
        trk.repeat,
        trk.repeatCount || 0,
        trk.finalState,
        base,
        rawTimeSec,
      );
      (trk.touchedKeys || []).forEach((k) => {
        if (k === "matrixcolor") {
          result.matrixcolor = { ...trkPose.matrixcolor };
        } else if (k === "crop") {
          result.crop = trkPose.crop ? { ...trkPose.crop } : null;
        } else {
          result[k] = trkPose[k];
        }
      });
    });
  }

  return result;
}

/**
 * Format ATL property tokens for a single step/header line.
 */
function buildAtlPropTokens(props, coordMode, { emitNeutralMatrixColor = false, emitNeutralCrop = false, knot = null } = {}) {
  const tokens = [];
  const hasKnot = Boolean(knot && props.xpos !== undefined && props.ypos !== undefined);
  if (hasKnot) {
    tokens.push(
      `pos (${formatRenpyCoordLiteral(props.xpos, coordMode)}, ${formatRenpyCoordLiteral(props.ypos, coordMode)}) knot (${formatRenpyCoordLiteral(knot.x, coordMode)}, ${formatRenpyCoordLiteral(knot.y, coordMode)})`,
    );
  } else {
    if (props.xpos !== undefined) tokens.push(`xpos ${formatRenpyCoordLiteral(props.xpos, coordMode)}`);
    if (props.ypos !== undefined) tokens.push(`ypos ${formatRenpyCoordLiteral(props.ypos, coordMode)}`);
  }
  if (props.xanchor !== undefined) tokens.push(`xanchor ${formatRenpyFloatLiteral(props.xanchor, 3)}`);
  if (props.yanchor !== undefined) tokens.push(`yanchor ${formatRenpyFloatLiteral(props.yanchor, 3)}`);
  if (props.xoffset !== undefined) tokens.push(`xoffset ${Math.round(props.xoffset)}`);
  if (props.yoffset !== undefined) tokens.push(`yoffset ${Math.round(props.yoffset)}`);
  if (props.zoom !== undefined) tokens.push(`zoom ${formatRenpyFloatLiteral(props.zoom, 3)}`);
  if (props.xzoom !== undefined) tokens.push(`xzoom ${formatRenpyFloatLiteral(props.xzoom, 3)}`);
  if (props.yzoom !== undefined) tokens.push(`yzoom ${formatRenpyFloatLiteral(props.yzoom, 3)}`);
  if (props.rotate !== undefined) tokens.push(`rotate ${formatRenpyFloatLiteral(props.rotate, 2)}`);
  if (props.alpha !== undefined) tokens.push(`alpha ${formatRenpyFloatLiteral(props.alpha, 3)}`);
  if (props.zpos !== undefined) tokens.push(`zpos ${Math.round(props.zpos)}`);
  if (props.blur !== undefined) tokens.push(`blur ${formatRenpyFloatLiteral(props.blur, 1)}`);
  if (props.crop !== undefined) {
    if (props.crop || emitNeutralCrop) {
      tokens.push(`crop ${formatRenpyCropExpr(props.crop)}`);
    }
  }
  if (props.matrixcolor !== undefined) {
    const expr = formatRenpyMatrixColorExpr(props.matrixcolor, { emitIdentityIfNeutral: emitNeutralMatrixColor });
    if (expr) {
      tokens.push(`matrixcolor ${expr}`);
    }
  }
  return tokens;
}

function buildKeyframeSequenceAtlLines(keyframes, coordMode, baseTransform, { repeat = false, repeatCount = 0 } = {}) {
  const seqLines = [];
  let sawMatrixColor = !isNeutralMatrixColor(baseTransform.matrixcolor);
  let sawCrop = !isNeutralCrop(baseTransform.crop);

  (keyframes || []).forEach((kf) => {
    if (kf.pauseBefore > 0) {
      seqLines.push(`pause ${formatRenpyFloatLiteral(kf.pauseBefore, 3)}`);
    }
    if (kf.props.matrixcolor && !isNeutralMatrixColor(kf.props.matrixcolor)) {
      sawMatrixColor = true;
    }
    if (kf.props.crop && !isNeutralCrop(kf.props.crop)) {
      sawCrop = true;
    }
    const tokens = buildAtlPropTokens(kf.props, coordMode, {
      emitNeutralMatrixColor: sawMatrixColor,
      emitNeutralCrop: sawCrop,
      knot: kf.duration > 0 ? kf.knot : null,
    });
    if (!tokens.length) {
      if (kf.duration > 0) {
        seqLines.push(`pause ${formatRenpyFloatLiteral(kf.duration, 3)}`);
      }
      return;
    }
    if (kf.duration <= 0) {
      seqLines.push(tokens.join(" "));
    } else {
      const warper = WARPER_LIST.includes(kf.warper) ? kf.warper : "ease";
      seqLines.push(`${warper} ${formatRenpyFloatLiteral(kf.duration, 3)} ${tokens.join(" ")}`);
    }
  });

  if (repeat) {
    seqLines.push("repeat");
  } else if (repeatCount > 0) {
    seqLines.push(`repeat ${Math.round(repeatCount)}`);
  }

  return seqLines;
}

/**
 * Generate clean Ren'Py 8.5.2 ATL block lines (without leading indentation) from stageTransform + stageMotion.
 */
export function generateStageAtlLines(rawTransform, rawMotion, { isCamera = false } = {}) {
  const transform = normalizeStageTransform(rawTransform, isCamera ? "truecenter" : "center");
  const motion = normalizeStageMotion(rawMotion);
  const compiled = compileStageMotion(motion, transform);
  const isChannels = motion.mode === "channels";
  const hasMainMotion = !isChannels && motion.mode !== "none" && compiled.keyframes.length > 0;
  const hasParallel = (motion.mode === "keyframes" || isChannels) && compiled.parallelTracks.length > 0;
  const hasMotion = hasMainMotion || hasParallel;
  const hasCustomBlend = normalizeBlendMode(transform.blend) !== "normal";

  if (!transform.enabled && !hasMotion && !hasCustomBlend) {
    return [];
  }

  const lines = [];
  const coordMode = transform.coordMode;
  lines.push("subpixel True");

  const allKeyframes = [
    ...compiled.keyframes,
    ...compiled.parallelTracks.flatMap((t) => t.keyframes || []),
  ];
  const hasRotation = (transform.enabled && Math.abs(transform.rotate) >= 0.01)
    || (hasMotion && allKeyframes.some((kf) => kf.props?.rotate !== undefined && Math.abs(kf.props.rotate) >= 0.01));
  if (hasRotation) {
    lines.push("transform_anchor True");
  }
  if (hasCustomBlend) {
    lines.push(`blend "${normalizeBlendMode(transform.blend)}"`);
  }

  // Emit base static placement when enabled (always emit xpos/ypos/xanchor/yanchor for both sprites & camera
  // so Ren'Py camera zooms/pans around the exact configured anchor instead of defaulting to top-left (0, 0)!)
  if (transform.enabled) {
    const baseProps = {
      xpos: transform.xpos,
      ypos: transform.ypos,
      xanchor: transform.xanchor,
      yanchor: transform.yanchor,
    };
    if (transform.xoffset !== 0) baseProps.xoffset = transform.xoffset;
    if (transform.yoffset !== 0) baseProps.yoffset = transform.yoffset;
    if (Math.abs(transform.zoom - 1) >= 0.001) baseProps.zoom = transform.zoom;
    if (Math.abs(transform.xzoom - 1) >= 0.001) baseProps.xzoom = transform.xzoom;
    if (Math.abs(transform.yzoom - 1) >= 0.001) baseProps.yzoom = transform.yzoom;
    if (Math.abs(transform.rotate) >= 0.01) baseProps.rotate = transform.rotate;
    if (Math.abs(transform.alpha - 1) >= 0.001) baseProps.alpha = transform.alpha;
    if (transform.zpos !== 0) baseProps.zpos = transform.zpos;
    if (transform.blur >= 0.05) baseProps.blur = transform.blur;
    if (!isNeutralCrop(transform.crop)) baseProps.crop = transform.crop;
    if (!isNeutralMatrixColor(transform.matrixcolor)) baseProps.matrixcolor = transform.matrixcolor;

    const baseTokens = buildAtlPropTokens(baseProps, coordMode, { emitNeutralMatrixColor: false, emitNeutralCrop: false });
    if (baseTokens.length) {
      lines.push(baseTokens.join(" "));
    }
  }

  if (hasMotion) {
    if (!hasParallel) {
      lines.push(
        ...buildKeyframeSequenceAtlLines(compiled.keyframes, coordMode, transform, {
          repeat: compiled.mainRepeat,
          repeatCount: compiled.repeatCount,
        }),
      );
    } else if (!hasMainMotion && compiled.parallelTracks.length === 1) {
      const only = compiled.parallelTracks[0];
      lines.push(
        ...buildKeyframeSequenceAtlLines(only.keyframes, coordMode, transform, {
          repeat: only.repeat,
          repeatCount: only.repeatCount,
        }),
      );
    } else {
      if (hasMainMotion) {
        const mainLines = buildKeyframeSequenceAtlLines(compiled.keyframes, coordMode, transform, {
          repeat: compiled.mainRepeat,
          repeatCount: compiled.repeatCount,
        });
        if (mainLines.length) {
          lines.push("parallel:");
          mainLines.forEach((l) => lines.push(`    ${l}`));
        }
      }
      compiled.parallelTracks.forEach((trk) => {
        const trkKfs = trk.keyframes ? [...trk.keyframes] : [];
        const padTrail = (trk.repeat || trk.repeatCount > 0) && trk.cycleDuration > 0
          ? roundFloat(trk.cycleDuration - (trk.rawChannelKeyframes?.[trk.rawChannelKeyframes.length - 1]?.time ?? trk.cycleDuration), 3)
          : 0;
        const trkLines = buildKeyframeSequenceAtlLines(trkKfs, coordMode, transform, {
          repeat: false,
          repeatCount: 0,
        });
        if (padTrail >= 0.01) {
          trkLines.push(`pause ${formatRenpyFloatLiteral(padTrail, 3)}`);
        }
        if (trk.repeat) {
          trkLines.push("repeat");
        } else if (trk.repeatCount > 0) {
          trkLines.push(`repeat ${Math.round(trk.repeatCount)}`);
        }
        if (trkLines.length) {
          lines.push("parallel:");
          trkLines.forEach((l) => lines.push(`    ${l}`));
        }
      });
    }
  }

  // If only "subpixel True" was emitted without any actual property or motion, return empty
  if (lines.length <= 1) {
    return [];
  }

  return lines;
}

export function sanitizeTransformName(rawName) {
  const cleaned = `${rawName || ""}`
    .trim()
    .replace(/[^A-Za-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (!cleaned) {
    return "custom_transform";
  }
  return /^[0-9]/.test(cleaned) ? `t_${cleaned}` : cleaned;
}

/**
 * Format a reusable `transform <name>:` definition for `state.transforms`.
 */
export function formatTransformDefinitionCode(transformDef) {
  if (!transformDef) {
    return "";
  }
  const safeName = sanitizeTransformName(transformDef.name || transformDef.id);
  const bodyLines = generateStageAtlLines(transformDef.stageTransform, transformDef.stageMotion, {
    isCamera: transformDef.scope === "camera",
  });
  if (!bodyLines.length) {
    return `transform ${safeName}:\n    subpixel True`;
  }
  return `transform ${safeName}:\n${bodyLines.map((line) => `    ${line}`).join("\n")}`;
}
