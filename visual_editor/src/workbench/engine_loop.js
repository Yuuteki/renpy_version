/* Ren'Py Visual Editor — True-Engine Loop: Lint Drawer, Save & Run, Play from Node (v0.8) */

import { buildStageContextSnapshot } from "../stage/context_replay.js";
import { launchRealRenpyPreview } from "../stage/preview_launcher.js";
import { wt } from "./workbench_i18n.js";

function esc(text) {
  return `${text ?? ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export class EngineLoopController {
  constructor(studio, stageController) {
    this.studio = studio;
    this.stageController = stageController;
    this.isLinting = false;
    this.lastResult = null;
    this._buildDrawer();
    this._bindButtons();
  }

  _buildDrawer() {
    this.drawerEl = document.createElement("aside");
    this.drawerEl.id = "veLintDrawer";
    this.drawerEl.className = "ve-lint-drawer hidden";
    this.drawerEl.setAttribute("aria-label", wt("wb.lint.title"));
    this.drawerEl.innerHTML = `
      <header class="ve-lint-head">
        <div>
          <strong data-wb-i18n="wb.lint.title">${wt("wb.lint.title")}</strong>
          <span id="veLintSummary" class="ve-lint-summary"></span>
        </div>
        <div class="ve-lint-head-actions">
          <button id="veLintRerunBtn" class="secondary ve-wb-mini-btn" type="button" data-wb-i18n="wb.lint.rerun">${wt("wb.lint.rerun")}</button>
          <button id="veLintCloseBtn" class="secondary ve-wb-mini-btn" type="button" data-wb-i18n="wb.lint.close">${wt("wb.lint.close")}</button>
        </div>
      </header>
      <div id="veLintBody" class="ve-lint-body"></div>
    `;
    document.body.appendChild(this.drawerEl);

    this.summaryEl = this.drawerEl.querySelector("#veLintSummary");
    this.bodyEl = this.drawerEl.querySelector("#veLintBody");
    this.drawerEl.querySelector("#veLintCloseBtn").addEventListener("click", () => this.closeDrawer());
    this.drawerEl.querySelector("#veLintRerunBtn").addEventListener("click", () => this.runLint());
  }

  _bindButtons() {
    this.lintBtn = document.getElementById("studioLintButton");
    this.runBtn = document.getElementById("studioRunGameButton");
    this.playFromNodeBtn = document.getElementById("contextPlayFromNodeButton");

    this.lintBtn?.addEventListener("click", () => this.runLint());
    this.runBtn?.addEventListener("click", () => this.launchFullGame());
    this.playFromNodeBtn?.addEventListener("click", () => this.playFromContextNode());
  }

  refreshLocale() {
    this.drawerEl.querySelectorAll("[data-wb-i18n]").forEach((el) => {
      el.textContent = wt(el.dataset.wbI18n);
    });
    if (this.lastResult) {
      this._renderResult(this.lastResult);
    }
  }

  openDrawer() {
    this.drawerEl.classList.remove("hidden");
  }

  closeDrawer() {
    this.drawerEl.classList.add("hidden");
  }

  async runLint() {
    if (this.isLinting) return;
    if (!this.studio.getHasBridge?.()) {
      this.studio.setStatus?.("Connect via Ren'Py Launcher to run engine lint.");
      return;
    }

    this.isLinting = true;
    this.openDrawer();
    this.summaryEl.textContent = wt("wb.lint.running");
    this.bodyEl.innerHTML = `<div class="ve-lint-empty">${esc(wt("wb.lint.running"))}</div>`;

    try {
      const payload = this.studio.getExportPayload();
      const res = await this.studio.callBridge("lint", {
        ...payload,
        exportBeforeLint: true,
      });
      this.lastResult = res;
      this._renderResult(res);
      this.studio.setStatus?.(
        res.passed
          ? wt("wb.lint.passed")
          : wt("wb.lint.summary", { errors: res.errorCount || 0, warnings: res.warningCount || 0 }),
      );
    } catch (err) {
      console.error(err);
      this.summaryEl.textContent = err.message || "Lint failed";
      this.bodyEl.innerHTML = `<div class="ve-lint-item is-error"><div class="ve-lint-msg">${esc(err.message)}</div></div>`;
    } finally {
      this.isLinting = false;
    }
  }

  _renderResult(res) {
    const issues = Array.isArray(res?.issues) ? res.issues : [];
    if (res?.passed && !issues.length) {
      this.summaryEl.textContent = wt("wb.lint.passed");
      this.bodyEl.innerHTML = `<div class="ve-lint-empty ve-lint-ok">${esc(wt("wb.lint.passed"))}</div>`;
      return;
    }

    this.summaryEl.textContent = wt("wb.lint.summary", {
      errors: res?.errorCount || 0,
      warnings: res?.warningCount || 0,
    });

    this.bodyEl.innerHTML = issues.map((issue, idx) => {
      const locText = issue.file ? `${issue.file}${issue.line ? `:${issue.line}` : ""}` : "project";
      const hasNode = Boolean(issue.nodeId);
      return `
        <div class="ve-lint-item ${issue.severity === "warning" ? "is-warn" : "is-error"} ${hasNode ? "is-clickable" : ""}" data-issue-idx="${idx}">
          <div class="ve-lint-item-top">
            <span class="ve-lint-tag">${issue.severity === "warning" ? "WARN" : "ERROR"}</span>
            <code class="ve-lint-loc">${esc(locText)}</code>
            ${hasNode ? `<span class="ve-lint-jump-chip">${esc(wt("wb.lint.jump"))}</span>` : ""}
          </div>
          <div class="ve-lint-msg">${esc(issue.message)}</div>
        </div>
      `;
    }).join("");

    this.bodyEl.querySelectorAll("[data-issue-idx]").forEach((row) => {
      const issue = issues[Number(row.dataset.issueIdx)];
      if (!issue?.nodeId) return;
      row.addEventListener("click", () => {
        this.studio.focusNode?.(issue.graphId, issue.nodeId);
        // Flash focused node briefly for immediate visual confirmation
        requestAnimationFrame(() => {
          const el = document.querySelector(`.graph-node[data-node-id="${CSS.escape(issue.nodeId)}"]`);
          if (el) {
            el.classList.add("ve-lint-focus-pulse");
            window.setTimeout(() => el.classList.remove("ve-lint-focus-pulse"), 1400);
          }
        });
      });
    });
  }

  async launchFullGame() {
    if (!this.studio.getHasBridge?.()) {
      this.studio.setStatus?.("Connect via Ren'Py Launcher to launch the game.");
      return;
    }
    try {
      this.studio.setStatus?.("Exporting and launching Ren'Py game...");
      const payload = this.studio.getExportPayload();
      const res = await this.studio.callBridge("launch", payload);
      if (res?.ok) {
        this.studio.setStatus?.("Launched Ren'Py game window.");
      }
    } catch (err) {
      console.error(err);
      this.studio.setStatus?.(`Launch failed: ${err.message}`);
    }
  }

  playFromContextNode() {
    const graph = this.studio.getActiveGraph?.();
    const state = this.studio.getState?.();
    const nodeId = this.studio.getContextMenuNodeId?.() || graph?.selectedNodeId;
    this.studio.setContextMenuState?.(false);
    if (!graph || !state || !nodeId) return;
    const assetLoader = this.stageController?.getAssetLoader?.() || null;
    const snapshot = buildStageContextSnapshot(state, graph, nodeId, assetLoader);
    launchRealRenpyPreview(this.studio, snapshot, nodeId);
  }
}
