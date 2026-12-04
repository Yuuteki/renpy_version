/* Ren'Py Visual Editor — Light/Dark Theme Controller with Circular Reveal Transition */
(function () {
  const STORAGE_KEY = "renpy-visual-editor:theme";
  const DEFAULT_THEME = "light";
  const VALID_THEMES = new Set(["light", "dark"]);

  function normalizeTheme(value) {
    return VALID_THEMES.has(value) ? value : DEFAULT_THEME;
  }

  function resolveInitialTheme() {
    try {
      const params = new URLSearchParams(window.location.search || "");
      const queryTheme = params.get("theme");
      if (VALID_THEMES.has(queryTheme)) {
        return queryTheme;
      }
    } catch {}
    try {
      const stored = window.localStorage.getItem(STORAGE_KEY);
      if (VALID_THEMES.has(stored)) {
        return stored;
      }
    } catch {}
    return DEFAULT_THEME;
  }

  let activeTheme = resolveInitialTheme();

  function syncToggleButtons() {
    const isDark = activeTheme === "dark";
    const i18n = window.visualEditorI18n;
    const key = isDark ? "studio.theme.switch_to_light" : "studio.theme.switch_to_dark";
    const fallback = isDark ? "Switch to Light Mode" : "Switch to Dark Mode";
    const label = i18n?.t ? i18n.t(key) : fallback;
    const finalLabel = label === key ? fallback : label;

    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(isDark));
      btn.dataset.i18nTitle = key;
      btn.dataset.i18nAriaLabel = key;
      btn.setAttribute("title", finalLabel);
      btn.setAttribute("aria-label", finalLabel);
      btn.dataset.themeState = activeTheme;
    });
  }

  function applyTheme(nextTheme, { persist = true } = {}) {
    activeTheme = normalizeTheme(nextTheme);
    document.documentElement.dataset.theme = activeTheme;
    if (persist) {
      try {
        window.localStorage.setItem(STORAGE_KEY, activeTheme);
      } catch {}
    }
    syncToggleButtons();
    window.dispatchEvent(new CustomEvent("visual-editor-theme-changed", {
      detail: { theme: activeTheme },
    }));
  }

  // Apply synchronously in <head> before first paint (zero FOUC)
  document.documentElement.dataset.theme = activeTheme;

  function resolveOriginPoint(trigger) {
    if (trigger && typeof trigger.clientX === "number" && typeof trigger.clientY === "number" && (trigger.clientX > 0 || trigger.clientY > 0)) {
      return { x: trigger.clientX, y: trigger.clientY };
    }
    const el = trigger?.currentTarget instanceof Element
      ? trigger.currentTarget
      : (trigger instanceof Element ? trigger : document.querySelector("[data-theme-toggle]"));
    if (el) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        return { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
      }
    }
    return { x: Math.max(0, window.innerWidth - 64), y: 28 };
  }

  function setTheme(nextTheme, trigger = null) {
    const normalized = normalizeTheme(nextTheme);
    if (normalized === activeTheme) {
      syncToggleButtons();
      return;
    }

    const reducedMotion = window.matchMedia?.("(prefers-reduced-motion: reduce)")?.matches;
    if (reducedMotion) {
      applyTheme(normalized);
      return;
    }

    // Tier 1: Silky 60fps circular radial wipe via View Transitions API
    if (typeof document.startViewTransition === "function") {
      const { x, y } = resolveOriginPoint(trigger);
      const maxRadius = Math.hypot(
        Math.max(x, window.innerWidth - x),
        Math.max(y, window.innerHeight - y),
      );
      const root = document.documentElement;
      root.classList.add("ve-vt-active");

      const transition = document.startViewTransition(() => {
        applyTheme(normalized);
      });

      transition.ready
        .then(() => {
          root.animate(
            {
              clipPath: [
                `circle(0px at ${x}px ${y}px)`,
                `circle(${maxRadius}px at ${x}px ${y}px)`,
              ],
            },
            {
              duration: 460,
              easing: "cubic-bezier(0.22, 1, 0.36, 1)",
              pseudoElement: "::view-transition-new(root)",
            },
          );
        })
        .catch(() => {});

      transition.finished
        .finally(() => {
          root.classList.remove("ve-vt-active");
        });
      return;
    }

    // Tier 2: Smooth CSS surface cross-fade fallback
    const root = document.documentElement;
    root.classList.add("ve-theme-transitioning");
    applyTheme(normalized);
    window.setTimeout(() => {
      root.classList.remove("ve-theme-transitioning");
    }, 340);
  }

  function toggleTheme(trigger = null) {
    setTheme(activeTheme === "dark" ? "light" : "dark", trigger);
  }

  function bindAllToggleButtons() {
    document.querySelectorAll("[data-theme-toggle]").forEach((btn) => {
      if (btn.dataset.themeBound === "1") return;
      btn.dataset.themeBound = "1";
      btn.addEventListener("click", (event) => {
        toggleTheme(event);
      });
    });
    syncToggleButtons();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", bindAllToggleButtons);
  } else {
    bindAllToggleButtons();
  }

  window.addEventListener("visual-editor-locale-changed", syncToggleButtons);
  window.addEventListener("storage", (event) => {
    if (event.key === STORAGE_KEY && VALID_THEMES.has(event.newValue) && event.newValue !== activeTheme) {
      applyTheme(event.newValue, { persist: false });
    }
  });

  window.visualEditorTheme = {
    getTheme: () => activeTheme,
    isDark: () => activeTheme === "dark",
    setTheme,
    toggleTheme,
    syncToggleButtons,
  };
})();
