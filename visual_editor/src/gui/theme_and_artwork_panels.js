/* Ren'Py Visual Editor — Right-Pane Global Theme & 28-Slot Artwork Panels */

import {
  CORE_GUI_ARTWORK_SLOTS,
  QUICK_THEME_PRESETS,
  applyQuickThemePreset,
  ensureVisualMeta,
  formatOutlinesExpr,
  getConfigVarRaw,
  getGuiVarRaw,
  normalizeHexColor,
  parseOutlinesExpr,
  quoteRenpyString,
  setConfigVarRaw,
  setGuiVarRaw,
  stripRenpyQuotes,
} from "./gui_state_helpers.js";
import { regenerateProjectGuiPngs } from "./gui_png_generator.js";
import { gt } from "./gui_i18n.js";

const COLOR_FIELDS = [
  { key: "accent_color", i18n: "gui.qt.accent_color", fallback: "#0099cc" },
  { key: "text_color", i18n: "gui.qt.text_color", fallback: "#ffffff" },
  { key: "interface_text_color", i18n: "gui.qt.interface_text_color", fallback: "#ffffff" },
  { key: "idle_color", i18n: "gui.qt.idle_color", fallback: "#888888" },
  { key: "idle_small_color", i18n: "gui.qt.idle_small_color", fallback: "#aaaaaa" },
  { key: "hover_color", i18n: "gui.qt.hover_color", fallback: "#66c1e0" },
  { key: "selected_color", i18n: "gui.qt.selected_color", fallback: "#ffffff" },
  { key: "insensitive_color", i18n: "gui.qt.insensitive_color", fallback: "#666666" },
  { key: "muted_color", i18n: "gui.qt.muted_color", fallback: "#003d51" },
  { key: "hover_muted_color", i18n: "gui.qt.hover_muted_color", fallback: "#005b7a" },
];

const FONT_FIELDS = [
  { key: "text_font", i18n: "gui.qt.text_font" },
  { key: "name_text_font", i18n: "gui.qt.name_font" },
  { key: "interface_text_font", i18n: "gui.qt.interface_font" },
  { key: "system_font", i18n: "gui.qt.system_font" },
  { key: "glyph_font", i18n: "gui.qt.glyph_font" },
];

const SIZE_FIELDS = [
  { key: "text_size", i18n: "gui.qt.text_size", min: 12, max: 64, fallback: 22 },
  { key: "name_text_size", i18n: "gui.qt.name_size", min: 14, max: 72, fallback: 30 },
  { key: "interface_text_size", i18n: "gui.qt.interface_size", min: 12, max: 64, fallback: 24 },
  { key: "label_text_size", i18n: "gui.qt.label_size", min: 12, max: 64, fallback: 24 },
  { key: "notify_text_size", i18n: "gui.qt.notify_size", min: 10, max: 48, fallback: 16 },
  { key: "title_text_size", i18n: "gui.qt.title_size", min: 20, max: 120, fallback: 50 },
];

const ARTWORK_CATS = [
  { id: "bg", i18n: "gui.qt.art_cat.bg" },
  { id: "dialogue", i18n: "gui.qt.art_cat.dialogue" },
  { id: "buttons", i18n: "gui.qt.art_cat.buttons" },
  { id: "bars", i18n: "gui.qt.art_cat.bars" },
];

const RESOLUTION_PRESETS = [
  { value: "1280x720", label: "1280 × 720 (720p)" },
  { value: "1920x1080", label: "1920 × 1080 (1080p)" },
  { value: "1600x900", label: "1600 × 900 (900p)" },
  { value: "custom", label: "Custom…" },
];

function esc(v) {
  return `${v ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Render the Global Theme right tab directly beside the unified 16:9 canvas.
 */
export function renderGlobalThemePanel(hostEl, ctx, m) {
  const state = ctx.guiStudio.getState();
  if (!state) return;
  const isZh = ctx.isZh();
  const isJa = Boolean(ctx.isJa?.());
  const pickName = (item) => (isZh ? item.nameZh : (isJa && item.nameJa ? item.nameJa : item.nameEn));
  const resKey = `${m.W}x${m.H}`;
  const resSelectVal = RESOLUTION_PRESETS.some((p) => p.value === resKey) ? resKey : "custom";
  const rawWin = stripRenpyQuotes(getConfigVarRaw(state, "window") || "auto").toLowerCase();
  const winVal = ["auto", "show", "hide"].includes(rawWin) ? rawWin : "auto";
  const rawLang = stripRenpyQuotes(getGuiVarRaw(state, "language") || "unicode");
  const langVal = ["unicode", "japanese-strict", "korean-with-spaces", "western", "ideographic"].includes(rawLang)
    ? rawLang
    : "unicode";
  const aboutVal = stripRenpyQuotes(getGuiVarRaw(state, "about") || "").replaceAll("\\n", "\n");
  const out = parseOutlinesExpr(getGuiVarRaw(state, "dialogue_text_outlines"));

  const fontOpts = [
    { value: "DejaVuSans.ttf", label: "DejaVuSans.ttf" },
    ...(ctx.assetLoader.fonts || []).map((f) => ({ value: f.path, label: f.path })),
  ];

  hostEl.innerHTML = `
    <div class="ve-gs-panel-stack">
      <section class="ve-gs-group">
        <div class="ve-qt-card-head">
          <div class="ve-qt-card-title">${gt("gui.qt.presets")}</div>
          <button id="qtRecolorPngsBtn" class="primary ve-qt-mini-btn" type="button">${gt("gui.qt.recolor_pngs")}</button>
        </div>
        <div class="ve-qt-preset-grid">
          ${QUICK_THEME_PRESETS.map((p) => `
            <button type="button" class="ve-qt-preset-btn" data-preset-id="${p.id}">
              <span class="ve-qt-swatches">${p.swatches.map((c) => `<i style="background:${c}"></i>`).join("")}</span>
              <span>${pickName(p)}</span>
            </button>
          `).join("")}
        </div>
        <label class="ve-qt-check-field ve-qt-subcheck">
          <input id="qtSkipCustomCheck" type="checkbox" checked />
          <span>${gt("gui.qt.skip_custom_pngs")}</span>
        </label>
      </section>

      <section class="ve-gs-group">
        <div class="ve-qt-card-title">${gt("gui.qt.basics")}</div>
        <div class="ve-qt-grid-2">
          <label class="ve-qt-field">
            <span>${gt("gui.qt.game_name")}</span>
            <input id="qtGameNameInput" type="text" value="${esc(m.gameName)}" />
          </label>
          <label class="ve-qt-field">
            <span>${gt("gui.qt.version")}</span>
            <input id="qtVersionInput" type="text" value="${esc(m.gameVersion)}" placeholder="1.0" />
          </label>
          <label class="ve-qt-field">
            <span>${gt("gui.qt.resolution")}</span>
            <select id="qtResolutionSelect">
              ${RESOLUTION_PRESETS.map((p) => `<option value="${p.value}" ${p.value === resSelectVal ? "selected" : ""}>${p.label}</option>`).join("")}
            </select>
          </label>
          <div class="ve-qt-res-custom">
            <label class="ve-qt-field"><span>W</span><input id="qtResWInput" type="number" min="320" max="3840" step="16" value="${m.W}" /></label>
            <label class="ve-qt-field"><span>H</span><input id="qtResHInput" type="number" min="240" max="2160" step="16" value="${m.H}" /></label>
          </div>
          <label class="ve-qt-field">
            <span>${gt("gui.qt.window_mode")}</span>
            <select id="qtWindowModeSelect">
              <option value="auto" ${winVal === "auto" ? "selected" : ""}>auto</option>
              <option value="show" ${winVal === "show" ? "selected" : ""}>show</option>
              <option value="hide" ${winVal === "hide" ? "selected" : ""}>hide</option>
            </select>
          </label>
          <label class="ve-qt-field">
            <span>${gt("gui.qt.language")}</span>
            <select id="qtLanguageSelect">
              ${["unicode", "japanese-strict", "korean-with-spaces", "western", "ideographic"].map((lv) => `
                <option value="${lv}" ${lv === langVal ? "selected" : ""}>${lv}</option>
              `).join("")}
            </select>
          </label>
        </div>
        <label class="ve-qt-check-field ve-qt-subcheck">
          <input id="qtShowNameCheck" type="checkbox" ${m.showName ? "checked" : ""} />
          <span>${gt("gui.qt.show_name")}</span>
        </label>
        <label class="ve-qt-field">
          <span>${gt("gui.qt.about_text")}</span>
          <textarea id="qtAboutTextarea" rows="2" placeholder="Credits / links...">${esc(aboutVal)}</textarea>
        </label>
      </section>

      <section class="ve-gs-group">
        <div class="ve-qt-card-title">${gt("gui.qt.colors")}</div>
        <div class="ve-qt-color-grid">
          ${COLOR_FIELDS.map((f) => {
            const hex = normalizeHexColor(getGuiVarRaw(state, f.key), f.fallback);
            return `
              <label class="ve-qt-color-item">
                <span>${gt(f.i18n)}</span>
                <div class="ve-qt-color-row">
                  <input type="color" value="${hex}" data-qt-color="${f.key}" />
                  <input type="text" value="${hex}" data-qt-color-hex="${f.key}" spellcheck="false" />
                </div>
              </label>
            `;
          }).join("")}
        </div>
      </section>

      <section class="ve-gs-group">
        <div class="ve-qt-card-head">
          <div class="ve-qt-card-title">${gt("gui.qt.typography")}</div>
          <button id="qtUploadFontBtn" class="secondary ve-qt-mini-btn" type="button">${gt("gui.qt.upload_font")}</button>
        </div>
        <div class="ve-qt-grid-2">
          ${FONT_FIELDS.map((ff) => {
            const raw = getGuiVarRaw(state, ff.key) || (ff.key === "text_font" ? '"DejaVuSans.ttf"' : getGuiVarRaw(state, "text_font"));
            const cleanCur = stripRenpyQuotes(raw) || "DejaVuSans.ttf";
            const list = fontOpts.some((o) => o.value === cleanCur)
              ? fontOpts
              : [{ value: cleanCur, label: cleanCur }, ...fontOpts];
            return `
              <label class="ve-qt-field">
                <span>${gt(ff.i18n)}</span>
                <select data-qt-font="${ff.key}">
                  ${list.map((o) => `<option value="${esc(o.value)}" ${o.value === cleanCur ? "selected" : ""}>${esc(o.label)}</option>`).join("")}
                </select>
              </label>
            `;
          }).join("")}
        </div>

        <div class="ve-qt-slider-grid">
          ${SIZE_FIELDS.map((sf) => {
            const val = Number(getGuiVarRaw(state, sf.key)) || sf.fallback;
            return `
              <div class="ve-qt-slider-item">
                <div class="ve-qt-slider-head">
                  <span>${gt(sf.i18n)}</span>
                  <input type="number" class="ve-qt-num-mini" min="${sf.min}" max="${sf.max}" value="${val}" data-qt-size-num="${sf.key}" />
                </div>
                <input type="range" min="${sf.min}" max="${sf.max}" value="${val}" data-qt-size-range="${sf.key}" />
              </div>
            `;
          }).join("")}
        </div>

        <div class="ve-qt-outline-box">
          <div class="ve-qt-outline-head">
            <label class="ve-qt-check-field">
              <input id="qtOutlineEnabled" type="checkbox" ${out.enabled ? "checked" : ""} />
              <span>${gt("gui.qt.outlines_title")}</span>
            </label>
          </div>
          <div id="qtOutlineControls" class="ve-qt-outline-controls ${out.enabled ? "" : "is-disabled"}">
            <label class="ve-qt-field"><span>W</span><input id="qtOutlineWidth" type="number" min="0" max="8" value="${out.width}" /></label>
            <label class="ve-qt-field"><span>Color</span><input id="qtOutlineColor" type="color" value="${out.color}" /></label>
            <label class="ve-qt-field"><span>X</span><input id="qtOutlineX" type="number" min="-8" max="8" value="${out.xoff}" /></label>
            <label class="ve-qt-field"><span>Y</span><input id="qtOutlineY" type="number" min="-8" max="8" value="${out.yoff}" /></label>
          </div>
        </div>
      </section>
    </div>
  `;

  // Bind preset buttons
  hostEl.querySelectorAll("[data-preset-id]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const applied = applyQuickThemePreset(ctx.guiStudio.getState(), btn.dataset.presetId);
      if (applied) {
        ctx.guiStudio.saveProjectState(`Applied preset "${pickName(applied)}".`);
        ctx.renderAll();
      }
    });
  });

  // Regenerate PNGs
  const recolorBtn = hostEl.querySelector("#qtRecolorPngsBtn");
  const skipCheck = hostEl.querySelector("#qtSkipCustomCheck");
  recolorBtn?.addEventListener("click", async () => {
    recolorBtn.disabled = true;
    try {
      const { written, skipped } = await regenerateProjectGuiPngs(ctx.guiStudio, ctx.assetLoader, {
        skipCustom: Boolean(skipCheck?.checked),
      });
      ctx.bumpCacheBust();
      ctx.renderAll();
      ctx.guiStudio.setStatus(
        isZh
          ? `已按当前配色重绘 ${written} 张 GUI PNG${skipped ? `（保留 ${skipped} 张手动上传贴图）` : ""}。`
          : isJa
            ? `現在の配色で GUI PNG を ${written} 枚再生成しました${skipped ? `（手動アップロード ${skipped} 枚を保持）` : ""}。`
            : `Regenerated ${written} themed GUI PNGs${skipped ? ` (kept ${skipped} custom)` : ""}.`,
      );
    } catch (err) {
      console.error(err);
      ctx.guiStudio.setStatus(`PNG regeneration failed: ${err.message}`);
    } finally {
      recolorBtn.disabled = false;
    }
  });

  // Basics & resolution
  hostEl.querySelector("#qtGameNameInput")?.addEventListener("input", (e) => {
    setConfigVarRaw(ctx.guiStudio.getState(), "name", `_(${quoteRenpyString(e.target.value)})`);
    ctx.queueSave("Updated game title.");
  });
  hostEl.querySelector("#qtVersionInput")?.addEventListener("input", (e) => {
    setConfigVarRaw(ctx.guiStudio.getState(), "version", quoteRenpyString(e.target.value));
    ctx.queueSave("Updated version.");
  });

  const resSel = hostEl.querySelector("#qtResolutionSelect");
  const resW = hostEl.querySelector("#qtResWInput");
  const resH = hostEl.querySelector("#qtResHInput");
  const commitRes = (w, h) => {
    const cw = Math.max(320, Math.min(3840, Math.round(Number(w) || 1280)));
    const ch = Math.max(240, Math.min(2160, Math.round(Number(h) || 720)));
    ensureVisualMeta(ctx.guiStudio.getState()).screenSize = { width: cw, height: ch };
    resW.value = `${cw}`;
    resH.value = `${ch}`;
    const k = `${cw}x${ch}`;
    resSel.value = RESOLUTION_PRESETS.some((p) => p.value === k) ? k : "custom";
    ctx.queueSave(`Updated resolution to ${cw}x${ch}.`);
  };
  resSel?.addEventListener("change", () => {
    if (resSel.value !== "custom") {
      const [w, h] = resSel.value.split("x").map(Number);
      commitRes(w, h);
    }
  });
  resW?.addEventListener("change", () => commitRes(resW.value, resH.value));
  resH?.addEventListener("change", () => commitRes(resW.value, resH.value));

  hostEl.querySelector("#qtWindowModeSelect")?.addEventListener("change", (e) => {
    setConfigVarRaw(ctx.guiStudio.getState(), "window", quoteRenpyString(e.target.value));
    ctx.queueSave("Updated config.window.");
  });
  hostEl.querySelector("#qtLanguageSelect")?.addEventListener("change", (e) => {
    setGuiVarRaw(ctx.guiStudio.getState(), "language", quoteRenpyString(e.target.value));
    ctx.queueSave("Updated gui.language.");
  });
  hostEl.querySelector("#qtShowNameCheck")?.addEventListener("change", (e) => {
    setGuiVarRaw(ctx.guiStudio.getState(), "show_name", e.target.checked ? "True" : "False");
    ctx.queueSave("Updated gui.show_name.");
  });
  hostEl.querySelector("#qtAboutTextarea")?.addEventListener("input", (e) => {
    const raw = e.target.value;
    setGuiVarRaw(ctx.guiStudio.getState(), "about", raw.trim() ? `_(${quoteRenpyString(raw)})` : '""');
    ctx.queueSave("Updated gui.about.");
  });

  // Colors
  hostEl.querySelectorAll("[data-qt-color]").forEach((picker) => {
    const key = picker.dataset.qtColor;
    const hexInput = hostEl.querySelector(`[data-qt-color-hex="${key}"]`);
    picker.addEventListener("input", () => {
      hexInput.value = picker.value;
      setGuiVarRaw(ctx.guiStudio.getState(), key, quoteRenpyString(picker.value));
      ctx.queueSave(`Updated gui.${key}.`);
    });
    hexInput.addEventListener("change", () => {
      const clean = normalizeHexColor(hexInput.value, picker.value);
      hexInput.value = clean;
      picker.value = clean;
      setGuiVarRaw(ctx.guiStudio.getState(), key, quoteRenpyString(clean));
      ctx.queueSave(`Updated gui.${key}.`);
    });
  });

  // Fonts & Sizes
  hostEl.querySelector("#qtUploadFontBtn")?.addEventListener("click", () => ctx.triggerFontUpload());
  hostEl.querySelectorAll("[data-qt-font]").forEach((sel) => {
    sel.addEventListener("change", () => {
      setGuiVarRaw(ctx.guiStudio.getState(), sel.dataset.qtFont, quoteRenpyString(sel.value || "DejaVuSans.ttf"));
      ctx.queueSave(`Updated gui.${sel.dataset.qtFont}.`);
    });
  });

  hostEl.querySelectorAll("[data-qt-size-range]").forEach((slider) => {
    const key = slider.dataset.qtSizeRange;
    const numEl = hostEl.querySelector(`[data-qt-size-num="${key}"]`);
    const apply = (v) => {
      const clamped = Math.max(Number(slider.min), Math.min(Number(slider.max), Math.round(Number(v) || 20)));
      slider.value = `${clamped}`;
      numEl.value = `${clamped}`;
      setGuiVarRaw(ctx.guiStudio.getState(), key, `${clamped}`);
      ctx.queueSave(`Updated gui.${key}.`);
    };
    slider.addEventListener("input", () => apply(slider.value));
    numEl.addEventListener("input", () => apply(numEl.value));
  });

  // Outlines
  const outEn = hostEl.querySelector("#qtOutlineEnabled");
  const outW = hostEl.querySelector("#qtOutlineWidth");
  const outC = hostEl.querySelector("#qtOutlineColor");
  const outX = hostEl.querySelector("#qtOutlineX");
  const outY = hostEl.querySelector("#qtOutlineY");
  const outWrap = hostEl.querySelector("#qtOutlineControls");
  const syncOut = () => {
    const expr = formatOutlinesExpr({
      enabled: outEn.checked,
      width: outW.value,
      color: outC.value,
      xoff: outX.value,
      yoff: outY.value,
    });
    outWrap.classList.toggle("is-disabled", !outEn.checked);
    setGuiVarRaw(ctx.guiStudio.getState(), "dialogue_text_outlines", expr);
    ctx.queueSave("Updated dialogue text outlines.");
  };
  [outEn, outW, outC, outX, outY].forEach((el) => {
    el?.addEventListener("input", syncOut);
    el?.addEventListener("change", syncOut);
  });
}

/**
 * Render the 28-Slot Artwork Library right tab.
 */
export function renderArtworkLibraryPanel(hostEl, ctx) {
  const state = ctx.guiStudio.getState();
  if (!state) return;
  const isZh = ctx.isZh();
  const isJa = Boolean(ctx.isJa?.());
  const activeCat = ctx.getArtCat();
  const customPaths = new Set(Array.isArray(state?.gui?.visualMeta?.customUploadedPaths) ? state.gui.visualMeta.customUploadedPaths : []);
  const slots = CORE_GUI_ARTWORK_SLOTS.filter((s) => s.cat === activeCat);

  hostEl.innerHTML = `
    <div class="ve-gs-panel-stack">
      <div class="ve-qt-art-tabs" id="qtArtworkTabs">
        ${ARTWORK_CATS.map((cat) => {
          const count = CORE_GUI_ARTWORK_SLOTS.filter((s) => s.cat === cat.id).length;
          return `<button type="button" class="ve-qt-tab ${cat.id === activeCat ? "is-active" : ""}" data-art-cat="${cat.id}">${gt(cat.i18n)} <em>${count}</em></button>`;
        }).join("")}
      </div>
      <div id="qtArtworkGrid" class="ve-qt-artwork-grid">
        ${slots.map((slot) => {
          const meta = ctx.assetLoader.findImageMeta(slot.path);
          const url = meta ? `${ctx.assetLoader.buildProjectFileUrl(meta.path)}&v=${ctx.getCacheBust()}` : "";
          const isCustom = customPaths.has(slot.path);
          return `
            <div class="ve-qt-art-slot" data-art-path="${slot.path}">
              <div class="ve-qt-art-thumb" style="${url ? `background-image:url('${url}')` : ""}">
                ${url ? "" : "<span>—</span>"}
              </div>
              <div class="ve-qt-art-info">
                <strong>${isZh ? slot.labelZh : (isJa && slot.labelJa ? slot.labelJa : slot.labelEn)}${isCustom ? ' <em class="ve-qt-custom-tag">Custom</em>' : ""}</strong>
                <code class="ve-qt-art-path">${slot.path}</code>
                <div class="ve-qt-art-actions">
                  <button type="button" class="secondary ve-qt-mini-btn" data-art-replace="${slot.path}">${gt("gui.qt.upload_img")}</button>
                  ${slot.bordersVar ? `<button type="button" class="secondary ve-qt-mini-btn" data-art-slice="${slot.path}" data-art-bvar="${slot.bordersVar}" data-art-tvar="${slot.tileVar || ""}">${gt("gui.qt.slice_9")}</button>` : ""}
                </div>
              </div>
            </div>
          `;
        }).join("")}
      </div>
    </div>
  `;

  hostEl.querySelectorAll("[data-art-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ctx.setArtCat(btn.dataset.artCat);
      renderArtworkLibraryPanel(hostEl, ctx);
    });
  });

  hostEl.querySelectorAll("[data-art-replace]").forEach((btn) => {
    btn.addEventListener("click", () => ctx.triggerArtworkUpload(btn.dataset.artReplace));
  });

  hostEl.querySelectorAll("[data-art-slice]").forEach((btn) => {
    btn.addEventListener("click", () => {
      ctx.openNineSliceFor(btn.dataset.artBvar, btn.dataset.artSlice, btn.dataset.artTvar || "");
    });
  });
}
