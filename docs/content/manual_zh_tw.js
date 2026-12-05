/* Ren'Py Visual Editor v1.0 Manual Content (Traditional Chinese) */
window.MANUAL_LOCALES["zh-TW"] = {
  htmlLang: "zh-TW",
  pageTitle: "Ren'Py Visual Editor v1.0 官方使用手冊",
  ui: {
    skipToContent: "跳至手冊正文",
    searchPlaceholderShort: "搜尋手冊...",
    searchPlaceholder: "搜尋章節、功能、快捷鍵、指令...",
    manualTitle: "使用手冊",
    onThisPage: "本頁目錄",
    backToTop: "返回頂部",
    copy: "複製",
    copied: "已複製",
    switchToLight: "切換至淺色模式",
    switchToDark: "切換至深色模式",
    searchEmpty: "找不到相符的章節，請嘗試其他關鍵字。",
    searchHintNav: "使用方向鍵與 Enter 跳轉",
    searchHintOpen: "任意位置按 / 或 Ctrl+K 搜尋",
    footerNote: "Ren'Py Visual Editor v1.0.0（基於 Ren'Py 8.5.2）。視覺化創作，編譯輸出原生標準 .rpy 腳本。",
    releasesLink: "GitHub Releases 下載",
  },
  navGroups: [
    { label: "快速開始", ids: ["overview", "quickstart"] },
    { label: "核心工作台", ids: ["workbench", "stage", "gui"] },
    { label: "進階功能與速查", ids: ["advanced", "reference"] },
  ],
  resources: [
    { label: "下載 v1.0.0 正式版", href: "https://github.com/Yuuteki/renpy_version/releases" },
    { label: "官方內建範例專案", href: "https://github.com/Yuuteki/renpy_version/tree/main/examples/visual_editor_showcase" },
    { label: "回報問題與建議", href: "https://github.com/Yuuteki/renpy_version/issues" },
  ],
  sections: [
    {
      id: "overview",
      navTitle: "概覽與下載安裝",
      title: "Ren'Py Visual Editor v1.0 官方使用手冊",
      lead: "在現代化曲線節點畫布中編排分支劇情，在 1:1 真實比例的 16:9 舞台上直操立繪與 ATL 動效，在一體化 GUI 設計器中客製官方與自訂介面，並一鍵編譯匯出標準、乾淨、不綁定執行環境的 Ren'Py 8.5.2 `.rpy` 腳本。",
      primaryCta: {
        label: "前往 GitHub Releases 下載 v1.0.0",
        href: "https://github.com/Yuuteki/renpy_version/releases",
      },
      metaLine: "基於 Ren'Py 8.5.2 · 提供完整獨立版與補丁版 · EN / 简中 / 繁中 / 日本語",
      blocks: [
        {
          type: "figure",
          src: "./assets/hero-workbench.png",
          alt: "Ren'Py Visual Editor 主節點工作台與懸浮 16:9 即時舞台預覽",
          caption: "主工作台：多標籤曲線節點圖、懸浮 16:9 即時上下文舞台、雙人同屏對話預覽與右側屬性檢查器。點擊任意截圖可放大檢視。",
        },
        {
          type: "h3",
          id: "overview-packages",
          text: "選擇適合你的安裝包",
        },
        {
          type: "p",
          text: "正式版提供兩套 Windows 發行產物並附帶 `SHA256SUMS.txt` 校驗清單。大多數使用者建議直接選用**完整獨立版**；若你已在本機維護 Ren'Py 8.5.x SDK，則可選擇**覆蓋補丁版**。",
        },
        {
          type: "tabs",
          id: "install-tabs",
          tabs: [
            {
              label: "完整獨立版（推薦首選）",
              blocks: [
                {
                  type: "p",
                  text: "內含完整的 Ren'Py 8.5.2 執行環境、Visual Editor 編輯器以及開箱即玩的官方範例專案 `visual_editor_showcase`。安裝於獨立目錄，完全不更動你原有的 Ren'Py 環境。",
                },
                {
                  type: "ul",
                  items: [
                    "**安裝程式 (`renpy-visual-editor-v1.0.0-setup.exe`)**：標準 Windows 安裝精靈，支援系統管理員全域安裝或目前使用者目錄安裝，可選桌面捷徑並於安裝後直接啟動。",
                    "**可攜壓縮包 (`renpy-visual-editor-v1.0.0-full.zip`)**：解壓縮至任意資料夾，雙擊 `renpy.exe` 即可執行。",
                  ],
                },
              ],
            },
            {
              label: "覆蓋補丁版（已有 Ren'Py 8.5.x）",
              blocks: [
                {
                  type: "p",
                  text: "只向現有的 Ren'Py 8.5.x 根目錄寫入本分支異動的 4 處檔案：`visual_editor/**`、`launcher/game/project.rpy`、`launcher/game/visual_editor_bridge.py` 與 `launcher/game/front_page.rpy`。",
                },
                {
                  type: "ul",
                  items: [
                    "**補丁安裝程式 (`renpy-visual-editor-patch-1.0.0-setup.exe`)**：自動驗證目標資料夾是否為合法 Ren'Py 根目錄，覆蓋前先將原檔備份至 `_visual_editor_backup/<版本>-<時間戳>/`，並自動產生一鍵還原腳本 `restore_backup.bat`。",
                    "**手動補丁包 (`renpy-visual-editor-patch-1.0.0-payload.zip`)**：適合進階開發者或 macOS / Linux SDK 手動覆蓋使用。",
                  ],
                },
                {
                  type: "callout",
                  variant: "tip",
                  title: "內建一鍵無損還原",
                  text: "任何時候想恢復原版 Ren'Py，只需雙擊 Ren'Py 根目錄下的 `_visual_editor_patch/restore_latest_backup.bat`，即可自動還原原版啟動器腳本並清除舊的 `.rpyc` 快取。",
                },
              ],
            },
          ],
        },
        {
          type: "h3",
          id: "overview-platforms",
          text: "平台支援說明",
        },
        {
          type: "p",
          text: "Windows 為主測試與自動化安裝程式支援平台。本機啟動橋接服務 (`launcher/game/visual_editor_bridge.py`) 亦已相容 macOS `.app` 結構與 Linux `renpy.sh` 啟動路徑，可搭配手動補丁包使用。",
        },
      ],
    },
    {
      id: "quickstart",
      navTitle: "5 分鐘快速上手",
      title: "5 分鐘快速上手",
      lead: "從開啟 Ren'Py 啟動器到編排劇情節點、在舞台擺好立繪、匯出原生 `.rpy` 並實機試玩，一次走完完整創作流程。",
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: "開啟 Ren'Py 啟動器並選擇專案",
              text: "執行 `renpy.exe`。如果想立刻體驗全部 v1.0 功能，可直接選擇內建的 **`visual_editor_showcase`** 範例專案，或建立一個全新的空白 Ren'Py 專案。",
            },
            {
              title: "從啟動器開啟 Visual Editor",
              text: "點擊右側操作欄的 **Visual Editor**。啟動器會自動啟動具權杖驗證的本機橋接服務 (`127.0.0.1`)，並在預設瀏覽器中開啟編輯器。",
            },
            {
              title: "開啟既有手寫專案時自動安全匯入",
              text: "首次開啟既有手寫專案時，後端會自動解析 `options.rpy`、`gui.rpy`、`screens.rpy` 與劇情標籤，同步寫入 `visual_editor/project.json`（Schema v2），並在修改前保留帶時間戳的備份。",
            },
            {
              title: "編排節點、舞台直操或快速換膚",
              text: "在畫布上建立對話、選項或圖片節點；選取任意節點即可在右下角懸浮 16:9 PiP 舞台中即時預覽，點擊**展開舞台**可全螢幕拖曳立繪與編排 ATL 關鍵幀。",
            },
            {
              title: "一鍵匯出、實機 Lint 檢查與節點試玩",
              text: "點擊**匯出**將乾淨的多檔腳本寫入 `game/ve_generated/`；點擊**檢查腳本 (Lint)** 呼叫真實 Ren'Py 引擎掃描錯誤並點擊報錯跳轉節點；點擊**試玩**或**從選取節點試玩** (`--warp`) 立即執行。",
            },
          ],
        },
        {
          type: "callout",
          variant: "info",
          title: "瓷白/曜黑切換與四語介面",
          text: "點擊編輯器頂欄右側的主題按鈕，即可在預設的**瓷白淺色**與**曜黑深色**之間以圓形擴散動效平順切換；點擊語言選單即可即時切換 **English / 简体中文 / 繁體中文 / 日本語**。",
        },
      ],
    },
    {
      id: "workbench",
      navTitle: "節點畫布與敘事工具",
      title: "節點畫布與敘事工作流",
      lead: "透過多標籤劇情圖、資源側邊欄與批次劇本匯入，有條理地維護中大型視覺小說專案。",
      blocks: [
        {
          type: "h3",
          id: "workbench-nodes",
          text: "完整節點家族與多標籤管理",
        },
        {
          type: "p",
          text: "在頂部標籤欄統一管理 `start`、`splashscreen` 與任意子 Label。透過連線直覺編排對話、`menu` 分支選項、`if / elif / else` 條件判斷、`call / jump / return` 流程控制、場景與立繪顯示、轉場 (`with`)、鏡頭運鏡 (`camera`)、`pause` 與 `window` 開關、音訊與濾鏡、Live2D 動作、自訂介面 (`screen`)、Python 區塊與成就觸發。",
        },
        {
          type: "h3",
          id: "workbench-resources",
          text: "側邊資源管理與統一右鍵刪除",
        },
        {
          type: "ul",
          items: [
            "**角色與圖像定義**：統一管理標準 `adv`、`nvl` 與 `bubble` 角色、LayeredImage 分層立繪、Live2D 模型、可重複使用的 `transform` 庫與靜態圖像定義。",
            "**一般變數與跨周目持久變數**：宣告一般 `default` 變數，或一鍵開啟**跨周目持久變數 (`persistent.*`)** 供多結局與圖鑑解鎖使用。",
            "**專案素材瀏覽器**：即時縮圖瀏覽 `game/images/` 與 `game/audio/`，支援音訊直接試聽，並可將圖片或音訊直接拖曳至畫布自動建立節點。",
            "**統一右鍵刪除選單**：在側邊欄右鍵點擊任意角色、圖片、圖像定義、Live2D、變數或成就項目，即可透過右鍵選單安全刪除。",
          ],
        },
        {
          type: "h3",
          id: "workbench-productivity",
          text: "長篇劇本效率工具組",
        },
        {
          type: "ul",
          items: [
            "**純文字 / Markdown 劇本批次匯入**：貼上「角色名：台詞」格式的劇本或 Markdown 筆記，毫秒級自動切分並串接成完整節點鏈。",
            "**框選多選與分組註解框**：框選多個節點批次移動與對齊，支援跨 Label 複製貼上 (`Ctrl+C` / `Ctrl+V`)，並可用分組註解框劃分支線章節。",
            "**60 步復原重做與指令面板**：全操作支援 [[Ctrl+Z]] / [[Ctrl+Y]] 完整歷史回復，按 [[Ctrl+K]] 開啟指令面板快速跳轉節點與動作。",
          ],
        },
      ],
    },
    {
      id: "stage",
      navTitle: "16:9 舞台導演與動效",
      title: "16:9 舞台導演與 ATL 關鍵幀動效",
      lead: "所見即所得地編排背景、同框立繪、鏡頭運鏡、對話氣泡與多段 ATL 關鍵幀，座標與真實 Ren'Py 8.5.2 算繪結果 1:1 對齊。",
      blocks: [
        {
          type: "figure",
          src: "./assets/stage-director.png",
          alt: "全螢幕 16:9 舞台導演與 ATL 關鍵幀時間軸",
          caption: "全螢幕 16:9 舞台導演：安全區與三分線參考、立繪自由拖曳縮放旋轉，以及多段 Ren'Py ATL 關鍵幀時間軸。",
        },
        {
          type: "h3",
          id: "stage-pip",
          text: "懸浮 PiP 上下文即時舞台",
        },
        {
          type: "p",
          text: "在主畫布選取任意節點時，上下文重播引擎會在 50ms 內自動還原截至該節點的背景、同框立繪與變換、對話框安全區、NVL 多行文本堆疊、雙人並發對話欄或氣泡區域。",
        },
        {
          type: "h3",
          id: "stage-atl",
          text: "全螢幕舞台直操與 ATL 關鍵幀時間軸",
        },
        {
          type: "ul",
          items: [
            "**精準直操與樞軸對齊**：在 16:9 舞台上直接拖曳立繪（支援相對小數 `0.0-1.0` 或絕對像素模式）、等比或分軸縮放 (`zoom` / `xzoom` / `yzoom`)、水平翻轉與自由旋轉（旋轉時自動匯出 `transform_anchor True`，確保旋轉樞軸與實機誤差低至 `0.00px`）。",
            "**15 套 Galgame 預設動效**：內建左滑入、右滑入、輕跳、震驚抖動、淡入淡出等 15 套常用預設，套用後可於時間軸上細調。",
            "**多段關鍵幀與色彩濾鏡**：支援串接位置、縮放、旋轉、透明度 (`alpha`)、停頓 (`pause`)、循環 (`repeat`)、Ren'Py 原生緩動函數 (`ease` / `easein` / `easeout` / `linear`) 以及 `matrixcolor` 氛圍調色。",
            "**鏡頭運鏡與可重複使用 Transform**：`camera` 節點一律匯出明確 `xpos/ypos/xanchor/yanchor`，縮放與平移方向及幅度與 Ren'Py `master` 圖層一致；常用動效可存入側邊欄 `Transform` 庫重複套用。",
          ],
        },
        {
          type: "code",
          lang: "renpy",
          code: 'transform ve_rooftop_enter:\n    xpos 0.34 ypos 1.0 xanchor 0.5 yanchor 1.0\n    alpha 0.0\n    linear 0.45 xpos 0.34 ypos 1.0 alpha 1.0\n    ease 0.35 xpos 0.37 ypos 1.0 zoom 1.04',
        },
      ],
    },
    {
      id: "gui",
      navTitle: "一體化 GUI 設計器",
      title: "一體化單畫布 GUI 設計器",
      lead: "在三欄式 16:9 工作台中完成全域配色換膚、25 張貼圖重繪、10 大官方介面直操、九宮格切圖與自訂 Screen 拼裝。",
      blocks: [
        {
          type: "figure",
          src: "./assets/gui-studio.png",
          alt: "一體化單畫布三欄式 GUI 設計器",
          caption: "一體化 GUI 設計器：左欄介面清單與圖層樹、中央 16:9 視覺化畫布與置中磁吸參考線、右欄上下文屬性 / 全域主題 / 貼圖庫面板。",
        },
        {
          type: "h3",
          id: "gui-theme",
          text: "5 分鐘全域換膚與 25 張貼圖一鍵重繪",
        },
        {
          type: "p",
          text: "點擊畫布空白處或切換至右側**全域主題**面板，即可設定解析度 (`gui.init`)、10 項全域配色、5 個字型槽位（支援上傳 `.ttf / .otf` 並即時預覽）、6 檔字號滑桿以及台詞描邊與陰影 (`gui.dialogue_text_outlines`)。點擊**依目前配色重繪預設貼圖**即可一鍵重繪全套 25 張 Ren'Py 預設 GUI PNG，並自動保留已手動上傳的自訂貼圖。",
        },
        {
          type: "h3",
          id: "gui-official",
          text: "10 大官方介面全覆蓋與九宮格切圖器",
        },
        {
          type: "ul",
          items: [
            "**10 大官方介面**：於 16:9 畫布上直接預覽並拖曳調整 `say` 對話框、`main_menu` 主選單、`choice` 分支選項、`quick_menu` 快捷選單、`save` 存讀檔、`preferences` 系統設定、`history` 歷史紀錄、`confirm` 確認彈窗、`skip_notify` 提示與 `nvl` 全螢幕介面。",
            "**導覽與快捷選單視覺化建構**：直接增刪、更名、排序、隱藏或綁定 `screen navigation` 與 `screen quick_menu` 按鈕，支援橫縱排列與四邊停靠。",
            "**31 個貼圖槽位與 4/8 參數九宮格**：涵蓋 `textbox.png`、`namebox.png`、`presplash.png`、按鈕、捲軸與邊框；直接在底圖拖動切線產生精確 `Borders(...)`（支援 8 參數負值內距與 `tile=True/False` 平鋪預覽）。",
          ],
        },
        {
          type: "h3",
          id: "gui-custom",
          text: "自由拼裝自訂 Screen 與 6 套開箱範本",
        },
        {
          type: "p",
          text: "點擊**+ 從範本新建**即可由 6 套通過真實 `lint` 零錯誤驗證的範本起步：**角色狀態列 HUD、角色資料/好感度彈窗、多宮格物品欄/圖鑑、章節標題橫幅、底部快捷功能列、空白畫布**。支援 15 種官方控制項、畫布雙擊就地改字、置中磁吸對齊線與頂欄一鍵**實機預覽介面**。",
        },
        {
          type: "callout",
          variant: "tip",
          title: "嚴謹的初始化相位順序（02_ve_gui.rpy）",
          text: "匯出 GUI 時嚴格依 `init offset = -2`（`gui.init` 與 `define gui.*`）→ `init offset = -1`（`style` 與 `screen`）→ `init offset = 0`（`config.*` 與 `default`）分層輸出，未接管的原版 `screen confirm` 等官方介面不會被意外覆蓋。",
        },
      ],
    },
    {
      id: "advanced",
      navTitle: "進階敘事與實機閉環",
      title: "進階 Ren'Py 特性與實機閉環",
      lead: "視覺化運用 Ren'Py 8.5.2 現代敘事語法，與手寫 `.rpy` 乾淨共存，並直連真實引擎完成驗證與試玩。",
      blocks: [
        {
          type: "h3",
          id: "advanced-narrative",
          text: "高頻現代敘事特性一覽",
        },
        {
          type: "table",
          headers: ["特性", "編輯器內操作", "匯出的標準 Ren'Py 語法"],
          rows: [
            [
              "對話氣泡 (Speech Bubble)",
              "將角色設為 `kind=bubble`（可選 `retain=True`），選擇 5 種尖角/思考雲樣式並於 16:9 舞台直接拖曳縮放氣泡。",
              "自動產生決定性 `id` 並同步寫入 `bubble.tag_properties` 與 `bubble.db`，即使在發佈模式 (`config.developer = False`) 下位置依然精準無誤。",
            ],
            [
              "NVL 全螢幕模式",
              "使用 `kind=nvl` 角色並依需求勾選句前/句後 `nvl clear`，舞台即時預覽多行堆疊與清屏。",
              "匯出標準 `nvl clear` 與 NVL 說話人語句。",
            ],
            [
              "雙人同屏對話",
              "在對話節點啟用雙人並發模式並填寫第二說話人，舞台雙欄同步預覽。",
              "匯出官方標準成對 `(multiple=2)` 語句。",
            ],
            [
              "開場畫面與啟動預載圖",
              "於標籤欄點擊 `+ 開場畫面` 快速建立開場鏈；於 GUI 貼圖庫上傳 `presplash.png`。",
              "標準 `label splashscreen:` 節點鏈與 `game/presplash.png`。",
            ],
            [
              "音訊濾鏡預設",
              "於音訊節點任選 5 套預設（回憶殘響、電話通訊、門外悶音、水下夢境、廣播高通）或清除濾鏡。",
              "`renpy.music.set_audio_filter(channel, renpy.audio.filter.<Preset>, replace=True)`。",
            ],
            [
              "多語翻譯相容",
              "正常填寫非動態角色顯示名稱與 `renpy.input(...)` 提示文字。",
              "自動包裹 `_(\"...\")`，原生相容官方 Generate Translations 翻譯流程。",
            ],
          ],
        },
        {
          type: "h3",
          id: "advanced-files",
          text: "乾淨的多檔匯出與手寫 .rpy 共存",
        },
        {
          type: "p",
          text: "新專案預設依職責拆分輸出至 `game/ve_generated/` 資料夾，完全不會干擾你自己撰寫的 Python 模組或手寫 `.rpy` 腳本：",
        },
        {
          type: "code",
          lang: "text",
          code: "game/ve_generated/\n  00_ve_settings.rpy      # config.*、default、persistent.* 持久變數\n  01_ve_definitions.rpy   # 角色、圖像、Live2D、可重複使用 Transform\n  02_ve_gui.rpy           # 嚴格依 init offset -2 / -1 / 0 匯出的 GUI 與 Screen\n  10_ve_story_start.rpy   # start 主標籤劇情（含 # @ve:node=... 定位錨點）\n  10_ve_story_<label>.rpy # 每個子標籤各自獨立一份乾淨腳本",
        },
        {
          type: "h3",
          id: "advanced-loop",
          text: "實機 Lint 節點定位與從選取節點試玩",
        },
        {
          type: "ul",
          items: [
            "**檢查腳本 (`POST /lint`)**：背景靜默執行真實 `renpy.exe lint`。每條匯出語句皆附 `# @ve:node=<graphId>:<nodeId>` 錨點註解，點擊診斷列表任意錯誤即可自動切到對應 Label 並聚焦高亮出錯節點。",
            "**一鍵執行與從選取節點試玩 (`POST /launch`)**：可直接從頭啟動遊戲，或選取任意劇情節點透過 Ren'Py `--warp` 參數直達該幕試玩。",
            "**原子寫入與滾動快照**：每次儲存採原子寫入 `visual_editor/project.json`，並於 `visual_editor/backups/` 保留滾動快照，斷電或誤刪均可復原。",
          ],
        },
      ],
    },
    {
      id: "reference",
      navTitle: "快捷鍵、驗證與常見問題",
      title: "快捷鍵、開發驗證與常見問題",
      lead: "常用快捷鍵速查、開發者全量回歸測試指令，以及關於還原、舊版遷移與實機校準的常見問答。",
      blocks: [
        {
          type: "h3",
          id: "reference-shortcuts",
          text: "常用快捷鍵速查",
        },
        {
          type: "table",
          headers: ["快捷鍵", "適用範圍", "功能說明"],
          rows: [
            ["[[Ctrl+K]]", "主工作台 / 線上手冊", "開啟指令面板或即時搜尋手冊"],
            ["[[Ctrl+S]]", "主工作台 / GUI 設計器", "立即儲存專案快照"],
            ["[[Ctrl+Z]] / [[Ctrl+Y]]", "主工作台 / GUI 設計器", "復原或重做（最高 60 步並同步還原選取狀態）"],
            ["[[Ctrl+C]] / [[Ctrl+V]]", "主工作台", "複製與貼上選取節點（支援跨 Label 貼上）"],
            ["[[Ctrl+D]]", "GUI 設計器", "快速複製目前選取的自訂控制項"],
            ["[[Delete]] / [[Backspace]]", "主工作台 / GUI 設計器", "刪除選取的節點或介面控制項"],
            ["[[雙擊文字]]", "GUI 設計器畫布", "直接在 16:9 畫布上就地編輯控制項文字"],
            ["[[右鍵點擊]]", "側邊欄 / 畫布", "開啟統一右鍵選單刪除資源或控制項"],
          ],
        },
        {
          type: "h3",
          id: "reference-verify",
          text: "開發者全量驗證指令",
        },
        {
          type: "p",
          text: "參與原始碼開發或提交 Pull Request 前，請於專案根目錄執行完整驗證套件：",
        },
        {
          type: "code",
          lang: "powershell",
          code: "# 1. 檢查根目錄原始碼與 renpy_test_runtime 執行環境是否完全同步\npython scripts/sync_visual_editor_runtime.py --check\n\n# 2. 純 UTF-8 與 4 語詞典 100% 一致性檢查（1,800 鍵 x 4 語）\npython scripts/check_i18n.py\n\n# 3. 前端 ES 模組單元測試\nnode tests/visual_editor/test_stage_modules.mjs\nnode tests/visual_editor/test_v08_modules.mjs\nnode tests/visual_editor/test_v09_modules.mjs\n\n# 4. Python 後端橋接、既有專案匯入回歸與實機 Lint 黃金測試\npython -m unittest discover -s tests/visual_editor -v\n\n# 5. 真實無頭 Chrome E2E 與真 Ren'Py 8.5.2 像素級座標校準回歸\nnode tests/visual_editor/test_e2e_stage.mjs\nnode tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs\nnode tests/visual_editor/test_e2e_v09_features.mjs\nnode tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs",
        },
        {
          type: "h3",
          id: "reference-faq",
          text: "常見問題 (FAQ)",
        },
        {
          type: "faq",
          items: [
            {
              q: "用 Ren'Py Visual Editor 製作的遊戲，能在官方原版 Ren'Py 中執行與發佈嗎？",
              a: "完全可以。編輯器最終編譯輸出位於 `game/ve_generated/` 下的標準 Ren'Py 8.5.2 `.rpy` 腳本，無任何私有執行環境鎖定，可隨時在原版 Ren'Py 中執行、手寫擴充或跨平台發佈。",
            },
            {
              q: "安裝覆蓋補丁版後，如何一鍵還原成原版 Ren'Py？",
              a: "開啟你的 Ren'Py SDK 根目錄，雙擊 `_visual_editor_patch/restore_latest_backup.bat`（或 `_visual_editor_backup/<版本>-<時間戳>/restore_backup.bat`）即可自動還原原始啟動器腳本、移除 `visual_editor/` 並清除 `.rpyc` 快取。",
            },
            {
              q: "先前在 v0.6 建立的舊專案升級到 v1.0.0 會受影響嗎？",
              a: "不會。開啟舊專案時會自動無損遷移至 Schema v2，並維持原有的單檔 `generated_visual_editor.rpy` 結構；若希望改為多檔匯出，可在專案設定中隨時切換。",
            },
            {
              q: "編輯器 16:9 舞台與 GUI 畫布拖曳的位置，在實機執行時會偏移嗎？",
              a: "v1.0.0 內建真實引擎像素級一致性回歸測試 (`test_real_renpy_position_and_compile_parity.mjs`)，直接執行 Ren'Py 8.5.2 算繪樹比對立繪旋轉樞軸 (`transform_anchor True`)、鏡頭變換、氣泡 `window_area`、官方 GUI 區域與自訂 Screen 座標至亞像素等級。",
            },
          ],
        },
      ],
    },
  ],
};
