/* Ren'Py Visual Editor — Shared 16:9 Stage Coordinate Math & Snap Engine (v0.7+) */

export const BUILTIN_POSITIONS = Object.freeze({
  left: Object.freeze({ coordMode: "relative", xpos: 0.0, ypos: 1.0, xanchor: 0.0, yanchor: 1.0 }),
  center: Object.freeze({ coordMode: "relative", xpos: 0.5, ypos: 1.0, xanchor: 0.5, yanchor: 1.0 }),
  right: Object.freeze({ coordMode: "relative", xpos: 1.0, ypos: 1.0, xanchor: 1.0, yanchor: 1.0 }),
  truecenter: Object.freeze({ coordMode: "relative", xpos: 0.5, ypos: 0.5, xanchor: 0.5, yanchor: 0.5 }),
  top: Object.freeze({ coordMode: "relative", xpos: 0.5, ypos: 0.0, xanchor: 0.5, yanchor: 0.0 }),
  topleft: Object.freeze({ coordMode: "relative", xpos: 0.0, ypos: 0.0, xanchor: 0.0, yanchor: 0.0 }),
  topright: Object.freeze({ coordMode: "relative", xpos: 1.0, ypos: 0.0, xanchor: 1.0, yanchor: 0.0 }),
  offscreenleft: Object.freeze({ coordMode: "relative", xpos: 0.0, ypos: 1.0, xanchor: 1.0, yanchor: 1.0 }),
  offscreenright: Object.freeze({ coordMode: "relative", xpos: 1.0, ypos: 1.0, xanchor: 0.0, yanchor: 1.0 }),
  reset: Object.freeze({
    coordMode: "relative",
    xpos: 0.5,
    ypos: 1.0,
    xanchor: 0.5,
    yanchor: 1.0,
    xoffset: 0,
    yoffset: 0,
    zoom: 1.0,
    xzoom: 1.0,
    yzoom: 1.0,
    rotate: 0,
    alpha: 1.0,
    zpos: 0,
    blur: 0,
    crop: null,
  }),
});

export const DEFAULT_MATRIX_COLOR = Object.freeze({
  brightness: 0,
  saturation: 1,
  contrast: 1,
  sepia: 0,
  tint: "#ffffff",
});

export const BLEND_MODES = Object.freeze([
  "normal",
  "add",
  "multiply",
  "min",
  "max",
]);

export function normalizeBlendMode(raw) {
  const val = `${raw || "normal"}`.trim().toLowerCase();
  return BLEND_MODES.includes(val) ? val : "normal";
}

export function blendToCssMixBlendMode(blend) {
  switch (normalizeBlendMode(blend)) {
    case "add":
      return "screen";
    case "multiply":
      return "multiply";
    case "min":
      return "darken";
    case "max":
      return "lighten";
    default:
      return "normal";
  }
}

export const DEFAULT_STAGE_TRANSFORM = Object.freeze({
  enabled: false,
  coordMode: "relative",
  xpos: 0.5,
  ypos: 1.0,
  xanchor: 0.5,
  yanchor: 1.0,
  xoffset: 0,
  yoffset: 0,
  zoom: 1.0,
  xzoom: 1.0,
  yzoom: 1.0,
  rotate: 0,
  alpha: 1.0,
  blend: "normal",
  zpos: 0,
  blur: 0,
  crop: null,
  matrixcolor: DEFAULT_MATRIX_COLOR,
});

export function toFiniteNumber(value, fallback = 0) {
  const num = Number(value);
  return Number.isFinite(num) ? num : fallback;
}

export function roundFloat(value, decimals = 3) {
  const factor = 10 ** decimals;
  const rounded = Math.round(toFiniteNumber(value, 0) * factor) / factor;
  return Object.is(rounded, -0) ? 0 : rounded;
}

export function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

export function normalizeHexColor(value, fallback = "#ffffff") {
  const raw = `${value || ""}`.trim();
  if (/^#[0-9a-fA-F]{6}$/.test(raw)) {
    return raw.toLowerCase();
  }
  if (/^#[0-9a-fA-F]{3}$/.test(raw)) {
    const r = raw[1];
    const g = raw[2];
    const b = raw[3];
    return `#${r}${r}${g}${g}${b}${b}`.toLowerCase();
  }
  return fallback;
}

export function hexToRgb(hex) {
  const clean = normalizeHexColor(hex, "#ffffff").slice(1);
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

export function rgbToHex(r, g, b) {
  const toHex = (c) => clamp(Math.round(c), 0, 255).toString(16).padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

export function normalizeMatrixColor(raw = null) {
  if (!raw || typeof raw !== "object") {
    return { ...DEFAULT_MATRIX_COLOR };
  }
  return {
    brightness: roundFloat(clamp(toFiniteNumber(raw.brightness, 0), -1, 1), 3),
    saturation: roundFloat(clamp(toFiniteNumber(raw.saturation, 1), 0, 2), 3),
    contrast: roundFloat(clamp(toFiniteNumber(raw.contrast, 1), 0, 2), 3),
    sepia: roundFloat(clamp(toFiniteNumber(raw.sepia, 0), 0, 1), 3),
    tint: normalizeHexColor(raw.tint, "#ffffff"),
  };
}

export function isNeutralMatrixColor(mc) {
  if (!mc) {
    return true;
  }
  const n = normalizeMatrixColor(mc);
  return (
    Math.abs(n.brightness) < 0.001
    && Math.abs(n.saturation - 1) < 0.001
    && Math.abs(n.contrast - 1) < 0.001
    && Math.abs(n.sepia) < 0.001
    && n.tint === "#ffffff"
  );
}

export function normalizeStageCrop(raw = null) {
  if (!raw || typeof raw !== "object") {
    return null;
  }
  const x = roundFloat(clamp(toFiniteNumber(raw.x, 0), 0, 0.95), 3);
  const y = roundFloat(clamp(toFiniteNumber(raw.y, 0), 0, 0.95), 3);
  const w = roundFloat(clamp(toFiniteNumber(raw.w, 1), 0.05, 1), 3);
  const h = roundFloat(clamp(toFiniteNumber(raw.h, 1), 0.05, 1), 3);
  if (x <= 0.001 && y <= 0.001 && w >= 0.999 && h >= 0.999) {
    return null;
  }
  return { x, y, w, h };
}

export function isNeutralCrop(crop) {
  return !normalizeStageCrop(crop);
}

export function buildCssClipPathFromCrop(crop) {
  const c = normalizeStageCrop(crop);
  if (!c) {
    return "none";
  }
  const top = roundFloat(c.y * 100, 2);
  const left = roundFloat(c.x * 100, 2);
  const right = roundFloat(clamp((1 - (c.x + c.w)) * 100, 0, 100), 2);
  const bottom = roundFloat(clamp((1 - (c.y + c.h)) * 100, 0, 100), 2);
  return `inset(${top}% ${right}% ${bottom}% ${left}%)`;
}

export function formatRenpyCropExpr(crop) {
  const c = normalizeStageCrop(crop);
  if (!c) {
    return "(0.0, 0.0, 1.0, 1.0)";
  }
  return `(${formatRenpyFloatLiteral(c.x, 3)}, ${formatRenpyFloatLiteral(c.y, 3)}, ${formatRenpyFloatLiteral(c.w, 3)}, ${formatRenpyFloatLiteral(c.h, 3)})`;
}

export function normalizeStageTransform(raw = null, fallbackPreset = "center") {
  const presetBase = BUILTIN_POSITIONS[fallbackPreset] || BUILTIN_POSITIONS.center;
  if (!raw || typeof raw !== "object") {
    return {
      ...DEFAULT_STAGE_TRANSFORM,
      ...presetBase,
      blur: 0,
      crop: null,
      matrixcolor: { ...DEFAULT_MATRIX_COLOR },
    };
  }
  const coordMode = raw.coordMode === "pixel" ? "pixel" : "relative";
  return {
    enabled: Boolean(raw.enabled),
    coordMode,
    xpos: toFiniteNumber(raw.xpos, presetBase.xpos),
    ypos: toFiniteNumber(raw.ypos, presetBase.ypos),
    xanchor: clamp(toFiniteNumber(raw.xanchor, presetBase.xanchor), 0, 1),
    yanchor: clamp(toFiniteNumber(raw.yanchor, presetBase.yanchor), 0, 1),
    xoffset: Math.round(toFiniteNumber(raw.xoffset, 0)),
    yoffset: Math.round(toFiniteNumber(raw.yoffset, 0)),
    zoom: roundFloat(clamp(toFiniteNumber(raw.zoom, 1), 0.05, 8), 3),
    xzoom: roundFloat(clamp(toFiniteNumber(raw.xzoom, 1), -8, 8) || 1, 3),
    yzoom: roundFloat(clamp(toFiniteNumber(raw.yzoom, 1), -8, 8) || 1, 3),
    rotate: roundFloat(toFiniteNumber(raw.rotate, 0), 2),
    alpha: roundFloat(clamp(toFiniteNumber(raw.alpha, 1), 0, 1), 3),
    blend: normalizeBlendMode(raw.blend),
    zpos: Math.round(toFiniteNumber(raw.zpos, 0)),
    blur: roundFloat(clamp(toFiniteNumber(raw.blur, 0), 0, 100), 1),
    crop: normalizeStageCrop(raw.crop),
    matrixcolor: normalizeMatrixColor(raw.matrixcolor),
  };
}

/**
 * Resolve a Ren'Py coordinate into virtual stage pixels.
 * In relative mode, all values act as Python floats (multipliers of containerSize).
 * In pixel mode, values act as Python ints (exact virtual stage pixels).
 */
export function resolveRenpyCoord(value, containerSize, coordMode = "relative") {
  const num = toFiniteNumber(value, 0);
  if (coordMode === "pixel") {
    return num;
  }
  return num * containerSize;
}

/**
 * Format a numeric value cleanly for Ren'Py ATL respecting float vs int semantics.
 */
export function formatRenpyCoordLiteral(value, coordMode = "relative") {
  const num = toFiniteNumber(value, 0);
  if (coordMode === "pixel") {
    return `${Math.round(num)}`;
  }
  const rounded = roundFloat(num, 4);
  const text = `${rounded}`;
  return text.includes(".") ? text : `${text}.0`;
}

export function formatRenpyFloatLiteral(value, decimals = 3) {
  const rounded = roundFloat(value, decimals);
  const text = `${rounded}`;
  return text.includes(".") ? text : `${text}.0`;
}

/**
 * Convert a sprite's StageTransform into exact CSS/DOM box metrics inside virtual stageW x stageH.
 */
export function computeSpriteRect(transform, naturalW, naturalH, stageW = 1920, stageH = 1080) {
  const t = normalizeStageTransform(transform);
  const w0 = Math.max(1, toFiniteNumber(naturalW, 420));
  const h0 = Math.max(1, toFiniteNumber(naturalH, 860));

  const scaleX = t.zoom * t.xzoom;
  const scaleY = t.zoom * t.yzoom;
  const absW = Math.max(1, w0 * Math.abs(scaleX));
  const absH = Math.max(1, h0 * Math.abs(scaleY));

  const anchorStageX = resolveRenpyCoord(t.xpos, stageW, t.coordMode) + t.xoffset;
  const anchorStageY = resolveRenpyCoord(t.ypos, stageH, t.coordMode) + t.yoffset;

  const anchorLocalX = t.xanchor * absW;
  const anchorLocalY = t.yanchor * absH;

  const left = anchorStageX - anchorLocalX;
  const top = anchorStageY - anchorLocalY;

  // Match Ren'Py accelerator.pyx cropping(): crop shrinks the Transform's rendered box to
  // (absW * crop.w, absH * crop.h) and anchors THAT cropped box at (xanchor, yanchor).
  const c = t.crop;
  const croppedWidth = c ? Math.max(1, absW * c.w) : absW;
  const croppedHeight = c ? Math.max(1, absH * c.h) : absH;
  const croppedLeft = c ? (anchorStageX - t.xanchor * croppedWidth) : left;
  const croppedTop = c ? (anchorStageY - t.yanchor * croppedHeight) : top;
  const cropShiftX = c ? (croppedLeft - c.x * absW - left) : 0;
  const cropShiftY = c ? (croppedTop - c.y * absH - top) : 0;

  const mcFilter = buildCssFilterFromMatrixColor(t.matrixcolor);
  const blurPart = t.blur >= 0.05 ? `blur(${roundFloat(t.blur, 1)}px)` : "";
  const cssFilter = [mcFilter !== "none" ? mcFilter : "", blurPart].filter(Boolean).join(" ") || "none";

  return {
    left,
    top,
    width: absW,
    height: absH,
    croppedLeft,
    croppedTop,
    croppedWidth,
    croppedHeight,
    cropShiftX,
    cropShiftY,
    anchorStageX,
    anchorStageY,
    anchorLocalX,
    anchorLocalY,
    flipX: scaleX < 0,
    flipY: scaleY < 0,
    rotate: t.rotate,
    alpha: t.alpha,
    blend: t.blend,
    cssBlendMode: blendToCssMixBlendMode(t.blend),
    zpos: t.zpos,
    blur: t.blur,
    crop: t.crop,
    cssFilter,
    cssClipPath: buildCssClipPathFromCrop(t.crop),
  };
}

/**
 * Convert a virtual-stage drag delta (dx, dy) into updated xpos / ypos.
 */
export function applyDragDeltaToTransform(transform, dxStage, dyStage, stageW = 1920, stageH = 1080) {
  const t = normalizeStageTransform(transform);
  if (t.coordMode === "pixel") {
    return {
      ...t,
      enabled: true,
      xpos: Math.round(t.xpos + dxStage),
      ypos: Math.round(t.ypos + dyStage),
    };
  }
  return {
    ...t,
    enabled: true,
    xpos: roundFloat(t.xpos + dxStage / stageW, 3),
    ypos: roundFloat(t.ypos + dyStage / stageH, 3),
  };
}

/**
 * Switch coordMode between "relative" and "pixel" without visually moving the sprite.
 */
export function convertTransformCoordMode(transform, nextMode, stageW = 1920, stageH = 1080) {
  const t = normalizeStageTransform(transform);
  const targetMode = nextMode === "pixel" ? "pixel" : "relative";
  if (t.coordMode === targetMode) {
    return t;
  }
  if (targetMode === "pixel") {
    return {
      ...t,
      coordMode: "pixel",
      xpos: Math.round(t.xpos * stageW),
      ypos: Math.round(t.ypos * stageH),
    };
  }
  return {
    ...t,
    coordMode: "relative",
    xpos: roundFloat(t.xpos / stageW, 3),
    ypos: roundFloat(t.ypos / stageH, 3),
  };
}

/**
 * Change xanchor / yanchor while keeping the sprite at the exact same screen position.
 */
export function reanchorWithoutJump(transform, nextXAnchor, nextYAnchor, naturalW, naturalH, stageW = 1920, stageH = 1080) {
  const t = normalizeStageTransform(transform);
  const rect = computeSpriteRect(t, naturalW, naturalH, stageW, stageH);
  const clampedX = roundFloat(clamp(nextXAnchor, 0, 1), 3);
  const clampedY = roundFloat(clamp(nextYAnchor, 0, 1), 3);

  const newAnchorStageX = rect.left + clampedX * rect.width - t.xoffset;
  const newAnchorStageY = rect.top + clampedY * rect.height - t.yoffset;

  return {
    ...t,
    enabled: true,
    xanchor: clampedX,
    yanchor: clampedY,
    xpos: t.coordMode === "pixel" ? Math.round(newAnchorStageX) : roundFloat(newAnchorStageX / stageW, 3),
    ypos: t.coordMode === "pixel" ? Math.round(newAnchorStageY) : roundFloat(newAnchorStageY / stageH, 3),
  };
}

/**
 * Magnetic snap engine for sprite dragging on the virtual 16:9 stage.
 */
export function computeSnapGuides(rect, stageW = 1920, stageH = 1080, siblingRects = [], threshold = 16) {
  const xTargets = [
    { pos: 0, label: "Left Edge" },
    { pos: stageW * 0.25, label: "25%" },
    { pos: stageW / 3, label: "1/3" },
    { pos: stageW * 0.5, label: "Center" },
    { pos: (stageW * 2) / 3, label: "2/3" },
    { pos: stageW * 0.75, label: "75%" },
    { pos: stageW, label: "Right Edge" },
  ];
  const yTargets = [
    { pos: 0, label: "Top" },
    { pos: stageH * 0.5, label: "Middle" },
    { pos: stageH, label: "Horizon" },
  ];

  siblingRects.forEach((other) => {
    if (!other) return;
    xTargets.push({ pos: other.left + other.width * 0.5, label: "Align X" });
    yTargets.push({ pos: other.top + other.height, label: "Baseline" });
    yTargets.push({ pos: other.top + other.height * 0.5, label: "Align Y" });
  });

  const candidateXPoints = [
    { value: rect.anchorStageX, kind: "anchor" },
    { value: rect.left + rect.width * 0.5, kind: "center" },
    { value: rect.left, kind: "left" },
    { value: rect.left + rect.width, kind: "right" },
  ];
  const candidateYPoints = [
    { value: rect.anchorStageY, kind: "anchor" },
    { value: rect.top + rect.height, kind: "bottom" },
    { value: rect.top + rect.height * 0.5, kind: "middle" },
    { value: rect.top, kind: "top" },
  ];

  let bestDx = 0;
  let bestXDist = threshold + 1;
  let bestXGuide = null;

  for (const pt of candidateXPoints) {
    for (const target of xTargets) {
      const dist = Math.abs(target.pos - pt.value);
      if (dist <= threshold && dist < bestXDist) {
        bestXDist = dist;
        bestDx = target.pos - pt.value;
        bestXGuide = { axis: "x", pos: target.pos, label: target.label };
      }
    }
  }

  let bestDy = 0;
  let bestYDist = threshold + 1;
  let bestYGuide = null;

  for (const pt of candidateYPoints) {
    for (const target of yTargets) {
      const dist = Math.abs(target.pos - pt.value);
      if (dist <= threshold && dist < bestYDist) {
        bestYDist = dist;
        bestDy = target.pos - pt.value;
        bestYGuide = { axis: "y", pos: target.pos, label: target.label };
      }
    }
  }

  const guides = [];
  if (bestXGuide) guides.push(bestXGuide);
  if (bestYGuide) guides.push(bestYGuide);

  return { dx: bestDx, dy: bestDy, guides };
}

/**
 * Approximate Ren'Py matrixcolor in browser preview using CSS filters.
 */
export function buildCssFilterFromMatrixColor(mc) {
  if (!mc || isNeutralMatrixColor(mc)) {
    return "none";
  }
  const n = normalizeMatrixColor(mc);
  const filters = [];

  if (Math.abs(n.brightness) >= 0.001) {
    // Ren'Py BrightnessMatrix adds brightness (-1..1). CSS brightness() multiplies around 1.0.
    const cssBright = clamp(1 + n.brightness, 0, 2.5);
    filters.push(`brightness(${roundFloat(cssBright, 3)})`);
  }
  if (Math.abs(n.contrast - 1) >= 0.001) {
    filters.push(`contrast(${roundFloat(n.contrast, 3)})`);
  }
  if (Math.abs(n.saturation - 1) >= 0.001) {
    filters.push(`saturate(${roundFloat(n.saturation, 3)})`);
  }
  if (n.sepia >= 0.001) {
    filters.push(`sepia(${roundFloat(n.sepia, 3)})`);
  }

  return filters.length ? filters.join(" ") : "none";
}

/**
 * Build a valid Ren'Py 8.5.2 matrixcolor expression from normalized matrixcolor fields.
 * Returns "IdentityMatrix()" when emitIdentityIfNeutral is true and values are neutral.
 */
export function formatRenpyMatrixColorExpr(mc, { emitIdentityIfNeutral = false } = {}) {
  const n = normalizeMatrixColor(mc);
  const parts = [];

  if (Math.abs(n.brightness) >= 0.001) {
    parts.push(`BrightnessMatrix(${formatRenpyFloatLiteral(n.brightness, 3)})`);
  }
  if (Math.abs(n.contrast - 1) >= 0.001) {
    parts.push(`ContrastMatrix(${formatRenpyFloatLiteral(n.contrast, 3)})`);
  }
  if (Math.abs(n.saturation - 1) >= 0.001) {
    parts.push(`SaturationMatrix(${formatRenpyFloatLiteral(n.saturation, 3)})`);
  }
  if (n.sepia >= 0.001) {
    if (n.sepia >= 0.99) {
      parts.push("SepiaMatrix()");
    } else {
      // Ren'Py's SepiaMatrix(tint="#ffeec2") takes a color, NOT a float amount.
      // Emit an exact smooth interpolation toward SepiaMatrix() = TintMatrix("#ffeec2") * SaturationMatrix(0.0).
      const g = Math.round(255 - (255 - 238) * n.sepia);
      const b = Math.round(255 - (255 - 194) * n.sepia);
      const hex = `#ff${g.toString(16).padStart(2, "0")}${b.toString(16).padStart(2, "0")}`;
      parts.push(`TintMatrix("${hex}") * SaturationMatrix(${formatRenpyFloatLiteral(1 - n.sepia, 3)})`);
    }
  }
  if (n.tint !== "#ffffff") {
    parts.push(`TintMatrix("${n.tint}")`);
  }

  if (!parts.length) {
    return emitIdentityIfNeutral ? "IdentityMatrix()" : "";
  }
  return parts.join(" * ");
}
