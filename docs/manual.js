/* Ren'Py Visual Editor Official 16-Chapter Multi-Page Manual Controller */
(function () {
  "use strict";

  var THEME_STORAGE_KEY = "renpy-visual-editor:theme";
  var LOCALE_STORAGE_KEY = "renpy-visual-editor:manual-locale";
  var VALID_LOCALES = ["en", "zh-CN", "zh-TW", "ja"];

  var state = {
    theme: document.documentElement.dataset.theme === "dark" ? "dark" : "light",
    locale: "zh-CN",
    chapterId: "install",
    anchorId: null,
    searchIndex: [],
    searchSelection: 0,
  };

  var ICONS = {
    info: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><line x1="12" y1="16" x2="12" y2="12"></line><line x1="12" y1="8" x2="12.01" y2="8"></line></svg>',
    tip: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 18h6"></path><path d="M10 22h4"></path><path d="M12 2a7 7 0 0 0-4 12.7c.6.5 1 1.3 1 2.3h6c0-1 .4-1.8 1-2.3A7 7 0 0 0 12 2z"></path></svg>',
    warn: '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"></path><line x1="12" y1="9" x2="12" y2="13"></line><line x1="12" y1="17" x2="12.01" y2="17"></line></svg>',
    copy: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="13" height="13" rx="2"></rect><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path></svg>',
    check: '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="20 6 9 17 4 12"></polyline></svg>',
    external: '<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15 3 21 3 21 9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>',
    chevron: '<svg class="faq-chevron" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><polyline points="6 9 12 15 18 9"></polyline></svg>',
    download: '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>',
  };

  function escapeHtml(text) {
    return String(text == null ? "" : text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function renderRichText(text) {
    var safe = escapeHtml(text);
    safe = safe.replace(/`([^`]+)`/g, "<code>$1</code>");
    safe = safe.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
    safe = safe.replace(/\[\[([^\]]+)\]\]/g, "<kbd>$1</kbd>");
    safe = safe.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+|#[^)\s]+)\)/g, function (_m, label, href) {
      var ext = href.indexOf("http") === 0 ? ' target="_blank" rel="noopener noreferrer"' : "";
      return '<a href="' + href + '"' + ext + ">" + label + "</a>";
    });
    return safe;
  }

  function stripMarkup(text) {
    return String(text || "")
      .replace(/`([^`]+)`/g, "$1")
      .replace(/\*\*([^*]+)\*\*/g, "$1")
      .replace(/\[\[([^\]]+)\]\]/g, "$1")
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, "$1");
  }

  function detectInitialLocale() {
    try {
      var q = new URLSearchParams(window.location.search || "").get("lang");
      if (q && VALID_LOCALES.indexOf(q) !== -1) return q;
    } catch (e) {}
    try {
      var stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (stored && VALID_LOCALES.indexOf(stored) !== -1) return stored;
    } catch (e) {}
    var navLang = (navigator.language || "en").toLowerCase();
    if (navLang.indexOf("ja") === 0) return "ja";
    if (navLang.indexOf("zh-tw") === 0 || navLang.indexOf("zh-hk") === 0 || navLang.indexOf("zh-hant") === 0) return "zh-TW";
    if (navLang.indexOf("zh") === 0) return "zh-CN";
    return "en";
  }

  function getLocaleMeta() {
    var meta = window.MANUAL_META;
    var loc = meta.locales[state.locale] || meta.locales["zh-CN"];
    var base = meta.locales[loc.baseLocale || state.locale] || meta.locales["zh-CN"];
    return {
      htmlLang: loc.htmlLang || base.htmlLang,
      baseLocale: loc.baseLocale || state.locale,
      pageTitleSuffix: loc.pageTitleSuffix || base.pageTitleSuffix,
      fallbackNotice: loc.fallbackNotice || null,
      ui: base.ui,
      navGroups: base.navGroups,
      resources: base.resources,
    };
  }

  function getChapters() {
    var locMeta = getLocaleMeta();
    var all = (window.MANUAL_CHAPTERS && window.MANUAL_CHAPTERS[locMeta.baseLocale]) || [];
    var byId = {};
    all.forEach(function (ch) {
      if (ch && ch.id) byId[ch.id] = ch;
    });
    return window.MANUAL_META.chapterOrder
      .map(function (id) { return byId[id]; })
      .filter(Boolean);
  }

  function parseRouteFromHash() {
    var raw = (window.location.hash || "").replace(/^#/, "");
    if (!raw) return { chapterId: window.MANUAL_META.chapterOrder[0], anchorId: null };
    raw = raw.replace(/^\/+/, "");
    var parts = raw.split("/");
    var chId = parts[0];
    var anchorId = parts[1] || null;
    var redirects = window.MANUAL_META.legacyRedirects || {};
    if (redirects[chId]) chId = redirects[chId];
    if (window.MANUAL_META.chapterOrder.indexOf(chId) === -1) {
      return { chapterId: window.MANUAL_META.chapterOrder[0], anchorId: null };
    }
    return { chapterId: chId, anchorId: anchorId };
  }

  function navigateTo(chapterId, anchorId, pushHash) {
    if (window.MANUAL_META.chapterOrder.indexOf(chapterId) === -1) {
      chapterId = window.MANUAL_META.chapterOrder[0];
    }
    state.chapterId = chapterId;
    state.anchorId = anchorId || null;
    if (pushHash !== false) {
      var targetHash = "#/" + chapterId + (anchorId ? "/" + anchorId : "");
      if (window.location.hash !== targetHash) {
        if (history.pushState) {
          history.pushState(null, "", targetHash);
        } else {
          window.location.hash = targetHash;
        }
      }
    }
    renderActiveChapter();
    if (anchorId) {
      var target = document.getElementById(anchorId);
      if (target) {
        target.scrollIntoView({ behavior: "instant", block: "start" });
        target.classList.remove("search-flash");
        void target.offsetWidth;
        target.classList.add("search-flash");
        return;
      }
    }
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  /* Theme Switching with Circular Radial View Transition */
  function syncThemeButton() {
    var btn = document.getElementById("themeToggle");
    if (!btn) return;
    var locMeta = getLocaleMeta();
    var isDark = state.theme === "dark";
    var label = isDark ? locMeta.ui.switchToLight : locMeta.ui.switchToDark;
    btn.setAttribute("aria-pressed", String(isDark));
    btn.setAttribute("aria-label", label);
    btn.setAttribute("title", label);
  }

  function applyTheme(nextTheme) {
    state.theme = nextTheme === "dark" ? "dark" : "light";
    document.documentElement.dataset.theme = state.theme;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, state.theme);
    } catch (e) {}
    syncThemeButton();
  }

  function toggleTheme(event) {
    var nextTheme = state.theme === "dark" ? "light" : "dark";
    var reduced = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced || typeof document.startViewTransition !== "function") {
      applyTheme(nextTheme);
      return;
    }
    var btn = document.getElementById("themeToggle");
    var rect = btn ? btn.getBoundingClientRect() : { left: window.innerWidth - 48, top: 28, width: 0, height: 0 };
    var x = event && event.clientX ? event.clientX : rect.left + rect.width / 2;
    var y = event && event.clientY ? event.clientY : rect.top + rect.height / 2;
    var maxRadius = Math.hypot(Math.max(x, window.innerWidth - x), Math.max(y, window.innerHeight - y));

    var transition = document.startViewTransition(function () {
      applyTheme(nextTheme);
    });
    transition.ready.then(function () {
      document.documentElement.animate(
        {
          clipPath: [
            "circle(0px at " + x + "px " + y + "px)",
            "circle(" + maxRadius + "px at " + x + "px " + y + "px)",
          ],
        },
        {
          duration: 460,
          easing: "cubic-bezier(0.22, 1, 0.36, 1)",
          pseudoElement: "::view-transition-new(root)",
        }
      );
    }).catch(function () {});
  }

  /* Block Renderer */
  function renderBlocks(blocks, locMeta) {
    return (blocks || []).map(function (block) {
      if (block.type === "p") {
        return "<p>" + renderRichText(block.text) + "</p>";
      }
      if (block.type === "h2") {
        return '<h2 id="' + escapeHtml(block.id) + '">' + escapeHtml(block.text) + "</h2>";
      }
      if (block.type === "h3") {
        return '<h3 id="' + escapeHtml(block.id) + '">' + escapeHtml(block.text) + "</h3>";
      }
      if (block.type === "ul") {
        return "<ul>" + block.items.map(function (it) {
          return "<li>" + renderRichText(it) + "</li>";
        }).join("") + "</ul>";
      }
      if (block.type === "steps") {
        return '<ol class="step-list">' + block.items.map(function (step, idx) {
          return (
            '<li class="step-item">' +
              '<span class="step-num">' + (idx + 1) + "</span>" +
              "<div>" +
                '<div class="step-content-title">' + renderRichText(step.title) + "</div>" +
                '<div class="step-content-text">' + renderRichText(step.text) + "</div>" +
              "</div>" +
            "</li>"
          );
        }).join("") + "</ol>";
      }
      if (block.type === "code") {
        return (
          '<div class="code-block">' +
            '<div class="code-block-header">' +
              '<span class="code-lang">' + escapeHtml(block.lang || "text") + "</span>" +
              '<button type="button" class="copy-btn" data-copy-code>' +
                ICONS.copy + "<span>" + escapeHtml(locMeta.ui.copy) + "</span>" +
              "</button>" +
            "</div>" +
            "<pre><code>" + escapeHtml(block.code) + "</code></pre>" +
          "</div>"
        );
      }
      if (block.type === "split") {
        var actionTitle = block.actionTitle || locMeta.ui.actionColTitle;
        var codeTitle = block.codeTitle || locMeta.ui.codeColTitle;
        var actionHtml = "";
        if (block.actionText) actionHtml += "<p>" + renderRichText(block.actionText) + "</p>";
        if (block.actionItems && block.actionItems.length) {
          actionHtml += "<ul>" + block.actionItems.map(function (it) {
            return "<li>" + renderRichText(it) + "</li>";
          }).join("") + "</ul>";
        }
        return (
          '<div class="split-compare">' +
            '<div class="split-pane-action">' +
              '<div class="split-pane-header"><span>' + escapeHtml(actionTitle) + "</span></div>" +
              actionHtml +
            "</div>" +
            '<div class="split-pane-code">' +
              '<div class="split-pane-header">' +
                '<span class="code-lang">' + escapeHtml(codeTitle) + "</span>" +
                '<button type="button" class="copy-btn" data-copy-code>' +
                  ICONS.copy + "<span>" + escapeHtml(locMeta.ui.copy) + "</span>" +
                "</button>" +
              "</div>" +
              "<pre><code>" + escapeHtml(block.code) + "</code></pre>" +
            "</div>" +
          "</div>"
        );
      }
      if (block.type === "callout") {
        var variant = block.variant || "info";
        var icon = ICONS[variant] || ICONS.info;
        return (
          '<div class="callout callout--' + escapeHtml(variant) + '">' +
            '<span class="callout-icon">' + icon + "</span>" +
            '<div class="callout-body">' +
              (block.title ? '<div class="callout-title">' + escapeHtml(block.title) + "</div>" : "") +
              "<div>" + renderRichText(block.text) + "</div>" +
            "</div>" +
          "</div>"
        );
      }
      if (block.type === "figure") {
        return (
          '<figure class="doc-figure">' +
            '<button type="button" class="figure-btn" data-lightbox-src="' + escapeHtml(block.src) + '" data-lightbox-caption="' + escapeHtml(block.caption) + '">' +
              '<img src="' + escapeHtml(block.src) + '" alt="' + escapeHtml(block.alt || block.caption) + '" loading="lazy" />' +
            "</button>" +
            "<figcaption>" + escapeHtml(block.caption) + "</figcaption>" +
          "</figure>"
        );
      }
      if (block.type === "table") {
        var thead = "<thead><tr>" + block.headers.map(function (h) {
          return "<th>" + escapeHtml(h) + "</th>";
        }).join("") + "</tr></thead>";
        var tbody = "<tbody>" + block.rows.map(function (row) {
          return "<tr>" + row.map(function (cell) {
            return "<td>" + renderRichText(cell) + "</td>";
          }).join("") + "</tr>";
        }).join("") + "</tbody>";
        return '<div class="table-wrap"><table class="doc-table">' + thead + tbody + "</table></div>";
      }
      if (block.type === "tabs") {
        var groupId = escapeHtml(block.id || "tabs");
        var buttons = block.tabs.map(function (tab, idx) {
          return (
            '<button type="button" class="tab-btn" role="tab" ' +
              'id="' + groupId + "-tab-" + idx + '" ' +
              'aria-selected="' + (idx === 0 ? "true" : "false") + '" ' +
              'aria-controls="' + groupId + "-panel-" + idx + '" ' +
              'data-tab-group="' + groupId + '" data-tab-index="' + idx + '">' +
              escapeHtml(tab.label) +
            "</button>"
          );
        }).join("");
        var panels = block.tabs.map(function (tab, idx) {
          return (
            '<div class="tab-panel" role="tabpanel" ' +
              'id="' + groupId + "-panel-" + idx + '" ' +
              'aria-labelledby="' + groupId + "-tab-" + idx + '" ' +
              'data-tab-panel="' + groupId + '" data-tab-index="' + idx + '"' +
              (idx === 0 ? "" : " hidden") + ">" +
              renderBlocks(tab.blocks, locMeta) +
            "</div>"
          );
        }).join("");
        return '<div class="tab-group"><div class="tab-list" role="tablist">' + buttons + "</div>" + panels + "</div>";
      }
      if (block.type === "faq") {
        return '<div class="faq-list">' + block.items.map(function (item) {
          return (
            '<details class="faq-item">' +
              "<summary><span>" + escapeHtml(item.q) + "</span>" + ICONS.chevron + "</summary>" +
              '<div class="faq-answer">' + renderRichText(item.a) + "</div>" +
            "</details>"
          );
        }).join("") + "</div>";
      }
      return "";
    }).join("");
  }

  /* Shell & Chapter Renderers */
  function renderChrome() {
    var locMeta = getLocaleMeta();
    var chapters = getChapters();
    var byId = {};
    chapters.forEach(function (c) { byId[c.id] = c; });

    document.documentElement.lang = locMeta.htmlLang;
    document.getElementById("skipLink").textContent = locMeta.ui.skipToContent;
    document.getElementById("searchTriggerLabel").textContent = locMeta.ui.searchPlaceholderShort;
    document.getElementById("searchInput").setAttribute("placeholder", locMeta.ui.searchPlaceholder);
    document.getElementById("sidebarMobileTitle").textContent = locMeta.ui.manualTitle;
    document.getElementById("tocHeading").textContent = locMeta.ui.onThisPage;
    document.getElementById("backToTopLabel").textContent = locMeta.ui.backToTop;
    document.getElementById("searchFooter").innerHTML =
      "<span>" + escapeHtml(locMeta.ui.searchHintNav) + "</span>" +
      "<span>" + escapeHtml(locMeta.ui.searchHintOpen) + "</span>";

    document.querySelectorAll(".locale-btn").forEach(function (btn) {
      btn.setAttribute("aria-pressed", String(btn.dataset.locale === state.locale));
    });
    var mobileSelect = document.getElementById("localeSelectMobile");
    if (mobileSelect) mobileSelect.value = state.locale;
    syncThemeButton();

    // Optional fallback banner for locales whose 16-chapter translation is in progress
    var noticeHost = document.getElementById("localeNoticeHost");
    if (locMeta.fallbackNotice) {
      noticeHost.innerHTML =
        '<div class="callout callout--info" style="margin-top:0;margin-bottom:24px;">' +
          '<span class="callout-icon">' + ICONS.info + "</span>" +
          '<div class="callout-body">' +
            '<div class="callout-title">' + escapeHtml(locMeta.fallbackNotice.title) + "</div>" +
            "<div>" + escapeHtml(locMeta.fallbackNotice.text) + "</div>" +
          "</div>" +
        "</div>";
    } else {
      noticeHost.innerHTML = "";
    }

    // Left sidebar navigation
    var navEl = document.getElementById("chapterNav");
    navEl.innerHTML = (locMeta.navGroups || []).map(function (group) {
      var links = group.ids.map(function (chId) {
        var ch = byId[chId];
        if (!ch) return "";
        return (
          '<li><a class="nav-link" href="#/' + escapeHtml(ch.id) + '" data-nav-id="' + escapeHtml(ch.id) + '">' +
            escapeHtml(ch.navTitle || ch.title) +
          "</a></li>"
        );
      }).join("");
      return (
        '<div class="nav-group">' +
          '<div class="nav-group-label">' + escapeHtml(group.label) + "</div>" +
          '<ul class="nav-list">' + links + "</ul>" +
        "</div>"
      );
    }).join("");

    document.getElementById("sidebarResources").innerHTML = (locMeta.resources || []).map(function (res) {
      return (
        '<a class="resource-link" href="' + escapeHtml(res.href) + '" target="_blank" rel="noopener noreferrer">' +
          "<span>" + escapeHtml(res.label) + "</span>" + ICONS.external +
        "</a>"
      );
    }).join("");

    document.getElementById("docFooter").innerHTML =
      "<span>" + escapeHtml(locMeta.ui.footerNote) + "</span>" +
      '<div class="doc-footer-links">' +
        '<a href="https://github.com/Yuuteki/renpy_version/releases" target="_blank" rel="noopener noreferrer">' + escapeHtml(locMeta.ui.releasesLink) + "</a>" +
        '<a href="https://github.com/Yuuteki/renpy_version/blob/main/CHANGELOG.md" target="_blank" rel="noopener noreferrer">Changelog</a>' +
        '<a href="https://github.com/Yuuteki/renpy_version/blob/main/LICENSE" target="_blank" rel="noopener noreferrer">MIT License</a>' +
      "</div>";

    buildSearchIndex(chapters);
  }

  function renderActiveChapter() {
    var locMeta = getLocaleMeta();
    var chapters = getChapters();
    var idx = chapters.findIndex(function (c) { return c.id === state.chapterId; });
    if (idx === -1) idx = 0;
    var ch = chapters[idx];
    if (!ch) return;

    state.chapterId = ch.id;
    document.title = ch.title + " | " + locMeta.pageTitleSuffix;

    var ctaHtml = "";
    if (ch.primaryCta) {
      var ext = ch.primaryCta.href.indexOf("http") === 0 ? ' target="_blank" rel="noopener noreferrer"' : "";
      ctaHtml =
        '<div class="opening-actions">' +
          '<a class="primary-cta" href="' + escapeHtml(ch.primaryCta.href) + '"' + ext + ">" +
            ICONS.download + "<span>" + escapeHtml(ch.primaryCta.label) + "</span>" +
          "</a>" +
          (ch.metaLine ? '<span class="opening-meta">' + escapeHtml(ch.metaLine) + "</span>" : "") +
        "</div>";
    }

    var articleEl = document.getElementById("docArticle");
    articleEl.innerHTML =
      '<section class="doc-section" id="chapter-top">' +
        "<h1>" + escapeHtml(ch.title) + "</h1>" +
        (ch.lead ? '<p class="doc-lead">' + renderRichText(ch.lead) + "</p>" : "") +
        ctaHtml +
        renderBlocks(ch.blocks, locMeta) +
      "</section>";

    // Prev / Next Chapter Pager
    var prevCh = idx > 0 ? chapters[idx - 1] : null;
    var nextCh = idx < chapters.length - 1 ? chapters[idx + 1] : null;
    var pagerEl = document.getElementById("chapterPager");
    pagerEl.innerHTML =
      (prevCh
        ? '<a class="pager-link is-prev" href="#/' + escapeHtml(prevCh.id) + '">' +
            '<span class="pager-dir">' + escapeHtml(locMeta.ui.prevChapter) + "</span>" +
            '<span class="pager-title">' + escapeHtml(prevCh.navTitle || prevCh.title) + "</span>" +
          "</a>"
        : '<span class="pager-spacer"></span>') +
      (nextCh
        ? '<a class="pager-link is-next" href="#/' + escapeHtml(nextCh.id) + '">' +
            '<span class="pager-dir">' + escapeHtml(locMeta.ui.nextChapter) + "</span>" +
            '<span class="pager-title">' + escapeHtml(nextCh.navTitle || nextCh.title) + "</span>" +
          "</a>"
        : '<span class="pager-spacer"></span>');

    // Update active sidebar highlight & keep it visible inside sidebar scroll
    var activeNav = null;
    document.querySelectorAll("[data-nav-id]").forEach(function (el) {
      var isAct = el.dataset.navId === ch.id;
      el.classList.toggle("is-active", isAct);
      if (isAct) activeNav = el;
    });
    if (activeNav && typeof activeNav.scrollIntoView === "function") {
      activeNav.scrollIntoView({ block: "nearest" });
    }

    // Focused Right TOC for current chapter only
    var tocHtml = [];
    (ch.blocks || []).forEach(function (b) {
      if ((b.type === "h2" || b.type === "h3") && b.id) {
        tocHtml.push(
          '<a class="toc-link' + (b.type === "h3" ? " is-sub" : "") + '" href="#/' +
            escapeHtml(ch.id) + "/" + escapeHtml(b.id) + '" data-toc-id="' + escapeHtml(b.id) + '">' +
            escapeHtml(b.text) +
          "</a>"
        );
      }
    });
    document.getElementById("tocList").innerHTML = tocHtml.join("");
    updateScrollSpy();
  }

  /* Cross-Chapter Search Index */
  function collectBlockText(blocks) {
    var parts = [];
    (blocks || []).forEach(function (b) {
      if (b.text) parts.push(stripMarkup(b.text));
      if (b.title) parts.push(stripMarkup(b.title));
      if (b.actionText) parts.push(stripMarkup(b.actionText));
      if (b.actionItems) b.actionItems.forEach(function (it) { parts.push(stripMarkup(it)); });
      if (b.code) parts.push(b.code);
      if (b.caption) parts.push(b.caption);
      if (b.items) {
        b.items.forEach(function (it) {
          if (typeof it === "string") parts.push(stripMarkup(it));
          else if (it.title || it.text) parts.push(stripMarkup(it.title) + " " + stripMarkup(it.text));
          else if (it.q || it.a) parts.push(stripMarkup(it.q) + " " + stripMarkup(it.a));
        });
      }
      if (b.rows) {
        b.rows.forEach(function (row) { parts.push(row.map(stripMarkup).join(" ")); });
      }
      if (b.tabs) {
        b.tabs.forEach(function (t) { parts.push(t.label + " " + collectBlockText(t.blocks)); });
      }
    });
    return parts.join(" ");
  }

  function buildSearchIndex(chapters) {
    var items = [];
    chapters.forEach(function (ch) {
      var currentEntry = {
        chapterId: ch.id,
        anchorId: null,
        chapterTitle: ch.navTitle || ch.title,
        title: ch.title,
        body: stripMarkup(ch.lead || ""),
      };
      items.push(currentEntry);

      (ch.blocks || []).forEach(function (b) {
        if ((b.type === "h2" || b.type === "h3") && b.id) {
          currentEntry = {
            chapterId: ch.id,
            anchorId: b.id,
            chapterTitle: ch.navTitle || ch.title,
            title: b.text,
            body: "",
          };
          items.push(currentEntry);
        } else {
          currentEntry.body += " " + collectBlockText([b]);
        }
      });
    });
    state.searchIndex = items;
  }

  function openSearch() {
    var modal = document.getElementById("searchModal");
    var input = document.getElementById("searchInput");
    modal.hidden = false;
    input.value = "";
    state.searchSelection = 0;
    renderSearchResults("");
    input.focus();
  }

  function closeSearch() {
    document.getElementById("searchModal").hidden = true;
  }

  function highlightMatch(text, query) {
    var safe = escapeHtml(text);
    if (!query) return safe;
    var escapedQ = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    return safe.replace(new RegExp("(" + escapedQ + ")", "gi"), "<mark>$1</mark>");
  }

  function renderSearchResults(rawQuery) {
    var locMeta = getLocaleMeta();
    var container = document.getElementById("searchResults");
    var q = (rawQuery || "").trim().toLowerCase();
    var matches = [];

    if (!q) {
      matches = state.searchIndex.filter(function (e) { return !e.anchorId; }).slice(0, 10);
    } else {
      state.searchIndex.forEach(function (entry) {
        var titleHit = entry.title.toLowerCase().indexOf(q);
        var bodyHit = entry.body.toLowerCase().indexOf(q);
        if (titleHit !== -1 || bodyHit !== -1) {
          var score = titleHit !== -1 ? 120 - titleHit : 40;
          var snippet = entry.body.trim();
          if (bodyHit !== -1) {
            var start = Math.max(0, bodyHit - 36);
            snippet = (start > 0 ? "..." : "") + entry.body.slice(start, start + 140).trim();
          } else {
            snippet = entry.body.trim().slice(0, 140);
          }
          matches.push({
            chapterId: entry.chapterId,
            anchorId: entry.anchorId,
            chapterTitle: entry.chapterTitle,
            title: entry.title,
            snippet: snippet,
            score: score,
          });
        }
      });
      matches.sort(function (a, b) { return b.score - a.score; });
      matches = matches.slice(0, 14);
    }

    if (matches.length === 0) {
      container.innerHTML = '<div class="search-empty">' + escapeHtml(locMeta.ui.searchEmpty) + "</div>";
      state.searchSelection = 0;
      return;
    }

    if (state.searchSelection >= matches.length) state.searchSelection = 0;

    container.innerHTML = matches.map(function (m, idx) {
      var snippetText = m.snippet || (m.body || "").trim().slice(0, 120);
      return (
        '<button type="button" class="search-result-item' + (idx === state.searchSelection ? " is-selected" : "") + '" ' +
          'role="option" data-search-chapter="' + escapeHtml(m.chapterId) + '" ' +
          'data-search-anchor="' + escapeHtml(m.anchorId || "") + '">' +
          '<div class="search-result-section">' + escapeHtml(m.chapterTitle) + "</div>" +
          '<div class="search-result-title">' + highlightMatch(m.title, rawQuery.trim()) + "</div>" +
          (snippetText ? '<div class="search-result-snippet">' + highlightMatch(snippetText, rawQuery.trim()) + "</div>" : "") +
        "</button>"
      );
    }).join("");
  }

  /* Mobile Drawer & Lightbox */
  function openMobileDrawer() {
    document.getElementById("sidebarNav").classList.add("is-open");
    document.getElementById("drawerBackdrop").hidden = false;
    document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", "true");
  }

  function closeMobileDrawer() {
    document.getElementById("sidebarNav").classList.remove("is-open");
    document.getElementById("drawerBackdrop").hidden = true;
    document.getElementById("mobileMenuBtn").setAttribute("aria-expanded", "false");
  }

  function openLightbox(src, caption) {
    var modal = document.getElementById("lightboxModal");
    var img = document.getElementById("lightboxImg");
    var cap = document.getElementById("lightboxCaption");
    img.src = src;
    img.alt = caption || "";
    cap.textContent = caption || "";
    modal.hidden = false;
    document.getElementById("lightboxClose").focus();
  }

  function closeLightbox() {
    document.getElementById("lightboxModal").hidden = true;
  }

  function updateScrollSpy() {
    var headings = document.querySelectorAll("#docArticle h2[id], #docArticle h3[id]");
    if (!headings.length) return;
    var activeId = headings[0].id;
    var offset = 115;
    headings.forEach(function (h) {
      if (h.getBoundingClientRect().top <= offset) {
        activeId = h.id;
      }
    });
    document.querySelectorAll("[data-toc-id]").forEach(function (el) {
      el.classList.toggle("is-active", el.dataset.tocId === activeId);
    });
  }

  function switchLocale(next) {
    if (next === state.locale || VALID_LOCALES.indexOf(next) === -1) return;
    state.locale = next;
    try {
      window.localStorage.setItem(LOCALE_STORAGE_KEY, next);
    } catch (e) {}
    renderChrome();
    renderActiveChapter();
  }

  function bindEvents() {
    document.getElementById("themeToggle").addEventListener("click", toggleTheme);

    document.getElementById("localeSwitcher").addEventListener("click", function (e) {
      var btn = e.target.closest("[data-locale]");
      if (btn) switchLocale(btn.dataset.locale);
    });

    var mobileSelect = document.getElementById("localeSelectMobile");
    if (mobileSelect) {
      mobileSelect.addEventListener("change", function () {
        switchLocale(mobileSelect.value);
      });
    }

    // Search
    document.getElementById("searchTrigger").addEventListener("click", openSearch);
    document.getElementById("searchCloseBtn").addEventListener("click", closeSearch);
    document.getElementById("searchModal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) closeSearch();
    });

    var searchInput = document.getElementById("searchInput");
    searchInput.addEventListener("input", function () {
      state.searchSelection = 0;
      renderSearchResults(searchInput.value);
    });
    searchInput.addEventListener("keydown", function (e) {
      var items = document.querySelectorAll(".search-result-item");
      if (e.key === "ArrowDown" && items.length) {
        e.preventDefault();
        state.searchSelection = (state.searchSelection + 1) % items.length;
        items.forEach(function (el, i) { el.classList.toggle("is-selected", i === state.searchSelection); });
        items[state.searchSelection].scrollIntoView({ block: "nearest" });
      } else if (e.key === "ArrowUp" && items.length) {
        e.preventDefault();
        state.searchSelection = (state.searchSelection - 1 + items.length) % items.length;
        items.forEach(function (el, i) { el.classList.toggle("is-selected", i === state.searchSelection); });
        items[state.searchSelection].scrollIntoView({ block: "nearest" });
      } else if (e.key === "Enter" && items[state.searchSelection]) {
        e.preventDefault();
        var el = items[state.searchSelection];
        closeSearch();
        closeMobileDrawer();
        navigateTo(el.dataset.searchChapter, el.dataset.searchAnchor || null, true);
      }
    });

    document.getElementById("searchResults").addEventListener("click", function (e) {
      var item = e.target.closest("[data-search-chapter]");
      if (!item) return;
      closeSearch();
      closeMobileDrawer();
      navigateTo(item.dataset.searchChapter, item.dataset.searchAnchor || null, true);
    });

    // Mobile drawer
    document.getElementById("mobileMenuBtn").addEventListener("click", openMobileDrawer);
    document.getElementById("mobileMenuClose").addEventListener("click", closeMobileDrawer);
    document.getElementById("drawerBackdrop").addEventListener("click", closeMobileDrawer);

    // Lightbox
    document.getElementById("lightboxClose").addEventListener("click", closeLightbox);
    document.getElementById("lightboxModal").addEventListener("click", function (e) {
      if (e.target === e.currentTarget) closeLightbox();
    });

    document.getElementById("backToTop").addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    // Hash routing click interceptor for sidebar, pager, TOC & internal links
    document.addEventListener("click", function (e) {
      var link = e.target.closest('a[href^="#/"]');
      if (!link) return;
      e.preventDefault();
      var href = link.getAttribute("href").replace(/^#\//, "");
      var parts = href.split("/");
      closeMobileDrawer();
      navigateTo(parts[0], parts[1] || null, true);
    });

    window.addEventListener("hashchange", function () {
      var route = parseRouteFromHash();
      navigateTo(route.chapterId, route.anchorId, false);
    });

    window.addEventListener("popstate", function () {
      var route = parseRouteFromHash();
      navigateTo(route.chapterId, route.anchorId, false);
    });

    // Delegated article interactions (tabs, copy, lightbox)
    document.getElementById("docArticle").addEventListener("click", function (e) {
      var tabBtn = e.target.closest("[data-tab-group]");
      if (tabBtn) {
        var group = tabBtn.dataset.tabGroup;
        var idx = tabBtn.dataset.tabIndex;
        document.querySelectorAll('[data-tab-group="' + group + '"]').forEach(function (b) {
          b.setAttribute("aria-selected", String(b.dataset.tabIndex === idx));
        });
        document.querySelectorAll('[data-tab-panel="' + group + '"]').forEach(function (p) {
          p.hidden = p.dataset.tabIndex !== idx;
        });
        return;
      }

      var copyBtn = e.target.closest("[data-copy-code]");
      if (copyBtn) {
        var container = copyBtn.closest(".code-block, .split-pane-code");
        var codeEl = container ? container.querySelector("pre code") : null;
        var text = codeEl ? codeEl.textContent : "";
        var locMeta = getLocaleMeta();
        var done = function () {
          copyBtn.classList.add("is-copied");
          copyBtn.innerHTML = ICONS.check + "<span>" + escapeHtml(locMeta.ui.copied) + "</span>";
          setTimeout(function () {
            copyBtn.classList.remove("is-copied");
            copyBtn.innerHTML = ICONS.copy + "<span>" + escapeHtml(locMeta.ui.copy) + "</span>";
          }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done).catch(done);
        } else {
          done();
        }
        return;
      }

      var figBtn = e.target.closest("[data-lightbox-src]");
      if (figBtn) {
        openLightbox(figBtn.dataset.lightboxSrc, figBtn.dataset.lightboxCaption);
      }
    });

    // Global keyboard shortcuts
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (document.getElementById("searchModal").hidden) openSearch();
        else closeSearch();
        return;
      }
      if (e.key === "/" && !e.ctrlKey && !e.metaKey && !e.altKey) {
        var tag = (document.activeElement && document.activeElement.tagName || "").toLowerCase();
        if (tag !== "input" && tag !== "textarea" && document.getElementById("searchModal").hidden) {
          e.preventDefault();
          openSearch();
        }
        return;
      }
      if (e.key === "Escape") {
        if (!document.getElementById("searchModal").hidden) closeSearch();
        if (!document.getElementById("lightboxModal").hidden) closeLightbox();
        closeMobileDrawer();
      }
    });

    var spyTicking = false;
    window.addEventListener("scroll", function () {
      if (spyTicking) return;
      spyTicking = true;
      window.requestAnimationFrame(function () {
        updateScrollSpy();
        spyTicking = false;
      });
    }, { passive: true });
  }

  function init() {
    state.locale = detectInitialLocale();
    var route = parseRouteFromHash();
    state.chapterId = route.chapterId;
    state.anchorId = route.anchorId;
    renderChrome();
    renderActiveChapter();
    bindEvents();
    if (route.anchorId) {
      setTimeout(function () {
        var target = document.getElementById(route.anchorId);
        if (target) target.scrollIntoView({ block: "start" });
        updateScrollSpy();
      }, 80);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
