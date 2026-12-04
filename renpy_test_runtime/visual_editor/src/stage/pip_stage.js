/* Ren'Py Visual Editor — Floating PiP 16:9 Contextual Stage (Option 2, State A) */

import { StageViewport } from "./stage_renderer.js";
import { buildStageContextSnapshot } from "./context_replay.js";
import { launchRealRenpyPreview } from "./preview_launcher.js";
import { st } from "./stage_i18n.js";

const STORAGE_KEY = "renpy-visual-editor:stage-pip-prefs";

export class PipStageController {
  constructor(hostEl, { studio, assetLoader, onExpand }) {
    this.hostEl = hostEl;
    this.studio = studio;
    this.assetLoader = assetLoader;
    this.onExpand = onExpand;

    this.prefs = this._loadPrefs();
    this.visible = this.prefs.visible !== false;
    this.collapsed = Boolean(this.prefs.collapsed);
    this.width = this._clampWidth(this.prefs.width || 360);
    this.customPos = this.prefs.customPos || null; // { left, top } if user dragged it
    this.branchOverrides = {};
    this.snapshot = null;
    this.dragInfo = null;
    this.resizeInfo = null;

    this._buildDom();
    this.viewport = new StageViewport(this.stageMountEl, {
      interactive: false,
      assetLoader: this.assetLoader,
      showSafeZone: false,
      showGrid: false,
      showMotionPath: false,
      onBubbleAreaChange: (nodeId, area, isCommit) => {
        this.studio.updateNodeById?.(nodeId, {
          dialogueBubbleEnabled: true,
          dialogueBubbleArea: area,
        }, { render: isCommit, save: isCommit });
      },
    });
    this._bindEvents();
    this.syncLayout();
    this.refresh();
  }

  _loadPrefs() {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }

  _savePrefs() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify({
        visible: this.visible,
        collapsed: this.collapsed,
        width: this.width,
        customPos: this.customPos,
      }));
    } catch {
      // ignore storage quota errors
    }
  }

  _clampWidth(w) {
    return Math.round(Math.min(580, Math.max(280, Number(w) || 360)));
  }

  _buildDom() {
    this.hostEl.innerHTML = "";
    this.cardEl = document.createElement("section");
    this.cardEl.id = "stagePipWindow";
    this.cardEl.className = "ve-pip-card";
    this.cardEl.setAttribute("aria-label", st("stage.pip.title"));

    this.cardEl.innerHTML = `
      <header class="ve-pip-header" data-pip-drag="true">
        <div class="ve-pip-title-group">
          <span class="ve-pip-badge" id="stagePipResBadge">16:9</span>
          <strong class="ve-pip-title" id="stagePipTitle">${st("stage.pip.title")}</strong>
        </div>
        <div class="ve-pip-controls">
          <button id="stagePipPlayBtn" class="ve-pip-btn" type="button" title="${st("stage.pip.play")}" aria-label="${st("stage.pip.play")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><polygon points="6 4 20 12 6 20 6 4"></polygon></svg>
          </button>
          <button id="stagePipLaunchBtn" class="ve-pip-btn" type="button" title="${st("stage.pip.launch")}" aria-label="${st("stage.pip.launch")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"></path></svg>
          </button>
          <button id="stagePipExpandBtn" class="ve-pip-btn ve-pip-btn-accent" type="button" title="${st("stage.pip.expand")}" aria-label="${st("stage.pip.expand")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"></path></svg>
          </button>
          <button id="stagePipCollapseBtn" class="ve-pip-btn" type="button" title="${st("stage.pip.collapse")}" aria-label="${st("stage.pip.collapse")}">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14"></path></svg>
          </button>
        </div>
      </header>
      <div class="ve-pip-body" id="stagePipBody">
        <div class="ve-pip-stage-mount" id="stagePipMount" title="${st("stage.pip.hint")}"></div>
        <div class="ve-pip-footer" id="stagePipFooter">
          <span class="ve-pip-context" id="stagePipContext">${st("stage.pip.hint")}</span>
          <div class="ve-pip-branch-mount" id="stagePipBranchMount"></div>
        </div>
        <div class="ve-pip-resize-grip" id="stagePipResizeGrip" title="Resize 16:9 Stage"></div>
      </div>
    `;

    this.hostEl.appendChild(this.cardEl);
    this.headerEl = this.cardEl.querySelector(".ve-pip-header");
    this.resBadgeEl = this.cardEl.querySelector("#stagePipResBadge");
    this.titleEl = this.cardEl.querySelector("#stagePipTitle");
    this.bodyEl = this.cardEl.querySelector("#stagePipBody");
    this.stageMountEl = this.cardEl.querySelector("#stagePipMount");
    this.contextEl = this.cardEl.querySelector("#stagePipContext");
    this.branchMountEl = this.cardEl.querySelector("#stagePipBranchMount");
    this.playBtn = this.cardEl.querySelector("#stagePipPlayBtn");
    this.launchBtn = this.cardEl.querySelector("#stagePipLaunchBtn");
    this.expandBtn = this.cardEl.querySelector("#stagePipExpandBtn");
    this.collapseBtn = this.cardEl.querySelector("#stagePipCollapseBtn");
    this.resizeGripEl = this.cardEl.querySelector("#stagePipResizeGrip");
    this.toggleToolbarBtn = document.getElementById("canvasStagePipToggleButton");
  }

  _bindEvents() {
    this.playBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.playCurrentPreview();
    });

    this.launchBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      const graph = this.studio.getActiveGraph();
      const targetId = graph?.selectedNodeId || graph?.nodes?.[0]?.id;
      if (this.snapshot && targetId) {
        launchRealRenpyPreview(this.studio, this.snapshot, targetId);
      }
    });

    this.expandBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this._triggerExpand();
    });

    this.collapseBtn.addEventListener("click", (e) => {
      e.stopPropagation();
      this.collapsed = !this.collapsed;
      this._savePrefs();
      this.syncLayout();
    });

    this.stageMountEl.addEventListener("dblclick", () => {
      this._triggerExpand();
    });

    this.toggleToolbarBtn?.addEventListener("click", () => {
      this.toggleVisible();
    });

    // Drag PiP window by header (double-click header snaps back to default top-right dock)
    this.headerEl.addEventListener("dblclick", (event) => {
      if (event.target.closest("button")) return;
      this.customPos = null;
      this._savePrefs();
      this.syncLayout();
    });

    this.headerEl.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || event.target.closest("button")) return;
      event.preventDefault();
      const rect = this.cardEl.getBoundingClientRect();
      this.dragInfo = {
        startX: event.clientX,
        startY: event.clientY,
        origLeft: rect.left,
        origTop: rect.top,
      };
      this.cardEl.classList.add("is-dragging");
    });

    // Resize PiP width (maintains 16:9 automatically via CSS aspect-ratio)
    this.resizeGripEl.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      this.resizeInfo = {
        startX: event.clientX,
        origWidth: this.width,
        anchoredRight: !this.customPos,
      };
    });

    window.addEventListener("pointermove", (event) => {
      if (this.dragInfo) {
        const dx = event.clientX - this.dragInfo.startX;
        const dy = event.clientY - this.dragInfo.startY;
        const cardRect = this.cardEl.getBoundingClientRect();
        const left = Math.max(64, Math.min(window.innerWidth - cardRect.width - 12, this.dragInfo.origLeft + dx));
        const top = Math.max(58, Math.min(window.innerHeight - 48, this.dragInfo.origTop + dy));
        this.customPos = { left: Math.round(left), top: Math.round(top) };
        this._applyPosition();
      } else if (this.resizeInfo) {
        const dx = event.clientX - this.resizeInfo.startX;
        const delta = this.resizeInfo.anchoredRight ? -dx : dx;
        this.width = this._clampWidth(this.resizeInfo.origWidth + delta);
        this.cardEl.style.width = `${this.width}px`;
        this.viewport.updateScale();
      }
    });

    window.addEventListener("pointerup", () => {
      if (this.dragInfo) {
        this.dragInfo = null;
        this.cardEl.classList.remove("is-dragging");
        this._savePrefs();
      }
      if (this.resizeInfo) {
        this.resizeInfo = null;
        this._savePrefs();
      }
    });

    window.addEventListener("resize", () => this.syncLayout());
    window.addEventListener("visual-editor-locale-changed", () => this.refresh());
  }

  _triggerExpand() {
    const graph = this.studio.getActiveGraph();
    const selectedId = graph?.selectedNodeId || null;
    this.onExpand?.(selectedId);
  }

  toggleVisible(force) {
    this.visible = typeof force === "boolean" ? force : !this.visible;
    if (this.visible && this.collapsed) {
      this.collapsed = false;
    }
    this._savePrefs();
    this.syncLayout();
    if (this.visible) {
      this.refresh();
    }
  }

  syncLayout() {
    this.cardEl.classList.toggle("is-hidden", !this.visible);
    this.cardEl.classList.toggle("is-collapsed", this.collapsed);
    this.cardEl.style.width = `${this.collapsed ? 240 : this.width}px`;

    if (this.toggleToolbarBtn) {
      this.toggleToolbarBtn.classList.toggle("is-active", this.visible);
      this.toggleToolbarBtn.setAttribute("aria-pressed", this.visible ? "true" : "false");
    }

    this._applyPosition();
    if (this.visible && !this.collapsed) {
      requestAnimationFrame(() => this.viewport.updateScale());
    }
  }

  _applyPosition() {
    if (this.customPos) {
      this.cardEl.classList.remove("is-tucked");
      const cardW = this.collapsed ? 240 : this.width;
      const clampedLeft = Math.max(64, Math.min(window.innerWidth - cardW - 12, this.customPos.left));
      const clampedTop = Math.max(58, Math.min(window.innerHeight - 54, this.customPos.top));
      this.cardEl.style.left = `${clampedLeft}px`;
      this.cardEl.style.top = `${clampedTop}px`;
      this.cardEl.style.right = "auto";
      this.cardEl.style.bottom = "auto";
      return;
    }

    const panels = this.studio.getPanelStates?.() || {};
    const isDesktop = window.innerWidth > 900;
    const inspectorOffset = (isDesktop && panels.inspectorOpen) ? 350 : 16;
    const sidebarOffset = isDesktop ? (panels.sidebarOpen ? 368 : 64) : 12;
    const cardW = this.collapsed ? 240 : this.width;
    const availableCorridor = window.innerWidth - sidebarOffset - inspectorOffset;

    // Dock cleanly in top-right of the open canvas corridor so bottom-right Add Block (+)
    // is completely clear. When the Add Block popup menu opens:
    // - If corridor fits both side-by-side, glide PiP left past the 312px menu.
    // - If corridor is too narrow, auto-tuck PiP out of the way until Add Block closes.
    let addBlockDodge = 0;
    let tuckedForAddBlock = false;
    if (panels.addBlockOpen) {
      if (availableCorridor >= cardW + 336) {
        addBlockDodge = 326;
      } else {
        tuckedForAddBlock = true;
      }
    }

    this.cardEl.classList.toggle("is-tucked", tuckedForAddBlock);
    this.cardEl.style.left = "auto";
    this.cardEl.style.bottom = "auto";
    this.cardEl.style.top = "66px";
    this.cardEl.style.right = `${inspectorOffset + addBlockDodge}px`;
  }

  refresh() {
    if (!this.visible) return;
    const state = this.studio.getState();
    const graph = this.studio.getActiveGraph();
    if (!state || !graph) return;

    const targetNodeId = graph.selectedNodeId || graph.nodes[0]?.id;
    const targetNode = graph.nodes.find((n) => n.id === targetNodeId);

    this.snapshot = buildStageContextSnapshot(
      state,
      graph,
      targetNodeId,
      this.assetLoader,
      this.branchOverrides,
    );
    this.viewport.setSnapshot(this.snapshot, { projectState: state });

    if (this.resBadgeEl && this.snapshot.screenSize) {
      this.resBadgeEl.textContent = `${this.snapshot.screenSize.width}×${this.snapshot.screenSize.height}`;
    }

    if (targetNode) {
      const display = this.studio.getNodeDisplay?.(targetNode);
      this.titleEl.textContent = display?.title || st("stage.pip.title");
      const spriteCount = this.snapshot.sprites.length;
      const bgName = this.snapshot.background?.name || "—";
      const suffix = this.snapshot.inheritedFromLabel ? ` · ← ${this.snapshot.inheritedFromLabel}` : "";
      this.contextEl.textContent = `${bgName} · ${spriteCount} ${spriteCount === 1 ? "sprite" : "sprites"}${suffix}`;
    } else {
      this.titleEl.textContent = st("stage.pip.title");
      this.contextEl.textContent = st("stage.pip.hint");
    }

    if (this.launchBtn) {
      this.launchBtn.disabled = !this.studio.getHasBridge?.();
      this.launchBtn.title = st("stage.pip.launch");
    }

    // Play button active when current node has playable ATL motion or transition
    const canPlay = Boolean(this.snapshot.activePlayback || this.snapshot.activeTransition);
    this.playBtn.disabled = !canPlay;

    // Optional compact branch switcher if upstream has branching decision
    this.branchMountEl.innerHTML = "";
    const lastBranch = this.snapshot.branchPoints[this.snapshot.branchPoints.length - 1];
    if (lastBranch && lastBranch.edges.length > 1) {
      const select = document.createElement("select");
      select.className = "ve-pip-branch-select";
      select.title = "Upstream branch preview";
      lastBranch.edges.forEach((edge, i) => {
        const opt = document.createElement("option");
        opt.value = edge.fromPortId || "";
        opt.textContent = `Branch ${i + 1}`;
        opt.selected = (edge.fromPortId || "") === (lastBranch.portId || "");
        select.appendChild(opt);
      });
      select.addEventListener("change", () => {
        this.branchOverrides[lastBranch.nodeId] = select.value;
        this.refresh();
      });
      this.branchMountEl.appendChild(select);
    }
  }

  playCurrentPreview() {
    if (!this.snapshot) return;
    if (this.snapshot.activePlayback) {
      const { targetKey, compiled, baseTransform } = this.snapshot.activePlayback;
      this.viewport.playMotion(targetKey, compiled, baseTransform);
    } else if (this.snapshot.activeTransition) {
      this.viewport.playTransitionPreview(this.snapshot.activeTransition);
    }
  }
}
