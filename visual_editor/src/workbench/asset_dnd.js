/* Ren'Py Visual Editor — Visual Asset Browser Thumbnails, Audio Preview & Drag-to-Canvas (v0.8) */

import { wt } from "./workbench_i18n.js";

export class AssetBrowserEnhancer {
  constructor(studio, stageController) {
    this.studio = studio;
    this.stageController = stageController;
    this.audioPlayer = new Audio();
    this.playingAudioId = null;
    this.audioPlayer.addEventListener("ended", () => {
      this.playingAudioId = null;
      this._syncAudioButtons();
    });

    this._bindCanvasDropZone();
    this.enhanceSidebarLists();
  }

  _getAssetLoader() {
    return this.stageController?.getAssetLoader?.() || null;
  }

  _bindCanvasDropZone() {
    const canvasEl = this.studio.getCanvasEl?.();
    if (!canvasEl) return;

    canvasEl.addEventListener("dragover", (e) => {
      if (e.dataTransfer?.types?.includes("application/x-renpy-ve-asset")) {
        e.preventDefault();
        e.dataTransfer.dropEffect = "copy";
        canvasEl.classList.add("ve-drop-target-active");
      }
    });

    canvasEl.addEventListener("dragleave", () => {
      canvasEl.classList.remove("ve-drop-target-active");
    });

    canvasEl.addEventListener("drop", (e) => {
      canvasEl.classList.remove("ve-drop-target-active");
      const raw = e.dataTransfer?.getData("application/x-renpy-ve-asset");
      if (!raw) return;
      e.preventDefault();

      try {
        const payload = JSON.parse(raw);
        const worldPoint = this.studio.getGraphWorldPointFromClient(e.clientX, e.clientY);
        this.createNodeFromAssetDrop(payload, worldPoint);
      } catch (err) {
        console.error(err);
      }
    });
  }

  createNodeFromAssetDrop(payload, worldPoint) {
    if (!payload) return null;
    const state = this.studio.getState?.();
    if (!state) return null;

    if (payload.kind === "image") {
      const def = (state.images || []).find((img) => img.id === payload.id);
      if (!def) return null;
      const isBg = def.category === "bg" || /^bg\b/i.test(`${def.name || ""}`.trim());
      const node = this.studio.addNodeOfType("image", worldPoint);
      if (!node) return null;
      this.studio.updateNodeById(
        node.id,
        {
          title: isBg ? `Scene ${def.name}` : `Show ${def.name}`,
          imageMode: isBg ? "scene" : "show",
          imageDefinitionId: def.id,
          imageName: def.name || "",
        },
        `Dropped image "${def.name}" onto canvas.`,
      );
      return this.studio.findNode?.(node.id) || node;
    }

    if (payload.kind === "audio") {
      const def = (state.audio || []).find((a) => a.id === payload.id);
      if (!def) return null;
      const channel = def.channel || (def.category === "sfx" ? "sound" : (def.category === "voice" ? "voice" : "music"));
      const node = this.studio.addNodeOfType("audio", worldPoint);
      if (!node) return null;
      this.studio.updateNodeById(
        node.id,
        {
          title: `Play ${def.name}`,
          audioAction: "play",
          audioChannel: channel,
          audioDefinitionId: def.id,
          audioName: def.name || "",
        },
        `Dropped audio "${def.name}" onto canvas.`,
      );
      return this.studio.findNode?.(node.id) || node;
    }

    return null;
  }

  enhanceSidebarLists() {
    this._enhanceImageList();
    this._enhanceAudioList();
  }

  _enhanceImageList() {
    const listEl = document.getElementById("imageDefinitionList");
    const state = this.studio.getState?.();
    const loader = this._getAssetLoader();
    if (!listEl || !state) return;

    listEl.querySelectorAll("[data-image-id]").forEach((card) => {
      const imgId = card.getAttribute("data-image-id");
      const def = (state.images || []).find((i) => i.id === imgId);
      if (!def) return;

      // Enable drag-to-canvas
      if (!card.dataset.veDndBound) {
        card.dataset.veDndBound = "1";
        card.setAttribute("draggable", "true");
        card.title = wt("wb.asset.drop_hint");
        card.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("application/x-renpy-ve-asset", JSON.stringify({ kind: "image", id: def.id }));
          e.dataTransfer.effectAllowed = "copy";
        });
      }

      // Inject real project thumbnail if static/layered image & bridge active
      if (!card.querySelector(".ve-asset-thumb") && loader?.hasBridge) {
        const asset = loader.resolveImageAsset(def, def.name);
        if (asset?.url) {
          const thumb = document.createElement("div");
          thumb.className = "ve-asset-thumb";
          thumb.style.backgroundImage = `url("${asset.url}")`;
          card.classList.add("has-ve-asset-thumb");
          card.prepend(thumb);
        }
      }
    });
  }

  _enhanceAudioList() {
    const listEl = document.getElementById("audioDefinitionList");
    const state = this.studio.getState?.();
    const loader = this._getAssetLoader();
    if (!listEl || !state) return;

    listEl.querySelectorAll("[data-audio-id]").forEach((card) => {
      const audioId = card.getAttribute("data-audio-id");
      const def = (state.audio || []).find((a) => a.id === audioId);
      if (!def) return;

      if (!card.dataset.veDndBound) {
        card.dataset.veDndBound = "1";
        card.setAttribute("draggable", "true");
        card.title = wt("wb.asset.drop_hint");
        card.addEventListener("dragstart", (e) => {
          e.dataTransfer?.setData("application/x-renpy-ve-asset", JSON.stringify({ kind: "audio", id: def.id }));
          e.dataTransfer.effectAllowed = "copy";
        });
      }

      if (!card.querySelector(".ve-audio-preview-btn") && def.sourcePath && loader?.hasBridge) {
        const url = loader.buildProjectFileUrl(def.sourcePath);
        if (url) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "ve-audio-preview-btn";
          btn.dataset.previewAudioId = def.id;
          btn.title = wt("wb.asset.play");
          btn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
          btn.addEventListener("click", (e) => {
            e.stopPropagation();
            this._toggleAudioPreview(def.id, url);
          });
          card.classList.add("has-ve-audio-preview");
          card.appendChild(btn);
        }
      }
    });
    this._syncAudioButtons();
  }

  _toggleAudioPreview(audioId, url) {
    if (this.playingAudioId === audioId) {
      this.audioPlayer.pause();
      this.audioPlayer.currentTime = 0;
      this.playingAudioId = null;
      this._syncAudioButtons();
      return;
    }
    this.playingAudioId = audioId;
    this.audioPlayer.src = url;
    this.audioPlayer.play().catch(() => {
      this.playingAudioId = null;
      this._syncAudioButtons();
    });
    this._syncAudioButtons();
  }

  _syncAudioButtons() {
    document.querySelectorAll(".ve-audio-preview-btn").forEach((btn) => {
      const playing = btn.dataset.previewAudioId === this.playingAudioId;
      btn.classList.toggle("is-playing", playing);
      btn.title = playing ? wt("wb.asset.stop") : wt("wb.asset.play");
      btn.innerHTML = playing
        ? `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="1"></rect></svg>`
        : `<svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>`;
    });
  }
}
