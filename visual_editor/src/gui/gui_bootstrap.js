/* Ren'Py Visual Editor — Unified Single-Canvas GUI Studio ES Module Bootstrap */

import { StageAssetLoader } from "../stage/asset_loader.js";
import { registerGuiWorkbenchI18n } from "./gui_i18n.js";
import { exportGuiDirectly, previewGuiScreenInRenpy } from "./gui_preview_launcher.js";
import { NineSliceModal } from "./nine_slice.js";
import { UnifiedGuiStudio } from "./gui_studio.js";

registerGuiWorkbenchI18n();

function bootGuiWorkbench() {
  const guiStudio = window.__guiStudio;
  const studioHost = document.getElementById("guiStudioMount");
  const modalHost = document.getElementById("guiNineSliceHost");
  if (!guiStudio || !studioHost || !modalHost) {
    return;
  }

  const cfg = guiStudio.getBridgeConfig?.() || {};
  const assetLoader = new StageAssetLoader({
    bridgeUrl: cfg.bridgeUrl || "",
    bridgeToken: cfg.bridgeToken || "",
  });

  const nineSliceModal = new NineSliceModal(modalHost);

  const studio = new UnifiedGuiStudio(studioHost, {
    guiStudio,
    assetLoader,
    nineSliceModal,
    modalHost,
  });

  // Collapsible Advanced & Code navigation drawer
  const advToggle = document.getElementById("guiAdvancedToggle");
  const advGroup = document.getElementById("guiAdvancedGroup");
  const setAdvExpanded = (expanded) => {
    if (!advToggle || !advGroup) return;
    advToggle.setAttribute("aria-expanded", expanded ? "true" : "false");
    advToggle.classList.toggle("is-expanded", expanded);
    advGroup.classList.toggle("is-collapsed", !expanded);
  };
  advToggle?.addEventListener("click", () => {
    const isExpanded = advToggle.getAttribute("aria-expanded") === "true";
    setAdvExpanded(!isExpanded);
  });

  const syncAll = () => {
    const active = guiStudio.getActiveSectionId?.();
    if (active && active !== "guiStudioSection") {
      setAdvExpanded(true);
    }
    if (active === "guiStudioSection") {
      studio.render();
    }
  };

  // Topbar direct Export GUI .rpy & Preview Screen in Ren'Py buttons
  const exportBtn = document.getElementById("guiExportButton");
  const previewBtn = document.getElementById("guiPreviewRenpyButton");

  exportBtn?.addEventListener("click", async () => {
    exportBtn.disabled = true;
    try {
      await exportGuiDirectly(guiStudio);
    } catch (err) {
      console.error(err);
      guiStudio.setStatus(`Export failed: ${err.message}`);
    } finally {
      exportBtn.disabled = false;
    }
  });

  previewBtn?.addEventListener("click", async () => {
    previewBtn.disabled = true;
    try {
      const target = studio.getActivePreviewTarget();
      await previewGuiScreenInRenpy(guiStudio, target);
    } catch (err) {
      console.error(err);
      guiStudio.setStatus(`Preview launch failed: ${err.message}`);
    } finally {
      previewBtn.disabled = false;
    }
  });

  const prevHooks = window.__guiStudioHooks || {};
  window.__guiStudioHooks = {
    ...prevHooks,
    onRender() {
      prevHooks.onRender?.();
      syncAll();
    },
  };

  window.addEventListener("visual-editor-stage-font-loaded", () => {
    studio.renderCanvas();
  });

  window.addEventListener("visual-editor-locale-changed", () => {
    syncAll();
  });

  window.__guiWorkbench = {
    getAssetLoader: () => assetLoader,
    getStudio: () => studio,
    openNineSlice: (opts) => nineSliceModal.open(opts),
    setOfficialScreen: (screenId) => studio.selectOfficialScreen(screenId),
    setRightTab: (tab) => studio.setRightTab(tab),
    createFromTemplate: (tplId) => studio.createScreenFromTemplate(tplId),
    exportGuiDirectly: () => exportGuiDirectly(guiStudio),
    refresh: () => syncAll(),
  };

  window.visualEditorI18n?.applyTranslations?.();
  syncAll();

  assetLoader.refresh().then(() => {
    syncAll();
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootGuiWorkbench, { once: true });
} else {
  bootGuiWorkbench();
}
