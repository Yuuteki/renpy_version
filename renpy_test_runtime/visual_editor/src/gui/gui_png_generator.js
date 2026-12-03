/* Ren'Py Visual Editor — Client-Side Canvas2D Theme-Matched GUI PNG Generator (v0.8+) */

import {
  ensureVisualMeta,
  getGuiVarRaw,
  normalizeHexColor,
} from "./gui_state_helpers.js";

function hexToRgba(hex, alpha = 1) {
  const clean = normalizeHexColor(hex, "#141822").slice(1);
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function drawRoundedRect(ctx, x, y, w, h, r) {
  const rad = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

function renderCanvasToBase64(w, h, drawFn) {
  const canvas = document.createElement("canvas");
  canvas.width = Math.max(2, Math.round(w));
  canvas.height = Math.max(2, Math.round(h));
  const ctx = canvas.getContext("2d");
  drawFn(ctx, canvas.width, canvas.height);
  const dataUrl = canvas.toDataURL("image/png");
  const idx = dataUrl.indexOf(",");
  return idx >= 0 ? dataUrl.slice(idx + 1) : dataUrl;
}

/**
 * Build a complete set of crisp, anti-aliased Ren'Py GUI PNGs matching the active palette & resolution.
 */
export function buildThemedGuiPngSet(state, screenSize = { width: 1280, height: 720 }) {
  const W = Number(screenSize?.width) || 1280;
  const H = Number(screenSize?.height) || 720;
  const sx = W / 1280;
  const sy = H / 720;

  const accent = normalizeHexColor(getGuiVarRaw(state, "accent_color"), "#00b8c3");
  const hover = normalizeHexColor(getGuiVarRaw(state, "hover_color"), "#66d4dc");
  const muted = normalizeHexColor(getGuiVarRaw(state, "muted_color"), "#182430");
  const hoverMuted = normalizeHexColor(getGuiVarRaw(state, "hover_muted_color"), "#25394a");
  const idle = normalizeHexColor(getGuiVarRaw(state, "idle_color"), "#8892a6");
  const tbH = Math.max(100, Number(getGuiVarRaw(state, "textbox_height")) || Math.round(185 * sy));
  const choiceW = Math.max(240, Number(getGuiVarRaw(state, "choice_button_width")) || Math.round(790 * sx));
  const slotW = Math.max(160, Number(getGuiVarRaw(state, "slot_button_width")) || Math.round(276 * sx));
  const slotH = Math.max(120, Number(getGuiVarRaw(state, "slot_button_height")) || Math.round(206 * sy));
  const sliderH = Math.max(16, Number(getGuiVarRaw(state, "slider_size")) || Math.round(25 * sy));
  const scrollW = Math.max(10, Number(getGuiVarRaw(state, "scrollbar_size")) || Math.round(12 * sx));

  const files = [];

  // 1. gui/textbox.png
  files.push({
    path: "gui/textbox.png",
    base64: renderCanvasToBase64(W, tbH, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, "rgba(10, 12, 18, 0.0)");
      grad.addColorStop(0.14, hexToRgba(muted, 0.78));
      grad.addColorStop(1, "rgba(10, 12, 18, 0.94)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      const lineGrad = ctx.createLinearGradient(0, 0, w, 0);
      lineGrad.addColorStop(0, "rgba(255,255,255,0)");
      lineGrad.addColorStop(0.18, hexToRgba(accent, 0.72));
      lineGrad.addColorStop(0.82, hexToRgba(accent, 0.72));
      lineGrad.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = lineGrad;
      ctx.fillRect(0, Math.round(h * 0.13), w, Math.max(2, Math.round(2 * sy)));
    }),
  });

  // 2. gui/namebox.png
  files.push({
    path: "gui/namebox.png",
    base64: renderCanvasToBase64(240 * sx, 56 * sy, (ctx, w, h) => {
      drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 8 * sy);
      ctx.fillStyle = hexToRgba(muted, 0.92);
      ctx.fill();
      ctx.lineWidth = Math.max(2, 2 * sy);
      ctx.strokeStyle = hexToRgba(accent, 0.8);
      ctx.stroke();
    }),
  });

  // 3. gui/frame.png
  files.push({
    path: "gui/frame.png",
    base64: renderCanvasToBase64(240, 160, (ctx, w, h) => {
      drawRoundedRect(ctx, 3, 3, w - 6, h - 6, 12);
      ctx.fillStyle = "rgba(14, 18, 26, 0.93)";
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = hexToRgba(accent, 0.65);
      ctx.stroke();
    }),
  });

  // 4. Overlays (main_menu, game_menu, confirm)
  files.push({
    path: "gui/overlay/main_menu.png",
    base64: renderCanvasToBase64(Math.round(W * 0.3), H, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "rgba(8, 10, 16, 0.88)");
      grad.addColorStop(0.72, hexToRgba(muted, 0.58));
      grad.addColorStop(1, "rgba(8, 10, 16, 0.0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }),
  });

  files.push({
    path: "gui/overlay/game_menu.png",
    base64: renderCanvasToBase64(W, H, (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, w, 0);
      grad.addColorStop(0, "rgba(8, 10, 16, 0.92)");
      grad.addColorStop(0.24, hexToRgba(muted, 0.82));
      grad.addColorStop(1, "rgba(10, 12, 18, 0.86)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);
    }),
  });

  files.push({
    path: "gui/overlay/confirm.png",
    base64: renderCanvasToBase64(64, 64, (ctx, w, h) => {
      ctx.fillStyle = "rgba(6, 8, 14, 0.68)";
      ctx.fillRect(0, 0, w, h);
    }),
  });

  // 5. Choice buttons (idle & hover)
  const choiceH = Math.round(54 * sy);
  files.push({
    path: "gui/button/choice_idle_background.png",
    base64: renderCanvasToBase64(choiceW, choiceH, (ctx, w, h) => {
      drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 8 * sy);
      ctx.fillStyle = "rgba(14, 18, 28, 0.86)";
      ctx.fill();
      ctx.lineWidth = Math.max(1.5, 1.5 * sy);
      ctx.strokeStyle = hexToRgba(idle, 0.45);
      ctx.stroke();
    }),
  });

  files.push({
    path: "gui/button/choice_hover_background.png",
    base64: renderCanvasToBase64(choiceW, choiceH, (ctx, w, h) => {
      drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 8 * sy);
      ctx.fillStyle = hexToRgba(hoverMuted, 0.92);
      ctx.fill();
      ctx.lineWidth = Math.max(2, 2 * sy);
      ctx.strokeStyle = hover;
      ctx.stroke();
    }),
  });

  // 6. Save Slot buttons (idle & hover)
  files.push({
    path: "gui/button/slot_idle_background.png",
    base64: renderCanvasToBase64(slotW, slotH, (ctx, w, h) => {
      drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 8 * sy);
      ctx.fillStyle = "rgba(16, 20, 30, 0.82)";
      ctx.fill();
      ctx.lineWidth = 1.5;
      ctx.strokeStyle = hexToRgba(idle, 0.38);
      ctx.stroke();
    }),
  });

  files.push({
    path: "gui/button/slot_hover_background.png",
    base64: renderCanvasToBase64(slotW, slotH, (ctx, w, h) => {
      drawRoundedRect(ctx, 2, 2, w - 4, h - 4, 8 * sy);
      ctx.fillStyle = hexToRgba(hoverMuted, 0.88);
      ctx.fill();
      ctx.lineWidth = 2;
      ctx.strokeStyle = accent;
      ctx.stroke();
    }),
  });

  // 7. Check & Radio foregrounds
  const iconS = Math.round(24 * sy);
  files.push({
    path: "gui/button/check_foreground.png",
    base64: renderCanvasToBase64(iconS, iconS, (ctx, w, h) => {
      drawRoundedRect(ctx, 3, 3, w - 6, h - 6, 4);
      ctx.lineWidth = 2;
      ctx.strokeStyle = idle;
      ctx.stroke();
    }),
  });

  files.push({
    path: "gui/button/check_selected_foreground.png",
    base64: renderCanvasToBase64(iconS, iconS, (ctx, w, h) => {
      drawRoundedRect(ctx, 3, 3, w - 6, h - 6, 4);
      ctx.fillStyle = accent;
      ctx.fill();
      ctx.strokeStyle = "#ffffff";
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.moveTo(w * 0.28, h * 0.52);
      ctx.lineTo(w * 0.44, h * 0.68);
      ctx.lineTo(w * 0.74, h * 0.34);
      ctx.stroke();
    }),
  });

  files.push({
    path: "gui/button/radio_foreground.png",
    base64: renderCanvasToBase64(iconS, iconS, (ctx, w, h) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = idle;
      ctx.stroke();
    }),
  });

  files.push({
    path: "gui/button/radio_selected_foreground.png",
    base64: renderCanvasToBase64(iconS, iconS, (ctx, w, h) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.36, 0, Math.PI * 2);
      ctx.lineWidth = 2;
      ctx.strokeStyle = accent;
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, w * 0.19, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }),
  });

  // 8. Horizontal Sliders & Scrollbars & Bars
  files.push({
    path: "gui/slider/horizontal_idle_bar.png",
    base64: renderCanvasToBase64(120, sliderH, (ctx, w, h) => {
      const th = Math.max(6, Math.round(h * 0.36));
      drawRoundedRect(ctx, 0, (h - th) / 2, w, th, th / 2);
      ctx.fillStyle = hexToRgba(muted, 0.95);
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/slider/horizontal_hover_bar.png",
    base64: renderCanvasToBase64(120, sliderH, (ctx, w, h) => {
      const th = Math.max(6, Math.round(h * 0.36));
      drawRoundedRect(ctx, 0, (h - th) / 2, w, th, th / 2);
      ctx.fillStyle = hexToRgba(hoverMuted, 0.98);
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/slider/horizontal_idle_thumb.png",
    base64: renderCanvasToBase64(sliderH, sliderH, (ctx, w, h) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, h * 0.38, 0, Math.PI * 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/slider/horizontal_hover_thumb.png",
    base64: renderCanvasToBase64(sliderH, sliderH, (ctx, w, h) => {
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, h * 0.42, 0, Math.PI * 2);
      ctx.fillStyle = hover;
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/scrollbar/vertical_idle_bar.png",
    base64: renderCanvasToBase64(scrollW, 120, (ctx, w, h) => {
      drawRoundedRect(ctx, 2, 0, w - 4, h, w / 2);
      ctx.fillStyle = hexToRgba(muted, 0.75);
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/scrollbar/vertical_idle_thumb.png",
    base64: renderCanvasToBase64(scrollW, 60, (ctx, w, h) => {
      drawRoundedRect(ctx, 1, 1, w - 2, h - 2, w / 2);
      ctx.fillStyle = accent;
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/bar/left.png",
    base64: renderCanvasToBase64(64, sliderH, (ctx, w, h) => {
      drawRoundedRect(ctx, 0, 2, w, h - 4, 6);
      ctx.fillStyle = accent;
      ctx.fill();
    }),
  });

  files.push({
    path: "gui/bar/right.png",
    base64: renderCanvasToBase64(64, sliderH, (ctx, w, h) => {
      drawRoundedRect(ctx, 0, 2, w, h - 4, 6);
      ctx.fillStyle = hexToRgba(muted, 0.9);
      ctx.fill();
    }),
  });

  // 9. Skip, Notify & NVL
  files.push({
    path: "gui/skip.png",
    base64: renderCanvasToBase64(220, 46, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, hexToRgba(muted, 0.94));
      g.addColorStop(1, "rgba(12, 16, 24, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = accent;
      ctx.fillRect(0, 0, 4, h);
    }),
  });

  files.push({
    path: "gui/notify.png",
    base64: renderCanvasToBase64(260, 44, (ctx, w, h) => {
      const g = ctx.createLinearGradient(0, 0, w, 0);
      g.addColorStop(0, hexToRgba(muted, 0.92));
      g.addColorStop(1, "rgba(12, 16, 24, 0.0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = hover;
      ctx.fillRect(0, 0, 4, h);
    }),
  });

  files.push({
    path: "gui/nvl.png",
    base64: renderCanvasToBase64(W, H, (ctx, w, h) => {
      ctx.fillStyle = "rgba(8, 10, 16, 0.78)";
      ctx.fillRect(0, 0, w, h);
    }),
  });

  return files;
}

export async function regenerateProjectGuiPngs(guiStudio, assetLoader, { skipCustom = true } = {}) {
  if (!guiStudio?.getBridgeConfig?.()?.hasBridge) {
    guiStudio?.setStatus?.("Connect via Ren'Py Launcher to regenerate GUI PNG files.");
    return { written: 0, skipped: 0 };
  }
  const state = guiStudio.getState();
  const meta = ensureVisualMeta(state);
  const customSet = new Set(Array.isArray(meta.customUploadedPaths) ? meta.customUploadedPaths : []);
  const screenSize = meta.screenSize || assetLoader?.screenSize || { width: 1280, height: 720 };
  const pngs = buildThemedGuiPngSet(state, screenSize);

  let written = 0;
  let skipped = 0;
  for (const item of pngs) {
    if (skipCustom && customSet.has(item.path)) {
      skipped += 1;
      continue;
    }
    const fileName = item.path.split("/").pop();
    await guiStudio.callBridge("import_asset_file", {
      path: item.path,
      fileName,
      contentBase64: item.base64,
      matchExisting: false,
      allowOverwrite: true,
    });
    written += 1;
  }

  await assetLoader?.refresh?.();
  return { written, skipped };
}
