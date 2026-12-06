<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg" />
  <img alt="Ren'Py Visual Editor" src="docs/assets/banner-dark.svg" width="100%" />
</picture>

<br />

<p>
  <a href="README.md">English</a> &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a> &nbsp;·&nbsp;
  <strong>繁體中文</strong> &nbsp;·&nbsp;
  <a href="README.ja.md">日本語</a>
</p>

<p>
  <strong>直接整合於 Ren'Py Launcher 的現代化視覺小說創作工作台。</strong><br />
  在節點畫布中編排多分支劇情，在 16:9 即時舞台中直操立繪與 ATL 關鍵幀演出，<br />
  在一體化 GUI 設計器中客製化官方與自訂介面，並一鍵匯出乾淨可讀的標準 <code>.rpy</code> 腳本。
</p>

<p>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/版本-v1.0.0-f26d5b?style=flat-square&labelColor=161b26" alt="版本 v1.0.0" /></a>
  <a href="https://yuuteki.github.io/renpy_version/?lang=zh-TW"><img src="https://img.shields.io/badge/線上手冊-GitHub_Pages-e55442?style=flat-square&labelColor=161b26" alt="官方線上手冊" /></a>
  <img src="https://img.shields.io/badge/Ren'Py_基底-8.5.2-60a5fa?style=flat-square&labelColor=161b26" alt="Ren'Py 8.5.2" />
  <img src="https://img.shields.io/badge/多語言-EN_%7C_%E7%AE%80%E4%B8%AD_%7C_%E7%B9%81%E4%B8%AD_%7C_%E6%97%A5%E6%9C%AC%E8%AA%9E-94a3b8?style=flat-square&labelColor=161b26" alt="四語介面" />
  <img src="https://img.shields.io/badge/自動化驗證-單元_%2B_E2E_%2B_實機座標校準-34d399?style=flat-square&labelColor=161b26" alt="全量自動化驗證" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/授權條款-MIT_(Fork)-cbd5e1?style=flat-square&labelColor=161b26" alt="MIT 授權" /></a>
</p>

<p>
  <a href="https://yuuteki.github.io/renpy_version/?lang=zh-TW"><strong>線上使用手冊</strong></a> &nbsp;·&nbsp;
  <a href="#功能展示">功能展示</a> &nbsp;·&nbsp;
  <a href="#核心能力一覽">核心能力</a> &nbsp;·&nbsp;
  <a href="#安裝與版本選擇">下載安裝</a> &nbsp;·&nbsp;
  <a href="#開發者快速上手">快速上手</a> &nbsp;·&nbsp;
  <a href="#系統架構">系統架構</a> &nbsp;·&nbsp;
  <a href="#版本路線圖">路線圖</a>
</p>

</div>

---

<div align="center">
  <img src="docs/assets/hero-workbench.png" alt="Ren'Py Visual Editor — 節點畫布工作台與 16:9 即時畫中畫舞台" width="100%" />
  <p><sub><b>主編輯工作台</b> — 曲線節點劇本編排、懸浮 16:9 即時舞台預覽、雙人同屏對話呈現與上下文屬性面板。</sub></p>
</div>

## 為什麼做這個分支？

Ren'Py 是極其成熟強大的視覺小說引擎，但調整立繪站位、手寫 ATL 動畫關鍵幀、修改官方 GUI 介面、反覆重載排查腳本錯誤，對創作者依然存在不小的門檻。

**Ren'Py Visual Editor** 致力於在不綁定專有執行環境的前提下打通全流程視覺化創作：

- **視覺化優先，程式碼完全可控** — 所有節點、變換、氣泡與自訂介面皆編譯為乾淨、標準的 Ren'Py 8.5.2 `.rpy` 腳本（位於 `game/ve_generated/`），隨時可在原生 Ren'Py 中執行與手動微調。
- **與真引擎對齊的 16:9 所見即所得** — 即時舞台嚴格遵循 Ren'Py 規則（真實 `gui.init` 解析度比例、`window auto` 策略、NVL 堆疊與清屏、可拖曳氣泡、雙人 `multiple=2` 同屏與 ATL 緩動曲線）。
- **零切換的真引擎閉環** — 頂欄一鍵呼叫真實 `renpy.exe lint` 並點擊錯誤直接跳轉至對應節點，支援一鍵試玩與「從此節點試玩（`--warp`）」。

---

## 功能展示

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/stage-director.png" alt="16:9 全螢幕舞台導演與統一 NLE 動畫工作室" width="100%" />
      <p align="center"><sub><b>16:9 舞台導演 &amp; 統一 NLE 動畫工作室</b></sub></p>
      <ul>
        <li>預設以無干擾 <b>靜態</b> 模式滿版擺位，支援可縮放畫外工作區（<code>35%–250%</code>）、畫外半透明遮罩、即時拖曳 HUD 與 60 步視窗內復原/重做。</li>
        <li>一鍵切至 <b>動畫</b> 模式展開固定比例多角色 NLE 時間軸：背景靜默自動 K 格、可拉長片段條、分屬性獨立軌道、<code>parallel:</code> 無限循環軌、貝茲弧線軌跡、洋蔥皮與 12 宮格 SVG 緩動曲線選擇器。</li>
        <li>剪映式 <b>畫面</b> &amp; <b>動畫</b> 雙主面板：標籤滑動改數、360° 旋鈕、6 向對齊與水平/垂直翻轉、原生 <code>blend</code> 混合模式（<code>normal/add/multiply/min/max</code>）、<code>blur</code> 模糊、<code>crop</code> 條形特寫、<code>matrixcolor</code> 調色與入場/反應/循環預設庫。</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/gui-studio.png" alt="一體化單畫布三欄 GUI 設計器" width="100%" />
      <p align="center"><sub><b>一體化單畫布三欄 GUI 設計器</b></sub></p>
      <ul>
        <li>單畫布統整 <b>Ren'Py 官方 10 大標準介面</b>（對話框、主選單、分支選項、快捷選單、存讀檔、系統設定、歷史紀錄、確認彈窗、快進通知、NVL）。</li>
        <li>內建 <b>6 套自訂 Screen 範本</b>（狀態列 HUD、角色資料卡、物品欄、章節橫幅等），支援完整復原重做、置中磁吸線與 4 條刪除路徑。</li>
        <li>涵蓋 <b>31 個貼圖槽位</b>（含 <code>presplash.png</code>）、一鍵依主題重繪預設 PNG，以及支援 4/8 參數的 <code>Borders(...)</code> 視覺化九宮格切圖器。</li>
      </ul>
    </td>
  </tr>
</table>

---

## 核心能力一覽

| 模組 | 核心特性 |
| :--- | :--- |
| **節點畫布與長篇效率** | 多 Label 劇本圖（`start`、`splashscreen`、子標籤）、`menu` 分支與 `if/elif/else` 條件、`call/jump/return`、框選多選與自動對齊、跨 Label 複製貼上（`Ctrl+C / Ctrl+V`）、分組註釋框、60 步復原重做、指令面板（`Ctrl+K`）與毫秒級純文字/Markdown 劇本批次匯入。 |
| **Ren'Py 高頻敘事特性** | 完整 **NVL** 堆疊與句前/句後 `nvl clear` · **對話氣泡**（`kind=bubble`、`retain=True`、舞台拖曳 `bubble.tag_properties`） · **雙人同屏對話**（`multiple=2`） · 一鍵建立 **`label splashscreen`** · 跨周目 **`persistent.*`** 持久變數 · 5 套零設定 **`AudioFilter`** 音訊濾鏡（回憶混響、電話通訊、門外悶音、水下夢境、廣播高通） · 自動包裹 `_("...")` 相容官方多語言翻譯。 |
| **16:9 舞台與專業 ATL 演出** | 懸浮畫中畫預覽 + 全螢幕舞台導演（預設 **靜態** 滿版擺位 + 一鍵 **動畫** 展開統一 NLE 時間軸並靜默自動 K 格） · 可縮放畫外工作區與 60 步復原/重做 · 分屬性通道、`parallel:` 循環軌、貝茲 `knot` 弧線、洋蔥皮、12 曲線 SVG 選擇器 · 原生 `blend` / `blur` / `crop` 特寫 / `matrixcolor` 調色 · 入場/反應/循環預設庫 · 可重用 `transform` 庫 · LayeredImage / Live2D · `camera` / `pause` / `window`。 |
| **轉場特效與序列格 / 眨眼工坊** | **自訂轉場與畫面 VFX 工坊**（18 預設 + 視覺化設定 `Dissolve`、帶色 `Fade`、`ImageDissolve` 灰階遮罩、`CropMove`、`Pixellate`、`AlphaDissolve`、`MultipleTransition` 及即時動畫預覽） · 圖像定義內建 **序列格與隨機眨眼工坊**（批次選圖、單格時長、一鍵產生 `choice: pause` + `repeat` 眨眼 ATL）。 |
| **一體化 GUI 設計器** | 開啟 GUI 編輯器預設直達 **GUI 設計器** · 嚴格 `init offset = -2 / -1 / 0` 匯出（`02_ve_gui.rpy`） · 10 大官方介面 + 15 種自由拼裝元件 + 6 套範本 · 視覺化 `navigation` 導覽與 `quick_menu` 快捷列編輯器 · 台詞描邊/陰影設定 · 頂欄一鍵真機介面預覽與獨立匯出。 |
| **真引擎聯調與工程安全** | 內建本地驗證橋接服務，真實 **`renpy.exe lint`** 錯誤精準定位至節點（`# @ve:node=...`）、一鍵**試玩**與**從此節點試玩（`--warp`）**、舊專案 `options/gui/screens` 匯入與自動備份、原子寫入與歷史快照還原、**預設素瓷淺色 / 深色主題徑向擴散動效切換**，以及 100% 純 UTF-8 四語介面（繁中 / 簡中 / 英文 / 日語）。 |

---

## 安裝與版本選擇

預編譯 `v1.0.0` Windows 正式版安裝包（附帶 `SHA256SUMS.txt` 校驗清單）透過 [GitHub Releases](https://github.com/Yuuteki/renpy_version/releases) 發佈，完整圖文教學請見 **[官方線上使用手冊](https://yuuteki.github.io/renpy_version/?lang=zh-TW)**。

| 分發版本 | 適用對象 | 說明 |
| :--- | :--- | :--- |
| **完整獨立版**（`v1.0.0-full.zip` / `v1.0.0-setup.exe`） | **大多數使用者**（推薦首選） | 內含完整 Ren'Py 8.5.2 執行環境、Visual Editor 與內建 `visual_editor_showcase` 範例專案，安裝於獨立目錄，不影響原有的 Ren'Py 環境。 |
| **覆蓋補丁版**（`patch-1.0.0-payload.zip` / `patch-1.0.0-setup.exe`） | 已有 Ren'Py 8.5.x 的開發者 | 自動驗證目標目錄，安裝前將原檔備份至 `_visual_editor_backup/<版本>-<時間戳>/`，並自動產生**一鍵還原腳本 `restore_backup.bat`**。 |

> **平台支援**：Windows 為目前主力支援與完整安裝包平台；本地橋接服務（`launcher/game/visual_editor_bridge.py`）同時相容 macOS（`.app` / `renpy.sh`）與 Linux（`renpy.sh`）呼叫路徑。

---

## 開發者快速上手

### 1. 體驗內建官方範例專案

倉庫內建了完整的零報錯可玩範例專案 [`examples/visual_editor_showcase`](examples/visual_editor_showcase/README.md)，集中示範開場畫面 `splashscreen`、`presplash.png`、16:9 舞台關鍵幀、對話氣泡、雙人 `multiple=2`、NVL、`persistent.*`、音訊濾鏡與自訂 HUD。

啟動 Ren'Py Launcher（Windows 下為 `renpy_test_runtime/renpy.exe`），將專案目錄指向 `examples/`，選取 **`visual_editor_showcase`** 即可直接開啟 **Visual Editor** 或啟動試玩。

### 2. 原始碼同步至本地執行環境

倉庫根目錄的 [`visual_editor/`](visual_editor) 與 [`launcher/game/`](launcher/game) 為唯一原始碼來源；`renpy_test_runtime/` 為可執行的 Windows 測試副本。

```powershell
# 修改原始碼後同步至本地測試執行環境
python scripts/sync_visual_editor_runtime.py

# 檢查原始碼與執行環境是否完全一致（CI 檢查）
python scripts/sync_visual_editor_runtime.py --check
```

### 3. 執行全量自動化測試

```powershell
# 1. 純 UTF-8 與四語詞典 100% 一致性檢查（1,930 個 key × 4 語種）
python scripts/check_i18n.py

# 2. 前端模組單元測試（舞台、GUI 設計器、工作台、敘事輔助）
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 3. Python 橋接、舊專案匯入回歸與真實 renpy.exe lint 檢查
python -m unittest discover -s tests/visual_editor -v

# 4. 真實無頭 Chrome 瀏覽器 E2E 與真 Ren'Py 8.5.2 像素級座標校準回歸
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_pro_animation.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs
```

### 4. 建置 Windows 安裝包

```powershell
# 建置覆蓋補丁包 + Inno Setup 安裝程式 + SHA256SUMS.txt
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer

# 建置完整獨立版 + Inno Setup 安裝程式 + SHA256SUMS.txt
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer
```

---

## 系統架構

```mermaid
flowchart LR
  L["Ren'Py Launcher\n(front_page.rpy / project.rpy)"] -->|啟動與驗證| B["本地 HTTP 橋接服務\n(visual_editor_bridge.py)"]
  B -->|提供前端模組與專案媒體| UI["Visual Editor & GUI 設計器\n(visual_editor/)"]
  UI -->|原子寫入 + 歷史快照| S[("visual_editor/project.json\nSchema v2")]
  UI -->|多檔結構化匯出| G["game/ve_generated/\n00_settings · 01_defs · 02_gui · 10_story"]
  B -->|POST /lint · /launch · /preview| E["真實 Ren'Py 8.5.2 引擎\n(lint · 試玩 · --warp)"]
  E -->|精準對應至節點的診斷結果| UI
```

<details>
<summary><b>倉庫結構與文件索引</b></summary>

<br />

| 路徑 | 說明 |
| :--- | :--- |
| [`visual_editor/`](visual_editor) | 前端原始碼：節點畫布、16:9 舞台導演（`src/stage/`）、一體化 GUI 設計器（`src/gui/`）、效率工作台（`src/workbench/`）與敘事輔助模組（`src/core/`）。 |
| [`docs/`](docs/index.html) | 零建置四語 GitHub Pages 互動式官方使用手冊（`https://yuuteki.github.io/renpy_version/`）。 |
| [`launcher/game/visual_editor_bridge.py`](launcher/game/visual_editor_bridge.py) | 本地驗證 HTTP 橋接服務、媒體串流服務、原子快照、舊專案 `.rpy` 匯入器與真實 Ren'Py `lint` / `--warp` 調度器。 |
| [`launcher/game/front_page.rpy`](launcher/game/front_page.rpy) & [`project.rpy`](launcher/game/project.rpy) | Ren'Py Launcher 入口按鈕與專案級工作階段整合。 |
| [`examples/visual_editor_showcase/`](examples/visual_editor_showcase/README.md) | 開箱即玩的內建官方範例專案，完整涵蓋 v1.0 能力。 |
| [`scripts/`](scripts) | 執行環境同步腳本（`sync_visual_editor_runtime.py`）、四語驗證腳本（`check_i18n.py`）與 Windows 完整包/補丁包建置腳本。 |
| [`packaging/windows/`](packaging/windows) | Inno Setup 安裝器腳本（含一鍵還原產生）與打包文件（[完整版](packaging/windows/FULL_INSTALLER.md) · [補丁版](packaging/windows/PATCH_INSTALLER.md)）。 |
| [`tests/visual_editor/`](tests/visual_editor) | 單元測試、橋接測試、舊專案匯入回歸、真實 `renpy.exe lint` 黃金用例與無頭 Chrome E2E 測試套件。 |
| [`visual_editor/README.md`](visual_editor/README.md) & [`CHANGELOG.md`](CHANGELOG.md) | 編輯器詳細技術說明與完整版本更新紀錄。 |

</details>

---

## 版本路線圖

- [x] **v0.7** — 16:9 懸浮畫中畫舞台、全螢幕舞台導演、ATL 關鍵幀與 `matrixcolor` 調色、可重用 Transform 庫、鏡頭與停頓、多檔匯出與原子快照
- [x] **v0.8 / v0.8.2** — 一體化單畫布三欄 GUI 設計器（10 大官方介面、6 套自訂範本、PNG 主題重繪、4/8 參數九宮格）、真引擎 `lint` 點擊跳節點與一鍵試玩、多選/分組/劇本批次匯入
- [x] **v0.9 RC** — 可拖曳對話氣泡、NVL 與 `nvl clear`、雙人 `(multiple=2)` 對話、開場畫面與啟動預載圖、`persistent.*`、5 套音訊濾鏡、純 UTF-8 四語 100% 驗證（EN / 簡中 / 繁中 / 日本語）、內建範例專案與補丁一鍵還原
- [x] **v1.0.0 GA** — 統一單時間軸 NLE + 剪映式舞台導演（預設靜態 / 一鍵動畫靜默自動 K 格、可縮放畫外工作區、分屬性軌道、`parallel:` 循環、貝茲曲線、`blend`/`blur`/`crop`、12 曲線 SVG 選擇器）、自訂轉場與畫面 VFX 工坊、序列格與隨機眨眼工坊、真 Ren'Py 8.5.2 編譯與亞像素級座標一致性回歸、四語 GitHub Pages 線上使用手冊（EN / 簡中 / 繁中 / 日本語）、統一右鍵刪除、瓷白/曜黑徑向切換動效，以及附 `SHA256SUMS.txt` 的正式 `v1.0.0` 完整版與補丁版 Release

---

## 參與貢獻與授權條款

歡迎透過 Issue 或 PR 參與缺陷修復、匯入匯出鏈路最佳化、GUI / 舞台體驗打磨、macOS / Linux 實測與文件翻譯，詳見 [CONTRIBUTING.md](CONTRIBUTING.md)。

- 本分支中由 `Yuteki` 新增的 fork 專屬內容依 **[MIT License](LICENSE)** 釋出。
- 上游 Ren'Py 引擎原始碼、執行環境檔案與倉庫內第三方元件皆保留各自原始授權；分發原始碼、完整包或補丁包時請一併保留 [NOTICE.md](NOTICE.md) 中的歸屬說明。
