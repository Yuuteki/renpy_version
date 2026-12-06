/* Ren'Py Visual Editor — 1:1 Native-Pixel 16:9 Stage Renderer & Real gui.rpy Overlay (v0.7+) */

import {
  applyDragDeltaToTransform,
  clamp,
  computeSnapGuides,
  computeSpriteRect,
  normalizeMatrixColor,
  normalizeStageTransform,
  roundFloat,
} from "./stage_math.js";
import { evaluateMotionAtTime } from "./atl_engine.js";
import { formatRenpyDialogueToHtml, resolveProjectGuiTheme } from "./gui_theme_resolver.js";

function escapeHtml(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function getEffectiveNaturalSize(item, stageW, stageH) {
  const rawW = item?.asset?.width || (item?.key === "__background__" ? stageW : Math.round(stageH * 0.5));
  const rawH = item?.asset?.height || (item?.key === "__background__" ? stageH : Math.round(stageH * 0.85));
  const sx = Math.abs(Number(item?.defScaleX ?? 1)) || 1;
  const sy = Math.abs(Number(item?.defScaleY ?? 1)) || 1;
  return {
    w: Math.max(1, rawW * sx),
    h: Math.max(1, rawH * sy),
    defFlipX: Number(item?.defScaleX ?? 1) < 0,
    defFlipY: Number(item?.defScaleY ?? 1) < 0,
  };
}

function buildPlaceholderGraphic(label, variant = "sprite") {
  const box = document.createElement("div");
  box.className = `ve-stage-placeholder ve-stage-placeholder-${variant}`;
  if (variant === "bg") {
    box.innerHTML = `<div class="ve-stage-placeholder-tag">${escapeHtml(label)}</div>`;
    return box;
  }
  box.innerHTML = `
    <svg class="ve-stage-silhouette" viewBox="0 0 240 420" aria-hidden="true">
      <circle cx="120" cy="88" r="46"></circle>
      <path d="M46 410 C48 250, 74 176, 120 176 C166 176, 192 250, 194 410 Z"></path>
    </svg>
    <div class="ve-stage-placeholder-tag">${escapeHtml(label)}</div>
  `;
  return box;
}

export class StageViewport {
  constructor(mountEl, options = {}) {
    this.mountEl = mountEl;
    this.interactive = Boolean(options.interactive);
    this.assetLoader = options.assetLoader || null;
    this.showSafeZone = options.showSafeZone !== false;
    this.showGrid = Boolean(options.showGrid);
    this.showMotionPath = Boolean(options.showMotionPath);
    this.showOnionSkin = Boolean(options.showOnionSkin);
    this.onTransformChange = options.onTransformChange || null;
    this.onTransformCommit = options.onTransformCommit || null;
    this.onSelectSprite = options.onSelectSprite || null;
    this.onBubbleAreaChange = options.onBubbleAreaChange || null;
    this.onMotionKnotChange = options.onMotionKnotChange || null;
    this.onPlaybackTick = options.onPlaybackTick || null;
    this.onPlaybackEnd = options.onPlaybackEnd || null;
    this.onNaturalDimensionsUpdated = options.onNaturalDimensionsUpdated || null;
    this.onViewportZoomChange = options.onViewportZoomChange || null;

    this.snapshot = null;
    this.guiTheme = null;
    this.stageW = 1920;
    this.stageH = 1080;
    this.baseFitScale = 0.25;
    this.userZoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.fitScale = 0.25;
    this.panState = null;
    this.activeOverrides = new Map();
    this.snapGuides = [];
    this.dragState = null;

    this.playbackRaf = 0;
    this.playbackRunning = false;
    this.playbackStartMs = 0;
    this.playbackPayload = null;
    this.motionPathData = null;
    this.onionSkinData = null;

    this._buildDom();
    this._bindEvents();
    this._resizeObserver = new ResizeObserver(() => this.updateScale());
    this._resizeObserver.observe(this.frameEl);
    this.updateScale();
  }

  _buildDom() {
    this.mountEl.innerHTML = "";
    this.frameEl = document.createElement("div");
    this.frameEl.className = `ve-stage-frame${this.interactive ? " is-interactive" : ""}`;

    this.stageEl = document.createElement("div");
    this.stageEl.className = "ve-stage-canvas";

    this.cameraEl = document.createElement("div");
    this.cameraEl.className = "ve-stage-camera";

    this.bgLayerEl = document.createElement("div");
    this.bgLayerEl.className = "ve-stage-bg-layer";

    this.onionLayerEl = document.createElement("div");
    this.onionLayerEl.className = "ve-stage-onion-layer";

    this.spritesLayerEl = document.createElement("div");
    this.spritesLayerEl.className = "ve-stage-sprites-layer";

    this.cameraEl.appendChild(this.bgLayerEl);
    this.cameraEl.appendChild(this.onionLayerEl);
    this.cameraEl.appendChild(this.spritesLayerEl);

    this.gridLayerEl = document.createElement("div");
    this.gridLayerEl.className = "ve-stage-grid-layer";
    this.gridLayerEl.innerHTML = `
      <div class="ve-stage-grid-line ve-grid-v" style="left:25%"></div>
      <div class="ve-stage-grid-line ve-grid-v ve-grid-third" style="left:33.333%"></div>
      <div class="ve-stage-grid-line ve-grid-v ve-grid-center" style="left:50%"></div>
      <div class="ve-stage-grid-line ve-grid-v ve-grid-third" style="left:66.667%"></div>
      <div class="ve-stage-grid-line ve-grid-v" style="left:75%"></div>
      <div class="ve-stage-grid-line ve-grid-h ve-grid-center" style="top:50%"></div>
    `;

    this.menuLayerEl = document.createElement("div");
    this.menuLayerEl.className = "ve-stage-menu-layer hidden";

    this.safeZoneEl = document.createElement("div");
    this.safeZoneEl.className = "ve-stage-safezone";

    this.pasteboardMaskEl = document.createElement("div");
    this.pasteboardMaskEl.className = "ve-stage-pasteboard-mask";

    this.overlaySvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.overlaySvg.setAttribute("class", "ve-stage-overlay-svg");

    this.handlesLayerEl = document.createElement("div");
    this.handlesLayerEl.className = "ve-stage-handles-layer";

    this.transitionCurtainEl = document.createElement("div");
    this.transitionCurtainEl.className = "ve-stage-transition-curtain";

    this.dragHudEl = document.createElement("div");
    this.dragHudEl.className = "ve-stage-drag-hud hidden";

    this.stageEl.appendChild(this.cameraEl);
    this.stageEl.appendChild(this.gridLayerEl);
    this.stageEl.appendChild(this.menuLayerEl);
    this.stageEl.appendChild(this.safeZoneEl);
    if (this.interactive) {
      this.stageEl.appendChild(this.pasteboardMaskEl);
    }
    this.stageEl.appendChild(this.overlaySvg);
    this.stageEl.appendChild(this.handlesLayerEl);
    this.stageEl.appendChild(this.transitionCurtainEl);

    this.frameEl.appendChild(this.stageEl);
    if (this.interactive) {
      this.frameEl.appendChild(this.dragHudEl);
    }
    this.mountEl.appendChild(this.frameEl);
  }

  _bindEvents() {
    this._onWindowPointerMove = (e) => this._handlePointerMove(e);
    this._onWindowPointerUp = (e) => this._handlePointerUp(e);
    this._onFontLoaded = () => {
      if (this.snapshot) this._renderDialogueAndMenu();
    };
    window.addEventListener("pointermove", this._onWindowPointerMove);
    window.addEventListener("pointerup", this._onWindowPointerUp);
    window.addEventListener("pointercancel", this._onWindowPointerUp);
    window.addEventListener("visual-editor-stage-font-loaded", this._onFontLoaded);

    if (this.interactive) {
      this.frameEl.addEventListener("wheel", (e) => {
        e.preventDefault();
        const factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
        this.setViewportZoom(this.userZoom * factor);
      }, { passive: false });

      this.frameEl.addEventListener("pointerdown", (e) => {
        // Middle-click or Alt+drag on frame pans the canvas pasteboard
        if (e.button === 1 || (e.button === 0 && e.altKey && e.target === this.frameEl)) {
          e.preventDefault();
          this.panState = {
            startX: e.clientX,
            startY: e.clientY,
            origPanX: this.panX,
            origPanY: this.panY,
          };
          this.frameEl.classList.add("is-panning");
        }
      });
    }
  }

  destroy() {
    this.stopPlayback();
    this._resizeObserver?.disconnect();
    window.removeEventListener("pointermove", this._onWindowPointerMove);
    window.removeEventListener("pointerup", this._onWindowPointerUp);
    window.removeEventListener("pointercancel", this._onWindowPointerUp);
    window.removeEventListener("visual-editor-stage-font-loaded", this._onFontLoaded);
  }

  setOptions({ showSafeZone, showGrid, showMotionPath, showOnionSkin } = {}) {
    if (showSafeZone !== undefined) this.showSafeZone = Boolean(showSafeZone);
    if (showGrid !== undefined) this.showGrid = Boolean(showGrid);
    if (showMotionPath !== undefined) this.showMotionPath = Boolean(showMotionPath);
    if (showOnionSkin !== undefined) this.showOnionSkin = Boolean(showOnionSkin);
    this._renderDialogueAndMenu();
    this._renderOnionSkin();
    this._renderOverlays();
  }

  setMotionPath(pathData) {
    this.motionPathData = pathData || null;
    this._renderOverlays();
  }

  setOnionSkin(data) {
    this.onionSkinData = data || null;
    this._renderOnionSkin();
  }

  setViewportZoom(nextZoom) {
    this.userZoom = roundFloat(clamp(Number(nextZoom) || 1, 0.35, 2.5), 3);
    this.updateScale();
    this._renderHandles();
    this._renderOverlays();
    this.onViewportZoomChange?.(this.userZoom);
  }

  resetViewportView() {
    this.userZoom = 1.0;
    this.panX = 0;
    this.panY = 0;
    this.updateScale();
    this._renderHandles();
    this._renderOverlays();
    this.onViewportZoomChange?.(this.userZoom);
  }

  updateScale() {
    const rect = this.frameEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const padFactor = this.interactive ? 0.88 : 1.0;
    const scaleX = (rect.width * padFactor) / this.stageW;
    const scaleY = (rect.height * padFactor) / this.stageH;
    this.baseFitScale = Math.max(0.05, Math.min(scaleX, scaleY));
    this.fitScale = Math.max(0.04, this.baseFitScale * (this.interactive ? this.userZoom : 1.0));
    this.stageEl.style.width = `${this.stageW}px`;
    this.stageEl.style.height = `${this.stageH}px`;
    const tx = this.interactive ? this.panX : 0;
    const ty = this.interactive ? this.panY : 0;
    this.stageEl.style.transform = `translate(calc(-50% + ${tx}px), calc(-50% + ${ty}px)) scale(${this.fitScale})`;
    this.overlaySvg.setAttribute("viewBox", `0 0 ${this.stageW} ${this.stageH}`);
  }

  setSnapshot(snapshot, { preserveOverrides = false, projectState = null } = {}) {
    this.snapshot = snapshot;
    if (!preserveOverrides) {
      this.activeOverrides.clear();
    }
    if (snapshot?.screenSize) {
      this.stageW = snapshot.screenSize.width || 1920;
      this.stageH = snapshot.screenSize.height || 1080;
      this.updateScale();
    }
    this.guiTheme = snapshot?.guiTheme || resolveProjectGuiTheme(projectState, { width: this.stageW, height: this.stageH }, this.assetLoader);
    this.render();
  }

  setActiveTransformOverride(key, transform) {
    if (!key) return;
    if (!transform) {
      this.activeOverrides.delete(key);
    } else {
      this.activeOverrides.set(key, transform);
    }
    this._applyLiveTransforms();
    this._renderHandles();
    this._renderOverlays();
  }

  _getEffectiveTransform(key, fallbackTransform) {
    return this.activeOverrides.get(key) || fallbackTransform;
  }

  _buildMediaElement(item, { isBackground = false } = {}) {
    const asset = item.asset || { kind: "placeholder", label: item.name || "Image" };
    const wrapper = document.createElement("div");
    wrapper.className = "ve-stage-media";

    if (asset.kind === "solid") {
      wrapper.style.background = asset.color || "#000000";
      return wrapper;
    }

    const syncRealImageSize = (imgEl) => {
      if (!imgEl.naturalWidth || !imgEl.naturalHeight) return;
      if (asset.width !== imgEl.naturalWidth || asset.height !== imgEl.naturalHeight || !asset.dimensionsKnown) {
        asset.width = imgEl.naturalWidth;
        asset.height = imgEl.naturalHeight;
        asset.dimensionsKnown = true;
        this.assetLoader?.recordNaturalDimensions?.(asset.url, imgEl.naturalWidth, imgEl.naturalHeight);
        if (asset.path) {
          this.assetLoader?.recordNaturalDimensions?.(asset.path, imgEl.naturalWidth, imgEl.naturalHeight);
        }
        this._applyLiveTransforms();
        this._renderHandles();
        this._renderOverlays();
        this.onNaturalDimensionsUpdated?.(item);
      }
    };

    if (asset.kind === "image" && asset.url) {
      const img = document.createElement("img");
      img.src = asset.url;
      img.alt = item.name || "";
      img.draggable = false;
      img.className = "ve-stage-img ve-stage-img-exact";
      img.addEventListener("load", () => syncRealImageSize(img));
      img.addEventListener("error", () => {
        img.remove();
        wrapper.appendChild(buildPlaceholderGraphic(item.name || asset.path || "Image", isBackground ? "bg" : "sprite"));
      });
      if (img.complete && img.naturalWidth > 0) {
        queueMicrotask(() => syncRealImageSize(img));
      }
      wrapper.appendChild(img);
      return wrapper;
    }

    if ((asset.kind === "layered" || asset.kind === "composite") && Array.isArray(item.layers) && item.layers.length) {
      item.layers.forEach((layer, idx) => {
        const img = document.createElement("img");
        img.src = layer.url;
        img.alt = "";
        img.draggable = false;
        img.className = "ve-stage-img ve-stage-layered-img";
        if (idx === 0 && asset.kind === "layered") {
          img.addEventListener("load", () => syncRealImageSize(img));
        }
        if (layer.x || layer.y) {
          img.style.left = `${layer.x || 0}px`;
          img.style.top = `${layer.y || 0}px`;
          img.style.width = "auto";
          img.style.height = "auto";
        }
        wrapper.appendChild(img);
      });
      return wrapper;
    }

    wrapper.appendChild(
      buildPlaceholderGraphic(
        asset.label || item.name || (isBackground ? "Background" : "Character"),
        asset.kind === "live2d" ? "live2d" : (isBackground ? "bg" : "sprite"),
      ),
    );
    return wrapper;
  }

  render() {
    const snap = this.snapshot;
    this.bgLayerEl.innerHTML = "";
    this.spritesLayerEl.innerHTML = "";
    this.handlesLayerEl.innerHTML = "";

    if (!snap) {
      this.safeZoneEl.classList.add("hidden");
      this.menuLayerEl.classList.add("hidden");
      return;
    }

    // Background (true Ren'Py black backdrop behind `scene` if image doesn't cover full frame)
    if (snap.background) {
      const bgWrap = document.createElement("div");
      bgWrap.className = "ve-stage-sprite ve-stage-bg-item";
      bgWrap.dataset.spriteKey = "__background__";
      bgWrap.appendChild(this._buildMediaElement(snap.background, { isBackground: true }));
      const tintEl = document.createElement("div");
      tintEl.className = "ve-stage-tint-overlay";
      bgWrap.appendChild(tintEl);
      this.bgLayerEl.appendChild(bgWrap);
    } else {
      const emptyBg = document.createElement("div");
      emptyBg.className = "ve-stage-empty-backdrop";
      this.bgLayerEl.appendChild(emptyBg);
    }

    // Sprites (rendered in exact Ren'Py zorder & insertion order)
    (snap.sprites || []).forEach((sprite) => {
      const el = document.createElement("div");
      el.className = "ve-stage-sprite";
      if (sprite.key === snap.activeSpriteKey) {
        el.classList.add("is-active-sprite");
      }
      el.dataset.spriteKey = sprite.key;
      el.appendChild(this._buildMediaElement(sprite, { isBackground: false }));

      const tintEl = document.createElement("div");
      tintEl.className = "ve-stage-tint-overlay";
      el.appendChild(tintEl);

      if (this.interactive) {
        el.addEventListener("pointerdown", (event) => {
          if (event.button !== 0) return;
          event.stopPropagation();
          if (sprite.key !== snap.activeSpriteKey) {
            this.onSelectSprite?.(sprite);
            return;
          }
          this._beginDrag(event, "move", sprite);
        });
      }

      this.spritesLayerEl.appendChild(el);
    });

    this._renderDialogueAndMenu();
    this._applyLiveTransforms();
    this._renderOnionSkin();
    this._renderHandles();
    this._renderOverlays();
  }

  _renderOnionSkin() {
    if (!this.onionLayerEl) return;
    this.onionLayerEl.innerHTML = "";
    if (!this.showOnionSkin || !this.onionSkinData || !this.onionSkinData.item || !Array.isArray(this.onionSkinData.ghosts)) {
      return;
    }
    const { item, ghosts } = this.onionSkinData;
    const eff = getEffectiveNaturalSize(item, this.stageW, this.stageH);
    ghosts.forEach((ghost) => {
      if (!ghost?.pose) return;
      const el = document.createElement("div");
      el.className = `ve-stage-sprite ve-stage-onion-ghost ve-onion-${ghost.kind || "prev"}`;
      el.appendChild(this._buildMediaElement(item, { isBackground: item.key === "__background__" }));
      const rect = computeSpriteRect(ghost.pose, eff.w, eff.h, this.stageW, this.stageH);
      this._applyRectToElement(el, rect, ghost.pose, 1, eff);
      el.style.opacity = `${Math.max(0.08, Math.min(0.42, (rect.alpha || 1) * (ghost.opacity ?? 0.3)))}`;
      this.onionLayerEl.appendChild(el);
    });
  }

  _renderDialogueAndMenu() {
    const snap = this.snapshot;
    const gui = this.guiTheme || resolveProjectGuiTheme(null, { width: this.stageW, height: this.stageH }, this.assetLoader);
    if (!snap) return;

    // 1. Choice Menu overlay (`menu:` node)
    if (snap.menuOverlay?.choices?.length) {
      this.menuLayerEl.classList.remove("hidden");
      const choiceFont = gui.choiceFontFamily
        ? `"${gui.choiceFontFamily}", var(--font-sans)`
        : "var(--font-sans)";
      const [bl, bt, br, bb] = gui.choiceButtonBorders || [100, 5, 100, 5];
      const bgCss = gui.choiceIdleBgUrl
        ? `background-image:url("${gui.choiceIdleBgUrl}");background-size:100% 100%;background-color:transparent;border:none;`
        : `background:rgba(12,16,24,0.86);border:2px solid rgba(255,255,255,0.22);`;

      this.menuLayerEl.innerHTML = `
        <div class="ve-renpy-choice-vbox" style="gap:${gui.choiceSpacing}px;">
          ${snap.menuOverlay.choices.map((c) => `
            <div class="ve-renpy-choice-btn" style="
              width:${gui.choiceButtonWidth}px;
              ${gui.choiceButtonHeight ? `height:${gui.choiceButtonHeight}px;` : `min-height:${Math.round(gui.choiceTextSize * 2.1)}px;`}
              padding:${Math.max(6, bt)}px ${Math.min(48, Math.max(18, bl))}px ${Math.max(6, bb)}px ${Math.min(48, Math.max(18, br))}px;
              font-family:${choiceFont};
              font-size:${gui.choiceTextSize}px;
              color:${escapeHtml(gui.choiceIdleColor)};
              text-align:${gui.choiceTextXalign === 0.5 ? "center" : (gui.choiceTextXalign === 1 ? "right" : "left")};
              ${bgCss}
            ">${formatRenpyDialogueToHtml(c.text)}</div>
          `).join("")}
        </div>
      `;
    } else {
      this.menuLayerEl.classList.add("hidden");
      this.menuLayerEl.innerHTML = "";
    }

    // 2. Real Ren'Py `say` Textbox (matches project's exact gui.rpy coordinates, textbox.png & fonts)
    const tbTop = Math.round((this.stageH - gui.textboxHeight) * gui.textboxYalign);
    this.safeZoneEl.style.top = `${tbTop}px`;
    this.safeZoneEl.style.height = `${gui.textboxHeight}px`;
    this.safeZoneEl.style.bottom = "auto";
    this.safeZoneEl.style.padding = "0";

    // In interactive Director mode, toggling "Safe Zone" OFF hides the textbox overlay so feet can be dragged freely
    if (this.interactive && !this.showSafeZone) {
      this.safeZoneEl.innerHTML = "";
      this.safeZoneEl.classList.add("hidden");
    } else if (snap.windowVisible) {
      const dlg = snap.dialogue || null;
      const textFont = gui.textFontFamily
        ? `"${gui.textFontFamily}", var(--font-sans)`
        : "var(--font-sans)";
      const nameFont = gui.nameFontFamily
        ? `"${gui.nameFontFamily}", var(--font-sans)`
        : textFont;

      // 2a. NVL Full-Screen Dialogue Stack
      if (dlg?.mode === "nvl" && Array.isArray(dlg.nvlEntries) && dlg.nvlEntries.length) {
        this.safeZoneEl.style.top = "0px";
        this.safeZoneEl.style.height = `${this.stageH}px`;
        this.safeZoneEl.innerHTML = `
          <div class="ve-renpy-nvl-window">
            ${dlg.nvlEntries.map((entry) => `
              <div class="ve-renpy-nvl-entry">
                ${entry.speaker ? `<div class="ve-renpy-nvl-who" style="font-family:${nameFont};font-size:${gui.nameTextSize}px;color:${escapeHtml(entry.color || gui.accentColor || "#f26d5b")};">${escapeHtml(entry.speaker)}</div>` : ""}
                <div class="ve-renpy-nvl-what" style="font-family:${textFont};font-size:${gui.textSize}px;color:${escapeHtml(gui.textColor || "#ffffff")};">${formatRenpyDialogueToHtml(entry.text)}</div>
              </div>
            `).join("")}
          </div>
        `;
        this.safeZoneEl.classList.remove("hidden");
      } else if (dlg?.mode === "bubble" && dlg.bubbleArea) {
        // 2b. Speech Bubble (draggable + resizable directly on 16:9 stage!)
        const a = dlg.bubbleArea;
        const tail = dlg.bubbleTail || "bottom_left";
        this.safeZoneEl.style.top = "0px";
        this.safeZoneEl.style.height = `${this.stageH}px`;
        const canDragBubble = Boolean(this.onBubbleAreaChange);
        this.safeZoneEl.innerHTML = `
          <div class="ve-renpy-bubble-window ve-bubble-tail-${escapeHtml(tail)} ${canDragBubble ? "is-draggable" : ""}"
               data-bubble-node-id="${escapeHtml(dlg.nodeId || "")}"
               style="left:${a.x}px;top:${a.y}px;width:${a.w}px;height:${a.h}px;">
            ${dlg.speaker ? `<div class="ve-renpy-bubble-who" style="font-family:${nameFont};font-size:${Math.round(gui.nameTextSize * 0.85)}px;color:${escapeHtml(dlg.color || gui.accentColor || "#f26d5b")};">${escapeHtml(dlg.speaker)}</div>` : ""}
            <div class="ve-renpy-bubble-what" style="font-family:${textFont};font-size:${gui.textSize}px;">${formatRenpyDialogueToHtml(dlg.text)}</div>
            ${canDragBubble ? `<div class="ve-renpy-bubble-resize" data-bubble-resize="1" title="Resize Speech Bubble"></div>` : ""}
          </div>
        `;
        this.safeZoneEl.classList.remove("hidden");
        if (canDragBubble) {
          this._bindBubbleDrag(this.safeZoneEl.querySelector(".ve-renpy-bubble-window"), dlg.nodeId, a);
        }
      } else if (dlg?.mode === "multiple" && dlg.partnerText) {
        // 2c. Dual / Multiple Character Simultaneous Dialogue (multiple=2)
        const tbBgStyle = gui.textboxBgUrl
          ? `background-image:url("${gui.textboxBgUrl}");background-size:100% 100%;`
          : `background:rgba(12,15,24,0.9);border:1.5px solid rgba(255,255,255,0.18);border-radius:10px;`;
        this.safeZoneEl.innerHTML = `
          <div class="ve-renpy-multiple-wrap">
            <div class="ve-renpy-multiple-card" style="${tbBgStyle}">
              ${dlg.speaker ? `<div class="ve-renpy-multiple-who" style="font-family:${nameFont};font-size:${Math.round(gui.nameTextSize * 0.9)}px;color:${escapeHtml(dlg.color || gui.accentColor || "#0099cc")};">${escapeHtml(dlg.speaker)}</div>` : ""}
              <div class="ve-renpy-multiple-what" style="font-family:${textFont};font-size:${gui.textSize}px;color:${escapeHtml(dlg.whatColor || gui.textColor || "#ffffff")};">${formatRenpyDialogueToHtml(dlg.text)}</div>
            </div>
            <div class="ve-renpy-multiple-card" style="${tbBgStyle}">
              ${dlg.partnerSpeaker ? `<div class="ve-renpy-multiple-who" style="font-family:${nameFont};font-size:${Math.round(gui.nameTextSize * 0.9)}px;color:${escapeHtml(dlg.partnerColor || gui.accentColor || "#0099cc")};">${escapeHtml(dlg.partnerSpeaker)}</div>` : ""}
              <div class="ve-renpy-multiple-what" style="font-family:${textFont};font-size:${gui.textSize}px;color:${escapeHtml(gui.textColor || "#ffffff")};">${formatRenpyDialogueToHtml(dlg.partnerText)}</div>
            </div>
          </div>
        `;
        this.safeZoneEl.classList.remove("hidden");
      } else {
        // 2d. Standard ADV `say` Textbox
        const tbBgStyle = gui.textboxBgUrl
          ? `background-image:url("${gui.textboxBgUrl}");background-position:center bottom;background-repeat:no-repeat;background-size:auto 100%;background-color:transparent;`
          : `background:linear-gradient(180deg, rgba(10,12,18,0.18) 0%, rgba(10,12,18,0.82) 18%, rgba(10,12,18,0.9) 100%);`;

        const speakerColor = dlg?.color || gui.accentColor || "#0099cc";
        const whatColor = dlg?.whatColor || gui.textColor || "#ffffff";
        const nameTransform = gui.nameXalign ? `transform:translateX(-${gui.nameXalign * 100}%);` : "";
        const dlgTransform = gui.dialogueTextXalign ? `transform:translateX(-${gui.dialogueTextXalign * 100}%);` : "";
        const dlgAlign = gui.dialogueTextXalign === 0.5 ? "center" : (gui.dialogueTextXalign === 1 ? "right" : "left");

        const [nbl, nbt, nbr, nbb] = gui.nameboxBorders || [5, 5, 5, 5];
        const nameboxBgStyle = gui.nameboxBgUrl
          ? `background-image:url("${gui.nameboxBgUrl}");background-size:100% 100%;padding:${nbt}px ${nbr}px ${nbb}px ${nbl}px;`
          : "";

        const sideHtml = dlg?.sideImage?.url
          ? `<img class="ve-renpy-side-image" src="${dlg.sideImage.url}" alt="" draggable="false" />`
          : "";

        this.safeZoneEl.innerHTML = `
          <div class="ve-renpy-say-window" style="${tbBgStyle}">
            ${sideHtml}
            ${dlg?.speaker ? `
              <div class="ve-renpy-namebox" style="
                left:${gui.nameXpos}px;
                top:${gui.nameYpos}px;
                ${gui.nameboxWidth ? `width:${gui.nameboxWidth}px;` : ""}
                ${gui.nameboxHeight ? `height:${gui.nameboxHeight}px;` : ""}
                ${nameTransform}
                ${nameboxBgStyle}
              ">
                <span class="ve-renpy-who" style="font-family:${nameFont};font-size:${gui.nameTextSize}px;color:${escapeHtml(speakerColor)};">${escapeHtml(dlg.speaker)}</span>
              </div>
            ` : ""}
            ${dlg?.text ? `
              <div class="ve-renpy-what" style="
                left:${gui.dialogueXpos}px;
                top:${gui.dialogueYpos}px;
                width:${gui.dialogueWidth}px;
                ${dlgTransform}
                text-align:${dlgAlign};
                font-family:${textFont};
                font-size:${gui.textSize}px;
                color:${escapeHtml(whatColor)};
              ">${formatRenpyDialogueToHtml(dlg.text)}</div>
            ` : ""}
          </div>
        `;
        this.safeZoneEl.classList.remove("hidden");
      }
    } else if (this.interactive && this.showSafeZone) {
      // In Director mode when no dialogue window is active, show exact gui.textbox_height safe-zone guide
      this.safeZoneEl.innerHTML = `
        <div class="ve-renpy-safezone-guide">
          <span>Textbox Safe Zone (${this.stageW}×${gui.textboxHeight}px)</span>
        </div>
      `;
      this.safeZoneEl.classList.remove("hidden");
    } else {
      // Window is hidden (before first dialogue, after `scene` in window auto, or after `window hide`)
      this.safeZoneEl.innerHTML = "";
      this.safeZoneEl.classList.add("hidden");
    }
  }

  _applyCameraTransform() {
    const snap = this.snapshot;
    if (!snap?.camera) {
      this.cameraEl.style.transform = "";
      this.cameraEl.style.filter = "none";
      return;
    }
    const camT = normalizeStageTransform(
      this._getEffectiveTransform("__camera__", snap.camera.transform),
      "truecenter",
    );
    // Exact 1:1 Ren'Py `camera:` layer transform parity:
    // Ren'Py places the master layer's (xanchor*W, yanchor*H) at (xpos + xoffset, ypos + yoffset)
    // and scales/rotates around that anchor (with transform_anchor True).
    const anchorX = camT.xanchor * this.stageW;
    const anchorY = camT.yanchor * this.stageH;
    const targetX = (camT.coordMode === "pixel" ? camT.xpos : camT.xpos * this.stageW) + camT.xoffset;
    const targetY = (camT.coordMode === "pixel" ? camT.ypos : camT.ypos * this.stageH) + camT.yoffset;
    const scaleX = camT.zoom * camT.xzoom;
    const scaleY = camT.zoom * camT.yzoom;

    this.cameraEl.style.transformOrigin = `${anchorX}px ${anchorY}px`;
    this.cameraEl.style.transform = `translate(${targetX - anchorX}px, ${targetY - anchorY}px) scale(${scaleX}, ${scaleY}) rotate(${camT.rotate}deg)`;
    this.cameraEl.style.filter = computeSpriteRect(camT, this.stageW, this.stageH, this.stageW, this.stageH).cssFilter;
    this.cameraEl.dataset.perspective = snap.camera.perspective ? "true" : "false";
  }

  _applyLiveTransforms() {
    const snap = this.snapshot;
    if (!snap) return;

    this._applyCameraTransform();

    if (snap.background) {
      const bgEl = this.bgLayerEl.querySelector(".ve-stage-bg-item");
      if (bgEl) {
        const bgT = this._getEffectiveTransform("__background__", snap.background.transform);
        const eff = getEffectiveNaturalSize({ ...snap.background, key: "__background__" }, this.stageW, this.stageH);
        const rect = computeSpriteRect(bgT, eff.w, eff.h, this.stageW, this.stageH);
        this._applyRectToElement(bgEl, rect, bgT, 1, eff);
      }
    }

    const usePerspective = Boolean(snap.camera?.perspective);

    (snap.sprites || []).forEach((sprite) => {
      const el = this.spritesLayerEl.querySelector(`[data-sprite-key="${CSS.escape(sprite.key)}"]`);
      if (!el) return;
      const t = this._getEffectiveTransform(sprite.key, sprite.transform);
      const eff = getEffectiveNaturalSize(sprite, this.stageW, this.stageH);
      const rect = computeSpriteRect(t, eff.w, eff.h, this.stageW, this.stageH);

      let depthScale = 1;
      if (usePerspective && rect.zpos !== 0) {
        const focal = 1000;
        depthScale = clamp(focal / Math.max(150, focal - rect.zpos), 0.35, 2.5);
      }

      this._applyRectToElement(el, rect, t, depthScale, eff);
      el.style.zIndex = `${10 + (sprite.zorder || 0)}`;
    });
  }

  _applyRectToElement(el, rect, transform, extraDepthScale = 1, eff = null) {
    const domLeft = rect.left + (rect.cropShiftX || 0);
    const domTop = rect.top + (rect.cropShiftY || 0);
    el.style.left = `${domLeft}px`;
    el.style.top = `${domTop}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
    el.style.opacity = `${rect.alpha}`;
    el.style.transformOrigin = `${rect.anchorStageX - domLeft}px ${rect.anchorStageY - domTop}px`;

    const flipX = Boolean(rect.flipX) !== Boolean(eff?.defFlipX);
    const flipY = Boolean(rect.flipY) !== Boolean(eff?.defFlipY);

    const transforms = [];
    if (Math.abs(rect.rotate) >= 0.01) {
      transforms.push(`rotate(${rect.rotate}deg)`);
    }
    if (flipX || flipY || Math.abs(extraDepthScale - 1) >= 0.002) {
      const sx = (flipX ? -1 : 1) * extraDepthScale;
      const sy = (flipY ? -1 : 1) * extraDepthScale;
      transforms.push(`scale(${sx}, ${sy})`);
    }
    el.style.transform = transforms.join(" ");
    el.style.filter = rect.cssFilter;
    el.style.clipPath = rect.cssClipPath || "none";
    el.style.mixBlendMode = rect.cssBlendMode || "normal";

    const tintOverlay = el.querySelector(".ve-stage-tint-overlay");
    if (tintOverlay) {
      const mc = normalizeMatrixColor(transform?.matrixcolor);
      if (mc.tint && mc.tint !== "#ffffff") {
        tintOverlay.style.backgroundColor = mc.tint;
        tintOverlay.style.opacity = "0.28";
      } else {
        tintOverlay.style.opacity = "0";
      }
    }
  }

  _getActiveEditableSprite() {
    const snap = this.snapshot;
    if (!snap || !snap.activeSpriteKey) return null;
    if (snap.activeSpriteKey === "__background__" && snap.background) {
      return {
        key: "__background__",
        asset: snap.background.asset,
        defScaleX: snap.background.defScaleX,
        defScaleY: snap.background.defScaleY,
        transform: snap.background.transform,
      };
    }
    return (snap.sprites || []).find((s) => s.key === snap.activeSpriteKey) || null;
  }

  _renderHandles() {
    this.handlesLayerEl.innerHTML = "";
    if (!this.interactive || !this.snapshot) return;

    const active = this._getActiveEditableSprite();
    if (!active) return;

    const t = this._getEffectiveTransform(active.key, active.transform);
    const eff = getEffectiveNaturalSize(active, this.stageW, this.stageH);
    const rect = computeSpriteRect(t, eff.w, eff.h, this.stageW, this.stageH);

    const box = document.createElement("div");
    box.className = "ve-stage-selection-box";
    box.style.left = `${rect.left}px`;
    box.style.top = `${rect.top}px`;
    box.style.width = `${rect.width}px`;
    box.style.height = `${rect.height}px`;
    box.style.transformOrigin = `${rect.anchorLocalX}px ${rect.anchorLocalY}px`;
    if (Math.abs(rect.rotate) >= 0.01) {
      box.style.transform = `rotate(${rect.rotate}deg)`;
    }

    const inv = 1 / Math.max(0.15, this.fitScale);
    box.style.setProperty("--handle-inv", `${inv}`);

    box.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target !== box) return;
      event.stopPropagation();
      this._beginDrag(event, "move", active);
    });

    ["nw", "ne", "sw", "se"].forEach((corner) => {
      const h = document.createElement("button");
      h.type = "button";
      h.className = `ve-stage-handle ve-handle-${corner}`;
      h.title = "Drag to scale (zoom)";
      h.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        this._beginDrag(e, `scale-${corner}`, active);
      });
      box.appendChild(h);
    });

    const rotLine = document.createElement("div");
    rotLine.className = "ve-stage-rotate-stem";
    const rotKnob = document.createElement("button");
    rotKnob.type = "button";
    rotKnob.className = "ve-stage-handle ve-handle-rotate";
    rotKnob.title = "Drag to rotate (Shift: 15° snap)";
    rotKnob.addEventListener("pointerdown", (e) => {
      e.stopPropagation();
      this._beginDrag(e, "rotate", active);
    });
    box.appendChild(rotLine);
    box.appendChild(rotKnob);

    const anchorDot = document.createElement("div");
    anchorDot.className = "ve-stage-anchor-crosshair";
    anchorDot.style.left = `${rect.anchorLocalX}px`;
    anchorDot.style.top = `${rect.anchorLocalY}px`;
    box.appendChild(anchorDot);

    this.handlesLayerEl.appendChild(box);
  }

  _renderOverlays() {
    this.gridLayerEl.classList.toggle("hidden", !this.showGrid);

    const parts = [];
    const knotHandles = [];
    if (this.showMotionPath && this.motionPathData?.segments?.length) {
      this.motionPathData.segments.forEach((seg, sIdx) => {
        const p0 = seg.from;
        const p1 = seg.to;
        if (!p0 || !p1) return;
        const k = seg.knot;
        const d = k
          ? `M ${p0.x} ${p0.y} Q ${k.x} ${k.y} ${p1.x} ${p1.y}`
          : `M ${p0.x} ${p0.y} L ${p1.x} ${p1.y}`;
        parts.push(`<path class="ve-stage-motion-path ${seg.active ? "is-active" : ""}" d="${d}" />`);
        if (k) {
          parts.push(`<line class="ve-stage-knot-guide" x1="${p0.x}" y1="${p0.y}" x2="${k.x}" y2="${k.y}" />`);
          parts.push(`<line class="ve-stage-knot-guide" x1="${p1.x}" y1="${p1.y}" x2="${k.x}" y2="${k.y}" />`);
        }
        if (this.interactive && this.onMotionKnotChange && seg.keyframeIndex >= 0) {
          const hx = k ? k.x : (p0.x + p1.x) * 0.5;
          const hy = k ? k.y : (p0.y + p1.y) * 0.5;
          knotHandles.push({ x: hx, y: hy, keyframeIndex: seg.keyframeIndex, hasKnot: Boolean(k), segIndex: sIdx });
        }
      });
      (this.motionPathData.points || []).forEach((p, idx) => {
        const isAct = idx === this.motionPathData.activeIndex;
        const cls = isAct ? "ve-stage-motion-dot is-active" : "ve-stage-motion-dot";
        parts.push(`<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="${isAct ? 12 : 8}" />`);
      });
    } else if (this.showMotionPath && this.motionPathData?.points?.length >= 2) {
      const pts = this.motionPathData.points;
      const d = pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      parts.push(`<path class="ve-stage-motion-path" d="${d}" />`);
      pts.forEach((p, idx) => {
        const cls = idx === this.motionPathData.activeIndex
          ? "ve-stage-motion-dot is-active"
          : "ve-stage-motion-dot";
        parts.push(`<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="${idx === this.motionPathData.activeIndex ? 12 : 8}" />`);
      });
    }

    this.snapGuides.forEach((g) => {
      if (g.axis === "x") {
        parts.push(`<line class="ve-stage-snap-line" x1="${g.pos}" y1="0" x2="${g.pos}" y2="${this.stageH}" />`);
      } else {
        parts.push(`<line class="ve-stage-snap-line" x1="0" y1="${g.pos}" x2="${this.stageW}" y2="${g.pos}" />`);
      }
    });

    this.overlaySvg.innerHTML = parts.join("");

    // Render interactive curve knot handles in handlesLayerEl so they receive pointer events cleanly
    this.handlesLayerEl.querySelectorAll(".ve-stage-knot-handle").forEach((el) => el.remove());
    const inv = 1 / Math.max(0.15, this.fitScale);
    knotHandles.forEach((kh) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `ve-stage-knot-handle ${kh.hasKnot ? "is-curved" : ""}`;
      btn.style.left = `${kh.x}px`;
      btn.style.top = `${kh.y}px`;
      btn.style.setProperty("--handle-inv", `${inv}`);
      btn.title = kh.hasKnot ? "Drag arc handle (Double-click to straighten)" : "Drag to curve motion path (Ren'Py knot)";
      btn.addEventListener("pointerdown", (e) => {
        if (e.button !== 0) return;
        e.stopPropagation();
        e.preventDefault();
        const startClientX = e.clientX;
        const startClientY = e.clientY;
        const origX = kh.x;
        const origY = kh.y;
        let lastPt = { stageX: origX, stageY: origY };
        const onMove = (ev) => {
          const dx = (ev.clientX - startClientX) / Math.max(0.05, this.fitScale);
          const dy = (ev.clientY - startClientY) / Math.max(0.05, this.fitScale);
          lastPt = { stageX: Math.round(origX + dx), stageY: Math.round(origY + dy) };
          this.onMotionKnotChange?.(kh.keyframeIndex, lastPt, false);
        };
        const onUp = () => {
          window.removeEventListener("pointermove", onMove);
          window.removeEventListener("pointerup", onUp);
          this.onMotionKnotChange?.(kh.keyframeIndex, lastPt, true);
        };
        window.addEventListener("pointermove", onMove);
        window.addEventListener("pointerup", onUp);
      });
      btn.addEventListener("dblclick", (e) => {
        e.stopPropagation();
        this.onMotionKnotChange?.(kh.keyframeIndex, null, true);
      });
      this.handlesLayerEl.appendChild(btn);
    });
  }

  _bindBubbleDrag(bubbleEl, nodeId, initialArea) {
    if (!bubbleEl || !nodeId) return;
    bubbleEl.addEventListener("pointerdown", (e) => {
      if (e.button !== 0) return;
      e.stopPropagation();
      e.preventDefault();
      const isResize = Boolean(e.target.closest("[data-bubble-resize]"));
      const startX = e.clientX;
      const startY = e.clientY;
      const base = { ...initialArea };
      let current = { ...base };

      const onMove = (ev) => {
        const dx = (ev.clientX - startX) / Math.max(0.05, this.fitScale);
        const dy = (ev.clientY - startY) / Math.max(0.05, this.fitScale);
        if (isResize) {
          current = {
            x: base.x,
            y: base.y,
            w: Math.max(180, Math.min(this.stageW - base.x, Math.round(base.w + dx))),
            h: Math.max(96, Math.min(this.stageH - base.y, Math.round(base.h + dy))),
          };
        } else {
          current = {
            x: Math.max(0, Math.min(this.stageW - base.w, Math.round(base.x + dx))),
            y: Math.max(0, Math.min(this.stageH - base.h, Math.round(base.y + dy))),
            w: base.w,
            h: base.h,
          };
        }
        bubbleEl.style.left = `${current.x}px`;
        bubbleEl.style.top = `${current.y}px`;
        bubbleEl.style.width = `${current.w}px`;
        bubbleEl.style.height = `${current.h}px`;
        this.onBubbleAreaChange?.(nodeId, current, false);
      };

      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        this.onBubbleAreaChange?.(nodeId, current, true);
      };

      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
    });
  }

  _beginDrag(event, mode, sprite) {
    event.preventDefault();
    const startTransform = normalizeStageTransform(
      this._getEffectiveTransform(sprite.key, sprite.transform),
      sprite.key === "__background__" ? "topleft" : "center",
    );
    const eff = getEffectiveNaturalSize(sprite, this.stageW, this.stageH);
    const startRect = computeSpriteRect(startTransform, eff.w, eff.h, this.stageW, this.stageH);
    const stageBounds = this.stageEl.getBoundingClientRect();

    const siblingRects = (this.snapshot?.sprites || [])
      .filter((s) => s.key !== sprite.key)
      .map((s) => {
        const sEff = getEffectiveNaturalSize(s, this.stageW, this.stageH);
        return computeSpriteRect(
          this._getEffectiveTransform(s.key, s.transform),
          sEff.w,
          sEff.h,
          this.stageW,
          this.stageH,
        );
      });

    this.dragState = {
      mode,
      sprite,
      natW: eff.w,
      natH: eff.h,
      startClientX: event.clientX,
      startClientY: event.clientY,
      startTransform,
      startRect,
      stageBounds,
      siblingRects,
      lastTransform: startTransform,
    };
    this.snapGuides = [];
  }

  _handlePointerMove(event) {
    if (this.panState) {
      this.panX = Math.round(this.panState.origPanX + (event.clientX - this.panState.startX));
      this.panY = Math.round(this.panState.origPanY + (event.clientY - this.panState.startY));
      this.updateScale();
      return;
    }

    const drag = this.dragState;
    if (!drag) return;

    const dxStage = (event.clientX - drag.startClientX) / this.fitScale;
    const dyStage = (event.clientY - drag.startClientY) / this.fitScale;
    let nextTransform = drag.startTransform;

    if (drag.mode === "move") {
      let candidate = applyDragDeltaToTransform(drag.startTransform, dxStage, dyStage, this.stageW, this.stageH);
      if (!event.altKey) {
        const candidateRect = computeSpriteRect(candidate, drag.natW, drag.natH, this.stageW, this.stageH);
        const snapped = computeSnapGuides(candidateRect, this.stageW, this.stageH, drag.siblingRects, 14);
        this.snapGuides = snapped.guides;
        if (snapped.dx !== 0 || snapped.dy !== 0) {
          candidate = applyDragDeltaToTransform(candidate, snapped.dx, snapped.dy, this.stageW, this.stageH);
        }
      } else {
        this.snapGuides = [];
      }
      nextTransform = candidate;
    } else if (drag.mode.startsWith("scale-")) {
      const signX = drag.mode.includes("w") ? -1 : 1;
      const signY = drag.mode.includes("n") ? -1 : 1;
      const delta = (dxStage * signX + dyStage * signY) * 0.5;
      const baseDiag = Math.max(100, (drag.startRect.width + drag.startRect.height) * 0.5);
      const factor = clamp(1 + delta / baseDiag, 0.05, 6);
      nextTransform = {
        ...drag.startTransform,
        enabled: true,
        zoom: roundFloat(clamp(drag.startTransform.zoom * factor, 0.05, 8), 3),
      };
    } else if (drag.mode === "rotate") {
      const anchorClientX = drag.stageBounds.left + drag.startRect.anchorStageX * this.fitScale;
      const anchorClientY = drag.stageBounds.top + drag.startRect.anchorStageY * this.fitScale;
      const startAngle = Math.atan2(drag.startClientY - anchorClientY, drag.startClientX - anchorClientX);
      const curAngle = Math.atan2(event.clientY - anchorClientY, event.clientX - anchorClientX);
      let deg = drag.startTransform.rotate + ((curAngle - startAngle) * 180) / Math.PI;
      if (event.shiftKey) {
        deg = Math.round(deg / 15) * 15;
      }
      nextTransform = {
        ...drag.startTransform,
        enabled: true,
        rotate: roundFloat(deg, 1),
      };
    }

    drag.lastTransform = nextTransform;
    this.activeOverrides.set(drag.sprite.key, nextTransform);
    this._applyLiveTransforms();
    this._renderHandles();
    this._renderOverlays();
    if (this.dragHudEl) {
      if (drag.mode === "move") {
        const isPx = nextTransform.coordMode === "pixel";
        const xStr = isPx ? `${Math.round(nextTransform.xpos)}px` : `${roundFloat(nextTransform.xpos, 2)}`;
        const yStr = isPx ? `${Math.round(nextTransform.ypos)}px` : `${roundFloat(nextTransform.ypos, 2)}`;
        this.dragHudEl.textContent = `X: ${xStr}  Y: ${yStr}`;
      } else if (drag.mode.startsWith("scale-")) {
        this.dragHudEl.textContent = `${Math.round(nextTransform.zoom * 100)}%`;
      } else if (drag.mode === "rotate") {
        this.dragHudEl.textContent = `${roundFloat(nextTransform.rotate, 1)}°`;
      }
      this.dragHudEl.classList.remove("hidden");
    }
    this.onTransformChange?.(nextTransform, drag.sprite);
  }

  _handlePointerUp() {
    if (this.panState) {
      this.panState = null;
      this.frameEl.classList.remove("is-panning");
      return;
    }
    const drag = this.dragState;
    if (!drag) return;
    this.dragState = null;
    this.snapGuides = [];
    this.dragHudEl?.classList.add("hidden");
    this._renderOverlays();
    this.onTransformCommit?.(drag.lastTransform, drag.sprite);
  }

  playMotion(targetKey, compiled, baseTransform, { startTime = 0 } = {}) {
    return this.playChoreography([{ targetKey, compiled, baseTransform }], { startTime });
  }

  playChoreography(actorPayloads = [], { startTime = 0 } = {}) {
    this.stopPlayback();
    const activeActors = (actorPayloads || []).filter(
      (a) => a && a.compiled && ((a.compiled.segments?.length || 0) > 0 || (a.compiled.parallelTracks?.length || 0) > 0) && a.compiled.totalDuration > 0,
    );
    if (!activeActors.length) {
      return false;
    }

    const totalDuration = Math.max(...activeActors.map((a) => a.compiled.totalDuration));
    const anyInfinite = activeActors.some((a) => a.compiled.repeat);

    this.playbackRunning = true;
    this.playbackPayload = { actors: activeActors, totalDuration, anyInfinite };
    this.playbackStartMs = performance.now() - startTime * 1000;

    const tick = (nowMs) => {
      if (!this.playbackRunning || !this.playbackPayload) return;
      const elapsed = (nowMs - this.playbackStartMs) / 1000;
      const { actors, totalDuration: maxDur, anyInfinite: loop } = this.playbackPayload;
      actors.forEach((actor) => {
        const pose = evaluateMotionAtTime(actor.compiled, actor.baseTransform, elapsed);
        this.activeOverrides.set(actor.targetKey, pose);
      });
      this._applyLiveTransforms();
      this._renderHandles();
      this.onPlaybackTick?.(loop ? (elapsed % maxDur) : Math.min(elapsed, maxDur), maxDur);

      if (!loop && elapsed >= maxDur) {
        this.playbackRunning = false;
        this.playbackRaf = 0;
        this.onPlaybackEnd?.();
        return;
      }
      this.playbackRaf = requestAnimationFrame(tick);
    };

    this.playbackRaf = requestAnimationFrame(tick);
    return true;
  }

  scrubMotion(targetKey, compiled, baseTransform, timeSec) {
    this.scrubChoreography([{ targetKey, compiled, baseTransform }], timeSec);
  }

  scrubChoreography(actorPayloads = [], timeSec = 0) {
    this.stopPlayback();
    (actorPayloads || []).forEach((actor) => {
      if (!actor?.compiled) return;
      const pose = evaluateMotionAtTime(actor.compiled, actor.baseTransform, timeSec);
      this.activeOverrides.set(actor.targetKey, pose);
    });
    this._applyLiveTransforms();
    this._renderHandles();
  }

  stopPlayback() {
    if (this.playbackRaf) {
      cancelAnimationFrame(this.playbackRaf);
      this.playbackRaf = 0;
    }
    this.playbackRunning = false;
    this.playbackPayload = null;
  }

  playTransitionPreview(transitionName = "dissolve") {
    const curtain = this.transitionCurtainEl;
    if (!curtain) return;
    curtain.className = "ve-stage-transition-curtain";
    this.cameraEl.classList.remove("ve-trans-hpunch", "ve-trans-vpunch");
    void curtain.offsetWidth;

    const clean = `${transitionName || "dissolve"}`.toLowerCase();
    if (clean === "hpunch") {
      this.cameraEl.classList.add("ve-trans-hpunch");
      setTimeout(() => this.cameraEl.classList.remove("ve-trans-hpunch"), 420);
      return;
    }
    if (clean === "vpunch") {
      this.cameraEl.classList.add("ve-trans-vpunch");
      setTimeout(() => this.cameraEl.classList.remove("ve-trans-vpunch"), 420);
      return;
    }
    if (clean === "fade") {
      curtain.classList.add("is-fade");
      return;
    }
    if (clean.startsWith("wipe") || clean.startsWith("slide")) {
      curtain.classList.add("is-wipe");
      return;
    }
    curtain.classList.add("is-dissolve");
  }
}
