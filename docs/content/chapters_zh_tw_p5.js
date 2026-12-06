window.MANUAL_CHAPTERS["zh-TW"].push(
  {
    id: "export-i18n",
    navTitle: "14. 匯出架構、手寫共存與多語發行",
    title: "匯出檔案架構、手寫 .rpy 共存與多語言本地化",
    lead: "Ren'Py Visual Editor 堅持視覺化優先、程式碼原生（Visual-First, Code-Native）原則：所有畫布節點、舞台演出與 GUI 介面都會無鎖定地編譯為乾淨的標準 Ren'Py 8.5.2 `.rpy` 腳本。本章拆解多檔案匯出架構、三階段 `init offset` 載入機制、與手寫 `.rpy` / Python 模組的混合協作規範，以及多語言翻譯發行全流程。",
    blocks: [
      {
        type: "h2",
        id: "export-i18n-multifile-anatomy",
        text: "多檔案匯出架構全解（game/ve_generated/）",
      },
      {
        type: "p",
        text: "從 v0.7 起，Visual Editor 預設採用**多檔案隔離匯出架構**。你的視覺化專案狀態唯一儲存在專案根目錄的 `visual_editor/project.json`（Schema v2）中；當你點擊頂部工具列的 **匯出為 .rpy**、**檢查腳本** 或 **試玩** 時，編輯器會將全部劇本與介面編譯輸出至受管目錄 `game/ve_generated/`，並透過數字前綴精確控制 Ren'Py 的腳本掃描與初始化順序。",
      },
      {
        type: "table",
        headers: ["產出檔案路徑", "核心職責與包含內容", "推薦用途與協作價值"],
        rows: [
          [
            "`game/ve_generated/00_ve_settings.rpy`",
            "專案全域 `default` 變數、跨周目 `default persistent.*` 變數、基礎專案設定、音訊與按鍵對應配置。",
            "集中宣告全域狀態，確保所有後續腳本與手寫模組都能安全讀取變數預設值。",
          ],
          [
            "`game/ve_generated/01_ve_definitions.rpy`",
            "`image` / `layeredimage` / `Live2D` 圖片定義、`define` 角色（含 `kind=nvl`、`kind=bubble`、`retain=True`）、可重複使用的 `transform` 動畫、音訊巨集與成就註冊。",
            "統一管理全專案的角色、美術與動效資產，結構清晰易讀。",
          ],
          [
            "`game/ve_generated/02_ve_gui.rpy`",
            "整合 GUI 設計器匯出的 `gui.init`、配色字級變數、自訂 `style`、10 大官方介面與自訂 `screen`、游標、著色器、音樂室與畫廊。",
            "依 `init offset = -2 / -1 / 0` 嚴格分段，既能覆寫主題樣式，又不破壞原生專案結構。",
          ],
          [
            "`game/ve_generated/10_ve_story_start.rpy`",
            "主入口 `label start:` 劇情圖編譯結果（若啟用了開場動畫，還會獨立輸出 `10_ve_story_splashscreen.rpy`）。",
            "遊戲主線入口腳本，每條節點語句前自動附帶 `# @ve:node=...` 錨點，供 Lint 精準定位。",
          ],
          [
            "`game/ve_generated/10_ve_story_<label>.rpy`",
            "每一個子標籤圖會依標籤名稱單獨匯出成一個檔案（例如 `10_ve_story_chapter_2.rpy`、`10_ve_story_ending_true.rpy`）。",
            "按章節與結局實體拆分，Git 提交差異（diff）極小，團隊多人分章編輯幾乎不衝突。",
          ],
          [
            "`game/ve_generated/.ve_manifest.json`",
            "受管檔案清單中繼資料（記錄 `schemaVersion: 2`、`layout: \"multi_file\"` 以及本次產出的所有受管相對路徑）。",
            "供本機橋接服務執行增量比對與陳舊檔案自動清理，避免殘留失效腳本。",
          ],
        ],
      },
      {
        type: "h3",
        id: "export-i18n-stale-cleanup",
        text: "重新命名或刪除標籤後的陳舊檔案自動清理",
      },
      {
        type: "p",
        text: "在純手寫 Ren'Py 專案中，刪除或重新命名腳本檔案後如果忘了順手清除對應的 `.rpyc` 編譯快取，引擎啟動時常會出現幽靈標籤重複定義或舊劇情仍在執行的怪異現象。Visual Editor 透過 `.ve_manifest.json` 徹底根除了這項隱患：",
      },
      {
        type: "ul",
        items: [
          "**自動計算差集並清理**：每次多檔案匯出時，橋接服務都會讀取上次寫入的 `.ve_manifest.json`，將不再存在於本次匯出清單中的受管 `.rpy` 檔案及其同名 `.rpyc` 快取一併安全刪除。",
          "**嚴格限定作用邊界**：自動清理僅作用於 `.ve_manifest.json` 曾登記且位於 `game/ve_generated/` 目錄內的受管檔案，絕不會誤觸你在 `game/` 根目錄或自訂子目錄撰寫的手寫腳本。",
          "**舊版單檔案平滑遷移**：若舊專案先前採用單檔案 `game/generated_visual_editor.rpy`，首次切換至多檔案匯出時，系統會先在 `visual_editor/backups/layout_switch_*` 下自動備份舊檔，再移除舊單檔案與 `.rpyc` 快取，杜絕標籤重名衝突。",
        ],
      },
      {
        type: "code",
        lang: "json",
        code: `{
  "schemaVersion": 2,
  "layout": "multi_file",
  "files": [
    "00_ve_settings.rpy",
    "01_ve_definitions.rpy",
    "02_ve_gui.rpy",
    "10_ve_story_splashscreen.rpy",
    "10_ve_story_start.rpy",
    "10_ve_story_chapter_1.rpy"
  ]
}`,
      },
      {
        type: "callout",
        variant: "warn",
        title: "切勿直接手動修改 game/ve_generated/ 內的檔案",
        text: "`game/ve_generated/` 是純粹的編譯產物目錄。下一次你在 Visual Editor 中點擊 **匯出為 .rpy**、**檢查腳本** 或 **試玩** 時，該目錄下的受管檔案都會由 `visual_editor/project.json` 重新生成並覆寫。任何需要手寫維護的腳本或 Python 程式碼，請一律放在 `game/ve_generated/` 外部。",
      },
      {
        type: "h2",
        id: "export-i18n-init-offset",
        text: "深入 02_ve_gui.rpy：為什麼 init offset = -2 / -1 / 0 至關重要？",
      },
      {
        type: "p",
        text: "Ren'Py 在遊戲啟動時會依 `init` 優先順序由小到大逐一執行初始化語句。官方預設範本中，`game/gui.rpy` 執行於 `init offset = -2`，`game/screens.rpy` 執行於 `init offset = -1`，而常規 `config.*` 與遊戲腳本則執行於 `init offset = 0`。如果視覺化匯出器將 `define gui.accent_color` 留在 `0` 階段，那麼在 `-1` 階段便已求值完畢的 `style` 與 `screen` 就完全讀不到你修改的新配色。",
      },
      {
        type: "p",
        text: "為此，Visual Editor v1.0 匯出 `02_ve_gui.rpy` 時，會嚴格依照 Ren'Py 引擎的初始化時序自動拆分為三個階段：",
      },
      {
        type: "table",
        headers: ["初始化階段", "匯出的核心語句", "為什麼必須在此階段執行"],
        rows: [
          [
            "`init offset = -2`",
            "`gui.init(width, height)`（附帶解析度變更守衛）、全部 `define gui.*` 配色/字級/尺寸/邊框變數、`gui.preference(...)`。",
            "確保在原版 `screens.rpy` 與視覺化樣式（`-1` 階段）求值之前，所有主題色、字型、九宮格邊距與畫布基準解析度皆已生效。",
          ],
          [
            "`init offset = -1`",
            "全部自訂 `style` 宣告，以及 10 大官方介面覆寫與你在 GUI 設計器製作的自訂 `screen`。",
            "此時 `-2` 階段的 `gui.*` 變數皆已就緒，Screen Language 可直接引用最新的色彩、字級與 `Borders(...)` 參數。",
          ],
          [
            "`init offset = 0`",
            "`config.*`、`preferences.*`、自訂 `store` 預設值、Python UI 輔助類別（`Action` / `BarValue` / `InputValue` / `Displayable`）、滑鼠游標、自訂著色器、音樂室與畫廊。",
            "執行於介面註冊完成之後、遊戲主迴圈啟動之前，確保自訂 Python 類別、濾鏡與擴充系統都能安全存取已完成初始化的 GUI 資源。",
          ],
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# This file was generated by Ren'Py Visual Editor.
# --- GUI ---
init offset = -2

init python:
    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1920, 1080):
        gui.init(1920, 1080)

define gui.accent_color = u'#e55442'
define gui.text_font = "fonts/SourceHanSansCN-Regular.otf"
define gui.textbox_height = 278

init offset = -1

style say_label is default:
    bold True
    outlines [ (2, "#111927", 0, 0) ]

screen status_hud():
    tag hud
    modal False
    zorder 50
    frame:
        xpos 36
        ypos 32
        padding (20, 12)
        background Solid("#111927cc")
        hbox:
            spacing 16
            text _("Visual Editor Showcase") size 22 color "#8ab8ff"
            text _("Mood: [showcase_mood]") size 22 color "#dce6f7"

init offset = 0

define config.window = "auto"
default preferences.text_cps = 42`,
      },
      {
        type: "h3",
        id: "export-i18n-zero-lint-gui",
        text: "零 Lint 警告的介面程式碼規範設計",
      },
      {
        type: "p",
        text: "Ren'Py 8.5.2 的 `lint` 對介面語法檢查非常嚴格。Visual Editor 在底層程式碼生成器中內建了三道靜默護欄，確保你匯出的 `02_ve_gui.rpy` 能原生通過嚴格檢查：",
      },
      {
        type: "ul",
        items: [
          "**未接管舊版 GUI 時保留原版 `screen confirm`**：當你僅調整主題配色或新增自訂 HUD，而保留專案原有的 `game/screens.rpy` 時，編輯器不會強行產出重複的 `screen confirm`，避免覆寫原版的離開或覆蓋存檔確認視窗；只有在執行了 **接管舊版 GUI 檔案（Take Over Legacy GUI Files）** 且專案內尚無 `confirm` 或 `yesno_prompt` 時，才會自動補上一份標準備援確認介面。",
          "**嚴格輸出無引號的 `tag menu`**：Ren'Py Screen Language 要求 `tag` 後方的名稱必須是裸識別字（例如 `tag menu`），若誤加引號寫成 `tag \"menu\"` 會引發解析異常。匯出器會自動剝離誤填的引號並清除非法字元。",
          "**所有 Screen 統一帶括號簽章 `screen foo():`**：新版 Ren'Py `lint` 會對省略括號的舊寫法 `screen status_hud:` 發出缺少參數清單的警告。Visual Editor 匯出的每一個無參數或帶參數介面都會規範輸出 `screen status_hud():`，真正達成零警告編譯。",
        ],
      },
      {
        type: "h2",
        id: "export-i18n-coexistence",
        text: "與手寫 .rpy 腳本及 Python 模組優雅共存",
      },
      {
        type: "p",
        text: "對於中大型商業專案而言，最高效的研發模式往往是**視覺化與手寫程式碼混合開發**：80% 的日常對話、支線分歧、立繪調度、ATL 鏡頭演出與常用 UI 交由 Visual Editor 快速完成；而高度客製的養成日程表、回合制戰鬥、小遊戲或第三方 Python 函式庫，則寫在獨立的手寫 `.rpy` 檔案中。兩者共用同一個 Ren'Py Store，無需任何橋接外掛即可無縫互通。",
      },
      {
        type: "ul",
        items: [
          "**實體目錄隔離約定**：建議將所有手寫腳本統一命名為 `game/custom_*.rpy`（例如 `game/custom_shop.rpy`、`game/custom_battle.rpy`）或收攏於 `game/custom/` 目錄，徹底避開 `game/ve_generated/`。",
          "**視覺化節點呼叫手寫邏輯**：在節點畫布中，**Jump** / **Call** 節點可直接填入目標手寫腳本內的 `label` 名稱（例如 `custom_shop_loop`）；**Screen** 節點可直接 `show screen` 或 `call screen` 你手寫的介面；**Python** 節點可直接呼叫手寫 `init python:` 區塊中定義的函式與類別。",
          "**手寫腳本回呼視覺化劇情與變數**：在視覺化 **變數面板** 宣告的 `default gold = 100` 與 `default persistent.saw_showcase_ending = False` 皆為原生 Ren'Py 變數，手寫 `.rpy` 可直接讀取、修改，也可在邏輯結束時 `return` 回到視覺化節點鏈，或直接 `jump ending_rich` 進入視覺化結局圖。",
        ],
      },
      {
        type: "split",
        actionTitle: "視覺化工作台操作（主線劇情）",
        codeTitle: "手寫 game/custom_shop.rpy 與產出劇本協作",
        actionText: "以製作一個由手寫邏輯驅動的道具商店為例，在 Visual Editor 中只需設定 4 個步驟，即可與手寫模組完整串聯：",
        actionItems: [
          "在左側 **變數** 面板新增一般變數 `gold = 120` 與持久化變數 `persistent.unlocked_vip = False`（會匯出至 `00_ve_settings.rpy`）。",
          "在 `start` 標籤中拖入 **Screen** 節點顯示 `status_hud`，接著串接 **Call** 節點，目標標籤填入專案內的手寫標籤 `custom_shop_loop`。",
          "在 Call 節點後方連接 **Condition（條件分支）** 節點，分支條件填入 `gold >= 50 and persistent.unlocked_vip`。",
          "將符合條件的出口連向視覺化子標籤 `vip_afterparty`，不符合的出口連向常規對話節點。",
        ],
        code: `# === 手寫檔案：game/custom_shop.rpy ===
init python:
    def apply_vip_discount(price):
        return int(price * 0.8) if persistent.unlocked_vip else price

label custom_shop_loop:
    # 直接讀取並修改視覺化變數面板定義的 gold 與 persistent.*
    $ cost = apply_vip_discount(60)
    menu:
        "購買紀念徽章（花費 [cost] 金幣，目前餘額 [gold]）" if gold >= cost:
            $ gold -= cost
            $ persistent.unlocked_vip = True
            "店主" "感謝惠顧，你已成為 VIP 會員！"
        "暫時離開商店":
            pass
    # 返回視覺化畫布中 Call 節點的下一個節點
    return

# === 自動產出：game/ve_generated/10_ve_story_start.rpy ===
label start:
    # @ve:node=label_start:n_hud
    show screen status_hud
    # @ve:node=label_start:n_call_shop
    call custom_shop_loop
    # @ve:node=label_start:n_branch
    if gold >= 50 and persistent.unlocked_vip:
        jump vip_afterparty
    else:
        e "下次存夠金幣再來逛逛吧。"`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "進階技巧：接管既有手寫檔案的單一標籤體（Managed Label Body）",
        text: "如果你正在維護一份龐大的既有手寫專案，不希望把特定標籤拆移至 `game/ve_generated/`，也可以在匯入既有標籤後啟用 **接管標籤體** 功能。編輯器會先備份原始檔案，再於目標 `label` 內部插入成對的受管註解標記；之後每次匯出僅重新整理標記區間內的劇情程式碼，標籤外部的手寫註解與結構皆會原封不動保留。",
      },
      {
        type: "h2",
        id: "export-i18n-localization",
        text: "多語言本地化與多語版本發行（Generate Translations）",
      },
      {
        type: "p",
        text: "準備面向 Steam、itch.io 或全球玩家發行繁體中文、英文、日文等多語言版本時，Visual Editor 已替你鋪平 Ren'Py 官方本地化管線。Ren'Py 的翻譯系統分為**劇情對話翻譯**（引擎自動逐句掃描）與**介面/字串翻譯**（必須使用 `_(\"...\")` 標記）兩大類。",
      },
      {
        type: "h3",
        id: "export-i18n-auto-wrap",
        text: "編輯器自動為你完成的 _(\"...\") 翻譯包裝",
      },
      {
        type: "ul",
        items: [
          "**非動態角色顯示名稱自動包裝**：在 **角色面板** 建立角色時，只要未勾選 `dynamic=True`，匯出至 `01_ve_definitions.rpy` 的定義就會自動產出 `define e = Character(_(\"Eileen\"), ...)`。譯者只需在 `strings.rpy` 中翻譯一次角色名，全遊戲對話框、對話紀錄與氣泡中的姓名欄都會同步切換。",
          "**動態角色名稱智慧豁免**：當你為可由玩家自訂姓名的主角勾選 `dynamic=True` 時，角色名稱欄位存放的是 Python 變數名稱（如 `\"player_name\"`），匯出器會自動移除 `_()` 包裝，防止誤將變數識別字送入翻譯。",
          "**文字輸入提示自動包裝**：**Input（玩家輸入）** 節點匯出的 `renpy.input(_(\"請輸入主角名字：\"), ...)` 會自動包裹 `_()`，自動納入字串翻譯表。",
          "**GUI 按鈕與自訂 Screen 文字**：GUI 設計器內建範本與按鈕文字同樣預設輸出 `_(\"...\")` 格式，搭配多語言字型切換即可一鍵本地化整套選單。",
        ],
      },
      {
        type: "h3",
        id: "export-i18n-workflow",
        text: "從匯出到多語切換實機測試的 5 步驟實戰流程",
      },
      {
        type: "steps",
        items: [
          {
            title: "完成劇本匯出並通過 Lint 零錯誤檢查",
            text: "在 Visual Editor 頂部工具列點擊 **匯出為 .rpy**，接著點擊 **檢查腳本**，確認目前的多檔案腳本沒有語法或引用錯誤。唯有能正常編譯的腳本，才能完整擷取所有翻譯項目。",
          },
          {
            title: "在 Ren'Py 啟動器執行 Generate Translations",
            text: "回到 Ren'Py 啟動器，選取你的專案，點擊右側操作欄的 **產生翻譯檔（Generate Translations）**。輸入目標語言目錄名稱（例如 `english`、`japanese`、`tchinese`），勾選 **為翻譯產生空字串**，點擊確認即可產生翻譯骨架。",
          },
          {
            title: "填寫 game/tl/<language>/ 下的翻譯腳本",
            text: "開啟 `game/tl/english/ve_generated/` 目錄，你會發現每個章節的 `10_ve_story_*.rpy` 都已依照原目錄結構鏡像產出。逐條填入雙引號內的譯文；角色名、輸入框提示與選單按鈕則集中在 `game/tl/english/common.rpy` 或新建的 `strings.rpy` 中統一翻譯。",
          },
          {
            title: "設定多語切換按鈕與支援該語系的字型",
            text: "在 GUI 設計器（或 `screens.rpy` 的 `preferences` 介面）加入語言切換按鈕，綁定標準動作 `Language(None)`（還原為原始語言）與 `Language(\"english\")`。若目標語系包含中日韓字元，可在對應語言的 `translate <lang> style default:` 區塊中指定專屬字型。",
          },
          {
            title: "實機切換驗證與文字溢位檢查",
            text: "啟動遊戲開啟設定頁面切換語言，重點檢查較長的英文句子在對話框與選項按鈕中是否正常換行、角色姓名與 `renpy.input` 視窗是否完整替換，並確認譯文中的 `[變數]` 插值與 `{color}` 標籤皆完好無損。",
          },
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 範例 1：game/tl/english/ve_generated/10_ve_story_start.rpy（劇情對白翻譯）
translate english start_a1b2c3d4:
    # e "歡迎來到天台，準備好開始今天的排練了嗎？"
    e "Welcome to the rooftop. Ready to start today's rehearsal?"

# 範例 2：game/tl/english/strings.rpy（由 _("...") 自動擷取的角色名、輸入提示與 UI）
translate english strings:
    old "艾琳"
    new "Eileen"

    old "請輸入你的名字："
    new "Please enter your name:"

    old "返回主選單"
    new "Main Menu"

# 範例 3：在設定介面加入即時語言切換按鈕
vbox:
    style_prefix "radio"
    label _("語言 / Language")
    textbutton "繁體中文" action Language(None)
    textbutton "English" action Language("english")
    textbutton "日本語" action Language("japanese")`,
      },
      {
        type: "callout",
        variant: "info",
        title: "翻譯時請務必保留文字插值與樣式標籤",
        text: "如果原文台詞包含 `[player_name]`、`{b}重點{/b}` 或 `{w=0.5}` 等 Ren'Py 標記，譯文中必須原樣保留方括號內的變數名稱與成對的大括號標籤，切勿將變數名稱本身翻譯成中文或漏寫結尾斜線，否則切換語言後會在執行時期觸發錯誤。",
      },
    ],
  },
  {
    id: "lint-play-build",
    navTitle: "15. 實機 Lint 排錯、試玩與打包",
    title: "實機引擎 Lint 排錯、節點試玩與遊戲打包發行",
    lead: "視覺化開發最怕畫布上看起來毫無異狀、一進實機引擎卻滿畫面錯誤。Ren'Py Visual Editor 透過本機橋接把真實的 `renpy.exe lint`、`--warp` 單節點空降試玩、GUI 介面實機預覽與原子滾動快照全部帶回工作台，形成修改 → 驗證 → 試玩 → 打包發行的極速開發循環。",
    blocks: [
      {
        type: "h2",
        id: "lint-play-build-lint-architecture",
        text: "實機 Lint 診斷機制與一鍵定位節點",
      },
      {
        type: "p",
        text: "Visual Editor 的腳本檢查並非前端模擬的簡易正規表示式驗證，而是直接驅動目前專案對應的真實 Ren'Py 8.5.2 引擎。當你點擊頂部工具列的 **檢查腳本（Check）** 按鈕時，整條背景流水線會在幾秒內自動完成：",
      },
      {
        type: "steps",
        items: [
          {
            title: "自動儲存並同步最新多檔案腳本",
            text: "前端向本機橋接服務發送 `POST /lint` 請求（預設攜帶 `exportBeforeLint: true`），後端先以原子寫入方式儲存 `visual_editor/project.json`，再將全部受管腳本更新至 `game/ve_generated/`。",
          },
          {
            title: "靜默呼叫實機 renpy.exe lint",
            text: "橋接服務以隱藏視窗且停用音訊（`RENPY_DISABLE_SOUND=1`）的模式，在背景啟動真實的 `renpy.exe <專案路徑> lint`，完整執行詞法解析、標籤連通性檢查、圖片引用核對、文字標籤配對驗證與 Screen 編譯檢查。",
          },
          {
            title: "透過 # @ve:node 錨點精準反查畫布節點",
            text: "匯出器會在每個節點的 `.rpy` 程式碼正上方自動寫入一行錨點註解 `# @ve:node=<graphId>:<nodeId>`。橋接服務解析 `lint` 輸出的 `檔案:行號` 後，於向上 45 行範圍內比對最近的錨點，自動將原始程式碼行號對應回精確的畫布節點。",
          },
          {
            title: "點擊定位節點直達問題處並以脈衝外框醒目提示",
            text: "在右側滑出的 **Ren'Py 引擎腳本檢查（Ren'Py Lint Report）** 診斷抽屜中，點擊任一張錯誤卡片上的 **定位節點（Locate Node）**，編輯器會自動切換至出錯標籤、平滑移動視角將問題節點置中、觸發脈衝醒目邊框，並同步開啟屬性檢查器供你立即修正。",
          },
        ],
      },
      {
        type: "figure",
        src: "./assets/guide/lint-jump-drawer.png",
        alt: "Ren'Py Visual Editor 右側滑出的實機 Lint 診斷抽屜，展示不存在的跳轉標籤錯誤與定位節點按鈕",
        caption: "點擊頂部工具列的 Check（檢查腳本）後，右側抽屜即時顯示實機 renpy.exe lint 錯誤詳情；點擊 Locate Node（定位節點）即可跨標籤置中選取問題節點。",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 匯出腳本 game/ve_generated/10_ve_story_start.rpy 中的自動錨點範例：
label start:
    # @ve:node=label_start:n_bg
    scene bg_rooftop
    # @ve:node=label_start:n_jump_end
    jump missing_epilogue_scene

# 當實機 renpy.exe lint 回傳：
#   game/ve_generated/10_ve_story_start.rpy:6 The jump is to nonexistent label 'missing_epilogue_scene'.
# 橋接服務自動向上比對第 5 行錨點 -> graphId="label_start", nodeId="n_jump_end"
# 點擊抽屜中的「定位節點」即可瞬間選取 n_jump_end 節點！`,
      },
      {
        type: "h2",
        id: "lint-play-build-debugging-walkthrough",
        text: "三大高頻錯誤實戰排錯演練",
      },
      {
        type: "p",
        text: "以下透過新手與連載專案中最常遇到的 3 類真實錯誤，示範如何運用 Lint 診斷抽屜在 10 秒內完成定位並排除錯誤。點擊切換下方分頁檢視完整排錯步驟：",
      },
      {
        type: "tabs",
        id: "lint-walkthrough-tabs",
        tabs: [
          {
            label: "案例 1：跳轉標籤拼字錯誤",
            blocks: [
              {
                type: "p",
                text: "**典型 Lint 錯誤原文**：`game/ve_generated/10_ve_story_start.rpy:18 The jump is to nonexistent label 'missing_epilogue_scene'.`",
              },
              {
                type: "p",
                text: "**常見原因**：在 **Jump** 或 **Call** 節點中手動輸入了目標標籤名稱，但後續將子標籤重新命名，或少打了一個底線導致拼字不一致。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "開啟 Lint 抽屜並點擊定位節點",
                    text: "點擊頂部工具列 **檢查腳本**，在錯誤卡片上點擊 **定位節點**，畫布隨即跳轉至出錯的 Jump 節點並開啟右側屬性檢查器。",
                  },
                  {
                    title: "從現有標籤清單重新選取目標",
                    text: "在屬性面板的 **目標標籤（Target Label）** 中，將拼錯的 `missing_epilogue_scene` 改為專案內實際存在的 `epilogue_scene`（或於左側標籤欄新建缺少的 `epilogue_scene` 子圖）。",
                  },
                  {
                    title: "點擊抽屜頂部的重新檢查確認零錯誤",
                    text: "無需關閉抽屜，直接點擊右上角 **重新檢查（Re-run Check）**，看到綠色提示 **Ren'Py lint 未發現腳本錯誤** 即代表修復完成。",
                  },
                ],
              },
            ],
          },
          {
            label: "案例 2：引用未定義圖片標籤",
            blocks: [
              {
                type: "p",
                text: "**典型 Lint 錯誤原文**：`game/ve_generated/10_ve_story_start.rpy:9 Image 'eileen angry' is not defined.` 或 `Could not load image 'images/eileen_angry.png'.`",
              },
              {
                type: "p",
                text: "**常見原因**：在 **Show Image** 節點填寫了 `eileen angry`，但左側 **圖片定義** 中只註冊了 `eileen smile`，或者圖片雖已註冊卻忘了將對應 PNG 放入專案 `game/images/` 目錄（亦或檔名含大寫字母導致部分執行環境比對失敗）。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "定位至發生錯誤的圖片演出節點",
                    text: "點擊 Lint 卡片上的 **定位節點**，確認該 Show/Scene 節點目前填寫的圖片標籤與屬性組合。",
                  },
                  {
                    title: "核對左側圖片資源面板與磁碟檔案",
                    text: "開啟左側 **圖片（Images）** 面板，檢查是否存在 `eileen angry` 定義；若缺少定義，可直接點擊新增，或將 `game/images/eileen_angry.png` 拖入畫布自動註冊。",
                  },
                  {
                    title: "統一規範路徑後再次執行 Lint 驗證",
                    text: "確認磁碟檔案路徑為全小寫、無異常空白字元且位於 `game/` 目錄內，再次點擊 **重新檢查** 確認圖片驗證通過。",
                  },
                ],
              },
            ],
          },
          {
            label: "案例 3：Python 條件運算式語法錯誤",
            blocks: [
              {
                type: "p",
                text: "**典型 Lint 錯誤原文**：`File \"game/ve_generated/10_ve_story_chapter_1.rpy\", line 24: SyntaxError: invalid syntax`",
              },
              {
                type: "p",
                text: "**常見原因**：在 **Condition（條件分支）** 或 **Python 程式碼** 節點中，將相等比較 `==` 誤寫成單一賦值號 `=`（例如 `affection = 10`），或漏寫字串的右引號、混用中文全形引號與括號。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "定位問題分支或程式碼節點",
                    text: "在 Lint 抽屜點擊 **定位節點**，編輯器將醒目選取具體的條件分支節點或 Python 節點。",
                  },
                  {
                    title: "修正運算子與英文半形標點符號",
                    text: "檢查條件運算式：相等判斷必須使用 `==`（如 `affection == 10`），不等於使用 `!=`，字串常數必須成對使用英文半形引號（如 `showcase_mood == \"dusk\"`）。",
                  },
                  {
                    title: "複檢並確認語法解析通過",
                    text: "儲存後點擊抽屜中的 **重新檢查**；若腳本同時存在多處語法錯誤，Ren'Py 解析器通常會先回報最靠前的一處，逐一修正並重複檢查直到 0 錯誤。",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "外部手寫腳本的錯誤同樣會一併彙整顯示",
        text: "由於底層執行的是完整的全專案 `renpy.exe lint`，即使你在 `game/custom_*.rpy` 等手寫腳本中寫出了語法或標籤錯誤，Lint 抽屜也會如實列出檔名、行號與詳細錯誤訊息（外部檔案項目不會顯示定位節點按鈕），方便你在單一面板內統籌檢視整個專案的健康狀態。",
      },
      {
        type: "h2",
        id: "lint-play-build-play-vs-warp",
        text: "全流程試玩、節點閃電試玩（--warp）與 GUI 實機預覽",
      },
      {
        type: "p",
        text: "開發一部十幾章的長篇視覺小說時，如果每次改完第 10 章的一句台詞或一個立繪進場動作，都得從標題畫面一路快轉點過去，將耗費大量時間。Visual Editor 針對不同除錯情境提供三種直連實機引擎的啟動模式：",
      },
      {
        type: "table",
        headers: ["啟動模式", "觸發入口", "底層執行機制", "最佳適用情境"],
        rows: [
          [
            "**全流程試玩（Run）**",
            "主工作台頂部工具列 **試玩（Run）** 按鈕",
            "呼叫 `POST /launch`，自動儲存並匯出最新多檔案腳本，接著依正常流程啟動實機 Ren'Py 視窗（完整經過 `presplash` → `splashscreen` → 主選單）。",
            "驗證開場動畫、標題選單、存檔/讀檔、整章流程串接與最終破關體驗。",
          ],
          [
            "**從此節點試玩（--warp）**",
            "節點右鍵選單 **從此節點試玩**、浮動 PiP 舞台或全螢幕 16:9 導演模式頂部 **真機試玩**",
            "透過上下文重放器推演該節點先前的背景、立繪與相機狀態，產生暫存腳本 `game/_ve_stage_preview.rpy`，並以 `RENPY_SKIP_SPLASHSCREEN=1` 與 `--warp game/_ve_stage_preview.rpy:<line>` 空降直達目標節點。",
            "長篇中後期章節精細調校立繪站位、ATL 關鍵影格緩動、氣泡位置、相機縮放與音訊濾鏡，1 秒直達現場。",
          ],
          [
            "**GUI 介面實機預覽**",
            "整合 GUI 設計器頂部 **真機預覽介面（Preview in Ren'Py）**",
            "針對目前正在編輯的介面自動產生暫存預覽腳本（`label _ve_gui_preview:` 自動執行 `call screen` 或展示對話/選項/NVL/確認視窗；預覽 `main_menu` 時則直接正常啟動主選單）。",
            "在 GUI 設計器內即時檢驗真實中文字型渲染、描邊、九宮格拉伸與自訂 HUD 按鈕互動。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "暫存預覽檔案與處理程序自動清理，絕不污染專案",
        text: "透過 `--warp` 或 GUI 預覽產生的 `game/_ve_stage_preview.rpy` 與其 `.rpyc` 快取，會在你關閉預覽視窗後由背景執行緒自動刪除；若你在舊預覽視窗尚未關閉時再次點擊試玩，橋接服務也會先安全終止舊的預覽處理程序，再開啟最新視窗，確保桌面清爽且不殘留測試程式碼。",
      },
      {
        type: "h2",
        id: "lint-play-build-distribution",
        text: "使用 Ren'Py 啟動器打包與多平台發行",
      },
      {
        type: "p",
        text: "當你的劇本、美術、音訊、GUI 與多語言翻譯全部就緒，即可直接透過 Ren'Py 官方啟動器一鍵建置面向 Windows、macOS、Linux、Web 或 Android/iOS 的正式發行套件。**打包發行前最關鍵的一步，是將編輯器草稿目錄 `visual_editor/` 排除於玩家安裝套件之外**，只讓編譯完成的 `game/ve_generated/` 隨遊戲一同封裝。",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 建議在 game/options.rpy 的 build 設定區確認以下規則：
init python:
    # 1. 明確排除視覺化編輯器草稿與快照，避免外洩專案 JSON 或膨脹安裝套件體積
    build.classify('visual_editor/**', None)
    build.classify('game/_ve_stage_preview.rpy*', None)
    build.classify('**~', None)
    build.classify('**.bak', None)
    build.classify('**/.**', None)

    # 2. 將遊戲腳本（含 game/ve_generated/*.rpyc）與美術音訊封裝至 archive.rpa
    build.classify('game/**.png', 'archive')
    build.classify('game/**.webp', 'archive')
    build.classify('game/**.jpg', 'archive')
    build.classify('game/**.ogg', 'archive')
    build.classify('game/**.opus', 'archive')
    build.classify('game/**.ttf', 'archive')
    build.classify('game/**.otf', 'archive')`,
      },
      {
        type: "steps",
        items: [
          {
            title: "執行發行前最終匯出與 Lint 總檢",
            text: "在 Visual Editor 中點擊 **匯出為 .rpy**，再點擊 **檢查腳本**，確認 `errorCount` 為 0 且已排除全部關鍵警告。",
          },
          {
            title: "核對版本號與打包排除規則",
            text: "確認 `game/options.rpy` 內的 `config.name`、`config.version`、`build.name` 已更新為本次發行版本號，並已依照上方程式碼範例加入排除 `visual_editor/` 的 `build.classify` 規則（`game/ve_generated/.ve_manifest.json` 屬於點開頭的隱藏檔案，也會由 Ren'Py 預設隱藏檔規則自動排除）。",
          },
          {
            title: "在 Ren'Py 啟動器選擇建置發行版",
            text: "回到 Ren'Py 啟動器，選取專案後點擊右側 **建置發行版（Build Distributions）**。Ren'Py 會自動把 `game/ve_generated/*.rpy` 編譯成高效能的 `.rpyc` 位元組碼。",
          },
          {
            title: "勾選目標平台並開始建置",
            text: "依預計發行管道勾選 **PC: Windows and Linux**、**Macintosh** 或 **Market Builds（Steam/itch.io 獨立封包）**，點擊 **建置（Build）** 等待打包完成。",
          },
          {
            title: "在乾淨資料夾解壓縮進行實機驗收",
            text: "開啟產出的 `<專案名>-<版本>-dists/` 目錄，將成品壓縮檔解壓縮至不含原始專案的新資料夾中啟動執行，完整檢視測試開場動畫、主選單、自訂 HUD、音效、存檔與語言切換，確認沒有任何資源遺漏或路徑大小寫錯誤。",
          },
        ],
      },
      {
        type: "h2",
        id: "lint-play-build-atomic-snapshots",
        text: "資料安全網：原子寫入與滾動快照還原",
      },
      {
        type: "p",
        text: "長篇視覺小說往往凝聚了數月心血。為了杜絕突然斷電、瀏覽器異常關閉或大規模誤操作導致專案檔損毀，本機橋接服務在儲存層內建了**雙重容災保護機制**：",
      },
      {
        type: "ul",
        items: [
          "**作業系統層級原子寫入（Atomic Write）**：每次儲存 `visual_editor/project.json` 或寫出任何 `.rpy` 檔案時，後端都會先寫入同目錄的暫存檔（`.<檔名>.<pid>.<隨機碼>.tmp`），呼叫 `flush()` 與 `os.fsync()` 強制刷寫進磁碟，最後以原子替換 `os.replace()` 瞬間切換目標檔案。就算寫入當下遭遇斷電，原檔案也絕不會變成 0 位元組的殘缺檔案。",
          "**SHA-256 去重滾動快照（Rolling Snapshots）**：每次覆寫 `visual_editor/project.json` 之前，橋接服務都會先計算內容雜湊；只要專案確有變動，便會在 `visual_editor/backups/snapshots/` 下留存一份附帶時間戳記的 `project_YYYYMMDD_HHMMSS_*.json` 備份副本，預設滾動保留最近 **20 份** 歷史快照並自動修剪超額舊檔。",
          "**高風險變更前的專項備份**：當你觸發 **接管舊版 GUI 檔案**、**接管既有標籤體** 或 **單檔案切換多檔案配置** 等大幅度異動時，被修改或移除的原始 `.rpy` 檔案都會完整複製到 `visual_editor/backups/` 下附帶前綴的獨立子目錄，隨時可無損還原。",
        ],
      },
      {
        type: "h3",
        id: "lint-play-build-recover-snapshot",
        text: "大幅改壞或誤刪節點後如何還原至歷史快照",
      },
      {
        type: "steps",
        items: [
          {
            title: "先關閉目前的 Visual Editor 瀏覽器分頁",
            text: "避免你在替換磁碟檔案的同時，瀏覽器端的延遲自動儲存又將錯誤狀態寫回 `project.json`。",
          },
          {
            title: "找出最接近的健康快照檔案",
            text: "開啟專案資料夾底下的 `visual_editor/backups/snapshots/`，依修改時間由新到舊排序，挑選出誤操作時間點之前最新的一份 `project_*.json`。",
          },
          {
            title: "保留現場並替換 project.json",
            text: "先將專案現有的 `visual_editor/project.json` 重新命名為 `project.json.bak` 留底備份，再將選定的歷史快照複製到 `visual_editor/` 目錄並改名為 `project.json`。",
          },
          {
            title: "重新啟動編輯器並同步匯出 .rpy",
            text: "回到 Ren'Py 啟動器點擊 **Visual Editor** 重新開啟專案，確認遺失的章節、立繪設定或介面樣式都已還原如初後，點擊 **匯出為 .rpy** 讓 `game/ve_generated/` 同步回到該快照版本。",
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "瀏覽器 localStorage 草稿與磁碟 project.json 的優先順序",
        text: "當你從 Ren'Py 啟動器正常開啟編輯器時，磁碟上的 `visual_editor/project.json` 永遠是唯一權威資料來源；瀏覽器的 `localStorage` 僅作為離線展示或橋接服務斷線時的應急快取，絕不會覆寫已寫入磁碟的專案檔案。",
      },
    ],
  },
  {
    id: "reference-faq",
    navTitle: "16. 快捷鍵、錯誤速查與 FAQ",
    title: "快捷鍵大全、常見錯誤速查表與 FAQ",
    lead: "將本章加入書籤，作為日常創作、除錯排錯與專案維護的隨手速查手冊。涵蓋全工作區鍵盤滑鼠快捷鍵、10 類高頻 Ren'Py Lint 與執行時期錯誤解法、開發者與打包者的全套驗證指令，以及 8 個核心常見問題解答。",
    blocks: [
      {
        type: "h2",
        id: "reference-faq-shortcuts",
        text: "全工作區鍵盤滑鼠快捷鍵大全",
      },
      {
        type: "p",
        text: "以下快捷鍵預設在輸入游標**未停留於輸入框 / 文字框**時生效（[[Ctrl+K]]、[[Ctrl+S]] 與 [[Escape]] 於全域皆可觸發）。macOS 使用者可將 [[Ctrl]] 替換為 [[Cmd]]。",
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-workbench",
        text: "主工作台與全域指令",
      },
      {
        type: "table",
        headers: ["快捷鍵", "對應功能", "補充說明"],
        rows: [
          ["[[Ctrl+K]] 或 [[/]]", "開啟 / 關閉全域指令面板", "支援模糊搜尋全部標籤、節點內容、快速新增節點與觸發工作區動作。"],
          ["[[Ctrl+S]]", "立即儲存專案草稿", "將目前狀態以原子寫入保存至 `visual_editor/project.json`，並依變動自動記錄滾動快照。"],
          ["[[Ctrl+Z]]", "復原上一步編輯", "主工作台支援最多 60 步復原歷史堆疊。"],
          ["[[Ctrl+Y]] 或 [[Ctrl+Shift+Z]]", "重做已復原的操作", "快速恢復剛才復原的節點、連線或屬性修改。"],
          ["[[A]]", "展開 / 收合新增節點面板", "快速呼出全部節點分類清單進行點選新增。"],
          ["[[P]]", "顯示 / 隱藏 16:9 浮動 PiP 舞台", "專心撰寫純對白時可暫時收起浮動視窗，騰出更寬廣的畫布空間。"],
          ["`[` / `]`", "切換左側資源欄 / 右側屬性檢查器", "一鍵進入沉浸式寬螢幕節點編排檢視。"],
          ["[[?]]", "開啟工作台快捷鍵速查浮動視窗", "忘記某個畫布單鍵操作時可隨時喚出查閱。"],
          ["[[Escape]]", "關閉目前浮層或取消操作", "依序關閉指令面板、快捷鍵視窗、新增節點浮層、右鍵選單或退出框選狀態。"],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-canvas",
        text: "節點畫布平移、縮放、框選與節點編輯",
      },
      {
        type: "table",
        headers: ["鍵鼠操作", "對應功能", "補充說明"],
        rows: [
          ["[[Space]] + 滑鼠左鍵拖曳 / 滑鼠中鍵拖曳", "自由平移畫布視角", "無需切換工具即可順暢瀏覽大型分支劇情圖。"],
          ["滑鼠滾輪 / [[+]] / [[-]] / [[0]]", "縮放畫布 / 重設為 100%", "滾輪以目前游標為中心縮放；按 [[0]] 一鍵復位至 100% 原始比例。"],
          ["[[F]]", "自適應置中全部節點（Fit to View）", "將目前標籤內的所有節點平滑縮放並置中於可視安全區中央。"],
          ["[[L]]", "一鍵自動整理排版（Tidy Layout）", "依劇情連線拓撲自動重排節點座標，告別連線交錯雜亂。"],
          ["[[G]] / [[M]]", "切換格線吸附 / 切換畫布小地圖", "開啟格線吸附方便整齊對齊節點；小地圖適合長篇快速定位。"],
          ["[[V]] 或 [[Shift]] + 左鍵拖曳空白處", "框選多選模式（Marquee）", "框選多個節點後自動浮現批次靠左對齊、靠上對齊、水平均分、建立分組註解框與批次刪除工具列。"],
          ["畫布空白處 **雙擊（Double-Click）**", "於游標座標原地新增節點", "比從側邊欄拖放更俐落，節點會精準落在雙擊位置。"],
          ["節點或資源項目 **右鍵（Right-Click）**", "開啟統一右鍵選單", "支援複製節點、斷開全部連線、從此節點試玩、重新命名與統一的右鍵刪除。"],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "複製 / 貼上選取節點或子圖", "支援跨標籤貼上，自動保留選取多節點之間的內部連線關係。"],
          ["[[Ctrl+D]]", "原地快速複製目前選取節點", "連續編寫相似對話或立繪調度時效率倍增。"],
          ["[[Delete]] 或 [[Backspace]]", "刪除目前選取的單一或多個節點", "刪除同時自動清除相連的入邊與出邊；可按 [[Ctrl+Z]] 復原。"],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-stage-gui-manual",
        text: "16:9 舞台導演、整合 GUI 設計器與本線上教學手冊",
      },
      {
        type: "table",
        headers: ["所屬區域", "鍵鼠操作", "對應功能"],
        rows: [
          ["16:9 舞台導演", "雙擊右上角 PiP 舞台（或點擊展開）", "開啟目前選取（或最近上游）立繪 / 鏡頭的全螢幕 16:9 舞台導演（無動畫節點預設為靜態模式）。"],
          ["16:9 舞台導演", "舞台滾輪 / 中鍵或 [[Alt]] + 拖曳", "縮放畫外工作區（`35%` 至 `250%`）或平移舞台檢視區；頂欄點擊 `Fit` 復位適配。"],
          ["16:9 舞台導演", "按住數值標籤左右滑動 / 雙擊標籤", "無段滑動調整縮放、座標、旋轉與不透明度（按住 [[Shift]] 加速）；雙擊標籤快速復位預設值。"],
          ["16:9 舞台導演", "[[Ctrl+Z]] / [[Ctrl+Y]]", "舞台導演視窗內專屬 60 步復原 / 重做（涵蓋拖曳、調參、關鍵影格與模式切換）。"],
          ["16:9 舞台導演", "[[Space]] / [[,]] [[.]]", "在動畫模式下播放 / 暫停時間軸，或以 `±0.05s` 逐格步進播放頭。"],
          ["16:9 舞台導演", "[[Ctrl+C]] / [[Ctrl+V]] / [[Delete]]", "在動畫模式下複製、跨時間貼上或刪除目前選取的關鍵影格；[[Ctrl]] + 滾輪可縮放時間軸比例。"],
          ["16:9 舞台導演", "[[↑]] [[↓]] [[←]] [[→]]（搭配 [[Shift]]）", "以 1 px 步進微調目前選取立繪或鏡頭座標；按住 [[Shift]] 切換為 10 px 步進。"],
          ["16:9 舞台導演", "[[Escape]]", "離開全螢幕導演視窗並返回主工作台畫布。"],
          ["整合 GUI 設計器", "[[Ctrl+S]]", "儲存目前 GUI 主題配置、官方介面屬性與自訂 Screen。"],
          ["整合 GUI 設計器", "[[Ctrl+Z]] / [[Ctrl+Y]]（或 [[Ctrl+Shift+Z]]）", "自訂 Screen 畫布專屬復原 / 重做（各介面獨立記錄編輯歷程）。"],
          ["整合 GUI 設計器", "[[Ctrl+D]] / [[Delete]] / [[Backspace]]", "複製或刪除目前選取的自訂介面控制項（Widget）。"],
          ["整合 GUI 設計器", "畫布控制項 **雙擊** / [[Enter]] / [[Escape]]", "雙擊文字/按鈕控制項即可原地行內編輯文案；按 [[Enter]] 確認，[[Escape]] 取消或清除選取。"],
          ["本線上教學手冊", "[[Ctrl+K]] 或 [[/]]", "隨時開啟全 16 章跨章即時搜尋對話框，支援中英術語與錯誤原文檢索。"],
          ["本線上教學手冊", "[[↑]] / [[↓]] + [[Enter]] / [[Escape]]", "於搜尋結果中上下切換並直達對應小節；按 [[Escape]] 關閉搜尋框或截圖大圖燈箱。"],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-error-table",
        text: "Ren'Py Lint 與執行時期常見錯誤速查表",
      },
      {
        type: "p",
        text: "遇到紅字錯誤訊息不用慌，下表整理了 Ren'Py 視覺小說開發中最常見的 10 類真實錯誤訊息、根本原因分析，以及在 Visual Editor 中的一步到位修正方式：",
      },
      {
        type: "table",
        headers: ["典型錯誤訊息", "根本原因分析", "在 Visual Editor 中的修復步驟"],
        rows: [
          [
            "`The jump is to nonexistent label '...'` 或 `The call is to nonexistent label '...'`",
            "跳轉或呼叫了不存在的標籤名稱，常見於子標籤重新命名後未同步更新引用，或手動拼字失誤。",
            "在 Lint 抽屜點擊 **定位節點**，於右側屬性檢查器的目標標籤下拉選單重新選擇正確標籤，或在左側標籤清單補建同名標籤。",
          ],
          [
            "`Image '...' is not defined.` 或 `uses image '...', which is not defined`",
            "`Show` / `Scene` 節點引用了尚未註冊的圖片標籤，或圖檔尚未放進 `game/images/` 目錄。",
            "定位出錯節點，開啟左側 **圖片** 面板補全該圖片定義，並確認圖檔確實存在於 `game/` 目錄內（建議使用全小寫檔名）。",
          ],
          [
            "`Could not find font '...'` 或遊戲內中文顯示為方框 `□□□`",
            "GUI 字型路徑拼字錯誤、字型檔案未放入 `game/`，或所選西文字型不包含中文/日文字形。",
            "將具備完整 CJK 字形的 `.ttf` / `.otf` 字型放入 `game/fonts/`，再到 GUI 設計器的 **字型設定** 填入相對 `game/` 的準確路徑（例如 `fonts/NotoSansSC-Regular.otf`）。",
          ],
          [
            "`Couldn't find file 'gui/bubble.png'` 或 `bubble.db` 相關異常",
            "角色啟用了 `kind=bubble` 對話氣泡，但舊範本專案 `game/gui/` 底下缺少氣泡底圖，或尚未替角色綁定 `image` 標籤。",
            "於 GUI 設計器素材槽檢查並補齊 `gui/bubble.png` 與 `gui/thoughtbubble.png`；確認該氣泡角色定義已綁定有效立繪標籤；匯出後確保執行環境為 Ren'Py 8.5.x。",
          ],
          [
            "`label start is defined twice`（`script.rpy` 與 `ve_generated/10_ve_story_start.rpy` 衝突）",
            "Ren'Py 新建專案預設內建 `game/script.rpy` 並包含一個 `label start:`，與視覺化匯出的入口標籤撞名。",
            "若不再需要預設範本腳本，可將原本的 `game/script.rpy` 移出 `game/` 或重新命名其中的舊標籤；也可使用工作台的 **接管標籤體** 模式直接託管原檔內的 `start`。",
          ],
          [
            "`Text tag 'color' is not closed` 或 `Unknown text tag`",
            "對話文字寫了 `{color=#e55442}重點` 卻遺漏結尾 `{/color}`，或在台詞中直接輸入了未跳脫的英文大括號 `{` 或方括號 `[`。",
            "定位出錯對話節點，補齊成對的結尾標籤 `{/color}`；如果只是想顯示字面上的大括號或方括號，改為雙寫 `{{` 或 `[[` 進行跳脫即可。",
          ],
          [
            "`NameError: name '...' is not defined`",
            "條件分支或 Python 節點引用了尚未宣告的變數名稱，或在比對字串時忘了加上雙引號（引擎會把單字當成變數名稱）。",
            "前往左側 **變數** 面板為該變數新增 `default` 初始值（會匯出至 `00_ve_settings.rpy`）；若是字串常數，務必加上成對的英文半形雙引號。",
          ],
          [
            "`SyntaxError: invalid syntax`（條件分支或 Python 節點）",
            "把相等比較 `==` 誤寫成賦值 `=`、混入中文全形標點符號（如全形引號或全形逗號），或 Python 程式碼區塊縮排不一致。",
            "透過 Lint 定位至該節點，將比較運算子修正為 `==` / `!=`，所有標點改用英文半形，並維持統一的 4 空白縮排後點擊 **重新檢查**。",
          ],
          [
            "`Couldn't load audio '...'`（本機正常但打包後或跨平台出現錯誤）",
            "音訊路徑大小寫與磁碟實際檔名不一致（Windows 不區分大小寫，但 `.rpa` 封存檔及 macOS/Linux 嚴格區分），或音訊編碼不受支援。",
            "統一將音訊放入 `game/audio/` 並採用全小寫英文檔名，格式優先選用標準 `.ogg` / `.opus` / `.wav`，再於節點中重新選取資源。",
          ],
          [
            "`Screen '...' has already been defined` 或主題配色修改無效",
            "手寫 `game/screens.rpy` / `game/gui.rpy` 與 `02_ve_gui.rpy` 定義了同名 Screen，或手寫腳本於更高的 `init` 階段覆寫了相同 `gui.*` 變數。",
            "避免在兩個檔案重複定義同一個 Screen；若要全權視覺化客製官方介面請透過 GUI 設計器管理，手寫擴充介面則請使用獨立的新 Screen 名稱。",
          ],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-dev-commands",
        text: "開發者驗證指令與 Windows 打包建置速查",
      },
      {
        type: "p",
        text: "如果你從原始碼儲存庫對 Visual Editor 進行二次開發、本地化校對或打包發行，以下 PowerShell 驗證指令涵蓋完整的執行環境同步檢核、單元測試、實機引擎座標對齊測試、線上教學手冊 E2E 與 Windows 安裝程式建置流程：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. 同步原始碼（visual_editor/ 與 launcher/game/）至可執行的測試執行環境 renpy_test_runtime/
python scripts/sync_visual_editor_runtime.py

# 驗證原始碼樹與測試執行環境副本是否完全一致（CI 必檢項目）
python scripts/sync_visual_editor_runtime.py --check

# 2. 純 UTF-8 與四語言（en / zh-CN / zh-TW / ja）詞條完整性驗證
python scripts/check_i18n.py

# 3. 前端 ESM 核心模組單元測試（舞台數學/ATL、工作台、GUI 設計器與敘事模組）
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 4. Python 本機橋接、舊版腳本匯入回歸與實機引擎 Lint 黃金測試
python -m unittest discover -s tests/visual_editor -v

# 5. 無頭 Chrome 全流程 E2E、實機 Ren'Py 8.5.2 像素座標對齊與線上教學手冊 E2E
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs

# 6. 建置 Windows 增量覆蓋修補套件與獨立完整版（自動產出 ZIP、Inno Setup 安裝程式與 SHA256SUMS.txt）
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer`,
      },
      {
        type: "callout",
        variant: "info",
        title: "原始碼單一真相原則",
        text: "儲存庫根目錄的 `visual_editor/` 與 `launcher/game/` 是唯一修改入口，`renpy_test_runtime/` 僅作為實機啟動測試用的執行環境鏡像目錄。任何原始碼異動後，請先執行 `python scripts/sync_visual_editor_runtime.py`，再進行實機驗證或打包建置。",
      },
      {
        type: "h2",
        id: "reference-faq-faq",
        text: "常見問題解答（FAQ）",
      },
      {
        type: "faq",
        items: [
          {
            q: "用 Ren'Py Visual Editor 製作的遊戲，脫離本編輯器後還能在官方原版 Ren'Py 中開啟與打包發行嗎？",
            a: "完全可以。Visual Editor 不依賴任何私有或閉源執行環境，所有節點、ATL 動畫、對話氣泡、音訊濾鏡與 GUI 介面最終都會編譯為 `game/ve_generated/` 底下的純淨標準 Ren'Py 8.5.2 `.rpy` 腳本。你隨時可以把專案資料夾交給未安裝本編輯器的協作者，在任何原版 Ren'Py 8.5.x 啟動器中照常試玩、執行 Lint、產生翻譯檔或建置多平台安裝套件。",
          },
          {
            q: "安裝 Windows 增量覆蓋修補套件（Overlay Patch）後，如果日後想還原回純淨原版 Ren'Py 該怎麼辦？",
            a: "不需要重裝整個 SDK。修補安裝程式在覆寫前會自動驗證目標 Ren'Py 目錄，將受到異動的 `launcher/game/` 原始檔案完整備份至 `_visual_editor_backup/<version>-<timestamp>/` 目錄中，並同步產生一鍵還原批次檔 `restore_backup.bat`。雙擊執行該腳本即可無損還原回安裝前的純淨原版狀態。如果你更偏好零入侵體驗，也推薦直接下載獨立完整版（Standalone Full Build）。",
          },
          {
            q: "我先前使用 v0.6 或更早單檔案版本建立的專案，升級至 v1.0.0 會遺失資料或產生衝突嗎？",
            a: "不會遺失資料。v1.0.0 可直接讀取舊版 `visual_editor/project.json` 並自動補齊新增欄位的預設值；當專案從舊版單檔案 `game/generated_visual_editor.rpy` 切換為新的 `game/ve_generated/` 多檔案配置時，橋接服務會先在 `visual_editor/backups/layout_switch_*` 完整備份舊單檔案，再自動移除舊單檔案及其 `.rpyc` 快取，平滑升級且不會觸發重複標籤錯誤。",
          },
          {
            q: "16:9 舞台預覽與 GUI 設計器裡擺放好的位置，跟實機 Ren'Py 跑出來的畫面真的是 1:1 對齊的嗎？",
            a: "是的。舞台與 GUI 畫布嚴格遵循 Ren'Py 引擎的 `gui.init` 基準解析度比例、錨點（`xanchor` / `yanchor`）與小數/像素座標換算、`window auto`、相機縮放以及對話氣泡 `area` 矩形規則。專案測試套件中的 `test_real_renpy_position_and_compile_parity.mjs` 會在發版前實際啟動 Ren'Py 8.5.2 渲染實機畫面，並與編輯器座標模型進行亞像素級比對驗證。",
          },
          {
            q: "如何在 Visual Editor 中使用 Live2D 立繪？為什麼設定好模型卻提示缺少執行函式庫？",
            a: "Visual Editor 已內建完整的 Live2D 資源定義面板（支援設定 `modelPath`、`zoom`、`top`、`base`、`height`、`loop`、`motions`、`expressions` 等中繼資料並自動產出標準 `Live2D(...)` 定義）以及圖片節點的動作/表情選擇器。但受限於 Live2D 官方授權條款，任何 Ren'Py 發行版皆無法預先內建 Live2D Cubism SDK for Native 動態函式庫：你仍需依照 Ren'Py 官方文件指引，自行前往 Live2D 官網下載 Cubism SDK 並將函式庫檔案放入 Ren'Py 目錄，之後即可於實機試玩與打包版本中正常渲染 Live2D。",
          },
          {
            q: "團隊以 Git 管理 Visual Editor 專案時，哪些檔案應該提交？.gitignore 該如何設定？",
            a: "建議將 `visual_editor/project.json`、`game/ve_generated/`（含 `.ve_manifest.json`）、所有手寫 `.rpy` 腳本以及美術音訊資源全部納入 Git 版本控制；按標籤拆分的多檔案匯出能讓每次劇情修改的 diff 非常清晰。同時應在 `.gitignore` 中忽略：`*.rpyc`、`*.rpymc`、`game/cache/`、`game/saves/`、`visual_editor/backups/` 與 `game/_ve_stage_preview.rpy`。",
          },
          {
            q: "macOS 與 Linux 使用者也能使用 Ren'Py Visual Editor 嗎？",
            a: "Windows 是目前提供完整一鍵安裝程式（Full 與 Patch Inno Setup）的首要支援平台。與此同時，Python 橋接層 `launcher/game/visual_editor_bridge.py` 已經原生相容 macOS（`.app` / `renpy.sh`）與 Linux（`renpy.sh`）的執行檔探索、無視窗 Lint 與 `--warp` 啟動路徑。macOS 與 Linux 使用者只需將儲存庫中的 `visual_editor/` 目錄與 `launcher/game/` 底下的 3 個整合檔案同步至本機 Ren'Py 8.5.2 執行環境，即可順利啟動使用。",
          },
          {
            q: "遇到 Bug、匯出異常或有功能建議時，如何回報能最快獲得協助？",
            a: "歡迎前往 [GitHub Issues](https://github.com/Yuuteki/renpy_version/issues) 提交回報單。提交時請盡量附上：1）Visual Editor 與 Ren'Py 基礎版本號；2）清楚的操作重現步驟；3）`Ren'Py Lint Report` 中的完整錯誤文字，或瀏覽器開發者工具 Console 錯誤截圖；4）若涉及特定節點匯出異常，附上精簡後的 `visual_editor/project.json` 片段即可大幅加速問題定位。",
          },
        ],
      },
    ],
  }
);
