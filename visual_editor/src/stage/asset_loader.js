/* Ren'Py Visual Editor — Bridge Project Asset Proxy, Real Dimensions & Font Loader (v0.7+) */

export class StageAssetLoader {
  constructor({ bridgeUrl = "", bridgeToken = "" } = {}) {
    this.bridgeUrl = bridgeUrl || "";
    this.bridgeToken = bridgeToken || "";
    this.screenSize = { width: 1920, height: 1080 };
    this.images = [];
    this.audio = [];
    this.fonts = [];
    this.imageByPath = new Map();
    this.naturalDimsByUrl = new Map();
    this.loaded = false;
    this.loadingPromise = null;
    this.loadedFonts = new Map(); // normalizedPath -> css font-family name
  }

  get hasBridge() {
    return Boolean(this.bridgeUrl && this.bridgeToken);
  }

  normalizeRelPath(rawPath) {
    let clean = `${rawPath || ""}`.trim().replace(/\\/g, "/").replace(/^\/+/, "");
    if (clean.toLowerCase().startsWith("game/")) {
      clean = clean.slice(5);
    }
    return clean;
  }

  buildProjectFileUrl(rawPath) {
    if (!this.hasBridge || !rawPath) {
      return "";
    }
    const clean = this.normalizeRelPath(rawPath);
    if (!clean) {
      return "";
    }
    const encodedPath = clean
      .split("/")
      .map((seg) => encodeURIComponent(seg))
      .join("/");
    const base = this.bridgeUrl.endsWith("/") ? this.bridgeUrl : `${this.bridgeUrl}/`;
    return `${base}project_file/${encodedPath}?token=${encodeURIComponent(this.bridgeToken)}`;
  }

  /**
   * Cache real decoded pixel dimensions from browser <img> onload so newly imported assets
   * NEVER fall back to arbitrary placeholder dimensions.
   */
  recordNaturalDimensions(urlOrPath, width, height) {
    const w = Number(width);
    const h = Number(height);
    if (!urlOrPath || !Number.isFinite(w) || !Number.isFinite(h) || w <= 0 || h <= 0) {
      return;
    }
    this.naturalDimsByUrl.set(urlOrPath, { width: w, height: h });
    const norm = this.normalizeRelPath(urlOrPath).toLowerCase();
    if (norm) {
      this.naturalDimsByUrl.set(norm, { width: w, height: h });
    }
    const existing = this.imageByPath.get(norm);
    if (existing) {
      existing.width = w;
      existing.height = h;
    }
  }

  /**
   * Load a real project .ttf/.otf/.woff2 font into the browser via FontFace API.
   * Returns a stable CSS font-family name immediately (font swaps in cleanly once loaded).
   */
  ensureFontLoaded(fontFileName) {
    const clean = this.normalizeRelPath(fontFileName);
    if (!clean || !this.hasBridge) {
      return "";
    }
    const lower = clean.toLowerCase();
    if (this.loadedFonts.has(lower)) {
      return this.loadedFonts.get(lower);
    }

    // Match against scanned project fonts (may live in game/ or game/fonts/ or game/gui/)
    const matched = this.fonts.find((f) => {
      const p = this.normalizeRelPath(f.path).toLowerCase();
      return p === lower || p.endsWith(`/${lower}`);
    });
    if (!matched) {
      return "";
    }

    const familyName = `VeProjectFont_${this.loadedFonts.size + 1}`;
    this.loadedFonts.set(lower, familyName);
    const fontUrl = this.buildProjectFileUrl(matched.path);
    if (typeof FontFace !== "undefined" && fontUrl) {
      const face = new FontFace(familyName, `url("${fontUrl}")`);
      face.load().then((loadedFace) => {
        document.fonts.add(loadedFace);
        window.dispatchEvent(new CustomEvent("visual-editor-stage-font-loaded", { detail: { familyName } }));
      }).catch(() => {
        // Fallback silently to system font if font file is corrupt
      });
    }
    return familyName;
  }

  async refresh() {
    if (!this.hasBridge) {
      this.loaded = true;
      return this.getSnapshot();
    }
    if (this.loadingPromise) {
      return this.loadingPromise;
    }

    const base = this.bridgeUrl.endsWith("/") ? this.bridgeUrl : `${this.bridgeUrl}/`;
    const url = `${base}project_assets?token=${encodeURIComponent(this.bridgeToken)}`;

    this.loadingPromise = fetch(url, {
      headers: { "X-Visual-Editor-Token": this.bridgeToken },
    })
      .then((res) => (res.ok ? res.json() : null))
      .then((payload) => {
        if (payload?.ok && payload.assets) {
          const assets = payload.assets;
          if (assets.screenSize?.width && assets.screenSize?.height) {
            this.screenSize = {
              width: Number(assets.screenSize.width) || 1920,
              height: Number(assets.screenSize.height) || 1080,
            };
          }
          this.images = Array.isArray(assets.images) ? assets.images : [];
          this.audio = Array.isArray(assets.audio) ? assets.audio : [];
          this.fonts = Array.isArray(assets.fonts) ? assets.fonts : [];
          this.imageByPath.clear();
          this.images.forEach((img) => {
            const norm = this.normalizeRelPath(img.path);
            this.imageByPath.set(norm.toLowerCase(), img);
          });
        }
        this.loaded = true;
        return this.getSnapshot();
      })
      .catch(() => {
        this.loaded = true;
        return this.getSnapshot();
      })
      .finally(() => {
        this.loadingPromise = null;
      });

    return this.loadingPromise;
  }

  getSnapshot() {
    return {
      screenSize: { ...this.screenSize },
      images: this.images,
      audio: this.audio,
      fonts: this.fonts,
    };
  }

  getImagePaths() {
    return (this.images || []).map((img) => this.normalizeRelPath(img?.path)).filter(Boolean);
  }

  resolveImageUrl(rawPath) {
    const clean = this.normalizeRelPath(rawPath);
    if (!clean) return "";
    const meta = this.findImageMeta(clean);
    return this.buildProjectFileUrl(meta?.path || clean);
  }

  findImageMeta(rawPath) {
    const norm = this.normalizeRelPath(rawPath).toLowerCase();
    if (!norm) return null;
    if (this.imageByPath.has(norm)) {
      return this.imageByPath.get(norm);
    }
    if (!norm.startsWith("images/") && this.imageByPath.has(`images/${norm}`)) {
      return this.imageByPath.get(`images/${norm}`);
    }
    return null;
  }

  _parseSizeTuple(rawSize, fallbackW, fallbackH) {
    const nums = `${rawSize || ""}`.match(/\d+/g);
    if (nums && nums.length >= 2) {
      const w = Number(nums[0]);
      const h = Number(nums[1]);
      if (w > 0 && h > 0) return { width: w, height: h };
    }
    return { width: fallbackW, height: fallbackH };
  }

  resolveImageAsset(imageDef, fallbackName = "", { isBackground = false } = {}) {
    if (imageDef) {
      // Align with real app.js schema (`definitionType`), keeping `type` fallback for tests
      const defType = imageDef.definitionType || imageDef.type || "static";

      if (defType === "live2d") {
        return {
          kind: "live2d",
          label: `${imageDef.name || fallbackName} (Live2D)`,
          width: Math.round(this.screenSize.height * 0.54),
          height: Math.round(this.screenSize.height * 0.9),
          dimensionsKnown: false,
        };
      }

      if (defType === "solid") {
        return {
          kind: "solid",
          color: imageDef.solidColor || "#0b0e14",
          width: this.screenSize.width,
          height: this.screenSize.height,
          dimensionsKnown: true,
        };
      }

      if (defType === "placeholder") {
        const baseKind = imageDef.placeholderBase || imageDef.placeholderType || "auto";
        const isBgPlaceholder = isBackground || imageDef.category === "bg" || baseKind === "bg";
        return {
          kind: "placeholder",
          label: imageDef.placeholderText || imageDef.name || fallbackName || "placeholder",
          placeholderType: baseKind,
          width: isBgPlaceholder ? this.screenSize.width : Math.round(this.screenSize.height * 0.48),
          height: isBgPlaceholder ? this.screenSize.height : Math.round(this.screenSize.height * 0.88),
          dimensionsKnown: true,
        };
      }

      if (defType === "static" && imageDef.sourcePath) {
        const meta = this.findImageMeta(imageDef.sourcePath);
        const resolvedPath = meta?.path || this.normalizeRelPath(imageDef.sourcePath);
        const url = this.buildProjectFileUrl(resolvedPath);
        const cachedNat = this.naturalDimsByUrl.get(url) || this.naturalDimsByUrl.get(resolvedPath.toLowerCase());
        const width = cachedNat?.width || meta?.width || (isBackground || imageDef.category === "bg" ? this.screenSize.width : Math.round(this.screenSize.height * 0.5));
        const height = cachedNat?.height || meta?.height || (isBackground || imageDef.category === "bg" ? this.screenSize.height : Math.round(this.screenSize.height * 0.85));
        return {
          kind: "image",
          path: resolvedPath,
          url,
          width,
          height,
          dimensionsKnown: Boolean(cachedNat?.width || meta?.width),
        };
      }

      if (defType === "layered") {
        // Try getting natural dimensions from first always-layer or default attribute image
        const alwaysList = Array.isArray(imageDef.layeredAlwaysLayers)
          ? imageDef.layeredAlwaysLayers
          : (Array.isArray(imageDef.layeredAlways) ? imageDef.layeredAlways : []);
        const firstPath = alwaysList.find((e) => e?.displayable)?.displayable
          || imageDef.layeredGroups?.[0]?.attributes?.[0]?.displayable
          || "";
        const meta = firstPath ? this.findImageMeta(firstPath) : null;
        return {
          kind: "layered",
          def: imageDef,
          width: meta?.width || Math.round(this.screenSize.height * 0.52),
          height: meta?.height || Math.round(this.screenSize.height * 0.88),
          dimensionsKnown: Boolean(meta?.width),
        };
      }

      if (defType === "composite") {
        const dims = this._parseSizeTuple(
          imageDef.compositeSize,
          Number(imageDef.compositeWidth) || Math.round(this.screenSize.height * 0.52),
          Number(imageDef.compositeHeight) || Math.round(this.screenSize.height * 0.88),
        );
        return {
          kind: "composite",
          def: imageDef,
          width: dims.width,
          height: dims.height,
          dimensionsKnown: true,
        };
      }

      if (defType === "movie") {
        const fallbackImg = imageDef.movieFallbackImage || imageDef.movieStartImage || "";
        if (fallbackImg) {
          const meta = this.findImageMeta(fallbackImg);
          const resolvedPath = meta?.path || this.normalizeRelPath(fallbackImg);
          return {
            kind: "image",
            path: resolvedPath,
            url: this.buildProjectFileUrl(resolvedPath),
            width: meta?.width || this.screenSize.width,
            height: meta?.height || this.screenSize.height,
            dimensionsKnown: Boolean(meta?.width),
          };
        }
        return {
          kind: "placeholder",
          label: `${imageDef.name || fallbackName} (Movie)`,
          width: this.screenSize.width,
          height: this.screenSize.height,
          dimensionsKnown: true,
        };
      }
    }

    // Fallback: Ren'Py auto-image convention (files inside game/images/)
    const cleanName = `${fallbackName || ""}`.trim().toLowerCase();
    if (cleanName) {
      const underscored = cleanName.replace(/\s+/g, "_");
      const matched = this.images.find((img) => {
        const stem = img.name.toLowerCase();
        return stem === cleanName || stem === underscored || img.path.toLowerCase().endsWith(`/${underscored}${img.ext}`);
      });
      if (matched) {
        const url = this.buildProjectFileUrl(matched.path);
        const cachedNat = this.naturalDimsByUrl.get(url);
        return {
          kind: "image",
          path: matched.path,
          url,
          width: cachedNat?.width || matched.width || this.screenSize.width,
          height: cachedNat?.height || matched.height || this.screenSize.height,
          dimensionsKnown: Boolean(cachedNat?.width || matched.width),
        };
      }
    }

    return {
      kind: "placeholder",
      label: imageDef?.name || fallbackName || "Image",
      width: isBackground ? this.screenSize.width : Math.round(this.screenSize.height * 0.46),
      height: isBackground ? this.screenSize.height : Math.round(this.screenSize.height * 0.82),
      dimensionsKnown: false,
    };
  }
}
