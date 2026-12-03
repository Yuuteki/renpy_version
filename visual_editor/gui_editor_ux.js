/* Ren'Py GUI Editor — Studio Workbench Motion, Filters & Controls */
(function () {
  const i18n = window.visualEditorI18n;
  const t = (key, vars = {}) => (i18n?.t ? i18n.t(key, vars) : key);

  const navStackEl = document.getElementById("guiNavStack");
  const navIndicatorEl = document.getElementById("guiNavIndicator");
  const saveButtonEl = document.getElementById("guiSaveButton");
  const toastStackEl = document.getElementById("studioToastStack");

  /* ========================================================================
     1. Floating Toast Stack (Matches Visual Editor)
     ======================================================================== */
  let lastToastText = "";
  let lastToastAt = 0;

  function showToast(message) {
    if (!toastStackEl || !message) {
      return;
    }
    const clean = `${message}`.trim();
    if (!clean || /gui editor ready|GUI 编辑器就绪|GUI 編輯器就緒/i.test(clean)) {
      return;
    }
    const now = Date.now();
    if (clean === lastToastText && now - lastToastAt < 450) {
      return;
    }
    lastToastText = clean;
    lastToastAt = now;

    while (toastStackEl.children.length >= 3) {
      toastStackEl.firstElementChild?.remove();
    }

    const lower = clean.toLowerCase();
    const tone = /error|fail|cannot|invalid|错误|失败|失敗/.test(lower)
      ? "bad"
      : /warn|offline|missing|警告|离线|離線/.test(lower)
        ? "warn"
        : /saved|created|added|copied|保存|已创建|已建立|已复制|已複製/.test(lower)
          ? "good"
          : "info";

    const toast = document.createElement("div");
    toast.className = "studio-toast is-entering";
    toast.dataset.tone = tone;
    toast.textContent = clean;
    toastStackEl.appendChild(toast);

    requestAnimationFrame(() => toast.classList.remove("is-entering"));

    const timer = window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 170);
    }, 2400);

    toast.addEventListener("click", () => {
      window.clearTimeout(timer);
      toast.classList.add("is-leaving");
      window.setTimeout(() => toast.remove(), 150);
    });
  }

  /* ========================================================================
     2. Animated Left Nav Active Indicator
     ======================================================================== */
  function syncNavIndicator() {
    if (!navStackEl || !navIndicatorEl) {
      return;
    }
    const activeBtn = navStackEl.querySelector(".gui-nav-button.is-active");
    if (!activeBtn) {
      navIndicatorEl.classList.remove("is-visible");
      return;
    }
    const offsetTop = activeBtn.offsetTop + (activeBtn.offsetHeight - 20) / 2;
    navIndicatorEl.style.transform = `translate3d(0, ${Math.round(offsetTop)}px, 0)`;
    navIndicatorEl.classList.add("is-visible");
  }

  navStackEl?.addEventListener("click", () => {
    requestAnimationFrame(() => {
      syncNavIndicator();
      syncPrefixSlider(true);
      enhanceCodePreviews();
    });
  });

  /* ========================================================================
     4. Sliding Segmented Tabs Indicator on #guiStylePrefixTabs
     ======================================================================== */
  const prefixTabsEl = document.getElementById("guiStylePrefixTabs");

  function syncPrefixSlider(animate = true) {
    if (!prefixTabsEl) {
      return;
    }
    const activeTab = prefixTabsEl.querySelector(".gui-prefix-tab.is-active");
    let slider = prefixTabsEl.querySelector(".gui-prefix-slider");

    if (!activeTab) {
      if (slider) slider.style.opacity = "0";
      return;
    }

    if (!slider) {
      slider = document.createElement("div");
      slider.className = "gui-prefix-slider";
      slider.setAttribute("aria-hidden", "true");
      prefixTabsEl.prepend(slider);
      prefixTabsEl.classList.add("has-slider");
      animate = false;
    }

    const applyGeometry = () => {
      slider.style.width = `${activeTab.offsetWidth}px`;
      slider.style.height = `${activeTab.offsetHeight}px`;
      slider.style.transform = `translate3d(${activeTab.offsetLeft}px, ${activeTab.offsetTop}px, 0)`;
      slider.style.opacity = "1";
    };

    if (!animate) {
      slider.style.transition = "none";
      applyGeometry();
      void slider.offsetWidth;
      slider.style.transition = "";
    } else {
      applyGeometry();
    }
  }

  if (prefixTabsEl) {
    new MutationObserver(() => {
      requestAnimationFrame(() => syncPrefixSlider(true));
    }).observe(prefixTabsEl, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["class"],
    });
    requestAnimationFrame(() => syncPrefixSlider(false));
  }

  /* ========================================================================
     5. Live Quick-Filter Inputs for List Columns
     ======================================================================== */
  const FILTERABLE_LISTS = [
    "guiStyleList",
    "guiScreenList",
    "guiConfigList",
    "guiPythonUiList",
    "guiCursorList",
    "guiShaderList",
  ];

  function applyFilterToList(listEl, query) {
    const q = `${query || ""}`.trim().toLowerCase();
    Array.from(listEl.children).forEach((item) => {
      const text = (item.textContent || "").toLowerCase();
      item.style.display = !q || text.includes(q) ? "" : "none";
    });
  }

  function mountListFilters() {
    FILTERABLE_LISTS.forEach((listId) => {
      const listEl = document.getElementById(listId);
      if (!listEl || listEl.previousElementSibling?.classList.contains("gui-filter-wrap")) {
        return;
      }

      const wrap = document.createElement("div");
      wrap.className = "gui-filter-wrap";
      wrap.innerHTML = `
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <circle cx="11" cy="11" r="7"></circle>
          <path d="m20 20-3.5-3.5"></path>
        </svg>
        <input type="search" class="gui-filter-input" autocomplete="off" spellcheck="false" />
      `;
      const input = wrap.querySelector("input");
      input.placeholder = t("studio.gui.filter_placeholder");
      input.dataset.i18nPlaceholder = "studio.gui.filter_placeholder";

      input.addEventListener("input", () => {
        applyFilterToList(listEl, input.value);
      });

      const syncFilterVisibility = () => {
        const hasItems = listEl.children.length > 0;
        wrap.style.display = hasItems ? "" : "none";
        if (hasItems && input.value.trim()) {
          applyFilterToList(listEl, input.value);
        }
      };

      new MutationObserver(syncFilterVisibility).observe(listEl, { childList: true });
      listEl.parentNode.insertBefore(wrap, listEl);
      syncFilterVisibility();
    });
  }

  /* ========================================================================
     6. One-Click Copy Button on All Code Previews (Auto-hides when empty)
     ======================================================================== */
  function enhanceCodePreviews() {
    document.querySelectorAll("pre.code-preview").forEach((pre) => {
      if (pre.parentElement?.classList.contains("code-preview-wrap")) {
        const btn = pre.parentElement.querySelector(".code-copy-btn");
        if (btn) {
          btn.style.display = (pre.textContent || "").trim() ? "" : "none";
        }
        return;
      }
      const wrap = document.createElement("div");
      wrap.className = "code-preview-wrap";
      pre.parentNode.insertBefore(wrap, pre);
      wrap.appendChild(pre);

      const copyBtn = document.createElement("button");
      copyBtn.type = "button";
      copyBtn.className = "code-copy-btn";
      copyBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>${t("studio.code.copy")}</span>`;

      const syncCopyBtn = () => {
        copyBtn.style.display = (pre.textContent || "").trim() ? "" : "none";
      };

      new MutationObserver(syncCopyBtn).observe(pre, { childList: true, characterData: true, subtree: true });
      syncCopyBtn();

      copyBtn.addEventListener("click", async () => {
        const text = pre.textContent || "";
        if (!text.trim()) {
          return;
        }
        try {
          await navigator.clipboard.writeText(text);
          copyBtn.classList.add("is-copied");
          copyBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 6 9 17l-5-5"></path></svg><span>${t("studio.code.copied")}</span>`;
          window.setTimeout(() => {
            copyBtn.classList.remove("is-copied");
            copyBtn.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="9" width="11" height="11" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg><span>${t("studio.code.copy")}</span>`;
          }, 1500);
        } catch {
          showToast("Clipboard unavailable.");
        }
      });

      wrap.appendChild(copyBtn);
    });
  }

  /* ========================================================================
     6. Keyboard Shortcuts (Ctrl+S Save)
     ======================================================================== */
  window.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      saveButtonEl?.click();
    }
  });

  window.addEventListener("resize", () => {
    syncNavIndicator();
    syncPrefixSlider(false);
  });

  window.addEventListener("visual-editor-locale-changed", () => {
    document.querySelectorAll(".gui-filter-input").forEach((input) => {
      input.placeholder = t("studio.gui.filter_placeholder");
    });
    document.querySelectorAll(".code-copy-btn:not(.is-copied) span").forEach((span) => {
      span.textContent = t("studio.code.copy");
    });
    syncNavIndicator();
    syncPrefixSlider(false);
  });

  window.__guiStudioHooks = {
    onStatus(localized) {
      showToast(localized);
    },
  };

  mountListFilters();
  enhanceCodePreviews();
  requestAnimationFrame(() => {
    syncNavIndicator();
    syncPrefixSlider(false);
  });
})();
