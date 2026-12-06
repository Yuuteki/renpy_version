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

const EXPECTED_CHAPTER_IDS = [
  "install",
  "workspace",
  "first-game",
  "import-showcase",
  "dialogue-narrative",
  "logic-variables",
  "resources-productivity",
  "stage-positioning",
  "stage-atl",
  "stage-camera-splash",
  "gui-theming",
  "gui-official-nineslice",
  "gui-custom-screens",
  "export-i18n",
  "lint-play-build",
  "reference-faq",
];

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
  const missing404s = [];
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      const reqUrl = new URL(req.url || "/", "http://127.0.0.1");
      let rel = decodeURIComponent(reqUrl.pathname);
      if (rel === "/") rel = "/index.html";
      const filePath = path.resolve(DOCS_DIR, "." + rel);
      if (!filePath.startsWith(DOCS_DIR) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
        missing404s.push(rel);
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
      resolve({ server, url: `http://127.0.0.1:${addr.port}`, missing404s });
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
  // Static hygiene check across all content files
  const contentFiles = [
    "meta.js",
    "chapters_zh_cn_p1.js",
    "chapters_zh_cn_p2.js",
    "chapters_zh_cn_p3.js",
    "chapters_zh_cn_p4.js",
    "chapters_zh_cn_p5.js",
    "chapters_en_p1.js",
    "chapters_en_p2.js",
    "chapters_en_p3.js",
    "chapters_en_p4.js",
    "chapters_en_p5.js",
    "chapters_zh_tw_p1.js",
    "chapters_zh_tw_p2.js",
    "chapters_zh_tw_p3.js",
    "chapters_zh_tw_p4.js",
    "chapters_zh_tw_p5.js",
    "chapters_ja_p1.js",
    "chapters_ja_p2.js",
    "chapters_ja_p3.js",
    "chapters_ja_p4.js",
    "chapters_ja_p5.js",
  ];
  for (const name of contentFiles) {
    const filePath = path.join(DOCS_DIR, "content", name);
    assert.ok(fs.existsSync(filePath), `Missing docs content file: ${name}`);
    const raw = fs.readFileSync(filePath, "utf-8");
    assert.ok(!/\\u[0-9a-fA-F]{4}/.test(raw), `${name} must use pure UTF-8 (no \\uXXXX escapes)`);
    assert.ok(!raw.includes("\u2014"), `${name} must not contain em-dashes (U+2014)`);
  }
  assert.ok(fs.existsSync(path.join(DOCS_DIR, ".nojekyll")), "docs/.nojekyll must exist for GitHub Pages");

  const chromePath = findChrome();
  assert.ok(chromePath, "Chrome/Edge executable not found for docs E2E test");

  const shotIdx = process.argv.indexOf("--screenshots");
  const screenshotDir = shotIdx !== -1 ? process.argv[shotIdx + 1] : null;

  const { server, url, missing404s } = await startStaticServer();
  const profileDir = fs.mkdtempSync(path.join(os.tmpdir(), "ve-docs-chrome-"));
  const debugPort = 9450 + Math.floor(Math.random() * 400);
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
    await new Promise((r) => setTimeout(r, 850));

    // Verify all 16 chapters exist in ALL 4 LOCALES with identical IDs & heading IDs
    const structureParity = await cdp.evalJson(`
      await document.fonts.ready;
      const locales = ["zh-CN", "en", "zh-TW", "ja"];
      const getHeadingIds = (ch) => (ch.blocks || []).filter((b) => (b.type === 'h2' || b.type === 'h3') && b.id).map((b) => b.id);
      const idsByLocale = {};
      const headingsByLocale = {};
      for (const loc of locales) {
        const list = window.MANUAL_CHAPTERS[loc] || [];
        idsByLocale[loc] = list.map((c) => c.id);
        headingsByLocale[loc] = Object.fromEntries(list.map((c) => [c.id, getHeadingIds(c)]));
      }
      return {
        idsByLocale,
        headingsByLocale,
        navLinks: document.querySelectorAll('#chapterNav .nav-link').length,
      };
    `);

    assert.equal(structureParity.navLinks, 16, "Sidebar must render all 16 chapters");
    for (const loc of ["zh-CN", "en", "zh-TW", "ja"]) {
      assert.deepEqual(structureParity.idsByLocale[loc], EXPECTED_CHAPTER_IDS, `${loc} chapter IDs mismatch`);
      for (const id of EXPECTED_CHAPTER_IDS) {
        assert.deepEqual(
          structureParity.headingsByLocale[loc][id],
          structureParity.headingsByLocale["zh-CN"][id],
          `Heading anchor ID parity mismatch for ${loc} in chapter "${id}"`
        );
        assert.ok(structureParity.headingsByLocale[loc][id].length >= 3, `Chapter "${id}" (${loc}) should have >= 3 headings`);
      }
    }

    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "manual_v2_ch1_zh_light.png"));
    }

    // Walk every single one of the 16 chapters in zh-CN, verifying images, split blocks, TOC, pager & overflow
    const checkedImages = new Set();
    let totalSplitBlocks = 0;
    for (const chId of EXPECTED_CHAPTER_IDS) {
      const chInfo = await cdp.evalJson(`
        const link = document.querySelector('#chapterNav a[data-nav-id="${chId}"]');
        link.click();
        await new Promise((r) => setTimeout(r, 80));
        const imgs = Array.from(document.querySelectorAll('#docArticle .doc-figure img'));
        for (const img of imgs) {
          img.loading = 'eager';
          if (!img.complete) {
            await new Promise((res) => { img.onload = res; img.onerror = res; });
          }
        }
        return {
          h1: document.querySelector('#docArticle h1')?.textContent || '',
          tocCount: document.querySelectorAll('#tocList .toc-link').length,
          pagerLinks: document.querySelectorAll('#chapterPager .pager-link').length,
          splitCount: document.querySelectorAll('#docArticle .split-compare').length,
          overflowX: document.documentElement.scrollWidth - window.innerWidth,
          imgs: imgs.map((i) => ({ src: i.getAttribute('src'), w: i.naturalWidth, h: i.naturalHeight })),
        };
      `);
      assert.ok(chInfo.h1.length >= 6, `Empty h1 in chapter ${chId}`);
      assert.ok(chInfo.tocCount >= 3, `Too few TOC links in chapter ${chId}: ${chInfo.tocCount}`);
      assert.ok(chInfo.pagerLinks >= 1, `Missing pager link in chapter ${chId}`);
      assert.ok(chInfo.overflowX <= 1, `Desktop horizontal overflow in chapter ${chId}: ${chInfo.overflowX}`);
      totalSplitBlocks += chInfo.splitCount;
      for (const img of chInfo.imgs) {
        assert.ok(img.w > 800, `Image failed to load in ${chId}: ${img.src} (${img.w}x${img.h})`);
        checkedImages.add(img.src);
      }

      if (screenshotDir && chId === "dialogue-narrative") {
        await cdp.evalJson(`
          document.querySelector('#docArticle .split-compare')?.scrollIntoView({ behavior: 'instant', block: 'center' });
          await new Promise((r) => setTimeout(r, 120));
        `);
        await capturePng(cdp, path.join(screenshotDir, "manual_v2_ch5_split_zh_light.png"));
      }
    }
    assert.ok(checkedImages.size >= 12, `Expected >= 12 unique real screenshots embedded across manual, got ${checkedImages.size}`);
    assert.ok(totalSplitBlocks >= 10, `Expected >= 10 Action <-> .rpy split blocks across manual, got ${totalSplitBlocks}`);

    // Verify cross-chapter search (from chapter 1 -> search "Borders" -> jumps to gui-official-nineslice!)
    const crossSearch = await cdp.evalJson(`
      document.querySelector('[data-locale="en"]').click();
      document.querySelector('#chapterNav a[data-nav-id="install"]').click();
      await new Promise((r) => setTimeout(r, 100));
      document.getElementById('searchTrigger').click();
      const input = document.getElementById('searchInput');
      input.value = 'Borders';
      input.dispatchEvent(new Event('input', { bubbles: true }));
      await new Promise((r) => setTimeout(r, 80));
      const hit = document.querySelector('.search-result-item[data-search-chapter="gui-official-nineslice"]') || document.querySelector('.search-result-item');
      hit?.click();
      await new Promise((r) => setTimeout(r, 120));
      return {
        hash: window.location.hash,
        lang: document.documentElement.lang,
        h1: document.querySelector('#docArticle h1')?.textContent || '',
      };
    `);
    assert.equal(crossSearch.lang, "en");
    assert.ok(crossSearch.hash.includes("gui-official-nineslice"), `Cross-chapter search did not jump: ${crossSearch.hash}`);

    // Dark mode toggle + screenshot of Chapter 12 EN dark mode
    await cdp.evalJson(`
      document.getElementById('themeToggle').click();
      await new Promise((r) => setTimeout(r, 520));
      window.scrollTo({ top: 0, behavior: 'instant' });
      await new Promise((r) => setTimeout(r, 120));
    `);
    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "manual_v2_ch12_en_dark.png"));
    }

    // Verify ZERO fallback notice on ALL 4 locales & native localized H1 rendering for zh-TW and ja
    const fullLocaleCheck = await cdp.evalJson(`
      const out = {};
      for (const loc of ["zh-TW", "ja", "en", "zh-CN"]) {
        document.querySelector('[data-locale="' + loc + '"]').click();
        await new Promise((r) => setTimeout(r, 80));
        out[loc] = {
          lang: document.documentElement.lang,
          notice: document.querySelector('#localeNoticeHost .callout-title')?.textContent || '',
          h1: document.querySelector('#docArticle h1')?.textContent || '',
        };
      }
      return out;
    `);
    for (const loc of ["zh-TW", "ja", "en", "zh-CN"]) {
      assert.equal(fullLocaleCheck[loc].lang, loc);
      assert.equal(fullLocaleCheck[loc].notice, "", `${loc} should have zero fallback notice now that all 4 locales are complete`);
      assert.ok(fullLocaleCheck[loc].h1.length >= 6, `${loc} missing H1`);
    }
    assert.notEqual(fullLocaleCheck["zh-TW"].h1, fullLocaleCheck["zh-CN"].h1, "zh-TW must render native Traditional Chinese");
    assert.notEqual(fullLocaleCheck.ja.h1, fullLocaleCheck.en.h1, "ja must render native Japanese");

    if (screenshotDir) {
      await cdp.evalJson(`
        document.querySelector('[data-locale="ja"]').click();
        document.getElementById('themeToggle').click();
        await new Promise((r) => setTimeout(r, 520));
        document.querySelector('#chapterNav a[data-nav-id="stage-atl"]').click();
        await new Promise((r) => setTimeout(r, 140));
      `);
      await capturePng(cdp, path.join(screenshotDir, "manual_v2_ch9_ja_light.png"));
      await cdp.evalJson(`
        document.querySelector('[data-locale="zh-TW"]').click();
        document.querySelector('#chapterNav a[data-nav-id="gui-theming"]').click();
        await new Promise((r) => setTimeout(r, 140));
      `);
      await capturePng(cdp, path.join(screenshotDir, "manual_v2_ch11_zhtw_light.png"));
      // Restore dark mode before extrasCheck toggles it back to light
      await cdp.evalJson(`
        document.getElementById('themeToggle').click();
        await new Promise((r) => setTimeout(r, 520));
        document.querySelector('[data-locale="zh-CN"]').click();
      `);
    }

    // Verify lightbox + legacy hash redirect
    const extrasCheck = await cdp.evalJson(`
      document.getElementById('themeToggle').click();
      await new Promise((r) => setTimeout(r, 520));
      window.location.hash = '#stage';
      await new Promise((r) => setTimeout(r, 140));
      const redirectedH1 = document.querySelector('#docArticle h1')?.textContent || '';
      document.querySelector('[data-lightbox-src]')?.click();
      const lightboxOpen = !document.getElementById('lightboxModal').hidden;
      document.getElementById('lightboxClose').click();
      return { redirectedH1, lightboxOpen };
    `);
    assert.ok(extrasCheck.redirectedH1.includes("16:9"), `Legacy #stage redirect failed: ${extrasCheck.redirectedH1}`);
    assert.equal(extrasCheck.lightboxOpen, true);

    // Mobile 390x844 check on Chapter 3 (First Game)
    await cdp.send("Emulation.setDeviceMetricsOverride", {
      width: 390,
      height: 844,
      deviceScaleFactor: 2,
      mobile: true,
    });
    const mobileCheck = await cdp.evalJson(`
      document.querySelector('#chapterNav a[data-nav-id="first-game"]').click();
      await new Promise((r) => setTimeout(r, 150));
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
    assert.ok(mobileCheck.topbarGap >= 4, `Mobile topbar collision (gap=${mobileCheck.topbarGap}px)`);

    if (screenshotDir) {
      await capturePng(cdp, path.join(screenshotDir, "manual_v2_mobile_ch3_zh.png"));
    }

    assert.deepEqual(missing404s, [], `404 missing assets detected: ${missing404s.join(", ")}`);
    assert.deepEqual(consoleErrors, [], `Console errors detected: ${consoleErrors.join("; ")}`);
    console.log(
      `PASS: 16-chapter 4-locale manual E2E passed (64 chapters across EN/zh-CN/zh-TW/ja, ${checkedImages.size} real screenshots, ${totalSplitBlocks} split Action/.rpy blocks, 0 404s, 0 errors).`
    );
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
