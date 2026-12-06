window.MANUAL_CHAPTERS["zh-TW"].push(
  {
    id: "dialogue-narrative",
    navTitle: "5. 對話系統與現代敘事模式",
    title: "對話系統與現代敘事模式精講",
    lead: "全面掌握標準 ADV 對話、語音逐行綁定、Ren'Py 富文字標籤，以及 v1.0 原生視覺化支援的漫畫式對話氣泡（Speech Bubbles）、NVL 全螢幕小說模式與雙人同屏發言（multiple=2）。所有進階敘事演出皆可在 16:9 舞台所見即所得預覽，並編譯輸出標準 Ren'Py 8.5.2 腳本。",
    blocks: [
      {
        type: "h2",
        id: "dialogue-narrative-adv",
        text: "標準 ADV 對話節點、語音綁定與富文字標籤",
      },
      {
        type: "p",
        text: "ADV（底部對話框）是視覺小說最核心的敘事形式。在畫布中新增或選取任意 `Dialogue`（對話）節點後，右側屬性檢查器會依序提供 **說話者 (Speaker)**、**語音 (Voice)**、**台詞正文 (Content)**、**文字工具 (Text Tools)** 以及 **NVL / 氣泡 / 雙人對話** 五大設定區。",
      },
      {
        type: "ul",
        items: [
          "**說話者與旁白**：在 `Speaker` 下拉選單中可選擇左側面板已定義的任意角色（如 `eileen`、`lucy`）；若保持為 `旁白 (Narrator)`，匯出時會產生不帶角色前綴的標準旁白語句（等價於 `None` 說話者）。",
          "**單節點多段台詞**：在 `Content` 文字方塊中，使用**一個空行**分隔段落即可在單一節點內依序匯出多句連貫台詞，減少長段獨白造成的節點碎片化。",
          "**逐行語音綁定 (`voice`)**：勾選 `Voice` 核取方塊後，編輯區會切換為 **語音行 (Voice Lines)** 清單。每一行台詞皆可獨立綁定已匯入的配音音訊資源或直接填寫路徑，匯出時會在對應台詞前自動插入 `voice \"audio/...\"` 語句，與 Ren'Py 語音播放、自動略過與歷史紀錄回放完全相容。",
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-text-tags",
        text: "文字工具列與常用 Ren'Py 富文字標籤速查",
      },
      {
        type: "p",
        text: "展開檢查器中的 **文字工具 (Text Tools)** 折疊面板，可以直接點擊按鈕在游標處插入變數插值 `[var]`、換行 `\\n`、樣式標籤與節奏停頓標籤，無需死背語法。下表彙整了實務開發中最常用的 Ren'Py 文字標籤與跳脫規則：",
      },
      {
        type: "table",
        headers: ["標籤 / 語法", "作用說明", "寫法範例與演出效果"],
        rows: [
          ["`{b}...{/b}`", "粗體強調", "`請務必{b}在日落前{/b}趕到天台。`"],
          ["`{i}...{/i}`", "斜體（常用於內心獨白或外語）", "`{i}剛才那道影子，真的是她嗎？{/i}`"],
          ["`{color=#RRGGBB}...{/color}`", "局部修改文字十六進位顏色", "`發現關鍵線索：{color=#f26d5b}舊天文台鑰匙{/color}。`"],
          ["`{size=+N}` / `{size=N}`", "相對增減或絕對指定字體大小", "`{size=+8}別回頭！{/size}` 適合突然驚呼"],
          ["`{w=0.5}` / `{w}`", "按秒自動停頓，或等待玩家點擊後繼續輸出後續文字", "`我數到三……{w=0.5}一、{w=0.5}二、{w=0.5}三！`"],
          ["`{p}`", "段落停頓：自動換行並等待點擊再繼續顯示下一段", "`第一段日記內容。{p}點擊後在同一對話框繼續顯示第二段。`"],
          ["`{cps=25}...{/cps}`", "局部覆蓋打字機速度（每秒字元數，`0` 為瞬間出現）", "`{cps=12}訊號正在逐漸中斷……{/cps}`"],
          ["`{nw}`", "不等待點擊：台詞顯示完畢後立即跳到下一句（常用於打斷台詞）", "`等一下，其實我一直想{nw}` → 下一句立刻切入打斷"],
          ["`{fast}`", "跳過打字機動畫，瞬間顯示 `{fast}` 之前的全部文字", "`先前已讀文字{fast}{w=0.3}隨後逐字浮現的新內容。`"],
          ["`%%` / `{{` / `[[`", "特殊符號跳脫：分別輸出字面 `%`、`{` 與 `[` 字元", "`完成度 100%%`，`輸入 {{ 和 [[ 避免觸發標籤或變數插值`"],
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 組合使用語音、變速、停頓、高亮與跳脫字元的標準匯出結果
voice "audio/voice/eileen_012.ogg"
eileen "同步率已達到 98%%。{w=0.4}記住這個指令：{color=#f26d5b}{b}{{OPEN_GATE}}{/b}{/color}！{p}{cps=15}如果我沒回來……{/cps}{nw}"
lucy "別說喪氣話，我們一起進去。"`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "台詞中顯示方括號或花括號時的除錯要點",
        text: "Ren'Py 會把單層 `[name]` 解析為 Python 變數插值，把 `{tag}` 解析為文字樣式標籤。如果你要在劇情裡寫出類似系統日誌或程式碼片段的字面符號，請使用文字工具列裡的 `[[` 與 `{{` 按鈕進行雙寫跳脫，否則實機執行時會觸發 `NameError` 或無效標籤錯誤。",
      },
      {
        type: "h2",
        id: "dialogue-narrative-bubble",
        text: "漫畫式對話氣泡（Speech Bubbles / kind=bubble）",
      },
      {
        type: "p",
        text: "Ren'Py 8.x 原生內建了對話氣泡系統，但傳統手寫流程需要啟動遊戲後反覆按 Shift+B 框選、儲存 `bubble.json` 再手動維護。在 Ren'Py Visual Editor v1.0 中，你可以直接在 16:9 舞台上視覺化拖曳氣泡位置與尺寸、即時切換 5 種尖角樣式，並在打包正式版後保持 100% 精準一致。",
      },
      {
        type: "figure",
        src: "./assets/guide/bubble-stage.png",
        alt: "16:9 舞台對話氣泡定位與右側檢查器設定介面",
        caption: "選取氣泡對話節點後，可在 16:9 舞台中直接拖曳與縮放氣泡框，右側檢查器即時同步 X、Y、W、H 座標與尖角預設。",
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-char",
        text: "第一步：建立氣泡角色與 image 自動綁定保護",
      },
      {
        type: "steps",
        items: [
          {
            title: "新建並設定角色型別為 bubble",
            text: "開啟左側 **角色 (Characters)** 面板，點擊新建角色（例如變數 ID 設為 `eb`，顯示名稱設為 `艾琳`），將 **角色型別 (Kind)** 切換為 `bubble（對話氣泡）`。",
          },
          {
            title: "依需求開啟歷史氣泡保留 (`retain=True`)",
            text: "勾選 **保留畫面上的歷史氣泡 (retain=True)** 後，畫面會像分鏡漫畫一樣同時保留上一句氣泡，適合快節奏吐槽或多角色連續交鋒；若希望每次只顯示當前一句，則維持取消勾選。",
          },
          {
            title: "理解 image 標籤自動綁定防崩潰機制",
            text: "Ren'Py 官方核心 `00speechbubble.rpy` 要求氣泡角色必須關聯有效的 `image` 標籤才能索引 `bubble.tag_properties`，否則會在執行期拋出錯誤。在 v1.0 匯出器中，即使你未手動填寫 `Image Tag`，系統也會自動補齊 `image=\"<角色ID>\"`（例如 `image=\"eb\"`），確保零報錯啟動。",
          },
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-stage",
        text: "第二步：在 16:9 舞台直拖定位與 5 種尖角樣式",
      },
      {
        type: "p",
        text: "在對話節點檢查器中將說話者切換為剛建立的氣泡角色，展開底部的 **NVL / 氣泡 / 雙人對話 (NVL / Bubble / Multiple)** 面板，勾選 **在 16:9 舞台自訂氣泡座標（可直接拖曳）**。此時畫中畫（PiP）預覽舞台與全螢幕舞台導演都會立即算繪可互動的氣泡框：直接按住氣泡主體即可拖曳 `X / Y`，拖曳四角控制點即可調整 `W / H`（基於 `1920x1080` 基準座標系，最小尺寸自動限制為 `180x96` 以防文字裁切）。",
      },
      {
        type: "table",
        headers: ["預設值 (`properties`)", "繁體中文選項名", "適用構圖與敘事場景"],
        rows: [
          ["`bottom_left`", "尖角：左下", "角色位於畫面左側，氣泡擺放在人物右上方（預設推薦）"],
          ["`bottom_right`", "尖角：右下", "角色位於畫面右側，氣泡擺放在人物左上方"],
          ["`top_left`", "尖角：左上", "人物站在高處或特寫構圖，氣泡懸停在人物左下方"],
          ["`top_right`", "尖角：右上", "人物偏右上方時，將氣泡置於其下方避免遮擋臉部"],
          ["`thought`", "內心思考雲", "雲朵狀氣泡樣式，表現角色未說出口的心聲、回憶或悄悄話"],
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-db",
        text: "底層原理解析：確定性 id ve_bubble_... 與 bubble.db 雙寫同步",
      },
      {
        type: "p",
        text: "熟悉 Ren'Py 氣泡機制的開發者知道，引擎在執行時會優先讀取 `bubble.db[say_id]`（由內建氣泡編輯器寫入），其次才退回讀取 `bubble.tag_properties[image_tag]`。若僅依賴外部 `bubble.json`，一旦調整文案或打包關閉 `config.developer = False`，座標很容易錯位遺失。v1.0 為每個開啟自訂座標的氣泡節點自動產生確定性的語句識別符 `id ve_bubble_<標籤ID>_<節點ID>`，並在發言前同步更新 `bubble.tag_properties` 與 `bubble.db` 兩個字典，徹底杜絕開發版與正式版表現不一致的問題。",
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（氣泡角色 + 舞台拖曳）",
        codeTitle: "產生的標準 Ren'Py 氣泡腳本 (.rpy)",
        actionText: "建立 `kind=bubble` 角色 `eb` 並勾選 `retain=True`；在對話節點展開 `NVL / 氣泡 / 雙人對話`，勾選自訂座標，拖曳至 `(720, 140, 520, 180)` 並選擇 `尖角：左下`。",
        actionItems: [
          "角色 `eb` 自動綁定 `image=\"eb\"`",
          "氣泡座標支援舞台直拖或微調 `X / Y / W / H` 數值框",
          "匯出器自動附帶確定性 `id ve_bubble_...` 並雙寫 `bubble.db`",
        ],
        code: `define eb = Character(
    _("艾琳"),
    kind=bubble,
    retain=True,
    image="eb",
    who_color="#f26d5b"
)

label start:
    # @ve:node=label_start:dialogue_3
    $ bubble.tag_properties["eb"] = { "area": (720, 140, 520, 180), "properties": "bottom_left" }
    $ if getattr(bubble, "db", None) is not None: python_dict.update(bubble.db["ve_bubble_label_start_dialogue_3"], { "area": (720, 140, 520, 180), "properties": "bottom_left" })
    eb "對話氣泡可以直接在 16:9 舞台上拖曳與縮放！" id ve_bubble_label_start_dialogue_3`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-nvl",
        text: "NVL 全螢幕小說模式（kind=nvl）",
      },
      {
        type: "p",
        text: "當你需要大段心理描寫、日記摘錄、書信朗讀或視覺衝擊力極強的全螢幕獨白時，可以使用 **NVL 模式**。NVL 文字會在半透明暗幕上由上而下逐段堆疊，直到你主動執行 `nvl clear` 翻頁。",
      },
      {
        type: "figure",
        src: "./assets/guide/nvl-stage.png",
        alt: "16:9 舞台 NVL 全螢幕多行歷史預覽與 nvl clear 設定",
        caption: "畫中畫舞台會自動回溯上游相鄰的 NVL 節點並堆疊預覽，右側檢查器可一鍵設定本句前或本句後的 nvl clear 清屏時機。",
      },
      {
        type: "ul",
        items: [
          "**建立 NVL 角色**：在左側 `角色` 面板新建角色（例如變數 ID 為 `n`），將 `角色型別 (Kind)` 設為 `nvl`（匯出為 `kind=nvl`）。若希望呈現純粹的電子書旁白，可將顯示名稱留空，僅保留 `kind=nvl`。",
          "**控制翻頁時機 (`NVL 清屏`)**：在對話節點的 `NVL / 氣泡 / 雙人對話` 面板中，`NVL Clear` 下拉選單提供三個選項：`不清屏`（緊接上一行繼續堆疊）、`本句前清屏 (nvl clear)`（先清空畫面再顯示本句，適合開啟新的一頁）、`本句後清屏 (nvl clear)`（本句閱讀完畢後立即清空，適合結束 NVL 段落並切回 ADV）。",
          "**單句獨立成頁技巧**：若希望某一句重要獨白前後都清空畫面（獨立佔據一整頁），可將上一句末尾設為 `本句後清屏` 且將本句也設為 `本句後清屏`，或將本句設為 `本句前清屏`、下一句設為 `本句前清屏`，精準對齊每一次點擊翻頁。",
          "**舞台多行歷史預覽**：16:9 舞台內建上下文回放引擎，選取任意 NVL 節點時會自動沿上游連線回溯至最近一次 `nvl clear`，讓你直覺判斷目前頁面的行數是否即將溢出畫面底部。",
        ],
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（NVL 連續段落 + 翻頁）",
        codeTitle: "產生的標準 Ren'Py NVL 腳本 (.rpy)",
        actionText: "將第一條 NVL 節點設為 `本句前清屏`，中間節點設為 `不清屏`，末尾節點設為 `本句後清屏`，即可自然銜接回標準 ADV 對話。",
        actionItems: [
          "角色 `n` 設定 `kind=nvl`",
          "節點 1：`NVL Clear = Clear before line`",
          "節點 2：`NVL Clear = Clear after line`",
        ],
        code: `define n = Character(
    None,
    kind=nvl
)

label flashback_diary:
    nvl clear
    n "十月十二日，雨。天文台的鐵門從昨晚起就一直虛掩著。"
    n "如果明天放晴，我打算把那捲底片徹底沖洗出來。"
    nvl clear`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-multiple",
        text: "雙人同屏對話（multiple=2）",
      },
      {
        type: "p",
        text: "雙人同屏對話是 Ren'Py 非常出彩的戲劇演出手法，常用於「兩位角色異口同聲說出同一句話」、「左右分欄展示截然相反的內心吐槽」或「電話兩端的雙線交談」。v1.0 將此語法直接整合在單一對話節點內，無需拆成兩個容易出錯的節點。",
      },
      {
        type: "steps",
        items: [
          {
            title: "填寫第一位說話者與主台詞",
            text: "依常規方式選定第一位說話者（例如 `eileen`）並填寫她的主台詞。",
          },
          {
            title: "啟用雙角色同時發言",
            text: "展開檢查器裡的 **NVL / 氣泡 / 雙人對話**，勾選 **啟用雙角色同時發言 (Show 2 characters speaking simultaneously)**。",
          },
          {
            title: "選擇第二位說話者並輸入第二段台詞",
            text: "在展開的二級面板中選擇 `第二位說話者 (Second Speaker)`（如 `lucy`，也可設為旁白），填入 `第二段同屏台詞 (Second Line)`。此時 16:9 舞台會立刻呈現左右分欄的雙人同屏對話框預覽。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（啟用 multiple=2）",
        codeTitle: "產生的標準配對 (multiple=2) 程式碼",
        actionText: "主說話者選 `eileen`，勾選「啟用雙角色同時發言」，第二位說話者選 `lucy` 並填寫同屏台詞。",
        actionItems: [
          "單節點內直接維護配對台詞，拖曳連線不會拆散配對",
          "若主台詞含多空行段落，`(multiple=2)` 會自動附著在最後一段與第二段台詞配對",
        ],
        code: `label rooftop_sync:
    # @ve:node=label_rooftop_sync:dialogue_7
    eileen "我們甚至可以在同一瞬間說出兩段台詞！" (multiple=2)
    lucy "而且不需要手寫任何重複參數。" (multiple=2)`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-faq",
        text: "敘事模式常見問題與注意事項",
      },
      {
        type: "faq",
        items: [
          {
            q: "為什麼在遊戲裡切換回標準 ADV 對話時，畫面上還留著上一頁的 NVL 文字？",
            a: "這是因為最後一條 NVL 對話節點沒有執行 `nvl clear`。請在最後一條 NVL 節點的 `NVL / 氣泡 / 雙人對話` 面板中，將 `NVL Clear` 設為 **本句後清屏 (Clear after line)**，即可在玩家點擊進入下一句 ADV 前自動清空 NVL 圖層。",
          },
          {
            q: "我幫氣泡角色改了名字或換了立繪，匯出後會不會導致 00speechbubble.rpy 報錯？",
            a: "不會。只要角色型別維持為 `bubble`，匯出器會自動確保 `Character(..., kind=bubble, image=\"...\")` 含有合法的影像標籤，且每個啟用座標定位的節點都會同步更新 `bubble.tag_properties` 與確定性 `bubble.db[\"ve_bubble_...\"]`，即便在關閉開發者模式的打包正式版中也能穩定執行。",
          },
          {
            q: "使用雙人同屏對話 (multiple=2) 需要自己改寫 GUI 介面嗎？",
            a: "不需要。Ren'Py 8.x 預設專案的 `screens.rpy` 已內建 `multiple_dialogue` 樣式支援，編輯器產生的兩行連續 `(multiple=2)` 語句開箱即可左右並排顯示；若你在 GUI 設計器中自訂了 `say` 介面，請保留官方的 `multiple` 參數傳遞。",
          },
          {
            q: "同一對話節點中能同時開啟氣泡定位和雙人同屏嗎？",
            a: "語法上 Ren'Py 允許對氣泡角色使用 `multiple=2`，但在構圖上建議為雙人對話使用標準 ADV 分欄（視覺更清晰），或使用兩個依序相連且開啟 `retain=True` 的氣泡角色節點來模擬漫畫雙氣泡同屏，可控性更高。",
          },
        ],
      },
    ],
  },
  {
    id: "logic-variables",
    navTitle: "6. 分支、變數與邏輯控制",
    title: "分支、變數、持久存檔與邏輯控制",
    lead: "視覺小說的可玩性取決於分支結構與狀態記憶。本章深入講解選單選項（menu）、條件分流（if/elif/else）、多 Label 劇情架構（jump/call/return）、普通變數與跨周目持久變數（persistent.*），以及玩家輸入、Python 程式碼區塊與成就系統。",
    blocks: [
      {
        type: "h2",
        id: "logic-variables-menu",
        text: "玩家選項分支（menu 節點）",
      },
      {
        type: "p",
        text: "`Menu`（選項分支）節點用於在關鍵劇情處彈出互動按鈕，將故事走向交由玩家決定。在畫布中建立 `Menu` 節點後，右側檢查器允許你設定標題提示語、增刪任意數量的選項，並為個別選項設定解鎖條件。",
      },
      {
        type: "ul",
        items: [
          "**選單提示語 (Prompt / Caption)**：選填項目。填寫後，選項清單彈出時底部對話框會保留這段提示句（例如 `天台的鐵門緊鎖著，現在要怎麼做？`），讓玩家不必憑記憶猜測選項背景。",
          "**條件顯示選項 (`if ...`)**：每個選項皆支援獨立設定顯示條件。你可以選擇 **預設變數 (Default Variable)** 快捷模式直接挑選變數與比較運算子，或切換為自由 Python 運算式（如 `has_key`、`affection >= 3`）。條件為 `False` 時，該選項會自動隱藏。",
          "**多埠口分流與乾淨合流**：`Menu` 節點右側會為每個選項產生一個獨立輸出埠口。你可以將不同選項連向各自專屬的回饋台詞或變數修改節點，再把多條支線的尾端節點共同連回到**同一個下游主線節點**，即可實現乾淨的菱形合流，無需手動複製後續主線劇情。",
        ],
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（帶條件選項的 Menu 節點）",
        codeTitle: "產生的標準 Ren'Py menu 腳本",
        actionText: "新增 `Menu` 節點，填入 Prompt 提示語並加入 3 個選項，為第 3 個選項設定條件 `has_key`，將三個輸出埠口分別連向對應分支。",
        actionItems: [
          "空分支不會導致語法錯誤，匯出器會自動補上 `pass`",
          "建議把僅影響 2 到 5 句的輕量分支留在目前 Label 內合流，把整章分歧用 `Jump` 轉入獨立 Label",
        ],
        code: `label rooftop_door:
    menu:
        "天台的鐵門緊鎖著，現在要怎麼做？"
        "敲門試探裡面是否有人":
            eileen "有人在裡面嗎？"
            $ courage += 1
        "轉身回教室尋找線索":
            jump act1_classroom
        "用生鏽的銅鑰匙開門" if has_key:
            $ opened_rooftop = True
            jump rooftop_secret`,
      },
      {
        type: "h2",
        id: "logic-variables-condition",
        text: "自動條件分流（if / elif / else 節點）",
      },
      {
        type: "p",
        text: "與需要玩家點擊的 `Menu` 不同，`Condition`（條件判斷）節點會在背景靜默求值，依據目前好感度、道具持有狀態或跨周目通關紀錄自動把劇情導向不同分支。它是實現多結局判定、角色初次見面與重逢差分台詞的核心節點。",
      },
      {
        type: "ul",
        items: [
          "**多分支子句順序**：預設包含 `if` 與保底的 `else`，點擊檢查器中的新增按鈕可任意追加 `elif` 子句。Ren'Py 會嚴格由上而下逐條判斷，命中第一條為 `True` 的分支後便跳過其餘分支。",
          "**常用 Python 條件運算式**：支援標準數值比較（`affection >= 5`）、布林取反（`not met_lucy`）、字串精確比對（`showcase_mood == \"dusk\"`）、邏輯組合（`affection >= 5 and has_key`）、跨周目偵測（`persistent.saw_showcase_ending`）以及成就偵測（`achievement.has(\"true_ending\")`）。",
          "**務必維持 `else` 保底安全**：即使你認為所有條件都已被前面覆蓋，仍建議保留 `else` 支路連向預設劇情或安全結局，避免極端數值組合下出現無事發生的斷流狀況。",
        ],
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（三結局自動判定）",
        codeTitle: "產生的標準 if / elif / else 腳本",
        actionText: "新增 `Condition` 節點，將 `if` 設為 `persistent.saw_showcase_ending and affection >= 8`，追加一條 `elif` 為 `affection >= 5`，並將三個埠口分別連向不同結局的 `Jump` 節點。",
        actionItems: [
          "條件順序應遵循「最嚴格的條件排在最前面」",
          "支援在檢查器內以 `Default Variable` 圖形化拼裝條件，減少手打拼字錯誤",
        ],
        code: `label route_ending_check:
    if persistent.saw_showcase_ending and affection >= 8:
        jump true_ending
    elif affection >= 5:
        jump good_ending
    else:
        jump normal_ending`,
      },
      {
        type: "h2",
        id: "logic-variables-labels",
        text: "多 Label 劇情架構（jump、call 與 return）",
      },
      {
        type: "p",
        text: "當劇本超過 50 個節點時，把整部遊戲塞進單一 `start` 畫布會讓檢視畫面變得臃腫。你可以點擊頂部標籤下拉選單或左側 **標籤 (Labels)** 面板，依章節或事件拆分成多個獨立畫布（如 `start`、`act1_school`、`act2_rooftop`、`daily_shop`、`bad_ending`），再用 `Flow`（流程跳轉）節點將它們串聯起來。",
      },
      {
        type: "table",
        headers: ["流程指令", "執行機制", "輸出埠口行為", "典型使用場景"],
        rows: [
          ["`jump <label>`", "單向無返跳轉：直接移交執行權，不記錄返回點", "終止目前鏈條（不執行後續連線）", "章節切換（第一章 → 第二章）、進入路線分支、跳轉至各結局"],
          ["`call <label>`", "子程式呼叫：將目前位置壓入呼叫堆疊，待目標標籤執行 `return` 後回到此處繼續", "保留後續輸出埠口，返回後繼續往下走", "可重複使用的商店、每日養成事件、通用小遊戲、多次觸發的回憶片段"],
          ["`return`", "從目前呼叫返回；若位於頂層主流程，則結束本局遊戲並返回主選單", "終止目前鏈條", "子程式結尾歸還控制權，或各條結局末尾正常退回標題畫面"],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "區分 jump 與 call 的黃金法則",
        text: "切勿把需要返回的通用事件誤寫成 `jump`，否則目標標籤執行 `return` 時遊戲會直接退回主選單；反之，如果主線章節跳轉濫用 `call` 卻從不 `return`，呼叫堆疊會不斷累積並給存檔相容性帶來隱患。請牢記：**線性推進與結局用 `jump`，可複用子流程用 `call` + `return`**。",
      },
      {
        type: "h2",
        id: "logic-variables-state",
        text: "普通變數（default）與跨周目持久變數（persistent.*）",
      },
      {
        type: "p",
        text: "開啟左側 **變數 (Variables)** 面板並點擊 **新建變數 (New Variable)**，即可視覺化宣告遊戲狀態。編輯器所有變數皆採用 Ren'Py 官方推薦的 `default` 宣告語法，這代表變數不僅會在開始新遊戲時自動初始化，還能完整享有 Ren'Py 的**存檔持久化**與**滾輪回溯 (Rollback)** 保護。",
      },
      {
        type: "table",
        headers: ["Python 資料型別", "初始值寫法範例", "常見敘事用途"],
        rows: [
          ["布林值 (`bool`)", "`False` / `True`", "是否拿到鑰匙、是否觸發過隱藏對話、是否開啟二周目"],
          ["整數 / 浮點數 (`int` / `float`)", "`0` / `100` / `1.5`", "角色好感度、金錢、體力值、剩餘天數、調查進度"],
          ["字串 (`str`)", "`\"dusk\"` / `\"旅人\"`", "玩家自訂姓名、目前時段氛圍、選中路線識別碼"],
          ["串列 (`list`)", "`[]` / `[\"map\"]`", "背包道具清單、已解鎖線索清單"],
          ["字典 (`dict`)", "`{}` / `{\"eileen\": 0}`", "多角色好感度總表、任務完成狀態對應表"],
        ],
      },
      {
        type: "h3",
        id: "logic-variables-persistent",
        text: "一鍵開啟跨周目持久變數（persistent.*）",
      },
      {
        type: "p",
        text: "普通 `default` 變數隨單一存檔獨立保存，玩家點擊「開始新遊戲」就會全部重設。如果你要製作 **真結局二周目解鎖**、**CG 藝廊收集**、**多周目隱藏台詞** 或 **已通關結局標記**，只需在變數詳情頁勾選 **跨周目持久變數 (persistent.*)** 開關：",
      },
      {
        type: "ul",
        items: [
          "勾選後，編輯器會自動將變數的 `Store Path` 設為 `persistent`，並匯出標準語句 `default persistent.saw_showcase_ending = False`。",
          "持久變數儲存在 Ren'Py 全域持久資料檔中，跨存檔、跨新遊戲甚至重啟遊戲後依然永久保留。",
          "在劇情任意位置，只需新增一個 `Python` 節點寫入 `$ persistent.saw_showcase_ending = True` 即可永久點亮標記；在二周目開場即可透過 `Condition` 節點檢查 `persistent.saw_showcase_ending` 解鎖隱藏分支。",
          "**在台詞中即時插值顯示變數**：無論是普通變數還是持久變數，在任意 `Dialogue` 節點正文裡用方括號包裹變數名稱（例如 `[player_name]`、`[affection]`、`[showcase_mood]`），遊戲執行時就會自動替換為目前數值。",
        ],
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（普通變數 + 持久變數聯動）",
        codeTitle: "產生的標準 default 與 persistent 腳本",
        actionText: "在 `Variables` 面板建立 `showcase_mood = \"dusk\"`、`affection = 0`，再勾選持久開關建立 `persistent.saw_showcase_ending = False`；在畫布中用 Python 節點修改數值，並在對話中插值顯示。",
        actionItems: [
          "普通變數隨新遊戲重設，持久變數跨周目永久保留",
          "左側變數清單會以 `persistent` 標記直覺區分跨周目變數",
        ],
        code: `default showcase_mood = "dusk"
default affection = 0
default persistent.saw_showcase_ending = False

label ending_epilogue:
    $ affection += 2
    $ persistent.saw_showcase_ending = True
    eileen "現在是 [showcase_mood] 時分，我們的羈絆已經達到 [affection] 點。"
    if persistent.saw_showcase_ending:
        "系統提示：已永久解鎖二周目天台隱藏路線！"
    return`,
      },
      {
        type: "h2",
        id: "logic-variables-input-python-ach",
        text: "玩家輸入、Python 程式碼區塊與成就系統",
      },
      {
        type: "p",
        text: "除了基礎分支與變數外，v1.0 也為三類高頻系統功能提供了開箱即用的專用節點與側邊欄面板。點擊下方頁籤分別檢視詳細設定與產生程式碼：",
      },
      {
        type: "tabs",
        id: "logic-variables-advanced-tabs",
        tabs: [
          {
            label: "玩家輸入 (renpy.input)",
            blocks: [
              {
                type: "p",
                text: "新增 `Input`（輸入）節點後，可在檢查器中視覺化設定目標儲存變數（如 `player_name`）、提示文案（自動包裹 `_(\"...\")` 支援多語言翻譯）、預設值（`default`）、最大字元數（`length`）、最大像素寬度（`pixel_width`）、允許/排除字元集（`allow` / `exclude`）、密碼遮罩字元（`mask`）、去除首尾空白（`.strip()`）以及玩家留空時的預設退回值（`Fallback`）。",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# Input 節點標準匯出：含預設值、字數上限、去空白與空值預設退回
$ player_name = renpy.input(_("請輸入你的名字："), default="艾琳", length=16).strip()
if not player_name:
    $ player_name = "旅人"
eileen "初次見面，[player_name]！歡迎來到天文台。"`,
              },
            ],
          },
          {
            label: "Python 單行與多行程式碼區塊",
            blocks: [
              {
                type: "p",
                text: "`Python` 節點提供 **單行模式 (`$ ...`)** 與 **程式碼區塊模式 (`python:`)** 兩種形態。單行模式適合簡潔的變數加減或函式呼叫；多行區塊模式支援完整縮排邏輯，並可選配 `hide`（隱藏區域變數，避免汙染全域存檔空間）與 `in <store>`（指定自訂命名空間）。",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# 單行模式（Line）：快速修改變數或加入道具
$ inventory.append("rooftop_key")

# 多行模式（Block + hide）：計算複雜結算且不產生多餘存檔變數
python hide:
    bonus = 3 if showcase_mood == "dusk" else 1
    affection = min(10, affection + bonus)`,
              },
              {
                type: "callout",
                variant: "tip",
                title: "何時寫入 Python 節點，何時放入 Definitions？",
                text: "只修改狀態、增減道具或執行一次性計算時，使用畫布裡的 `Python` 節點；若要定義可重複使用的自訂類別、戰鬥公式函式或全域設定，請放入左側 `定義 (Definitions)` 的 `init python:` 區塊中，再於劇情節點裡以一行 `$ ...` 呼叫。",
              },
            ],
          },
          {
            label: "成就註冊與解鎖 (Achievements)",
            blocks: [
              {
                type: "p",
                text: "Ren'Py 內建了跨平台成就模組（無縫對接 Steam 成就與本地持久存檔）。首先在左側 **成就 (Achievements)** 面板註冊成就 ID、顯示標題、描述、可選的 Steam API 對應名稱（`steam=\"...\"`），以及進度型成就的 `stat_max` / `stat_modulo`；接著在畫布中放置 `Achievement` 節點執行 `grant`（解鎖）、`progress`（設定或累加進度）、`clear`（重設）或 `sync`（同步平台狀態）。",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# 左側 Achievements 面板自動匯出的初始化註冊程式碼
init python:
    achievement.register("rooftop_clear", steam="ACH_ROOFTOP_CLEAR")
    achievement.register("cg_collector", stat_max=10)

# 畫布 Achievement 節點匯出的執行期操作
label unlock_chapter_reward:
    $ achievement.grant("rooftop_clear")
    $ achievement.progress("cg_collector", achievement.get_progress("cg_collector") + (1))
    $ achievement.sync()`,
              },
            ],
          },
        ],
      },
      {
        type: "h2",
        id: "logic-variables-faq",
        text: "邏輯與變數除錯指南",
      },
      {
        type: "faq",
        items: [
          {
            q: "為什麼在條件裡寫 showcase_mood == dusk 會報 NameError？",
            a: "在 Python 運算式中，文字字串必須以雙引號或單引號包裹，否則引擎會把 `dusk` 當成一個未定義的變數名稱。正確寫法應為 `showcase_mood == \"dusk\"`。",
          },
          {
            q: "為什麼編輯器強制用 default 定義普通變數，而不是 define？",
            a: "在 Ren'Py 中，`define` 僅用於永不變動的常數（如角色物件、音訊路徑、GUI 樣式），它不會被寫入存檔也不會隨回溯復原；凡是遊戲過程中會變化的狀態（好感度、道具、旗標開關）都必須使用 `default`，編輯器在變數面板已為你徹底規範好這一點。",
          },
          {
            q: "如果在 Python 節點裡修改了 persistent.*，玩家捲動滑鼠滾輪回溯會復原嗎？",
            a: "不會。`persistent.*` 屬於全域跨周目資料，刻意設計為不受單局回溯或讀檔復原影響，因此非常適合記錄「已看過的結局」、「已解鎖 CG」與「成就狀態」；會隨劇情回退而還原的好感度或道具，請使用普通 `default` 變數。",
          },
          {
            q: "為什麼我把兩個選單選項的輸出埠口連向同一個下游節點後，匯出的程式碼裡下游劇情出現了兩次？",
            a: "這是圖結構線性化為縮排 `menu:` 語法時的正常展開行為，適合短小的合流片段。如果你的公共後續劇情很長（超過十幾個節點），推薦把公共主線放到一個獨立的 Label（例如 `after_rooftop_choice`），再於每條支線末端放置一個 `Jump` 節點跳轉過去，產生的 `.rpy` 程式碼就會極其乾淨且零重複。",
          },
        ],
      },
    ],
  },
  {
    id: "resources-productivity",
    navTitle: "7. 資源、音訊濾鏡與長篇效率",
    title: "資源管理、音訊濾鏡與長篇效率套件",
    lead: "面向中長篇視覺小說專案的完整工程化工具集：從左側全資源卡片、統一右鍵清理、三大音訊通道與 5 大零設定 AudioFilter 濾鏡，到視覺化素材拖放建節點、純文字/Markdown 劇本批次匯入，以及框選對齊、跨 Label 複製貼上、分組註解框與 60 步復原重做。",
    blocks: [
      {
        type: "h2",
        id: "resources-productivity-sidebar",
        text: "側邊欄全資源卡片體系（角色、圖片、分層立繪、Live2D 與定義）",
      },
      {
        type: "p",
        text: "Ren'Py Visual Editor 將「全域資源宣告」與「單一 Label 的劇情流」清楚分離。左側窄導覽列將全部專案級定義拆分為獨立面板，任何資源只需定義一次，即可在全專案所有章節、16:9 舞台與 GUI 設計器中反覆調用。",
      },
      {
        type: "table",
        headers: ["側邊欄面板", "管理內容與核心特性", "匯出的標準 Ren'Py 結構"],
        rows: [
          ["**角色 (Characters)**", "設定 ADV / NVL / Bubble 型別、名字顏色 `who_color`、關聯影像標籤 `image`、語音標籤 `voice_tag`、動態名稱 `dynamic=True` 與專屬樣式", "`define eileen = Character(...)`"],
          ["**圖片 (Images)**", "支援靜態背景/立繪、影片顯示物件 (`Movie`) 以及 **LayeredImage（分層立繪）** 的 `always` 基礎層與 `group` 互斥表情/服裝屬性組（含預設屬性標記）", "`image bg rooftop = \"...\"` / `layeredimage eileen:`"],
          ["**Live2D**", "匯入 Cubism `.model3.json` 模型，設定縮放 `zoom`、定位 `top / base / height`、動作循環 `loop`、過渡 `fade / seamless`、動作/表情目錄、非互斥屬性與別名對應", "`image hiyori = Live2D(...)` + `define config.gl2 = True`"],
          ["**音訊 (Audio)**", "依 `music` / `sound` / `voice` 通道歸檔音訊素材，支援瀏覽真實專案資料夾並直接在清單卡片內試聽", "`define audio.rooftop_bgm = \"audio/...\"`"],
          ["**變數與成就**", "集中管理 `default` 普通變數、`persistent.*` 跨周目變數與 `achievement.register(...)` 成就目錄", "`default ...` / `init python: achievement.register(...)`"],
          ["**定義 (Definitions)**", "管理進階 `config.*`、`gui.*`、`preferences.*`、自訂 `transform`、滑鼠游標、文字著色器與任意 `init python:` 輔助腳本", "`define ...` / `transform ...` / `init python:`"],
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-layered-live2d",
        text: "分層立繪（LayeredImage）與 Live2D 設定要點",
      },
      {
        type: "ul",
        items: [
          "**LayeredImage 分層換裝與差分**：在 `圖片 (Images)` 面板中新建圖片並將型別切為 `Layered Image`。將身體底圖與線稿放入 **Always Layers（常駐層）**，再依部位建立 **Groups（屬性組）**（如 `outfit` 組放校服/便服，`eyes` 組放微笑/驚訝），並為每組勾選一個 `Default` 預設屬性。之後在畫布的 `Image` 節點中即可像搭積木一樣下拉組合 `show eileen casual smile`。",
          "**序列影格與隨機眨眼工坊（Frames & Blink）**：雙擊任意圖片定義並勾選啟用 ATL 動畫後，即可進入視覺化的 **逐格與眨眼（Frames & Blink）** 工坊。支援從專案目錄批次選圖、逐格設定停留秒數（`Hold (s)`）與循環開關（`repeat`），更內建一鍵 **眨眼產生器（Blink Generator）**，只需指定睜眼/半閉/閉眼影格與隨機等待間隔，即可自動產生標準的 `choice: pause ...` + `repeat` 眨眼 ATL，並隨時切換至 **進階原始 ATL（Raw ATL Steps）** 精修。",
          "**Live2D 動作與表情對應**：在 `Live2D` 面板填入 `.model3.json` 路徑並在 `Catalog` 中列出可用 `Motions`（如 `idle`、`wave`）、`Expressions`（如 `smile`、`angry`、`null`）與 `Aliases`（如 `smile = exp_00`）。需要特別留意：Live2D 依賴 Ren'Py 的 `config.gl2 = True` 與原生 Cubism SDK，且 **Ren'Py Web 網頁版不支援 Live2D 播放**，桌面端與行動裝置可正常執行。",
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-context-delete",
        text: "統一右鍵刪除選單（Unified Right-Click Delete）",
      },
      {
        type: "p",
        text: "在長篇專案迭代中，經常需要快速清理廢棄的測試角色、暫存圖片或不再使用的變數。v1.0 為全部側邊欄資源卡片統一接入了 **右鍵刪除選單**：直接在 **Characters（角色）**、**Images（圖片）**、**Audio（音訊）**、**Live2D**、**Variables（變數）**、**Achievements（成就）** 或 **Definitions（定義）** 卡片上點擊滑鼠右鍵，即可一鍵執行刪除，無需先雙擊進入詳情頁再捲到底部找刪除按鈕。",
      },
      {
        type: "callout",
        variant: "tip",
        title: "安全刪除工作流程",
        text: "清理完多餘資源後，建議順手點擊頂部工具列的 **檢查腳本 (Check)** 按鈕執行真引擎 `Ren'Py Lint`。若畫布中仍有遺留節點引用了剛刪除的資源，Lint 抽屜會立即定位到出錯節點並支援一鍵跳轉修復。",
      },
      {
        type: "h2",
        id: "resources-productivity-audio",
        text: "音訊通道與 5 大零設定 AudioFilter 音訊濾鏡",
      },
      {
        type: "p",
        text: "聲音氛圍是視覺小說沉浸感的一半。新增 `Audio` 節點即可精細控制背景音樂、音效與配音的播放、排隊、淡入淡出和即時音訊濾鏡，無需手寫複雜的音訊濾鏡實例化程式碼。",
      },
      {
        type: "figure",
        src: "./assets/guide/audio-filter.png",
        alt: "Audio 節點檢查器中的音訊濾鏡預設與 replace=True 選項",
        caption: "右側 Audio 節點檢查器支援一鍵選擇 5 大內建 AudioFilter 預設並勾選 replace=True 即時套用於正在播放的音訊；左側同時展示了 persistent 持久變數卡片。",
      },
      {
        type: "h3",
        id: "resources-productivity-audio-channels",
        text: "三大音訊通道與播放控制參數",
      },
      {
        type: "ul",
        items: [
          "**通道選擇 (`Channel`)**：`music` 專用於背景音樂（預設循環播放，切曲自然）；`sound` 用於單次觸發的環境音或動作音效（如開門、雷聲、手機震動）；`voice` 對應角色語音通道。",
          "**動作類型 (`Node Action`)**：`play` 立即播放指定曲目；`queue` 將曲目加入目前通道佇列，待正在播放的曲目自然播完後無縫銜接（非常適合前奏 + 循環主旋律拼接）；`stop` 停止目前通道播放。",
          "**精細聽感參數**：可分別設定 `Fade In`（淡入秒數）、`Fade Out`（停止時的淡出秒數）、`Volume`（相對音量，如 `0.75`）、`Loop`（強制循環）以及 **If Changed (`if_changed`)**。勾選 `If Changed` 後，若目標 BGM 目前已在播放，切入新場景或跨 Label 跳轉時不會生硬地從 00:00 重頭播放。",
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-audio-filters",
        text: "5 大零設定 AudioFilter 濾鏡預設與即時生效（replace=True）",
      },
      {
        type: "p",
        text: "Ren'Py 8.x 引入了強大的原生音訊 DSP 濾鏡管線 `renpy.audio.filter`。v1.0 將視覺小說最常用的 5 種聲學氛圍封裝為零設定下拉預設，並提供 **清除濾鏡（恢復原聲）** 與 **立即套用於正在播放的音訊 (`replace=True`)** 開關：",
      },
      {
        type: "table",
        headers: ["預設 ID", "檢查器繁體中文選項", "自動產生的 Ren'Py 濾鏡運算式", "推薦演出場景"],
        rows: [
          ["`reverb`", "回憶混響 (Reverb)", "`renpy.audio.filter.Reverb(0.65)`", "回憶片段、空曠禮堂、超現實空間獨白"],
          ["`phone`", "電話 / 通訊音", "`[renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)]`", "手機通話、對講機聯絡、耳機遠端通訊"],
          ["`muffled`", "門外悶音 (Lowpass)", "`renpy.audio.filter.Lowpass(500)`", "隔門偷聽、推門離開喧鬧派對、人物昏迷甦醒前"],
          ["`underwater`", "水下 / 夢境低通", "`[renpy.audio.filter.Lowpass(350), renpy.audio.filter.Reverb(0.45)]`", "潛入水中、夢境抽離感、意識模糊的慢鏡頭"],
          ["`highpass`", "廣播高通 (Highpass)", "`renpy.audio.filter.Highpass(900)`", "校園喇叭廣播、車站播音、老式收音機新聞"],
          ["`clear`", "清除濾鏡（恢復原聲）", "`None`", "回憶結束、掛斷電話或推門入場，瞬間恢復清晰原聲"],
          ["空值（預設）", "保持目前濾鏡", "不輸出濾鏡語句", "沿用通道目前濾鏡狀態，適合普通切曲"],
        ],
      },
      {
        type: "p",
        text: "**為什麼預設勾選 `replace=True` 至關重要？** 如果不帶 `replace=True`，Ren'Py 只會在**下一首**新播放的曲目上套用濾鏡；而勾選 `replace=True` 後，濾鏡會毫秒級平滑套用於**此刻正在播放的音訊串流**，音樂進度完全不斷檔！例如主角從喧鬧的大廳推門走到走廊，只需放置一個 `Audio` 節點將 `music` 設為 `muffled` + `replace=True`，就能瞬間聽見隔著門板的低沉悶音，進屋時再用 `clear` 還原。",
      },
      {
        type: "split",
        actionTitle: "編輯器視覺化操作（門外悶音 + 電話聲 + 恢復原聲）",
        codeTitle: "產生的標準 AudioFilter 與播放腳本",
        actionText: "先播放背景樂並勾選 `If Changed`；離開房間時選 `門外悶音 (Lowpass)` + `replace=True`；接起電話時在 `voice` 通道啟用 `電話 / 通訊音`；結束通話後切回 `清除濾鏡（恢復原聲）`。",
        actionItems: [
          "濾鏡狀態綁定在通道層級，回憶或通話結束後記得用 `clear` 清除",
          "支援在 `play`、`queue` 與 `stop` 節點上靈活疊加濾鏡切換",
        ],
        code: `label hallway_call:
    # 播放派對 BGM，且重複進入時不重頭播放
    play music audio.party_theme loop fadein 1.0 volume 0.8 if_changed

    # 主角走到走廊外：即時替正在播放的 BGM 加上門外悶音濾鏡
    $ renpy.music.set_audio_filter("music", renpy.audio.filter.Lowpass(500), replace=True)

    # 接通來電：替 voice 通道套用電話/通訊帶通濾鏡
    $ renpy.music.set_audio_filter("voice", [renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)], replace=True)
    voice "audio/voice/lucy_phone_01.ogg"
    lucy "喂？你現在還在樓頂嗎？訊號有點不太好……"

    # 掛斷電話並回到室內：清空雙通道濾鏡恢復原聲
    $ renpy.music.set_audio_filter("voice", None, replace=True)
    $ renpy.music.set_audio_filter("music", None, replace=True)`,
      },
      {
        type: "h2",
        id: "resources-productivity-asset-dnd",
        text: "視覺化素材瀏覽器、內嵌試聽與拖放建節點",
      },
      {
        type: "p",
        text: "當編輯器透過本地橋接開啟真實 Ren'Py 專案時，左側 `圖片 (Images)` 與 `音訊 (Audio)` 清單會自動升級為**視覺化素材瀏覽器**，徹底消除「一邊翻資源資料夾、一邊手打檔名」的低效割裂感：",
      },
      {
        type: "ul",
        items: [
          "**真實縮圖預覽**：已關聯 `game/images/` 檔案的靜態圖與分層立繪卡片會自動載入即時縮圖，一眼辨認背景色調與角色差分。",
          "**音訊卡片內嵌試聽**：每張音訊卡片右側皆內建一鍵試聽 / 停止按鈕，直接播放 `game/audio/` 下的真實 OGG/MP3/WAV 檔案，邊聽情緒邊編排劇情。",
          "**直接拖曳到畫布自動建節點**：按住任意圖片或音訊卡片拖放到畫布空白處，編輯器會依素材類型智慧產生已預填全部欄位的節點：",
        ],
      },
      {
        type: "table",
        headers: ["拖放的素材卡片", "智慧識別規則", "自動產生的畫布節點"],
        rows: [
          ["背景圖片卡片", "分類為 `bg` 或名稱以 `bg` 開頭（如 `bg_rooftop`、`bg classroom`）", "`Image` 節點（模式自動設為 `scene`，標題 `Scene <名稱>`）"],
          ["立繪 / 道具圖片卡片", "其他非背景圖片定義（如 `eileen smile`）", "`Image` 節點（模式自動設為 `show`，標題 `Show <名稱>`）"],
          ["音訊素材卡片", "依據資源的 `channel` 或分類（`bgm` / `sfx` / `voice`）自動對應通道", "`Audio` 節點（動作設為 `play`，已綁定資源與正確通道）"],
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-batch-import",
        text: "純文字與 Markdown 劇本批次匯入",
      },
      {
        type: "p",
        text: "長篇視覺小說作者通常習慣先在 Markdown、Obsidian、Notion 或記事本中一口氣起草幾百行對白，再進入編輯器加工演出。點擊畫布底部工具列的 **劇本批次匯入 (Batch Import Script)** 按鈕，即可在幾毫秒內把 50 行乃至數百行純文字草稿一次性轉為首尾相連、蛇形整齊排布的對話節點鏈。",
      },
      {
        type: "figure",
        src: "./assets/guide/batch-import.png",
        alt: "劇本批次匯入彈窗與即時對話區塊計數徽章",
        caption: "批次匯入彈窗會即時統計識別出的對話區塊數量，支援一鍵自動建立缺失角色並無縫接續在目前選中節點之後。",
      },
      {
        type: "h3",
        id: "resources-productivity-import-syntax",
        text: "支援的劇本文字語法與智慧排版規則",
      },
      {
        type: "ul",
        items: [
          "**中英文冒號與 Markdown 粗體**：原生識別 `Speaker: Line`、`角色：台詞` 以及 Markdown 粗體格式 `**艾琳**：台詞`、`__Eileen__: Line`，並自動剝離台詞外層多餘的 `「」`、`\"\"` 或 `“”` 引號。",
          "**旁白自動歸類**：不帶冒號的純文字行，或說話者為 `Narrator`、`旁白`、`敘述`、`叙述`、`旁白君` 的條目，皆會自動產生旁白對話節點。",
          "**Markdown 結構降噪**：自動跳過 `#` 至 `######` 各級標題與 `---` 分隔線，同時剝離 `- `、`* `、`> ` 等清單與引用前綴，可直接整段複製 Markdown 劇本大綱。",
          "**場景提示行保留提醒**：如果在貼上的文字中夾雜了 `scene bg_rooftop` 這類無冒號切景備忘行，解析器會先將其保留為一條旁白佔位節點（如上方截圖 5 行文字即時顯示 `5 dialogue block(s) ready`），方便你在匯入後精準定位切景位置，再拖入真實 `Scene` 節點替換。",
          "**蛇形網格自動排布**：批次產生的節點會依每行 5 欄、奇偶行交替（由左至右 → 折返由右至左）的蛇形矩陣布局，相鄰節點間距緊湊（橫向 `320px`、縱向 `200px`），徹底避免換行時拉出橫穿全畫面的凌亂長斜線。",
        ],
      },
      {
        type: "code",
        lang: "markdown",
        code: `## 第一幕：天台重逢
---
> 旁白：傍晚的風拂過鐵絲網，遠處的城市燈火次第亮起。
**艾琳**：你比約定時間晚了五分鐘喔。
- 露西：「抱歉，路上遇到老師問了點事。」
Eileen: 沒關係，日落剛好才開始。`,
      },
      {
        type: "steps",
        items: [
          {
            title: "設定「自動建立未定義的角色」",
            text: "預設勾選。解析器會先依顯示名稱或變數 ID（忽略大小寫）比對既有角色；若遇到劇本裡新登場的人物，會自動建立標準 `adv` 角色並指派合法的變數 ID（純中文名自動指派 `char_N` 並保留中文顯示名稱）。",
          },
          {
            title: "設定「從目前選中節點之後接續串聯」",
            text: "預設勾選。先在畫布中點選某個節點作為起點（例如剛拖放好的 `Scene bg_rooftop`），再開啟批次匯入彈窗並點擊 **一鍵產生節點鏈 (Generate Blocks)**，新產生的整條對話鏈就會自動連線接在該節點右側。",
          },
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-graph-tools",
        text: "長篇節點圖效率套件：多選、對齊、跨 Label 複製、分組框與 60 步復原",
      },
      {
        type: "p",
        text: "當單一章節成長到上百個節點時，畫布的整理與重構效率直接決定開發體驗。v1.0 內建了一整套專業級節點圖生產力工具：",
      },
      {
        type: "steps",
        items: [
          {
            title: "框選多選與成組平移",
            text: "按快捷鍵 [[V]] 切換至框選模式（或直接在畫布空白處按住 [[Shift]] 拖曳拉出選框），也可按住 [[Shift]] 逐一點擊節點增減選取範圍。選中 2 個以上節點後，拖曳任意一個已選節點即可整體同步平移，連線即時跟隨重繪。",
          },
          {
            title: "懸浮批次對齊工具列",
            text: "多選 2 個以上節點時，畫布底部自動彈出批次工具列，支援一鍵 **靠左對齊 (Align Left)**、**靠上對齊 (Align Top)**、**水平均分 (Distribute)**（3 個以上節點自動等距排布）、**建分組框 (Group)**、**複製 (Copy)** 與 **批次刪除 (Delete)**。",
          },
          {
            title: "跨 Label 子圖複製貼上（Ctrl+C / Ctrl+V）",
            text: "選取單一或多個節點按 [[Ctrl+C]]，編輯器會自動過濾掉不可重複的 `start` 節點，並將所選節點及其**全部內部連線**打包進剪貼簿。切換至任意其他 Label 畫布按 [[Ctrl+V]]，系統會自動重新對應全新節點 ID 與連線 ID，並以 `+48px` 遞增偏移落位，瞬間複用複雜演出範本或每日流程。",
          },
          {
            title: "分組註解框（Group Comment Boxes）",
            text: "點擊畫布底部工具列的 **新增分組註解框**，或在多選節點後點擊批次列的 **建分組框**，即可用半透明色塊包裹整段劇情幕次（例如「序章：校門偶遇」、「線索調查分支」）。分組框支援直接點擊標題重新命名、循環切換 5 種柔和配色（岩灰 Slate / 珊瑚 Coral / 青綠 Teal / 靛藍 Indigo / 琥珀 Amber）、拖曳右下角縮放範圍，且**按住標題列拖曳時會自動攜帶框內所有節點一起移動**。",
          },
          {
            title: "60 步全專案快照復原與重做（Ctrl+Z / Ctrl+Y）",
            text: "工作台內建深度高達 **60 步** 的完整專案狀態歷史堆疊，涵蓋節點增刪、批次移動、連線變動、分組框調整、劇本批次匯入與屬性編輯；針對連續打字做了 `450ms` 智慧合併，按 [[Ctrl+Z]] 復原時以整段語意為單位回退，按 [[Ctrl+Y]] 或頂部重做按鈕隨時還原。",
          },
        ],
      },
      {
        type: "table",
        headers: ["快捷鍵 / 操作", "功能說明"],
        rows: [
          ["[[V]]", "切換畫布框選模式（框選結束後自動恢復普通拖曳游標）"],
          ["[[Shift]] + 空白處拖曳", "臨時拉出框選矩形，累加選取多個節點"],
          ["[[Shift]] + 單擊節點", "將該節點加入或移出目前多選集合"],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "複製選中子圖並保留內部連線，支援跨 Label 貼上"],
          ["[[Delete]] / [[Backspace]]", "批次刪除目前選中的多個節點（自動保留 start 入口節點）"],
          ["[[Ctrl+Z]] / [[Ctrl+Y]]", "60 步復原 / 重做全專案狀態快照"],
          ["[[Esc]]", "清空目前多選狀態並退出框選模式"],
          ["[[Ctrl+K]]", "隨時喚出全域命令面板，快速跳節點、切 Label 或新增積木"],
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-faq",
        text: "資源與長篇協作常見問題",
      },
      {
        type: "faq",
        items: [
          {
            q: "為什麼我用 Audio 節點開啟了回憶混響 (reverb) 濾鏡，跳到下一章後音樂還是帶著回音？",
            a: "Ren'Py 的音訊濾鏡是綁定在通道（例如 `music` 或 `voice`）上的持久狀態，不會因為執行 `jump` 或播放新曲目而自動取消。請在回憶或通話結束的出口處新增一個 `Audio` 節點，把對應通道的濾鏡預設選為 **清除濾鏡（恢復原聲）**（匯出 `set_audio_filter(..., None, replace=True)`）。",
          },
          {
            q: "把圖片卡片拖曳到畫布上時，為什麼有的變成 Scene 節點，有的變成 Show 節點？",
            a: "拖放引擎會自動偵測圖片定義的分類與命名：若分類為背景 (`bg`) 或圖片名稱以 `bg` 開頭（如 `bg_rooftop`、`bg classroom`），會自動產生切換背景用的 `Image (scene)` 節點；其他名稱預設按立繪/前景處理，產生 `Image (show)` 節點。你隨時也能在右側檢查器裡手動切換模式。",
          },
          {
            q: "跨 Label 複製貼上多個節點時，原來的連線會遺失嗎？",
            a: "被選中的節點**彼此之間**的所有內部連線都會完整保留並自動更新為新節點 ID；指向選區外部節點的連線會自動中斷，以免汙染目標 Label 的拓撲結構。貼上後只需將首尾接上目標 Label 的主線即可。",
          },
          {
            q: "分組註解框會影響匯出的 .rpy 腳本程式碼或遊戲效能嗎？",
            a: "完全不會。分組註解框屬於純編輯器視覺化輔助資料，僅儲存在 `visual_editor/project.json` 專案檔案中，不會向 `.rpy` 注入任何多餘語句，零執行期開銷，可以放心大量使用來梳理長篇故事結構。",
          },
        ],
      },
    ],
  }
);
