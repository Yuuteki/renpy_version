/* Ren'Py Visual Editor — Tier 1 Quick Theme Studio (v0.8) */

import {
  CORE_GUI_ARTWORK_SLOTS,
  QUICK_THEME_PRESETS,
  applyQuickThemePreset,
  getConfigVarRaw,
  getGuiVarRaw,
  normalizeHexColor,
  quoteRenpyString,
  readFileAsBase64,
  setConfigVarRaw,
  setGuiVarRaw,
  stripRenpyQuotes,
} from "./gui_state_helpers.js";
import { renderGuiScreenMarkup, resolveExtendedGuiMetrics } from "./screen_preview.js";
import { gt } from "./gui_i18n.js";

const COLOR_FIELDS = [
  { key: "accent_color", i18n: "gui.qt.accent_color", fallback: "#0099cc" },
  { key: "text_color", i18n: "gui.qt.text_color", fallback: "#ffffff" },
  { key: "interface_text_color", i18n: "gui.qt.interface_text_color", fallback: "#ffffff" },
  { key: "idle_color", i18n: "gui.qt.idle_color", fallback: "#888888" },
  { key: "hover_color", i18n: "gui.qt.hover_color", fallback: "#66c1e0" },
  { key: "selected_color", i18n: "gui.qt.selected_color", fallback: "#ffffff" },
  { key: "insensitive_color", i18n: "gui.qt.insensitive_color", fallback: "#666666" },
];

const SIZE_FIELDS = [
  { key: "text_size", i18n: "gui.qt.text_size", min: 12, max: 64, fallback: 22 },
  { key: "name_text_size", i18n: "gui.qt.name_size", min: 14, max: 72, fallback: 30 },
  { key: "interface_text_size", i18n: "gui.qt.interface_size", min: 12, max: 64, fallback: 24 },
  { key: "title_text_size", i18n: "gui.qt.title_size", min: 20, max: 120, fallback: 50 },
];

const PREVIEW_SCREENS = [
  { id: "say", i18n: "gui.vc.screen.say" },
  { id: "main_menu", i18n: "gui.vc.screen.main_menu" },
  { id: "choice", i18n: "gui.vc.screen.choice" },
  { id: "save", i18n: "gui.vc.screen.save" },
  { id: "preferences", i18n: "gui.vc.screen.preferences" },
  { id: "quick_menu", i18n: "gui.vc.screen.quick_menu" },
];

export class QuickThemeWorkbench {
  constructor(mountEl, { guiStudio, assetLoader, nineSliceModal, onChanged }) {
    this.mountEl = mountEl;
    this.guiStudio = guiStudio;
    this.assetLoader = assetLoader;
    this.nineSliceModal = nineSliceModal;
    this.onChanged = onChanged;
    this.previewScreen = "say";
    this.previewWidgetState = "idle";
    this._saveTimer = null;
    this._resizeObserver = null;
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
            <div class="ve-qt-card-title" data-qt-i18n="gui.qt.presets">${gt("gui.qt.presets")}</div>
            <div id="qtPresetGrid" class="ve-qt-preset-grid"></div>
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
                <span data-qt-i18n="gui.qt.window_mode">${gt("gui.qt.window_mode")}</span>
                <select id="qtWindowModeSelect">
                  <option value="auto">auto (Ren'Py default)</option>
                  <option value="show">show (always visible)</option>
                  <option value="hide">hide (only during dialogue)</option>
                </select>
              </label>
              <label class="ve-qt-check-field">
                <input id="qtShowNameCheck" type="checkbox" />
                <span data-qt-i18n="gui.qt.show_name">${gt("gui.qt.show_name")}</span>
              </label>
            </div>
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
            <div class="ve-qt-grid-3">
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.text_font">${gt("gui.qt.text_font")}</span>
                <select id="qtTextFontSelect"></select>
              </label>
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.name_font">${gt("gui.qt.name_font")}</span>
                <select id="qtNameFontSelect"></select>
              </label>
              <label class="ve-qt-field">
                <span data-qt-i18n="gui.qt.interface_font">${gt("gui.qt.interface_font")}</span>
                <select id="qtInterfaceFontSelect"></select>
              </label>
            </div>
            <div id="qtSizeGrid" class="ve-qt-slider-grid"></div>
          </section>

          <section class="ve-qt-card">
            <div class="ve-qt-card-title" data-qt-i18n="gui.qt.artwork">${gt("gui.qt.artwork")}</div>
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
    this.sizeGridEl = this.mountEl.querySelector("#qtSizeGrid");
    this.artworkGridEl = this.mountEl.querySelector("#qtArtworkGrid");
    this.stageFrameEl = this.mountEl.querySelector("#qtStageFrame");
    this.stageCanvasEl = this.mountEl.querySelector("#qtStageCanvas");

    this.gameNameInput = this.mountEl.querySelector("#qtGameNameInput");
    this.versionInput = this.mountEl.querySelector("#qtVersionInput");
    this.windowModeSelect = this.mountEl.querySelector("#qtWindowModeSelect");
    this.showNameCheck = this.mountEl.querySelector("#qtShowNameCheck");
    this.textFontSelect = this.mountEl.querySelector("#qtTextFontSelect");
    this.nameFontSelect = this.mountEl.querySelector("#qtNameFontSelect");
    this.interfaceFontSelect = this.mountEl.querySelector("#qtInterfaceFontSelect");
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

    this.mountEl.querySelector("#qtOpenCanvasBtn").addEventListener("click", () => {
      this.guiStudio.setActiveSection("visualCanvasSection");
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

    this.windowModeSelect.addEventListener("change", () => {
      const state = this.guiStudio.getState();
      setConfigVarRaw(state, "window", quoteRenpyString(this.windowModeSelect.value));
      this._queueSave("Updated dialogue window mode.");
    });

    this.showNameCheck.addEventListener("change", () => {
      const state = this.guiStudio.getState();
      setGuiVarRaw(state, "show_name", this.showNameCheck.checked ? "True" : "False");
      this._queueSave("Updated main menu title visibility.");
    });

    const bindFontSelect = (selectEl, varName) => {
      selectEl.addEventListener("change", () => {
        const state = this.guiStudio.getState();
        const val = selectEl.value;
        setGuiVarRaw(state, varName, val ? quoteRenpyString(val) : '"DejaVuSans.ttf"');
        this._queueSave(`Updated gui.${varName}.`);
      });
    };
    bindFontSelect(this.textFontSelect, "text_font");
    bindFontSelect(this.nameFontSelect, "name_text_font");
    bindFontSelect(this.interfaceFontSelect, "interface_text_font");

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
      await this._uploadAsset(this._pendingArtworkPath, file, (savedPath) => {
        this.guiStudio.setStatus(`Replaced ${savedPath}.`);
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

    // 2. Basics
    this.gameNameInput.value = m.gameName;
    this.versionInput.value = m.gameVersion;
    const rawWin = stripRenpyQuotes(getConfigVarRaw(state, "window") || "auto").toLowerCase();
    this.windowModeSelect.value = ["auto", "show", "hide"].includes(rawWin) ? rawWin : "auto";
    this.showNameCheck.checked = m.showName;

    // 3. Colors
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

    // 4. Fonts & Sizes
    const fontOpts = [
      { value: "DejaVuSans.ttf", label: "DejaVuSans.ttf (Default)" },
      ...(this.assetLoader.fonts || []).map((f) => ({ value: f.path, label: f.path })),
    ];
    const fillFontSelect = (el, currentVal) => {
      const cleanCur = stripRenpyQuotes(currentVal) || "DejaVuSans.ttf";
      const hasCur = fontOpts.some((o) => o.value === cleanCur);
      const list = hasCur ? fontOpts : [{ value: cleanCur, label: cleanCur }, ...fontOpts];
      el.innerHTML = list.map((o) => `<option value="${o.value}" ${o.value === cleanCur ? "selected" : ""}>${o.label}</option>`).join("");
    };
    fillFontSelect(this.textFontSelect, getGuiVarRaw(state, "text_font"));
    fillFontSelect(this.nameFontSelect, getGuiVarRaw(state, "name_text_font") || getGuiVarRaw(state, "text_font"));
    fillFontSelect(this.interfaceFontSelect, getGuiVarRaw(state, "interface_text_font") || getGuiVarRaw(state, "text_font"));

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

    // 5. Core GUI Artwork slots
    this.artworkGridEl.innerHTML = CORE_GUI_ARTWORK_SLOTS.map((slot) => {
      const meta = this.assetLoader.findImageMeta(slot.path);
      const url = meta ? `${this.assetLoader.buildProjectFileUrl(meta.path)}&v=${Date.now()}` : "";
      return `
        <div class="ve-qt-art-slot" data-art-path="${slot.path}">
          <div class="ve-qt-art-thumb" style="${url ? `background-image:url('${url}')` : ""}">
            ${url ? "" : "<span>—</span>"}
          </div>
          <div class="ve-qt-art-info">
            <strong>${isZh ? slot.labelZh : slot.labelEn}</strong>
            <div class="ve-qt-art-actions">
              <button type="button" class="secondary ve-qt-mini-btn" data-art-replace="${slot.path}">${gt("gui.qt.upload_img")}</button>
              ${slot.bordersVar ? `<button type="button" class="secondary ve-qt-mini-btn" data-art-slice="${slot.path}" data-art-bvar="${slot.bordersVar}">${gt("gui.qt.slice_9")}</button>` : ""}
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
        const meta = this.assetLoader.findImageMeta(path);
        const url = meta ? this.assetLoader.buildProjectFileUrl(meta.path) : "";
        this.nineSliceModal.open({
          imageUrl: url,
          imagePath: path,
          bordersVar: bvar,
          rawBorders: getGuiVarRaw(this.guiStudio.getState(), bvar),
          onApply: ({ expr }) => {
            setGuiVarRaw(this.guiStudio.getState(), bvar, expr);
            this.guiStudio.saveProjectState(`Updated gui.${bvar} = ${expr}.`);
            this.renderPreview();
            this.onChanged?.();
          },
        });
      });
    });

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
