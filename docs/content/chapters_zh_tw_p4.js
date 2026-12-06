window.MANUAL_CHAPTERS["zh-TW"].push(
  {
    id: "gui-theming",
    navTitle: "11. 5 分鐘換膚與 25 張貼圖重繪",
    title: "一體化 GUI 設計器：5 分鐘換膚、字型與 25 張貼圖重繪",
    lead: "傳統 Ren'Py 換膚往往需要在 `gui.rpy`、`screens.rpy`、`options.rpy` 以及數十張散落於 `game/gui/` 的 PNG 之間反覆切換。Ren'Py Visual Editor 將介面換膚、字型排版、25 張官方貼圖自動重繪與自訂 Screen 拼裝整合進同一個 16:9 單畫布三欄設計器，讓你在 5 分鐘內完成整套專案的視覺換裝，並匯出完全合規的三階段 `02_ve_gui.rpy`。",
    blocks: [
      { type: "h2", id: "gui-theming-layout", text: "一、認識一體化三欄單畫布架構" },
      {
        type: "p",
        text: "在主編輯器頂部切換至 **GUI 設計器（GUI Studio）** 後，介面採用清晰的三欄結構：左側管理介面與圖層，中間即時預覽並直接拖曳，右側依目前選取對象自動切換檢查器分頁。你不需要在多個孤立彈窗間來回跳轉，所有調整都能在同一塊 16:9 畫布上即時呈現。",
      },
      {
        type: "figure",
        src: "./assets/gui-studio.png",
        alt: "Ren'Py Visual Editor 一體化三欄 GUI 設計器主檢視",
        caption: "圖 11-1：一體化三欄 GUI 設計器。左側切換 10 大官方介面與自訂 Screen，中間提供四態切換與盒模型疊加的 16:9 畫布，右側彙整屬性、全域主題與 31 個貼圖槽位。",
      },
      {
        type: "ul",
        items: [
          "**左欄（介面與圖層導覽）**：頂部為 **10 大官方介面**（對話框、主選單、分支選項、快捷選單、存讀檔、系統設定、歷史紀錄、確認彈窗、快進/通知、NVL全螢幕）；中間為 **自訂介面** 與 **+ 範本新建** 入口；下方為即時同步的 **元素與圖層（Elements & Layers）** 圖層樹；最底部保留預設摺疊的 **進階與底層程式碼（Advanced & Code）** 摺疊群組，供資深開發者直接進入完整 `gui.*` 變數表、Style 樣式器、底層 Screen 樹、音樂室、CG 畫廊與自訂 Shader 面板。",
          "**中欄（16:9 互動式主畫布）**：頂部工具列提供四態預覽開關（**預設 Idle / 懸停 Hover / 選中 Selected / 停用 Disabled**）、**盒模型（Box Model）** 邊距線覆蓋層開關，以及一鍵直達底層節點的 **底層樹（Raw Tree）** 按鈕。在官方介面模式下可直接拖曳對話框、名框、選項堆疊或標題區塊調整座標與尺寸；在自訂介面模式下頂部則會展開控制項插入列與復原／重做工具。",
          "**右欄（上下文三標籤檢查器）**：包含 **屬性（Properties）**、**全域主題（Global Theme）**、**貼圖庫（Artwork）** 三個分頁。點擊畫布上任意元素時右側自動切回 **屬性**；**點擊畫布空白背景時，右側會自動切換到「全域主題」**，方便你隨時微調整體色板、字型與解析度。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "頂部兩個核心動作：實機預覽介面與匯出 GUI .rpy",
        text: "GUI 設計器右上角提供 **實機預覽介面（Preview in Ren'Py）** 與 **匯出 GUI .rpy（Export GUI .rpy）**。所有調整都會即時保存於專案狀態中；當你希望在真實 `renpy.exe` 中檢查字型渲染或互動回饋時，一鍵即可直接熱啟動目前選取的介面。",
      },
      { type: "h2", id: "gui-theming-presets", text: "二、4 套內建一鍵主題套色預設" },
      {
        type: "p",
        text: "如果不想從零搭配十幾個十六進位色碼，可以先在右側 **全域主題 → 一鍵主題套色（Theme Presets）** 中挑選最貼近題材的起點預設。點擊任意預設會立即寫入 16 個核心顏色變數（包含 10 個全域色板變數，以及分支選項、快捷選單與存檔槽的專用狀態色），畫布隨即更新。",
      },
      {
        type: "table",
        headers: ["預設名稱", "代表色板", "核心強調色 / 懸停色", "適用題材與風格特色"],
        rows: [
          [
            "**暗黑劇場 (Dark Theater)**",
            "`#14171f` / `#f26d5b` / `#f4f6fb`",
            "強調 `#f26d5b` · 懸停 `#ffb4a8`",
            "懸疑、都市群像、電影感視覺小說。深炭底色搭配暖珊瑚強調色，對話框文字高對比易讀。",
          ],
          [
            "**暖紙輕小說 (Warm Paper LN)**",
            "`#f5efe6` / `#c45d38` / `#3a2e28`",
            "強調 `#c45d38` · 懸停 `#e88b66`",
            "奇幻、復古、書卷氣或慢節奏日常。暖棕與赭石色調溫和護眼，非常適合搭配襯線／宋體字型。",
          ],
          [
            "**霓虹賽博 (Cyber Neon)**",
            "`#0d111d` / `#22d3ee` / `#e879f9`",
            "強調 `#22d3ee` · 選中 `#f0abfc`",
            "科幻、賽博龐克、近未來機甲與推理。冷青電光搭配洋紅選中態，結合俐落無襯線字型效果出眾。",
          ],
          [
            "**日系校園 (Daylight Campus)**",
            "`#eef5fc` / `#3b82f6` / `#f59e0b`",
            "強調 `#3b82f6` · 懸停 `#60a5fa`",
            "青春戀愛、校園日常、輕喜劇。明快天空藍主色配清爽灰藍預設態，在亮色室外背景上同樣清晰。",
          ],
        ],
      },
      { type: "h2", id: "gui-theming-project-colors", text: "三、專案解析度、視窗策略與 10 個全域顏色變數" },
      { type: "h3", id: "gui-theming-resolution-window", text: "1. 解析度（gui.init）、視窗策略與 CJK 斷行設定" },
      {
        type: "p",
        text: "在 **專案、解析度與視窗** 卡片中，你可以視覺化設定整個專案的基礎執行參數。所有選項皆直接對應至官方標準 `gui.*` 與 `config.*` 變數：",
      },
      {
        type: "ul",
        items: [
          "**解析度 (`gui.init`)**：內建 `1280 × 720 (720p)`、`1920 × 1080 (1080p)`、`1600 × 900 (900p)` 以及 **Custom 自訂寬高**（範圍 320×240 至 3840×2160，步進 16px）。現代商業或 Steam 發行專案建議直接選擇 **1920×1080**，讓 2K／4K 顯示器下的立繪與中文字型保持銳利；輕量化網頁版或快速原型則可選擇 **1280×720** 以節省貼圖檔案體積。",
          "**遊戲標題 (`config.name`) 與版本號 (`config.version`)**：同時決定視窗標題列文字、存檔中繼資訊與主選單右上角／標題區顯示；取消勾選 **在主選單顯示標題與版本號 (`gui.show_name`)** 即可隱藏預設文字標題，改用自繪 Logo 背景圖。",
          "**關於頁文案 (`gui.about`)**：支援多行輸入製作團隊名單、開源授權條款或官網連結，匯出時會自動包裝為支援多語系在地化的 `_(\"...\")` 字串。",
          "**對話框策略 (`config.window`)**：`auto`（推薦，有台詞時自動顯示對話框，切換場景或純演出時自動隱藏）、`show`（始終保持對話框顯示）、`hide`（預設隱藏，僅在腳本明確呼叫 `window show` 時顯示）。",
          "**換行規則 (`gui.language`)**：**中文與日文專案強烈建議維持 `unicode`**（或日文嚴格禁則 `japanese-strict`）。切勿誤選 `western`，否則沒有空白分隔的長中文句子會被視為單一長英文單字，直接衝出對話框右邊界。",
        ],
      },
      { type: "h3", id: "gui-theming-ten-colors", text: "2. 全域 10 色板變數完整速查" },
      {
        type: "p",
        text: "Ren'Py 官方 UI 樣式體系透過 10 個基礎顏色變數統一驅動所有介面文字、按鈕、滑桿與捲軸狀態。在編輯器中，每個顏色都提供取色器與 `#rrggbb` 文字輸入框雙向同步：",
      },
      {
        type: "table",
        headers: ["面板中文名稱", "Ren'Py 變數名稱", "控制範圍與配色建議"],
        rows: [
          ["主強調色", "`gui.accent_color`", "角色名預設色、分段標題、核取／單選啟用態、滑桿手柄與進度條填充色。建議選用高辨識度主題主色。"],
          ["台詞文字", "`gui.text_color`", "對話框（`say`）與 NVL 正文台詞顏色。深色對話框建議 `#f4f6fb` 或 `#fffaf3`，避免純白 `#ffffff` 刺眼。"],
          ["介面文字", "`gui.interface_text_color`", "系統設定說明、歷史紀錄、關於頁與提示文案的預設前景色。"],
          ["預設態", "`gui.idle_color`", "主選單導覽、快捷按鈕、一般文字按鈕未被滑鼠指到時的顏色。建議略暗於正文，以凸顯當前焦點。"],
          ["小字預設", "`gui.idle_small_color`", "存檔槽日期時間、頁碼、設定頁小號說明等次級靜態資訊色。"],
          ["懸停態", "`gui.hover_color`", "滑鼠移到按鈕、滑桿或選單項目上時的高亮回饋色。通常比主強調色更亮一階。"],
          ["選中態", "`gui.selected_color`", "目前啟用的設定項（如已開啟全螢幕、已開啟自動播放）與當前所在選單標籤文字色。"],
          ["停用態", "`gui.insensitive_color`", "不可點擊按鈕（如無存檔時的快速讀檔、已達頂部時的回退）顏色，建議採用低飽和度中性灰。"],
          ["進度條底色", "`gui.muted_color`", "音量滑桿空白槽、捲軸軌道以及自動重繪 PNG 的半透明底板基色。"],
          ["懸停底色", "`gui.hover_muted_color`", "滑鼠懸停於選項按鈕、存檔槽或滑桿槽上時對應的深色背景高亮基色。"],
        ],
      },
      { type: "h2", id: "gui-theming-typography", text: "四、5 個字型槽、6 組字號滑桿與文字描邊" },
      {
        type: "p",
        text: "Ren'Py 預設內建的 `DejaVuSans.ttf` 並不包含完整中文漢字字形，因此**匯入中文字型幾乎是所有中文視覺小說專案的第一步**。在 **字型、字號與文字描邊** 群組中，你可以一次完成字型匯入、即時預覽與描邊強化。",
      },
      {
        type: "steps",
        items: [
          {
            title: "一鍵上傳中文字型至 game/fonts/",
            text: "點擊群組右上角的 **上傳字型（Upload Font）** 按鈕，選擇本機可商用的 `.ttf` 或 `.otf` 字型檔（例如思源黑體、思源宋體、霞鶩文楷或台北黑體）。編輯器會透過本機橋接將檔案複製到專案的 `game/fonts/` 目錄，自動把 `gui.text_font` 與 `gui.interface_text_font` 指向該字型，並透過瀏覽器 `FontFace` API 立即載入至 16:9 畫布進行即時預覽。",
          },
          {
            title: "依場景分配 5 個獨立字型槽",
            text: "你可以為不同文字角色混搭字型，例如正文使用清爽易讀的黑體，角色名與主選單標題改用更具表現力的宋體或手寫體：`text_font`（台詞正文）、`name_text_font`（角色名框）、`interface_text_font`（選單與按鈕）、`system_font`（系統級彈窗／開發者工具）、`glyph_font`（特殊符號或箭頭回退字形）。",
          },
          {
            title: "微調 6 組字號滑桿",
            text: "拖曳滑桿或直接輸入像素值來調整 `text_size`（12-64px，1080p 常用 30-36px，720p 常用 22-26px）、`name_text_size`（14-72px）、`interface_text_size`（12-64px）、`label_text_size`（12-64px）、`notify_text_size`（10-48px）與 `title_text_size`（20-120px）。",
          },
          {
            title: "開啟台詞文字描邊與陰影",
            text: "勾選 **台詞文字描邊 / 陰影**，設定描邊寬度 `W`（建議 1-2px）、描邊顏色（通常為純黑或深主題色）以及陰影偏移 `X / Y`（例如 `1, 1`）。編輯器會輸出標準的 `gui.dialogue_text_outlines = [ (2, \"#000000\", 1, 1) ]`，即使對話框採用高透明毛玻璃風格，台詞在雪地、藍天等高光立繪背景前依然清晰銳利。",
          },
        ],
      },
      { type: "h2", id: "gui-theming-regenerate-pngs", text: "五、一鍵重繪 25 張官方 GUI 貼圖與安全匯出" },
      {
        type: "p",
        text: "許多剛接觸 Ren'Py 的創作者都會遇過一個經典困惑：明明已經把 `gui.accent_color` 與 `gui.hover_color` 改成暖橘色或霓虹青，實際啟動遊戲後，對話框底圖、選項框、滑桿手柄與核取方塊卻依然是原廠藍灰色。原因在於 Ren'Py 官方範本把大量 UI 控制項外觀做成靜態 PNG 貼圖，單純修改變數並不會自動幫舊圖重新上色。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-theme-recolor.png",
        alt: "一鍵主題套色與依配色重繪 25 張 GUI PNG 貼圖面板",
        caption: "圖 11-2：選好配色方案後，點擊「依配色重繪 PNG」即可在本機依目前解析度重新渲染全部 25 張官方標準貼圖，並自動略過你手動上傳過的美術圖。",
      },
      {
        type: "p",
        text: "點擊 **依配色重繪 PNG（Regenerate Theme PNGs）** 後，編輯器會在瀏覽器端使用反鋸齒 Canvas 2D，嚴格依據目前的解析度（`gui.init`）以及 `accent_color` / `hover_color` / `muted_color` / `hover_muted_color` / `idle_color` / `textbox_height` / `choice_button_width` / `slot_button_width` 等即時尺寸參數，一次性重繪並覆寫以下 **25 張**標準 Ren'Py UI 貼圖到 `game/gui/`：",
      },
      {
        type: "table",
        headers: ["貼圖類別", "數量", "覆寫的 game/ 相對路徑清單"],
        rows: [
          [
            "對話、彈窗與功能條",
            "6 張",
            "`gui/textbox.png`、`gui/namebox.png`、`gui/frame.png`、`gui/skip.png`、`gui/notify.png`、`gui/nvl.png`",
          ],
          [
            "全螢幕氛圍遮罩",
            "3 張",
            "`gui/overlay/main_menu.png`、`gui/overlay/game_menu.png`、`gui/overlay/confirm.png`",
          ],
          [
            "分支選項與存檔槽",
            "4 張",
            "`gui/button/choice_idle_background.png`、`gui/button/choice_hover_background.png`、`gui/button/slot_idle_background.png`、`gui/button/slot_hover_background.png`",
          ],
          [
            "核取方塊與選項按鈕圖示",
            "4 張",
            "`gui/button/check_foreground.png`、`gui/button/check_selected_foreground.png`、`gui/button/radio_foreground.png`、`gui/button/radio_selected_foreground.png`",
          ],
          [
            "滑桿、捲軸與進度條",
            "8 張",
            "`gui/slider/horizontal_idle_bar.png`、`horizontal_hover_bar.png`、`horizontal_idle_thumb.png`、`horizontal_hover_thumb.png`；`gui/scrollbar/vertical_idle_bar.png`、`vertical_idle_thumb.png`；`gui/bar/left.png`、`gui/bar/right.png`",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "務必保持「保留我手動替換過的貼圖」處於勾選狀態",
        text: "每當你透過右側「貼圖庫」或屬性面板的「替換」按鈕手動上傳自製美術圖（例如畫師精繪的 `gui/textbox.png` 或 `gui/namebox.png`），編輯器會自動將該路徑登記至專案的 `customUploadedPaths` 保護清單並標註 `Custom` 標籤。只要勾選 **保留我手動替換過的貼圖**，再次點擊「依配色重繪 PNG」便只會重繪其餘未自訂的系統控制項（如滑桿、捲軸、核取方塊），絕不會誤覆寫你的精繪素材。",
      },
      { type: "h3", id: "gui-theming-5min-workflow", text: "實戰演練：5 分鐘完成整套新主題換膚並匯出" },
      {
        type: "split",
        actionTitle: "GUI 設計器 5 分鐘換膚操作",
        codeTitle: "自動匯出的 game/ve_generated/02_ve_gui.rpy（節錄）",
        actionText: "點擊畫布空白處開啟「全域主題」，依序完成以下 5 個步驟，接著點擊右上角 **匯出 GUI .rpy**：",
        actionItems: [
          "在 **一鍵主題套色** 點擊 **暗黑劇場 (Dark Theater)**，並微調 `主強調色` 為 `#f26d5b`。",
          "將 **解析度** 設為 `1920 × 1080`，填寫 **遊戲標題** 與 **版本號**，確認 **換行規則** 為 `unicode`。",
          "點擊 **上傳字型** 匯入 `NotoSansTC-Regular.otf`，將台詞字號調到 `34`，名字字號調到 `42`。",
          "勾選 **台詞文字描邊 / 陰影**，設定 `W=2`、`Color=#000000`、`X=1`、`Y=1`。",
          "維持勾選 **保留我手動替換過的貼圖**，點擊 **依配色重繪 PNG**，最後點擊 **匯出 GUI .rpy**。",
        ],
        code: `# Generated by Ren'Py Visual Editor (GUI Studio)
# Phase 1: gui.init 與 gui.* 變數優先初始化（在預設 screens.rpy 讀取樣式前生效）
init offset = -2

init python:
    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1920, 1080):
        gui.init(1920, 1080)

define gui.accent_color = "#f26d5b"
define gui.idle_color = "#9ba4b8"
define gui.hover_color = "#ffb4a8"
define gui.selected_color = "#ffffff"
define gui.text_color = "#f4f6fb"
define gui.muted_color = "#2b2228"
define gui.hover_muted_color = "#47323b"
define gui.text_font = "fonts/NotoSansTC-Regular.otf"
define gui.interface_text_font = "fonts/NotoSansTC-Regular.otf"
define gui.text_size = 34
define gui.name_text_size = 42
define gui.language = "unicode"
define gui.dialogue_text_outlines = [ (2, "#000000", 1, 1) ]

# Phase 2: 樣式覆寫與 Screen 定義（在 gui.* 變數就緒之後求值）
init offset = -1

# (自訂樣式與 navigation / quick_menu / 自訂 Screen 將產生於此階段)

# Phase 3: config.* / preferences / store 預設值
init offset = 0

define config.name = _("星夜劇場")
define config.version = "1.0"
define config.window = "auto"`,
      },
      {
        type: "callout",
        variant: "info",
        title: "理解三階段 init offset = -2 / -1 / 0 架構",
        text: "Ren'Py 官方範本的 `gui.rpy` 預設位於 `init offset = -2`，而 `screens.rpy` 預設位於 `init offset = -1`。視覺編輯器將匯出檔案 `game/ve_generated/02_ve_gui.rpy` 同樣精準拆成三段：第一段 `init offset = -2` 優先覆寫 `gui.init` 與全部 `gui.*` 變數，確保後續所有官方 Screen 讀到的都是你的新數值；第二段 `init offset = -1` 覆寫樣式與 `screen` 定義；第三段 `init offset = 0` 寫入 `config.*`、`preferences` 與 `default` 開關。你完全不必手動刪除原版 `gui.rpy`，就能安全且無衝突地覆寫。",
      },
      { type: "h2", id: "gui-theming-faq", text: "六、換膚與字型常見問題" },
      {
        type: "faq",
        items: [
          {
            q: "為什麼點擊「依配色重繪 PNG」時，會提示需要從 Ren'Py 啟動器連線？",
            a: "重繪 PNG 需要將產生的 25 張圖片直接寫入硬碟上的 `game/gui/` 目錄。瀏覽器純離線開啟靜態網頁時無法直接寫入硬碟，請透過 Ren'Py Launcher 啟動「Visual Editor」本機橋接模式，再執行重繪與直接匯出。",
          },
          {
            q: "匯入中文字型後，在畫布裡顯示正常，但實機執行時仍有部分標點符號變成方塊怎麼辦？",
            a: "這代表所選字型本身缺少對應的罕用字或符號字形。請換用字庫涵蓋完整繁簡中文與 CJK 擴展區的開源字型（如思源黑體、思源宋體、霞鶩文楷），並在 **符號字型 (`gui.glyph_font`)** 中同樣指定一套支援完整符號集的字型。",
          },
          {
            q: "把解析度從 1280×720 切換到 1920×1080 後，原本的貼圖變小或變模糊了怎麼辦？",
            a: "切換 `gui.init` 解析度後，請再點擊一次 **依配色重繪 PNG**，編輯器會自動以 1920×1080 比例（1.5 倍縮放）重新產生高解析度的 `textbox.png`、`choice_*.png` 與 `slot_*.png`；自行繪製的 `main_menu.png` 等全螢幕大圖，則建議依 1920×1080 原生尺寸重新上傳替換。",
          },
        ],
      },
    ],
  },
  {
    id: "gui-official-nineslice",
    navTitle: "12. 10 大官方介面與九宮格切圖",
    title: "10 大官方介面細調、導覽選單與九宮格 Borders 詳解",
    lead: "完成全域換膚只是第一步。要讓作品呈現出真正的商業級 UI 質感，還需要針對對話框、主選單、分支選項、存檔網格等 10 大官方介面逐項細調版面配置，依需求增刪導覽與快捷按鈕，並善用視覺化九宮格 `Borders(...)` 切圖器，讓自訂邊框在任何尺寸下都流暢不變形。",
    blocks: [
      { type: "h2", id: "gui-official-nineslice-ten-screens", text: "一、10 大官方介面逐項細調全指南" },
      {
        type: "p",
        text: "在 GUI 設計器左欄 **官方介面（Official Screens）** 清單中點擊任意介面名稱，16:9 畫布會立刻渲染該介面的真實結構。搭配中欄頂部的 **四態預覽（預設 / 懸停 / 選中 / 停用）** 與 **盒模型（Box Model）** 按鈕，你可以直覺檢查邊界線、文字區域與懸停顏色，並透過滑鼠拖曳或右側滑桿即時微調。",
      },
      {
        type: "table",
        headers: ["官方介面 ID", "核心可調元素與變數", "實戰細調建議"],
        rows: [
          [
            "**對話框 (`say`)**",
            "`textbox_height`、`textbox_yalign`；`name_xpos` / `ypos` / `xalign`、`namebox_width` / `height`、`namebox_tile`；`dialogue_xpos` / `ypos` / `width`、`dialogue_text_xalign`",
            "拖曳對話框上邊緣即可直覺增減高度；將 `name_ypos` 設為負值（例如 `-46`）即可做出浮於對話框左上角上方的經典獨立名牌；`namebox_width` 填 `0` 代表 `None`（依角色名字長度自動伸縮）。",
          ],
          [
            "**主選單 (`main_menu`)**",
            "`navigation_xpos`、`navigation_spacing`、`navigation_button_width`；標題 `title_text_size`、`main_menu_text_xalign`、`main_menu_vbox` 的 `xalign`/`yalign`/`xoffset`/`yoffset`、`gui.show_name`",
            "點擊右側導覽區即可直接增刪與重排按鈕；若背景圖右側已有角色立繪，建議把標題 `main_menu_vbox` 移至左上或左下角，避開畫面視覺焦點。",
          ],
          [
            "**分支選項 (`choice`)**",
            "`choice_vbox.ypos`、`choice_button_width`、`choice_button_height`（0=自動）、`choice_spacing`、`choice_button_text_size`、`choice_button_text_xalign`、`choice_button_tile`、選項預設／懸停文字色",
            "建議開啟中欄 **懸停（Hover）** 狀態預覽，確認懸停文字與 `choice_hover_background.png` 的對比度；長句選項請讓 `choice_button_height` 維持 `0`，以便文字自動折行並撐高按鈕。",
          ],
          [
            "**快捷選單 (`quick_menu`)**",
            "`default quick_menu`、`quick_text_size`、`quick_button_text_idle_color`、`quick_button_text_selected_color`、停靠位置預設與單項啟停開關",
            "支援一鍵停靠至 **底部置中 / 底部右側 / 頂部置中 / 頂部右側**；若想做成垂直貼左或貼右的側邊快捷列，可切入「進階與底層程式碼 → 樣式 / 底層樹」，將 `quick_menu` 容器改為 `vbox` 並調整 `xalign`。",
          ],
          [
            "**存讀檔 (`save`)**",
            "`file_slot_cols`、`file_slot_rows`、`slot_button_width`、`slot_button_height`、`slot_spacing`、`page_spacing`、`config.thumbnail_width`、`config.thumbnail_height`、`slot_button_text_size`",
            "預設為 `3 × 2` 共 6 格；**務必讓 `thumbnail_width : thumbnail_height` 維持 16:9 比例**（如 1080p 下設 `384 × 216`，720p 下設 `256 × 144`），避免存檔截圖被壓扁。",
          ],
          [
            "**系統設定 (`preferences`)**",
            "`pref_spacing`、`pref_button_spacing`、`slider_size`、`scrollbar_size`、`bar_size`、`slider_tile` / `scrollbar_tile` / `bar_tile`、`gui.unscrollable`",
            "`gui.unscrollable` 決定清單未超出視口時捲軸的行為：`\"insensitive\"`（變暗佔位）、`\"hide\"`（完全隱藏）或 `None`（常駐顯示）。屬性欄底部亦直連 5 個滑桿／選框的九宮格切圖按鈕。",
          ],
          [
            "**歷史紀錄 (`history`)**",
            "`config.history_length`、`history_height`、`history_spacing`、`history_name_xpos` / `width` / `xalign`、`history_text_xpos` / `width` / `xalign`",
            "最經典的版面配置是左欄角色名靠右對齊（`history_name_xalign = 1.0`），右欄台詞靠左對齊（`history_text_xalign = 0.0`），形成工整的中軸線；長篇劇本可將 `config.history_length` 從 250 提高到 500。",
          ],
          [
            "**確認彈窗 (`confirm`)**",
            "`confirm_button_text_xalign`、`frame_tile`、`gui.frame_borders`（關聯 `gui/frame.png`）與背景遮罩 `gui/overlay/confirm.png`",
            "所有「確定離開」「覆蓋存檔」提示皆共用 `frame.png` 與 `gui.frame_borders`，調整一次即可統一全遊戲確認彈窗的視覺風格。",
          ],
          [
            "**快進 / 通知 (`skip_notify`)**",
            "`skip_ypos`、`notify_ypos`、`notify_text_size`、`gui.skip_frame_borders`、`gui.notify_frame_borders`",
            "如果遊戲頂部有自訂 HUD 狀態列，請將 `skip_ypos` 與 `notify_ypos` 適度下移（例如 `72` 到 `110`），避免快進提示條或「已快速存檔」通知與 HUD 重疊。",
          ],
          [
            "**NVL 全螢幕 (`nvl`)**",
            "`nvl_list_length`、`nvl_height`、`nvl_spacing`、`nvl_name_xpos` / `width`、`nvl_text_xpos` / `width`、`nvl_thought_xpos` / `width`、`nvl_button_xpos`、`gui.nvl_borders`",
            "NVL 模式下畫面會同時呈現多段歷史台詞，`nvl_list_length` 控制最多保留筆數（通常為 6-10 筆），適度加大 `nvl_spacing` 與左右留白可大幅提升長文閱讀舒適度。",
          ],
        ],
      },
      { type: "h3", id: "gui-official-nineslice-box-model-walkthrough", text: "實戰技巧：用盒模型與四態切換精準調校官方介面" },
      {
        type: "steps",
        items: [
          {
            title: "開啟盒模型（Box Model）核對邊界與內距",
            text: "點擊畫布上方工具列的 **盒模型** 按鈕，畫布上會疊加顯示每個官方元素的精確像素框、座標（`X / Y`）與寬高（`W × H px`）。調整 `say` 介面時，一眼就能看出台詞文字區域（`dialogue_width`）是否太貼近畫面右緣，或是名牌框是否與正文第一行產生視覺擠壓。",
          },
          {
            title: "直接在 16:9 畫布上拖曳元素並拉伸邊緣",
            text: "選取對話框、名牌框、台詞文字、分支選項堆疊或主選單導覽區後，既能以滑鼠拖曳位置，也能拉動元素邊緣控制點直接改變 `textbox_height`、`dialogue_width` 或 `choice_button_width`。放開滑鼠瞬間，右側屬性滑桿與底層 `gui.*` 變數即會同步更新。",
          },
          {
            title: "輪流點擊四態按鈕驗收全部互動狀態",
            text: "切換到 **分支選項（Choices）** 與 **存讀檔（Save / Load）** 時，依序點擊頂部的 **預設（Idle）**、**懸停（Hover）**、**選中（Selected）**、**停用（Disabled）**，確認四種狀態下按鈕文字與貼圖底色都具備充足對比度，避免出現深字配深底的隱形按鈕。",
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-menu-builders", text: "二、視覺化導覽選單與快捷選單建構器" },
      {
        type: "p",
        text: "在傳統 Ren'Py 開發中，想替主選單加上「CG 畫廊」或「成就系統」入口，或是把主選單從直排改成橫排底部導覽，往往得手動修改 `screens.rpy` 裡的 `screen navigation()` 與 `screen quick_menu()`。在一體化 GUI 設計器中，這兩大官方選單已升級為完全視覺化的清單建構器。",
      },
      { type: "h3", id: "gui-official-nineslice-nav-builder", text: "1. 客製化主選單與遊戲內導覽（screen navigation）" },
      {
        type: "ul",
        items: [
          "**進入方式**：在左側選擇 **主選單（Main Menu）**，再點擊畫布上的導覽按鈕群組（`main_nav`），右側屬性面板頂部便會出現 **主選單導覽按鈕 (screen navigation)** 建構器。",
          "**橫直排一鍵切換**：於 `Layout` 下拉選單選擇 `Vertical (vbox)`（經典直排側邊欄）或 `Horizontal (hbox)`（橫向底欄／頂欄），並調整 `yalign` 控制垂直落點。",
          "**精細控制顯示範圍**：每顆按鈕都提供三種可見模式：`Both`（主選單與遊戲內選單皆顯示）、`Main`（僅主選單顯示，編譯為 `if main_menu:`）、`Game`（僅遊戲暫停選單顯示，編譯為 `if not main_menu:`）。",
          "**增刪改排並綁定官方 Action**：點擊 **+ 新增按鈕** 即可插入新入口（例如標籤填 `CG 畫廊`，Action 填 `ShowMenu(\"gallery\")`；或標籤填 `成就`，Action 填 `ShowMenu(\"achievements\")`），點 `↑ / ↓` 調整順序，點 `×` 移除不需要的按鈕（例如單線短篇可直接拿掉 `Help` 或 `History`）。",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-quick-builder", text: "2. 客製化局內快捷列（screen quick_menu）" },
      {
        type: "ul",
        items: [
          "**全域啟停**：透過頂部 `default quick_menu = True` 核取方塊控制遊戲開場是否預設顯示快捷列（劇情特殊演出時仍可在腳本以 `$ quick_menu = False` 暫時隱藏）。",
          "**4 組一鍵停靠位置**：`Position` 下拉選單提供 `Bottom Center`（底部置中）、`Bottom Right`（底部右側）、`Top Center`（頂部置中）、`Top Right`（頂部右側），自動產生對應的 `style quick_menu` `xalign`/`yalign`。",
          "**單項開關與擴充按鈕**：內建 `Back`、`History`、`Skip`、`Auto`、`Save`、`Q.Save`、`Q.Load`、`Prefs` 共 8 個標準按鈕，取消左側勾選即可隱藏該項而不遺失設定；也可點擊 **+ 新增按鈕** 塞入自訂功能（例如開啟好感度介面 `ShowMenu(\"character_profile\")`）。",
        ],
      },
      {
        type: "split",
        actionTitle: "導覽選單與快捷列視覺化設定",
        codeTitle: "編譯輸出至 02_ve_gui.rpy 的標準 Screen 程式碼",
        actionText: "在主選單導覽新增「CG 畫廊」並切換為 `vbox`（`yalign 0.5`），同時將快捷列位置設為 `Bottom Right` 並關閉 `Q.Load`：",
        actionItems: [
          "主選單導覽：保留 `Start`（僅 `Main`）、`Save`（僅 `Game`）、`Load`（`Both`），新增 `CG 畫廊`（`Both`，Action 為 `ShowMenu(\"gallery\")`）。",
          "快捷選單：維持 `default quick_menu = True`，`Position` 選 `Bottom Right`，取消勾選 `Q.Load`。",
        ],
        code: `init offset = -1

style quick_menu:
    xalign 0.98
    yalign 1.0

screen navigation():
    vbox:
        style_prefix "navigation"
        xpos gui.navigation_xpos
        yalign 0.5
        spacing gui.navigation_spacing

        if main_menu:
            textbutton _("Start") action Start()
        if not main_menu:
            textbutton _("Save") action ShowMenu("save")
        textbutton _("Load") action ShowMenu("load")
        textbutton _("CG 畫廊") action ShowMenu("gallery")
        textbutton _("Preferences") action ShowMenu("preferences")
        textbutton _("Quit") action Quit(confirm=not main_menu)

screen quick_menu():
    zorder 100
    if quick_menu:
        hbox:
            style "quick_menu"
            style_prefix "quick"
            textbutton _("Back") action Rollback()
            textbutton _("History") action ShowMenu("history")
            textbutton _("Skip") action Skip()
            textbutton _("Auto") action Preference("auto-forward", "toggle")
            textbutton _("Save") action ShowMenu("save")
            textbutton _("Q.Save") action QuickSave()
            textbutton _("Prefs") action ShowMenu("preferences")

init offset = 0

default quick_menu = True`,
      },
      { type: "h2", id: "gui-official-nineslice-artwork-31", text: "三、31 個官方貼圖槽位全景（含 presplash.png）" },
      {
        type: "p",
        text: "切換至右側 **貼圖庫（Artwork）** 分頁，編輯器已將 Ren'Py 官方全部 **31 個**內建介面圖片路徑依使用情境歸納為 4 大分類。每張槽位卡片皆即時顯示目前縮圖、正確路徑與一鍵 **替換** 按鈕；凡是支援九宮格拉伸的槽位，還會並排顯示 **九宮格** 切圖入口。",
      },
      {
        type: "tabs",
        id: "artwork-31-tabs",
        tabs: [
          {
            label: "背景遮罩（7）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名稱", "game/ 相對路徑", "用途與美術規範"],
                rows: [
                  ["主選單背景", "`gui/main_menu.png`", "進入遊戲標題畫面時的底圖，建議與 `gui.init` 解析度完全一致（如 1920×1080）。"],
                  ["遊戲選單背景", "`gui/game_menu.png`", "存讀檔、系統設定、歷史紀錄、關於等二級選單的通用底層背景。"],
                  ["主選單暗角遮罩", "`gui/overlay/main_menu.png`", "疊在主選單導覽列背後的漸層暗條，用來提升左側按鈕文字的可讀性。"],
                  ["遊戲選單遮罩", "`gui/overlay/game_menu.png`", "疊在二級選單背景之上的半透明底罩，讓存檔槽與設定文字清晰突出。"],
                  ["確認框背景遮罩", "`gui/overlay/confirm.png`", "彈出確認對話框時鋪滿全螢幕的半透明壓暗遮罩。"],
                  ["視窗工作列圖示", "`gui/window_icon.png`", "作業系統工作列與視窗左上角圖示，建議使用正方形 PNG（如 256×256）。"],
                  ["啟動預載圖", "`presplash.png`", "注意它直接位於 `game/presplash.png` 而非 `gui/` 子目錄！引擎剛啟動、尚未進入主選單時的瞬時啟動畫面，支援帶透明通道的異形 Logo。"],
                ],
              },
            ],
          },
          {
            label: "對話彈窗（6）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名稱", "game/ 相對路徑", "關聯九宮格變數"],
                rows: [
                  ["對話框底圖", "`gui/textbox.png`", "（依全寬貼圖直接定位，無 Borders）"],
                  ["角色名框", "`gui/namebox.png`", "`gui.namebox_borders` · `gui.namebox_tile`"],
                  ["通用／確認彈窗框", "`gui/frame.png`", "`gui.frame_borders` · `gui.frame_tile`"],
                  ["快進指示框", "`gui/skip.png`", "`gui.skip_frame_borders`"],
                  ["系統通知條", "`gui/notify.png`", "`gui.notify_frame_borders`"],
                  ["NVL 全螢幕底圖", "`gui/nvl.png`", "`gui.nvl_borders`"],
                ],
              },
            ],
          },
          {
            label: "按鈕選框（10）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名稱", "game/ 相對路徑", "關聯九宮格變數"],
                rows: [
                  ["選項預設 / 懸停底圖", "`gui/button/choice_idle_background.png`、`choice_hover_background.png`", "`gui.choice_button_borders` · `gui.choice_button_tile`"],
                  ["存檔槽預設 / 懸停底圖", "`gui/button/slot_idle_background.png`、`slot_hover_background.png`", "`gui.slot_button_borders`"],
                  ["通用按鈕預設 / 懸停底圖", "`gui/button/idle_background.png`、`hover_background.png`", "`gui.button_borders` · `gui.button_tile`"],
                  ["核取方塊未選 / 選中圖示", "`gui/button/check_foreground.png`、`check_selected_foreground.png`", "`gui.check_button_borders`"],
                  ["選項按鈕未選 / 選中圖示", "`gui/button/radio_foreground.png`、`radio_selected_foreground.png`", "`gui.radio_button_borders`"],
                ],
              },
            ],
          },
          {
            label: "滑桿捲軸（8）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名稱", "game/ 相對路徑", "關聯九宮格變數"],
                rows: [
                  ["滑桿預設 / 懸停槽", "`gui/slider/horizontal_idle_bar.png`、`horizontal_hover_bar.png`", "`gui.slider_borders` · `gui.slider_tile`"],
                  ["滑桿預設 / 懸停手柄", "`gui/slider/horizontal_idle_thumb.png`、`horizontal_hover_thumb.png`", "（手柄依原像素尺寸繪製）"],
                  ["垂直捲軸軌道 / 手柄", "`gui/scrollbar/vertical_idle_bar.png`、`vertical_idle_thumb.png`", "`gui.vscrollbar_borders` · `gui.scrollbar_tile`"],
                  ["進度條已填充 / 未填充", "`gui/bar/left.png`、`gui/bar/right.png`", "`gui.bar_borders` · `gui.bar_tile`"],
                ],
              },
            ],
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-borders", text: "四、徹底掌握視覺化九宮格 Borders(...) 切圖器" },
      {
        type: "p",
        text: "當你換上自己繪製的歐式花紋名牌框、像素風選項框或圓角毛玻璃確認框時，若直接把小圖拉成寬橫條或高面板，四個圓角就會被拉成難看的橢圓，花邊線條也會粗細失衡。Ren'Py 透過 **九宮格切圖物件 `Borders(...)`** 解決這個問題，而視覺編輯器的視覺化切圖器能讓你不必盲猜像素座標。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-nine-slice.png",
        alt: "視覺化九宮格 Borders 切圖工具與三形態拉伸預覽",
        caption: "圖 12-1：九宮格 Borders 切圖工具。在左側直接拖曳四條切割線鎖定四角，依需求展開 8 參數自訂內距與 tile=True 平鋪模式，右側即時檢驗寬幅橫條、直向面板與緊湊按鈕三種極限形態。",
      },
      { type: "h3", id: "gui-official-nineslice-4arg-vs-8arg", text: "1. 4 參數 vs 8 參數 Borders（含負值內距妙用）" },
      {
        type: "ul",
        items: [
          "**基礎 4 參數形式：`Borders(left, top, right, bottom)`**：四個數字分別代表從左、上、右、下邊緣向內切入的像素數。切線外側的 **4 個角塊嚴格鎖定 1:1 渲染絕不變形**；上下邊緣僅做水平拉伸，左右邊緣僅做垂直拉伸，中心區塊則雙向填充。同時，這四個數值預設也會作為按鈕／視窗內部文字的留白內距。",
          "**進階 8 參數形式：`Borders(l, t, r, b, pl, pt, pr, pb)`**：勾選 **啟用自訂內距（8 參數 Borders）** 後會展開後四位 `Pad L / Pad T / Pad R / Pad B`。前四位專責切割保護花邊與陰影，後四位則獨立控制內容文字距離外邊緣的真實留白。",
          "**負值內距的實戰情境**：假設你的彈窗底圖四周帶有 `24px` 寬的半透明外發光陰影與裝飾角花，前四位切線必須設為 `32, 32, 32, 32` 才能避免角花變形；但你不希望內部文字也跟著縮進 `32px` 顯得過於空曠，甚至希望標題圖示稍微壓到發光邊界上。此時只要啟用 8 參數模式，把後四位設為較小的正值（如 `14, 10, 14, 10`）甚至負值（如 `-6, -4, -6, -4`），就能讓內容優雅貼合內框而不破壞外圍陰影切線。",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-tile-and-preview", text: "2. 平鋪模式（tile=True）與三形態壓力測試" },
      {
        type: "ul",
        items: [
          "**何時勾選 `tile=True`**：如果邊框貼圖是 **像素藝術點陣、重複蕾絲花紋、金屬鉚釘或斜紋裝飾**，預設拉伸（`tile=False`）會把圖案拉成模糊色帶；勾選 **平鋪邊緣與中心而非拉伸 (`tile=True`)** 後，Ren'Py 會將四條邊與中心紋理整齊重複拼貼，維持像素銳利。反之，若邊框邊緣是平滑漸層或純色半透明玻璃，請維持取消勾選（`tile=False`）以免出現拼接接縫。",
          "**三形態即時壓力測試預覽**：切圖器右側會同步渲染三種最容易暴露切圖破綻的目標尺寸：**寬幅橫條（Wide Banner，模擬長分支選項）**、**直向面板（Tall Panel，模擬選單側邊欄）**、**緊湊按鈕（Compact Button，模擬短文字確認鍵）**。拖曳切線時緊盯這三塊預覽，確認四角圓弧自然、邊框線條粗細一致、文字既不壓線也不擁擠，再點擊 **套用 Borders**。",
        ],
      },
      {
        type: "split",
        actionTitle: "在九宮格切圖器中設定花紋彈窗框",
        codeTitle: "寫入 02_ve_gui.rpy 的標準 Borders 程式碼",
        actionText: "在貼圖庫中點擊 `gui/frame.png` 卡片的 **九宮格** 按鈕，完成以下調整並點擊 **套用 Borders**：",
        actionItems: [
          "拖曳四條切線至 `Left=28, Top=28, Right=28, Bottom=28`，剛好包覆四角雕花與圓角。",
          "勾選 **啟用自訂內距（8 參數 Borders）**，填入 `Pad L=16, Pad T=12, Pad R=16, Pad B=12` 讓彈窗正文更舒展。",
          "勾選 **平鋪邊緣與中心而非拉伸 (tile=True)**，在右側三形態預覽確認花邊無拉伸變形後套用。",
        ],
        code: `init offset = -2

# 前 4 位鎖定 28px 雕花四角，後 4 位獨立設定文字內距
define gui.frame_borders = Borders(28, 28, 28, 28, 16, 12, 16, 12)
define gui.frame_tile = True`,
      },
      { type: "h2", id: "gui-official-nineslice-faq", text: "五、官方介面與九宮格常見問題" },
      {
        type: "faq",
        items: [
          {
            q: "為什麼拖曳九宮格切線時，數值會被限制在圖片寬高的一半以內？",
            a: "這是切圖器的安全保護機制（`clampNineSliceBorders`）。如果左切線加右切線超過圖片總寬，中間可拉伸區域的寬度就會變成 0 或負數，導致 Ren'Py 渲染異常。若圓角確實非常大，請先將原始 PNG 邊框圖的中心區域畫寬一些再重新匯入。",
          },
          {
            q: "修改了 `screen navigation` 的按鈕後，原版 `screens.rpy` 裡的舊導覽會重複出現嗎？",
            a: "不會。匯出後的 `game/ve_generated/02_ve_gui.rpy` 在 `init offset = -1` 階段依字母順序較後載入，同名的 `screen navigation()` 與 `screen quick_menu()` 會自動接管並覆寫原版定義。",
          },
          {
            q: "為什麼我替換了 `presplash.png` 卻在遊戲啟動時一閃而過，甚至幾乎沒看見？",
            a: "在本機 SSD 上小型專案的載入速度極快，`presplash.png` 可能只停留數十毫秒。若想展示品牌 Logo 動畫或停留 2 秒以上的片頭畫面，請改用第 10 章介紹的 `splashscreen` 啟動標籤演出流程。",
          },
        ],
      },
    ],
  },
  {
    id: "gui-custom-screens",
    navTitle: "13. 自由拼裝自訂 Screen 實戰",
    title: "自由拼裝自訂 Screen：6 套範本與 15 種控制項實戰",
    lead: "除了改造官方介面，養成、RPG、懸疑推理解謎與戀愛模擬遊戲往往還需要專屬 HUD 狀態列、角色資料好感度卡、多宮格物品欄或章節轉場橫幅。本章帶你善用 6 套通過 Lint 驗證的範本與 15 種官方控制項，在 16:9 畫布上自由拼裝自訂 Screen，理解流式與自由定位的本質差異，並在劇本中一鍵呼叫與實機驗收。",
    blocks: [
      { type: "h2", id: "gui-custom-screens-templates", text: "一、從 6 套 Lint 驗證範本 10 秒起步" },
      {
        type: "p",
        text: "在 GUI 設計器左欄 **自訂介面（Custom Screens）** 標題右側點擊 **+ 範本新建（+ Template）**，即可開啟範本選擇器。全部 6 套內建範本都會產生 100% 標準且通過 Ren'Py Lint 靜態檢查的 Screen Language；重複新建同一範本時，編輯器也會自動遞增命名（例如 `status_hud_2`）以避免名稱衝突。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-templates.png",
        alt: "自訂介面 6 套內建範本選擇器與畫布控制項拼裝",
        caption: "圖 13-1：6 套開箱即用的自訂 Screen 範本。從現成容器結構出發，能大幅減少新手手動搭建 `frame`、`hbox` 與 `vbox` 巢狀版面配置的時間。",
      },
      {
        type: "table",
        headers: ["範本名稱", "預設 Screen 名稱", "模式與層級", "內建結構與跨解析度自適應策略"],
        rows: [
          [
            "**角色狀態列 HUD**",
            "`status_hud`",
            "非模態 · `zorder 50`",
            "錨定左上角（`xpos 32, ypos 28`），外層卡片框內嵌橫向 `hbox`，左側頭像框 + 右側 `vbox`（角色名、好感／血量 `bar`、能量與金幣數值）。適合劇情全程以 `show screen` 常駐顯示。",
          ],
          [
            "**角色資料 / 好感度彈窗**",
            "`character_profile`",
            "模態 `modal True` · `zorder 90`",
            "採用 `xalign 0.5, yalign 0.5` 自動置中，無論 720p 或 1080p 皆完美置中不偏移；左側立繪展示框，右側配置角色名、簡介、好感等級條、空白佔位 `null` 與綁定 `Return()` 的關閉按鈕。",
          ],
          [
            "**多宮格物品欄 / 圖鑑**",
            "`inventory_menu`",
            "模態 `modal True` · `zorder 85`",
            "置中大面板 + 頂部標題與返回按鈕 `hbox` + 3 欄 × 2 列 `grid`（內建 6 個卡片按鈕槽），非常適合背包道具、證物收集或 CG 鑑賞頁。",
          ],
          [
            "**章節標題 / 地點橫幅**",
            "`chapter_banner`",
            "非模態 · `zorder 70`",
            "畫面正中（`xalign 0.5, yalign 0.5`）三段置中直排：章節編號標籤 + 大號主標題 + 日期天氣副標題，適合搭配 `pause` 與 `dissolve` 製作新章開場。",
          ],
          [
            "**底部快捷功能列**",
            "`action_dock`",
            "非模態 · `zorder 60`",
            "使用 `xalign 0.5, yalign 0.96` 懸浮貼合底邊，內建 `Map`、`Bag`、`Bond`、`Menu` 四個橫向快捷入口按鈕，跨解析度自動保持底部置中。",
          ],
          [
            "**空白畫布**",
            "`custom_screen`",
            "非模態 · `zorder 50`",
            "完全乾淨的空白介面，適合從零自由擺放圖片按鈕、地圖熱點或特殊小遊戲面板。",
          ],
        ],
      },
      { type: "h2", id: "gui-custom-screens-widgets", text: "二、15 種官方 Ren'Py 控制項完整速查" },
      {
        type: "p",
        text: "選取任意自訂介面後，16:9 畫布上方會切換為控制項工具列：10 個高頻控制項直接平鋪顯示，其餘 5 個進階控制項則收納在 **更多 ▾（More）** 下拉選單中。先選取一個容器再點擊工具列控制項，新控制項就會自動作為子元素插入該容器；若未選取容器，則直接插入介面根層級。",
      },
      {
        type: "table",
        headers: ["分類", "控制項類型", "工具列名稱", "核心屬性與典型用途"],
        rows: [
          ["版面容器", "`frame`", "卡片框 (Frame)", "具背景圖／半透明純色與 `padding` 內距的通用視覺面板，彈窗與 HUD 最常用的外殼容器。"],
          ["版面容器", "`window`", "視窗容器 (Window)", "性質類似 `frame`，語意上代表對話或浮層視窗容器，位於「更多 ▾」選單中。"],
          ["版面容器", "`vbox`", "直排 (VBox)", "縱向流式容器，依 `spacing` 自動垂直堆疊子控制項。"],
          ["版面容器", "`hbox`", "橫排 (HBox)", "橫向流式容器，依 `spacing` 自動水平並排子控制項。"],
          ["版面容器", "`grid`", "網格 (Grid)", "等分欄列網格容器，可在右側設定 **欄數 (`gridColumns`)** 與 **列數 (`gridRows`)**，適合背包與 CG 牆。"],
          ["版面容器", "`fixed`", "自由容器 (Fixed)", "自由定位畫布區域，子元素可依獨立 `xpos`/`ypos` 自由重疊疊放，位於「更多 ▾」。"],
          ["版面容器", "`viewport`", "捲動視口 (Viewport)", "固定尺寸的可捲動區域，預設開啟 `scrollbars \"vertical\"` 與 `mousewheel True`，適合長文圖鑑或超多物品欄，位於「更多 ▾」。"],
          ["內容控制項", "`text`", "文字 (Text)", "顯示靜態多語系文案 `_(\"...\")` 或勾選「依 Ren'Py 表達式解析」動態插值變數（如 `\"體力：[energy]/100\"`）。"],
          ["互動控制項", "`textbutton`", "按鈕 (Button)", "具背景、內距與文字的可點擊按鈕，於右側直接綁定點擊 `Action`。"],
          ["互動控制項", "`imagebutton`", "圖按鈕 (ImgBtn)", "以預設圖 (`idle`) 與懸停圖 (`hover`) 構成的圖片按鈕，適合大地圖地點圖示與精美美術按鈕。"],
          ["內容控制項", "`add`", "圖片 (Image)", "直接放置 `game/` 中任意 PNG／WebP 貼圖、角色頭像或裝飾花邊，支援下拉選取專案圖片。"],
          ["數值控制項", "`bar`", "進度條 (Bar)", "水平血條／好感條／經驗條，支援 `StaticValue(78, 100)` 或綁定真實變數的 `AnimatedValue(...)`。"],
          ["數值控制項", "`vbar`", "縱向條 (VBar)", "垂直方向進度條（如蓄力槽、溫度計、好感直條），位於「更多 ▾」。"],
          ["互動控制項", "`input`", "輸入框 (Input)", "讓玩家輸入自訂主角姓名或密碼鎖，支援設定最大字元長度 `length`。"],
          ["排版輔助", "`null`", "空白佔位 (Spacer)", "不可見的固定 `width`/`height` 彈性留白區塊，用來在 `vbox`/`hbox` 中撐開間距，位於「更多 ▾」。"],
        ],
      },
      { type: "h2", id: "gui-custom-screens-flow-vs-free", text: "三、新手必懂：流式容器 vs 自由定位與 <= 1px 對齊機制" },
      {
        type: "p",
        text: "在視覺編輯器拼裝自訂介面時，**區分「流式排布」與「自由定位」是最關鍵的核心概念**。掌握這項機制後，你既能享有自動整齊排版的效率，又能將任何元素精準擺放至像素級目標座標。",
      },
      {
        type: "ul",
        items: [
          "**流式容器（`vbox` / `hbox` / `grid`）保護機制**：當按鈕或文字位於 `vbox`、`hbox` 或 `grid` 容器內且未手動填入 `xpos`/`ypos` 時，右側屬性面板頂部會亮出 **「流式排布中（位於 xxx 內）」** 徽章，同時 `X (xpos)` 與 `Y (ypos)` 輸入框處於自動託管狀態。此時直接拖曳該控制項不會強行寫入絕對座標破壞整列版面配置，而是提示你透過 **上移 ↑ / 下移 ↓** 調整它在容器中的順序。",
          "**一鍵雙向切換自由定位**：若你確實想把容器內的某個子元素拉出來自由微調，點擊屬性欄或右鍵選單中的 **「轉為自由定位」（Switch to Free Position）** 即可鎖定其目前視覺座標並開放自由拖曳；若想恢復自動對齊，再點擊 **「回歸流式排布」（Back to Flow Layout）** 即可一鍵清零絕對座標並回到流式佇列。",
          "**拖曳自動剝離衝突對齊屬性，達成 <= 1px 實機一致**：許多範本的根卡片最初帶有 `xalign 0.5` 與 `yalign 0.5`（置中對齊）。在 Ren'Py 裡，若同時保留 `xalign 0.5` 又寫入 `xpos 200`，錨點偏移會造成實機畫面與畫布嚴重錯位！因此每當你在畫布上拖曳自由定位控制項時，編輯器都會先讀取它當下的真實渲染像素，再自動剝離所有衝突屬性（`xalign`、`yalign`、`align`、`xanchor`、`yanchor`、`anchor`、`pos`、`xcenter`、`ycenter`、`xoffset`、`yoffset`、`offset`），僅寫入乾淨的整數 `xpos` / `ypos`，讓畫布位置與 `renpy.exe` 實機運行結果保持 `<= 1px` 一致。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "維持置中彈窗自適應的小技巧",
        text: "像角色資料卡或物品欄這類需要置中顯示的彈窗，如果不想讓 `xalign 0.5 / yalign 0.5` 變成固定像素 `xpos/ypos`，請直接修改右側屬性面板中的 **寬度 (`xsize`)** 與 **高度 (`ysize`)**，不要在畫布上拖動外層根卡片。如此一來，彈窗既能調整大小，也能在不同解析度下持續維持絕對置中。",
      },
      { type: "h2", id: "gui-custom-screens-editing-actions", text: "四、畫布高效互動、點擊行為建構器與快捷鍵" },
      { type: "h3", id: "gui-custom-screens-canvas-ux", text: "1. 原地改字、磁吸參考線與 4 種順手刪除方式" },
      {
        type: "ul",
        items: [
          "**雙擊原地改字**：在 16:9 畫布上直接以滑鼠 **雙擊** 任意 `text` 或 `textbutton`，文字區會立即轉為輸入框，輸入完畢按 [[Enter]] 確認、按 [[Esc]] 取消，並自動保留在地化 `_(\"...\")` 格式或表達式模式。",
          "**磁吸（Snap）中心參考線**：保持畫布頂部 **磁吸** 開關開啟時，拖曳自由定位控制項接近畫布水平中線或垂直中線 `±10px` 範圍內會自動吸附並亮出醒目輔助線；其餘位置預設依 `4px` 像素格線吸附，輕鬆對齊整齊邊線。",
          "**4 種控制項刪除方式**：① 選取控制項後直接按鍵盤 [[Delete]] 或 [[Backspace]]；② 點擊選取框頂部懸浮操作列中的紅色刪除按鈕；③ 在畫布控制項或左欄圖層樹上點擊滑鼠右鍵，選擇 **刪除此控制項**；④ 點擊右側屬性面板底部的紅色 **刪除此控制項 (Del)** 按鈕。",
          "**獨立復原重做與快速複製**：每個自訂 Screen 皆維護獨立的歷史紀錄堆疊，隨時按 [[Ctrl+Z]] 復原、[[Ctrl+Y]] 重做；選取任意控制項（即使是巢狀包含多層子控制項的整張卡片容器）按 [[Ctrl+D]] 即可一鍵完整深層複製一份副本。",
        ],
      },
      { type: "h3", id: "gui-custom-screens-actions", text: "2. 視覺化點擊行為（Action）建構器" },
      {
        type: "p",
        text: "選取 `textbutton` 或 `imagebutton` 後，在右側 **點擊行為 (Action)** 群組中選擇動作類型並填寫參數，即可產生標準 Ren'Py 互動邏輯；若需要同時觸發多個聯動動作或使用 `Show`/`Hide`/`Notify`，切換至 **自訂表達式（Raw Action）** 即可直接輸入任意官方 Action 或動作清單：",
      },
      {
        type: "table",
        headers: ["動作類型 / 寫法", "參數範例", "產生效果與典型用途"],
        rows: [
          ["**關閉 / 返回 `Return()`**", "（無須參數，亦可填回傳值）", "關閉透過 `call screen` 喚出的模態彈窗，並將流程交還劇本。"],
          ["**開啟選單 `ShowMenu`**", "`\"preferences\"` / `\"save\"`", "切入系統設定、存讀檔或自訂選單介面。"],
          ["**跳轉標籤 `Jump`**", "`\"chapter_2\"`", "點擊後立即跳轉至指定劇情 `label`（適合大地圖選關按鈕）。"],
          ["**設定變數 `SetVariable`**", "`\"affection\", affection + 10`", "直接修改劇情變數的數值或字串狀態。"],
          ["**切換開關 `ToggleVariable`**", "`\"show_hints\"`", "在 `True` 與 `False` 之間切換布林開關。"],
          ["**呼叫函式 `Function`**", "`renpy.notify, \"已領取獎勵\"`", "執行任意 Python 函式，預設範本常用來快速彈出系統通知條。"],
          ["**自訂表達式（Raw Action）**", "`Show(\"character_profile\")` / `Hide(\"status_hud\")` / `Notify(\"獲得鑰匙\")`", "在下拉選單選擇 **自訂表達式…** 後，自由撰寫 `Show(\"...\")`、`Hide(\"...\")`、`Notify(\"...\")` 或組合清單 `[SetVariable(\"gold\", gold - 50), Notify(\"購買成功\"), Hide(\"shop_panel\")]`。"],
        ],
      },
      { type: "h2", id: "gui-custom-screens-preview-story", text: "五、實機即時預覽與在劇本中呼叫自訂介面" },
      {
        type: "p",
        text: "製作好自訂 Screen 後，建議立刻走完「**實機預覽驗收 → 匯出 GUI .rpy → 主工作台 Screen 節點呼叫**」的完整流程，確認介面既美觀又能與劇情變數正確聯動。",
      },
      {
        type: "steps",
        items: [
          {
            title: "綁定真實劇情變數（以好感度為例）",
            text: "在 `status_hud` 範本中，選取 `Affection Bar` 進度條，把右側 **數值綁定 (Value)** 從示範用的 `StaticValue(78, 100)` 改為 `StaticValue(affection, 100)`（若希望數值變化帶有滑順動畫，則改填 `AnimatedValue(value=affection, range=100, delay=0.4)`）；再雙擊數值文字，勾選 **依 Ren'Py 表達式解析** 並填入 `_(\"好感度：[affection]/100   金幣：[gold]\")`。",
          },
          {
            title: "點擊「實機預覽介面」直接以 renpy.exe 驗收",
            text: "點擊 GUI 設計器右上角的 **實機預覽介面（Preview in Ren'Py）**。編輯器會自動產生暫時入口標籤 `_ve_gui_preview` 並啟動真實 `renpy.exe`，直接執行 `call screen <你的介面名稱>`（若是 10 大官方介面，則自動建構真實對話、分支選單或確認框情境）。你可以直接在實機視窗裡測試按鈕懸停、字型清晰度與點擊反應。",
          },
          {
            title: "點擊「匯出 GUI .rpy」寫入專案",
            text: "驗收無誤後點擊 **匯出 GUI .rpy**，編輯器會把所有全域主題、官方介面修改與自訂 Screen 一併寫入 `game/ve_generated/02_ve_gui.rpy`（你也可以隨時展開右側屬性欄底部的 **Ren'Py Screen 程式碼** 摺疊區塊檢視即時編譯出的原始碼）。",
          },
          {
            title: "在主工作台透過 Screen 節點喚出與隱藏",
            text: "切換回主工作台節點畫布，新增 **介面（Screen）** 節點：常駐型 HUD（如 `status_hud`、`action_dock`）選擇 **顯示介面 (`show screen`)**，劇情會繼續往下推進，需要收起時再放一個 **隱藏介面 (`hide screen`)**；阻塞型彈窗（如 `character_profile`、`inventory_menu`）則選擇 **呼叫介面 (`call screen`)**，劇情會暫停等待玩家點擊帶有 `Return()` 的關閉按鈕後再自動繼續。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "新建角色資料彈窗並在劇情中整合測試呼叫",
        codeTitle: "02_ve_gui.rpy 定義 + 01_ve_story.rpy 劇情呼叫",
        actionText: "在 GUI 設計器使用範本新建 `character_profile` 並匯出，接著到主工作台以 `Screen` 節點先展示常駐 HUD，再於關鍵節點彈出資料卡：",
        actionItems: [
          "GUI 設計器：新建 `character_profile` 彈窗與 `status_hud` 狀態列，將進度條綁定至 `affection` 變數，確認關閉按鈕的 Action 為 `Return()`。",
          "GUI 設計器：點擊 **實機預覽介面** 實測無誤後，點擊 **匯出 GUI .rpy**。",
          "主工作台：在開場新增 `Screen (show)` 節點填入 `status_hud`，對話後新增 `Screen (call)` 節點填入 `character_profile`，切換場景前再以 `Screen (hide)` 收起 `status_hud`。",
        ],
        code: `# === game/ve_generated/02_ve_gui.rpy (init offset = -1) ===
screen character_profile():
    modal True
    zorder 90
    frame:
        xalign 0.5
        yalign 0.5
        xsize 840
        ysize 500
        padding (28, 24)
        background "#101521f0"
        hbox:
            spacing 26
            frame:
                xsize 260
                ysize 440
                padding (12, 12)
                background "#1d2638e6"
                add "images/eileen_portrait.png" xalign 0.5 yalign 0.5
            vbox:
                spacing 14
                text _("艾琳") size 38 color "#f26d5b"
                text _("學生會副會長，熱愛觀星與古典推理小說。") xsize 480 size 21 color "#e2e8f0"
                text _("目前好感度：[affection] / 100") size 20 color "#94a3b8"
                bar value StaticValue(affection, 100) xsize 440 ysize 22
                null height 24
                textbutton _("關閉") action Return() padding (28, 10) background "#263248f0"

# === game/ve_generated/01_ve_story.rpy (劇本呼叫片段) ===
label start:
    $ affection = 82
    show screen status_hud
    e "左上角現在已經常駐顯示我們的狀態列了，接下來查看一下角色資料卡吧。"
    call screen character_profile
    e "資料卡關閉後，劇情會從這裡無縫繼續。"
    hide screen status_hud
    return`,
      },
      { type: "h2", id: "gui-custom-screens-faq", text: "六、自訂 Screen 實戰常見問題" },
      {
        type: "faq",
        items: [
          {
            q: "`show screen` 和 `call screen` 到底該怎麼選？",
            a: "記住一條黃金法則：**不影響玩家繼續點擊對話框閱讀劇情的懸浮層（狀態列 HUD、章節橫幅、底部快捷列）請用 `show screen`**，不用時記得呼叫 `hide screen`；**需要暫停劇情、等玩家操作完畢才繼續的模態彈窗（角色資料卡、物品欄、密碼輸入、小遊戲）請用 `call screen`**，並確保介面內至少有一顆按鈕綁定了 `Return()`。",
          },
          {
            q: "開啟自己做的 `modal True` 彈窗後，點哪裡都關不掉、整個遊戲卡住了怎麼辦？",
            a: "當 Screen 開啟 `modal True` 時，它會攔截底層對話框的所有滑鼠點擊。如果你刪掉了預設的關閉按鈕，玩家就會無法離開該介面。請務必在模態介面中保留至少一顆綁定 `action Return()` 的關閉按鈕，或是替 `show screen` 喚出的非模態彈窗綁上 `action Hide(\"介面名稱\")`。",
          },
          {
            q: "在 `status_hud` 裡使用 `StaticValue(affection, 100)` 時出現 `NameError: name 'affection' is not defined` 錯誤怎麼解決？",
            a: "請先在主工作台的 **變數管理** 面板中宣告 `default affection = 0`（詳見第 6 章）。由於 `default` 會在開新遊戲與讀取舊存檔時自動補齊初始值，能徹底避免介面渲染讀取變數時拋出 `NameError`。",
          },
        ],
      },
    ],
  }
);
