import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, "..", "..");
const DOCS_DIR = path.join(ROOT, "docs");

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".woff2": "font/woff2",
  ".json": "application/json; charset=utf-8",
};

function findChrome() {
  const candidates = [
    "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe",
    "C:\\Program Files (x86)\\Microsoft\\Edge\\Application\\msedge.exe",
    "C:\\Program Files\\Microsoft\\Edge\\Application\\msedge.exe",
  ];
  return candidates.find((p) => fs.existsSync(p)) || null;
}

class CdpClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.nextId = 1;
    this.pending = new Map();
    this.listeners = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener("open", resolve, { once: true });
      this.ws.addEventListener("error", reject, { once: true });
    });
    this.ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(evt.data);
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message));
        else resolve(msg.result);
      } else if (msg.method && this.listeners.has(msg.method)) {
        this.listeners.get(msg.method).forEach((fn) => fn(msg.params));
      }
    });
  }
  on(method, fn) {
    if (!this.listeners.has(method)) this.listeners.set(method, []);
    this.listeners.get(method).push(fn);
  }
  send(method, params = {}) {
    const id = this.nextId++;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalJson(expr) {
    const res = await this.send("Runtime.evaluate", {
      expression: `(async () => { ${expr} })()`,
      awaitPromise: true,
      returnByValue: true,
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || "JS exception");
    }
    return res.result?.value;
  }
  close() {
    this.ws?.close();
  }
}

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
      let rel = decodeURIComponent(reqUrl.pathname);
      if (rel === "/") rel = "/index.html";
      const filePath = path.resolve(DOCS_DIR, "." + rel);
      if (!filePath.startsWith(DOCS_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        res.writeHead(404);
        res.end("Not found");
        return;
      }
      const ext = path.extname(filePath).toLowerCase();
      res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
      fs.createReadStream(filePath).pipe(res);
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, url: `http://127.0.0.1:${addr.port}` });
    });
  });
}

async function waitForUrl(url, timeoutMs = 15000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    try {
      const r = await fetch(url);
      if (r.ok) return r;
    } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for ${url}`);
}

async function capturePng(cdp, outPath) {
  const shot = await cdp.send("Page.captureScreenshot", { format: "png" });
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, Buffer.from(shot.data, "base64"));
}

async function main() {
  // Static hygiene check on docs/content/*.js
  const contentFiles = ["manual_en.js", "manual_zh_cn.js", "manual_zh_tw.js", "manual_ja.js"];
  for (const name of contentFiles) {
    const raw = fs.readFileSync(path.join(DOCS_DIR, "content", name), "utf-8");
    assert.ok(!/\\u[0-9a-fA-F]{4}/.test(raw), `${name} must use pure UTF-8 (no \\uXXXX escapes)`);
    assert.ok(!raw.includes("\u2014"), `${name} should not contain em-dashes in prose`);
  }
  assert.ok(fs.existsSync(path.join(DOCS_DIR, ".nojekyll")), "docs/.nojekyll must exist for GitHub Pages");

  const chromePath = findChrome();
  assert.ok(chromePath, "Chrome/Edge executable not found for docs E2E test");

  const shotIdx = process.argv.indexOf("--screenshots");
  const screenshotDir = shotIdx !== -1 ? process.argv[shotIdx + 1] : null;

  const { server, url } = await startStaticServer();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve-docs-chrome-"));
  const debugPort = 9400 + Math.floor(Math.random() * 400);
  const chrome = spawn(
    chromePath,
    [
      "--headless=new",
      "--disable-gpu",
      "--no-first-run",
      "--no-default-browser-check",
      `--remote-debugging-port=${debugPort}`,
      `--user-data-dir=${profileDir}`,
      "--window-size=1440,900",
      "about:blank",
    ],
    { stdio: "ignore" }
  );

  let cdp = null;
  const consoleErrors = [];

  try {
    const versionRes = await waitForUrl(`http://127.0.0.1:${debugPort}/json/version`);
    await versionRes.json();
    const listRes = await fetch(`http://127.0.0.1:${debugPort}/json/list`);
    const targets = await listRes.json();
    const pageTarget = targets.find((t) => t.type === "page");
    assert.ok(pageTarget?.webSocketDebuggerUrl, "No CDP page target found");

    cdp = new CdpClient(pageTarget.webSocketDebuggerUrl);
    await cdp.connect();
    await cdp.send("Page.enable");
    await cdp.send("Runtime.enable");
    await cdp.send("Log.enable");

    cdp.on("Runtime.exceptionThrown", (evt) => {
      consoleErrors.push(evt.exceptionDetails?.text || "Runtime exception");
    });
    cdp.on("Runtime.consoleAPICalled", (evt) => {
      if (evt.type === "error") {
        consoleErrors.push(evt.args.map((a) => a.value || a.description).join(" "));
      }
    });

    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 1440,
      height: 900,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await cdp.send("Page.navigate", { url: `${url}/?lang=zh-CN&theme=light` });
    await new Promise((r) => setTimeout(r, 900));

    // Wait for fonts & images
    const initCheck = await cdp.evalJson(`
      await document.fonts.ready;
      const imgs = Array.from(document.querySelectorAll('.doc-figure img'));
      for (const img of imgs) {
        img.loading = 'eager';
        if (!img.complete) {
          await new Promise((res) => { img.onload = res; img.onerror = res; });
        }
      }
      return {
        theme: document.documentElement.dataset.theme,
        lang: document.documentElement.lang,
        h1: document.querySelector('h1')?.textContent || '',
        sectionIds: Array.from(document.querySelectorAll('.doc-section')).map((s) => s.id),
        imgWidths: imgs.map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth, h: i.naturalHeight })),
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
      };
    `);

    assert.equal(initCheck.theme, "light");
    assert.equal(initCheck.lang, "zh-CN");
    assert.equal(initCheck.sectionIds.length, 7);
    assert.ok(initCheck.overflowX <= 1, `Desktop overflowX=${initCheck.overflowX}`);
    for (const img of initCheck.imgWidths) {
      assert.ok(img.w > 800, `Screenshot failed to load: ${img.src} (${img.w}x${img.h})`);
    }

    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "docs_desktop_light_zh.png"));
    }

    // Verify all 4 locales render cleanly with matching section IDs
    for (const loc of ["en", "zh-TW", "ja", "zh-CN"]) {
      const locInfo = await cdp.evalJson(`
        document.querySelector('[data-locale="${loc}"]').click();
        return {
          lang: document.documentElement.lang,
          title: document.title,
          h1: document.querySelector('h1')?.textContent || '',
          sectionIds: Array.from(document.querySelectorAll('.doc-section')).map((s) => s.id),
        };
      `);
      assert.equal(locInfo.lang, loc);
      assert.deepEqual(locInfo.sectionIds, initCheck.sectionIds);
      assert.ok(locInfo.h1.length > 8, `Missing h1 for ${loc}`);
    }

    // Verify interactive tabs, search modal, lightbox, and theme toggle
    const interactionCheck = await cdp.evalJson(`
      // Switch to EN + dark mode
      document.querySelector('[data-locale="en"]').click();
      document.getElementById('themeToggle').click();
      await new Promise((r) => setTimeout(r, 550));
      const darkTheme = document.documentElement.dataset.theme;

      // Switch distribution tab to Overlay Patch
      const patchTab = document.querySelector('[data-tab-group="install-tabs"][data-tab-index="1"]');
      patchTab.click();
      const patchVisible = !document.querySelector('[data-tab-panel="install-tabs"][data-tab-index="1"]').hidden;

      // Open search modal and search for "bubble"
      document.getElementById('searchTrigger').click();
      const input = document.getElementById('searchInput');
      input.value = 'bubble';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      const searchHits = document.querySelectorAll('.search-result-item').length;
      document.getElementById('searchCloseBtn').click();

      // Open lightbox on first screenshot
      document.querySelector('[data-lightbox-src]').click();
      const lightboxOpen = !document.getElementById('lightboxModal').hidden;
      document.getElementById('lightboxClose').click();

      return { darkTheme, patchVisible, searchHits, lightboxOpen };
    `);

    assert.equal(interactionCheck.darkTheme, "dark");
    assert.equal(interactionCheck.patchVisible, true);
    assert.ok(interactionCheck.searchHits >= 1, "Expected search hits for 'bubble'");
    assert.equal(interactionCheck.lightboxOpen, true);

    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "docs_desktop_dark_en.png"));
    }

    // Scrolled section in Japanese
    await cdp.evalJson(`
      document.querySelector('[data-locale="ja"]').click();
      document.getElementById('themeToggle').click();
      await new Promise((r) => setTimeout(r, 520));
      document.getElementById('stage').scrollIntoView({ behavior: 'instant', block: 'start' });
      await new Promise((r) => setTimeout(r, 150));
    `);
    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "docs_desktop_scrolled_ja.png"));
    }

    // Mobile viewport check (390x844)
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    const mobileCheck = await cdp.evalJson(`
      document.querySelector('[data-locale="zh-CN"]').click();
      await new Promise((r) => setTimeout(r, 120));
      window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 150));
      const brandRect = document.getElementById('brandLink').getBoundingClientRect();
      const rightRect = document.querySelector('.topbar-right').getBoundingClientRect();
      return {
        overflowX: document.documentElement.scrollWidth - window.innerWidth,
        menuBtnVisible: getComputedStyle(document.getElementById('mobileMenuBtn')).display !== 'none',
        topbarGap: Math.round(rightRect.left - brandRect.right),
      };
    `);
    assert.ok(mobileCheck.overflowX <= 1, `Mobile overflowX=${mobileCheck.overflowX}`);
    assert.equal(mobileCheck.menuBtnVisible, true);
    assert.ok(mobileCheck.topbarGap >= 4, `Mobile topbar collision detected (gap=${mobileCheck.topbarGap}px)`);

    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "docs_mobile_light_zh.png"));
    }

    assert.deepEqual(consoleErrors, [], `Console errors detected: ${consoleErrors.join("; ")}`);
    console.log("PASS: GitHub Pages 4-locale manual E2E checks passed (desktop + mobile, 0 errors).");
  } finally {
    cdp?.close();
    try { chrome.kill(); } catch {}
    server.close();
    try { fs.rmSync(profileDir, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error("FAIL:", err);
  process.exit(1);
});
