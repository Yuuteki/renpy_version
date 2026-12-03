/* Ren'Py Visual Editor — Upstream Scene Graph Context Replayer (v0.7+) */

import {
  BUILTIN_POSITIONS,
  DEFAULT_MATRIX_COLOR,
  normalizeStageTransform,
} from "./stage_math.js";
import {
  compileStageMotion,
  normalizeStageMotion,
} from "./atl_engine.js";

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
    if (l2d) return { ...l2d, type: "live2d" };
  }
  return null;
}

function findTransformDef(state, refName) {
  const clean = `${refName || ""}`.trim();
  if (!clean) return null;
  const list = Array.isArray(state?.transforms) ? state.transforms : [];
  return list.find((t) => t.id === clean || t.name === clean) || null;
}

/**
 * Find the upstream execution chain from graph start node to targetNodeId.
 * Also reports branch decision nodes along the path so the UI can allow switching branches.
 */
export function resolveUpstreamPath(graph, targetNodeId, branchOverrides = {}) {
  if (!graph || !Array.isArray(graph.nodes) || !graph.nodes.length) {
    return { path: [], branchPoints: [] };
  }

  const nodeMap = new Map(graph.nodes.map((n) => [n.id, n]));
  const target = nodeMap.get(targetNodeId);
  if (!target) {
    return { path: [], branchPoints: [] };
  }

  const startNode = graph.nodes.find((n) => n.type === "start") || graph.nodes[0];
  if (!startNode || startNode.id === targetNodeId) {
    return { path: [target], branchPoints: [] };
  }

  const outgoing = new Map();
  (graph.edges || []).forEach((edge) => {
    if (!outgoing.has(edge.fromNodeId)) {
      outgoing.set(edge.fromNodeId, []);
    }
    outgoing.get(edge.fromNodeId).push(edge);
  });

  // BFS from startNode to find shortest path to targetNodeId, prioritizing overridden branch edges
  const queue = [{ nodeId: startNode.id, path: [startNode.id], decisions: [] }];
  const visited = new Set([startNode.id]);

  while (queue.length) {
    const current = queue.shift();
    const edges = outgoing.get(current.nodeId) || [];
    const overridePort = branchOverrides[current.nodeId];

    // Sort so overridden branch port comes first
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

  // Fallback when targetNode is currently disconnected from start: replay just the target node itself
  return { path: [target], branchPoints: [] };
}

function resolveLayeredImageLayers(imageDef, selections, assetLoader) {
  const layers = [];
  if (!imageDef) return layers;

  if (imageDef.type === "layered") {
    const alwaysList = Array.isArray(imageDef.layeredAlways) ? imageDef.layeredAlways : [];
    alwaysList.forEach((entry) => {
      if (entry?.displayable) {
        const url = assetLoader.buildProjectFileUrl(entry.displayable);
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
        const url = assetLoader.buildProjectFileUrl(chosen.displayable);
        if (url) layers.push({ url, path: chosen.displayable });
      }
    });
  } else if (imageDef.type === "composite") {
    const compLayers = Array.isArray(imageDef.compositeLayers) ? imageDef.compositeLayers : [];
    compLayers.forEach((layer) => {
      if (layer?.displayable) {
        const url = assetLoader.buildProjectFileUrl(layer.displayable);
        if (url) {
          layers.push({
            url,
            path: layer.displayable,
            x: Number(layer.x) || 0,
            y: Number(layer.y) || 0,
          });
        }
      }
    });
  }
  return layers;
}

function resolveNodeTransformAndMotion(state, node, existingTransform = null, { isCamera = false } = {}) {
  const defaultPreset = isCamera ? "truecenter" : "center";
  let base = existingTransform
    ? normalizeStageTransform(existingTransform, defaultPreset)
    : normalizeStageTransform(null, defaultPreset);

  let motion = normalizeStageMotion(node.stageMotion);

  // 1. Parse `at` transforms (comma-separated list e.g. "left, slide_in")
  const atList = `${node.imageAt || ""}`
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

/**
 * Replay the scene state up to `targetNodeId` so the 16:9 Stage shows exact visual context.
 */
export function buildStageContextSnapshot(state, graph, targetNodeId, assetLoader, branchOverrides = {}) {
  const screenSize = assetLoader?.screenSize || { width: 1920, height: 1080 };
  const { path, branchPoints } = resolveUpstreamPath(graph, targetNodeId, branchOverrides);

  let background = null;
  const spriteMap = new Map();
  let insertionOrder = 0;
  let camera = {
    transform: normalizeStageTransform(null, "truecenter"),
    perspective: false,
    activeMotion: null,
    nodeId: null,
  };
  let dialogue = null;
  let windowVisible = false;
  let activeSpriteKey = null;
  let activeTransition = null;
  let activePlayback = null;

  path.forEach((node, stepIndex) => {
    const isTarget = node.id === targetNodeId;

    if (node.type === "image") {
      const mode = node.imageMode || "show";
      const imageDef = findImageDef(state, node);
      const imageName = `${node.imageName || imageDef?.name || ""}`.trim();

      if (mode === "scene") {
        spriteMap.clear();
        activeSpriteKey = null;
        if (imageName) {
          const asset = assetLoader
            ? assetLoader.resolveImageAsset(imageDef, imageName)
            : { kind: "placeholder", label: imageName, width: screenSize.width, height: screenSize.height };
          const resolved = resolveNodeTransformAndMotion(state, node, {
            coordMode: "relative",
            xpos: 0.5,
            ypos: 0.5,
            xanchor: 0.5,
            yanchor: 0.5,
            zoom: 1,
            xzoom: 1,
            yzoom: 1,
            rotate: 0,
            alpha: 1,
            zpos: 0,
            matrixcolor: { ...DEFAULT_MATRIX_COLOR },
          });
          background = {
            nodeId: node.id,
            name: imageName,
            asset,
            layers: (asset.kind === "layered" || asset.kind === "composite")
              ? resolveLayeredImageLayers(imageDef, node.imageLayeredSelections, assetLoader)
              : [],
            transform: isTarget ? resolved.restingTransform : resolved.restingTransform,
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
            asset: { kind: "solid", color: "#07090d", width: screenSize.width, height: screenSize.height },
            layers: [],
            transform: normalizeStageTransform(null, "truecenter"),
          };
        }
      } else if (mode === "hide") {
        const tag = getImagePrimaryTag(imageName, node.imageAlias);
        spriteMap.delete(tag);
      } else {
        // show
        const tag = getImagePrimaryTag(imageName, node.imageAlias);
        const prev = spriteMap.get(tag);
        const asset = imageDef?.type === "live2d"
          ? { kind: "live2d", label: `${imageDef.name || imageName} (Live2D)`, width: 580, height: 960 }
          : (assetLoader
            ? assetLoader.resolveImageAsset(imageDef, imageName)
            : { kind: "placeholder", label: imageName || tag, width: 520, height: 900 });

        const resolved = resolveNodeTransformAndMotion(state, node, prev?.transform || null);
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
      windowVisible = true;
      const charDef = (state?.characters || []).find((c) => c.id === node.dialogueCharacterId);
      const speakerName = charDef?.displayName || charDef?.name || (node.dialogueSpeaker && node.dialogueSpeaker !== "Narrator" ? node.dialogueSpeaker : "");
      const speakerColor = charDef?.color || "#f26d5b";
      const firstLine = (Array.isArray(node.dialogueLines) && node.dialogueLines.length)
        ? node.dialogueLines[0]?.text
        : `${node.content || ""}`.split(/\r?\n\s*\r?\n/)[0];
      dialogue = {
        nodeId: node.id,
        speaker: speakerName,
        color: speakerColor,
        text: `${firstLine || "..."}`.trim(),
      };
    } else if (node.type === "pause") {
      if (node.pauseWindowAction === "hide") {
        windowVisible = false;
      } else if (node.pauseWindowAction === "show") {
        windowVisible = true;
      }
    } else if (node.type === "animation") {
      if (isTarget || stepIndex === path.length - 1) {
        activeTransition = node.animationTransition || "dissolve";
      }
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
    windowVisible,
    activeSpriteKey,
    activeTransition,
    activePlayback,
    branchPoints,
    pathNodeIds: path.map((n) => n.id),
  };
}
