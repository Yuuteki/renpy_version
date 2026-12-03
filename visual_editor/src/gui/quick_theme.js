/* Ren'Py Visual Editor — Full Theme & Artwork Studio (28 Slots, Outlines, Resolution, PNG Recolor) */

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
  readFileAsBase64,
  setConfigVarRaw,
  setGuiVarRaw,
  stripRenpyQuotes,
} from "./gui_state_helpers.js";
import { regenerateProjectGuiPngs } from "./gui_png_generator.js";
import { renderGuiScreenMarkup, resolveExtendedGuiMetrics } from "./screen_preview.js";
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
  { value: "1280x720", label: "1280 × 720 (720p HD)" },
  { value: "1920x1080", label: "1920 × 1080 (1080p Full HD)" },
  { value: "1600x900", label: "1600 × 900 (900p)" },
  { value: "custom", label: "Custom…" },
];

const PREVIEW_SCREENS = [
  { id: "say", i18n: "gui.vc.screen.say" },
  { id: "main_menu", i18n: "gui.vc.screen.main_menu" },
  { id: "choice", i18n: "gui.vc.screen.choice" },
  { id: "quick_menu", i18n: "gui.vc.screen.quick_menu" },
  { id: "save", i18n: "gui.vc.screen.save" },
  { id: "preferences", i18n: "gui.vc.screen.preferences" },
  { id: "history", i18n: "gui.vc.screen.history" },
  { id: "confirm", i18n: "gui.vc.screen.confirm" },
  { id: "skip_notify", i18n: "gui.vc.screen.skip_notify" },
  { id: "nvl", i18n: "gui.vc.screen.nvl" },
];

export class QuickThemeWorkbench {
  constructor(mountEl, { guiStudio, assetLoader, nineSliceModal, onChanged, onOpenVisualScreen }) {
    this.mountEl = mountEl;
    this.guiStudio = guiStudio;
    this.assetLoader = assetLoader;
    this.nineSliceModal = nineSliceModal;
    this.onChanged = onChanged;
    this.onOpenVisualScreen = onOpenVisualScreen;
    this.previewScreen = "say";
    this.previewWidgetState = "idle";
    this.activeArtCat = "bg";
    this._saveTimer = null;
    this._resizeObserver = null;
    this._cacheBust = Date.now();
    this._buildDom();
  }

  _isZh() {
    return (window.visualEditorI18n?.getLocale?.() || "en").startsWith("zh");
  }

  _buildDom() {
    this.mountEl.innerHTML = `
      <div class="ve-qt-layout">
        <div class="ve-qt-controls" id="qtControlsScroll">
          <div class="ve-qt-head">
            <h2 data-qt-i18n="gui.qt.title">${gt("gui.qt.title")}</h2>
            <p data-qt-i18n="gui.qt.subtitle">${gt("gui.qt.subtitle")}</p>
          </div>

          <section class="ve-qt-card">
            <div class="ve-qt-card-head">
              <div class="ve-qt-card-title" data-qt-i18n="gui.qt.presets">${gt("gui.qt.presets")}</div>
              <button id="qtRecolorPngsBtn" class="primary ve-qt-mini-btn" type="button" data-qt-i18n="gui.qt.recolor_pngs">${gt("gui.qt.recolor_pngs")}</button>
            </div>
            <div id="qtPresetGrid" class="ve-qt-preset-grid"></div>
            <label class="ve-qt-check-field ve-qt-subcheck">
              <input id="qtSkipCustomCheck" type="checkbox" checked />
              <span data-qt-i18n="gui.qt.skip_custom_pngs">${gt("gui.qt.skip_custom_pngs")}</span>
            </label>
          </section>

          <section class="ve-qt-card">
            <div class="ve-qt-card-title" data-qt-i18n="gui.qt.basics">${gt("gui.qt.basics")}</div>
            <div class="ve-qt-grid-2">
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.game_name">${gt("gui.qt.game_name")}</span>
                <input id="qtGameNameInput" type="text" />
              </label>
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.version">${gt("gui.qt.version")}</span>
                <input id="qtVersionInput" type="text" placeholder="1.0" />
              </label>
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.resolution">${gt("gui.qt.resolution")}</span>
                <select id="qtResolutionSelect">
                  ${RESOLUTION_PRESETS.map((p) => `<option value="${p.value}">${p.label}</option>`).join("")}
                </select>
              </label>
              <div class="ve-qt-res-custom">
                <label class="ve-qt-field">
                  <span>Width</span>
                  <input id="qtResWInput" type="number" min="320" max="3840" step="16" value="1280" />
                </label>
                <label class="ve-qt-field">
                  <span>Height</span>
                  <input id="qtResHInput" type="number" min="240" max="2160" step="16" value="720" />
                </label>
              </div>
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.window_mode">${gt("gui.qt.window_mode")}</span>
                <select id="qtWindowModeSelect">
                  <option value="auto">auto (Ren'Py default)</option>
                  <option value="show">show (always visible)</option>
                  <option value="hide">hide (only during dialogue)</option>
                </select>
              </label>
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.language">${gt("gui.qt.language")}</span>
                <select id="qtLanguageSelect">
                  <option value="unicode">unicode (CJK & Latin)</option>
                  <option value="japanese-strict">japanese-strict</option>
                  <option value="korean-with-spaces">korean-with-spaces</option>
                  <option value="western">western</option>
                  <option value="ideographic">ideographic</option>
                </select>
              </label>
            </div>
            <label class="ve-qt-check-field ve-qt-subcheck">
              <input id="qtShowNameCheck" type="checkbox" />
              <span data-qt-i18n="gui.qt.show_name">${gt("gui.qt.show_name")}</span>
            </label>
            <label class="ve-qt-field ve-qt-about-field">
              <span data-qt-i18n="gui.qt.about_text">${gt("gui.qt.about_text")}</span>
              <textarea id="qtAboutTextarea" rows="2" placeholder="Credits, license, or links shown in About screen..."></textarea>
            </label>
          </section>

          <section class="ve-qt-card">
            <div class="ve-qt-card-title" data-qt-i18n="gui.qt.colors">${gt("gui.qt.colors")}</div>
            <div id="qtColorGrid" class="ve-qt-color-grid"></div>
          </section>

          <section class="ve-qt-card">
            <div class="ve-qt-card-head">
              <div class="ve-qt-card-title" data-qt-i18n="gui.qt.typography">${gt("gui.qt.typography")}</div>
              <button id="qtUploadFontBtn" class="secondary ve-qt-mini-btn" type="button" data-qt-i18n="gui.qt.upload_font">${gt("gui.qt.upload_font")}</button>
              <input id="qtFontFileInput" type="file" accept=".ttf,.otf,.woff2" class="hidden" />
            </div>
            <div id="qtFontGrid" class="ve-qt-grid-3"></div>
            <div id="qtSizeGrid" class="ve-qt-slider-grid"></div>
            <div class="ve-qt-outline-box">
              <div class="ve-qt-outline-head">
                <label class="ve-qt-check-field">
                  <input id="qtOutlineEnabled" type="checkbox" />
                  <span data-qt-i18n="gui.qt.outlines_title">${gt("gui.qt.outlines_title")}</span>
                </label>
                <code id="qtOutlinePreviewCode">[]</code>
              </div>
              <div id="qtOutlineControls" class="ve-qt-outline-controls">
                <label class="ve-qt-field"><span>Width</span><input id="qtOutlineWidth" type="number" min="0" max="8" value="2" /></label>
                <label class="ve-qt-field"><span>Color</span><input id="qtOutlineColor" type="color" value="#000000" /></label>
                <label class="ve-qt-field"><span>X Off</span><input id="qtOutlineX" type="number" min="-8" max="8" value="1" /></label>
                <label class="ve-qt-field"><span>Y Off</span><input id="qtOutlineY" type="number" min="-8" max="8" value="1" /></label>
              </div>
            </div>
          </section>

          <section class="ve-qt-card">
            <div class="ve-qt-card-title" data-qt-i18n="gui.qt.artwork">${gt("gui.qt.artwork")}</div>
            <div id="qtArtworkTabs" class="ve-qt-art-tabs">
              ${ARTWORK_CATS.map((cat) => {
                const count = CORE_GUI_ARTWORK_SLOTS.filter((s) => s.cat === cat.id).length;
                return `<button type="button" class="ve-qt-tab ${cat.id === this.activeArtCat ? "is-active" : ""}" data-art-cat="${cat.id}"><span data-qt-i18n="${cat.i18n}">${gt(cat.i18n)}</span> <em>${count}</em></button>`;
              }).join("")}
            </div>
            <div id="qtArtworkGrid" class="ve-qt-artwork-grid"></div>
            <input id="qtArtworkFileInput" type="file" accept=".png,.webp,.jpg,.jpeg" class="hidden" />
          </section>
        </div>

        <aside class="ve-qt-preview-pane">
          <div class="ve-qt-preview-bar">
            <div class="ve-qt-preview-tabs" id="qtPreviewTabs">
              ${PREVIEW_SCREENS.map((s) => `
                <button type="button" class="ve-qt-tab ${s.id === this.previewScreen ? "is-active" : ""}" data-qt-screen="${s.id}" data-qt-i18n="${s.i18n}">${gt(s.i18n)}</button>
              `).join("")}
            </div>
            <button id="qtOpenCanvasBtn" class="primary ve-qt-mini-btn" type="button" data-qt-i18n="gui.qt.open_canvas">${gt("gui.qt.open_canvas")}</button>
          </div>
          <div class="ve-qt-stage-frame" id="qtStageFrame">
            <div class="ve-qt-stage-canvas" id="qtStageCanvas"></div>
          </div>
        </aside>
      </div>
    `;

    this.presetGridEl = this.mountEl.querySelector("#qtPresetGrid");
    this.colorGridEl = this.mountEl.querySelector("#qtColorGrid");
    this.fontGridEl = this.mountEl.querySelector("#qtFontGrid");
    this.sizeGridEl = this.mountEl.querySelector("#qtSizeGrid");
    this.artworkGridEl = this.mountEl.querySelector("#qtArtworkGrid");
    this.stageFrameEl = this.mountEl.querySelector("#qtStageFrame");
    this.stageCanvasEl = this.mountEl.querySelector("#qtStageCanvas");

    this.recolorPngsBtn = this.mountEl.querySelector("#qtRecolorPngsBtn");
    this.skipCustomCheck = this.mountEl.querySelector("#qtSkipCustomCheck");
    this.gameNameInput = this.mountEl.querySelector("#qtGameNameInput");
    this.versionInput = this.mountEl.querySelector("#qtVersionInput");
    this.resolutionSelect = this.mountEl.querySelector("#qtResolutionSelect");
    this.resWInput = this.mountEl.querySelector("#qtResWInput");
    this.resHInput = this.mountEl.querySelector("#qtResHInput");
    this.windowModeSelect = this.mountEl.querySelector("#qtWindowModeSelect");
    this.languageSelect = this.mountEl.querySelector("#qtLanguageSelect");
    this.showNameCheck = this.mountEl.querySelector("#qtShowNameCheck");
    this.aboutTextarea = this.mountEl.querySelector("#qtAboutTextarea");

    this.outlineEnabledCheck = this.mountEl.querySelector("#qtOutlineEnabled");
    this.outlineWidthInput = this.mountEl.querySelector("#qtOutlineWidth");
    this.outlineColorInput = this.mountEl.querySelector("#qtOutlineColor");
    this.outlineXInput = this.mountEl.querySelector("#qtOutlineX");
    this.outlineYInput = this.mountEl.querySelector("#qtOutlineY");
    this.outlineControlsEl = this.mountEl.querySelector("#qtOutlineControls");
    this.outlinePreviewCodeEl = this.mountEl.querySelector("#qtOutlinePreviewCode");

    this.fontFileInput = this.mountEl.querySelector("#qtFontFileInput");
    this.artworkFileInput = this.mountEl.querySelector("#qtArtworkFileInput");

    this._pendingArtworkPath = "";
    this._bindEvents();

    this._resizeObserver = new ResizeObserver(() => this._updateStageScale());
    this._resizeObserver.observe(this.stageFrameEl);
  }

  _queueSave(message) {
    this.renderPreview();
    this.onChanged?.();
    window.clearTimeout(this._saveTimer);
    this._saveTimer = window.setTimeout(() => {
      this.guiStudio.saveProjectState(message);
    }, 180);
  }

  _commitResolution(w, h) {
    const cleanW = Math.max(320, Math.min(3840, Math.round(Number(w) || 1280)));
    const cleanH = Math.max(240, Math.min(2160, Math.round(Number(h) || 720)));
    const state = this.guiStudio.getState();
    const meta = ensureVisualMeta(state);
    meta.screenSize = { width: cleanW, height: cleanH };
    this.resWInput.value = `${cleanW}`;
    this.resHInput.value = `${cleanH}`;
    const key = `${cleanW}x${cleanH}`;
    this.resolutionSelect.value = RESOLUTION_PRESETS.some((p) => p.value === key) ? key : "custom";
    this._queueSave(`Updated screen resolution to ${cleanW}x${cleanH}.`);
  }

  _commitOutlines() {
    const expr = formatOutlinesExpr({
      enabled: this.outlineEnabledCheck.checked,
      width: this.outlineWidthInput.value,
      color: this.outlineColorInput.value,
      xoff: this.outlineXInput.value,
      yoff: this.outlineYInput.value,
    });
    this.outlinePreviewCodeEl.textContent = expr;
    this.outlineControlsEl.classList.toggle("is-disabled", !this.outlineEnabledCheck.checked);
    setGuiVarRaw(this.guiStudio.getState(), "dialogue_text_outlines", expr);
    this._queueSave("Updated dialogue text outlines.");
  }

  _bindEvents() {
    this.mountEl.querySelectorAll("[data-qt-screen]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.previewScreen = btn.dataset.qtScreen;
        this.mountEl.querySelectorAll("[data-qt-screen]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.qtScreen === this.previewScreen);
        });
        this.renderPreview();
      });
    });

    this.mountEl.querySelectorAll("[data-art-cat]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this.activeArtCat = btn.dataset.artCat;
        this.mountEl.querySelectorAll("[data-art-cat]").forEach((b) => {
          b.classList.toggle("is-active", b.dataset.artCat === this.activeArtCat);
        });
        this._renderArtworkSlots();
      });
    });

    this.mountEl.querySelector("#qtOpenCanvasBtn").addEventListener("click", () => {
      this.onOpenVisualScreen?.(this.previewScreen);
      this.guiStudio.setActiveSection("visualCanvasSection");
    });

    this.recolorPngsBtn.addEventListener("click", async () => {
      this.recolorPngsBtn.disabled = true;
      try {
        const skipCustom = this.skipCustomCheck.checked;
        const { written, skipped } = await regenerateProjectGuiPngs(
          this.guiStudio,
          this.assetLoader,
          { skipCustom },
        );
        this._cacheBust = Date.now();
        this.render();
        this.onChanged?.();
        this.guiStudio.setStatus(
          this._isZh()
            ? `已按当前配色重绘 ${written} 张 GUI PNG${skipped ? `（保留 ${skipped} 张手动上传贴图）` : ""}。`
            : `Regenerated ${written} themed GUI PNGs${skipped ? ` (kept ${skipped} custom uploads)` : ""}.`,
        );
      } catch (err) {
        console.error(err);
        this.guiStudio.setStatus(`PNG regeneration failed: ${err.message}`);
      } finally {
        this.recolorPngsBtn.disabled = false;
      }
    });

    this.gameNameInput.addEventListener("input", () => {
      const state = this.guiStudio.getState();
      setConfigVarRaw(state, "name", `_(${quoteRenpyString(this.gameNameInput.value)})`);
      this._queueSave("Updated game title.");
    });

    this.versionInput.addEventListener("input", () => {
      const state = this.guiStudio.getState();
      setConfigVarRaw(state, "version", quoteRenpyString(this.versionInput.value));
      this._queueSave("Updated version.");
    });

    this.resolutionSelect.addEventListener("change", () => {
      const val = this.resolutionSelect.value;
      if (val !== "custom") {
        const [w, h] = val.split("x").map(Number);
        this._commitResolution(w, h);
      }
    });
    this.resWInput.addEventListener("change", () => this._commitResolution(this.resWInput.value, this.resHInput.value));
    this.resHInput.addEventListener("change", () => this._commitResolution(this.resWInput.value, this.resHInput.value));

    this.windowModeSelect.addEventListener("change", () => {
      setConfigVarRaw(this.guiStudio.getState(), "window", quoteRenpyString(this.windowModeSelect.value));
      this._queueSave("Updated dialogue window mode.");
    });

    this.languageSelect.addEventListener("change", () => {
      setGuiVarRaw(this.guiStudio.getState(), "language", quoteRenpyString(this.languageSelect.value));
      this._queueSave("Updated gui.language.");
    });

    this.showNameCheck.addEventListener("change", () => {
      setGuiVarRaw(this.guiStudio.getState(), "show_name", this.showNameCheck.checked ? "True" : "False");
      this._queueSave("Updated main menu title visibility.");
    });

    this.aboutTextarea.addEventListener("input", () => {
      const raw = this.aboutTextarea.value;
      const expr = raw.trim() ? `_(${quoteRenpyString(raw)})` : '""';
      setGuiVarRaw(this.guiStudio.getState(), "about", expr);
      this._queueSave("Updated gui.about.");
    });

    [this.outlineEnabledCheck, this.outlineWidthInput, this.outlineColorInput, this.outlineXInput, this.outlineYInput].forEach((el) => {
      el.addEventListener("input", () => this._commitOutlines());
      el.addEventListener("change", () => this._commitOutlines());
    });

    this.mountEl.querySelector("#qtUploadFontBtn").addEventListener("click", () => {
      this.fontFileInput.value = "";
      this.fontFileInput.click();
    });

    this.fontFileInput.addEventListener("change", async () => {
      const file = this.fontFileInput.files?.[0];
      if (!file) return;
      await this._uploadAsset(`fonts/${file.name}`, file, (savedPath) => {
        const state = this.guiStudio.getState();
        setGuiVarRaw(state, "text_font", quoteRenpyString(savedPath));
        setGuiVarRaw(state, "interface_text_font", quoteRenpyString(savedPath));
        this.guiStudio.saveProjectState(`Uploaded font ${savedPath}.`);
      });
    });

    this.artworkFileInput.addEventListener("change", async () => {
      const file = this.artworkFileInput.files?.[0];
      if (!file || !this._pendingArtworkPath) return;
      const targetPath = this._pendingArtworkPath;
      await this._uploadAsset(targetPath, file, (savedPath) => {
        const state = this.guiStudio.getState();
        const meta = ensureVisualMeta(state);
        const list = Array.isArray(meta.customUploadedPaths) ? meta.customUploadedPaths : [];
        if (!list.includes(savedPath)) {
          list.push(savedPath);
          meta.customUploadedPaths = list;
        }
        this._cacheBust = Date.now();
        this.guiStudio.saveProjectState(`Replaced ${savedPath}.`);
      });
    });
  }

  async _uploadAsset(targetPath, file, onDone) {
    if (!this.guiStudio.getBridgeConfig().hasBridge) {
      this.guiStudio.setStatus("Connect via Ren'Py Launcher to upload assets into game/.");
      return;
    }
    try {
      const b64 = await readFileAsBase64(file);
      const res = await this.guiStudio.callBridge("import_asset_file", {
        path: targetPath,
        fileName: file.name,
        contentBase64: b64,
        matchExisting: false,
        allowOverwrite: true,
      });
      await this.assetLoader.refresh();
      onDone?.(res.path || targetPath);
      this.render();
      this.onChanged?.();
    } catch (err) {
      console.error(err);
      this.guiStudio.setStatus(`Asset upload failed: ${err.message}`);
    }
  }

  _renderArtworkSlots() {
    const isZh = this._isZh();
    const state = this.guiStudio.getState();
    const slots = CORE_GUI_ARTWORK_SLOTS.filter((s) => s.cat === this.activeArtCat);
    const customPaths = new Set(Array.isArray(state?.gui?.visualMeta?.customUploadedPaths) ? state.gui.visualMeta.customUploadedPaths : []);

    this.artworkGridEl.innerHTML = slots.map((slot) => {
      const meta = this.assetLoader.findImageMeta(slot.path);
      const url = meta ? `${this.assetLoader.buildProjectFileUrl(meta.path)}&v=${this._cacheBust}` : "";
      const isCustom = customPaths.has(slot.path);
      return `
        <div class="ve-qt-art-slot" data-art-path="${slot.path}">
          <div class="ve-qt-art-thumb" style="${url ? `background-image:url('${url}')` : ""}">
            ${url ? "" : "<span>—</span>"}
          </div>
          <div class="ve-qt-art-info">
            <strong>${isZh ? slot.labelZh : slot.labelEn}${isCustom ? ' <em class="ve-qt-custom-tag">Custom</em>' : ""}</strong>
            <code class="ve-qt-art-path">${slot.path}</code>
            <div class="ve-qt-art-actions">
              <button type="button" class="secondary ve-qt-mini-btn" data-art-replace="${slot.path}">${gt("gui.qt.upload_img")}</button>
              ${slot.bordersVar ? `<button type="button" class="secondary ve-qt-mini-btn" data-art-slice="${slot.path}" data-art-bvar="${slot.bordersVar}" data-art-tvar="${slot.tileVar || ""}">${gt("gui.qt.slice_9")}</button>` : ""}
            </div>
          </div>
        </div>
      `;
    }).join("");

    this.artworkGridEl.querySelectorAll("[data-art-replace]").forEach((btn) => {
      btn.addEventListener("click", () => {
        this._pendingArtworkPath = btn.dataset.artReplace;
        this.artworkFileInput.value = "";
        this.artworkFileInput.click();
      });
    });

    this.artworkGridEl.querySelectorAll("[data-art-slice]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const path = btn.dataset.artSlice;
        const bvar = btn.dataset.artBvar;
        const tvar = btn.dataset.artTvar || "";
        const meta = this.assetLoader.findImageMeta(path);
        const url = meta ? this.assetLoader.buildProjectFileUrl(meta.path) : "";
        const st = this.guiStudio.getState();
        const rawTile = tvar ? (getGuiVarRaw(st, tvar) || "False") : "False";
        this.nineSliceModal.open({
          imageUrl: url,
          imagePath: path,
          bordersVar: bvar,
          tileVar: tvar,
          tileMode: rawTile.toLowerCase() === "true",
          rawBorders: getGuiVarRaw(st, bvar),
          onApply: ({ expr, tileMode, tileVar }) => {
            const cur = this.guiStudio.getState();
            setGuiVarRaw(cur, bvar, expr);
            if (tileVar) {
              setGuiVarRaw(cur, tileVar, tileMode ? "True" : "False");
            }
            this.guiStudio.saveProjectState(`Updated gui.${bvar} = ${expr}.`);
            this.renderPreview();
            this.onChanged?.();
          },
        });
      });
    });
  }

  render() {
    const state = this.guiStudio.getState();
    if (!state) return;

    this.mountEl.querySelectorAll("[data-qt-i18n]").forEach((el) => {
      el.textContent = gt(el.dataset.qtI18n);
    });

    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    const isZh = this._isZh();

    // 1. Presets
    this.presetGridEl.innerHTML = QUICK_THEME_PRESETS.map((p) => `
      <button type="button" class="ve-qt-preset-btn" data-preset-id="${p.id}">
        <span class="ve-qt-swatches">
          ${p.swatches.map((c) => `<i style="background:${c}"></i>`).join("")}
        </span>
        <span>${isZh ? p.nameZh : p.nameEn}</span>
      </button>
    `).join("");

    this.presetGridEl.querySelectorAll("[data-preset-id]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const applied = applyQuickThemePreset(this.guiStudio.getState(), btn.dataset.presetId);
        if (applied) {
          this.render();
          this.onChanged?.();
          this.guiStudio.saveProjectState(`Applied preset "${isZh ? applied.nameZh : applied.nameEn}".`);
        }
      });
    });

    // 2. Basics & Resolution
    this.gameNameInput.value = m.gameName;
    this.versionInput.value = m.gameVersion;
    this.resWInput.value = `${m.W}`;
    this.resHInput.value = `${m.H}`;
    const resKey = `${m.W}x${m.H}`;
    this.resolutionSelect.value = RESOLUTION_PRESETS.some((p) => p.value === resKey) ? resKey : "custom";

    const rawWin = stripRenpyQuotes(getConfigVarRaw(state, "window") || "auto").toLowerCase();
    this.windowModeSelect.value = ["auto", "show", "hide"].includes(rawWin) ? rawWin : "auto";
    const rawLang = stripRenpyQuotes(getGuiVarRaw(state, "language") || "unicode");
    this.languageSelect.value = ["unicode", "japanese-strict", "korean-with-spaces", "western", "ideographic"].includes(rawLang)
      ? rawLang
      : "unicode";
    this.showNameCheck.checked = m.showName;
    this.aboutTextarea.value = stripRenpyQuotes(getGuiVarRaw(state, "about") || "").replaceAll("\\n", "\n");

    // 3. Full 10-color palette
    this.colorGridEl.innerHTML = COLOR_FIELDS.map((f) => {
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
    }).join("");

    this.colorGridEl.querySelectorAll("[data-qt-color]").forEach((picker) => {
      const key = picker.dataset.qtColor;
      const hexInput = this.colorGridEl.querySelector(`[data-qt-color-hex="${key}"]`);
      picker.addEventListener("input", () => {
        hexInput.value = picker.value;
        setGuiVarRaw(this.guiStudio.getState(), key, quoteRenpyString(picker.value));
        this._queueSave(`Updated gui.${key}.`);
      });
      hexInput.addEventListener("change", () => {
        const clean = normalizeHexColor(hexInput.value, picker.value);
        hexInput.value = clean;
        picker.value = clean;
        setGuiVarRaw(this.guiStudio.getState(), key, quoteRenpyString(clean));
        this._queueSave(`Updated gui.${key}.`);
      });
    });

    // 4. All 5 Fonts
    const fontOpts = [
      { value: "DejaVuSans.ttf", label: "DejaVuSans.ttf (Default)" },
      ...(this.assetLoader.fonts || []).map((f) => ({ value: f.path, label: f.path })),
    ];
    this.fontGridEl.innerHTML = FONT_FIELDS.map((ff) => {
      const raw = getGuiVarRaw(state, ff.key) || (ff.key === "text_font" ? '"DejaVuSans.ttf"' : getGuiVarRaw(state, "text_font"));
      const cleanCur = stripRenpyQuotes(raw) || "DejaVuSans.ttf";
      const hasCur = fontOpts.some((o) => o.value === cleanCur);
      const list = hasCur ? fontOpts : [{ value: cleanCur, label: cleanCur }, ...fontOpts];
      return `
        <label class="ve-qt-field">
          <span>${gt(ff.i18n)}</span>
          <select data-qt-font="${ff.key}">
            ${list.map((o) => `<option value="${o.value}" ${o.value === cleanCur ? "selected" : ""}>${o.label}</option>`).join("")}
          </select>
        </label>
      `;
    }).join("");

    this.fontGridEl.querySelectorAll("[data-qt-font]").forEach((sel) => {
      sel.addEventListener("change", () => {
        const key = sel.dataset.qtFont;
        const val = sel.value || "DejaVuSans.ttf";
        setGuiVarRaw(this.guiStudio.getState(), key, quoteRenpyString(val));
        this._queueSave(`Updated gui.${key}.`);
      });
    });

    // 5. All 6 Font Sizes
    this.sizeGridEl.innerHTML = SIZE_FIELDS.map((sf) => {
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
    }).join("");

    this.sizeGridEl.querySelectorAll("[data-qt-size-range]").forEach((slider) => {
      const key = slider.dataset.qtSizeRange;
      const numEl = this.sizeGridEl.querySelector(`[data-qt-size-num="${key}"]`);
      const applyVal = (v) => {
        const clamped = Math.max(Number(slider.min), Math.min(Number(slider.max), Math.round(Number(v) || 20)));
        slider.value = `${clamped}`;
        numEl.value = `${clamped}`;
        setGuiVarRaw(this.guiStudio.getState(), key, `${clamped}`);
        this._queueSave(`Updated gui.${key}.`);
      };
      slider.addEventListener("input", () => applyVal(slider.value));
      numEl.addEventListener("input", () => applyVal(numEl.value));
    });

    // 6. Dialogue Text Outlines / Shadow
    const out = parseOutlinesExpr(getGuiVarRaw(state, "dialogue_text_outlines"));
    this.outlineEnabledCheck.checked = out.enabled;
    this.outlineWidthInput.value = `${out.width}`;
    this.outlineColorInput.value = out.color;
    this.outlineXInput.value = `${out.xoff}`;
    this.outlineYInput.value = `${out.yoff}`;
    this.outlineControlsEl.classList.toggle("is-disabled", !out.enabled);
    this.outlinePreviewCodeEl.textContent = formatOutlinesExpr(out);

    // 7. Categorized 28 Artwork Slots
    this._renderArtworkSlots();

    this.renderPreview();
  }

  renderPreview() {
    const state = this.guiStudio.getState();
    if (!state) return;
    const m = resolveExtendedGuiMetrics(state, this.assetLoader);
    this.stageCanvasEl.style.width = `${m.W}px`;
    this.stageCanvasEl.style.height = `${m.H}px`;
    this.stageCanvasEl.innerHTML = renderGuiScreenMarkup(this.previewScreen, m, {
      widgetState: this.previewWidgetState,
    });
    this._updateStageScale();
  }

  _updateStageScale() {
    const rect = this.stageFrameEl.getBoundingClientRect();
    const w = parseFloat(this.stageCanvasEl.style.width) || 1280;
    const h = parseFloat(this.stageCanvasEl.style.height) || 720;
    if (!rect.width || !rect.height) return;
    const scale = Math.max(0.05, Math.min(rect.width / w, rect.height / h));
    this.stageCanvasEl.style.transform = `translate(-50%, -50%) scale(${scale})`;
  }
}
