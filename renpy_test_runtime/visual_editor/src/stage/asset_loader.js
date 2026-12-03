/* Ren'Py Visual Editor — Bridge Project Asset Proxy & Dimension Cache (v0.7+) */

export class StageAssetLoader {
  constructor({ bridgeUrl = "", bridgeToken = "" } = {}) {
    this.bridgeUrl = bridgeUrl || "";
    this.bridgeToken = bridgeToken || "";
    this.screenSize = { width: 1920, height: 1080 };
    this.images = [];
    this.audio = [];
    this.fonts = [];
    this.imageByPath = new Map();
    this.loaded = false;
    this.loadingPromise = null;
    this.loadedFonts = new Set();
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

  resolveImageAsset(imageDef, fallbackName = "") {
    if (imageDef) {
      const type = imageDef.type || "static";
      if (type === "solid") {
        return {
          kind: "solid",
          color: imageDef.solidColor || "#11141c",
          width: this.screenSize.width,
          height: this.screenSize.height,
        };
      }
      if (type === "placeholder") {
        return {
          kind: "placeholder",
          label: imageDef.name || fallbackName || "placeholder",
          placeholderType: imageDef.placeholderType || "girl",
          width: imageDef.category === "bg" ? this.screenSize.width : 520,
          height: imageDef.category === "bg" ? this.screenSize.height : 940,
        };
      }
      if (type === "static" && imageDef.sourcePath) {
        const meta = this.findImageMeta(imageDef.sourcePath);
        const resolvedPath = meta?.path || this.normalizeRelPath(imageDef.sourcePath);
        return {
          kind: "image",
          path: resolvedPath,
          url: this.buildProjectFileUrl(resolvedPath),
          width: meta?.width || (imageDef.category === "bg" ? this.screenSize.width : 560),
          height: meta?.height || (imageDef.category === "bg" ? this.screenSize.height : 960),
        };
      }
      if (type === "layered") {
        return {
          kind: "layered",
          def: imageDef,
          width: 560,
          height: 960,
        };
      }
      if (type === "composite") {
        return {
          kind: "composite",
          def: imageDef,
          width: Number(imageDef.compositeWidth) || 560,
          height: Number(imageDef.compositeHeight) || 960,
        };
      }
    }

    // Fallback: try matching Ren'Py auto-image convention in game/images/
    const cleanName = `${fallbackName || ""}`.trim().toLowerCase();
    if (cleanName) {
      const underscored = cleanName.replace(/\s+/g, "_");
      const matched = this.images.find((img) => {
        const stem = img.name.toLowerCase();
        return stem === cleanName || stem === underscored || img.path.toLowerCase().endsWith(`/${underscored}${img.ext}`);
      });
      if (matched) {
        return {
          kind: "image",
          path: matched.path,
          url: this.buildProjectFileUrl(matched.path),
          width: matched.width || 560,
          height: matched.height || 960,
        };
      }
    }

    return {
      kind: "placeholder",
      label: imageDef?.name || fallbackName || "Image",
      width: 480,
      height: 880,
    };
  }
}
