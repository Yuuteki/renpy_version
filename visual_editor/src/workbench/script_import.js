/* Ren'Py Visual Editor — Plain Text / Markdown Script Batch Importer (v0.8) */

import { wt } from "./workbench_i18n.js";

function esc(text) {
  return `${text ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function sanitizeVarName(raw, fallbackIdx = 1) {
  const ascii = `${raw || ""}`
    .toLowerCase()
    .replace(/[^a-z0-9_]+/g, "_")
    .replace(/^_+|_+$/g, "");
  if (ascii && /^[a-z]/.test(ascii)) return ascii;
  return `char_${fallbackIdx}`;
}

/**
 * Pure parser turning plain text / Markdown scripts into dialogue block entries.
 * Supports:
 * - `Speaker: Line` and Chinese `角色：台词`
 * - Markdown bold `**Speaker**: Line`
 * - Narrator lines (bare text without speaker prefix, or `Narrator:` / `旁白：`)
 * - Ignores Markdown headings (`# ...`) and blank separator lines.
 */
export function parseScriptLinesToDialogueEntries(rawText) {
  const lines = `${rawText || ""}`.split(/\r?\n/);
  const entries = [];
  const speakerRe = /^(?:\*\*|__)?([^:*_\r\n]{1,40})(?:\*\*|__)?\s*[:：]\s*(.+)$/;
  const narratorNames = new Set(["narrator", "旁白", "叙述", "敘述", "旁白君"]);

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) continue;
    if (/^#{1,6}\s+/.test(line) || /^---+$/.test(line)) continue;

    // Strip leading bullet markers like `- ` or `> `
    const clean = line.replace(/^[-*>]\s+/, "").trim();
    if (!clean) continue;

    const match = clean.match(speakerRe);
    if (match) {
      const rawSpeaker = match[1].trim();
      const text = match[2].trim().replace(/^[「“"]|[」”"]$/g, "").trim() || match[2].trim();
      const isNarrator = narratorNames.has(rawSpeaker.toLowerCase());
      entries.push({
        speaker: isNarrator ? "" : rawSpeaker,
        text,
      });
    } else {
      entries.push({
        speaker: "",
        text: clean,
      });
    }
  }
  return entries;
}

/**
 * Pure graph builder inserting chained dialogue nodes from parsed entries.
 */
export function insertScriptEntriesIntoGraph(state, graph, entries, {
  autoCreateCharacters = true,
  connectFromNodeId = null,
  startX = 120,
  startY = 120,
  stepX = 320,
  stepY = 200,
  columns = 5,
} = {}) {
  if (!state || !graph || !Array.isArray(entries) || !entries.length) {
    return { createdNodeIds: [], createdCharacters: [] };
  }

  if (!Array.isArray(state.characters)) state.characters = [];
  const createdCharacters = [];

  const findOrCreateCharacter = (speakerName) => {
    if (!speakerName) return null;
    const lower = speakerName.toLowerCase();
    const existing = state.characters.find((c) => {
      const dn = `${c.name || c.displayName || ""}`.trim().toLowerCase();
      const vn = `${c.id || c.varName || ""}`.trim().toLowerCase();
      return dn === lower || vn === lower;
    });
    if (existing) return existing;
    if (!autoCreateCharacters) return null;

    const baseVar = sanitizeVarName(speakerName, state.characters.length + 1);
    let varName = baseVar;
    let suffix = 2;
    while (state.characters.some((c) => c.id === varName || c.varName === varName)) {
      varName = `${baseVar}_${suffix++}`;
    }
    const created = {
      id: varName,
      varName,
      name: speakerName,
      displayName: speakerName,
      kind: "adv",
      dynamic: false,
      image: "",
      voiceTag: "",
      whoColor: "#f26d5b",
      whoStyle: "",
      whatStyle: "",
      windowStyle: "",
      windowBackground: "",
      whoPrefix: "",
      whoSuffix: "",
      whatPrefix: "",
      whatSuffix: "",
      condition: "",
      interact: true,
      advance: true,
      ctc: "",
      ctcPause: "",
      ctcTimedPause: "",
      ctcPosition: "",
    };
    state.characters.push(created);
    createdCharacters.push(created);
    return created;
  };

  const baseTs = Date.now();
  const createdNodeIds = [];
  let prevNodeId = connectFromNodeId || null;

  entries.forEach((entry, idx) => {
    const col = idx % columns;
    const row = Math.floor(idx / columns);
    // Serpentine rows keep wire flow clean without long crossing lines
    const effectiveCol = row % 2 === 0 ? col : (columns - 1 - col);
    const x = Math.round(startX + effectiveCol * stepX);
    const y = Math.round(startY + row * stepY);

    const charDef = findOrCreateCharacter(entry.speaker);
    const nodeId = `dialogue_${baseTs}_${idx + 1}`;
    const node = {
      id: nodeId,
      type: "dialogue",
      title: entry.speaker || "Dialogue",
      content: entry.text,
      x,
      y,
      dialogueCharacterId: charDef?.id || "",
      dialogueSpeaker: charDef ? (charDef.displayName || charDef.name || entry.speaker) : (entry.speaker || "Narrator"),
      dialogueVoiceEnabled: false,
      dialogueLines: [
        {
          id: `dialogue_line_${baseTs}_${idx + 1}`,
          text: entry.text,
          voiceAudioId: "",
          voiceAudioName: "",
          voicePath: "",
        },
      ],
    };

    graph.nodes.push(node);
    createdNodeIds.push(nodeId);

    if (prevNodeId) {
      graph.edges.push({
        id: `edge_${baseTs}_${idx + 1}`,
        fromNodeId: prevNodeId,
        fromPortId: "output",
        toNodeId: nodeId,
      });
    }
    prevNodeId = nodeId;
  });

  if (createdNodeIds.length) {
    graph.selectedNodeId = createdNodeIds[0];
  }
  return { createdNodeIds, createdCharacters };
}

export class ScriptBatchImporterModal {
  constructor(studio) {
    this.studio = studio;
    this.isOpen = false;
    this._buildDom();
    this._bindEvents();
  }

  _buildDom() {
    this.backdropEl = document.createElement("div");
    this.backdropEl.id = "veScriptImportBackdrop";
    this.backdropEl.className = "ve-wb-modal-backdrop hidden";
    this.backdropEl.setAttribute("role", "dialog");
    this.backdropEl.setAttribute("aria-modal", "true");
    this.backdropEl.innerHTML = `
      <div class="ve-wb-modal">
        <header class="ve-wb-modal-head">
          <div>
            <h2 data-wb-i18n="wb.import.title">${wt("wb.import.title")}</h2>
            <p data-wb-i18n="wb.import.subtitle">${wt("wb.import.subtitle")}</p>
          </div>
          <span id="veImportCountBadge" class="ve-wb-badge">0</span>
        </header>

        <div class="ve-wb-modal-body">
          <textarea id="veScriptImportTextarea" class="ve-wb-textarea" rows="12" placeholder="${esc(wt("wb.import.placeholder"))}"></textarea>
          <div class="ve-wb-check-row">
            <label><input id="veImportAutoChars" type="checkbox" checked /> <span data-wb-i18n="wb.import.auto_create">${wt("wb.import.auto_create")}</span></label>
            <label><input id="veImportConnectSelected" type="checkbox" checked /> <span data-wb-i18n="wb.import.connect_selected">${wt("wb.import.connect_selected")}</span></label>
          </div>
        </div>

        <footer class="ve-wb-modal-foot">
          <button id="veImportCancelBtn" class="secondary" type="button" data-wb-i18n="wb.import.cancel">${wt("wb.import.cancel")}</button>
          <button id="veImportGenerateBtn" class="primary" type="button" data-wb-i18n="wb.import.generate">${wt("wb.import.generate")}</button>
        </footer>
      </div>
    `;
    document.body.appendChild(this.backdropEl);

    this.textareaEl = this.backdropEl.querySelector("#veScriptImportTextarea");
    this.countBadgeEl = this.backdropEl.querySelector("#veImportCountBadge");
    this.autoCharsEl = this.backdropEl.querySelector("#veImportAutoChars");
    this.connectSelectedEl = this.backdropEl.querySelector("#veImportConnectSelected");
    this.generateBtn = this.backdropEl.querySelector("#veImportGenerateBtn");
  }

  _bindEvents() {
    document.getElementById("canvasScriptImportButton")?.addEventListener("click", () => this.open());
    this.backdropEl.querySelector("#veImportCancelBtn").addEventListener("click", () => this.close());
    this.backdropEl.addEventListener("click", (e) => {
      if (e.target === this.backdropEl) this.close();
    });
    this.textareaEl.addEventListener("input", () => this._syncCount());
    this.generateBtn.addEventListener("click", () => this._executeImport());

    window.addEventListener("keydown", (e) => {
      if (this.isOpen && e.key === "Escape") this.close();
    });
  }

  refreshLocale() {
    this.backdropEl.querySelectorAll("[data-wb-i18n]").forEach((el) => {
      el.textContent = wt(el.dataset.wbI18n);
    });
    this.textareaEl.placeholder = wt("wb.import.placeholder");
    this._syncCount();
  }

  open() {
    this.refreshLocale();
    this.isOpen = true;
    this.backdropEl.classList.remove("hidden");
    this._syncCount();
    requestAnimationFrame(() => this.textareaEl.focus());
  }

  close() {
    this.isOpen = false;
    this.backdropEl.classList.add("hidden");
  }

  _syncCount() {
    const entries = parseScriptLinesToDialogueEntries(this.textareaEl.value);
    this.countBadgeEl.textContent = wt("wb.import.detected", { count: entries.length });
    this.generateBtn.disabled = entries.length === 0;
  }

  _executeImport() {
    const entries = parseScriptLinesToDialogueEntries(this.textareaEl.value);
    if (!entries.length) return;
    const state = this.studio.getState?.();
    const graph = this.studio.getActiveGraph?.();
    if (!state || !graph) return;

    const anchorNode = this.connectSelectedEl.checked
      ? graph.nodes.find((n) => n.id === graph.selectedNodeId)
      : null;
    const startX = anchorNode ? anchorNode.x + 320 : 140;
    const startY = anchorNode ? anchorNode.y : 140;

    const { createdNodeIds, createdCharacters } = insertScriptEntriesIntoGraph(state, graph, entries, {
      autoCreateCharacters: this.autoCharsEl.checked,
      connectFromNodeId: anchorNode?.id || null,
      startX,
      startY,
    });

    this.close();
    this.textareaEl.value = "";
    this.studio.render?.();
    this.studio.saveState?.(
      `Imported ${createdNodeIds.length} dialogue block(s)${createdCharacters.length ? ` and ${createdCharacters.length} character(s)` : ""}.`,
    );
  }
}
