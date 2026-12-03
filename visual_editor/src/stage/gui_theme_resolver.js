/* Ren'Py Visual Editor — Real gui.rpy Theme, Textbox, Choice & Text-Tag Resolver (v0.7+) */

function stripQuotes(raw) {
  const s = `${raw || ""}`.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1);
  }
  return s;
}

function parseBorders(raw, fallback = [5, 5, 5, 5]) {
  const s = `${raw || ""}`.trim();
  const match = s.match(/Borders\(\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*,\s*(-?\d+)\s*\)/i);
  if (match) {
    return [Number(match[1]), Number(match[2]), Number(match[3]), Number(match[4])];
  }
  return fallback;
}

function parseNumberOrNull(raw, fallback = null) {
  const s = `${raw ?? ""}`.trim();
  if (!s || s === "None") return null;
  const num = Number(s);
  return Number.isFinite(num) ? num : fallback;
}

/**
 * Resolve effective Ren'Py GUI variables from `state.gui.guiVariables`,
 * falling back to Ren'Py's official proportional `gui.init(W, H)` defaults.
 */
export function resolveProjectGuiTheme(state, screenSize = { width: 1920, height: 1080 }, assetLoader = null) {
  const W = Number(screenSize?.width) || 1920;
  const H = Number(screenSize?.height) || 1080;
  const sx = W / 1280;
  const sy = H / 720;

  // Build raw variable map from state.gui.guiVariables (array of { name, value } or plain map)
  const rawMap = new Map();
  const rawGuiVars = state?.gui?.guiVariables;
  if (Array.isArray(rawGuiVars)) {
    rawGuiVars.forEach((entry) => {
      const name = `${entry?.name || ""}`.trim();
      if (name) {
        rawMap.set(name, `${entry?.value ?? ""}`.trim());
      }
    });
  } else if (rawGuiVars && typeof rawGuiVars === "object") {
    Object.entries(rawGuiVars).forEach(([k, v]) => {
      const name = `${k || ""}`.trim();
      if (name) {
        rawMap.set(name, `${v ?? ""}`.trim());
      }
    });
  }

  // Resolve simple `gui.xxx` indirection chains (e.g. choice_button_text_size = gui.text_size)
  function lookup(name, depth = 0) {
    if (depth > 5 || !rawMap.has(name)) return undefined;
    const val = rawMap.get(name);
    const refMatch = val.match(/^gui\.([A-Za-z_][A-Za-z0-9_]*)$/);
    if (refMatch) {
      return lookup(refMatch[1], depth + 1);
    }
    return val;
  }

  function getNum(name, defaultVal) {
    const val = lookup(name);
    if (val === undefined) return defaultVal;
    const parsed = parseNumberOrNull(val, defaultVal);
    return parsed === null ? defaultVal : parsed;
  }

  function getNullableNum(name, defaultVal = null) {
    const val = lookup(name);
    if (val === undefined) return defaultVal;
    return parseNumberOrNull(val, defaultVal);
  }

  function getStr(name, defaultVal = "") {
    const val = lookup(name);
    if (val === undefined || val === "None") return defaultVal;
    return stripQuotes(val) || defaultVal;
  }

  // Probe real project GUI images from game/gui/
  const probeGuiImage = (relPath) => {
    if (!assetLoader?.hasBridge) return "";
    const meta = assetLoader.findImageMeta(relPath);
    if (meta) {
      return assetLoader.buildProjectFileUrl(meta.path);
    }
    return "";
  };

  const textboxBgUrl = probeGuiImage("gui/textbox.png");
  const nameboxBgUrl = probeGuiImage("gui/namebox.png");
  const choiceIdleBgUrl = probeGuiImage("gui/button/choice_idle_background.png");
  const choiceHoverBgUrl = probeGuiImage("gui/button/choice_hover_background.png");

  const textFontFile = getStr("text_font", "");
  const nameFontFile = getStr("name_text_font", textFontFile);
  const choiceFontFile = getStr("choice_button_text_font", textFontFile);

  return {
    screenWidth: W,
    screenHeight: H,
    accentColor: getStr("accent_color", "#0099cc"),
    textColor: getStr("text_color", "#ffffff"),
    interfaceTextColor: getStr("interface_text_color", "#ffffff"),
    idleColor: getStr("idle_color", "#888888"),
    hoverColor: getStr("hover_color", "#66c1e0"),

    textFontFile,
    nameFontFile,
    choiceFontFile,
    textFontFamily: assetLoader?.ensureFontLoaded?.(textFontFile) || "",
    nameFontFamily: assetLoader?.ensureFontLoaded?.(nameFontFile) || "",
    choiceFontFamily: assetLoader?.ensureFontLoaded?.(choiceFontFile) || "",

    textSize: getNum("text_size", Math.round(22 * sy)),
    nameTextSize: getNum("name_text_size", Math.round(30 * sy)),
    interfaceTextSize: getNum("interface_text_size", Math.round(24 * sy)),

    textboxHeight: getNum("textbox_height", Math.round(185 * sy)),
    textboxYalign: getNum("textbox_yalign", 1.0),
    textboxBgUrl,

    nameXpos: getNum("name_xpos", Math.round(240 * sx)),
    nameYpos: getNum("name_ypos", 0),
    nameXalign: getNum("name_xalign", 0.0),
    nameboxWidth: getNullableNum("namebox_width", null),
    nameboxHeight: getNullableNum("namebox_height", null),
    nameboxBorders: parseBorders(lookup("namebox_borders"), [5, 5, 5, 5]),
    nameboxBgUrl,

    dialogueXpos: getNum("dialogue_xpos", Math.round(268 * sx)),
    dialogueYpos: getNum("dialogue_ypos", Math.round(50 * sy)),
    dialogueWidth: getNum("dialogue_width", Math.round(744 * sx)),
    dialogueTextXalign: getNum("dialogue_text_xalign", 0.0),

    choiceButtonWidth: getNum("choice_button_width", Math.round(790 * sx)),
    choiceButtonHeight: getNullableNum("choice_button_height", null),
    choiceButtonBorders: parseBorders(lookup("choice_button_borders"), [Math.round(100 * sx), 5, Math.round(100 * sx), 5]),
    choiceSpacing: getNum("choice_spacing", Math.round(8 * sy)),
    choiceTextSize: getNum("choice_button_text_size", getNum("text_size", Math.round(22 * sy))),
    choiceTextXalign: getNum("choice_button_text_xalign", 0.5),
    choiceIdleColor: getStr("choice_button_text_idle_color", "#cccccc"),
    choiceHoverColor: getStr("choice_button_text_hover_color", "#ffffff"),
    choiceIdleBgUrl,
    choiceHoverBgUrl,
  };
}

function escapeHtml(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

/**
 * Safely render common Ren'Py dialogue text tags ({b}, {i}, {u}, {s}, {color}, {size}, {alpha})
 * and strip pacing/control tags ({w}, {p}, {nw}, {fast}, {done}, {cps}).
 */
export function formatRenpyDialogueToHtml(rawText) {
  const src = `${rawText || ""}`.replace(/\\n/g, "\n");
  const tokenRegex = /(\{\{|\}\}|\{[^}]+\})/g;
  const parts = src.split(tokenRegex);
  const out = [];
  const openStack = [];

  for (const part of parts) {
    if (!part) continue;
    if (part === "{{") {
      out.push("{");
      continue;
    }
    if (part === "}}") {
      out.push("}");
      continue;
    }
    if (part.startsWith("{") && part.endsWith("}")) {
      const inner = part.slice(1, -1).trim();
      const lower = inner.toLowerCase();

      // Pacing & non-visual tags -> strip cleanly
      if (/^(w|p|nw|fast|done|clear|space|vspace|cps|\/cps|k|\/k|a|\/a|font|\/font|outlinecolor|\/outlinecolor|plain|\/plain|rb|\/rb|rt|\/rt)\b/.test(lower)) {
        continue;
      }

      if (lower === "b") { out.push("<strong>"); openStack.push("</strong>"); continue; }
      if (lower === "/b") { out.push("</strong>"); continue; }
      if (lower === "i") { out.push("<em>"); openStack.push("</em>"); continue; }
      if (lower === "/i") { out.push("</em>"); continue; }
      if (lower === "u") { out.push("<u>"); openStack.push("</u>"); continue; }
      if (lower === "/u") { out.push("</u>"); continue; }
      if (lower === "s") { out.push("<s>"); openStack.push("</s>"); continue; }
      if (lower === "/s") { out.push("</s>"); continue; }

      const colorMatch = inner.match(/^color\s*=\s*(#[0-9a-fA-F]{3,8}|[a-zA-Z]+)$/i);
      if (colorMatch) {
        out.push(`<span style="color:${escapeHtml(colorMatch[1])}">`);
        openStack.push("</span>");
        continue;
      }
      if (lower === "/color") { out.push("</span>"); continue; }

      const sizeMatch = inner.match(/^size\s*=\s*([+-]?\d+)$/i);
      if (sizeMatch) {
        const val = sizeMatch[1];
        if (val.startsWith("+") || val.startsWith("-")) {
          out.push(`<span style="font-size:calc(1em + ${Number(val)}px)">`);
        } else {
          out.push(`<span style="font-size:${Number(val)}px">`);
        }
        openStack.push("</span>");
        continue;
      }
      if (lower === "/size") { out.push("</span>"); continue; }

      const alphaMatch = inner.match(/^alpha\s*=\s*([0-9.]+)$/i);
      if (alphaMatch) {
        out.push(`<span style="opacity:${Math.max(0, Math.min(1, Number(alphaMatch[1])))}">`);
        openStack.push("</span>");
        continue;
      }
      if (lower === "/alpha") { out.push("</span>"); continue; }

      // Unknown tag: skip silently rather than showing raw markup
      continue;
    }

    out.push(escapeHtml(part).replace(/\n/g, "<br>"));
  }

  return out.join("");
}
