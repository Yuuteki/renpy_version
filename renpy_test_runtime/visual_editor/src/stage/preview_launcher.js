/* Ren'Py Visual Editor — Real Ren'Py Play-from-Node Preview Launcher (v0.7+) */

import { generateStageAtlLines } from "./atl_engine.js";

function escapeRenpyStr(text) {
  return `${text || ""}`
    .replaceAll("\\", "\\\\")
    .replaceAll('"', '\\"')
    .replace(/\r?\n/g, "\\n");
}

function formatNodeForPreview(state, node) {
  const out = [];
  if (!node || node.type === "start") {
    return out;
  }

  if (node.type === "image") {
    const mode = node.imageMode || "show";
    const imageName = `${node.imageName || ""}`.trim();
    const layer = `${node.imageLayer || ""}`.trim();
    const alias = `${node.imageAlias || ""}`.trim();
    const behind = `${node.imageBehind || ""}`.trim();
    const zorder = `${node.imageZorder ?? ""}`.trim();
    const rawAt = `${node.imageAt || ""}`.split(",").map((s) => s.trim()).filter(Boolean);
    const ref = mode !== "hide" && node.stageMotion?.exportMode === "transform"
      ? `${node.stageMotion?.transformRef || ""}`.trim()
      : "";
    if (ref && !rawAt.includes(ref)) rawAt.push(ref);
    const at = rawAt.join(", ");

    const inlineMotion = ref ? null : node.stageMotion;
    const atl = mode === "hide" ? [] : generateStageAtlLines(node.stageTransform, inlineMotion, { isCamera: false });

    const parts = [];
    if (mode === "scene") {
      parts.push("scene");
      if (imageName) parts.push(imageName);
      if (at) parts.push("at", at);
      if (layer) parts.push("onlayer", layer);
    } else if (mode === "hide") {
      parts.push("hide", imageName || "image_tag");
      if (layer) parts.push("onlayer", layer);
    } else {
      parts.push("show", imageName || "image_name");
      if (alias) parts.push("as", alias);
      if (at) parts.push("at", at);
      if (behind) parts.push("behind", behind);
      if (layer) parts.push("onlayer", layer);
      if (zorder) parts.push("zorder", zorder);
    }

    if (atl.length) {
      out.push(`    ${parts.join(" ")}:`);
      atl.forEach((line) => out.push(`        ${line}`));
    } else {
      out.push(`    ${parts.join(" ")}`);
    }
    return out;
  }

  if (node.type === "camera") {
    const camLayer = `${node.cameraLayer || ""}`.trim();
    const rawAt = `${node.cameraAt || ""}`.split(",").map((s) => s.trim()).filter(Boolean);
    const ref = !node.cameraReset && node.stageMotion?.exportMode === "transform"
      ? `${node.stageMotion?.transformRef || ""}`.trim()
      : "";
    if (ref && !rawAt.includes(ref)) rawAt.push(ref);
    const camAt = rawAt.join(", ");
    const parts = ["camera"];
    if (camLayer && camLayer !== "master") parts.push(camLayer);
    if (!node.cameraReset && camAt) parts.push("at", camAt);

    const atl = [];
    if (node.cameraPerspective) atl.push("perspective True");
    if (!node.cameraReset) {
      const inlineMotion = ref ? null : node.stageMotion;
      atl.push(...generateStageAtlLines(node.stageTransform, inlineMotion, { isCamera: true }));
    }

    if (atl.length) {
      out.push(`    ${parts.join(" ")}:`);
      atl.forEach((line) => out.push(`        ${line}`));
    } else {
      out.push(`    ${parts.join(" ")}`);
    }
    return out;
  }

  if (node.type === "animation") {
    const trans = `${node.animationTransition || "dissolve"}`.trim();
    if (trans && trans !== "None") {
      out.push(`    with ${trans}`);
    }
    return out;
  }

  if (node.type === "pause") {
    if (node.pauseWindowAction && node.pauseWindowAction !== "none") {
      out.push(`    window ${node.pauseWindowAction}`);
    }
    if (node.pauseWait !== false) {
      const dur = `${node.pauseDuration || ""}`.trim();
      if (node.pauseHard && dur) {
        out.push(`    $ renpy.pause(${dur}, hard=True)`);
      } else if (node.pauseHard) {
        out.push("    $ renpy.pause(hard=True)");
      } else if (dur) {
        out.push(`    pause ${dur}`);
      } else {
        out.push("    pause");
      }
    }
    return out;
  }

  if (node.type === "dialogue") {
    const charDef = (state?.characters || []).find((c) => c.id === node.dialogueCharacterId);
    const charVar = `${charDef?.varName || charDef?.id || ""}`.trim();
    const lines = (Array.isArray(node.dialogueLines) && node.dialogueLines.length)
      ? node.dialogueLines.map((l) => `${l.text || ""}`.trim()).filter(Boolean)
      : `${node.content || "..."}`.split(/\r?\n\s*\r?\n/).map((s) => s.trim()).filter(Boolean);
    const textList = lines.length ? lines : ["..."];
    textList.forEach((text) => {
      if (charVar && charDef) {
        out.push(`    ${charVar} "${escapeRenpyStr(text)}"`);
      } else {
        out.push(`    "${escapeRenpyStr(text)}"`);
      }
    });
    return out;
  }

  if (node.type === "menu") {
    out.push("    menu:");
    const prompt = `${node.menuPrompt || ""}`.trim();
    if (prompt) {
      out.push(`        "${escapeRenpyStr(prompt)}"`);
    }
    const choices = Array.isArray(node.menuChoices) && node.menuChoices.length
      ? node.menuChoices
      : [{ text: "Continue" }];
    choices.forEach((choice, idx) => {
      const label = `${choice.text || ""}`.trim() || `Choice ${idx + 1}`;
      out.push(`        "${escapeRenpyStr(label)}":`);
      out.push("            pass");
    });
    return out;
  }

  return out;
}

/**
 * Build a self-contained temporary Ren'Py preview script + exact --warp line number.
 */
export function buildNodePreviewScript(studio, state, snapshot, targetNodeId) {
  const lines = [
    "# Temporary preview script generated by Ren'Py Visual Editor (auto-deleted after exit).",
    "init 999 python:",
    "    config.developer = True",
    "",
  ];

  // Include Visual Editor definitions (characters, images, transforms, etc.) so even un-exported assets work!
  const defsCode = studio?.buildDefinitionsExportCode?.() || "";
  if (defsCode.trim()) {
    lines.push(defsCode.trim());
    lines.push("");
  }

  lines.push("label _ve_stage_preview_run:");
  // Guaranteed `scene` root so Ren'Py `--warp` always resolves cleanly even if user didn't add a scene node
  lines.push("    scene black");

  const pathNodes = Array.isArray(snapshot?.pathNodes) ? snapshot.pathNodes : [];
  let warpLine = lines.length; // 1-based line number
  let targetIsInteractive = false;

  pathNodes.forEach((node) => {
    const isTarget = node.id === targetNodeId;

    // For upstream pause nodes, preserve non-blocking window directives (`window show/hide/auto`)
    if (!isTarget && node.type === "pause") {
      if (node.pauseWindowAction && node.pauseWindowAction !== "none") {
        lines.push(`    window ${node.pauseWindowAction}`);
      }
      return;
    }

    // For upstream blocking dialogue/menu nodes before the target, skip so --warp reaches target cleanly
    if (!isTarget && (node.type === "dialogue" || node.type === "menu")) {
      return;
    }

    const stmtLines = formatNodeForPreview(state, node);
    if (!stmtLines.length) return;

    if (isTarget) {
      warpLine = lines.length + 1;
      targetIsInteractive = (node.type === "dialogue" || node.type === "menu" || node.type === "pause");
    }

    stmtLines.forEach((l) => lines.push(l));
  });

  if (!targetIsInteractive) {
    if (snapshot?.windowVisible) {
      lines.push("    window show");
    }
    lines.push("    pause");
  }
  lines.push("    return");
  lines.push("");

  return {
    previewCode: lines.join("\n"),
    warpLine,
  };
}

export async function launchRealRenpyPreview(studio, snapshot, targetNodeId) {
  if (!studio?.getHasBridge?.()) {
    studio?.setStatus?.("Open Visual Editor from the Ren'Py Launcher to preview in real Ren'Py.");
    return;
  }
  const state = studio.getState();
  const { previewCode, warpLine } = buildNodePreviewScript(studio, state, snapshot, targetNodeId);

  try {
    studio.setStatus?.("Launching real Ren'Py preview at selected node...");
    const res = await studio.callBridge("launch_preview", {
      state,
      previewCode,
      warpLine,
    });
    if (res?.ok) {
      studio.setStatus?.("Launched Ren'Py preview window.");
    }
  } catch (err) {
    console.error(err);
    studio.setStatus?.(`Ren'Py preview launch failed: ${err.message}`);
  }
}
