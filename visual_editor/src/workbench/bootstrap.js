/* Ren'Py Visual Editor — v0.8 Workbench Efficiency & Engine Loop Bootstrap */

import { registerWorkbenchI18n } from "./workbench_i18n.js";
import { EngineLoopController } from "./engine_loop.js";
import { GraphEfficiencyController } from "./graph_tools.js";
import { ScriptBatchImporterModal } from "./script_import.js";
import { AssetBrowserEnhancer } from "./asset_dnd.js";

registerWorkbenchI18n();

function bootWorkbench() {
  const studio = window.__renpyStudio;
  if (!studio) return;

  const getStageController = () => window.__renpyStageController || null;

  const engineLoop = new EngineLoopController(studio, {
    getAssetLoader: () => getStageController()?.getAssetLoader?.() || null,
  });
  const graphTools = new GraphEfficiencyController(studio);
  const scriptImporter = new ScriptBatchImporterModal(studio);
  const assetEnhancer = new AssetBrowserEnhancer(studio, {
    getAssetLoader: () => getStageController()?.getAssetLoader?.() || null,
  });

  // Keep Group Frames transform strictly locked to #graphNodes pan/zoom
  const graphNodesEl = studio.getGraphNodesEl?.();
  if (graphNodesEl && graphTools.groupsLayerEl) {
    const syncTransform = () => {
      graphTools.groupsLayerEl.style.transform = graphNodesEl.style.transform || "";
    };
    new MutationObserver(syncTransform).observe(graphNodesEl, {
      attributes: true,
      attributeFilter: ["style"],
    });
    syncTransform();
  }

  // Chain cleanly onto __renpyStudioHooks without clobbering studio_ux.js or stage/bootstrap.js
  const prevHooks = window.__renpyStudioHooks || {};
  window.__renpyStudioHooks = {
    ...prevHooks,
    onRender() {
      prevHooks.onRender?.();
      graphTools.syncAfterRender();
      assetEnhancer.enhanceSidebarLists();
    },
    onSelectionChange(nodeId) {
      prevHooks.onSelectionChange?.(nodeId);
    },
    onPanelChange() {
      prevHooks.onPanelChange?.();
    },
  };

  window.addEventListener("visual-editor-locale-changed", () => {
    engineLoop.refreshLocale();
    graphTools.refreshLocale();
    scriptImporter.refreshLocale();
  });

  window.__renpyWorkbench = {
    runLint: () => engineLoop.runLint(),
    launchGame: () => engineLoop.launchFullGame(),
    openScriptImporter: () => scriptImporter.open(),
    addGroupFrame: (bounds) => graphTools.addGroupFrame(bounds),
    setMultiSelection: (ids) => graphTools.setSelection(ids),
    getMultiSelection: () => Array.from(graphTools.selectedIds),
    copySelection: () => graphTools.copySelection(),
    pasteClipboard: () => graphTools.pasteClipboard(),
    alignSelected: (axis) => graphTools.alignSelected(axis),
    distributeSelected: () => graphTools.distributeSelected(),
    createNodeFromAssetDrop: (payload, pt) => assetEnhancer.createNodeFromAssetDrop(payload, pt),
  };

  window.visualEditorI18n?.applyTranslations?.();
  graphTools.syncAfterRender();
  assetEnhancer.enhanceSidebarLists();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootWorkbench, { once: true });
} else {
  bootWorkbench();
}
