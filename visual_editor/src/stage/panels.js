/* Ren'Py Visual Editor — Transforms Library & Local Snapshots Sidebar Panels (v0.7+) */

import { formatTransformDefinitionCode, sanitizeTransformName } from "./atl_engine.js";
import { st } from "./stage_i18n.js";

function escapeHtml(text) {
  return `${text || ""}`
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

export class StageSidebarPanels {
  constructor({ studio, onEditTransform }) {
    this.studio = studio;
    this.onEditTransform = onEditTransform;

    this.transformsListEl = document.getElementById("transformsListMount");
    this.newTransformBtn = document.getElementById("newTransformButton");
    this.refreshBackupsBtn = document.getElementById("refreshBackupsButton");
    this.backupsListEl = document.getElementById("projectBackupsList");

    this._bindEvents();
    this.renderTransforms();
  }

  _bindEvents() {
    this.newTransformBtn?.addEventListener("click", () => {
      const list = this.studio.getState()?.transforms || [];
      const idx = list.length + 1;
      const created = this.studio.upsertTransform({
        id: `transform_${Date.now()}`,
        name: sanitizeTransformName(`custom_motion_${idx}`),
        scope: "sprite",
        stageTransform: {
          enabled: true,
          coordMode: "relative",
          xpos: 0.5,
          ypos: 1.0,
          xanchor: 0.5,
          yanchor: 1.0,
          zoom: 1.0,
          alpha: 1.0,
        },
        stageMotion: {
          mode: "preset",
          presetId: "slide_left_in",
          presetDuration: 0.45,
          presetIntensity: 1.0,
          presetWarper: "easeout_quad",
        },
      });
      this.renderTransforms();
      this.onEditTransform?.(created.id);
    });

    this.refreshBackupsBtn?.addEventListener("click", () => {
      this.loadBackups();
    });

    window.addEventListener("visual-editor-locale-changed", () => {
      this.renderTransforms();
    });
  }

  renderTransforms() {
    if (!this.transformsListEl) return;
    const transforms = this.studio.getState()?.transforms || [];

    if (!transforms.length) {
      this.transformsListEl.innerHTML = `<p class="image-definition-empty">${escapeHtml(st("transforms.empty"))}</p>`;
      return;
    }

    this.transformsListEl.innerHTML = transforms.map((item) => {
      const code = formatTransformDefinitionCode(item);
      const motionKind = item.stageMotion?.mode === "preset"
        ? item.stageMotion.presetId
        : item.stageMotion?.mode === "keyframes"
          ? `${(item.stageMotion.keyframes || []).length} keyframes`
          : "static";
      return `
        <article class="ve-transform-card" data-transform-id="${escapeHtml(item.id)}">
          <div class="ve-transform-card-head">
            <div>
              <strong>${escapeHtml(item.name)}</strong>
              <span class="ve-transform-meta">${escapeHtml(item.scope || "sprite")} · ${escapeHtml(motionKind || "static")}</span>
            </div>
            <div class="ve-transform-card-actions">
              <button class="secondary ve-dir-mini-btn" type="button" data-action="edit">${escapeHtml(st("transforms.edit_stage"))}</button>
              <button class="danger-button ve-dir-mini-btn" type="button" data-action="delete">${escapeHtml(st("transforms.delete"))}</button>
            </div>
          </div>
          <pre class="ve-transform-code-snippet">${escapeHtml(code)}</pre>
        </article>
      `;
    }).join("");

    this.transformsListEl.querySelectorAll(".ve-transform-card").forEach((card) => {
      const id = card.dataset.transformId;
      card.querySelector('[data-action="edit"]')?.addEventListener("click", () => {
        this.onEditTransform?.(id);
      });
      card.querySelector('[data-action="delete"]')?.addEventListener("click", () => {
        this.studio.deleteTransform(id);
        this.renderTransforms();
      });
    });
  }

  async loadBackups() {
    if (!this.backupsListEl) return;
    if (!this.studio.getHasBridge?.()) {
      this.backupsListEl.innerHTML = `<p class="project-settings-note">Connect via Ren'Py Launcher to manage snapshots.</p>`;
      return;
    }
    try {
      const res = await this.studio.callBridge("backups");
      const snapshots = Array.isArray(res?.snapshots) ? res.snapshots : [];
      if (!snapshots.length) {
        this.backupsListEl.innerHTML = `<p class="project-settings-note">${escapeHtml(st("settings.backups.empty"))}</p>`;
        return;
      }
      this.backupsListEl.innerHTML = snapshots.slice(0, 10).map((snap) => `
        <div class="ve-backup-row">
          <div class="ve-backup-meta">
            <strong>${escapeHtml(snap.isoTime || snap.id)}</strong>
            <span>${Math.max(1, Math.round((snap.size || 0) / 1024))} KB</span>
          </div>
          <button class="secondary ve-dir-mini-btn" type="button" data-restore-id="${escapeHtml(snap.id)}">${escapeHtml(st("settings.backups.restore"))}</button>
        </div>
      `).join("");

      this.backupsListEl.querySelectorAll("[data-restore-id]").forEach((btn) => {
        btn.addEventListener("click", async () => {
          const snapId = btn.dataset.restoreId;
          const ok = window.confirm(st("settings.backups.restore_confirm", { id: snapId }));
          if (!ok) return;
          try {
            const restored = await this.studio.callBridge("restore_backup", { id: snapId });
            if (restored?.ok && restored.state) {
              this.studio.replaceState(restored.state, `Restored snapshot ${snapId}.`);
              this.loadBackups();
            }
          } catch (err) {
            this.studio.setStatus?.(`Restore failed: ${err.message}`);
          }
        });
      });
    } catch (err) {
      this.backupsListEl.innerHTML = `<p class="project-settings-note">Failed to load snapshots: ${escapeHtml(err.message)}</p>`;
    }
  }
}
