/* Ren'Py Visual Editor — Stage Director, Multi-Track ATL, Custom Transition VFX & Frame/Blink Studio Bootstrap */

import { generateStageAtlLines, formatTransformDefinitionCode } from "./atl_engine.js";
import { buildTransitionExpression, TransitionStudioController } from "../core/transition_builder.js";
import { FrameAnimStudioController } from "./frame_anim_editor.js";
import { StageAssetLoader } from "./asset_loader.js";
import { PipStageController } from "./pip_stage.js";
import { StageDirectorModal } from "./director_modal.js";
import { StageSidebarPanels } from "./panels.js";
import { registerStageI18n, st } from "./stage_i18n.js";
import { registerV09I18n } from "../core/v09_features.js";

// 1. Register synchronous ATL & Transition codegen bridge immediately for app.js
window.__renpyStageEngine = {
  generateStageAtlLines,
  formatTransformDefinitionCode,
  buildTransitionExpression,
};

// 2. Register pure-UTF-8 translations for stage, timeline, transition VFX, and frame studio keys
registerStageI18n();
registerV09I18n();

function summarizeStageMotionBadge(node) {
  if (!node) return st("stage.cta.static");
  const m = node.stageMotion;
  if (m?.mode === "preset" && m.presetId) {
    return `${st("stage.cta.preset_prefix")} ${m.presetId}`;
  }
  if (m?.mode === "channels") {
    const chEntries = Object.values(m.channels || {}).filter((arr) => Array.isArray(arr) && arr.length > 0);
    const totalKfs = chEntries.reduce((sum, arr) => sum + arr.length, 0);
    if (totalKfs > 0) {
      return `${chEntries.length}ch · ${totalKfs}kf`;
    }
  }
  if (m?.mode === "keyframes") {
    const kfCount = Array.isArray(m.keyframes) ? m.keyframes.length : 0;
    const pCount = Array.isArray(m.parallelTracks)
      ? m.parallelTracks.filter((t) => t?.enabled !== false && (t?.keyframes?.length || 0) > 0).length
      : 0;
    if (kfCount > 0 || pCount > 0) {
      return pCount > 0 ? `${kfCount} kf · ${pCount} parallel` : `${kfCount} kf`;
    }
  }
  if (node.stageTransform?.enabled) {
    return st("stage.cta.positioned");
  }
  return st("stage.cta.static");
}

function bootStageWorkspace() {
  const studio = window.__renpyStudio;
  const pipHost = document.getElementById("stagePipHost");
  const directorHost = document.getElementById("stageDirectorHost");
  if (!studio || !pipHost || !directorHost) {
    return;
  }

  const bridgeCfg = studio.getBridgeConfig?.() || {};
  const assetLoader = new StageAssetLoader({
    bridgeUrl: bridgeCfg.bridgeUrl || "",
    bridgeToken: bridgeCfg.bridgeToken || "",
  });

  let pipController = null;
  let directorModal = null;
  let sidebarPanels = null;
  let transitionStudio = null;
  let frameAnimStudio = null;

  const imageStageCtaEl = document.getElementById("imageStageDirectorCta");
  const imageStageBadgeEl = document.getElementById("imageStageDirectorBadge");
  const imageOpenStageBtn = document.getElementById("imageOpenStageDirectorBtn");
  const cameraStageBadgeEl = document.getElementById("cameraStageDirectorBadge");
  const cameraOpenStageBtn = document.getElementById("cameraOpenStageDirectorBtn");

  const getSelectedNode = () => {
    const graph = studio.getActiveGraph?.();
    if (!graph?.selectedNodeId) return null;
    return graph.nodes.find((n) => n.id === graph.selectedNodeId) || null;
  };

  const syncInspectorStageCta = (node) => {
    if (!node) return;
    if (node.type === "image") {
      const mode = node.imageMode || "show";
      imageStageCtaEl?.classList.toggle("hidden", mode === "hide");
      if (imageStageBadgeEl) {
        imageStageBadgeEl.textContent = summarizeStageMotionBadge(node);
      }
    } else if (node.type === "camera") {
      if (cameraStageBadgeEl) {
        cameraStageBadgeEl.textContent = summarizeStageMotionBadge(node);
      }
    }
  };

  const syncInspectorStudios = (node) => {
    const target = node || getSelectedNode();
    if (!target) return;
    syncInspectorStageCta(target);
    if (target.type === "animation") {
      transitionStudio?.sync(target);
    }
  };

  directorModal = new StageDirectorModal(directorHost, {
    studio,
    assetLoader,
    onApplied: () => {
      pipController?.refresh();
      sidebarPanels?.renderTransforms();
      syncInspectorStudios(getSelectedNode());
    },
  });

  pipController = new PipStageController(pipHost, {
    studio,
    assetLoader,
    onExpand: (nodeId) => {
      directorModal.openForNode(nodeId);
    },
  });

  sidebarPanels = new StageSidebarPanels({
    studio,
    onEditTransform: (transformId) => {
      directorModal.openForTransform(transformId);
    },
  });

  transitionStudio = new TransitionStudioController({
    studio,
    assetLoader,
    onPreviewPip: (presetHint) => {
      pipController?.viewport?.playTransitionPreview?.(presetHint);
    },
  });

  frameAnimStudio = new FrameAnimStudioController({
    studio,
    assetLoader,
  });

  imageOpenStageBtn?.addEventListener("click", () => {
    const node = getSelectedNode();
    if (node && node.type === "image" && (node.imageMode || "show") !== "hide") {
      directorModal.openForNode(node.id);
    }
  });

  cameraOpenStageBtn?.addEventListener("click", () => {
    const node = getSelectedNode();
    if (node && node.type === "camera") {
      directorModal.openForNode(node.id);
    }
  });

  // Chain cleanly onto existing studio_ux.js hooks without clobbering them
  const prevHooks = window.__renpyStudioHooks || {};
  window.__renpyStudioHooks = {
    ...prevHooks,
    onRender() {
      prevHooks.onRender?.();
      pipController.refresh();
      sidebarPanels.renderTransforms();
      syncInspectorStudios(getSelectedNode());
    },
    onSelectionChange(nodeId) {
      prevHooks.onSelectionChange?.(nodeId);
      pipController.refresh();
      syncInspectorStudios(getSelectedNode());
    },
    onPanelChange() {
      prevHooks.onPanelChange?.();
      pipController.syncLayout();
    },
  };

  window.addEventListener("visual-editor-locale-changed", () => {
    syncInspectorStudios(getSelectedNode());
    const activeImg = studio.getActiveImageDefinition?.();
    if (activeImg?.atlEnabled) {
      frameAnimStudio.render(activeImg);
    }
  });

  window.__renpyStageController = {
    togglePip: (force) => pipController.toggleVisible(force),
    syncLayout: () => pipController.syncLayout(),
    refreshStage: () => pipController.refresh(),
    refreshAssets: () => assetLoader.refresh().then(() => pipController.refresh()),
    openDirectorForNode: (nodeId) => directorModal.openForNode(nodeId),
    openDirectorForTransform: (transformId) => directorModal.openForTransform(transformId),
    isDirectorOpen: () => Boolean(directorModal?.isOpen),
    getAssetLoader: () => assetLoader,
    syncInspectorStudios,
    syncFrameAnimStudio: (image) => frameAnimStudio.render(image),
  };

  // Load real project images/fonts/screen dimensions from Bridge & refresh PiP
  assetLoader.refresh().then(() => {
    pipController.refresh();
    syncInspectorStudios(getSelectedNode());
    const activeImg = studio.getActiveImageDefinition?.();
    if (activeImg?.atlEnabled) {
      frameAnimStudio.render(activeImg);
    }
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootStageWorkspace, { once: true });
} else {
  bootStageWorkspace();
}
