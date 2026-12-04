/* Ren'Py Visual Editor — Accurate Upstream & Cross-Label Scene State Replayer (v0.7+) */

import {
  BUILTIN_POSITIONS,
  DEFAULT_MATRIX_COLOR,
  normalizeMatrixColor,
  normalizeStageTransform,
} from "./stage_math.js";
import {
  compileStageMotion,
  normalizeStageMotion,
} from "./atl_engine.js";
import {
  normalizeBubbleArea,
  normalizeBubbleTail,
} from "../core/v09_features.js";

function getImagePrimaryTag(imageName, alias = "") {
  const cleanAlias = `${alias || ""}`.trim();
  if (cleanAlias) {
    return cleanAlias.split(/\s+/)[0];
  }
  const cleanName = `${imageName || ""}`.trim();
  if (!cleanName) {
    return "sprite";
  }
  return cleanName.split(/\s+/)[0];
}

function findImageDef(state, node) {
  const images = Array.isArray(state?.images) ? state.images : [];
  if (node.imageDefinitionId) {
    const byId = images.find((img) => img.id === node.imageDefinitionId);
    if (byId) return byId;
  }
  const name = `${node.imageName || ""}`.trim();
  if (name) {
    const exact = images.find((img) => `${img.name || ""}`.trim() === name);
    if (exact) return exact;
  }
  const live2d = Array.isArray(state?.live2d) ? state.live2d : [];
  if (node.imageDefinitionId) {
    const l2d = live2d.find((d) => d.id === node.imageDefinitionId);
    if (l2d) return { ...l2d, definitionType: "live2d" };
  }
  return null;
}

function findTransformDef(state, refName) {
  const clean = `${refName || ""}`.trim();
  if (!clean) return null;
  const list = Array.isArray(state?.transforms) ? state.transforms : [];
  return list.find((t) => t.id === clean || t.name === clean) || null;
}

function parseOptionalNumber(value) {
  if (value === undefined || value === null) return undefined;
  const trimmed = `${value}`.trim();
  if (!trimmed) return undefined;
  const num = Number(trimmed);
  return Number.isFinite(num) ? num : undefined;
}

function parseTuple2(value) {
  const trimmed = `${value || ""}`.trim().replace(/^\(|\)$/g, "");
  if (!trimmed) return null;
  const parts = trimmed.split(",").map((s) => Number(s.trim()));
  if (parts.length >= 2 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
    return [parts[0], parts[1]];
  }
  return null;
}

/**
 * Extract Ren'Py transform properties authored directly on an `image` definition
 * (e.g. zoom, xzoom, yzoom, xpos, ypos, xalign, yalign, alpha, rotate, matrixcolor).
 */
function extractImageDefinitionBaseProps(imageDef) {
  if (!imageDef || typeof imageDef !== "object") {
    return { scaleX: 1, scaleY: 1, transformOverrides: null };
  }

  const overrides = {};
  let hasOverride = false;

  const setIf = (key, val) => {
    if (val !== undefined) {
      overrides[key] = val;
      hasOverride = true;
    }
  };

  const posTuple = parseTuple2(imageDef.pos);
  const anchorTuple = parseTuple2(imageDef.anchor);
  const alignTuple = parseTuple2(imageDef.align);
  const offsetTuple = parseTuple2(imageDef.offset);

  if (alignTuple) {
    setIf("xpos", alignTuple[0]);
    setIf("xanchor", alignTuple[0]);
    setIf("ypos", alignTuple[1]);
    setIf("yanchor", alignTuple[1]);
  }
  const xalign = parseOptionalNumber(imageDef.xalign);
  const yalign = parseOptionalNumber(imageDef.yalign);
  if (xalign !== undefined) { setIf("xpos", xalign); setIf("xanchor", xalign); }
  if (yalign !== undefined) { setIf("ypos", yalign); setIf("yanchor", yalign); }

  if (posTuple) { setIf("xpos", posTuple[0]); setIf("ypos", posTuple[1]); }
  if (anchorTuple) { setIf("xanchor", anchorTuple[0]); setIf("yanchor", anchorTuple[1]); }
  if (offsetTuple) { setIf("xoffset", offsetTuple[0]); setIf("yoffset", offsetTuple[1]); }

  setIf("xpos", parseOptionalNumber(imageDef.xpos));
  setIf("ypos", parseOptionalNumber(imageDef.ypos));
  setIf("xanchor", parseOptionalNumber(imageDef.xanchor));
  setIf("yanchor", parseOptionalNumber(imageDef.yanchor));
  setIf("xoffset", parseOptionalNumber(imageDef.xoffset));
  setIf("yoffset", parseOptionalNumber(imageDef.yoffset));
  setIf("rotate", parseOptionalNumber(imageDef.rotate));
  setIf("alpha", parseOptionalNumber(imageDef.alpha));
  setIf("zpos", parseOptionalNumber(imageDef.zpos));

  // Image-definition scale applies to the displayable itself (multiplies with show's zoom!)
  const defZoom = parseOptionalNumber(imageDef.zoom) ?? 1;
  const defXzoom = parseOptionalNumber(imageDef.xzoom) ?? 1;
  const defYzoom = parseOptionalNumber(imageDef.yzoom) ?? 1;

  // Image-definition matrixcolor preset fields
  if (imageDef.matrixColorMode && imageDef.matrixColorMode !== "none") {
    const mc = { ...DEFAULT_MATRIX_COLOR };
    if (imageDef.matrixColorMode === "tint" && imageDef.matrixColorTint) mc.tint = imageDef.matrixColorTint;
    if (imageDef.matrixColorMode === "saturation") mc.saturation = parseOptionalNumber(imageDef.matrixColorSaturation) ?? 1;
    if (imageDef.matrixColorMode === "sepia") mc.sepia = parseOptionalNumber(imageDef.matrixColorSepia) ?? 1;
    if (imageDef.matrixColorMode === "brightness") mc.brightness = parseOptionalNumber(imageDef.matrixColorBrightness) ?? 0;
    overrides.matrixcolor = normalizeMatrixColor(mc);
    hasOverride = true;
  }

  return {
    scaleX: defZoom * defXzoom,
    scaleY: defZoom * defYzoom,
    transformOverrides: hasOverride ? overrides : null,
  };
}

/**
 * Find the upstream execution chain leading to `targetNodeId`:
 * 1. First try BFS forward from `start` (canonical execution path).
 * 2. If `targetNodeId` lives inside a draft chain NOT yet wired to `start`,
 *    walk backwards via incoming edges to the root of its connected chain so
 *    upstream `scene / show / camera` nodes are NEVER dropped!
 */
export function resolveUpstreamPath(graph, targetNodeId, branchOverrides = {}) {
  if (!graph || !Array.isArray(graph.nodes) || !graph.nodes.length) {
    return { path: [], branchPoints: [], disconnectedFromStart: false };
  }

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const target = nodeMap.get(targetNodeId);
  if (!target) {
    return { path: [], branchPoints: [], disconnectedFromStart: false };
  }

  const startNode = graph.nodes.find((n) => n.type === "start") || null;
  if (startNode && startNode.id === targetNodeId) {
    return { path: [target], branchPoints: [], disconnectedFromStart: false };
  }

  const outgoing = new Map();
  const incoming = new Map();
  (graph.edges || []).forEach((edge) => {
    if (!nodeMap.has(edge.fromNodeId) || !nodeMap.has(edge.toNodeId)) return;
    if (!outgoing.has(edge.fromNodeId)) outgoing.set(edge.fromNodeId, []);
    outgoing.get(edge.fromNodeId).push(edge);
    if (!incoming.has(edge.toNodeId)) incoming.set(edge.toNodeId, []);
    incoming.get(edge.toNodeId).push(edge);
  });

  // Phase 1: Forward BFS from `start`
  if (startNode) {
    const queue = [{ nodeId: startNode.id, path: [startNode.id], decisions: [] }];
    const visited = new Set([startNode.id]);

    while (queue.length) {
      const current = queue.shift();
      const edges = outgoing.get(current.nodeId) || [];
      const overridePort = branchOverrides[current.nodeId];

      const orderedEdges = overridePort
        ? [...edges].sort((a, b) => (a.fromPortId === overridePort ? -1 : b.fromPortId === overridePort ? 1 : 0))
        : edges;

      for (const edge of orderedEdges) {
        if (edge.toNodeId === targetNodeId) {
          const finalIds = [...current.path, edge.toNodeId];
          const finalDecisions = edges.length > 1
            ? [...current.decisions, { nodeId: current.nodeId, portId: edge.fromPortId, edges }]
            : current.decisions;
          return {
            path: finalIds.map((id) => nodeMap.get(id)).filter(Boolean),
            branchPoints: finalDecisions,
            disconnectedFromStart: false,
          };
        }
        if (!visited.has(edge.toNodeId)) {
          visited.add(edge.toNodeId);
          const nextDecisions = edges.length > 1
            ? [...current.decisions, { nodeId: current.nodeId, portId: edge.fromPortId, edges }]
            : current.decisions;
          queue.push({
            nodeId: edge.toNodeId,
            path: [...current.path, edge.toNodeId],
            decisions: nextDecisions,
          });
        }
      }
    }
  }

  // Phase 2: Disconnected draft subgraph — walk backwards along incoming edges to chain head!
  const reverseChain = [targetNodeId];
  const seen = new Set([targetNodeId]);
  const branchPoints = [];
  let cursor = targetNodeId;

  while (true) {
    const inEdges = incoming.get(cursor) || [];
    if (!inEdges.length) break;

    // Prefer an unvisited parent (honoring branch override if user chose one)
    const overrideFrom = branchOverrides[`in:${cursor}`];
    const chosenEdge = (overrideFrom && inEdges.find((e) => e.fromNodeId === overrideFrom && !seen.has(e.fromNodeId)))
      || inEdges.find((e) => !seen.has(e.fromNodeId));
    if (!chosenEdge) break;

    if (inEdges.length > 1) {
      branchPoints.unshift({
        nodeId: `in:${cursor}`,
        portId: chosenEdge.fromNodeId,
        edges: inEdges.map((e) => ({ ...e, fromPortId: e.fromNodeId })),
      });
    }

    seen.add(chosenEdge.fromNodeId);
    reverseChain.push(chosenEdge.fromNodeId);
    cursor = chosenEdge.fromNodeId;
  }

  reverseChain.reverse();
  return {
    path: reverseChain.map((id) => nodeMap.get(id)).filter(Boolean),
    branchPoints,
    disconnectedFromStart: true,
  };
}

/**
 * Find an upstream caller graph that `jump`s or `call`s into `graph` so cross-label
 * scene state (active background, sprites, camera) persists just like real Ren'Py.
 */
function findIncomingCrossLabelCaller(state, targetGraph, visitedGraphIds) {
  if (!state?.graphs || !targetGraph) return null;
  const targetId = targetGraph.id;
  const targetLabel = `${targetGraph.label || ""}`.trim();

  for (const candidate of state.graphs) {
    if (!candidate || candidate.id === targetId || visitedGraphIds.has(candidate.id)) continue;
    const flowNode = (candidate.nodes || []).find((n) => {
      if (n.type !== "flow" && n.type !== "jump") return false;
      const mode = n.flowMode || "jump";
      if (mode !== "jump" && mode !== "call") return false;
      const rawLabel = `${n.flowTargetLabel || n.targetLabel || n.content || ""}`.trim();
      return (n.flowTargetGraphId && n.flowTargetGraphId === targetId)
        || (targetLabel && rawLabel === targetLabel);
    });
    if (flowNode) {
      return { callerGraph: candidate, callerNodeId: flowNode.id };
    }
  }
  return null;
}

function resolveLayeredImageLayers(imageDef, selections, assetLoader) {
  const layers = [];
  if (!imageDef) return layers;

  const defType = imageDef.definitionType || imageDef.type || "static";

  if (defType === "layered") {
    const alwaysList = Array.isArray(imageDef.layeredAlwaysLayers)
      ? imageDef.layeredAlwaysLayers
      : (Array.isArray(imageDef.layeredAlways) ? imageDef.layeredAlways : []);
    alwaysList.forEach((entry) => {
      if (entry?.displayable) {
        const url = assetLoader?.buildProjectFileUrl(entry.displayable);
        if (url) layers.push({ url, path: entry.displayable });
      }
    });
    const groups = Array.isArray(imageDef.layeredGroups) ? imageDef.layeredGroups : [];
    groups.forEach((group) => {
      const attrs = Array.isArray(group.attributes) ? group.attributes : [];
      const selectedAttrName = selections?.[group.id] || selections?.[group.name];
      const chosen = attrs.find((a) => a.name === selectedAttrName)
        || attrs.find((a) => a.default)
        || attrs[0];
      if (chosen?.displayable) {
        const url = assetLoader?.buildProjectFileUrl(chosen.displayable);
        if (url) layers.push({ url, path: chosen.displayable });
      }
    });
  } else if (defType === "composite") {
    const compLayers = Array.isArray(imageDef.compositeLayers) ? imageDef.compositeLayers : [];
    compLayers.forEach((layer) => {
      if (layer?.displayable) {
        const url = assetLoader?.buildProjectFileUrl(layer.displayable);
        if (url) {
          const posTuple = parseTuple2(layer.position);
          layers.push({
            url,
            path: layer.displayable,
            x: posTuple ? posTuple[0] : (Number(layer.x) || 0),
            y: posTuple ? posTuple[1] : (Number(layer.y) || 0),
          });
        }
      }
    });
  }
  return layers;
}

function resolveNodeTransformAndMotion(state, node, existingTransform = null, { isCamera = false, isScene = false, imageDefBase = null } = {}) {
  const defaultPreset = isCamera ? "truecenter" : (isScene ? "topleft" : "center");
  let base = existingTransform
    ? normalizeStageTransform(existingTransform, defaultPreset)
    : normalizeStageTransform(null, defaultPreset);

  // Apply any base position/alpha/matrixcolor authored directly on the `image` definition
  if (!existingTransform && imageDefBase?.transformOverrides) {
    base = normalizeStageTransform({
      ...base,
      ...imageDefBase.transformOverrides,
      matrixcolor: imageDefBase.transformOverrides.matrixcolor || base.matrixcolor,
    }, defaultPreset);
  }

  let motion = normalizeStageMotion(node.stageMotion);

  // 1. Parse `at` transforms (comma-separated list e.g. "left, slide_in")
  const rawAt = isCamera ? node.cameraAt : node.imageAt;
  const atList = `${rawAt || ""}`
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  atList.forEach((token) => {
    if (BUILTIN_POSITIONS[token]) {
      base = {
        ...base,
        ...BUILTIN_POSITIONS[token],
      };
    } else {
      const customDef = findTransformDef(state, token);
      if (customDef) {
        if (customDef.stageTransform?.enabled) {
          base = normalizeStageTransform(customDef.stageTransform, defaultPreset);
        }
        if (customDef.stageMotion?.mode && customDef.stageMotion.mode !== "none") {
          motion = normalizeStageMotion(customDef.stageMotion);
        }
      }
    }
  });

  // 2. Apply node's own stageTransform override if enabled
  if (node.stageTransform?.enabled) {
    base = normalizeStageTransform(node.stageTransform, defaultPreset);
  }

  // 3. Apply explicit transformRef if motion uses transform mode
  if (motion.exportMode === "transform" && motion.transformRef) {
    const refDef = findTransformDef(state, motion.transformRef);
    if (refDef) {
      if (refDef.stageTransform?.enabled && !node.stageTransform?.enabled) {
        base = normalizeStageTransform(refDef.stageTransform, defaultPreset);
      }
      if (refDef.stageMotion?.mode && refDef.stageMotion.mode !== "none" && motion.mode === "none") {
        motion = normalizeStageMotion(refDef.stageMotion);
      }
    }
  }

  const compiled = compileStageMotion(motion, base);
  return {
    baseTransform: base,
    motion,
    compiledMotion: compiled,
    restingTransform: compiled.segments.length ? compiled.finalState : base,
  };
}

function findSideImageForCharacter(state, charDef, assetLoader) {
  if (!charDef || !Array.isArray(state?.images)) return null;
  const tag = `${charDef.imageTag || charDef.varName || ""}`.trim().toLowerCase();
  if (!tag) return null;
  const sideDef = state.images.find((img) => {
    if (!img?.isSideImage) return false;
    const n = `${img.name || ""}`.trim().toLowerCase();
    return n === tag || n.startsWith(`${tag} `) || n === `side ${tag}` || n.startsWith(`side ${tag} `);
  });
  if (!sideDef || !assetLoader) return null;
  return assetLoader.resolveImageAsset(sideDef, sideDef.name, { isBackground: false });
}

function readProjectConfigWindow(state) {
  const list = Array.isArray(state?.gui?.config) ? state.gui.config : [];
  const entry = list.find((item) => `${item?.name || ""}`.trim() === "window");
  if (!entry) return "auto";
  const raw = `${entry.value ?? ""}`.trim().replace(/^["']|["']$/g, "").toLowerCase();
  if (raw === "show" || raw === "hide" || raw === "auto") {
    return raw;
  }
  return "auto";
}

/**
 * Replay the scene state up to `targetNodeId` so the 16:9 Stage matches real Ren'Py state.
 * Mirrors Ren'Py `000window.rpy` (`_window_auto`, `_window`, `config.window_auto_show/hide`)
 * so `show`/`hide`/`camera` NEVER erase previous dialogue or hide the dialogue window.
 */
export function buildStageContextSnapshot(
  state,
  graph,
  targetNodeId,
  assetLoader,
  branchOverrides = {},
  _visitedGraphIds = new Set(),
) {
  const screenSize = assetLoader?.screenSize || { width: 1920, height: 1080 };
  const { path, branchPoints, disconnectedFromStart } = resolveUpstreamPath(graph, targetNodeId, branchOverrides);

  // Initial window state from project `config.window` (`"auto"` | `"show"` | `"hide"`)
  const configWindow = readProjectConfigWindow(state);
  let windowAuto = configWindow === "auto";
  let persistentWindow = configWindow === "show";
  let windowVisible = persistentWindow;
  let dialogue = null;
  let menuOverlay = null;
  let nvlHistory = [];

  // Inherit upstream cross-label scene & dialogue window state when entering via jump/call
  let background = null;
  const spriteMap = new Map();
  let insertionOrder = 0;
  let camera = {
    transform: normalizeStageTransform(null, "truecenter"),
    perspective: false,
    activeMotion: null,
    nodeId: null,
  };
  let inheritedFromLabel = null;

  if (graph && !disconnectedFromStart && !_visitedGraphIds.has(graph.id)) {
    const nextVisited = new Set(_visitedGraphIds);
    nextVisited.add(graph.id);
    const caller = findIncomingCrossLabelCaller(state, graph, nextVisited);
    if (caller) {
      const prevSnap = buildStageContextSnapshot(
        state,
        caller.callerGraph,
        caller.callerNodeId,
        assetLoader,
        {},
        nextVisited,
      );
      background = prevSnap.background;
      (prevSnap.sprites || []).forEach((s) => {
        spriteMap.set(s.key, { ...s, isTargetNode: false });
        insertionOrder = Math.max(insertionOrder, s.order || 0);
      });
      if (prevSnap.camera) {
        camera = { ...prevSnap.camera };
      }
      dialogue = prevSnap.dialogue || null;
      if (typeof prevSnap.windowAuto === "boolean") windowAuto = prevSnap.windowAuto;
      if (typeof prevSnap.persistentWindow === "boolean") persistentWindow = prevSnap.persistentWindow;
      windowVisible = persistentWindow;
      inheritedFromLabel = caller.callerGraph.label || caller.callerGraph.id;
    }
  }

  let activeSpriteKey = null;
  let activeTransition = null;
  let activePlayback = null;

  path.forEach((node, stepIndex) => {
    const isTarget = node.id === targetNodeId;

    if (node.type === "image") {
      const mode = node.imageMode || "show";
      const imageDef = findImageDef(state, node);
      const imageName = `${node.imageName || imageDef?.name || ""}`.trim();
      const defBase = extractImageDefinitionBaseProps(imageDef);
      menuOverlay = null;

      if (mode === "scene") {
        // Real Ren'Py `000window.rpy`: `"scene"` IS in `config.window_auto_hide` and clears all sprites
        spriteMap.clear();
        activeSpriteKey = null;
        dialogue = null;
        if (windowAuto) {
          persistentWindow = false;
        }
        windowVisible = persistentWindow;

        if (imageName) {
          const asset = assetLoader
            ? assetLoader.resolveImageAsset(imageDef, imageName, { isBackground: true })
            : { kind: "placeholder", label: imageName, width: screenSize.width, height: screenSize.height };
          // Real Ren'Py `scene bg` defaults to top-left (0, 0) at 1:1 pixels (NOT stretched center)
          const resolved = resolveNodeTransformAndMotion(state, node, null, {
            isScene: true,
            imageDefBase: defBase,
          });
          background = {
            nodeId: node.id,
            name: imageName,
            asset,
            defScaleX: defBase.scaleX,
            defScaleY: defBase.scaleY,
            layers: (asset.kind === "layered" || asset.kind === "composite")
              ? resolveLayeredImageLayers(imageDef, node.imageLayeredSelections, assetLoader)
              : [],
            transform: resolved.restingTransform,
            baseTransform: resolved.baseTransform,
            compiledMotion: resolved.compiledMotion,
          };
          if (isTarget) {
            activeSpriteKey = "__background__";
            if (resolved.compiledMotion.segments.length) {
              activePlayback = {
                targetKey: "__background__",
                baseTransform: resolved.baseTransform,
                compiled: resolved.compiledMotion,
              };
            }
          }
        } else {
          background = {
            nodeId: node.id,
            name: "black",
            asset: { kind: "solid", color: "#000000", width: screenSize.width, height: screenSize.height },
            defScaleX: 1,
            defScaleY: 1,
            layers: [],
            transform: normalizeStageTransform(null, "topleft"),
          };
        }
      } else if (mode === "hide") {
        // Real Ren'Py: `"hide"` is NOT in `config.window_auto_hide` — previous dialogue & window persist!
        windowVisible = persistentWindow;
        if (imageName || node.imageAlias) {
          const tag = getImagePrimaryTag(imageName, node.imageAlias);
          spriteMap.delete(tag);
        }
      } else {
        // Real Ren'Py: `"show"` is NOT in `config.window_auto_hide` — previous dialogue & window persist!
        windowVisible = persistentWindow;
        if (!imageName && !imageDef && !isTarget) {
          // Ignore unconfigured upstream Show blocks so they don't inject phantom placeholders
          return;
        }
        const tag = getImagePrimaryTag(imageName, node.imageAlias);
        const prev = spriteMap.get(tag);
        const asset = assetLoader
          ? assetLoader.resolveImageAsset(imageDef, imageName, { isBackground: false })
          : { kind: "placeholder", label: imageName || tag, width: 520, height: 900 };

        const resolved = resolveNodeTransformAndMotion(state, node, prev?.transform || null, {
          isScene: false,
          imageDefBase: defBase,
        });
        const zorder = Number.isFinite(Number(node.imageZorder)) && `${node.imageZorder ?? ""}`.trim() !== ""
          ? Number(node.imageZorder)
          : (prev?.zorder ?? 0);

        const spriteEntry = {
          key: tag,
          nodeId: node.id,
          name: imageName || tag,
          alias: node.imageAlias || "",
          layer: node.imageLayer || "master",
          behind: `${node.imageBehind || ""}`.trim(),
          zorder,
          order: prev ? prev.order : ++insertionOrder,
          asset,
          defScaleX: defBase.scaleX,
          defScaleY: defBase.scaleY,
          layers: (asset.kind === "layered" || asset.kind === "composite")
            ? resolveLayeredImageLayers(imageDef, node.imageLayeredSelections, assetLoader)
            : [],
          transform: resolved.restingTransform,
          baseTransform: resolved.baseTransform,
          compiledMotion: resolved.compiledMotion,
          isTargetNode: isTarget,
        };
        spriteMap.set(tag, spriteEntry);

        if (isTarget) {
          activeSpriteKey = tag;
          if (resolved.compiledMotion.segments.length) {
            activePlayback = {
              targetKey: tag,
              baseTransform: resolved.baseTransform,
              compiled: resolved.compiledMotion,
            };
          }
        }
      }
    } else if (node.type === "camera") {
      menuOverlay = null;
      windowVisible = persistentWindow;
      if (node.cameraReset) {
        camera = {
          transform: normalizeStageTransform(null, "truecenter"),
          perspective: Boolean(node.cameraPerspective),
          activeMotion: null,
          nodeId: node.id,
        };
      } else {
        const resolved = resolveNodeTransformAndMotion(state, node, camera.transform, { isCamera: true });
        camera = {
          transform: resolved.restingTransform,
          baseTransform: resolved.baseTransform,
          perspective: Boolean(node.cameraPerspective),
          compiledMotion: resolved.compiledMotion,
          nodeId: node.id,
        };
        if (isTarget && resolved.compiledMotion.segments.length) {
          activePlayback = {
            targetKey: "__camera__",
            baseTransform: resolved.baseTransform,
            compiled: resolved.compiledMotion,
          };
        }
      }
      if (isTarget) {
        activeSpriteKey = "__camera__";
      }
    } else if (node.type === "dialogue") {
      // Real Ren'Py `000window.rpy`: `"say"` IS in `config.window_auto_show`, and always renders while speaking
      if (windowAuto) {
        persistentWindow = true;
      }
      windowVisible = true;
      menuOverlay = null;
      const charDef = (state?.characters || []).find((c) => c.id === node.dialogueCharacterId);
      const rawSpeaker = charDef?.displayName || charDef?.name || (node.dialogueSpeaker && node.dialogueSpeaker !== "Narrator" ? node.dialogueSpeaker : "");
      const speakerName = rawSpeaker
        ? `${charDef?.whoPrefix || ""}${rawSpeaker}${charDef?.whoSuffix || ""}`
        : "";
      const speakerColor = charDef?.whoColor || charDef?.color || "";
      const whatColor = charDef?.whatColor || "";
      const lineTexts = (Array.isArray(node.dialogueLines) && node.dialogueLines.length)
        ? node.dialogueLines.map((l) => `${l?.text || ""}`.trim()).filter(Boolean)
        : `${node.content || ""}`.split(/\r?\n\s*\r?\n/).map((s) => s.trim()).filter(Boolean);
      const activeLine = lineTexts.length
        ? (isTarget ? lineTexts[0] : lineTexts[lineTexts.length - 1])
        : "...";
      const fullText = `${charDef?.whatPrefix || ""}${activeLine}${charDef?.whatSuffix || ""}`;

      if (node.dialogueNvlClear === "before") {
        nvlHistory = [];
      }

      const charKind = charDef?.kind || "adv";
      let mode = "adv";
      if (node.dialogueMultipleEnabled && `${node.dialogueMultipleText || ""}`.trim()) {
        mode = "multiple";
      } else if (charKind === "bubble" || node.dialogueBubbleEnabled) {
        mode = "bubble";
      } else if (charKind === "nvl") {
        mode = "nvl";
        nvlHistory.push({ speaker: speakerName, color: speakerColor, text: fullText });
        if (nvlHistory.length > 6) nvlHistory = nvlHistory.slice(-6);
      } else {
        nvlHistory = [];
      }

      let partnerSpeaker = "";
      let partnerColor = "";
      let partnerText = "";
      if (mode === "multiple") {
        const partnerDef = (state?.characters || []).find((c) => c.id === node.dialogueMultipleSpeakerId);
        partnerSpeaker = partnerDef?.displayName || partnerDef?.name || "";
        partnerColor = partnerDef?.whoColor || partnerDef?.color || "";
        partnerText = `${node.dialogueMultipleText || ""}`.trim();
      }

      dialogue = {
        nodeId: node.id,
        mode,
        speaker: speakerName,
        color: speakerColor,
        whatColor,
        text: fullText,
        sideImage: findSideImageForCharacter(state, charDef, assetLoader),
        bubbleArea: mode === "bubble" ? normalizeBubbleArea(node.dialogueBubbleArea, screenSize) : null,
        bubbleTail: mode === "bubble" ? normalizeBubbleTail(node.dialogueBubbleTail) : "bottom_left",
        nvlEntries: mode === "nvl" ? nvlHistory.map((e) => ({ ...e })) : [],
        partnerSpeaker,
        partnerColor,
        partnerText,
      };

      if (!isTarget && node.dialogueNvlClear === "after") {
        nvlHistory = [];
      }
    } else if (node.type === "menu") {
      const prompt = `${node.menuPrompt || ""}`.trim();
      if (prompt) {
        // Real Ren'Py: `"menu-with-caption"` IS in `config.window_auto_show`
        if (windowAuto) {
          persistentWindow = true;
        }
        windowVisible = true;
        dialogue = {
          nodeId: node.id,
          speaker: "",
          color: "",
          whatColor: "",
          text: prompt,
          sideImage: null,
        };
      } else {
        // Real Ren'Py: captionless `"menu"` IS in `config.window_auto_hide`
        if (windowAuto) {
          persistentWindow = false;
        }
        windowVisible = persistentWindow;
        if (!persistentWindow) {
          dialogue = null;
        }
      }
      menuOverlay = {
        nodeId: node.id,
        choices: (Array.isArray(node.menuChoices) ? node.menuChoices : []).map((c, idx) => ({
          id: c.id || `choice_${idx}`,
          text: `${c.text || ""}`.trim() || `Choice ${idx + 1}`,
        })),
      };
    } else if (node.type === "screen") {
      menuOverlay = null;
      // Real Ren'Py: `"call screen"` IS in `config.window_auto_hide`, while `show screen` / `hide screen` are not
      if (node.screenMode === "call" && windowAuto) {
        persistentWindow = false;
        dialogue = null;
      }
      windowVisible = persistentWindow;
    } else if (node.type === "pause") {
      menuOverlay = null;
      if (node.pauseWindowAction === "hide") {
        windowAuto = false;
        persistentWindow = false;
        dialogue = null;
      } else if (node.pauseWindowAction === "show") {
        windowAuto = false;
        persistentWindow = true;
      } else if (node.pauseWindowAction === "auto") {
        windowAuto = true;
      }
      windowVisible = persistentWindow;
    } else if (node.type === "raw") {
      menuOverlay = null;
      const rawLines = `${node.content || ""}`.split(/\r?\n/).map((l) => l.trim());
      rawLines.forEach((line) => {
        if (/^window\s+hide\b/.test(line)) {
          windowAuto = false;
          persistentWindow = false;
          dialogue = null;
        } else if (/^window\s+show\b/.test(line)) {
          windowAuto = false;
          persistentWindow = true;
        } else if (/^window\s+auto\b/.test(line)) {
          windowAuto = true;
        }
      });
      windowVisible = persistentWindow;
    } else if (node.type === "animation") {
      windowVisible = persistentWindow;
      if (isTarget || stepIndex === path.length - 1) {
        activeTransition = node.animationTransition || "dissolve";
      }
    } else {
      windowVisible = persistentWindow;
    }
  });

  // Sort sprites by zorder, then behind constraint, then insertion order
  const sprites = Array.from(spriteMap.values()).sort((a, b) => {
    if (a.zorder !== b.zorder) return a.zorder - b.zorder;
    if (a.behind && a.behind.split(/[,\s]+/).includes(b.key)) return -1;
    if (b.behind && b.behind.split(/[,\s]+/).includes(a.key)) return 1;
    return a.order - b.order;
  });

  return {
    screenSize,
    targetNodeId,
    background,
    sprites,
    camera,
    dialogue,
    menuOverlay,
    windowVisible,
    windowAuto,
    persistentWindow,
    activeSpriteKey,
    activeTransition,
    activePlayback,
    branchPoints,
    disconnectedFromStart,
    inheritedFromLabel,
    pathNodes: path,
    pathNodeIds: path.map((n) => n.id),
  };
}
