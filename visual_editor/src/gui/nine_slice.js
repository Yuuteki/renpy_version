/* Ren'Py Visual Editor — Interactive Visual 9-Slice Borders(l, t, r, b) Slicer Modal (v0.8) */

import { formatBordersExpr, parseBordersExpr } from "./gui_state_helpers.js";
import { gt } from "./gui_i18n.js";

function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, Math.round(v)));
}

/**
 * Pure helper for clamping & formatting 9-slice Borders values (unit-testable).
 */
export function clampNineSliceBorders([l, t, r, b], imgW, imgH) {
  const maxX = Math.max(1, Math.floor((imgW || 200) / 2) - 1);
  const maxY = Math.max(1, Math.floor((imgH || 100) / 2) - 1);
  return [
    clamp(l, 0, maxX),
    clamp(t, 0, maxY),
    clamp(r, 0, maxX),
    clamp(b, 0, maxY),
  ];
}

export class NineSliceModal {
  constructor(hostEl) {
    this.hostEl = hostEl;
    this.isOpen = false;
    this.imageUrl = "";
    this.imagePath = "gui/frame.png";
    this.bordersVar = "frame_borders";
    this.borders = [12, 12, 12, 12];
    this.imgW = 240;
    this.imgH = 120;
    this.onApply = null;
    this.dragEdge = null;
    this._buildDom();
    this._bindEvents();
  }

  _buildDom() {
    this.backdropEl = document.createElement("div");
    this.backdropEl.id = "guiNineSliceBackdrop";
    this.backdropEl.className = "ve-ns-backdrop hidden";
    this.backdropEl.setAttribute("role", "dialog");
    this.backdropEl.setAttribute("aria-modal", "true");

    this.backdropEl.innerHTML = `
      <div class="ve-ns-modal">
        <header class="ve-ns-header">
          <div>
            <h2 data-ns-i18n="gui.ns.title">${gt("gui.ns.title")}</h2>
            <p id="nsSubtitle" data-ns-i18n="gui.ns.subtitle">${gt("gui.ns.subtitle")}</p>
          </div>
          <code id="nsExprCode" class="ve-ns-expr">Borders(12, 12, 12, 12)</code>
        </header>

        <div class="ve-ns-body">
          <div class="ve-ns-workspace">
            <div id="nsStage" class="ve-ns-stage">
              <div id="nsImageBox" class="ve-ns-image-box">
                <img id="nsImg" class="ve-ns-img" alt="" draggable="false" />
                <div id="nsFallbackTex" class="ve-ns-fallback-tex hidden"></div>
                <div class="ve-ns-line ve-ns-line-v ve-ns-line-l" data-ns-edge="l" title="Left border"></div>
                <div class="ve-ns-line ve-ns-line-v ve-ns-line-r" data-ns-edge="r" title="Right border"></div>
                <div class="ve-ns-line ve-ns-line-h ve-ns-line-t" data-ns-edge="t" title="Top border"></div>
                <div class="ve-ns-line ve-ns-line-h ve-ns-line-b" data-ns-edge="b" title="Bottom border"></div>
              </div>
            </div>

            <div class="ve-ns-inputs">
              <label><span>Left</span><input id="nsLeftInput" type="number" min="0" step="1" /></label>
              <label><span>Top</span><input id="nsTopInput" type="number" min="0" step="1" /></label>
              <label><span>Right</span><input id="nsRightInput" type="number" min="0" step="1" /></label>
              <label><span>Bottom</span><input id="nsBottomInput" type="number" min="0" step="1" /></label>
            </div>
          </div>

          <aside class="ve-ns-previews">
            <div class="ve-ns-preview-block">
              <span data-ns-i18n="gui.ns.preview_wide">${gt("gui.ns.preview_wide")}</span>
              <div id="nsPreviewWide" class="ve-ns-stretch-box ve-ns-stretch-wide">Wide Choice / Dialog</div>
            </div>
            <div class="ve-ns-preview-block">
              <span data-ns-i18n="gui.ns.preview_tall">${gt("gui.ns.preview_tall")}</span>
              <div id="nsPreviewTall" class="ve-ns-stretch-box ve-ns-stretch-tall">Tall Menu Panel</div>
            </div>
            <div class="ve-ns-preview-block">
              <span data-ns-i18n="gui.ns.preview_pill">${gt("gui.ns.preview_pill")}</span>
              <div id="nsPreviewPill" class="ve-ns-stretch-box ve-ns-stretch-pill">OK</div>
            </div>
          </aside>
        </div>

        <footer class="ve-ns-footer">
          <button id="nsCancelBtn" class="secondary" type="button" data-ns-i18n="gui.ns.cancel">${gt("gui.ns.cancel")}</button>
          <button id="nsApplyBtn" class="primary" type="button" data-ns-i18n="gui.ns.apply">${gt("gui.ns.apply")}</button>
        </footer>
      </div>
    `;

    this.hostEl.appendChild(this.backdropEl);
    this.exprCodeEl = this.backdropEl.querySelector("#nsExprCode");
    this.imageBoxEl = this.backdropEl.querySelector("#nsImageBox");
    this.imgEl = this.backdropEl.querySelector("#nsImg");
    this.fallbackTexEl = this.backdropEl.querySelector("#nsFallbackTex");
    this.lines = {
      l: this.backdropEl.querySelector(".ve-ns-line-l"),
      r: this.backdropEl.querySelector(".ve-ns-line-r"),
      t: this.backdropEl.querySelector(".ve-ns-line-t"),
      b: this.backdropEl.querySelector(".ve-ns-line-b"),
    };
    this.inputs = {
      l: this.backdropEl.querySelector("#nsLeftInput"),
      t: this.backdropEl.querySelector("#nsTopInput"),
      r: this.backdropEl.querySelector("#nsRightInput"),
      b: this.backdropEl.querySelector("#nsBottomInput"),
    };
    this.previews = [
      this.backdropEl.querySelector("#nsPreviewWide"),
      this.backdropEl.querySelector("#nsPreviewTall"),
      this.backdropEl.querySelector("#nsPreviewPill"),
    ];
  }

  _bindEvents() {
    this.backdropEl.querySelector("#nsCancelBtn").addEventListener("click", () => this.close());
    this.backdropEl.querySelector("#nsApplyBtn").addEventListener("click", () => {
      const expr = formatBordersExpr(this.borders);
      this.onApply?.({ borders: [...this.borders], expr, bordersVar: this.bordersVar });
      this.close();
    });

    this.backdropEl.addEventListener("click", (e) => {
      if (e.target === this.backdropEl) this.close();
    });

    ["l", "t", "r", "b"].forEach((key, idx) => {
      this.inputs[key].addEventListener("input", () => {
        const next = [...this.borders];
        next[idx] = Math.max(0, Number(this.inputs[key].value) || 0);
        this.borders = clampNineSliceBorders(next, this.imgW, this.imgH);
        this._syncUi();
      });
    });

    this.imageBoxEl.querySelectorAll("[data-ns-edge]").forEach((lineEl) => {
      lineEl.addEventListener("pointerdown", (e) => {
        e.preventDefault();
        this.dragEdge = lineEl.dataset.nsEdge;
      });
    });

    window.addEventListener("pointermove", (e) => {
      if (!this.isOpen || !this.dragEdge) return;
      const rect = this.imageBoxEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const relX = (e.clientX - rect.left) / rect.width;
      const relY = (e.clientY - rect.top) / rect.height;
      const [l, t, r, b] = this.borders;
      let next = [l, t, r, b];
      if (this.dragEdge === "l") next[0] = relX * this.imgW;
      if (this.dragEdge === "r") next[2] = (1 - relX) * this.imgW;
      if (this.dragEdge === "t") next[1] = relY * this.imgH;
      if (this.dragEdge === "b") next[3] = (1 - relY) * this.imgH;
      this.borders = clampNineSliceBorders(next, this.imgW, this.imgH);
      this._syncUi();
    });

    window.addEventListener("pointerup", () => {
      this.dragEdge = null;
    });

    window.addEventListener("keydown", (e) => {
      if (this.isOpen && e.key === "Escape") {
        this.close();
      }
    });
  }

  open({ imageUrl = "", imagePath = "gui/frame.png", bordersVar = "frame_borders", rawBorders = "", onApply = null }) {
    this.imageUrl = imageUrl || "";
    this.imagePath = imagePath || "gui/frame.png";
    this.bordersVar = bordersVar || "frame_borders";
    this.borders = parseBordersExpr(rawBorders, [12, 12, 12, 12]);
    this.onApply = onApply;
    this.isOpen = true;

    this.backdropEl.querySelectorAll("[data-ns-i18n]").forEach((el) => {
      el.textContent = gt(el.dataset.nsI18n);
    });

    if (this.imageUrl) {
      this.imgEl.classList.remove("hidden");
      this.fallbackTexEl.classList.add("hidden");
      this.imgEl.onload = () => {
        if (this.imgEl.naturalWidth && this.imgEl.naturalHeight) {
          this.imgW = this.imgEl.naturalWidth;
          this.imgH = this.imgEl.naturalHeight;
          this.borders = clampNineSliceBorders(this.borders, this.imgW, this.imgH);
          this._syncUi();
        }
      };
      this.imgEl.onerror = () => {
        this.imgEl.classList.add("hidden");
        this.fallbackTexEl.classList.remove("hidden");
        this.imgW = 240;
        this.imgH = 120;
        this._syncUi();
      };
      this.imgEl.src = this.imageUrl;
    } else {
      this.imgEl.classList.add("hidden");
      this.fallbackTexEl.classList.remove("hidden");
      this.imgW = 240;
      this.imgH = 120;
    }

    this.backdropEl.classList.remove("hidden");
    this._syncUi();
  }

  close() {
    this.isOpen = false;
    this.dragEdge = null;
    this.backdropEl.classList.add("hidden");
  }

  _syncUi() {
    const [l, t, r, b] = this.borders;
    const expr = formatBordersExpr(this.borders);
    this.exprCodeEl.textContent = `Frame("${this.imagePath}", ${expr})`;
    this.inputs.l.value = `${l}`;
    this.inputs.t.value = `${t}`;
    this.inputs.r.value = `${r}`;
    this.inputs.b.value = `${b}`;

    const lPct = (l / Math.max(1, this.imgW)) * 100;
    const rPct = (r / Math.max(1, this.imgW)) * 100;
    const tPct = (t / Math.max(1, this.imgH)) * 100;
    const bPct = (b / Math.max(1, this.imgH)) * 100;

    this.lines.l.style.left = `${lPct}%`;
    this.lines.r.style.right = `${rPct}%`;
    this.lines.t.style.top = `${tPct}%`;
    this.lines.b.style.bottom = `${bPct}%`;

    this.previews.forEach((box) => {
      if (this.imageUrl) {
        box.style.borderImageSource = `url("${this.imageUrl}")`;
        box.style.borderImageSlice = `${t} ${r} ${b} ${l} fill`;
        box.style.borderImageWidth = `${Math.min(36, t)}px ${Math.min(36, r)}px ${Math.min(36, b)}px ${Math.min(36, l)}px`;
        box.style.borderImageRepeat = "stretch";
        box.style.borderStyle = "solid";
        box.style.borderColor = "transparent";
        box.style.background = "transparent";
      } else {
        box.style.borderImageSource = "none";
        box.style.border = `2px solid var(--accent, #f26d5b)`;
        box.style.borderRadius = `${Math.min(18, Math.round((l + t) / 2))}px`;
        box.style.background = "rgba(255,255,255,0.06)";
      }
    });
  }
}
