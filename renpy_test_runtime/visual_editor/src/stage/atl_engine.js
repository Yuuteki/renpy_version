/* Ren'Py Visual Editor — Native ATL Warper Engine, Galgame Presets & Codegen (v0.7+) */

import {
  clamp,
  formatRenpyCoordLiteral,
  formatRenpyFloatLiteral,
  formatRenpyMatrixColorExpr,
  hexToRgb,
  isNeutralMatrixColor,
  normalizeMatrixColor,
  normalizeStageTransform,
  rgbToHex,
  roundFloat,
  toFiniteNumber,
} from "./stage_math.js";

/**
 * Exact mathematical parity with Ren'Py built-in ATL warpers (renpy/atl.py).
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

function bounceOut(t) {
  if (t < 1 / 2.75) return 7.5625 * t * t;
  if (t < 2 / 2.75) {
    const u = t - 1.5 / 2.75;
    return 7.5625 * u * u + 0.75;
  }
  if (t < 2.5 / 2.75) {
    const u = t - 2.25 / 2.75;
    return 7.5625 * u * u + 0.9375;
  }
  const u = t - 2.625 / 2.75;
  return 7.5625 * u * u + 0.984375;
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
    case "easein_quad":
      return t * t;
    case "easeout_quad":
      return 1 - (1 - t) * (1 - t);
    case "easein_cubic":
      return t * t * t;
    case "easeout_cubic":
      return 1 - (1 - t) ** 3;
    case "easein_back": {
      const s = 1.70158;
      return t * t * ((s + 1) * t - s);
    }
    case "easeout_back": {
      const s = 1.70158;
      const u = t - 1;
      return u * u * ((s + 1) * u + s) + 1;
    }
    case "easeout_bounce":
      return bounceOut(t);
    case "easein_bounce":
      return 1 - bounceOut(1 - t);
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
    defaultWarper: "easeout_quad",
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
    defaultWarper: "easeout_quad",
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
    defaultWarper: "easeout_cubic",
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
    defaultWarper: "easeout_quad",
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
    defaultWarper: "easein_quad",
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
    defaultWarper: "easein_quad",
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
    defaultWarper: "easeout_quad",
    build(base, { duration, intensity }) {
      const dy = Math.round(46 * intensity);
      const up = roundFloat(Math.max(0.06, duration * 0.42), 3);
      const down = roundFloat(Math.max(0.08, duration * 0.58), 3);
      return {
        startFromCurrent: true,
        repeat: false,
        keyframes: [
          { id: "kf_1", duration: up, warper: "easeout_quad", pauseBefore: 0, props: { yoffset: base.yoffset - dy } },
          { id: "kf_2", duration: down, warper: "easein_quad", pauseBefore: 0, props: { yoffset: base.yoffset } },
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
          { id: "kf_5", duration: step, warper: "easeout", pauseBefore: 0, props: { xoffset: base.xoffset } },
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
    defaultWarper: "easeout_cubic",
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
    defaultWarper: "easeout_quad",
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
    defaultWarper: "easeout_cubic",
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
    defaultWarper: "easeout_cubic",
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
          { id: "kf_5", duration: step, warper: "easeout", pauseBefore: 0, props: { xoffset: base.xoffset, yoffset: base.yoffset } },
        ],
      };
    },
  },
]);

export function getMotionPresetById(presetId) {
  return MOTION_PRESETS.find((preset) => preset.id === presetId) || null;
}

export function createKeyframe(index = 0, overrides = {}) {
  return {
    id: overrides.id || `kf_${Date.now()}_${index}`,
    duration: roundFloat(Math.max(0, toFiniteNumber(overrides.duration, index === 0 ? 0 : 0.45)), 3),
    warper: WARPER_LIST.includes(overrides.warper) ? overrides.warper : "easeout_quad",
    pauseBefore: roundFloat(Math.max(0, toFiniteNumber(overrides.pauseBefore, 0)), 3),
    props: normalizeKeyframeProps(overrides.props),
  };
}

const KEYFRAME_NUMERIC_KEYS = [
  "xpos", "ypos", "xanchor", "yanchor", "xoffset", "yoffset",
  "zoom", "xzoom", "yzoom", "rotate", "alpha", "zpos",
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
          : roundFloat(val, 3);
      }
    }
  });
  if (rawProps.matrixcolor && typeof rawProps.matrixcolor === "object") {
    out.matrixcolor = normalizeMatrixColor(rawProps.matrixcolor);
  }
  return out;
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
      presetWarper: "easeout_quad",
      startFromCurrent: false,
      repeat: false,
      keyframes: [],
    };
  }
  const mode = ["none", "preset", "keyframes"].includes(raw.mode) ? raw.mode : "none";
  const exportMode = raw.exportMode === "transform" ? "transform" : "inline";
  const keyframes = Array.isArray(raw.keyframes)
    ? raw.keyframes.map((kf, idx) => createKeyframe(idx, kf))
    : [];

  return {
    mode,
    exportMode,
    transformRef: `${raw.transformRef || ""}`.trim(),
    presetId: `${raw.presetId || ""}`.trim(),
    presetDuration: roundFloat(clamp(toFiniteNumber(raw.presetDuration, 0.45), 0.05, 20), 3),
    presetIntensity: roundFloat(clamp(toFiniteNumber(raw.presetIntensity, 1.0), 0.1, 3.0), 2),
    presetWarper: WARPER_LIST.includes(raw.presetWarper) ? raw.presetWarper : "easeout_quad",
    startFromCurrent: Boolean(raw.startFromCurrent),
    repeat: Boolean(raw.repeat),
    keyframes,
  };
}

/**
 * Compile a StageMotion (preset or custom keyframes) into concrete sequential segments.
 */
export function compileStageMotion(rawMotion, rawBaseTransform) {
  const motion = normalizeStageMotion(rawMotion);
  const base = normalizeStageTransform(rawBaseTransform);

  let effectiveKeyframes = [];
  let startFromCurrent = motion.startFromCurrent;
  let repeat = motion.repeat;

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
    }
  } else if (motion.mode === "keyframes") {
    effectiveKeyframes = motion.keyframes;
  }

  let current = {
    ...base,
    matrixcolor: { ...base.matrixcolor },
  };
  let cursor = 0;
  const segments = [];

  effectiveKeyframes.forEach((kf, idx) => {
    const pauseBefore = Math.max(0, toFiniteNumber(kf.pauseBefore, 0));
    if (pauseBefore > 0) {
      segments.push({
        kind: "pause",
        keyframeIndex: idx,
        startTime: cursor,
        endTime: cursor + pauseBefore,
        duration: pauseBefore,
        warper: "linear",
        from: { ...current, matrixcolor: { ...current.matrixcolor } },
        to: { ...current, matrixcolor: { ...current.matrixcolor } },
      });
      cursor += pauseBefore;
    }

    const fromState = { ...current, matrixcolor: { ...current.matrixcolor } };
    const toState = {
      ...current,
      ...kf.props,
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
      warper: kf.warper || "easeout_quad",
      from: fromState,
      to: toState,
      props: kf.props,
    });
    cursor += duration;
    current = toState;
  });

  return {
    mode: motion.mode,
    startFromCurrent,
    repeat,
    keyframes: effectiveKeyframes,
    segments,
    totalDuration: roundFloat(cursor, 4),
    finalState: current,
  };
}

function lerp(a, b, t) {
  return a + (b - a) * t;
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

export function evaluateMotionAtTime(compiled, baseTransform, rawTimeSec) {
  const base = normalizeStageTransform(baseTransform);
  if (!compiled || !compiled.segments.length) {
    return base;
  }

  let timeSec = Math.max(0, toFiniteNumber(rawTimeSec, 0));
  if (compiled.totalDuration > 0 && compiled.repeat) {
    timeSec = timeSec % compiled.totalDuration;
  } else if (timeSec >= compiled.totalDuration) {
    return compiled.finalState;
  }

  let active = compiled.segments[0];
  for (const seg of compiled.segments) {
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
  interpolated.matrixcolor = lerpMatrixColor(active.from.matrixcolor, active.to.matrixcolor, eased);
  return interpolated;
}

/**
 * Format ATL property tokens for a single step/header line.
 */
function buildAtlPropTokens(props, coordMode, { emitNeutralMatrixColor = false } = {}) {
  const tokens = [];
  if (props.xpos !== undefined) tokens.push(`xpos ${formatRenpyCoordLiteral(props.xpos, coordMode)}`);
  if (props.ypos !== undefined) tokens.push(`ypos ${formatRenpyCoordLiteral(props.ypos, coordMode)}`);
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
  if (props.matrixcolor !== undefined) {
    const expr = formatRenpyMatrixColorExpr(props.matrixcolor, { emitIdentityIfNeutral: emitNeutralMatrixColor });
    if (expr) {
      tokens.push(`matrixcolor ${expr}`);
    }
  }
  return tokens;
}

/**
 * Generate clean Ren'Py 8.5.2 ATL block lines (without leading indentation) from stageTransform + stageMotion.
 */
export function generateStageAtlLines(rawTransform, rawMotion, { isCamera = false } = {}) {
  const transform = normalizeStageTransform(rawTransform, isCamera ? "truecenter" : "center");
  const motion = normalizeStageMotion(rawMotion);
  const compiled = compileStageMotion(motion, transform);
  const hasMotion = motion.mode !== "none" && compiled.keyframes.length > 0;

  if (!transform.enabled && !hasMotion) {
    return [];
  }

  const lines = [];
  const coordMode = transform.coordMode;
  lines.push("subpixel True");

  // Emit base static placement when enabled and not pure startFromCurrent
  if (transform.enabled) {
    const baseProps = {};
    if (isCamera) {
      if (Math.abs(transform.xpos - 0.5) >= 0.001 || coordMode === "pixel") baseProps.xpos = transform.xpos;
      if (Math.abs(transform.ypos - 0.5) >= 0.001 || coordMode === "pixel") baseProps.ypos = transform.ypos;
      if (Math.abs(transform.xanchor - 0.5) >= 0.001) baseProps.xanchor = transform.xanchor;
      if (Math.abs(transform.yanchor - 0.5) >= 0.001) baseProps.yanchor = transform.yanchor;
    } else {
      baseProps.xpos = transform.xpos;
      baseProps.ypos = transform.ypos;
      baseProps.xanchor = transform.xanchor;
      baseProps.yanchor = transform.yanchor;
    }
    if (transform.xoffset !== 0) baseProps.xoffset = transform.xoffset;
    if (transform.yoffset !== 0) baseProps.yoffset = transform.yoffset;
    if (Math.abs(transform.zoom - 1) >= 0.001) baseProps.zoom = transform.zoom;
    if (Math.abs(transform.xzoom - 1) >= 0.001) baseProps.xzoom = transform.xzoom;
    if (Math.abs(transform.yzoom - 1) >= 0.001) baseProps.yzoom = transform.yzoom;
    if (Math.abs(transform.rotate) >= 0.01) baseProps.rotate = transform.rotate;
    if (Math.abs(transform.alpha - 1) >= 0.001) baseProps.alpha = transform.alpha;
    if (transform.zpos !== 0) baseProps.zpos = transform.zpos;
    if (!isNeutralMatrixColor(transform.matrixcolor)) baseProps.matrixcolor = transform.matrixcolor;

    const baseTokens = buildAtlPropTokens(baseProps, coordMode, { emitNeutralMatrixColor: false });
    if (baseTokens.length) {
      lines.push(baseTokens.join(" "));
    }
  }

  if (hasMotion) {
    let sawMatrixColor = !isNeutralMatrixColor(transform.matrixcolor);

    compiled.keyframes.forEach((kf) => {
      if (kf.pauseBefore > 0) {
        lines.push(`pause ${formatRenpyFloatLiteral(kf.pauseBefore, 3)}`);
      }
      if (kf.props.matrixcolor && !isNeutralMatrixColor(kf.props.matrixcolor)) {
        sawMatrixColor = true;
      }
      const tokens = buildAtlPropTokens(kf.props, coordMode, {
        emitNeutralMatrixColor: sawMatrixColor,
      });
      if (!tokens.length) {
        if (kf.duration > 0) {
          lines.push(`pause ${formatRenpyFloatLiteral(kf.duration, 3)}`);
        }
        return;
      }
      if (kf.duration <= 0) {
        lines.push(tokens.join(" "));
      } else {
        const warper = WARPER_LIST.includes(kf.warper) ? kf.warper : "ease";
        lines.push(`${warper} ${formatRenpyFloatLiteral(kf.duration, 3)} ${tokens.join(" ")}`);
      }
    });

    if (compiled.repeat) {
      lines.push("repeat");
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
