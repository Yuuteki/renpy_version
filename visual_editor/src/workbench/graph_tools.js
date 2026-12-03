/* Ren'Py Visual Editor — Multi-Select Marquee, Cross-Label Copy/Paste & Group Frames (v0.8) */

import { wt } from "./workbench_i18n.js";

const GROUP_COLORS = [
  { id: "slate", bg: "rgba(100, 116, 139, 0.12)", border: "rgba(148, 163, 184, 0.34)" },
  { id: "coral", bg: "rgba(242, 109, 91, 0.11)", border: "rgba(242, 109, 91, 0.38)" },
  { id: "teal", bg: "rgba(45, 212, 191, 0.10)", border: "rgba(45, 212, 191, 0.36)" },
  { id: "indigo", bg: "rgba(129, 140, 248, 0.11)", border: "rgba(129, 140, 248, 0.38)" },
  { id: "amber", bg: "rgba(245, 158, 11, 0.10)", border: "rgba(245, 158, 11, 0.36)" },
];

function esc(text) {
  return `${text ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Pure helper: extract selected nodes (excluding `start`) and internal edges into a clipboard payload.
 */
export function buildSubgraphClipboard(graph, selectedNodeIds) {
  if (!graph) return null;
  const idSet = new Set(
    Array.from(selectedNodeIds || []).filter((id) => {
      const n = graph.nodes.find((item) => item.id === id);
      return n && n.type !== "start";
    }),
  );
  if (!idSet.size) return null;

  const nodes = graph.nodes.filter((n) => idSet.has(n.id)).map((n) => structuredClone(n));
  const edges = (graph.edges || [])
    .filter((e) => idSet.has(e.fromNodeId) && idSet.has(e.toNodeId))
    .map((e) => structuredClone(e));

  const minX = Math.min(...nodes.map((n) => n.x || 0));
  const minY = Math.min(...nodes.map((n) => n.y || 0));
  return { nodes, edges, originX: minX, originY: minY };
}

/**
 * Pure helper: paste a clipboard subgraph into any target graph (including cross-label!),
 * remapping all node/edge IDs cleanly and preserving internal edges.
 */
export function pasteSubgraphIntoGraph(targetGraph, clipboard, { targetX = null, targetY = null } = {}) {
  if (!targetGraph || !clipboard?.nodes?.length) {
    return { pastedNodeIds: [], pastedEdges: [] };
  }

  const baseTs = Date.now();
  const idMap = new Map();
  const offsetX = targetX !== null ? (targetX - clipboard.originX) : 60;
  const offsetY = targetY !== null ? (targetY - clipboard.originY) : 60;

  const pastedNodeIds = [];
  clipboard.nodes.forEach((rawNode, idx) => {
    const newId = `${rawNode.type || "node"}_${baseTs}_p${idx + 1}`;
    idMap.set(rawNode.id, newId);
    const cloned = structuredClone(rawNode);
    cloned.id = newId;
    cloned.x = Math.round((rawNode.x || 0) + offsetX);
    cloned.y = Math.round((rawNode.y || 0) + offsetY);
    targetGraph.nodes.push(cloned);
    pastedNodeIds.push(newId);
  });

  const pastedEdges = [];
  (clipboard.edges || []).forEach((rawEdge, idx) => {
    const fromId = idMap.get(rawEdge.fromNodeId);
    const toId = idMap.get(rawEdge.toNodeId);
    if (!fromId || !toId) return;
    const cloned = structuredClone(rawEdge);
    cloned.id = `edge_${baseTs}_p${idx + 1}`;
    cloned.fromNodeId = fromId;
    cloned.toNodeId = toId;
    targetGraph.edges.push(cloned);
    pastedEdges.push(cloned);
  });

  if (pastedNodeIds.length) {
    targetGraph.selectedNodeId = pastedNodeIds[0];
  }
  return { pastedNodeIds, pastedEdges };
}

export class GraphEfficiencyController {
  constructor(studio) {
    this.studio = studio;
    this.selectedIds = new Set();
    this.marqueeMode = false;
    this.marqueeDrag = null;
    this.multiNodeDrag = null;
    this.groupDrag = null;
    this.clipboard = null;
    this.pasteCount = 0;

    this.canvasEl = studio.getCanvasEl?.();
    this.graphNodesEl = studio.getGraphNodesEl?.();

    this._buildOverlays();
    this._bindEvents();
    this.syncAfterRender();
  }

  _buildOverlays() {
    // 1. Group frames layer rendered directly inside #graphNodes' parent canvas surface (behind nodes)
    this.groupsLayerEl = document.createElement("div");
    this.groupsLayerEl.id = "veGraphGroupsLayer";
    this.groupsLayerEl.className = "ve-graph-groups-layer";
    if (this.canvasEl && this.graphNodesEl) {
      this.canvasEl.insertBefore(this.groupsLayerEl, this.graphNodesEl);
    }

    // 2. Screen-space marquee selection rectangle
    this.marqueeRectEl = document.createElement("div");
    this.marqueeRectEl.id = "veMarqueeRect";
    this.marqueeRectEl.className = "ve-marquee-rect hidden";
    document.body.appendChild(this.marqueeRectEl);

    // 3. Compact batch action toolbar (appears only when >= 2 nodes are selected)
    this.batchBarEl = document.createElement("div");
    this.batchBarEl.id = "veBatchToolbar";
    this.batchBarEl.className = "ve-batch-toolbar hidden";
    this.batchBarEl.innerHTML = `
      <span id="veBatchCount" class="ve-batch-count">0 selected</span>
      <div class="ve-batch-sep"></div>
      <button type="button" class="ve-batch-btn" data-batch-act="align-left" data-wb-i18n="wb.batch.align_left">${wt("wb.batch.align_left")}</button>
      <button type="button" class="ve-batch-btn" data-batch-act="align-top" data-wb-i18n="wb.batch.align_top">${wt("wb.batch.align_top")}</button>
      <button type="button" class="ve-batch-btn" data-batch-act="distribute" data-wb-i18n="wb.batch.distribute">${wt("wb.batch.distribute")}</button>
      <button type="button" class="ve-batch-btn" data-batch-act="group" data-wb-i18n="wb.batch.group">${wt("wb.batch.group")}</button>
      <button type="button" class="ve-batch-btn" data-batch-act="copy" data-wb-i18n="wb.batch.copy">${wt("wb.batch.copy")}</button>
      <button type="button" class="ve-batch-btn is-danger" data-batch-act="delete" data-wb-i18n="wb.batch.delete">${wt("wb.batch.delete")}</button>
    `;
    document.body.appendChild(this.batchBarEl);
    this.batchCountEl = this.batchBarEl.querySelector("#veBatchCount");

    this.marqueeToggleBtn = document.getElementById("canvasMarqueeToggleButton");
    this.addGroupBtn = document.getElementById("canvasAddGroupButton");
  }

  _bindEvents() {
    this.marqueeToggleBtn?.addEventListener("click", () => this.toggleMarqueeMode());
    this.addGroupBtn?.addEventListener("click", () => this.addGroupFrame());

    this.batchBarEl.addEventListener("click", (e) => {
      const btn = e.target.closest("[data-batch-act]");
      if (!btn) return;
      const act = btn.dataset.batchAct;
      if (act === "align-left") this.alignSelected("left");
      else if (act === "align-top") this.alignSelected("top");
      else if (act === "distribute") this.distributeSelected();
      else if (act === "group") this.wrapSelectionInGroup();
      else if (act === "copy") this.copySelection();
      else if (act === "delete") this.deleteSelection();
    });

    // Capture phase on canvas for Shift+Click multi-select, Shift+Drag/Marquee box, and multi-node synchronized drag
    this.canvasEl?.addEventListener("pointerdown", (e) => this._onCanvasPointerDown(e), true);
    window.addEventListener("pointermove", (e) => this._onWindowPointerMove(e));
    window.addEventListener("pointerup", () => this._onWindowPointerUp());

    window.addEventListener("keydown", (e) => this._onKeyDown(e));
  }

  refreshLocale() {
    this.batchBarEl.querySelectorAll("[data-wb-i18n]").forEach((el) => {
      el.textContent = wt(el.dataset.wbI18n);
    });
    this._syncSelectionUi();
  }

  toggleMarqueeMode(force) {
    this.marqueeMode = force !== undefined ? Boolean(force) : !this.marqueeMode;
    this.marqueeToggleBtn?.classList.toggle("is-active", this.marqueeMode);
    this.marqueeToggleBtn?.setAttribute("aria-pressed", `${this.marqueeMode}`);
    this.canvasEl?.classList.toggle("ve-marquee-cursor", this.marqueeMode);
  }

  clearSelection() {
    this.selectedIds.clear();
    this._syncSelectionUi();
  }

  setSelection(ids) {
    this.selectedIds = new Set(ids);
    this._syncSelectionUi();
  }

  _onCanvasPointerDown(e) {
    if (e.button !== 0) return;
    if (e.target.closest(".ve-group-frame")) return;
    if (e.target.closest(".node-port") || e.target.closest("button") || e.target.closest("input")) return;

    const nodeEl = e.target.closest(".graph-node[data-node-id]");
    const graph = this.studio.getActiveGraph?.();
    if (!graph) return;

    if (nodeEl) {
      const nodeId = nodeEl.dataset.nodeId;
      if (e.shiftKey) {
        e.preventDefault();
        e.stopPropagation();
        if (this.selectedIds.size === 0 && graph.selectedNodeId && graph.selectedNodeId !== nodeId) {
          this.selectedIds.add(graph.selectedNodeId);
        }
        if (this.selectedIds.has(nodeId)) {
          this.selectedIds.delete(nodeId);
        } else {
          this.selectedIds.add(nodeId);
        }
        this._syncSelectionUi();
        return;
      }

      // If dragging a node that belongs to a >=2 multi-selection, drag ALL selected nodes together!
      if (this.selectedIds.size >= 2 && this.selectedIds.has(nodeId)) {
        e.stopPropagation();
        const scale = graph.viewport?.scale || 1;
        const startPositions = new Map();
        this.selectedIds.forEach((id) => {
          const n = graph.nodes.find((item) => item.id === id);
          if (n) startPositions.set(id, { x: n.x, y: n.y });
        });
        this.multiNodeDrag = {
          startClientX: e.clientX,
          startClientY: e.clientY,
          scale,
          startPositions,
          moved: false,
        };
        return;
      }

      // Plain click on an unselected node clears multi-select
      if (this.selectedIds.size) {
        this.selectedIds.clear();
        this._syncSelectionUi();
      }
      return;
    }

    // Empty canvas click: start Marquee Box Select if Shift is held OR Marquee mode is toggled ON
    if (e.shiftKey || this.marqueeMode) {
      e.preventDefault();
      e.stopPropagation();
      this.marqueeDrag = {
        startX: e.clientX,
        startY: e.clientY,
        additive: e.shiftKey,
        baseSelection: new Set(this.selectedIds),
      };
      this.marqueeRectEl.style.left = `${e.clientX}px`;
      this.marqueeRectEl.style.top = `${e.clientY}px`;
      this.marqueeRectEl.style.width = "0px";
      this.marqueeRectEl.style.height = "0px";
      this.marqueeRectEl.classList.remove("hidden");
    } else if (this.selectedIds.size) {
      this.selectedIds.clear();
      this._syncSelectionUi();
    }
  }

  _onWindowPointerMove(e) {
    if (this.marqueeDrag) {
      const left = Math.min(this.marqueeDrag.startX, e.clientX);
      const top = Math.min(this.marqueeDrag.startY, e.clientY);
      const width = Math.abs(e.clientX - this.marqueeDrag.startX);
      const height = Math.abs(e.clientY - this.marqueeDrag.startY);
      this.marqueeRectEl.style.left = `${left}px`;
      this.marqueeRectEl.style.top = `${top}px`;
      this.marqueeRectEl.style.width = `${width}px`;
      this.marqueeRectEl.style.height = `${height}px`;

      const nextSet = this.marqueeDrag.additive ? new Set(this.marqueeDrag.baseSelection) : new Set();
      document.querySelectorAll(".graph-node[data-node-id]").forEach((el) => {
        const r = el.getBoundingClientRect();
        const intersects = !(r.right < left || r.left > left + width || r.bottom < top || r.top > top + height);
        if (intersects) {
          nextSet.add(el.dataset.nodeId);
        }
      });
      this.selectedIds = nextSet;
      this._syncSelectionUi();
      return;
    }

    if (this.multiNodeDrag) {
      const graph = this.studio.getActiveGraph?.();
      if (!graph) return;
      const dx = (e.clientX - this.multiNodeDrag.startClientX) / this.multiNodeDrag.scale;
      const dy = (e.clientY - this.multiNodeDrag.startClientY) / this.multiNodeDrag.scale;
      if (Math.abs(dx) > 2 || Math.abs(dy) > 2) this.multiNodeDrag.moved = true;

      this.multiNodeDrag.startPositions.forEach((orig, id) => {
        const node = graph.nodes.find((n) => n.id === id);
        if (!node) return;
        node.x = Math.round(orig.x + dx);
        node.y = Math.round(orig.y + dy);
        const el = document.querySelector(`.graph-node[data-node-id="${CSS.escape(id)}"]`);
        if (el) {
          el.style.left = `${node.x}px`;
          el.style.top = `${node.y}px`;
        }
      });
      this.studio.renderConnections?.();
      return;
    }

    if (this.groupDrag) {
      const graph = this.studio.getActiveGraph?.();
      if (!graph) return;
      const scale = graph.viewport?.scale || 1;
      const dx = (e.clientX - this.groupDrag.startClientX) / scale;
      const dy = (e.clientY - this.groupDrag.startClientY) / scale;
      const group = (graph.groups || []).find((g) => g.id === this.groupDrag.groupId);
      if (!group) return;

      if (this.groupDrag.mode === "move") {
        group.x = Math.round(this.groupDrag.origX + dx);
        group.y = Math.round(this.groupDrag.origY + dy);
        // Move all member nodes captured inside this group frame
        this.groupDrag.memberNodes.forEach((orig, id) => {
          const node = graph.nodes.find((n) => n.id === id);
          if (!node) return;
          node.x = Math.round(orig.x + dx);
          node.y = Math.round(orig.y + dy);
          const el = document.querySelector(`.graph-node[data-node-id="${CSS.escape(id)}"]`);
          if (el) {
            el.style.left = `${node.x}px`;
            el.style.top = `${node.y}px`;
          }
        });
        this.studio.renderConnections?.();
      } else if (this.groupDrag.mode === "resize") {
        group.width = Math.max(220, Math.round(this.groupDrag.origW + dx));
        group.height = Math.max(160, Math.round(this.groupDrag.origH + dy));
      }

      const gEl = this.groupsLayerEl.querySelector(`[data-group-id="${CSS.escape(group.id)}"]`);
      if (gEl) {
        gEl.style.left = `${group.x}px`;
        gEl.style.top = `${group.y}px`;
        gEl.style.width = `${group.width}px`;
        gEl.style.height = `${group.height}px`;
      }
    }
  }

  _onWindowPointerUp() {
    if (this.marqueeDrag) {
      this.marqueeDrag = null;
      this.marqueeRectEl.classList.add("hidden");
      if (this.marqueeMode) {
        this.toggleMarqueeMode(false);
      }
    }
    if (this.multiNodeDrag) {
      const moved = this.multiNodeDrag.moved;
      this.multiNodeDrag = null;
      if (moved) {
        this.studio.saveState?.(`Moved ${this.selectedIds.size} block(s).`);
      }
    }
    if (this.groupDrag) {
      const mode = this.groupDrag.mode;
      this.groupDrag = null;
      this.studio.saveState?.(mode === "move" ? "Moved group frame." : "Resized group frame.");
    }
  }

  _onKeyDown(e) {
    if (window.__renpyStageController?.isDirectorOpen?.()) return;
    const tag = e.target?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || e.target?.isContentEditable) return;

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "c") {
      if (this.copySelection()) {
        e.preventDefault();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "v") {
      if (this.clipboard?.nodes?.length) {
        e.preventDefault();
        this.pasteClipboard();
      }
      return;
    }

    if ((e.key === "Delete" || e.key === "Backspace") && this.selectedIds.size >= 2) {
      e.preventDefault();
      this.deleteSelection();
      return;
    }

    if (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === "v") {
      this.toggleMarqueeMode();
      return;
    }

    if (e.key === "Escape" && (this.selectedIds.size || this.marqueeMode)) {
      this.clearSelection();
      this.toggleMarqueeMode(false);
    }
  }

  copySelection() {
    const graph = this.studio.getActiveGraph?.();
    if (!graph) return false;
    const ids = this.selectedIds.size ? this.selectedIds : (graph.selectedNodeId ? [graph.selectedNodeId] : []);
    const clip = buildSubgraphClipboard(graph, ids);
    if (!clip) return false;
    this.clipboard = clip;
    this.pasteCount = 0;
    this.studio.setStatus?.(`Copied ${clip.nodes.length} block(s) to clipboard (ready to paste in any label).`);
    return true;
  }

  pasteClipboard() {
    const graph = this.studio.getActiveGraph?.();
    if (!graph || !this.clipboard?.nodes?.length) return [];
    this.pasteCount += 1;
    const shift = 48 * this.pasteCount;
    const { pastedNodeIds } = pasteSubgraphIntoGraph(graph, this.clipboard, {
      targetX: this.clipboard.originX + shift,
      targetY: this.clipboard.originY + shift,
    });
    this.selectedIds = new Set(pastedNodeIds);
    this.studio.render?.();
    this.studio.saveState?.(`Pasted ${pastedNodeIds.length} block(s) into "${graph.label}".`);
    return pastedNodeIds;
  }

  alignSelected(axis) {
    const graph = this.studio.getActiveGraph?.();
    if (!graph || this.selectedIds.size < 2) return;
    const nodes = graph.nodes.filter((n) => this.selectedIds.has(n.id));
    if (axis === "left") {
      const minX = Math.min(...nodes.map((n) => n.x));
      nodes.forEach((n) => { n.x = minX; });
    } else if (axis === "top") {
      const minY = Math.min(...nodes.map((n) => n.y));
      nodes.forEach((n) => { n.y = minY; });
    }
    this.studio.render?.();
    this.studio.saveState?.(`Aligned ${nodes.length} blocks.`);
  }

  distributeSelected() {
    const graph = this.studio.getActiveGraph?.();
    if (!graph || this.selectedIds.size < 3) return;
    const nodes = graph.nodes.filter((n) => this.selectedIds.has(n.id)).sort((a, b) => a.x - b.x);
    const minX = nodes[0].x;
    const maxX = nodes[nodes.length - 1].x;
    const step = (maxX - minX) / (nodes.length - 1);
    nodes.forEach((n, idx) => { n.x = Math.round(minX + step * idx); });
    this.studio.render?.();
    this.studio.saveState?.(`Distributed ${nodes.length} blocks horizontally.`);
  }

  deleteSelection() {
    const ids = Array.from(this.selectedIds);
    if (!ids.length) return;
    this.selectedIds.clear();
    this.studio.deleteNodesByIds?.(ids);
    this._syncSelectionUi();
  }

  wrapSelectionInGroup() {
    const graph = this.studio.getActiveGraph?.();
    if (!graph || !this.selectedIds.size) {
      this.addGroupFrame();
      return;
    }
    const nodes = graph.nodes.filter((n) => this.selectedIds.has(n.id));
    if (!nodes.length) return;
    const pad = 42;
    const minX = Math.min(...nodes.map((n) => n.x)) - pad;
    const minY = Math.min(...nodes.map((n) => n.y)) - pad - 24;
    const maxX = Math.max(...nodes.map((n) => n.x + 250)) + pad;
    const maxY = Math.max(...nodes.map((n) => n.y + 130)) + pad;
    this.addGroupFrame({ x: minX, y: minY, width: Math.max(260, maxX - minX), height: Math.max(180, maxY - minY) });
  }

  addGroupFrame(bounds = null) {
    const graph = this.studio.getActiveGraph?.();
    if (!graph) return null;
    if (!Array.isArray(graph.groups)) graph.groups = [];
    const rect = this.canvasEl?.getBoundingClientRect();
    const center = rect
      ? this.studio.getGraphWorldPointFromClient(rect.left + rect.width * 0.45, rect.top + rect.height * 0.4)
      : { x: 120, y: 120 };

    const group = {
      id: `group_${Date.now()}_${graph.groups.length + 1}`,
      title: `Section ${graph.groups.length + 1}`,
      color: GROUP_COLORS[graph.groups.length % GROUP_COLORS.length].id,
      x: bounds ? Math.round(bounds.x) : Math.round(center.x - 220),
      y: bounds ? Math.round(bounds.y) : Math.round(center.y - 130),
      width: bounds ? Math.round(bounds.width) : 480,
      height: bounds ? Math.round(bounds.height) : 280,
    };
    graph.groups.push(group);
    this.renderGroups();
    this.studio.saveState?.(`Added group frame "${group.title}".`);
    return group;
  }

  _syncSelectionUi() {
    document.querySelectorAll(".graph-node[data-node-id]").forEach((el) => {
      el.classList.toggle("is-multi-selected", this.selectedIds.has(el.dataset.nodeId));
    });
    const count = this.selectedIds.size;
    if (count >= 2) {
      this.batchCountEl.textContent = wt("wb.batch.selected", { count });
      this.batchBarEl.classList.remove("hidden");
    } else {
      this.batchBarEl.classList.add("hidden");
    }
  }

  syncAfterRender() {
    this.syncViewportTransform();
    this.renderGroups();
    this._syncSelectionUi();
  }

  syncViewportTransform() {
    const graph = this.studio.getActiveGraph?.();
    if (!graph || !this.groupsLayerEl) return;
    const vx = graph.viewport?.x || 0;
    const vy = graph.viewport?.y || 0;
    const scale = graph.viewport?.scale || 1;
    this.groupsLayerEl.style.transform = `translate(${vx}px, ${vy}px) scale(${scale})`;
  }

  renderGroups() {
    const graph = this.studio.getActiveGraph?.();
    if (!graph || !this.groupsLayerEl) return;
    this.syncViewportTransform();
    const groups = Array.isArray(graph.groups) ? graph.groups : [];

    this.groupsLayerEl.innerHTML = groups.map((g) => {
      const palette = GROUP_COLORS.find((c) => c.id === g.color) || GROUP_COLORS[0];
      return `
        <div class="ve-group-frame" data-group-id="${esc(g.id)}" style="left:${g.x}px;top:${g.y}px;width:${g.width}px;height:${g.height}px;background:${palette.bg};border-color:${palette.border};">
          <div class="ve-group-head" data-group-drag="${esc(g.id)}">
            <input type="text" class="ve-group-title" value="${esc(g.title)}" data-group-title="${esc(g.id)}" />
            <div class="ve-group-actions">
              <button type="button" class="ve-group-btn" data-group-cycle-color="${esc(g.id)}" title="Tint">●</button>
              <button type="button" class="ve-group-btn" data-group-delete="${esc(g.id)}" title="Delete">×</button>
            </div>
          </div>
          <div class="ve-group-resize" data-group-resize="${esc(g.id)}"></div>
        </div>
      `;
    }).join("");

    this.groupsLayerEl.querySelectorAll("[data-group-title]").forEach((input) => {
      input.addEventListener("pointerdown", (e) => e.stopPropagation());
      input.addEventListener("change", () => {
        const g = groups.find((item) => item.id === input.dataset.groupTitle);
        if (g) {
          g.title = input.value.trim() || "Group";
          this.studio.saveState?.(`Renamed group to "${g.title}".`);
        }
      });
    });

    this.groupsLayerEl.querySelectorAll("[data-group-cycle-color]").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => e.stopPropagation());
      btn.addEventListener("click", () => {
        const g = groups.find((item) => item.id === btn.dataset.groupCycleColor);
        if (!g) return;
        const idx = GROUP_COLORS.findIndex((c) => c.id === g.color);
        g.color = GROUP_COLORS[(idx + 1) % GROUP_COLORS.length].id;
        this.renderGroups();
        this.studio.saveState?.("Updated group tint.");
      });
    });

    this.groupsLayerEl.querySelectorAll("[data-group-delete]").forEach((btn) => {
      btn.addEventListener("pointerdown", (e) => e.stopPropagation());
      btn.addEventListener("click", () => {
        graph.groups = groups.filter((item) => item.id !== btn.dataset.groupDelete);
        this.renderGroups();
        this.studio.saveState?.("Removed group frame.");
      });
    });

    this.groupsLayerEl.querySelectorAll("[data-group-drag]").forEach((head) => {
      head.addEventListener("pointerdown", (e) => {
        if (e.target.closest("input") || e.target.closest("button")) return;
        e.stopPropagation();
        const g = groups.find((item) => item.id === head.dataset.groupDrag);
        if (!g) return;
        // Capture all nodes whose centers lie inside this group frame
        const memberNodes = new Map();
        graph.nodes.forEach((n) => {
          const cx = n.x + 110;
          const cy = n.y + 45;
          if (cx >= g.x && cx <= g.x + g.width && cy >= g.y && cy <= g.y + g.height) {
            memberNodes.set(n.id, { x: n.x, y: n.y });
          }
        });
        this.groupDrag = {
          mode: "move",
          groupId: g.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origX: g.x,
          origY: g.y,
          memberNodes,
        };
      });
    });

    this.groupsLayerEl.querySelectorAll("[data-group-resize]").forEach((grip) => {
      grip.addEventListener("pointerdown", (e) => {
        e.stopPropagation();
        const g = groups.find((item) => item.id === grip.dataset.groupResize);
        if (!g) return;
        this.groupDrag = {
          mode: "resize",
          groupId: g.id,
          startClientX: e.clientX,
          startClientY: e.clientY,
          origW: g.width,
          origH: g.height,
        };
      });
    });
  }
}
