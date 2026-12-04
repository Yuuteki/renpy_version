/* Ren'Py Visual Editor — v0.7 Stage & Motion ES Module Bootstrap */

import { generateStageAtlLines, formatTransformDefinitionCode } from "./atl_engine.js";
import { StageAssetLoader } from "./asset_loader.js";
import { PipStageController } from "./pip_stage.js";
import { StageDirectorModal } from "./director_modal.js";
import { StageSidebarPanels } from "./panels.js";
import { registerStageI18n } from "./stage_i18n.js";
import { registerV09I18n } from "../core/v09_features.js";

// 1. Register synchronous ATL engine bridge immediately for app.js codegen
window.__renpyStageEngine = {
  generateStageAtlLines,
  formatTransformDefinitionCode,
};

// 2. Register pure-UTF-8 translations for v0.7 & v0.9 stage/narrative/motion keys
registerStageI18n();
registerV09I18n();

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

  directorModal = new StageDirectorModal(directorHost, {
    studio,
    assetLoader,
    onApplied: () => {
      pipController?.refresh();
      sidebarPanels?.renderTransforms();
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

  // Chain cleanly onto existing studio_ux.js hooks without clobbering them
  const prevHooks = window.__renpyStudioHooks || {};
  window.__renpyStudioHooks = {
    ...prevHooks,
    onRender() {
      prevHooks.onRender?.();
      pipController.refresh();
      sidebarPanels.renderTransforms();
    },
    onSelectionChange(nodeId) {
      prevHooks.onSelectionChange?.(nodeId);
      pipController.refresh();
    },
    onPanelChange() {
      prevHooks.onPanelChange?.();
      pipController.syncLayout();
    },
  };

  window.__renpyStageController = {
    togglePip: (force) => pipController.toggleVisible(force),
    syncLayout: () => pipController.syncLayout(),
    refreshStage: () => pipController.refresh(),
    refreshAssets: () => assetLoader.refresh().then(() => pipController.refresh()),
    openDirectorForNode: (nodeId) => directorModal.openForNode(nodeId),
    openDirectorForTransform: (transformId) => directorModal.openForTransform(transformId),
    isDirectorOpen: () => Boolean(directorModal?.isOpen),
    getAssetLoader: () => assetLoader,
  };

  // Load real project images/fonts/screen dimensions from Bridge & refresh PiP
  assetLoader.refresh().then(() => {
    pipController.refresh();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootStageWorkspace, { once: true });
} else {
  bootStageWorkspace();
}
