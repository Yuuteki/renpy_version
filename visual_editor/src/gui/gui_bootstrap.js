/* Ren'Py Visual Editor — Full GUI Studio ES Module Bootstrap */

import { StageAssetLoader } from "../stage/asset_loader.js";
import { registerGuiWorkbenchI18n } from "./gui_i18n.js";
import { exportGuiDirectly, previewGuiScreenInRenpy } from "./gui_preview_launcher.js";
import { NineSliceModal } from "./nine_slice.js";
import { QuickThemeWorkbench } from "./quick_theme.js";
import { ScreenBuilderWorkbench } from "./screen_builder.js";
import { VisualCanvasWorkbench } from "./visual_canvas.js";

registerGuiWorkbenchI18n();

function bootGuiWorkbench() {
  const guiStudio = window.__guiStudio;
  const quickHost = document.getElementById("quickThemeMount");
  const canvasHost = document.getElementById("visualCanvasMount");
  const builderHost = document.getElementById("screenBuilderMount");
  const modalHost = document.getElementById("guiNineSliceHost");
  if (!guiStudio || !quickHost || !canvasHost || !modalHost) {
    return;
  }

  const cfg = guiStudio.getBridgeConfig?.() || {};
  const assetLoader = new StageAssetLoader({
    bridgeUrl: cfg.bridgeUrl || "",
    bridgeToken: cfg.bridgeToken || "",
  });

  const nineSliceModal = new NineSliceModal(modalHost);

  let quickTheme = null;
  let visualCanvas = null;
  let screenBuilder = null;

  const syncAll = () => {
    const active = guiStudio.getActiveSectionId?.();
    if (active === "quickThemeSection") {
      quickTheme?.render();
    } else if (active === "visualCanvasSection") {
      visualCanvas?.render();
    } else if (active === "screenBuilderSection") {
      screenBuilder?.render();
    }
  };

  quickTheme = new QuickThemeWorkbench(quickHost, {
    guiStudio,
    assetLoader,
    nineSliceModal,
    onOpenVisualScreen: (screenId) => {
      visualCanvas?.setActiveScreen?.(screenId);
    },
    onChanged: () => {
      const active = guiStudio.getActiveSectionId?.();
      if (active === "visualCanvasSection") visualCanvas?.render();
      if (active === "screenBuilderSection") screenBuilder?.render();
    },
  });

  visualCanvas = new VisualCanvasWorkbench(canvasHost, {
    guiStudio,
    assetLoader,
    nineSliceModal,
    onChanged: () => {
      const active = guiStudio.getActiveSectionId?.();
      if (active === "quickThemeSection") quickTheme?.render();
      if (active === "screenBuilderSection") screenBuilder?.render();
    },
  });

  if (builderHost) {
    screenBuilder = new ScreenBuilderWorkbench(builderHost, {
      guiStudio,
      assetLoader,
      onChanged: () => {
        const active = guiStudio.getActiveSectionId?.();
        if (active === "quickThemeSection") quickTheme?.render();
        if (active === "visualCanvasSection") visualCanvas?.render();
      },
    });
  }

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
      const active = guiStudio.getActiveSectionId?.();
      let target = "say";
      if (active === "visualCanvasSection") {
        target = visualCanvas?.getActiveScreen?.() || "say";
      } else if (active === "quickThemeSection") {
        target = quickTheme?.previewScreen || "say";
      } else if (active === "screenBuilderSection") {
        target = screenBuilder?.getActiveScreenName?.() || "say";
      }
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
    quickTheme?.renderPreview();
    visualCanvas?.renderCanvas();
    screenBuilder?.renderCanvas();
  });

  window.addEventListener("visual-editor-locale-changed", () => {
    syncAll();
  });

  window.__guiWorkbench = {
    getAssetLoader: () => assetLoader,
    openNineSlice: (opts) => nineSliceModal.open(opts),
    setVisualScreen: (screenId) => visualCanvas?.setActiveScreen?.(screenId),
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
