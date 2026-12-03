/* Ren'Py Visual Editor — v0.8 GUI Editor ES Module Bootstrap */

import { StageAssetLoader } from "../stage/asset_loader.js";
import { registerGuiWorkbenchI18n } from "./gui_i18n.js";
import { NineSliceModal } from "./nine_slice.js";
import { QuickThemeWorkbench } from "./quick_theme.js";
import { VisualCanvasWorkbench } from "./visual_canvas.js";

registerGuiWorkbenchI18n();

function bootGuiWorkbench() {
  const guiStudio = window.__guiStudio;
  const quickHost = document.getElementById("quickThemeMount");
  const canvasHost = document.getElementById("visualCanvasMount");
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

  const syncAll = () => {
    const active = guiStudio.getActiveSectionId?.();
    if (active === "quickThemeSection") {
      quickTheme?.render();
    } else if (active === "visualCanvasSection") {
      visualCanvas?.render();
    }
  };

  quickTheme = new QuickThemeWorkbench(quickHost, {
    guiStudio,
    assetLoader,
    nineSliceModal,
    onChanged: () => {
      if (guiStudio.getActiveSectionId?.() === "visualCanvasSection") {
        visualCanvas?.render();
      }
    },
  });

  visualCanvas = new VisualCanvasWorkbench(canvasHost, {
    guiStudio,
    assetLoader,
    nineSliceModal,
    onChanged: () => {
      if (guiStudio.getActiveSectionId?.() === "quickThemeSection") {
        quickTheme?.render();
      }
    },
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
  });

  window.addEventListener("visual-editor-locale-changed", () => {
    syncAll();
  });

  window.__guiWorkbench = {
    getAssetLoader: () => assetLoader,
    openNineSlice: (opts) => nineSliceModal.open(opts),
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
