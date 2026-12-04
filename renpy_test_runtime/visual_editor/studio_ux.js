/* Ren'Py Visual Editor — Studio UX, Motion & Precision Canvas Controller */
(function () {
  const studio = window.__renpyStudio;
  const i18n = window.visualEditorI18n;
  if (!studio) {
    return;
  }

  const t = (key, vars = {}) => (i18n?.t ? i18n.t(key, vars) : key);
  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const prefersReducedMotion = () => reducedMotionQuery.matches;

  /* ========================================================================
     DOM References
     ======================================================================== */
  const studioTopbarEl = document.getElementById("studioTopbar");
  const studioGraphSelect = document.getElementById("studioGraphSelect");
  const studioUndoButton = document.getElementById("studioUndoButton");
  const studioRedoButton = document.getElementById("studioRedoButton");
  const studioCommandButton = document.getElementById("studioCommandButton");
  const studioGuiEditorButton = document.getElementById("studioGuiEditorButton");
  const studioQuickSaveButton = document.getElementById("studioQuickSaveButton");
  const studioQuickExportButton = document.getElementById("studioQuickExportButton");
  const studioLocaleSelect = document.getElementById("studioLocaleSelect");
  const studioShortcutsButton = document.getElementById("studioShortcutsButton");
  const railGuiEditorButton = document.getElementById("railGuiEditorButton");
  const railActiveIndicator = document.getElementById("railActiveIndicator");
  const railTooltip = document.getElementById("railTooltip");
  const railContainer = document.getElementById("sidebarCollapsedRail");
  const mobileDrawerScrim = document.getElementById("mobileDrawerScrim");

  const viewportBarEl = document.getElementById("canvasViewportBar");
  const zoomOutBtn = document.getElementById("canvasZoomOutButton");
  const zoomResetBtn = document.getElementById("canvasZoomResetButton");
  const zoomInBtn = document.getElementById("canvasZoomInButton");
  const fitViewBtn = document.getElementById("canvasFitViewButton");
  const autoLayoutBtn = document.getElementById("canvasAutoLayoutButton");
  const snapToggleBtn = document.getElementById("canvasSnapToggleButton");
  const minimapToggleBtn = document.getElementById("canvasMinimapToggleButton");
  const canvasBlocksBadge = document.getElementById("canvasBlocksBadge");

  const minimapEl = document.getElementById("canvasMinimap");
  const minimapCountEl = document.getElementById("canvasMinimapCount");
  const minimapCanvas = document.getElementById("canvasMinimapCanvas");

  const inspectorCloseBtn = document.getElementById("inspectorCloseButton");
  const inspectorNodePill = document.getElementById("inspectorNodePill");
  const inspectorNodePillLabel = document.getElementById("inspectorNodePillLabel");

  const contextDuplicateBtn = document.getElementById("contextDuplicateButton");
  const contextDisconnectBtn = document.getElementById("contextDisconnectButton");

  const toastStackEl = document.getElementById("studioToastStack");

  const paletteBackdrop = document.getElementById("studioPaletteBackdrop");
  const paletteInput = document.getElementById("studioPaletteInput");
  const paletteListEl = document.getElementById("studioPaletteList");

  const shortcutsBackdrop = document.getElementById("studioShortcutsBackdrop");
  const shortcutsCloseBtn = document.getElementById("studioShortcutsCloseButton");

  const canvasEl = studio.getCanvasEl();
  const graphNodesEl = studio.getGraphNodesEl();

  /* ========================================================================
     1. Floating Toast Stack (Sonner-Inspired)
     ======================================================================== */
  let lastToastText = "";
  let lastToastTime = 0;

  function detectToastTone(message) {
    const lower = `${message || ""}`.toLowerCase();
    if (/error|fail|cannot|invalid|unable|错误|失败|无法|失敗|無法/.test(lower)) {
      return "bad";
    }
    if (/warn|already|missing|offline|警告|已经|缺少|離線|离线/.test(lower)) {
      return "warn";
    }
    if (/saved|exported|connected|added|duplicated|tidied|undid|redid|copied|保存|导出|匯出|已添加|已复制|已複製|已整理|已撤销|已復原|已重做/.test(lower)) {
      return "good";
    }
    return "info";
  }

  function showToast(message, tone = null) {
    if (!toastStackEl || !message) {
      return;
    }

    const clean = `${message}`.trim();
    if (!clean) {
      return;
    }

    // Suppress noisy high-frequency zoom messages & ready boilerplate
    if (/canvas zoom set to|画布缩放|畫布縮放|visual editor.*ready|编辑器.*就绪|編輯器.*就緒/i.test(clean)) {
      return;
    }

    const now = Date.now();
    if (clean === lastToastText && now - lastToastTime < 500) {
      return;
    }
    lastToastText = clean;
    lastToastTime = now;

    // Cap visible toasts to 3
    while (toastStackEl.children.length >= 3) {
      toastStackEl.firstElementChild?.remove();
    }

    const toast = document.createElement("div");
    toast.className = "studio-toast is-entering";
    toast.dataset.tone = tone || detectToastTone(clean);
    toast.textContent = clean;
    toastStackEl.appendChild(toast);

    requestAnimationFrame(() => {
      toast.classList.remove("is-entering");
    });

    let remaining = 2600;
    let startedAt = Date.now();
    let timerId = null;

    const dismiss = () => {
      if (!toast.isConnected) {
        return;
      }
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 170);
    };

    const schedule = () => {
      startedAt = Date.now();
      timerId = window.setTimeout(dismiss, remaining);
    };

    toast.addEventListener("mouseenter", () => {
      if (timerId) {
        window.clearTimeout(timerId);
        timerId = null;
        remaining = Math.max(600, remaining - (Date.now() - startedAt));
      }
    });

    toast.addEventListener("mouseleave", schedule);
    toast.addEventListener("click", dismiss);
    schedule();
  }

  /* ========================================================================
     2. Undo / Redo Snapshot Stack
     ======================================================================== */
  const MAX_HISTORY = 60;
  let historyStack = [];
  let historyIndex = -1;
  let isApplyingHistory = false;
  let lastSnapshotTime = 0;

  function serializeState() {
    try {
      return JSON.stringify(studio.getState());
    } catch {
      return "";
    }
  }

  function syncHistoryButtons() {
    if (studioUndoButton) {
      studioUndoButton.disabled = historyIndex <= 0;
    }
    if (studioRedoButton) {
      studioRedoButton.disabled = historyIndex < 0 || historyIndex >= historyStack.length - 1;
    }
  }

  function recordSnapshot(forceNew = false) {
    if (isApplyingHistory) {
      return;
    }
    const serialized = serializeState();
    if (!serialized) {
      return;
    }
    if (historyIndex >= 0 && historyStack[historyIndex] === serialized) {
      return;
    }

    const now = Date.now();
    // Coalesce rapid typing edits into one undo step
    if (!forceNew && historyIndex > 0 && now - lastSnapshotTime < 450) {
      historyStack[historyIndex] = serialized;
      lastSnapshotTime = now;
      syncHistoryButtons();
      return;
    }

    if (historyIndex < historyStack.length - 1) {
      historyStack = historyStack.slice(0, historyIndex + 1);
    }
    historyStack.push(serialized);
    if (historyStack.length > MAX_HISTORY) {
      historyStack.shift();
    }
    historyIndex = historyStack.length - 1;
    lastSnapshotTime = now;
    syncHistoryButtons();
  }

  function applyHistoryAt(nextIndex, messageKey) {
    if (nextIndex < 0 || nextIndex >= historyStack.length) {
      return;
    }
    isApplyingHistory = true;
    try {
      historyIndex = nextIndex;
      const parsed = JSON.parse(historyStack[historyIndex]);
      studio.replaceState(parsed, t(messageKey));
    } finally {
      isApplyingHistory = false;
      syncHistoryButtons();
    }
  }

  function performUndo() {
    if (historyIndex <= 0) {
      return;
    }
    applyHistoryAt(historyIndex - 1, "studio.toast.undone");
  }

  function performRedo() {
    if (historyIndex >= historyStack.length - 1) {
      return;
    }
    applyHistoryAt(historyIndex + 1, "studio.toast.redone");
  }

  /* ========================================================================
     3. Safe Canvas Corridor, Centered Floating HUD & Smooth Camera Glide
     ======================================================================== */
  let cameraAnimFrame = null;

  function getSafeCanvasInsets() {
    const isDesktop = window.innerWidth > 900;
    const panels = studio.getPanelStates();
    const railWidth = window.innerWidth <= 640 ? 46 : 52;
    const sidebarWidth = window.innerWidth <= 900 ? 310 : 344;
    const inspectorWidth = window.innerWidth <= 900 ? 300 : 326;

    const left = isDesktop && panels.sidebarOpen
      ? railWidth + sidebarWidth + 32
      : railWidth + 20;
    const right = isDesktop && panels.inspectorOpen
      ? inspectorWidth + 28
      : 20;
    const top = 74;
    const bottom = 72;

    return { left, right, top, bottom };
  }

  function syncHudCorridorPosition() {
    const isDesktop = window.innerWidth > 900;
    const panels = studio.getPanelStates();

    if (minimapEl) {
      minimapEl.classList.toggle("is-offset-for-sidebar", isDesktop && panels.sidebarOpen);
    }

    if (mobileDrawerScrim) {
      const showScrim = !isDesktop && (panels.sidebarOpen || panels.inspectorOpen);
      mobileDrawerScrim.classList.toggle("is-visible", showScrim);
    }

    if (!isDesktop) {
      if (viewportBarEl) {
        viewportBarEl.style.left = "";
      }
      return;
    }

    const insets = getSafeCanvasInsets();
    const corridorCenterX = insets.left + Math.max(0, window.innerWidth - insets.left - insets.right) / 2;

    if (viewportBarEl) {
      const halfBottom = (viewportBarEl.offsetWidth || 260) / 2;
      const fabClearance = 66;
      const minCenter = insets.left + halfBottom;
      const maxCenter = window.innerWidth - insets.right - fabClearance - halfBottom;
      const clampedX = minCenter <= maxCenter
        ? Math.min(maxCenter, Math.max(minCenter, corridorCenterX))
        : Math.max(52 + 12 + halfBottom, maxCenter);
      viewportBarEl.style.left = `${Math.round(clampedX)}px`;
    }
  }

  function animateViewportTo(targetX, targetY, targetScale, animate = true) {
    const graph = studio.getActiveGraph();
    if (!graph) {
      return;
    }

    if (cameraAnimFrame) {
      cancelAnimationFrame(cameraAnimFrame);
      cameraAnimFrame = null;
    }

    const clampedScale = studio.clampScale(targetScale);

    if (!animate || prefersReducedMotion()) {
      graph.viewport.x = targetX;
      graph.viewport.y = targetY;
      graph.viewport.scale = clampedScale;
      studio.renderViewport();
      return;
    }

    const startX = graph.viewport.x;
    const startY = graph.viewport.y;
    const startScale = graph.viewport.scale;
    const duration = 280;
    const startTime = performance.now();

    function step(now) {
      const rawT = Math.min(1, (now - startTime) / duration);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - rawT, 3);
      graph.viewport.x = startX + (targetX - startX) * eased;
      graph.viewport.y = startY + (targetY - startY) * eased;
      graph.viewport.scale = startScale + (clampedScale - startScale) * eased;
      studio.renderViewport();

      if (rawT < 1) {
        cameraAnimFrame = requestAnimationFrame(step);
      } else {
        cameraAnimFrame = null;
      }
    }

    cameraAnimFrame = requestAnimationFrame(step);
  }

  function getGraphWorldBounds(graph) {
    if (!graph || !graph.nodes.length) {
      return null;
    }
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;

    graph.nodes.forEach((node) => {
      const el = graphNodesEl.querySelector(`.graph-node[data-node-id="${CSS.escape(node.id)}"]`);
      const w = el ? el.offsetWidth : (node.type === "menu" ? 262 : node.type === "condition" ? 274 : 238);
      const h = el ? el.offsetHeight : 112;
      minX = Math.min(minX, node.x);
      minY = Math.min(minY, node.y);
      maxX = Math.max(maxX, node.x + w);
      maxY = Math.max(maxY, node.y + h);
    });

    return { minX, minY, maxX, maxY, width: maxX - minX, height: maxY - minY };
  }

  function fitGraphToView(animate = true) {
    const graph = studio.getActiveGraph();
    const bounds = getGraphWorldBounds(graph);
    if (!graph || !bounds) {
      return;
    }

    const rect = canvasEl.getBoundingClientRect();
    const insets = getSafeCanvasInsets();
    const availW = Math.max(200, rect.width - insets.left - insets.right - 48);
    const availH = Math.max(160, rect.height - insets.top - insets.bottom - 48);

    const fitScale = studio.clampScale(Math.min(1.05, availW / Math.max(1, bounds.width), availH / Math.max(1, bounds.height)));
    const centerX = bounds.minX + bounds.width / 2;
    const centerY = bounds.minY + bounds.height / 2;

    const targetScreenX = insets.left + (rect.width - insets.left - insets.right) / 2;
    const targetScreenY = insets.top + (rect.height - insets.top - insets.bottom) / 2;

    const targetX = targetScreenX - centerX * fitScale;
    const targetY = targetScreenY - centerY * fitScale;

    animateViewportTo(targetX, targetY, fitScale, animate);
  }

  function focusNodeInView(nodeId, animate = true) {
    const graph = studio.getActiveGraph();
    const node = graph?.nodes.find((n) => n.id === nodeId);
    if (!graph || !node) {
      return;
    }

    const el = graphNodesEl.querySelector(`.graph-node[data-node-id="${CSS.escape(node.id)}"]`);
    const w = el ? el.offsetWidth : 238;
    const h = el ? el.offsetHeight : 112;
    const rect = canvasEl.getBoundingClientRect();
    const insets = getSafeCanvasInsets();

    const scale = Math.max(0.85, Math.min(1.1, graph.viewport.scale));
    const targetScreenX = insets.left + (rect.width - insets.left - insets.right) / 2;
    const targetScreenY = insets.top + (rect.height - insets.top - insets.bottom) / 2;

    animateViewportTo(
      targetScreenX - (node.x + w / 2) * scale,
      targetScreenY - (node.y + h / 2) * scale,
      scale,
      animate,
    );
  }

  function getVisibleCanvasCenterWorld() {
    const graph = studio.getActiveGraph();
    const rect = canvasEl.getBoundingClientRect();
    const insets = getSafeCanvasInsets();
    const screenX = insets.left + (rect.width - insets.left - insets.right) / 2;
    const screenY = insets.top + (rect.height - insets.top - insets.bottom) / 2;
    const vp = graph?.viewport || { x: 0, y: 0, scale: 1 };
    return {
      x: (screenX - vp.x) / vp.scale - 119,
      y: (screenY - vp.y) / vp.scale - 54,
    };
  }

  /* ========================================================================
     4. Topological Tidy Auto-Layout (BFS Layering from Start Node)
     ======================================================================== */
  function tidyGraphLayout() {
    const graph = studio.getActiveGraph();
    if (!graph || !graph.nodes.length) {
      return;
    }

    const outgoing = new Map();
    graph.nodes.forEach((n) => outgoing.set(n.id, []));
    graph.edges.forEach((edge) => {
      if (outgoing.has(edge.fromNodeId)) {
        outgoing.get(edge.fromNodeId).push(edge.toNodeId);
      }
    });

    const layerById = new Map();
    const visited = new Set();
    const queue = [];

    const startNode = graph.nodes.find((n) => n.type === "start") || graph.nodes[0];
    if (startNode) {
      queue.push({ id: startNode.id, layer: 0 });
      visited.add(startNode.id);
    }

    while (queue.length) {
      const { id, layer } = queue.shift();
      layerById.set(id, Math.max(layerById.get(id) ?? 0, layer));
      (outgoing.get(id) || []).forEach((targetId) => {
        if (!visited.has(targetId)) {
          visited.add(targetId);
          queue.push({ id: targetId, layer: layer + 1 });
        }
      });
    }

    // Place disconnected nodes cleanly after connected layers
    let maxLayer = 0;
    layerById.forEach((l) => {
      if (l > maxLayer) maxLayer = l;
    });
    graph.nodes.forEach((n) => {
      if (!layerById.has(n.id)) {
        layerById.set(n.id, maxLayer + 1);
      }
    });

    const columns = new Map();
    graph.nodes.forEach((node) => {
      const col = layerById.get(node.id) ?? 0;
      if (!columns.has(col)) {
        columns.set(col, []);
      }
      columns.get(col).push(node);
    });

    const colSpacing = 320;
    const rowSpacing = 168;
    const originX = 64;
    const originY = 120;

    Array.from(columns.keys())
      .sort((a, b) => a - b)
      .forEach((colIdx) => {
        const colNodes = columns.get(colIdx);
        const totalHeight = (colNodes.length - 1) * rowSpacing;
        colNodes.forEach((node, rowIdx) => {
          node.x = Math.round(originX + colIdx * colSpacing);
          node.y = Math.round(originY + rowIdx * rowSpacing - totalHeight / 2);
        });
      });

    studio.render();
    studio.saveState(t("studio.toast.layout_applied"));
    fitGraphToView(true);
  }

  /* ========================================================================
     5. Duplicate Block & Disconnect Wires
     ======================================================================== */
  function duplicateNodeById(nodeId) {
    const graph = studio.getActiveGraph();
    const source = graph?.nodes.find((n) => n.id === nodeId);
    if (!graph || !source || source.type === "start") {
      return;
    }

    const cloned = structuredClone(source);
    cloned.id = `${source.type}_${Date.now()}`;
    cloned.x = (source.x || 0) + 40;
    cloned.y = (source.y || 0) + 40;

    graph.nodes.push(cloned);
    graph.selectedNodeId = cloned.id;
    studio.setContextMenuState(false);
    studio.render();
    studio.setInspectorState(true);
    studio.saveState(t("studio.toast.duplicated", { title: studio.getNodeDisplay(cloned).title }));
  }

  function disconnectNodeById(nodeId) {
    const graph = studio.getActiveGraph();
    const target = graph?.nodes.find((n) => n.id === nodeId);
    if (!graph || !target) {
      return;
    }

    const beforeCount = graph.edges.length;
    graph.edges = graph.edges.filter((edge) => edge.fromNodeId !== nodeId && edge.toNodeId !== nodeId);
    studio.setContextMenuState(false);

    if (graph.edges.length !== beforeCount) {
      studio.renderConnections();
      studio.saveState(t("studio.toast.disconnected", { title: studio.getNodeDisplay(target).title }));
    }
  }

  /* ========================================================================
     6. Interactive Wire Hover Hit-Testing & Click-to-Disconnect
     ======================================================================== */
  function cubicBezierPoint(tVal, p0, p1, p2, p3) {
    const mt = 1 - tVal;
    const mt2 = mt * mt;
    const t2 = tVal * tVal;
    return {
      x: mt2 * mt * p0.x + 3 * mt2 * tVal * p1.x + 3 * mt * t2 * p2.x + t2 * tVal * p3.x,
      y: mt2 * mt * p0.y + 3 * mt2 * tVal * p1.y + 3 * mt * t2 * p2.y + t2 * tVal * p3.y,
    };
  }

  function findEdgeAtCanvasPoint(canvasX, canvasY) {
    const graph = studio.getActiveGraph();
    if (!graph || !graph.edges.length) {
      return null;
    }

    const hitRadiusSq = 10 * 10;
    let closestId = null;
    let closestDistSq = hitRadiusSq;

    for (const edge of graph.edges) {
      const start = studio.getNodePortCanvasPosition(edge.fromNodeId, "output", graph, {
        portId: edge.fromPortId || "output",
      });
      const end = studio.getNodePortCanvasPosition(edge.toNodeId, "input", graph);
      if (!start || !end) {
        continue;
      }

      const path = studio.createConnectionPath(start.x, start.y, end.x, end.y);
      const cp1 = { x: path.cp1X, y: path.cp1Y };
      const cp2 = { x: path.cp2X, y: path.cp2Y };

      for (let step = 1; step <= 20; step += 1) {
        const pt = cubicBezierPoint(step / 21, start, cp1, cp2, end);
        const dx = pt.x - canvasX;
        const dy = pt.y - canvasY;
        const distSq = dx * dx + dy * dy;
        if (distSq < closestDistSq) {
          closestDistSq = distSq;
          closestId = edge.id;
        }
      }
    }

    return closestId;
  }

  canvasEl.addEventListener("pointermove", (event) => {
    if (event.buttons !== 0 || event.target.closest(".graph-node")) {
      if (studio.getHoveredEdgeId()) {
        studio.setHoveredEdgeId(null);
        canvasEl.classList.remove("is-edge-hover");
      }
      return;
    }

    const rect = canvasEl.getBoundingClientRect();
    const hitEdgeId = findEdgeAtCanvasPoint(event.clientX - rect.left, event.clientY - rect.top);
    studio.setHoveredEdgeId(hitEdgeId);
    canvasEl.classList.toggle("is-edge-hover", Boolean(hitEdgeId));
  });

  canvasEl.addEventListener("pointerleave", () => {
    if (studio.getHoveredEdgeId()) {
      studio.setHoveredEdgeId(null);
      canvasEl.classList.remove("is-edge-hover");
    }
  });

  canvasEl.addEventListener("click", (event) => {
    if (event.target.closest(".graph-node") || studio.wasRecentPanDrag?.()) {
      return;
    }
    const edgeId = studio.getHoveredEdgeId();
    if (!edgeId) {
      return;
    }
    const graph = studio.getActiveGraph();
    if (!graph) {
      return;
    }
    graph.edges = graph.edges.filter((edge) => edge.id !== edgeId);
    studio.setHoveredEdgeId(null);
    canvasEl.classList.remove("is-edge-hover");
    studio.renderConnections();
    studio.saveState(t("studio.toast.edge_removed"));
  });

  // Double-click empty canvas opens Command Palette directly to add block at cursor
  let pendingAddWorldPoint = null;
  canvasEl.addEventListener("dblclick", (event) => {
    if (event.target.closest(".graph-node")) {
      return;
    }
    const graph = studio.getActiveGraph();
    if (!graph) {
      return;
    }
    const rect = canvasEl.getBoundingClientRect();
    pendingAddWorldPoint = {
      x: (event.clientX - rect.left - graph.viewport.x) / graph.viewport.scale - 119,
      y: (event.clientY - rect.top - graph.viewport.y) / graph.viewport.scale - 54,
    };
    openPalette("");
  });

  /* ========================================================================
     7. Animated Left Rail Indicator & Instant-Subsequent Tooltips
     ======================================================================== */
  let tooltipTimer = null;
  let tooltipSessionWarm = false;
  let tooltipCooldownTimer = null;

  function syncRailIndicator() {
    if (!railActiveIndicator || !railContainer) {
      return;
    }
    const activeBtn = railContainer.querySelector(".collapsed-rail-button.is-active");
    if (!activeBtn) {
      railActiveIndicator.classList.remove("is-visible");
      return;
    }
    const offsetTop = activeBtn.offsetTop + (activeBtn.offsetHeight - 22) / 2;
    railActiveIndicator.style.transform = `translate3d(0, ${Math.round(offsetTop)}px, 0)`;
    railActiveIndicator.classList.add("is-visible");
  }

  function showRailTooltip(btn) {
    if (!railTooltip || window.innerWidth <= 640) {
      return;
    }
    const label = btn.getAttribute("data-tooltip") || btn.getAttribute("title") || btn.getAttribute("aria-label");
    if (!label) {
      return;
    }
    // Suppress native browser title tooltip while hovering so only our crisp tooltip shows
    if (btn.hasAttribute("title")) {
      btn.setAttribute("data-tooltip", btn.getAttribute("title"));
      btn.removeAttribute("title");
    }

    const rect = btn.getBoundingClientRect();
    railTooltip.textContent = label;
    railTooltip.style.left = `${Math.round(rect.right + 10)}px`;
    railTooltip.style.top = `${Math.round(rect.top + rect.height / 2)}px`;
    railTooltip.dataset.instant = tooltipSessionWarm ? "true" : "false";
    railTooltip.classList.add("is-visible");
    railTooltip.setAttribute("aria-hidden", "false");
    tooltipSessionWarm = true;
  }

  function hideRailTooltip() {
    if (tooltipTimer) {
      window.clearTimeout(tooltipTimer);
      tooltipTimer = null;
    }
    if (!railTooltip) {
      return;
    }
    railTooltip.classList.remove("is-visible");
    railTooltip.setAttribute("aria-hidden", "true");
    if (tooltipCooldownTimer) {
      window.clearTimeout(tooltipCooldownTimer);
    }
    tooltipCooldownTimer = window.setTimeout(() => {
      tooltipSessionWarm = false;
    }, 320);
  }

  if (railContainer) {
    railContainer.querySelectorAll("button").forEach((btn) => {
      btn.addEventListener("mouseenter", () => {
        if (tooltipCooldownTimer) {
          window.clearTimeout(tooltipCooldownTimer);
          tooltipCooldownTimer = null;
        }
        if (tooltipTimer) {
          window.clearTimeout(tooltipTimer);
        }
        if (tooltipSessionWarm) {
          showRailTooltip(btn);
        } else {
          tooltipTimer = window.setTimeout(() => showRailTooltip(btn), 240);
        }
      });
      btn.addEventListener("mouseleave", hideRailTooltip);
      btn.addEventListener("pointerdown", hideRailTooltip);
    });
  }

  /* ========================================================================
     8. Live Collapsible Minimap
     ======================================================================== */
  let minimapVisible = false;
  let minimapTransform = null;

  function renderMinimap() {
    if (!minimapVisible || !minimapCanvas) {
      return;
    }
    const graph = studio.getActiveGraph();
    const ctx = minimapCanvas.getContext("2d");
    if (!ctx || !graph) {
      return;
    }

    const w = minimapCanvas.width;
    const h = minimapCanvas.height;
    ctx.clearRect(0, 0, w, h);

    if (minimapCountEl) {
      minimapCountEl.textContent = `${graph.nodes.length}`;
    }

    const bounds = getGraphWorldBounds(graph) || { minX: 0, minY: 0, maxX: 600, maxY: 400, width: 600, height: 400 };
    const pad = 120;
    const worldMinX = bounds.minX - pad;
    const worldMinY = bounds.minY - pad;
    const worldW = Math.max(480, bounds.width + pad * 2);
    const worldH = Math.max(300, bounds.height + pad * 2);

    const scale = Math.min((w - 16) / worldW, (h - 16) / worldH);
    const offsetX = (w - worldW * scale) / 2 - worldMinX * scale;
    const offsetY = (h - worldH * scale) / 2 - worldMinY * scale;

    minimapTransform = { scale, offsetX, offsetY };

    // Edges
    ctx.strokeStyle = document.documentElement.dataset.theme === "dark"
      ? "rgba(182, 194, 214, 0.35)"
      : "rgba(51, 65, 85, 0.34)";
    ctx.lineWidth = 1.5;
    graph.edges.forEach((edge) => {
      const a = graph.nodes.find((n) => n.id === edge.fromNodeId);
      const b = graph.nodes.find((n) => n.id === edge.toNodeId);
      if (!a || !b) return;
      ctx.beginPath();
      ctx.moveTo((a.x + 115) * scale + offsetX, (a.y + 45) * scale + offsetY);
      ctx.lineTo((b.x + 115) * scale + offsetX, (b.y + 45) * scale + offsetY);
      ctx.stroke();
    });

    // Nodes
    graph.nodes.forEach((node) => {
      const nx = node.x * scale + offsetX;
      const ny = node.y * scale + offsetY;
      const nw = Math.max(10, 238 * scale);
      const nh = Math.max(6, 100 * scale);
      const accent = studio.getNodeTypeAccent(node.type);

      ctx.fillStyle = node.id === graph.selectedNodeId ? accent : `${accent}99`;
      ctx.beginPath();
      ctx.roundRect(nx, ny, nw, nh, 3);
      ctx.fill();
    });

    // Current viewport box
    const rect = canvasEl.getBoundingClientRect();
    const vp = graph.viewport || { x: 0, y: 0, scale: 1 };
    const viewLeft = (-vp.x / vp.scale) * scale + offsetX;
    const viewTop = (-vp.y / vp.scale) * scale + offsetY;
    const viewW = (rect.width / vp.scale) * scale;
    const viewH = (rect.height / vp.scale) * scale;

    ctx.strokeStyle = "rgba(242, 109, 91, 0.85)";
    ctx.fillStyle = "rgba(242, 109, 91, 0.08)";
    ctx.lineWidth = 1.5;
    ctx.fillRect(viewLeft, viewTop, viewW, viewH);
    ctx.strokeRect(viewLeft, viewTop, viewW, viewH);
  }

  function panFromMinimapPointer(event) {
    if (!minimapTransform || !minimapCanvas) {
      return;
    }
    const graph = studio.getActiveGraph();
    if (!graph) {
      return;
    }
    const canvasRect = minimapCanvas.getBoundingClientRect();
    const px = ((event.clientX - canvasRect.left) / canvasRect.width) * minimapCanvas.width;
    const py = ((event.clientY - canvasRect.top) / canvasRect.height) * minimapCanvas.height;

    const worldX = (px - minimapTransform.offsetX) / minimapTransform.scale;
    const worldY = (py - minimapTransform.offsetY) / minimapTransform.scale;

    const mainRect = canvasEl.getBoundingClientRect();
    graph.viewport.x = mainRect.width / 2 - worldX * graph.viewport.scale;
    graph.viewport.y = mainRect.height / 2 - worldY * graph.viewport.scale;
    studio.renderViewport();
  }

  if (minimapCanvas) {
    let minimapDragging = false;
    minimapCanvas.addEventListener("pointerdown", (event) => {
      minimapDragging = true;
      minimapCanvas.setPointerCapture(event.pointerId);
      panFromMinimapPointer(event);
    });
    minimapCanvas.addEventListener("pointermove", (event) => {
      if (minimapDragging) {
        panFromMinimapPointer(event);
      }
    });
    minimapCanvas.addEventListener("pointerup", () => {
      minimapDragging = false;
    });
    minimapCanvas.addEventListener("pointercancel", () => {
      minimapDragging = false;
    });
  }

  function toggleMinimap(force) {
    minimapVisible = typeof force === "boolean" ? force : !minimapVisible;
    minimapEl?.classList.toggle("is-hidden", !minimapVisible);
    minimapToggleBtn?.classList.toggle("is-active", minimapVisible);
    minimapToggleBtn?.setAttribute("aria-pressed", String(minimapVisible));
    if (minimapVisible) {
      renderMinimap();
    }
  }

  /* ========================================================================
     9. Studio HUD Sync (Graphs, Zoom, Bridge Dot, Inspector Badge, Locale)
     ======================================================================== */
  function syncStudioHud() {
    const state = studio.getState();
    const activeGraph = studio.getActiveGraph();

    if (studioGraphSelect && state?.graphs) {
      const currentVal = activeGraph?.id || "";
      studioGraphSelect.innerHTML = state.graphs
        .map((g) => `<option value="${g.id}">${g.label}</option>`)
        .join("");
      studioGraphSelect.value = currentVal;
    }

    if (zoomResetBtn && activeGraph) {
      zoomResetBtn.textContent = studio.formatZoom(activeGraph.viewport?.scale ?? 1);
    }

    if (canvasBlocksBadge && activeGraph) {
      canvasBlocksBadge.textContent = t("studio.canvas.blocks_count", { count: activeGraph.nodes.length });
    }

    if (studioLocaleSelect && i18n?.getLocale) {
      studioLocaleSelect.value = i18n.getLocale();
    }

    syncInspectorNodeBadge();
    syncRailIndicator();
    syncHudCorridorPosition();
    renderMinimap();
    enhanceCodePreviews();
  }

  function syncInspectorNodeBadge() {
    if (!inspectorNodePill || !inspectorNodePillLabel) {
      return;
    }
    const graph = studio.getActiveGraph();
    const node = graph?.nodes.find((n) => n.id === graph.selectedNodeId);
    if (!node) {
      inspectorNodePill.classList.add("hidden");
      return;
    }
    const display = studio.getNodeDisplay(node);
    inspectorNodePillLabel.textContent = `${display.typeLabel} · ${display.title || node.id}`;
    inspectorNodePill.classList.remove("hidden");
  }

  /* ========================================================================
     10. One-Click Copy Button on All Code Previews
     ======================================================================== */
  function enhanceCodePreviews() {
    document.querySelectorAll("pre.code-preview").forEach((pre) => {
      if (pre.parentElement?.classList.contains("code-preview-wrap")) {
        return;
      }
      const wrap = document.createElement("div");
      wrap.className = "code-preview-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "code-copy-btn";
      copyBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>${t("studio.code.copy")}</span>`;

      copyBtn.addEventListener("click", async () => {
        const text = pre.textContent || "";
        if (!text.trim()) {
          return;
        }
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.classList.add("is-copied");
          copyBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>${t("studio.code.copied")}</span>`;
          window.setTimeout(() => {
            copyBtn.classList.remove("is-copied");
            copyBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>${t("studio.code.copy")}</span>`;
          }, 1500);
        } catch {
          showToast("Clipboard unavailable.", "warn");
        }
      });

      wrap.appendChild(copyBtn);
    });
  }

  /* ========================================================================
     11. Command Palette (Ctrl+K / /)
     ======================================================================== */
  let paletteOpen = false;
  let paletteItems = [];
  let paletteSelectedIndex = 0;

  const BLOCK_CATALOG = [
    { type: "dialogue", key: "node.dialogue", descKey: "node.dialogue-description", fallback: "Dialogue", fallbackDesc: "Line" },
    { type: "image", key: "node.image", descKey: "node.image-description", fallback: "Image", fallbackDesc: "Scene / Show / Hide" },
    { type: "animation", key: "node.transition", descKey: "node.animation-description", fallback: "Transition", fallbackDesc: "With Transition" },
    { type: "camera", key: "node.camera", descKey: "node.camera-description", fallback: "Camera", fallbackDesc: "Zoom / Pan / 3D Stage" },
    { type: "pause", key: "node.pause", descKey: "node.pause-description", fallback: "Pause", fallbackDesc: "Wait / Window Show-Hide" },
    { type: "audio", key: "node.audio", descKey: "node.audio-description", fallback: "Audio", fallbackDesc: "Play / Queue / Stop" },
    { type: "menu", key: "node.menu", descKey: "node.menu-description", fallback: "Choice", fallbackDesc: "Branch" },
    { type: "condition", key: "node.condition", descKey: "node.condition-description", fallback: "Condition", fallbackDesc: "If / Elif / Else" },
    { type: "flow", key: "node.flow", descKey: "node.flow-description", fallback: "Flow", fallbackDesc: "Jump / Call / Return" },
    { type: "screen", key: "node.screen", descKey: "node.screen-description", fallback: "Screen", fallbackDesc: "Show / Call / Hide" },
    { type: "input", key: "node.input", descKey: "node.input-description", fallback: "Input", fallbackDesc: "renpy.input()" },
    { type: "achievement", key: "node.achievement", descKey: "node.achievement-description", fallback: "Achievement", fallbackDesc: "Grant / Progress / Clear / Sync" },
    { type: "python", key: "node.python", descKey: "node.python-description", fallback: "Python", fallbackDesc: "$ / python:" },
  ];

  function resolveLabel(key, fallback) {
    const val = t(key);
    return !val || val === key ? fallback : val;
  }

  function buildPaletteItems(query) {
    const q = `${query || ""}`.trim().toLowerCase();
    const state = studio.getState();
    const activeGraph = studio.getActiveGraph();
    const groups = [];

    const matches = (text) => !q || `${text || ""}`.toLowerCase().includes(q);

    // 1. Add Blocks
    const blockEntries = BLOCK_CATALOG.map((item) => {
      const label = resolveLabel(item.key, item.fallback);
      const sub = resolveLabel(item.descKey, item.fallbackDesc);
      return {
        group: t("studio.palette.group.blocks"),
        title: label,
        subtitle: sub,
        dot: studio.getNodeTypeAccent(item.type),
        run: () => {
          const pos = pendingAddWorldPoint;
          pendingAddWorldPoint = null;
          studio.addNodeOfType(item.type, pos);
        },
        searchText: `${label} ${sub} ${item.type} add block`,
      };
    }).filter((entry) => matches(entry.searchText));
    if (blockEntries.length) groups.push({ label: t("studio.palette.group.blocks"), items: blockEntries });

    // 2. Active Graph Nodes
    if (activeGraph?.nodes?.length) {
      const nodeEntries = activeGraph.nodes.map((node) => {
        const display = studio.getNodeDisplay(node);
        return {
          group: t("studio.palette.group.nodes"),
          title: display.title || node.id,
          subtitle: `${display.typeLabel}${display.content ? ` · ${display.content.slice(0, 36)}` : ""}`,
          dot: studio.getNodeTypeAccent(node.type),
          run: () => {
            const el = graphNodesEl.querySelector(`.graph-node[data-node-id="${CSS.escape(node.id)}"]`);
            studio.selectNode(node.id, el);
            focusNodeInView(node.id, true);
          },
          searchText: `${display.title} ${display.typeLabel} ${display.content} ${node.id}`,
        };
      }).filter((entry) => matches(entry.searchText));
      if (nodeEntries.length) groups.push({ label: t("studio.palette.group.nodes"), items: nodeEntries });
    }

    // 3. Label Graphs
    if (state?.graphs?.length) {
      const graphEntries = state.graphs.map((g) => ({
        group: t("studio.palette.group.graphs"),
        title: `label ${g.label}`,
        subtitle: t("studio.canvas.blocks_count", { count: g.nodes.length }),
        dot: "#f26d5b",
        run: () => {
          studio.setActiveGraph(g.id);
          fitGraphToView(true);
        },
        searchText: `label ${g.label} graph`,
      })).filter((entry) => matches(entry.searchText));
      if (graphEntries.length) groups.push({ label: t("studio.palette.group.graphs"), items: graphEntries });
    }

    // 4. Workspace Actions
    const actions = [
      { title: t("studio.canvas.fit"), kbd: "F", run: () => fitGraphToView(true) },
      { title: t("studio.canvas.layout"), kbd: "L", run: tidyGraphLayout },
      { title: t("studio.canvas.snap"), kbd: "G", run: () => toggleGridSnap() },
      { title: t("studio.canvas.minimap"), kbd: "M", run: () => toggleMinimap() },
      { title: t("studio.theme.toggle"), kbd: "", run: () => window.visualEditorTheme?.toggleTheme?.() },
      { title: t("index.button.save_draft"), kbd: "Ctrl S", run: () => studio.saveDraftToBridge() },
      { title: t("index.button.export"), kbd: "", run: () => studio.exportGraph() },
      { title: t("index.gui_editor.open"), kbd: "", run: () => studio.openGuiEditor() },
      { title: t("studio.shortcuts.title"), kbd: "?", run: () => setShortcutsOpen(true) },
    ].filter((a) => matches(`${a.title} ${a.kbd}`));
    if (actions.length) groups.push({ label: t("studio.palette.group.actions"), items: actions });

    return groups;
  }

  function renderPaletteList() {
    if (!paletteListEl) {
      return;
    }
    const groups = buildPaletteItems(paletteInput?.value || "");
    paletteItems = [];

    if (!groups.length) {
      paletteListEl.innerHTML = `<div class="studio-palette-empty">${t("studio.palette.empty")}</div>`;
      return;
    }

    const fragment = document.createDocumentFragment();
    groups.forEach((group) => {
      const heading = document.createElement("div");
      heading.className = "studio-palette-group-label";
      heading.textContent = group.label;
      fragment.appendChild(heading);

      group.items.forEach((item) => {
        const idx = paletteItems.length;
        paletteItems.push(item);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = `studio-palette-item${idx === paletteSelectedIndex ? " is-selected" : ""}`;
        btn.dataset.paletteIdx = String(idx);
        btn.innerHTML = `
          <span class="studio-palette-item-main">
            ${item.dot ? `<i class="node-card-dot" style="background:${item.dot}" aria-hidden="true"></i>` : ""}
            <span class="studio-palette-item-title"></span>
            ${item.subtitle ? `<span class="studio-palette-item-sub"></span>` : ""}
          </span>
          ${item.kbd ? `<kbd class="studio-kbd">${item.kbd}</kbd>` : ""}
        `;
        btn.querySelector(".studio-palette-item-title").textContent = item.title;
        const subEl = btn.querySelector(".studio-palette-item-sub");
        if (subEl) subEl.textContent = item.subtitle;

        btn.addEventListener("mouseenter", () => {
          paletteSelectedIndex = idx;
          updatePaletteHighlight();
        });
        btn.addEventListener("click", () => {
          closePalette();
          item.run();
        });
        fragment.appendChild(btn);
      });
    });

    paletteListEl.innerHTML = "";
    paletteListEl.appendChild(fragment);
    paletteSelectedIndex = Math.min(paletteSelectedIndex, Math.max(0, paletteItems.length - 1));
    updatePaletteHighlight();
  }

  function updatePaletteHighlight() {
    paletteListEl?.querySelectorAll(".studio-palette-item").forEach((el) => {
      const active = Number(el.dataset.paletteIdx) === paletteSelectedIndex;
      el.classList.toggle("is-selected", active);
      if (active) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function openPalette(initialQuery = "") {
    if (!paletteBackdrop || !paletteInput) {
      return;
    }
    paletteOpen = true;
    paletteSelectedIndex = 0;
    paletteInput.value = initialQuery;
    paletteBackdrop.classList.add("is-open");
    renderPaletteList();
    requestAnimationFrame(() => paletteInput.focus());
  }

  function closePalette() {
    if (!paletteBackdrop) {
      return;
    }
    paletteOpen = false;
    pendingAddWorldPoint = null;
    paletteBackdrop.classList.remove("is-open");
  }

  function setShortcutsOpen(nextOpen) {
    if (!shortcutsBackdrop) {
      return;
    }
    shortcutsBackdrop.classList.toggle("is-open", Boolean(nextOpen));
  }

  function toggleGridSnap() {
    window.__renpyStudioGridSnap = !window.__renpyStudioGridSnap;
    snapToggleBtn?.classList.toggle("is-active", Boolean(window.__renpyStudioGridSnap));
    snapToggleBtn?.setAttribute("aria-pressed", String(Boolean(window.__renpyStudioGridSnap)));
    showToast(t(window.__renpyStudioGridSnap ? "studio.toast.snap_on" : "studio.toast.snap_off"), "info");
  }

  /* ========================================================================
     12. Wire Up Controls & Global Keyboard Shortcuts
     ======================================================================== */
  studioGraphSelect?.addEventListener("change", (event) => {
    studio.setActiveGraph(event.target.value);
    fitGraphToView(true);
  });

  studioUndoButton?.addEventListener("click", performUndo);
  studioRedoButton?.addEventListener("click", performRedo);
  studioCommandButton?.addEventListener("click", () => openPalette(""));
  studioGuiEditorButton?.addEventListener("click", () => studio.openGuiEditor());
  railGuiEditorButton?.addEventListener("click", () => studio.openGuiEditor());
  studioQuickSaveButton?.addEventListener("click", () => studio.saveDraftToBridge());
  studioQuickExportButton?.addEventListener("click", () => studio.exportGraph());
  studioShortcutsButton?.addEventListener("click", () => setShortcutsOpen(true));
  shortcutsCloseBtn?.addEventListener("click", () => setShortcutsOpen(false));

  studioLocaleSelect?.addEventListener("change", (event) => {
    i18n?.setLocale?.(event.target.value);
  });

  inspectorCloseBtn?.addEventListener("click", () => {
    studio.setInspectorState(false);
  });

  mobileDrawerScrim?.addEventListener("click", () => {
    studio.setSidebarState(false);
    studio.setInspectorState(false);
  });

  zoomInBtn?.addEventListener("click", () => {
    const rect = canvasEl.getBoundingClientRect();
    studio.zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, -180);
  });
  zoomOutBtn?.addEventListener("click", () => {
    const rect = canvasEl.getBoundingClientRect();
    studio.zoomAtPoint(rect.left + rect.width / 2, rect.top + rect.height / 2, 180);
  });
  zoomResetBtn?.addEventListener("click", () => {
    const graph = studio.getActiveGraph();
    if (!graph) return;
    const rect = canvasEl.getBoundingClientRect();
    const insets = getSafeCanvasInsets();
    const cx = insets.left + (rect.width - insets.left - insets.right) / 2;
    const cy = insets.top + (rect.height - insets.top - insets.bottom) / 2;
    const worldX = (cx - graph.viewport.x) / graph.viewport.scale;
    const worldY = (cy - graph.viewport.y) / graph.viewport.scale;
    animateViewportTo(cx - worldX, cy - worldY, 1, true);
  });

  fitViewBtn?.addEventListener("click", () => fitGraphToView(true));
  autoLayoutBtn?.addEventListener("click", tidyGraphLayout);
  snapToggleBtn?.addEventListener("click", toggleGridSnap);
  minimapToggleBtn?.addEventListener("click", () => toggleMinimap());

  contextDuplicateBtn?.addEventListener("click", () => {
    const nodeId = studio.getContextMenuNodeId();
    if (nodeId) duplicateNodeById(nodeId);
  });
  contextDisconnectBtn?.addEventListener("click", () => {
    const nodeId = studio.getContextMenuNodeId();
    if (nodeId) disconnectNodeById(nodeId);
  });

  paletteBackdrop?.addEventListener("click", (event) => {
    if (event.target === paletteBackdrop) {
      closePalette();
    }
  });
  shortcutsBackdrop?.addEventListener("click", (event) => {
    if (event.target === shortcutsBackdrop) {
      setShortcutsOpen(false);
    }
  });

  paletteInput?.addEventListener("input", () => {
    paletteSelectedIndex = 0;
    renderPaletteList();
  });

  paletteInput?.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (paletteItems.length) {
        paletteSelectedIndex = (paletteSelectedIndex + 1) % paletteItems.length;
        updatePaletteHighlight();
      }
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (paletteItems.length) {
        paletteSelectedIndex = (paletteSelectedIndex - 1 + paletteItems.length) % paletteItems.length;
        updatePaletteHighlight();
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      const chosen = paletteItems[paletteSelectedIndex];
      if (chosen) {
        closePalette();
        chosen.run();
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
    }
  });

  function isTypingTarget(target) {
    if (!target) return false;
    const tag = target.tagName;
    return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target.isContentEditable;
  }

  window.addEventListener("keydown", (event) => {
    const mod = event.ctrlKey || event.metaKey;

    if (mod && event.key.toLowerCase() === "k") {
      event.preventDefault();
      if (paletteOpen) closePalette();
      else openPalette("");
      return;
    }

    if (mod && event.key.toLowerCase() === "s") {
      event.preventDefault();
      studio.saveDraftToBridge();
      return;
    }

    if (event.key === "Escape") {
      if (paletteOpen) {
        closePalette();
        return;
      }
      if (shortcutsBackdrop?.classList.contains("is-open")) {
        setShortcutsOpen(false);
        return;
      }
      studio.setAddBlockState(false);
      studio.setContextMenuState(false);
      return;
    }

    if (isTypingTarget(event.target)) {
      return;
    }

    if (mod && event.key.toLowerCase() === "z") {
      event.preventDefault();
      if (event.shiftKey) performRedo();
      else performUndo();
      return;
    }

    if (mod && event.key.toLowerCase() === "y") {
      event.preventDefault();
      performRedo();
      return;
    }

    if (mod && event.key.toLowerCase() === "d") {
      event.preventDefault();
      const selectedId = studio.getActiveGraph()?.selectedNodeId;
      if (selectedId) duplicateNodeById(selectedId);
      return;
    }

    if (event.key === "Delete" || event.key === "Backspace") {
      if (window.__renpyStageController?.isDirectorOpen?.()) {
        return;
      }
      const selectedId = studio.getActiveGraph()?.selectedNodeId;
      if (selectedId) {
        event.preventDefault();
        studio.deleteNode(selectedId);
      }
      return;
    }

    if (window.__renpyStageController?.isDirectorOpen?.()) {
      return;
    }

    if (event.key === "/") {
      event.preventDefault();
      openPalette("");
      return;
    }

    if (event.key === "?") {
      event.preventDefault();
      setShortcutsOpen(!shortcutsBackdrop?.classList.contains("is-open"));
      return;
    }

    const lower = event.key.toLowerCase();
    if (lower === "f") {
      event.preventDefault();
      fitGraphToView(true);
    } else if (event.key === "0") {
      event.preventDefault();
      zoomResetBtn?.click();
    } else if (event.key === "+" || event.key === "=") {
      event.preventDefault();
      zoomInBtn?.click();
    } else if (event.key === "-") {
      event.preventDefault();
      zoomOutBtn?.click();
    } else if (lower === "l") {
      event.preventDefault();
      tidyGraphLayout();
    } else if (lower === "g") {
      event.preventDefault();
      toggleGridSnap();
    } else if (lower === "m") {
      event.preventDefault();
      toggleMinimap();
    } else if (lower === "p") {
      event.preventDefault();
      window.__renpyStageController?.togglePip?.();
    } else if (lower === "a") {
      event.preventDefault();
      const panels = studio.getPanelStates();
      studio.setAddBlockState(!panels.addBlockOpen);
    } else if (event.key === "[") {
      event.preventDefault();
      const panels = studio.getPanelStates();
      studio.setSidebarState(!panels.sidebarOpen);
    } else if (event.key === "]") {
      event.preventDefault();
      const panels = studio.getPanelStates();
      studio.setInspectorState(!panels.inspectorOpen);
    }
  });

  window.addEventListener("resize", () => {
    syncHudCorridorPosition();
    syncRailIndicator();
    renderMinimap();
  });

  window.addEventListener("visual-editor-locale-changed", () => {
    document.querySelectorAll(".code-copy-btn:not(.is-copied) span").forEach((span) => {
      span.textContent = t("studio.code.copy");
    });
    syncStudioHud();
  });

  /* ========================================================================
     13. Hook Into app.js Lifecycle & Frame Initial Viewport
     ======================================================================== */
  window.__renpyStudioHooks = {
    onUserCameraInput() {
      if (cameraAnimFrame) {
        cancelAnimationFrame(cameraAnimFrame);
        cameraAnimFrame = null;
      }
    },
    onSaveState() {
      recordSnapshot(false);
      syncStudioHud();
    },
    onStatus(localized) {
      showToast(localized);
    },
    onPanelChange() {
      syncHudCorridorPosition();
      syncRailIndicator();
      window.__renpyStageController?.syncLayout?.();
    },
    onRender() {
      syncStudioHud();
    },
    onSelectionChange() {
      syncInspectorNodeBadge();
      renderMinimap();
    },
    onViewport(viewport) {
      if (zoomResetBtn && viewport) {
        zoomResetBtn.textContent = studio.formatZoom(viewport.scale ?? 1);
      }
      renderMinimap();
    },
    onConnectionsRendered() {
      renderMinimap();
    },
  };

  window.addEventListener("visual-editor-theme-changed", () => {
    renderMinimap();
  });

  // Seed initial history snapshot & frame default viewport into safe canvas corridor
  recordSnapshot(true);
  syncStudioHud();

  const initialGraph = studio.getActiveGraph();
  if (
    initialGraph
    && initialGraph.viewport
    && initialGraph.viewport.x === 0
    && initialGraph.viewport.y === 0
    && initialGraph.viewport.scale === 1
  ) {
    fitGraphToView(false);
  }
})();
