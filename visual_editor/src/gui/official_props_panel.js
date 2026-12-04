/* Ren'Py Visual Editor — Right-Pane Official Screen Element Inspector (All 10 Official Screens) */

import {
  formatBordersFull,
  getGuiVarRaw,
  getNavigationConfig,
  getQuickMenuConfig,
  normalizeHexColor,
  parseBordersFull,
  quoteRenpyString,
  saveNavigationConfig,
  saveQuickMenuConfig,
  setConfigVarRaw,
  setGuiStyleProp,
  setGuiVarRaw,
} from "./gui_state_helpers.js";
import { gt } from "./gui_i18n.js";

function escAttr(v) {
  return `${v ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function renderNavButtonsEditor(state) {
  const cfg = getNavigationConfig(state);
  return `
    <div class="ve-vc-list-editor" id="vcNavButtonsEditor">
      <div class="ve-vc-list-head">
        <span>${gt("gui.vc.menu_items")}</span>
        <button type="button" id="vcAddNavBtn" class="secondary ve-qt-mini-btn">${gt("gui.vc.add_btn")}</button>
      </div>
      <div class="ve-vc-inline-row">
        <label class="ve-qt-field">
          <span>Layout</span>
          <select id="vcNavLayoutSelect">
            <option value="vbox" ${cfg.layout === "vbox" ? "selected" : ""}>Vertical (vbox)</option>
            <option value="hbox" ${cfg.layout === "hbox" ? "selected" : ""}>Horizontal (hbox)</option>
          </select>
        </label>
        <label class="ve-qt-field">
          <span>yalign</span>
          <input id="vcNavYalignInput" type="number" min="0" max="1" step="0.05" value="${cfg.yalign}" />
        </label>
      </div>
      <div class="ve-vc-btn-rows">
        ${cfg.items.map((item, idx) => `
          <div class="ve-vc-btn-row" data-nav-idx="${idx}">
            <div class="ve-vc-btn-row-top">
              <input type="text" class="ve-vc-btn-label" value="${escAttr(item.label)}" data-nav-field="label" placeholder="Label" />
              <select class="ve-vc-btn-vis" data-nav-field="visibility">
                <option value="both" ${item.visibility === "both" ? "selected" : ""}>Both</option>
                <option value="main_menu" ${item.visibility === "main_menu" ? "selected" : ""}>Main</option>
                <option value="in_game" ${item.visibility === "in_game" ? "selected" : ""}>Game</option>
              </select>
              <button type="button" class="secondary ve-vc-icon-btn" data-nav-move="-1" title="Up">↑</button>
              <button type="button" class="secondary ve-vc-icon-btn" data-nav-move="1" title="Down">↓</button>
              <button type="button" class="secondary ve-vc-icon-btn ve-vc-del-btn" data-nav-del="1" title="Delete">×</button>
            </div>
            <input type="text" class="ve-vc-btn-action" value="${escAttr(item.action)}" data-nav-field="action" placeholder='e.g. Start() or ShowMenu("gallery")' spellcheck="false" />
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function bindNavButtonsEditor(hostEl, ctx) {
  const wrap = hostEl.querySelector("#vcNavButtonsEditor");
  if (!wrap) return;

  const commit = (mutate, rerender = false) => {
    const state = ctx.guiStudio.getState();
    const cfg = getNavigationConfig(state);
    mutate(cfg);
    saveNavigationConfig(state, cfg);
    if (rerender) {
      ctx.guiStudio.saveProjectState("Updated screen navigation().");
      ctx.renderAll();
    } else {
      ctx.queueSave("Updated screen navigation().");
    }
  };

  wrap.querySelector("#vcNavLayoutSelect")?.addEventListener("change", (e) => {
    commit((cfg) => { cfg.layout = e.target.value; }, true);
  });
  wrap.querySelector("#vcNavYalignInput")?.addEventListener("input", (e) => {
    commit((cfg) => { cfg.yalign = Math.max(0, Math.min(1, Number(e.target.value) || 0.5)); }, false);
  });
  wrap.querySelector("#vcAddNavBtn")?.addEventListener("click", () => {
    commit((cfg) => {
      cfg.items.push({
        id: `nav_custom_${Date.now()}`,
        label: "Extra",
        action: 'ShowMenu("about")',
        visibility: "both",
      });
    }, true);
  });

  wrap.querySelectorAll("[data-nav-idx]").forEach((row) => {
    const idx = Number(row.dataset.navIdx);
    row.querySelectorAll("[data-nav-field]").forEach((input) => {
      input.addEventListener("input", () => {
        commit((cfg) => {
          if (cfg.items[idx]) cfg.items[idx][input.dataset.navField] = input.value;
        }, false);
      });
      input.addEventListener("change", () => {
        commit((cfg) => {
          if (cfg.items[idx]) cfg.items[idx][input.dataset.navField] = input.value;
        }, input.dataset.navField === "visibility");
      });
    });
    row.querySelectorAll("[data-nav-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = Number(btn.dataset.navMove);
        commit((cfg) => {
          const target = idx + dir;
          if (target < 0 || target >= cfg.items.length) return;
          const [moved] = cfg.items.splice(idx, 1);
          cfg.items.splice(target, 0, moved);
        }, true);
      });
    });
    row.querySelector("[data-nav-del]")?.addEventListener("click", () => {
      commit((cfg) => { cfg.items.splice(idx, 1); }, true);
    });
  });
}

function renderQuickButtonsEditor(state) {
  const cfg = getQuickMenuConfig(state);
  return `
    <div class="ve-vc-list-editor" id="vcQuickButtonsEditor">
      <div class="ve-vc-list-head">
        <span>${gt("gui.vc.quick_items")}</span>
        <button type="button" id="vcAddQuickBtn" class="secondary ve-qt-mini-btn">${gt("gui.vc.add_btn")}</button>
      </div>
      <label class="ve-qt-check-field">
        <input id="vcQuickEnabledCheck" type="checkbox" ${cfg.enabledByDefault ? "checked" : ""} />
        <span>default quick_menu = True</span>
      </label>
      <label class="ve-qt-field">
        <span>Position</span>
        <select id="vcQuickPosSelect">
          <option value="bottom_center" ${cfg.position === "bottom_center" ? "selected" : ""}>Bottom Center</option>
          <option value="bottom_right" ${cfg.position === "bottom_right" ? "selected" : ""}>Bottom Right</option>
          <option value="top_center" ${cfg.position === "top_center" ? "selected" : ""}>Top Center</option>
          <option value="top_right" ${cfg.position === "top_right" ? "selected" : ""}>Top Right</option>
        </select>
      </label>
      <div class="ve-vc-btn-rows">
        ${cfg.items.map((item, idx) => `
          <div class="ve-vc-btn-row" data-qm-idx="${idx}">
            <div class="ve-vc-btn-row-top">
              <input type="checkbox" data-qm-field="enabled" ${item.enabled !== false ? "checked" : ""} />
              <input type="text" class="ve-vc-btn-label" value="${escAttr(item.label)}" data-qm-field="label" />
              <button type="button" class="secondary ve-vc-icon-btn" data-qm-move="-1">↑</button>
              <button type="button" class="secondary ve-vc-icon-btn" data-qm-move="1">↓</button>
              <button type="button" class="secondary ve-vc-icon-btn ve-vc-del-btn" data-qm-del="1">×</button>
            </div>
            <input type="text" class="ve-vc-btn-action" value="${escAttr(item.action)}" data-qm-field="action" spellcheck="false" />
          </div>
        `).join("")}
      </div>
    </div>
  `;
}

function bindQuickButtonsEditor(hostEl, ctx) {
  const wrap = hostEl.querySelector("#vcQuickButtonsEditor");
  if (!wrap) return;

  const commit = (mutate, rerender = false) => {
    const state = ctx.guiStudio.getState();
    const cfg = getQuickMenuConfig(state);
    mutate(cfg);
    saveQuickMenuConfig(state, cfg);
    if (rerender) {
      ctx.guiStudio.saveProjectState("Updated screen quick_menu().");
      ctx.renderAll();
    } else {
      ctx.queueSave("Updated screen quick_menu().");
    }
  };

  wrap.querySelector("#vcQuickEnabledCheck")?.addEventListener("change", (e) => {
    commit((cfg) => { cfg.enabledByDefault = e.target.checked; }, true);
  });
  wrap.querySelector("#vcQuickPosSelect")?.addEventListener("change", (e) => {
    commit((cfg) => { cfg.position = e.target.value; }, true);
  });
  wrap.querySelector("#vcAddQuickBtn")?.addEventListener("click", () => {
    commit((cfg) => {
      cfg.items.push({
        id: `qm_custom_${Date.now()}`,
        label: "Hide",
        action: "HideInterface()",
        enabled: true,
      });
    }, true);
  });

  wrap.querySelectorAll("[data-qm-idx]").forEach((row) => {
    const idx = Number(row.dataset.qmIdx);
    row.querySelectorAll("[data-qm-field]").forEach((input) => {
      const field = input.dataset.qmField;
      const ev = input.type === "checkbox" ? "change" : "input";
      input.addEventListener(ev, () => {
        commit((cfg) => {
          if (!cfg.items[idx]) return;
          cfg.items[idx][field] = input.type === "checkbox" ? input.checked : input.value;
        }, input.type === "checkbox");
      });
    });
    row.querySelectorAll("[data-qm-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const dir = Number(btn.dataset.qmMove);
        commit((cfg) => {
          const target = idx + dir;
          if (target < 0 || target >= cfg.items.length) return;
          const [moved] = cfg.items.splice(idx, 1);
          cfg.items.splice(target, 0, moved);
        }, true);
      });
    });
    row.querySelector("[data-qm-del]")?.addEventListener("click", () => {
      commit((cfg) => { cfg.items.splice(idx, 1); }, true);
    });
  });
}

export function renderOfficialElementInspector(hostEl, ctx, m, el) {
  if (!el) {
    hostEl.innerHTML = `<div class="ve-sb-empty-mini">${gt("gui.studio.canvas_hint")}</div>`;
    return;
  }
  const state = ctx.guiStudio.getState();
  const isZh = ctx.isZh();
  const isJa = Boolean(ctx.isJa?.());
  const sliders = [];
  const toggles = [];
  const selects = [];
  const colors = [];
  const borderButtons = [];

  if (el.id === "textbox") {
    sliders.push(
      { label: "textbox_height", varName: "textbox_height", min: 80, max: Math.round(m.H * 0.6), val: m.textboxHeight },
      { label: "textbox_yalign", varName: "textbox_yalign", min: 0, max: 1, step: 0.02, val: m.textboxYalign },
    );
  } else if (el.id === "namebox") {
    sliders.push(
      { label: "name_xpos", varName: "name_xpos", min: 0, max: m.W, val: m.nameXpos },
      { label: "name_ypos", varName: "name_ypos", min: -120, max: m.textboxHeight, val: m.nameYpos },
      { label: "name_xalign", varName: "name_xalign", min: 0, max: 1, step: 0.1, val: m.nameXalign },
      { label: "namebox_width (0=Auto)", varName: "namebox_width", scope: "gui_nullable", min: 0, max: Math.round(m.W * 0.6), val: m.nameboxWidth || 0 },
      { label: "namebox_height (0=Auto)", varName: "namebox_height", scope: "gui_nullable", min: 0, max: 200, val: m.nameboxHeight || 0 },
      { label: "name_text_size", varName: "name_text_size", min: 14, max: 72, val: m.nameTextSize },
    );
    toggles.push({ label: "namebox_tile", varName: "namebox_tile", checked: m.nameboxTile });
  } else if (el.id === "dialogue_text") {
    sliders.push(
      { label: "dialogue_xpos", varName: "dialogue_xpos", min: 0, max: m.W, val: m.dialogueXpos },
      { label: "dialogue_ypos", varName: "dialogue_ypos", min: 0, max: m.textboxHeight, val: m.dialogueYpos },
      { label: "dialogue_width", varName: "dialogue_width", min: 200, max: m.W, val: m.dialogueWidth },
      { label: "dialogue_text_xalign", varName: "dialogue_text_xalign", min: 0, max: 1, step: 0.5, val: m.dialogueTextXalign },
      { label: "text_size", varName: "text_size", min: 12, max: 64, val: m.textSize },
    );
  } else if (el.id === "main_nav") {
    sliders.push(
      { label: "navigation_xpos", varName: "navigation_xpos", min: 0, max: Math.round(m.W * 0.7), val: m.navigationXpos },
      { label: "navigation_spacing", varName: "navigation_spacing", min: 0, max: 40, val: m.navigationSpacing },
      { label: "navigation_button_width (0=Auto)", varName: "navigation_button_width", scope: "gui_nullable", min: 0, max: 520, val: m.navigationButtonWidth || 0 },
      { label: "interface_text_size", varName: "interface_text_size", min: 12, max: 64, val: m.interfaceTextSize },
    );
  } else if (el.id === "main_title") {
    sliders.push(
      { label: "title_text_size", varName: "title_text_size", min: 20, max: 120, val: m.titleTextSize },
      { label: "main_menu_text_xalign", varName: "main_menu_text_xalign", min: 0, max: 1, step: 0.5, val: m.mainMenuTextXalign },
      { label: "title xalign", scope: "style", styleName: "main_menu_vbox", varName: "xalign", min: 0, max: 1, step: 0.1, val: m.mainTitleXalign },
      { label: "title yalign", scope: "style", styleName: "main_menu_vbox", varName: "yalign", min: 0, max: 1, step: 0.1, val: m.mainTitleYalign },
      { label: "title xoffset", scope: "style", styleName: "main_menu_vbox", varName: "xoffset", min: -600, max: 600, val: m.mainTitleXoffset },
      { label: "title yoffset", scope: "style", styleName: "main_menu_vbox", varName: "yoffset", min: -400, max: 400, val: m.mainTitleYoffset },
    );
    toggles.push({ label: "gui.show_name", varName: "show_name", checked: m.showName });
  } else if (el.id === "choice_stack") {
    sliders.push(
      { label: "choice_vbox.ypos", scope: "style", styleName: "choice_vbox", varName: "ypos", min: 60, max: m.H - 60, val: m.choiceVboxYpos },
      { label: "choice_button_width", varName: "choice_button_width", min: 240, max: m.W, val: m.choiceButtonWidth },
      { label: "choice_button_height (0=Auto)", varName: "choice_button_height", scope: "gui_nullable", min: 0, max: 180, val: m.choiceButtonHeight || 0 },
      { label: "choice_spacing", varName: "choice_spacing", min: 4, max: 80, val: m.choiceSpacing },
      { label: "choice_button_text_size", varName: "choice_button_text_size", min: 12, max: 60, val: m.choiceTextSize },
      { label: "choice_button_text_xalign", varName: "choice_button_text_xalign", min: 0, max: 1, step: 0.5, val: m.choiceButtonTextXalign },
    );
    toggles.push({ label: "choice_button_tile", varName: "choice_button_tile", checked: m.choiceButtonTile });
    colors.push(
      { label: "choice idle", varName: "choice_button_text_idle_color", val: m.choiceTextIdleColor },
      { label: "choice hover", varName: "choice_button_text_hover_color", val: m.choiceTextHoverColor },
    );
  } else if (el.id === "quick_menu_bar") {
    sliders.push({ label: "quick_text_size", varName: "quick_text_size", min: 10, max: 36, val: m.quickTextSize });
    colors.push(
      { label: "quick idle", varName: "quick_button_text_idle_color", val: m.quickButtonTextIdleColor },
      { label: "quick selected", varName: "quick_button_text_selected_color", val: m.quickButtonTextSelectedColor },
    );
  } else if (el.id === "save_grid") {
    sliders.push(
      { label: "file_slot_cols", varName: "file_slot_cols", min: 1, max: 5, val: m.fileSlotCols },
      { label: "file_slot_rows", varName: "file_slot_rows", min: 1, max: 4, val: m.fileSlotRows },
      { label: "slot_button_width", varName: "slot_button_width", min: 140, max: 460, val: m.slotButtonWidth },
      { label: "slot_button_height", varName: "slot_button_height", min: 100, max: 360, val: m.slotButtonHeight },
      { label: "slot_spacing", varName: "slot_spacing", min: 0, max: 48, val: m.slotSpacing },
      { label: "page_spacing", varName: "page_spacing", min: 0, max: 36, val: m.pageSpacing },
      { label: "config.thumbnail_width", scope: "config", varName: "thumbnail_width", min: 96, max: 640, val: m.thumbnailWidth },
      { label: "config.thumbnail_height", scope: "config", varName: "thumbnail_height", min: 54, max: 360, val: m.thumbnailHeight },
      { label: "slot_button_text_size", varName: "slot_button_text_size", min: 10, max: 32, val: m.slotButtonTextSize },
      { label: "slot_button_text_xalign", varName: "slot_button_text_xalign", min: 0, max: 1, step: 0.5, val: m.slotButtonTextXalign },
    );
  } else if (el.id === "prefs_panel") {
    sliders.push(
      { label: "pref_spacing", varName: "pref_spacing", min: 0, max: 48, val: m.prefSpacing },
      { label: "pref_button_spacing", varName: "pref_button_spacing", min: 0, max: 32, val: m.prefButtonSpacing },
      { label: "slider_size", varName: "slider_size", min: 10, max: 60, val: m.sliderSize },
      { label: "scrollbar_size", varName: "scrollbar_size", min: 6, max: 40, val: m.scrollbarSize },
      { label: "bar_size", varName: "bar_size", min: 10, max: 60, val: m.barSize },
    );
    toggles.push(
      { label: "slider_tile", varName: "slider_tile", checked: m.sliderTile },
      { label: "scrollbar_tile", varName: "scrollbar_tile", checked: m.scrollbarTile },
      { label: "bar_tile", varName: "bar_tile", checked: m.barTile },
    );
    selects.push({
      label: "gui.unscrollable",
      varName: "unscrollable",
      value: m.unscrollable,
      options: [
        { value: '"insensitive"', label: '"insensitive" (dim)' },
        { value: '"hide"', label: '"hide" (hide bar)' },
        { value: "None", label: "None (always show)" },
      ],
    });
    borderButtons.push(
      { bvar: "slider_borders", tvar: "slider_tile", path: "gui/slider/horizontal_idle_bar.png" },
      { bvar: "scrollbar_borders", tvar: "scrollbar_tile", path: "gui/scrollbar/vertical_idle_bar.png" },
      { bvar: "bar_borders", tvar: "bar_tile", path: "gui/bar/left.png" },
      { bvar: "check_button_borders", tvar: "", path: "gui/button/check_foreground.png" },
      { bvar: "radio_button_borders", tvar: "", path: "gui/button/radio_foreground.png" },
    );
  } else if (el.id === "history_name" || el.id === "history_text") {
    sliders.push(
      { label: "config.history_length", scope: "config", varName: "history_length", min: 0, max: 1000, val: m.historyLength },
      { label: "history_height", varName: "history_height", min: 48, max: 320, val: m.historyHeight },
      { label: "history_spacing", varName: "history_spacing", min: 0, max: 40, val: m.historySpacing },
      { label: "history_name_xpos", varName: "history_name_xpos", min: 0, max: 480, val: m.historyNameXpos },
      { label: "history_name_width", varName: "history_name_width", min: 60, max: 400, val: m.historyNameWidth },
      { label: "history_name_xalign", varName: "history_name_xalign", min: 0, max: 1, step: 0.5, val: m.historyNameXalign },
      { label: "history_text_xpos", varName: "history_text_xpos", min: 0, max: 520, val: m.historyTextXpos },
      { label: "history_text_width", varName: "history_text_width", min: 200, max: m.W - 200, val: m.historyTextWidth },
      { label: "history_text_xalign", varName: "history_text_xalign", min: 0, max: 1, step: 0.5, val: m.historyTextXalign },
    );
  } else if (el.id === "confirm_box") {
    sliders.push({ label: "confirm_button_text_xalign", varName: "confirm_button_text_xalign", min: 0, max: 1, step: 0.5, val: m.confirmButtonTextXalign });
    toggles.push({ label: "frame_tile", varName: "frame_tile", checked: m.frameTile });
  } else if (el.id === "skip_indicator" || el.id === "notify_banner") {
    sliders.push(
      { label: "skip_ypos", varName: "skip_ypos", min: 0, max: Math.round(m.H * 0.5), val: m.skipYpos },
      { label: "notify_ypos", varName: "notify_ypos", min: 0, max: Math.round(m.H * 0.5), val: m.notifyYpos },
      { label: "notify_text_size", varName: "notify_text_size", min: 10, max: 48, val: m.notifyTextSize },
    );
  } else if (el.id.startsWith("nvl_")) {
    sliders.push(
      { label: "nvl_list_length", varName: "nvl_list_length", min: 1, max: 16, val: m.nvlListLength },
      { label: "nvl_height", varName: "nvl_height", min: 48, max: 260, val: m.nvlHeight },
      { label: "nvl_spacing", varName: "nvl_spacing", min: 0, max: 48, val: m.nvlSpacing },
      { label: "nvl_name_xpos", varName: "nvl_name_xpos", min: 0, max: m.W, val: m.nvlNameXpos },
      { label: "nvl_name_width", varName: "nvl_name_width", min: 60, max: 420, val: m.nvlNameWidth },
      { label: "nvl_text_xpos", varName: "nvl_text_xpos", min: 0, max: m.W, val: m.nvlTextXpos },
      { label: "nvl_text_width", varName: "nvl_text_width", min: 200, max: m.W - 80, val: m.nvlTextWidth },
      { label: "nvl_thought_xpos", varName: "nvl_thought_xpos", min: 0, max: m.W, val: m.nvlThoughtXpos },
      { label: "nvl_thought_width", varName: "nvl_thought_width", min: 200, max: m.W - 80, val: m.nvlThoughtWidth },
      { label: "nvl_button_xpos", varName: "nvl_button_xpos", min: 0, max: m.W, val: m.nvlButtonXpos },
    );
  }

  if (!colors.length) {
    colors.push(
      { label: "accent_color", varName: "accent_color", val: normalizeHexColor(getGuiVarRaw(state, "accent_color"), m.accentColor) },
      { label: "hover_color", varName: "hover_color", val: normalizeHexColor(getGuiVarRaw(state, "hover_color"), m.hoverColor) },
    );
  }
  if (el.bordersVar && !borderButtons.some((b) => b.bvar === el.bordersVar)) {
    borderButtons.unshift({ bvar: el.bordersVar, tvar: el.tileVar || "", path: el.imageSlot || "gui/frame.png" });
  }

  hostEl.innerHTML = `
    <div class="ve-gs-panel-stack">
      <div class="ve-vc-insp-head">
        <div>
          <div class="ve-vc-insp-title">${isZh ? el.labelZh : (isJa && el.labelJa ? el.labelJa : el.label)}</div>
          <div class="ve-vc-insp-meta">X:${Math.round(el.rect.x)} Y:${Math.round(el.rect.y)} · ${Math.round(el.rect.w)}×${Math.round(el.rect.h)}px</div>
        </div>
        ${el.imageSlot ? `<button type="button" id="vcReplaceSlotBtn" class="secondary ve-qt-mini-btn">${gt("gui.qt.upload_img")}</button>` : ""}
      </div>

      ${el.id === "main_nav" ? renderNavButtonsEditor(state) : ""}
      ${el.id === "quick_menu_bar" ? renderQuickButtonsEditor(state) : ""}

      ${sliders.map((s, idx) => `
        <div class="ve-vc-slider-block">
          <div class="ve-qt-slider-head">
            <span>${s.label}</span>
            <input type="number" class="ve-qt-num-mini" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${s.val}" data-vc-snum="${idx}" />
          </div>
          <input type="range" min="${s.min}" max="${s.max}" step="${s.step || 1}" value="${s.val}" data-vc-srange="${idx}" />
        </div>
      `).join("")}

      ${toggles.map((tg, idx) => `
        <label class="ve-qt-check-field ve-qt-subcheck">
          <input type="checkbox" ${tg.checked ? "checked" : ""} data-vc-toggle="${idx}" />
          <span>${tg.label}</span>
        </label>
      `).join("")}

      ${selects.map((sel, idx) => `
        <label class="ve-qt-field">
          <span>${sel.label}</span>
          <select data-vc-select="${idx}">
            ${sel.options.map((o) => `<option value="${escAttr(o.value)}" ${o.value.replaceAll('"', "") === `${sel.value}` ? "selected" : ""}>${o.label}</option>`).join("")}
          </select>
        </label>
      `).join("")}

      <div class="ve-vc-color-pair">
        ${colors.map((c) => `
          <label class="ve-qt-color-item">
            <span>${c.label}</span>
            <div class="ve-qt-color-row">
              <input type="color" value="${c.val}" data-vc-color="${c.varName}" />
              <code>${c.val}</code>
            </div>
          </label>
        `).join("")}
      </div>

      ${borderButtons.map((b, idx) => {
        const parsed = parseBordersFull(getGuiVarRaw(state, b.bvar), el.padding || [5, 5, 5, 5]);
        return `
          <div class="ve-vc-9slice-box">
            <div class="ve-qt-slider-head">
              <span>gui.${b.bvar}</span>
              <code>${formatBordersFull(parsed.slice, parsed.padding, parsed.hasPadding)}</code>
            </div>
            <button type="button" data-vc-9slice="${idx}" class="primary ve-qt-mini-btn">${gt("gui.vc.open_9slice")}</button>
          </div>
        `;
      }).join("")}
    </div>
  `;

  hostEl.querySelector("#vcReplaceSlotBtn")?.addEventListener("click", () => {
    if (el.imageSlot) ctx.triggerArtworkUpload(el.imageSlot);
  });

  bindNavButtonsEditor(hostEl, ctx);
  bindQuickButtonsEditor(hostEl, ctx);

  sliders.forEach((s, idx) => {
    const range = hostEl.querySelector(`[data-vc-srange="${idx}"]`);
    const num = hostEl.querySelector(`[data-vc-snum="${idx}"]`);
    if (!range || !num) return;
    const apply = (rawVal) => {
      range.value = `${rawVal}`;
      num.value = `${rawVal}`;
      const cur = ctx.guiStudio.getState();
      const nVal = Number(rawVal);
      if (s.scope === "config") setConfigVarRaw(cur, s.varName, `${nVal}`);
      else if (s.scope === "style") setGuiStyleProp(cur, s.styleName, s.varName, `${nVal}`, "position");
      else if (s.scope === "gui_nullable") setGuiVarRaw(cur, s.varName, nVal <= 0 ? "None" : `${Math.round(nVal)}`);
      else setGuiVarRaw(cur, s.varName, `${nVal}`);
      ctx.queueSave(`Updated ${s.label}.`);
    };
    range.addEventListener("input", () => apply(range.value));
    num.addEventListener("input", () => apply(num.value));
  });

  toggles.forEach((tg, idx) => {
    hostEl.querySelector(`[data-vc-toggle="${idx}"]`)?.addEventListener("change", (e) => {
      setGuiVarRaw(ctx.guiStudio.getState(), tg.varName, e.target.checked ? "True" : "False");
      ctx.queueSave(`Updated gui.${tg.varName}.`);
    });
  });

  selects.forEach((sel, idx) => {
    hostEl.querySelector(`[data-vc-select="${idx}"]`)?.addEventListener("change", (e) => {
      setGuiVarRaw(ctx.guiStudio.getState(), sel.varName, e.target.value);
      ctx.queueSave(`Updated gui.${sel.varName}.`);
    });
  });

  hostEl.querySelectorAll("[data-vc-color]").forEach((picker) => {
    picker.addEventListener("input", () => {
      setGuiVarRaw(ctx.guiStudio.getState(), picker.dataset.vcColor, quoteRenpyString(picker.value));
      ctx.queueSave(`Updated gui.${picker.dataset.vcColor}.`);
    });
  });

  borderButtons.forEach((b, idx) => {
    hostEl.querySelector(`[data-vc-9slice="${idx}"]`)?.addEventListener("click", () => {
      ctx.openNineSliceFor(b.bvar, b.path, b.tvar);
    });
  });
}
