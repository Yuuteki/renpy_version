/* Ren'Py Visual Editor — Shared 16:9 Virtual Stage Renderer & Direct Manipulation (v0.7+) */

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

function escapeHtml(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function buildSpriteMediaElement(item, { isBackground = false } = {}) {
  const asset = item.asset || { kind: "placeholder", label: item.name || "Image" };
  const wrapper = document.createElement("div");
  wrapper.className = "ve-stage-media";

  if (asset.kind === "solid") {
    wrapper.style.background = asset.color || "#0b0e14";
    return wrapper;
  }

  if (asset.kind === "image" && asset.url) {
    const img = document.createElement("img");
    img.src = asset.url;
    img.alt = item.name || "";
    img.draggable = false;
    img.className = isBackground ? "ve-stage-img ve-stage-img-bg" : "ve-stage-img";
    img.onerror = () => {
      img.remove();
      wrapper.appendChild(buildPlaceholderGraphic(item.name || asset.path || "Image", isBackground ? "bg" : "sprite"));
    };
    wrapper.appendChild(img);
    return wrapper;
  }

  if ((asset.kind === "layered" || asset.kind === "composite") && Array.isArray(item.layers) && item.layers.length) {
    item.layers.forEach((layer) => {
      const img = document.createElement("img");
      img.src = layer.url;
      img.alt = "";
      img.draggable = false;
      img.className = "ve-stage-img ve-stage-layered-img";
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
    this.showSafeZone = options.showSafeZone !== false;
    this.showGrid = Boolean(options.showGrid);
    this.showMotionPath = Boolean(options.showMotionPath);
    this.onTransformChange = options.onTransformChange || null;
    this.onTransformCommit = options.onTransformCommit || null;
    this.onSelectSprite = options.onSelectSprite || null;
    this.onPlaybackTick = options.onPlaybackTick || null;
    this.onPlaybackEnd = options.onPlaybackEnd || null;

    this.snapshot = null;
    this.stageW = 1920;
    this.stageH = 1080;
    this.fitScale = 0.25;
    this.activeOverrides = new Map(); // key -> StageTransform override during drag or playback
    this.snapGuides = [];
    this.dragState = null;

    this.playbackRaf = 0;
    this.playbackRunning = false;
    this.playbackStartMs = 0;
    this.playbackPayload = null;
    this.motionPathData = null;

    this._buildDom();
    this._bindEvents();
    this._resizeObserver = new ResizeObserver(() => this.updateScale());
    this._resizeObserver.observe(this.frameEl);
    this.updateScale();
  }

  _buildDom() {
    this.mountEl.innerHTML = "";
    this.frameEl = document.createElement("div");
    this.frameEl.className = "ve-stage-frame";

    this.stageEl = document.createElement("div");
    this.stageEl.className = "ve-stage-canvas";

    this.cameraEl = document.createElement("div");
    this.cameraEl.className = "ve-stage-camera";

    this.bgLayerEl = document.createElement("div");
    this.bgLayerEl.className = "ve-stage-bg-layer";

    this.spritesLayerEl = document.createElement("div");
    this.spritesLayerEl.className = "ve-stage-sprites-layer";

    this.cameraEl.appendChild(this.bgLayerEl);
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
      <div class="ve-stage-grid-line ve-grid-h" style="top:78%"></div>
    `;

    this.safeZoneEl = document.createElement("div");
    this.safeZoneEl.className = "ve-stage-safezone";

    this.overlaySvg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    this.overlaySvg.setAttribute("class", "ve-stage-overlay-svg");

    this.handlesLayerEl = document.createElement("div");
    this.handlesLayerEl.className = "ve-stage-handles-layer";

    this.transitionCurtainEl = document.createElement("div");
    this.transitionCurtainEl.className = "ve-stage-transition-curtain";

    this.stageEl.appendChild(this.cameraEl);
    this.stageEl.appendChild(this.gridLayerEl);
    this.stageEl.appendChild(this.safeZoneEl);
    this.stageEl.appendChild(this.overlaySvg);
    this.stageEl.appendChild(this.handlesLayerEl);
    this.stageEl.appendChild(this.transitionCurtainEl);

    this.frameEl.appendChild(this.stageEl);
    this.mountEl.appendChild(this.frameEl);
  }

  _bindEvents() {
    this._onWindowPointerMove = (e) => this._handlePointerMove(e);
    this._onWindowPointerUp = (e) => this._handlePointerUp(e);
    window.addEventListener("pointermove", this._onWindowPointerMove);
    window.addEventListener("pointerup", this._onWindowPointerUp);
    window.addEventListener("pointercancel", this._onWindowPointerUp);
  }

  destroy() {
    this.stopPlayback();
    this._resizeObserver?.disconnect();
    window.removeEventListener("pointermove", this._onWindowPointerMove);
    window.removeEventListener("pointerup", this._onWindowPointerUp);
    window.removeEventListener("pointercancel", this._onWindowPointerUp);
  }

  setOptions({ showSafeZone, showGrid, showMotionPath } = {}) {
    if (showSafeZone !== undefined) this.showSafeZone = Boolean(showSafeZone);
    if (showGrid !== undefined) this.showGrid = Boolean(showGrid);
    if (showMotionPath !== undefined) this.showMotionPath = Boolean(showMotionPath);
    this._renderOverlays();
  }

  setMotionPath(pathData) {
    this.motionPathData = pathData || null;
    this._renderOverlays();
  }

  updateScale() {
    const rect = this.frameEl.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scaleX = rect.width / this.stageW;
    const scaleY = rect.height / this.stageH;
    this.fitScale = Math.max(0.05, Math.min(scaleX, scaleY));
    this.stageEl.style.width = `${this.stageW}px`;
    this.stageEl.style.height = `${this.stageH}px`;
    this.stageEl.style.transform = `translate(-50%, -50%) scale(${this.fitScale})`;
    this.overlaySvg.setAttribute("viewBox", `0 0 ${this.stageW} ${this.stageH}`);
  }

  setSnapshot(snapshot, { preserveOverrides = false } = {}) {
    this.snapshot = snapshot;
    if (!preserveOverrides) {
      this.activeOverrides.clear();
    }
    if (snapshot?.screenSize) {
      this.stageW = snapshot.screenSize.width || 1920;
      this.stageH = snapshot.screenSize.height || 1080;
      this.updateScale();
    }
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

  render() {
    const snap = this.snapshot;
    this.bgLayerEl.innerHTML = "";
    this.spritesLayerEl.innerHTML = "";
    this.handlesLayerEl.innerHTML = "";

    if (!snap) {
      this.safeZoneEl.classList.add("hidden");
      return;
    }

    // Background
    if (snap.background) {
      const bgWrap = document.createElement("div");
      bgWrap.className = "ve-stage-sprite ve-stage-bg-item";
      bgWrap.dataset.spriteKey = "__background__";
      bgWrap.appendChild(buildSpriteMediaElement(snap.background, { isBackground: true }));
      this.bgLayerEl.appendChild(bgWrap);
    } else {
      const emptyBg = document.createElement("div");
      emptyBg.className = "ve-stage-empty-backdrop";
      this.bgLayerEl.appendChild(emptyBg);
    }

    // Sprites
    (snap.sprites || []).forEach((sprite) => {
      const el = document.createElement("div");
      el.className = "ve-stage-sprite";
      if (sprite.key === snap.activeSpriteKey) {
        el.classList.add("is-active-sprite");
      }
      el.dataset.spriteKey = sprite.key;
      el.appendChild(buildSpriteMediaElement(sprite, { isBackground: false }));

      // Tint overlay for matrixcolor TintMatrix preview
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

    // Safe Zone Dialogue Box
    if (snap.dialogue && snap.windowVisible) {
      this.safeZoneEl.innerHTML = `
        <div class="ve-stage-textbox">
          ${snap.dialogue.speaker ? `<div class="ve-stage-speaker" style="color:${escapeHtml(snap.dialogue.color || "#f26d5b")}">${escapeHtml(snap.dialogue.speaker)}</div>` : ""}
          <div class="ve-stage-dialogue-text">${escapeHtml(snap.dialogue.text)}</div>
        </div>
      `;
    } else {
      this.safeZoneEl.innerHTML = `
        <div class="ve-stage-textbox ve-stage-textbox-ghost">
          <div class="ve-stage-textbox-hint">Dialogue Safe Zone</div>
        </div>
      `;
    }

    this._applyLiveTransforms();
    this._renderHandles();
    this._renderOverlays();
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
    const camCenterX = camT.coordMode === "pixel" ? camT.xpos : camT.xpos * this.stageW;
    const camCenterY = camT.coordMode === "pixel" ? camT.ypos : camT.ypos * this.stageH;
    const panX = (this.stageW * 0.5 - camCenterX) - camT.xoffset;
    const panY = (this.stageH * 0.5 - camCenterY) - camT.yoffset;
    const scale = camT.zoom;

    this.cameraEl.style.transformOrigin = "50% 50%";
    this.cameraEl.style.transform = `translate(${panX}px, ${panY}px) scale(${scale}) rotate(${camT.rotate}deg)`;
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
        const natW = snap.background.asset?.width || this.stageW;
        const natH = snap.background.asset?.height || this.stageH;
        const rect = computeSpriteRect(bgT, natW, natH, this.stageW, this.stageH);
        this._applyRectToElement(bgEl, rect, bgT);
      }
    }

    const usePerspective = Boolean(snap.camera?.perspective);
    const camZoom = normalizeStageTransform(
      this._getEffectiveTransform("__camera__", snap.camera?.transform),
      "truecenter",
    ).zoom;

    (snap.sprites || []).forEach((sprite) => {
      const el = this.spritesLayerEl.querySelector(`[data-sprite-key="${CSS.escape(sprite.key)}"]`);
      if (!el) return;
      const t = this._getEffectiveTransform(sprite.key, sprite.transform);
      const natW = sprite.asset?.width || 520;
      const natH = sprite.asset?.height || 900;
      const rect = computeSpriteRect(t, natW, natH, this.stageW, this.stageH);

      // Subtle 3D stage depth scale approximation when camera perspective is enabled
      let depthScale = 1;
      if (usePerspective && rect.zpos !== 0) {
        const focal = 1000;
        depthScale = clamp(focal / Math.max(150, focal - rect.zpos), 0.35, 2.5);
      }

      this._applyRectToElement(el, rect, t, depthScale * (usePerspective ? 1 : 1));
      el.style.zIndex = `${10 + (sprite.zorder || 0)}`;
    });

    // Silence unused var warning
    void camZoom;
  }

  _applyRectToElement(el, rect, transform, extraDepthScale = 1) {
    el.style.left = `${rect.left}px`;
    el.style.top = `${rect.top}px`;
    el.style.width = `${rect.width}px`;
    el.style.height = `${rect.height}px`;
    el.style.opacity = `${rect.alpha}`;
    el.style.transformOrigin = `${rect.anchorLocalX}px ${rect.anchorLocalY}px`;

    const transforms = [];
    if (Math.abs(rect.rotate) >= 0.01) {
      transforms.push(`rotate(${rect.rotate}deg)`);
    }
    if (rect.flipX || rect.flipY || Math.abs(extraDepthScale - 1) >= 0.002) {
      const sx = (rect.flipX ? -1 : 1) * extraDepthScale;
      const sy = (rect.flipY ? -1 : 1) * extraDepthScale;
      transforms.push(`scale(${sx}, ${sy})`);
    }
    el.style.transform = transforms.join(" ");
    el.style.filter = rect.cssFilter;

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
    const natW = active.asset?.width || 520;
    const natH = active.asset?.height || 900;
    const rect = computeSpriteRect(t, natW, natH, this.stageW, this.stageH);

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

    // Scale handle sizes inversely so they always feel crisp at any viewport zoom
    const inv = 1 / Math.max(0.15, this.fitScale);
    box.style.setProperty("--handle-inv", `${inv}`);

    // Drag body inside selection box
    box.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target !== box) return;
      event.stopPropagation();
      this._beginDrag(event, "move", active);
    });

    // Corner uniform scale handles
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

    // Rotation stem + knob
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

    // Anchor crosshair indicator
    const anchorDot = document.createElement("div");
    anchorDot.className = "ve-stage-anchor-crosshair";
    anchorDot.style.left = `${rect.anchorLocalX}px`;
    anchorDot.style.top = `${rect.anchorLocalY}px`;
    box.appendChild(anchorDot);

    this.handlesLayerEl.appendChild(box);
  }

  _renderOverlays() {
    this.gridLayerEl.classList.toggle("hidden", !this.showGrid);
    this.safeZoneEl.classList.toggle("hidden", !this.showSafeZone);

    // Render snap guide lines + motion path in SVG overlay
    const parts = [];

    // Motion path curve (in Director mode)
    if (this.showMotionPath && this.motionPathData?.points?.length >= 2) {
      const pts = this.motionPathData.points;
      const d = pts.map((p, idx) => `${idx === 0 ? "M" : "L"} ${p.x} ${p.y}`).join(" ");
      parts.push(`<path class="ve-stage-motion-path" d="${d}" />`);
      pts.forEach((p, idx) => {
        const cls = idx === this.motionPathData.activeIndex
          ? "ve-stage-motion-dot is-active"
          : "ve-stage-motion-dot";
        parts.push(`<circle class="${cls}" cx="${p.x}" cy="${p.y}" r="${idx === this.motionPathData.activeIndex ? 14 : 9}" />`);
      });
    }

    // Active magnetic snap guides
    this.snapGuides.forEach((g) => {
      if (g.axis === "x") {
        parts.push(`<line class="ve-stage-snap-line" x1="${g.pos}" y1="0" x2="${g.pos}" y2="${this.stageH}" />`);
      } else {
        parts.push(`<line class="ve-stage-snap-line" x1="0" y1="${g.pos}" x2="${this.stageW}" y2="${g.pos}" />`);
      }
    });

    this.overlaySvg.innerHTML = parts.join("");
  }

  _beginDrag(event, mode, sprite) {
    event.preventDefault();
    const startTransform = normalizeStageTransform(
      this._getEffectiveTransform(sprite.key, sprite.transform),
      sprite.key === "__background__" ? "truecenter" : "center",
    );
    const natW = sprite.asset?.width || 520;
    const natH = sprite.asset?.height || 900;
    const startRect = computeSpriteRect(startTransform, natW, natH, this.stageW, this.stageH);
    const stageBounds = this.stageEl.getBoundingClientRect();

    const siblingRects = (this.snapshot?.sprites || [])
      .filter((s) => s.key !== sprite.key)
      .map((s) => computeSpriteRect(
        this._getEffectiveTransform(s.key, s.transform),
        s.asset?.width || 520,
        s.asset?.height || 900,
        this.stageW,
        this.stageH,
      ));

    this.dragState = {
      mode,
      sprite,
      natW,
      natH,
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
    const drag = this.dragState;
    if (!drag) return;

    const dxStage = (event.clientX - drag.startClientX) / this.fitScale;
    const dyStage = (event.clientY - drag.startClientY) / this.fitScale;
    let nextTransform = drag.startTransform;

    if (drag.mode === "move") {
      let candidate = applyDragDeltaToTransform(drag.startTransform, dxStage, dyStage, this.stageW, this.stageH);
      if (!event.altKey) {
        const candidateRect = computeSpriteRect(candidate, drag.natW, drag.natH, this.stageW, this.stageH);
        const snapped = computeSnapGuides(candidateRect, this.stageW, this.stageH, drag.siblingRects, 18);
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
      const baseDiag = Math.max(120, (drag.startRect.width + drag.startRect.height) * 0.5);
      const factor = clamp(1 + delta / baseDiag, 0.1, 6);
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
    this.onTransformChange?.(nextTransform, drag.sprite);
  }

  _handlePointerUp() {
    const drag = this.dragState;
    if (!drag) return;
    this.dragState = null;
    this.snapGuides = [];
    this._renderOverlays();
    this.onTransformCommit?.(drag.lastTransform, drag.sprite);
  }

  /**
   * Play an ATL motion animation live in the browser stage at 60fps.
   */
  playMotion(targetKey, compiled, baseTransform, { startTime = 0 } = {}) {
    this.stopPlayback();
    if (!compiled || !compiled.segments.length || compiled.totalDuration <= 0) {
      return false;
    }

    this.playbackRunning = true;
    this.playbackPayload = { targetKey, compiled, baseTransform };
    this.playbackStartMs = performance.now() - startTime * 1000;

    const tick = (nowMs) => {
      if (!this.playbackRunning || !this.playbackPayload) return;
      const elapsed = (nowMs - this.playbackStartMs) / 1000;
      const { targetKey: key, compiled: comp, baseTransform: base } = this.playbackPayload;
      const pose = evaluateMotionAtTime(comp, base, elapsed);
      this.activeOverrides.set(key, pose);
      this._applyLiveTransforms();
      this._renderHandles();
      this.onPlaybackTick?.(comp.repeat ? (elapsed % comp.totalDuration) : Math.min(elapsed, comp.totalDuration), comp.totalDuration);

      if (!comp.repeat && elapsed >= comp.totalDuration) {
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
    this.stopPlayback();
    if (!compiled) return;
    const pose = evaluateMotionAtTime(compiled, baseTransform, timeSec);
    this.activeOverrides.set(targetKey, pose);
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

  /**
   * Play a quick visual preview of a Ren'Py `with` transition on the stage.
   */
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
