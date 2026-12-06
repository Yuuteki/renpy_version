/* Ren'Py Visual Editor — Visual Frame-Sequence & Random Blink ATL Studio (Module C) */

import { st } from "./stage_i18n.js";

function esc(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function fmtSec(val, fallback = "0.12") {
  const n = Number(val);
  if (!Number.isFinite(n) || n < 0) return fallback;
  const rounded = Math.round(n * 1000) / 1000;
  const s = `${rounded}`;
  return s.includes(".") ? s : `${s}.0`;
}

function quoteRenpyPath(raw) {
  const cleaned = `${raw || ""}`.trim().replace(/^["']+|["']+$/g, "").replaceAll("\\", "/");
  return `"${cleaned.replaceAll('"', '\\"')}"`;
}

export function normalizeChoicePauses(raw) {
  if (Array.isArray(raw)) {
    const nums = raw.map((v) => Number(v)).filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length) return nums.map((n) => Math.round(n * 100) / 100);
  }
  if (typeof raw === "string") {
    const nums = raw.split(/[,\s]+/).map((v) => Number(v)).filter((n) => Number.isFinite(n) && n > 0);
    if (nums.length) return nums.map((n) => Math.round(n * 100) / 100);
  }
  return [2.2, 3.6, 5.0];
}

export function buildBlinkSequenceSteps({
  openImage = "images/eyes_open.png",
  halfImage = "",
  closedImage = "images/eyes_closed.png",
  minPause = 2.2,
  midPause = 3.6,
  maxPause = 5.0,
  halfDuration = 0.06,
  closedDuration = 0.12,
  repeat = true,
} = {}) {
  const ts = Date.now();
  const steps = [];
  const pauses = normalizeChoicePauses([minPause, midPause, maxPause]);
  steps.push({
    id: `atl_step_${ts}_1`,
    type: "frame",
    image: `${openImage || "images/eyes_open.png"}`.trim(),
    duration: "0",
    transition: "",
    transitionDuration: "0.08",
  });
  steps.push({
    id: `atl_step_${ts}_2`,
    type: "choice_pause",
    pauses,
    duration: pauses.join(", "),
  });
  if (`${halfImage || ""}`.trim()) {
    steps.push({
      id: `atl_step_${ts}_3`,
      type: "frame",
      image: `${halfImage}`.trim(),
      duration: fmtSec(halfDuration, "0.06"),
      transition: "",
      transitionDuration: "0.05",
    });
  }
  steps.push({
    id: `atl_step_${ts}_4`,
    type: "frame",
    image: `${closedImage || openImage || "images/eyes_closed.png"}`.trim(),
    duration: fmtSec(closedDuration, "0.12"),
    transition: "",
    transitionDuration: "0.05",
  });
  if (`${halfImage || ""}`.trim()) {
    steps.push({
      id: `atl_step_${ts}_5`,
      type: "frame",
      image: `${halfImage}`.trim(),
      duration: fmtSec(halfDuration, "0.06"),
      transition: "",
      transitionDuration: "0.05",
    });
  }
  if (repeat) {
    steps.push({
      id: `atl_step_${ts}_6`,
      type: "repeat",
      repeatCount: "",
    });
  }
  return steps;
}

export function formatSingleFrameOrChoiceAtlLines(step) {
  if (!step || typeof step !== "object") return [];
  if (step.type === "frame") {
    const imgPath = `${step.image || step.expression || "images/frame_1.png"}`.trim();
    const imgLiteral = quoteRenpyPath(imgPath);
    const trans = step.transition === "dissolve" ? "dissolve" : "";
    const transDur = Number(step.transitionDuration);
    const lines = [];
    if (trans === "dissolve" && Number.isFinite(transDur) && transDur > 0) {
      lines.push(`    ${imgLiteral} with Dissolve(${fmtSec(transDur, "0.08")})`);
    } else {
      lines.push(`    ${imgLiteral}`);
    }
    const dur = Number(step.duration);
    if (Number.isFinite(dur) && dur > 0) {
      lines.push(`    pause ${fmtSec(dur, "0.12")}`);
    }
    return lines;
  }
  if (step.type === "choice_pause") {
    const pauses = normalizeChoicePauses(step.pauses?.length ? step.pauses : step.duration);
    const lines = [];
    pauses.forEach((p) => {
      lines.push("    choice:");
      lines.push(`        pause ${fmtSec(p, "2.5")}`);
    });
    return lines;
  }
  return [];
}

export class FrameAnimStudioController {
  constructor({ studio, assetLoader }) {
    this.studio = studio;
    this.assetLoader = assetLoader;

    this.tabsEl = document.getElementById("imageAtlModeTabs");
    this.visualHostEl = document.getElementById("imageAtlVisualStudioHost");
    this.rawPanelEl = document.getElementById("imageAtlRawStepsPanel");

    this.activeTab = "visual"; // "visual" | "raw"
    this.showBlinkPanel = false;
    this.showBatchPanel = false;
    this.isPlaying = false;
    this.playIndex = 0;
    this._playTimer = null;
    this._lastImageId = null;

    this.blinkDraft = {
      openImage: "",
      halfImage: "",
      closedImage: "",
      minPause: 2.2,
      midPause: 3.6,
      maxPause: 5.0,
      halfDuration: 0.06,
      closedDuration: 0.12,
    };

    this._bindTabs();
  }

  _bindTabs() {
    this.tabsEl?.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-image-atl-tab]");
      if (!btn) return;
      this.activeTab = btn.dataset.imageAtlTab === "raw" ? "raw" : "visual";
      this._syncTabVisibility();
      if (this.activeTab === "raw") {
        this.stopPlayback();
      } else {
        this.render(this.studio?.getActiveImageDefinition?.());
      }
    });
  }

  _syncTabVisibility() {
    this.tabsEl?.querySelectorAll("[data-image-atl-tab]").forEach((btn) => {
      btn.classList.toggle("is-active", btn.dataset.imageAtlTab === this.activeTab);
    });
    this.visualHostEl?.classList.toggle("hidden", this.activeTab !== "visual");
    this.rawPanelEl?.classList.toggle("hidden", this.activeTab !== "raw");
  }

  _getAvailableImages() {
    const state = this.studio?.getState?.();
    const map = new Map();
    (state?.images || []).forEach((img) => {
      const p = `${img?.sourcePath || img?.filePath || ""}`.trim();
      if (p) {
        map.set(p, { path: p, label: img.name ? `${img.name} (${p})` : p });
      }
    });
    const loaderPaths = this.assetLoader?.getImagePaths?.() || [];
    loaderPaths.forEach((p) => {
      if (p && !map.has(p)) {
        map.set(p, { path: p, label: p });
      }
    });
    return Array.from(map.values()).sort((a, b) => a.path.localeCompare(b.path));
  }

  _resolveThumbUrl(path) {
    if (!path) return "";
    if (this.assetLoader?.resolveImageUrl) {
      return this.assetLoader.resolveImageUrl(path) || "";
    }
    return "";
  }

  _getPlayableTimeline(steps) {
    const items = [];
    let lastImage = "";
    (steps || []).forEach((step, idx) => {
      if (step.type === "frame") {
        const img = `${step.image || ""}`.trim();
        lastImage = img || lastImage;
        const dur = Number(step.duration);
        items.push({
          stepIndex: idx,
          image: lastImage,
          durationMs: Math.max(40, Math.round((Number.isFinite(dur) && dur > 0 ? dur : 0.08) * 1000)),
          label: `F${items.length + 1}`,
          isChoice: false,
        });
      } else if (step.type === "choice_pause") {
        const pauses = normalizeChoicePauses(step.pauses?.length ? step.pauses : step.duration);
        const picked = pauses[Math.floor(Math.random() * pauses.length)] || 2.0;
        items.push({
          stepIndex: idx,
          image: lastImage,
          durationMs: Math.min(1800, Math.max(250, Math.round(picked * 450))),
          label: `choice (${pauses.join("/")}s)`,
          isChoice: true,
        });
      }
    });
    return items;
  }

  stopPlayback() {
    if (this._playTimer) {
      clearTimeout(this._playTimer);
      this._playTimer = null;
    }
    this.isPlaying = false;
  }

  _startPlayback(image) {
    this.stopPlayback();
    const steps = Array.isArray(image?.atlSteps) ? image.atlSteps : [];
    const items = this._getPlayableTimeline(steps);
    if (!items.length) return;
    this.isPlaying = true;
    this.playIndex = 0;

    const tick = () => {
      if (!this.isPlaying) return;
      const curImage = this.studio?.getActiveImageDefinition?.();
      if (!curImage || curImage.id !== image.id || !curImage.atlEnabled || this.activeTab !== "visual") {
        this.stopPlayback();
        return;
      }
      const liveItems = this._getPlayableTimeline(curImage.atlSteps || []);
      if (!liveItems.length) {
        this.stopPlayback();
        return;
      }
      const item = liveItems[this.playIndex % liveItems.length];
      this._updatePreviewFrameDom(item);
      this.playIndex = (this.playIndex + 1) % liveItems.length;
      this._playTimer = setTimeout(tick, item.durationMs);
    };
    tick();
  }

  _updatePreviewFrameDom(item) {
    if (!this.visualHostEl) return;
    const imgEl = this.visualHostEl.querySelector("#frameStudioPreviewImg");
    const emptyEl = this.visualHostEl.querySelector("#frameStudioPreviewEmpty");
    const badgeEl = this.visualHostEl.querySelector("#frameStudioPreviewBadge");
    if (badgeEl) {
      badgeEl.textContent = item ? `${item.label} · ${item.image || "-"}` : st("frame.no_frames");
    }
    const url = item?.image ? this._resolveThumbUrl(item.image) : "";
    if (imgEl && emptyEl) {
      if (url) {
        imgEl.src = url;
        imgEl.classList.remove("hidden");
        emptyEl.classList.add("hidden");
      } else {
        imgEl.classList.add("hidden");
        emptyEl.textContent = item?.image || st("frame.preview_placeholder");
        emptyEl.classList.remove("hidden");
      }
    }
    this.visualHostEl.querySelectorAll(".ve-frame-card").forEach((card) => {
      card.classList.toggle("is-playing-step", item && Number(card.dataset.stepIdx) === item.stepIndex);
    });
  }

  render(image) {
    if (!this.visualHostEl) return;
    if (!image || !image.atlEnabled) {
      this.stopPlayback();
      this.visualHostEl.innerHTML = "";
      return;
    }

    if (this._lastImageId !== image.id) {
      this.stopPlayback();
      this._lastImageId = image.id;
      const steps = Array.isArray(image.atlSteps) ? image.atlSteps : [];
      const hasRawOnly = steps.length > 0 && steps.every((s) => s.type !== "frame" && s.type !== "choice_pause" && s.type !== "repeat");
      this.activeTab = hasRawOnly ? "raw" : "visual";
      this.blinkDraft.openImage = image.sourcePath || image.filePath || "";
    }

    this._syncTabVisibility();
    if (this.activeTab !== "visual") {
      return;
    }

    const steps = Array.isArray(image.atlSteps) ? image.atlSteps : [];
    const availableImages = this._getAvailableImages();
    const hasRepeat = steps.some((s) => s.type === "repeat");
    const playable = this._getPlayableTimeline(steps);
    const previewItem = playable[0] || ((image.sourcePath || image.filePath) ? { image: image.sourcePath || image.filePath, label: "Base" } : null);
    const previewUrl = previewItem?.image ? this._resolveThumbUrl(previewItem.image) : "";
    const datalistOpts = availableImages.map((item) => `<option value="${esc(item.path)}">${esc(item.label)}</option>`).join("");

    const cardsHtml = steps.map((step, idx) => {
      if (step.type === "repeat") {
        return "";
      }
      if (step.type === "choice_pause") {
        const pauses = normalizeChoicePauses(step.pauses?.length ? step.pauses : step.duration);
        return `
          <div class="ve-frame-card" data-step-idx="${idx}" data-step-id="${esc(step.id)}">
            <div class="ve-frame-thumb">choice</div>
            <div class="ve-frame-card-body">
              <div class="ve-frame-card-row">
                <strong>${esc(st("frame.choice_pause_title"))}</strong>
              </div>
              <div class="ve-frame-card-row">
                <input type="text" value="${esc(pauses.join(", "))}" placeholder="2.2, 3.6, 5.0" data-frame-action="choice-pauses" data-step-idx="${idx}" style="flex:1;" />
              </div>
            </div>
            <div class="ve-frame-card-actions">
              <button type="button" class="ve-frame-mini-icon" data-frame-move="up" data-step-idx="${idx}" title="Up">↑</button>
              <button type="button" class="ve-frame-mini-icon is-danger" data-frame-delete="${idx}" title="Delete">×</button>
            </div>
          </div>
        `;
      }
      if (step.type === "frame") {
        const thumbUrl = this._resolveThumbUrl(step.image);
        const useDissolve = step.transition === "dissolve";
        return `
          <div class="ve-frame-card" data-step-idx="${idx}" data-step-id="${esc(step.id)}">
            <div class="ve-frame-thumb">
              ${thumbUrl ? `<img src="${esc(thumbUrl)}" alt="" />` : `<span>F${idx + 1}</span>`}
            </div>
            <div class="ve-frame-card-body">
              <div class="ve-frame-card-row">
                <input type="text" list="frameStudioImageDatalist" value="${esc(step.image || "")}" placeholder="images/frame.png" data-frame-field="image" data-step-idx="${idx}" style="flex:1;min-width:110px;" />
              </div>
              <div class="ve-frame-card-row">
                <span class="ve-dir-mini-label">${esc(st("frame.dur"))}</span>
                <input type="number" min="0" max="60" step="0.02" value="${esc(step.duration ?? "0.12")}" data-frame-field="duration" data-step-idx="${idx}" style="width:62px;" />
                <label class="ve-dir-check">
                  <input type="checkbox" ${useDissolve ? "checked" : ""} data-frame-field="dissolve" data-step-idx="${idx}" />
                  <span>Dissolve</span>
                </label>
                ${useDissolve ? `<input type="number" min="0.02" max="5" step="0.02" value="${esc(step.transitionDuration || "0.08")}" data-frame-field="transitionDuration" data-step-idx="${idx}" style="width:54px;" />` : ""}
              </div>
            </div>
            <div class="ve-frame-card-actions">
              <button type="button" class="ve-frame-mini-icon" data-frame-move="up" data-step-idx="${idx}" title="Up">↑</button>
              <button type="button" class="ve-frame-mini-icon" data-frame-move="down" data-step-idx="${idx}" title="Down">↓</button>
              <button type="button" class="ve-frame-mini-icon is-danger" data-frame-delete="${idx}" title="Delete">×</button>
            </div>
          </div>
        `;
      }
      return `
        <div class="ve-frame-card" data-step-idx="${idx}">
          <div class="ve-frame-thumb">${esc(step.type)}</div>
          <div class="ve-frame-card-body">
            <span class="ve-dir-mini-label">${esc(step.type)} (${esc(st("frame.raw_step_hint"))})</span>
          </div>
          <div class="ve-frame-card-actions">
            <button type="button" class="ve-frame-mini-icon is-danger" data-frame-delete="${idx}" title="Delete">×</button>
          </div>
        </div>
      `;
    }).join("");

    const batchItemsHtml = availableImages.length
      ? availableImages.map((item) => `
          <label class="ve-batch-item">
            <input type="checkbox" value="${esc(item.path)}" data-batch-img />
            <span>${esc(item.label)}</span>
          </label>
        `).join("")
      : `<p class="image-definition-help">${esc(st("frame.no_project_images"))}</p>`;

    const blinkOpen = this.blinkDraft.openImage || image.sourcePath || image.filePath || availableImages[0]?.path || "images/eyes_open.png";
    const blinkHalf = this.blinkDraft.halfImage || "";
    const blinkClosed = this.blinkDraft.closedImage || availableImages[1]?.path || blinkOpen;

    this.visualHostEl.innerHTML = `
      <datalist id="frameStudioImageDatalist">${datalistOpts}</datalist>

      <div class="ve-frame-preview-box">
        <img id="frameStudioPreviewImg" class="ve-frame-preview-img ${previewUrl ? "" : "hidden"}" src="${esc(previewUrl)}" alt="" />
        <span id="frameStudioPreviewEmpty" class="ve-dir-mini-label ${previewUrl ? "hidden" : ""}">${esc(previewItem?.image || st("frame.preview_placeholder"))}</span>
        <span id="frameStudioPreviewBadge" class="ve-frame-preview-badge">${esc(previewItem ? `${previewItem.label} · ${previewItem.image}` : st("frame.no_frames"))}</span>
      </div>

      <div class="ve-frame-controls-row">
        <button id="frameStudioPlayBtn" class="ve-dir-play-btn ${this.isPlaying ? "is-playing" : ""}" type="button">
          <span>${esc(this.isPlaying ? st("stage.director.stop") : st("stage.director.play"))}</span>
        </button>
        <div class="ve-frame-fps-group">
          <span class="ve-dir-mini-label">FPS</span>
          <button type="button" class="ve-frame-fps-btn" data-set-fps="6">6</button>
          <button type="button" class="ve-frame-fps-btn" data-set-fps="8">8</button>
          <button type="button" class="ve-frame-fps-btn" data-set-fps="12">12</button>
          <button type="button" class="ve-frame-fps-btn" data-set-fps="24">24</button>
        </div>
      </div>

      <div class="ve-frame-controls-row">
        <button id="frameStudioAddBtn" class="primary ve-dir-mini-btn" type="button">${esc(st("frame.add_frame"))}</button>
        <button id="frameStudioBatchBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("frame.batch_add"))}</button>
        <button id="frameStudioBlinkBtn" class="secondary ve-dir-mini-btn" type="button">${esc(st("frame.blink_preset"))}</button>
      </div>

      <div id="frameStudioBatchPanel" class="ve-batch-picker-panel ${this.showBatchPanel ? "" : "hidden"}">
        <div class="ve-blink-head">
          <span>${esc(st("frame.batch_title"))}</span>
          <button id="frameStudioBatchApplyBtn" class="primary ve-dir-mini-btn" type="button">${esc(st("frame.batch_apply"))}</button>
        </div>
        <div class="ve-batch-grid">${batchItemsHtml}</div>
      </div>

      <div id="frameStudioBlinkPanel" class="ve-blink-panel ${this.showBlinkPanel ? "" : "hidden"}">
        <div class="ve-blink-head">
          <span>${esc(st("frame.blink_title"))}</span>
          <button id="frameStudioBlinkGenerateBtn" class="primary ve-dir-mini-btn" type="button">${esc(st("frame.blink_apply"))}</button>
        </div>
        <label class="ve-dir-field">
          <span>${esc(st("frame.blink_open"))}</span>
          <input id="blinkOpenInput" type="text" list="frameStudioImageDatalist" value="${esc(blinkOpen)}" />
        </label>
        <label class="ve-dir-field">
          <span>${esc(st("frame.blink_half"))}</span>
          <input id="blinkHalfInput" type="text" list="frameStudioImageDatalist" value="${esc(blinkHalf)}" placeholder="(optional)" />
        </label>
        <label class="ve-dir-field">
          <span>${esc(st("frame.blink_closed"))}</span>
          <input id="blinkClosedInput" type="text" list="frameStudioImageDatalist" value="${esc(blinkClosed)}" />
        </label>
        <div class="ve-trans-grid-3">
          <label class="ve-dir-field"><span>${esc(st("frame.blink_p1"))}</span><input id="blinkP1" type="number" step="0.2" min="0.2" value="${this.blinkDraft.minPause}" /></label>
          <label class="ve-dir-field"><span>${esc(st("frame.blink_p2"))}</span><input id="blinkP2" type="number" step="0.2" min="0.2" value="${this.blinkDraft.midPause}" /></label>
          <label class="ve-dir-field"><span>${esc(st("frame.blink_p3"))}</span><input id="blinkP3" type="number" step="0.2" min="0.2" value="${this.blinkDraft.maxPause}" /></label>
        </div>
      </div>

      <div class="ve-frame-strip">
        ${cardsHtml || `<p class="image-definition-empty">${esc(st("frame.empty_hint"))}</p>`}
      </div>

      <label class="ve-dir-check">
        <input id="frameStudioRepeatToggle" type="checkbox" ${hasRepeat ? "checked" : ""} />
        <span>${esc(st("frame.loop_repeat"))}</span>
      </label>
    `;

    this._bindVisualEvents(image);
  }

  _commitSteps(nextSteps) {
    this.studio?.updateActiveImageAtlSteps?.(nextSteps);
  }

  _bindVisualEvents(image) {
    const getSteps = () => {
      const cur = this.studio?.getActiveImageDefinition?.();
      return Array.isArray(cur?.atlSteps) ? structuredClone(cur.atlSteps) : [];
    };

    this.visualHostEl.querySelector("#frameStudioPlayBtn")?.addEventListener("click", () => {
      if (this.isPlaying) {
        this.stopPlayback();
        this.render(this.studio?.getActiveImageDefinition?.());
      } else {
        this._startPlayback(image);
        const btn = this.visualHostEl.querySelector("#frameStudioPlayBtn");
        if (btn) {
          btn.classList.add("is-playing");
          btn.querySelector("span").textContent = st("stage.director.stop");
        }
      }
    });

    this.visualHostEl.querySelectorAll("[data-set-fps]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const fps = Number(btn.dataset.setFps) || 12;
        const sec = `${Math.round((1 / fps) * 1000) / 1000}`;
        const next = getSteps().map((s) => (s.type === "frame" ? { ...s, duration: sec } : s));
        this._commitSteps(next);
      });
    });

    this.visualHostEl.querySelector("#frameStudioAddBtn")?.addEventListener("click", () => {
      const steps = getSteps();
      const lastFrame = [...steps].reverse().find((s) => s.type === "frame");
      const newStep = {
        id: `atl_step_${Date.now()}_${steps.length + 1}`,
        type: "frame",
        image: lastFrame?.image || image.sourcePath || image.filePath || "images/frame_1.png",
        duration: lastFrame?.duration && Number(lastFrame.duration) > 0 ? lastFrame.duration : "0.12",
        transition: "",
        transitionDuration: "0.08",
      };
      const repeatIdx = steps.findIndex((s) => s.type === "repeat");
      if (repeatIdx >= 0) {
        steps.splice(repeatIdx, 0, newStep);
      } else {
        steps.push(newStep);
      }
      this._commitSteps(steps);
    });

    this.visualHostEl.querySelector("#frameStudioBatchBtn")?.addEventListener("click", () => {
      this.showBatchPanel = !this.showBatchPanel;
      this.showBlinkPanel = false;
      this.render(this.studio?.getActiveImageDefinition?.());
    });

    this.visualHostEl.querySelector("#frameStudioBatchApplyBtn")?.addEventListener("click", () => {
      const selected = Array.from(this.visualHostEl.querySelectorAll("[data-batch-img]:checked"))
        .map((el) => el.value)
        .filter(Boolean);
      if (!selected.length) return;
      const steps = getSteps();
      const repeatIdx = steps.findIndex((s) => s.type === "repeat");
      const ts = Date.now();
      const added = selected.map((path, i) => ({
        id: `atl_step_${ts}_b${i}`,
        type: "frame",
        image: path,
        duration: "0.12",
        transition: "",
        transitionDuration: "0.08",
      }));
      if (repeatIdx >= 0) {
        steps.splice(repeatIdx, 0, ...added);
      } else {
        steps.push(...added, { id: `atl_step_${ts}_rep`, type: "repeat", repeatCount: "" });
      }
      this.showBatchPanel = false;
      this._commitSteps(steps);
    });

    this.visualHostEl.querySelector("#frameStudioBlinkBtn")?.addEventListener("click", () => {
      this.showBlinkPanel = !this.showBlinkPanel;
      this.showBatchPanel = false;
      this.render(this.studio?.getActiveImageDefinition?.());
    });

    this.visualHostEl.querySelector("#frameStudioBlinkGenerateBtn")?.addEventListener("click", () => {
      this.blinkDraft = {
        openImage: this.visualHostEl.querySelector("#blinkOpenInput")?.value?.trim() || image.sourcePath || image.filePath || "images/eyes_open.png",
        halfImage: this.visualHostEl.querySelector("#blinkHalfInput")?.value?.trim() || "",
        closedImage: this.visualHostEl.querySelector("#blinkClosedInput")?.value?.trim() || "images/eyes_closed.png",
        minPause: Number(this.visualHostEl.querySelector("#blinkP1")?.value) || 2.2,
        midPause: Number(this.visualHostEl.querySelector("#blinkP2")?.value) || 3.6,
        maxPause: Number(this.visualHostEl.querySelector("#blinkP3")?.value) || 5.0,
        halfDuration: 0.06,
        closedDuration: 0.12,
      };
      const blinkSteps = buildBlinkSequenceSteps({ ...this.blinkDraft, repeat: true });
      this.showBlinkPanel = false;
      this._commitSteps(blinkSteps);
    });

    this.visualHostEl.querySelectorAll("[data-frame-field]").forEach((el) => {
      const evt = el.type === "checkbox" ? "change" : "change";
      el.addEventListener(evt, () => {
        const idx = Number(el.dataset.stepIdx);
        const field = el.dataset.frameField;
        const steps = getSteps();
        if (!steps[idx]) return;
        if (field === "dissolve") {
          steps[idx].transition = el.checked ? "dissolve" : "";
        } else {
          steps[idx][field] = el.value;
        }
        this._commitSteps(steps);
      });
    });

    this.visualHostEl.querySelectorAll("[data-frame-action='choice-pauses']").forEach((el) => {
      el.addEventListener("change", () => {
        const idx = Number(el.dataset.stepIdx);
        const steps = getSteps();
        if (!steps[idx]) return;
        const pauses = normalizeChoicePauses(el.value);
        steps[idx].pauses = pauses;
        steps[idx].duration = pauses.join(", ");
        this._commitSteps(steps);
      });
    });

    this.visualHostEl.querySelectorAll("[data-frame-move]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.stepIdx);
        const dir = btn.dataset.frameMove === "up" ? -1 : 1;
        const steps = getSteps();
        const target = idx + dir;
        if (target < 0 || target >= steps.length) return;
        const [moved] = steps.splice(idx, 1);
        steps.splice(target, 0, moved);
        this._commitSteps(steps);
      });
    });

    this.visualHostEl.querySelectorAll("[data-frame-delete]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const idx = Number(btn.dataset.frameDelete);
        const steps = getSteps();
        steps.splice(idx, 1);
        this._commitSteps(steps);
      });
    });

    this.visualHostEl.querySelector("#frameStudioRepeatToggle")?.addEventListener("change", (e) => {
      const steps = getSteps().filter((s) => s.type !== "repeat");
      if (e.target.checked) {
        steps.push({ id: `atl_step_${Date.now()}_rep`, type: "repeat", repeatCount: "" });
      }
      this._commitSteps(steps);
    });
  }
}
