window.MANUAL_CHAPTERS["zh-TW"].push(
  {
    id: "stage-positioning",
    navTitle: "8. 16:9 舞台與精確站位原理",
    title: "16:9 舞台導演基礎與精確站位原理",
    lead: "告別盲猜小數座標與反覆重啟遊戲試錯。本章系統講解 Ren'Py Visual Editor 的雙態 16:9 即時舞台、相對/像素座標系、圖釘式錨點模型、旋轉零漂移樞軸原理與圖層排序，讓你在瀏覽器裡拖出的每一像素都與 Ren'Py 8.5.2 真機算繪完全對齊。",
    blocks: [
      {
        type: "figure",
        src: "./assets/stage-director.png",
        alt: "Ren'Py Visual Editor 全螢幕 16:9 舞台導演與統一 NLE 動畫工作室",
        caption: "全螢幕 16:9 舞台導演（動畫模式）：頂欄支援「靜態 | 動畫」一鍵切換與 60 步復原重做，中央為可縮放畫外工作區 16:9 舞台，右側為 CapCut 式「畫面 | 動畫」檢查器，底部為固定比例多角色 NLE 時間軸。",
      },
      {
        type: "h2",
        id: "stage-positioning-dual-stage",
        text: "浮動即時舞台與全螢幕舞台導演",
      },
      {
        type: "p",
        text: "在傳統手寫 `.rpy` 流程中，調整一個立繪的站位往往需要「修改座標 → 儲存 → 按 Shift+R 重新載入 → 目測偏差 → 再改程式碼」。Visual Editor 將這套閉環拆解為**浮動即時舞台（Floating PiP）**與**全螢幕舞台導演（Fullscreen Stage Director）**兩種無縫銜接的工作態：",
      },
      {
        type: "table",
        headers: ["工作態", "典型用途", "開啟與互動方式", "顯示內容"],
        rows: [
          [
            "**浮動 16:9 即時舞台（PiP）**",
            "編排節點圖時隨時確認畫面構圖、對話排版與立繪出場狀態",
            "按快捷鍵 [[P]] 或點擊畫布工具列開關；拖曳標題列移動，拖曳右下角縮放（`280px` 到 `580px`），點收合按鈕摺疊為細條",
            "同步還原目前選中節點的背景、全部場上立繪、鏡頭視角與真實 `gui.rpy` 對話框/氣泡/NVL 外觀",
          ],
          [
            "**全螢幕 16:9 舞台導演**",
            "在可縮放畫外工作區中拖曳擺位、調整縮放/旋轉/混合模式/模糊/裁切/調色，以及切換至動畫模式編排多角色關鍵幀與預設動效",
            "點擊右上角浮動視窗的 **展開（Expand）** 按鈕，或直接**雙擊浮動視窗畫面**進入",
            "可縮放 16:9 畫外工作區、左下角毛玻璃輔助列（安全區/輔助線/軌跡/洋蔥皮）、右側「畫面 | 動畫」檢查器、底部多角色 NLE 時間軸與 ATL 程式碼預覽抽屜",
          ],
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-context-replay",
        text: "上下文回放引擎：如何做到 50ms 內還原整場畫面",
      },
      {
        type: "p",
        text: "當你在節點圖中點擊任意一個 `Dialogue`、`Image`、`Camera` 或 `Pause` 節點時，內建的上下文回放引擎（Context Replay）會立即沿著執行路徑回溯至該節點，在 **50ms 以內**自動重建整個舞台快照，無需你手動重複指定背景與前序角色：",
      },
      {
        type: "ul",
        items: [
          "**完整上游路徑追蹤**：從 `start` 節點出發順著連線回放所有 `scene`（清場換背景）、`show`（出場/更換差分表情/繼承位置）、`hide`（離場）與 `camera` 狀態；即便你正在搭建一段尚未連回 `start` 的草稿子鏈，引擎也會沿入邊逆向追溯到該草稿鏈起點，絕不會遺失上游背景與角色。",
          "**跨分支路徑切換**：如果上游存在 `Menu`（選項分支）或 `If`（條件分支），浮動視窗底部的分支列會自動出現可點擊的分支標籤，讓你一鍵切換「走路線 A 時的立繪組合」與「走路線 B 時的立繪組合」。",
          "**浮動視窗快捷按鈕**：標題列內建 4 個高頻工具按鈕，依序為**播放動效/轉場預覽**、**從目前節點啟動真機 Ren'Py 試玩**、**展開全螢幕舞台導演**以及**收合預覽窗**；你的視窗位置、寬度與收合狀態會自動記住在本機儲存中。",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-director-session",
        text: "全螢幕導演中的安全編輯：套用並關閉 vs 放棄變更",
      },
      {
        type: "p",
        text: "進入全螢幕舞台導演後，所有拖曳、改參數、試播動效都在**暫存草稿狀態（Draft）**中運行，不會在調到一半時破壞原節點資料。離開時請留意頂部工具列三個按鈕的差異：",
      },
      {
        type: "ul",
        items: [
          "**預設「靜態」模式 + 一鍵切換「動畫」**：開啟尚未製作動畫的節點時，預設進入滿版乾淨的 **靜態** 擺位態（隱藏時間軸、播放控制項與 `< ◇ >` 菱形，專心拖拉構圖）；點擊頂欄 **動畫** 或右側 **動畫** 預設分頁即可展開多角色時間軸，已帶動畫的節點重新開啟則會自動處於動畫態。切回靜態時，本輪已編排的動畫會被安全暫存（`動畫` 按鈕右上角出現提示圓點），再點回動畫或按 [[Ctrl+Z]] 即可無損還原。",
          "**可縮放畫外工作區（Pasteboard）與即時 HUD**：在舞台畫布滾動滑鼠滾輪可自由縮放檢視比例（`35%` 至 `250%`，頂欄支援 `- / Fit / +`），按住滑鼠中鍵或 [[Alt]] + 拖曳可平移畫布；16:9 畫面外帶有半透明暗色遮罩，拖到畫外待命的立繪依然清晰可見且可直接拖回。拖曳、縮放或旋轉時，舞台頂部中央會浮現即時座標、角度與倍率 HUD。",
          "**60 步視窗內復原/重做與安全離開**：支援 [[Ctrl+Z]] / [[Ctrl+Y]] 與頂欄 `↶ / ↷` 按鈕隨時回退操作；點擊 **套用並關閉（Apply & Close）** 或 **返回節點圖（Back to Graph）** 將全部修改（含多角色聯調變動）寫回節點，點擊 **放棄變更（Discard）** 則完整復原本輪草稿。",
          "**多角色直接點選切換**：直接點擊 16:9 舞台上的另一位角色，或在動畫模式底部時間軸的「圖層與軌道」樹狀清單中點擊任意角色/鏡頭/背景列，即可無縫切換目前編輯目標，無需反覆關閉視窗。",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-coords",
        text: "兩種座標系：0-1 相對比例與 px 邏輯像素",
      },
      {
        type: "p",
        text: "在右側檢查器「畫面 → 基礎 → 位置大小」標題列旁，有一個 **`0-1` / `px`** 切換開關，對應 Ren'Py 引擎原生的兩種座標語意。點擊切換時，編輯器會自動依目前專案解析度（預設 `1920x1080`）做等價換算（連同既有位置關鍵幀與弧線控制點一併轉換），立繪在畫面上**不會產生任何跳動**。此外，檢查器中所有數值標籤（`縮放`、`X`、`Y`、`旋轉`、`不透明度`、`ΔX`、`ΔY`）皆支援**按住滑鼠左右滑動調值（Scrubbing）**與**雙擊復位預設**。",
      },
      {
        type: "table",
        headers: ["座標模式", "Ren'Py 資料型別", "1920x1080 舞台範例", "適用場景與優勢"],
        rows: [
          [
            "**相對比例（`0-1`）**",
            "Python 浮點數（`float`），如 `0.34`、`1.0`、`0.0`",
            "`xpos 0.34 ypos 1.0` 等價於橫座標 `0.34 * 1920 = 652.8px`，縱座標 `1.0 * 1080 = 1080px`",
            "**預設推薦**。未來若將專案從 `1280x720` 升級到 `1920x1080` 或 `2560x1440`，角色依然精準維持在畫面 34% 的黃金比例位置。",
          ],
          [
            "**邏輯像素（`px`）**",
            "Python 整數（`int`），如 `653`、`1080`、`0`",
            "`xpos 653 ypos 1080` 直接將錨點釘死在虛擬畫布第 `653` 欄、第 `1080` 列像素上",
            "適合需要與背景道具逐像素嚴密對齊的場景（例如讓立繪手肘剛好靠在背景窗台邊緣，或將提示圖示對齊到固定 HUD 卡片）。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "Ren'Py 座標最經典的新手陷阱：整數 1 與浮點數 1.0 完全不同",
        text: "在 Ren'Py 中，`ypos 1.0`（浮點數）代表螢幕最底部（1080px），而 `ypos 1`（整數）代表距離螢幕最頂端僅有 **1 個像素**！使用 Visual Editor 時無需擔心手滑漏寫小數點：在 `0-1` 模式下，程式碼產生器會自動將整數邊界格式化為 `0.0` 與 `1.0`；在 `px` 模式下則嚴格輸出四捨五入後的整數。",
      },
      {
        type: "h3",
        id: "stage-positioning-offset",
        text: "用 xoffset 與 yoffset 做非破壞性像素微調",
      },
      {
        type: "p",
        text: "`xoffset` 與 `yoffset` 永遠以**虛擬整數像素**為單位，在 `xpos / ypos` 定位完成後再疊加上去，實際錨點落點為：`螢幕座標 = 解析後的 xpos/ypos + offset`。它有兩個極為實用的實戰技巧：",
      },
      {
        type: "ul",
        items: [
          "**半身立繪下沉貼邊**：把角色留在 `ypos 1.0`，再加 `yoffset 24`，既保留了清晰的底部基準語意，又把立繪底邊順滑沉出畫面 `24px`，防止輕微震動或縮放時底部露出白邊。",
          "**動效與站位解耦**：做「從左側滑入」或「點頭/小跳」動畫時，只改 `xoffset` 或 `yoffset`（例如 `xoffset -280` 過渡到 `xoffset 0`），就能讓同一套進場動畫直接套用於 `left`、`center`、`right` 任意站位，而不會覆蓋原本的 `xpos`。",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-anchor",
        text: "錨點原理：圖釘與釘孔的直覺模型",
      },
      {
        type: "p",
        text: "許多初學者總是分不清 `xpos` 與 `xanchor`，其實只要記住一個生活比喻：**把角色立繪想像成一張海報，`xanchor / yanchor` 是你把圖釘扎在海報本身的哪個位置（0.0 是左/上邊，0.5 是正中，1.0 是右/下邊）；而 `xpos / ypos` 是舞台牆壁上釘孔的位置。**算繪時，Ren'Py 會把海報上的圖釘嚴格對準牆壁上的釘孔。",
      },
      {
        type: "code",
        lang: "text",
        code: "立繪左上角 X = (xpos 換算像素 + xoffset) - (xanchor * 立繪縮放後寬度)\n立繪左上角 Y = (ypos 換算像素 + yoffset) - (yanchor * 立繪縮放後高度)",
      },
      {
        type: "ul",
        items: [
          "**為什麼角色立繪預設使用 `xanchor 0.5, yanchor 1.0`（底邊置中 `BC`）**：視覺小說裡不同角色身高各異（有的立繪 `920px` 高，有的 `760px` 高）。把圖釘扎在腳底正中（`0.5, 1.0`）並掛到螢幕底邊（`ypos 1.0`），無論誰上場都能穩穩踩在底邊線上；而且當你調大 `zoom` 湊近鏡頭時，角色會以腳底為樞軸自然向上放大，不會莫名飄到半空。",
          "**為什麼圖示、道具、CG 特效與鏡頭預設使用 `xanchor 0.5, yanchor 0.5`（正中心 `C`）**：把圖釘扎在圖片正中央並掛到 `(0.5, 0.5)`（即 `truecenter`），縮放時會向四周均勻擴張，旋轉時也會圍繞畫面中心原地轉動。",
          "**九宮格錨點選擇器不跳動重定位**：在右側檢查器的「錨點位置」3x3 九宮格（`TL` / `TC` / `TR` / `ML` / `C` / `MR` / `BL` / `BC` / `BR`）中點擊任意格子時，編輯器會自動反算新的 `xpos / ypos`，讓立繪**原地不動、只換樞軸**，徹底省去手動換算。",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-presets",
        text: "6 個一鍵站位快捷按鈕詳解",
      },
      {
        type: "p",
        text: "展開右側檢查器「畫面 → 基礎」底部的 **「偏移 / 站位預設 / 錨點」** 折疊區，即可看到 6 個與 Ren'Py 經典站位完全一致的快捷按鈕（以及 3x3 九宮格錨點選擇器與像素偏移輸入框）；而在「位置大小」卡片底部還常駐有一排 6 向對齊（靠左/水平置中/靠右/靠上/垂直置中/靠下）與水平/垂直翻轉圖示列：",
      },
      {
        type: "table",
        headers: ["按鈕名稱", "對應 Ren'Py 語意", "座標與錨點參數", "典型用法"],
        rows: [
          ["`left`", "左邊緣對齊", "`xpos 0.0 ypos 1.0 xanchor 0.0 yanchor 1.0`", "雙人或三人對話時的左側角色，立繪左邊緣緊貼畫面左邊界"],
          ["`center`", "底部置中（預設）", "`xpos 0.5 ypos 1.0 xanchor 0.5 yanchor 1.0`", "單人特寫、主角獨白或三人構圖中的中心焦點角色"],
          ["`right`", "右邊緣對齊", "`xpos 1.0 ypos 1.0 xanchor 1.0 yanchor 1.0`", "雙人或三人對話時的右側角色，立繪右邊緣緊貼畫面右邊界"],
          ["`truecenter`", "畫布正中心", "`xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5`", "物品展示、Logo、特效貼圖、全螢幕 CG 以及鏡頭預設錨點"],
          ["`off-L`", "左側螢幕外（`offscreenleft`）", "`xpos 0.0 ypos 1.0 xanchor 1.0 yanchor 1.0`", "立繪右邊緣緊貼螢幕左邊，完全隱藏於畫外；適合做入場第 1 幀或退場終點"],
          ["`off-R`", "右側螢幕外（`offscreenright`）", "`xpos 1.0 ypos 1.0 xanchor 0.0 yanchor 1.0`", "立繪左邊緣緊貼螢幕右邊，完全隱藏於畫外；搭配關鍵幀實現大跨度橫穿入場"],
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-transform-layer",
        text: "縮放、鏡像、旋轉防漂移與層級控制",
      },
      {
        type: "p",
        text: "除了二維位置之外，姿態檢查器還提供了一整套即時所見即所得的幾何屬性控制：",
      },
      {
        type: "ul",
        items: [
          "**等比縮放開關與非等比縮放（`zoom` / `xzoom` / `yzoom`）**：預設開啟「等比縮放」並直接以百分比滑桿控制（`10%` 至 `300%`，數值框支援 `5%` 至 `800%`）；關閉等比縮放後會展開獨立的水平/垂直倍率滑桿，輕鬆製作立繪擠壓拉伸（Squash & Stretch）。",
          "**360° 互動旋轉盤與一鍵水平/垂直翻轉**：拖曳旋轉角度旁的圓盤即可直覺旋轉角度（按住 [[Shift]] 每 `15°` 吸附，雙擊歸零）；點擊 6 向對齊列右側的水平/垂直翻轉圖示即可反轉 `xzoom` 或 `yzoom`（輸出 `xzoom -1.0` / `yzoom -1.0`），無需美術額外匯出鏡像素材。",
          "**原生混合模式（`blend`）與不透明度（`alpha`）**：「畫面 → 基礎」首頁直接呈現「混合」分組，內建 Ren'Py 8.5.2 原生 5 種混合模式：**正常（`normal`）**、**線性加亮/發光（`add`）**、**色彩增值（`multiply`）**、**變暗（`min`）**、**變亮（`max`）**，搭配 `0%` 到 `100%` 不透明度滑桿，輕鬆製作光效疊加、暗影氛圍或半透明虛影。",
          "**景深模糊（`blur`）、特寫裁切（`crop`）與 3D 縱深（`zpos`）**：切換至右側 **「畫面 → 遮罩模糊」** 子分頁，可即時調整 `0` 至 `100px` 景深虛化（支援關鍵幀變焦虛實過渡）、一鍵套用 **條形特寫 Cut-in** / **上半身裁切** / **完整畫面** 遮罩，以及調整 3D 舞台縱深 `zpos`（詳見第 10 章）。",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-rotate-parity",
        text: "為什麼旋轉必須自動輸出 transform_anchor True",
      },
      {
        type: "callout",
        variant: "tip",
        title: "0.00px 級算繪一致性的秘密",
        text: "在原生 Ren'Py 中，預設 `transform_anchor` 為 `False`：這代表即便你把錨點設在腳底 `(0.5, 1.0)`，一旦設定 `rotate -6.0`，Ren'Py 會把旋轉後的包圍盒中心重新對齊，導致人物在真機裡明顯發生位置漂移，與設計器裡看到的位置對不上。因此，**只要靜態姿態或任意關鍵幀中存在非零 `rotate`（絕對值 ≥ 0.01°），Visual Editor 就會自動輸出 `transform_anchor True` 與 `subpixel True`**，強制引擎以 `(xanchor, yanchor)` 為精確旋轉樞軸，確保 16:9 舞台預覽與 Ren'Py 8.5.2 真機畫面對齊誤差為 `0.00px`。",
      },
      {
        type: "h3",
        id: "stage-positioning-zorder-guides",
        text: "zorder、behind 層級控制與舞台構圖輔助線",
      },
      {
        type: "p",
        text: "多人同場或前景遮擋物（如課桌、雨絲、光暈）重疊時，選中 `Show`（圖片）節點，可在節點檢查器中透過兩個原生屬性精確控制遮擋順序：",
      },
      {
        type: "ul",
        items: [
          "**`zorder`（整數層級）**：預設所有立繪的 `zorder` 皆為 `0`，後出場的蓋在先出場的上面。指定數字後，數值越大越靠前，例如前景欄杆設為 `zorder 20`、目前說話主角設為 `zorder 10`、遠處路人設為 `zorder -5`。",
          "**`behind`（置於某標籤之後）**：填入場上另一個已顯示圖像的標籤名（如 `eileen`），即可把目前圖層精準插在它背後，例如 `show sakura_petals behind eileen`，不必重新規劃全場 `zorder` 編號。",
          "**左下角毛玻璃檢視開關列**：舞台左下角懸浮提供 **安全區（Safe Zone）**（標示底部對話框佔位，防止字幕遮擋角色表情）與 **輔助線（Grid）**（三分法網格與 `16px` 磁吸對齊，支援吸附畫布 `25%` / `1/3` / `50%` / `2/3` / `75%` 與同場其他立繪的腳底基線及中軸線）；切入 **動畫** 模式後還會出現 **軌跡（Path）**（在舞台上直接繪出錨點運動路徑與可拖曳的藍色貝茲弧線控制點）以及 **洋蔥皮（Onion Skin）**（半透明疊顯前後幀殘影以便精細對位）。",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-split-demo",
        text: "實戰對照：精確定位、鏡像與防漂移旋轉",
      },
      {
        type: "split",
        actionTitle: "全螢幕 16:9 舞台導演操作",
        codeTitle: "產生的標準 Ren'Py ATL 腳本",
        actionText: "以角色 `eileen happy` 在左三分之一處略微前傾、面向右側對話為例：",
        actionItems: [
          "在節點檢查器將 `Z-Order` 設為 `10`，隨後雙擊 16:9 浮動視窗進入全螢幕導演。",
          "確認座標系處於 **`0-1`** 相對模式，直接拖曳立繪吸附到左三分線附近（`xpos 0.34`, `ypos 1.0`），將 `xoffset` 微調為 `-12`。",
          "將 `zoom` 設為 `1.08`，點擊 **`水平鏡像（Flip H）`** 翻轉朝向，將 `rotate` 設為 `-6` 度。",
          "點擊頂部 **`ATL 程式碼預覽`** 可即時核對腳本，確認無誤後點擊 **`套用並關閉`**。",
        ],
        code: "show eileen happy zorder 10:\n    subpixel True\n    transform_anchor True\n    xpos 0.34 ypos 1.0 xanchor 0.5 yanchor 1.0 xoffset -12 zoom 1.08 xzoom -1.0 rotate -6.0",
      },
      {
        type: "h2",
        id: "stage-positioning-faq",
        text: "常見站位排錯問答",
      },
      {
        type: "faq",
        items: [
          {
            q: "為什麼我只拖曳了一下立繪，腳本裡就多了 subpixel True 和一堆 xpos/ypos/xanchor/yanchor？",
            a: "`subpixel True` 會開啟次像素抗鋸齒，能消除緩慢移動或小數縮放時的像素抖動；同時顯式輸出 `xpos/ypos/xanchor/yanchor` 是為了覆蓋 Ren'Py 角色舊站位殘留的預設值，確保任何上下文下站位都確定無誤。如果你希望使用最簡短的預設置中站位，只需不啟用自訂變換或點擊檢查器中的 `Reset Pose`。",
          },
          {
            q: "同一角色換表情（如從 eileen neutral 換到 eileen smile）需要重新拖曳一遍站位嗎？",
            a: "不需要。在 Ren'Py 中，只要主標籤名（`eileen`）相同，後續只執行 `show eileen smile` 而不改動變換時，引擎會自動繼承該角色目前的螢幕位置與縮放；只有當你需要改變她的站位或播放新動作時，才需要展開 16:9 舞台重新設定。",
          },
          {
            q: "多人同場時，如何快速把兩個角色的腳底對齊在同一水平線上？",
            a: "保持頂部**輔助線（Grid）**處於開啟狀態。拖曳第二位角色接近第一位角色底部時，磁吸引擎會自動辨識同場其他立繪的 `Baseline`（腳底基線）與 `Align X`（中軸對齊）並彈出高亮對齊線，放開滑鼠即可實現像素級齊平。",
          },
        ],
      },
    ],
  },
  {
    id: "stage-atl",
    navTitle: "9. ATL 關鍵幀與 15 套動效實戰",
    title: "ATL 關鍵幀時間軸、15 套預設與調色實戰",
    lead: "視覺小說的生命力來自恰到好處的表演節奏：輕快滑入、驚訝一跳、非說話壓暗、回憶泛黃與呼吸感律動。本章帶你掌握舞台導演底部的三種動效模式、15 套原生 Galgame 演出預設、手把手多段關鍵幀編排、`matrixcolor` 氛圍調色，以及可重複使用的 `Transform` 變換庫。",
    blocks: [
      {
        type: "figure",
        src: "./assets/guide/stage-presets.png",
        alt: "16:9 舞台導演右側「動畫」預設庫與底部統一 NLE 時間軸",
        caption: "右側「動畫」一級分頁收納「入場 / 反應/出場 / 循環」全部演出預設與即時時長、幅度、緩動滑桿；點擊任意預設即向下方統一時間軸寫入可二次精修的關鍵幀。",
      },
      {
        type: "h2",
        id: "stage-atl-modes",
        text: "三種動效模式：如何選擇最省時的路徑",
      },
      {
        type: "p",
        text: "新版舞台導演徹底取消了割裂的多模式切換，改為剪輯軟體式的統一操作心智：**頂欄「靜態 | 動畫」決定是否開啟動畫工作流程**，右側面板頂部分為 **「畫面」**（調參數）與 **「動畫」**（選預設）兩大分頁，底部始終是**同一條固定比例多角色 NLE 時間軸**：",
      },
      {
        type: "table",
        headers: ["工作方式", "進入入口", "適用場景", "核心體驗"],
        rows: [
          [
            "**靜態擺位（Static）**",
            "開啟無動畫節點時的預設狀態，或點擊頂欄 **`靜態`**",
            "只需擺放立繪站位、縮放、旋轉、混合模式、模糊裁切或靜態調色",
            "隱藏底部時間軸與 `< ◇ >` 菱形，舞台畫幅最大化，絕不誤打關鍵幀",
          ],
          [
            "**預設動效庫（動畫分頁）**",
            "點擊右側頂欄 **`動畫`**（自動展開時間軸），內含 `入場 / 反應/出場 / 循環`",
            "80% 的日常 Galgame 表演：滑入、滑出、點頭、驚訝小跳、受擊震動、壓暗提亮與呼吸懸浮循環",
            "點選卡片即直接寫入可二次拖曳編輯的關鍵幀或 `∞` 並行循環軌，並立即自動播放預覽",
          ],
          [
            "**分屬性 NLE 時間軸（畫面分頁）**",
            "點擊頂欄 **`動畫`**，在時間軸點選任意時間後直接拖曳畫面或調滑桿",
            "多拍連貫演出、多角色同台合拍、貝茲弧線軌跡、景深模糊/特寫動畫或跨幀漸變調色",
            "背景靜默自動 K 幀（自動錨定 `0.00s` 起點並在目前時間落幀）、可拖曳片段右緣調時長、點連線段彈出 12 曲線 SVG 選擇器",
          ],
        ],
      },
      {
        type: "h2",
        id: "stage-atl-presets",
        text: "15 套內建 Galgame 演出預設全表",
      },
      {
        type: "p",
        text: "針對立繪與常規圖層，Visual Editor 內建了 **15 套高頻 Galgame 動效預設**，按「入場」「退場」「表演與氛圍」三大類組織。點擊任意預設按鈕會立即在 16:9 舞台上試播效果（此外，編輯 `Camera` 節點時還會自動顯示另外 3 套鏡頭專用預設，詳見第 10 章）：",
      },
      {
        type: "table",
        headers: ["分類", "預設名稱（中 / 英）", "預設時長與曲線", "核心動畫效果說明"],
        rows: [
          ["入場", "**左側滑入** / `Slide In (Left)`", "`0.48s` · `easein_quad`", "從目前位置偏左 `280px` 且全透明滑入到位並淡入"],
          ["入場", "**右側滑入** / `Slide In (Right)`", "`0.48s` · `easein_quad`", "從目前位置偏右 `280px` 且全透明滑入到位並淡入"],
          ["入場", "**底部升起** / `Rise From Bottom`", "`0.45s` · `easein_cubic`", "從下方 `140px` 處全透明平滑上浮至目標站位，適合坐起或探頭登場"],
          ["入場", "**淡入放大** / `Fade & Zoom In`", "`0.42s` · `easein_quad`", "從略微縮小狀態（約 `0.88x`）全透明淡入並放大至目標尺寸，極具登場焦點感"],
          ["退場", "**向左滑出** / `Slide Out (Left)`", "`0.42s` · `easeout_quad`", "從目前姿態加速向左滑動 `280px` 並淡出至全透明"],
          ["退場", "**向右滑出** / `Slide Out (Right)`", "`0.42s` · `easeout_quad`", "從目前姿態加速向右滑動 `280px` 並淡出至全透明"],
          ["退場", "**漸隱退場** / `Fade Out`", "`0.35s` · `easeout`", "原地平滑將 `alpha` 降至 `0.0`，適合思緒消散或安靜離場"],
          ["表演", "**點頭確認** / `Nod`", "`0.36s` · `ease`", "分兩拍下沉 `28px` 再回彈至原位，模擬自然點頭應答"],
          ["表演", "**驚訝小跳** / `Surprise Hop`", "`0.34s` · `easein_quad` + `easeout_quad`", "快速向上跳起 `46px` 後加速落回原位，表達吃驚、害羞或興奮"],
          ["表演", "**受擊抖動** / `Impact Shake`", "`0.32s` · `linear` 5 段衰減", "以 `±24px` 左右高頻往復震盪並逐步衰減回正，適合受到驚嚇或打擊"],
          ["表演", "**湊近鏡頭** / `Step Closer`", "`0.45s` · `easein_cubic`", "等比放大 `1.14x` 並略微下移 `24px`，營造角色向前邁步貼近玩家的壓迫感或親密感"],
          ["表演", "**輕微呼吸循環** / `Breathing Loop`", "`2.40s` · `ease`（預設循環）", "以 `6px` 極細微幅度上下緩慢起伏並自動附加 `repeat`，賦予靜態立繪生命感"],
          ["氛圍", "**非說話變暗** / `Dim (Not Speaking)`", "`0.25s` · `ease`", "透過 `matrixcolor` 將亮度壓低 `-0.28`、飽和度降至 `0.78`，凸顯目前正在發言的另一位角色"],
          ["氛圍", "**聚焦提亮復位** / `Highlight Speaker`", "`0.22s` · `easein_quad`", "輕微放大 `1.03x` 並將 `matrixcolor` 平滑復位為 `IdentityMatrix()`，讓發言者重新成為視覺中心"],
          ["氛圍", "**回憶泛黃濾鏡** / `Flashback Sepia`", "`0.60s` · `ease`（立繪與鏡頭通用）", "平滑過渡到 `TintMatrix(\"#fff2d1\") * SaturationMatrix(0.25)` 與暖紙色 `TintMatrix(\"#ffeed4\")`，一鍵進入懷舊回憶氛圍"],
        ],
      },
      {
        type: "h3",
        id: "stage-atl-preset-tuning",
        text: "預設參數微調與一鍵轉為關鍵幀",
      },
      {
        type: "p",
        text: "選中右側 **「動畫」** 預設卡片後，下方會即時展開參數調校區，並可直接聯動底部統一時間軸：",
      },
      {
        type: "ul",
        items: [
          "**時長（Duration）**：滑桿範圍 `0.1s` 到 `4.0s`。即時重繪時間軸關鍵幀，喜劇節奏適合 `0.25s-0.35s`，抒情或懸疑戲份可拉長到 `0.8s-1.5s`。",
          "**幅度（Intensity）**：滑桿範圍 `0.2x` 到 `2.5x`。依比例縮放滑入距離、跳躍高度、抖動振幅或濾鏡深淺。",
          "**Warper（緩動曲線）**：自由替換預設曲線，例如將「左側滑入」改為 `easeout_back` 獲得輕快回彈感。",
          "**「循環」子分頁與 `parallel:` 並行軌**：切至 `動畫 → 循環` 可疊加懸浮上下、脈動縮放、輕柔搖擺、漸顯聚焦等獨立 `∞` 無限循環軌道（匯出標準 Ren'Py `parallel:` 區塊），可與主軌道入場位移同時疊加運行；底部時間軸工具列的 **循環** 下拉選單也支援將主軌道設為 `播放一次`、`無限循環 (repeat)` 或 `重複 N 次 (repeat N)`。",
          "**無縫二次精修**：套用預設後無需任何「轉換」按鈕，關鍵幀已直接展開於下方時間軸上；切回右側「畫面」或在時間軸直接拖曳菱形、拉片段條、點連線段更改緩動曲線即可繼續精調，點擊卡片左上角 **無動畫（清除）** 則一鍵清空。",
        ],
      },
      {
        type: "h2",
        id: "stage-atl-keyframes-tutorial",
        text: "手把手實戰：三段式關鍵幀入場演出",
      },
      {
        type: "p",
        text: "下面我們透過一個經典戲劇橋段 **「左滑入 → 停頓 0.2s → 輕微放大靠近」**，完整演練關鍵幀時間軸的製作流程：",
      },
      {
        type: "steps",
        items: [
          {
            title: "切至「動畫」模式並擺好 0.00s 起始姿態",
            text: "選中節點 `show eileen smile`，雙擊右上角 16:9 浮動視窗進入舞台導演，點擊頂欄 **`動畫`** 展開統一 NLE 時間軸。確認播放頭位於 `0.00s`，在右側「畫面 → 基礎」將角色拖曳到偏左位置（`xpos 0.18`）並將不透明度調為 `0%`（此時直接設定的就是起點狀態）。",
          },
          {
            title: "點 0.45s 處直接拖曳到目標位（背景自動 K 幀）",
            text: "在底部時間軸尺規或空白區點擊 `0.45s` 位置，直接將 Eileen 拖曳至左側黃金構圖位（`xpos 0.36`）並將不透明度拉回 `100%`。編輯器會自動於 `0.00s` 錨定起點、於 `0.45s` 寫入終點關鍵幀，並在 `位置` 與 `不透明度` 獨立子軌道上顯示菱形與連線段。",
          },
          {
            title: "繼續於 0.65s 與 1.03s 編排停頓與彈性放大，並挑選緩動曲線",
            text: "若想停頓 `0.2s` 再靠近，在 `0.65s` 點擊縮放列右側的 `◇` 鎖住目前縮放值，再點 `1.03s` 將縮放調至 `108%`（亦可拖曳舞台上軌跡中點的藍色控制點拉出弧線 `knot` 運動路徑）。接著直接點擊 `0.65s → 1.03s` 的連線段，在彈出的 **12 宮格 SVG 曲線選擇器** 中點選 `easeout_back`。",
          },
          {
            title: "多角色合拍、試播並核對 ATL 腳本",
            text: "在底部「圖層與軌道」樹狀清單中點擊其他角色即可同台編排對手戲，拖曳片段條右緣可隨時調整總時長，[[Ctrl]] + 滾輪可縮放時間尺規。按 [[Space]] 播放整場演出，開啟頂欄 **`ATL 程式碼預覽`** 核對輸出，確認無誤後點擊 **`套用並關閉`**。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "三段式關鍵幀編排結果（內聯 ATL）",
        codeTitle: "自動產生的原生 Ren'Py 關鍵幀腳本",
        actionText: "保持底部匯出模式為預設的 **`內聯 ATL（Inline ATL）`**，編輯器會直接將時間軸編譯到目前 `show` 語句區塊內：",
        actionItems: [
          "`KF #1`（`duration: 0`）：直接輸出為瞬時初始化行，不耗費動畫時間。",
          "`KF #2`（`duration: 0.45`, `easein_cubic`）：平滑滑動並恢復不透明度。",
          "`KF #3`（`pauseBefore: 0.2`, `duration: 0.38`, `easeout_back`）：自動先輸出 `pause 0.2`，再執行彈性放大靠近。",
        ],
        code: "show eileen smile:\n    subpixel True\n    xpos 0.36 ypos 1.0 xanchor 0.5 yanchor 1.0\n    xpos 0.18 ypos 1.0 zoom 1.0 alpha 0.0\n    easein_cubic 0.45 xpos 0.36 alpha 1.0\n    pause 0.2\n    easein_back 0.38 zoom 1.08 yoffset 18",
      },
      {
        type: "h3",
        id: "stage-atl-warpers",
        text: "12 種 Ren'Py 原生緩動曲線（Warper）速查",
      },
      {
        type: "p",
        text: "Visual Editor 的前端即時預覽器完整復刻了 Ren'Py 核心 `renpy/atl.py` 的數學公式，確保 12 種內建緩動曲線在編輯器與真機裡的速度曲線分毫不差：",
      },
      {
        type: "table",
        headers: ["曲線家族", "可選 Warper 名稱", "運動物理手感", "推薦演出用途"],
        rows: [
          ["等速", "`linear`", "全程恆定速度，無加減速", "鏡頭等速橫搖、受擊高頻抖動、機械物體平移、滾動字幕"],
          ["正弦標準", "`ease` / `easein` / `easeout`", "最柔和的自然起步與停頓", "呼吸循環、非說話變暗、回憶泛黃過渡、舒緩淡入淡出"],
          ["二次方", "`easein_quad` / `easeout_quad`", "輕盈乾淨的加減速，視覺小說主力曲線", "日常左右滑入（`easein_quad`）、加速滑出（`easeout_quad`）、驚訝小跳"],
          ["三次方", "`easein_cubic` / `easeout_cubic`", "起步更猛、煞車尾段更綿長優雅", "大跨度登場、鏡頭推進特寫、情感高潮時的緩慢拉近"],
          ["回彈過衝", "`easein_back` / `easeout_back`", "衝過目標點一小段後再彈回（`easein_back` 先蓄力後衝出）", "元氣角色彈出、對話框/道具 Q 彈出現、戲劇化突然湊近"],
          ["彈性落地", "`easein_bounce` / `easeout_bounce`", "像皮球落地一樣連續回彈衰減", "Q 版角色跳落、搞笑摔倒、寶箱或徽章掉落桌面"],
        ],
      },
      {
        type: "h2",
        id: "stage-atl-matrixcolor",
        text: "matrixcolor 氛圍調色與動態濾鏡過渡",
      },
      {
        type: "p",
        text: "在右側檢查器切換至 **「畫面 → 調色」** 子分頁，你無需在 Photoshop 裡為同一套立繪重複匯出「黃昏版」「夜晚版」「回憶版」「變暗版」，一套原圖即可即時算繪多種光影氛圍，且整組調色同樣擁有獨立的 `調色` 關鍵幀軌道：",
      },
      {
        type: "tabs",
        id: "stage-atl-color-tabs",
        tabs: [
          {
            label: "5 個一鍵氛圍預設",
            blocks: [
              {
                type: "table",
                headers: ["預設按鈕", "亮度 / 飽和度 / 對比度 / 懷舊 / 著色", "典型場景"],
                rows: [
                  ["**還原（Reset）**", "`0` / `1.0` / `1.0` / `0` / `#ffffff`", "一鍵清空所有濾鏡，在關鍵幀中自動產生 `IdentityMatrix()` 平滑退回原色"],
                  ["**非說話變暗（Dim）**", "`-0.28` / `0.78` / `1.0` / `0` / `#ffffff`", "雙人或多人對話時壓暗旁聽者，讓玩家目光瞬間鎖定目前發言人"],
                  ["**回憶泛黃（Flashback）**", "`-0.05` / `0.8` / `1.05` / `0.72` / `#ffeed4`", "往事倒敘、老照片過場、夢境片段"],
                  ["**黃昏暖調（Sunset）**", "`+0.04` / `1.15` / `1.04` / `0.15` / `#ffc999`", "放學後的教室、夕陽頂樓告白，讓人物融入暖橘環境光"],
                  ["**夜晚冷調（Night）**", "`-0.18` / `0.85` / `1.08` / `0` / `#9cb8e8`", "深夜街道、月光庭園、懸疑潛入，賦予立繪自然冷藍暗部"],
                ],
              },
            ],
          },
          {
            label: "手動滑桿進階調色",
            blocks: [
              {
                type: "ul",
                items: [
                  "**黑白單色（Monochrome）**：將 `Saturation`（飽和度）拉到 `0`，`Contrast`（對比度）微調至 `1.15`，即可獲得電影感黑白定格畫面，非常適合震驚或悲劇轉折。",
                  "**高光提亮聚焦（Vivid Highlight）**：將 `Brightness` 輕推至 `+0.06`、`Saturation` 設為 `1.22`、`Contrast` 設為 `1.08`，適合魔法覺醒或情緒爆發高光幀。",
                  "**跨關鍵幀平滑變色**：在 `Keyframes` 模式下，選中不同關鍵幀並分別點擊氛圍預設或拖曳滑桿，Ren'Py 會自動在兩個顏色矩陣之間逐幀插值（例如在 0.8 秒內從黃昏暖調漸變到夜晚冷調，或從黑白慢慢恢復色彩）。",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "恢復原色時的 IdentityMatrix() 自動補全機制",
        text: "在 Ren'Py ATL 中，如果第 1 幀設定了非中性 `matrixcolor`，而第 2 幀想恢復正常原色卻省略 `matrixcolor` 欄位，引擎會保留第 1 幀的濾鏡而不復原。Visual Editor 的編譯器會自動追蹤整條時間軸：只要前序基礎位或關鍵幀出現過調色，後續還原原色的關鍵幀會自動輸出 `matrixcolor IdentityMatrix()`，確保色彩平滑退回。",
      },
      {
        type: "h2",
        id: "stage-atl-inline-vs-transform",
        text: "內聯 ATL 與可重複使用 Transform 變換庫",
      },
      {
        type: "p",
        text: "如果某個演出動作（例如「頂樓黃昏登場並從暗部聚焦提亮」）全劇本只用一次，保持底部匯出列為 **`內聯 ATL（Inline ATL）`** 最省心；但如果你打算在數十個場景中反覆套用同一套招牌入場動作，就應該把它存進左側側邊欄的 **變換庫（Transforms）**：",
      },
      {
        type: "steps",
        items: [
          {
            title: "為動效取一個清晰的英文識別碼",
            text: "在全螢幕導演底部右側的匯出列中，在輸入框填入合法名稱（例如 `ve_rooftop_enter`；即便輸入空格或連字號，編輯器也會自動規範化為合法的 Ren'Py 識別碼）。",
          },
          {
            title: "點擊「存為重複使用變換（Save to Transforms）」",
            text: "在動畫模式時間軸工具列最右側點擊 **`存為重複使用變換`** 彈出儲存選單，填入合法英文識別碼（如 `ve_rooftop_enter`），點擊儲存即可在全域變換庫建立 `transform ve_rooftop_enter:` 定義，並自動將目前節點切換為 **`重複使用 Transform（Reusable Transform）`** 匯出模式。",
          },
          {
            title: "在任意其他節點一鍵套用與全域同步修改",
            text: "之後在其他 `Show` 節點的檢查器 `At Transform` 下拉選單中直接選取 `ve_rooftop_enter` 即可。未來你想微調整個專案的入場節奏，只需在左側 **變換庫** 開啟它修改一次，全專案引用它的數十個鏡頭都會同步更新！",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "儲存為可重複使用 Transform 並在場景中呼叫",
        codeTitle: "產生的全域 transform 定義與精簡呼叫",
        actionText: "將「黃昏暖調入場 → 聚焦提亮」存為 `ve_rooftop_enter` 後，匯出腳本會自動將定義與呼叫乾淨分離：",
        actionItems: [
          "在匯出列輸入 `ve_rooftop_enter` 並點擊 **`存為重複使用變換`**。",
          "全域定義區塊自動產生可跨章節共用的 `transform ve_rooftop_enter:`。",
          "劇情標籤內不再堆砌冗長縮排，僅需一行俐落的 `show eileen smile at ve_rooftop_enter`。",
        ],
        code: "# 全域變換庫定義（所有章節皆可重複使用）\ntransform ve_rooftop_enter:\n    subpixel True\n    xpos 0.35 ypos 1.0 xanchor 0.5 yanchor 1.0\n    xoffset -220 alpha 0.0 matrixcolor BrightnessMatrix(-0.18) * SaturationMatrix(0.85) * TintMatrix(\"#9cb8e8\")\n    easein_cubic 0.5 xoffset 0 alpha 1.0\n    ease 0.35 matrixcolor BrightnessMatrix(0.04) * ContrastMatrix(1.04) * SaturationMatrix(1.15) * TintMatrix(\"#fffcf6\") * SaturationMatrix(0.85) * TintMatrix(\"#ffc999\")\n\n# 劇情標籤內的極簡呼叫\nshow eileen smile at ve_rooftop_enter",
      },
      {
        type: "h2",
        id: "stage-atl-faq",
        text: "ATL 動效與調色常見問答",
      },
      {
        type: "faq",
        items: [
          {
            q: "為什麼我套用了「輕微呼吸循環」之後，角色在對話推進時一直在動，怎麼停下來？",
            a: "`repeat` 會讓目前 ATL 一直循環播放，直到你對同一角色執行新的 `show`（帶新站位/動作或套用 `reset`）或 `hide`。這正是呼吸待機動畫的理想行為：只要角色留在場上就持續輕柔呼吸，退場或切換其他表演動作時會自動平滑接管。",
          },
          {
            q: "瀏覽器舞台裡預覽的 matrixcolor 效果，和真機 Ren'Py 會有一點色差嗎？",
            a: "瀏覽器 16:9 舞台使用 CSS 濾鏡高速近似模擬亮度、對比度、飽和度與懷舊色調，用於快速構圖與節奏調校；匯出到 `.rpy` 時則產生標準的 `BrightnessMatrix * ContrastMatrix * SaturationMatrix * SepiaMatrix * TintMatrix` 硬體著色器矩陣乘法。若對精細膚色與 `TintMatrix` 混合度有嚴格要求，可隨時點擊全螢幕導演頂部的「真機試玩（Run in Ren'Py）」一鍵在真引擎中直接核驗目前節點。",
          },
          {
            q: "預設裡的「向左滑出」播完後，角色已經全透明了，還需要補一個 Hide 節點嗎？",
            a: "強烈建議在滑出/漸隱結束後補接一個 `Hide` 節點（或在恰當的停頓後隱藏）。因為 `alpha 0.0` 只是視覺上看不見，角色圖層依然駐留在記憶體中；顯式 `hide` 可以釋放顯示層級，避免後續場景誤以為該角色仍在場上。",
          },
        ],
      },
    ],
  },
  {
    id: "stage-camera-splash",
    navTitle: "10. 鏡頭運鏡、轉場與開場演出",
    title: "鏡頭運鏡、轉場、節奏控制與開場演出",
    lead: "當單個立繪站穩並活起來之後，真正拉開作品電影感差距的是導演級調度：透過 `Camera` 鏡頭節點做推拉特寫與 3D 舞台視差、清楚區分 `with` 全螢幕轉場與 ATL 動效、用 `Pause` 與 `Window` 掌控留白呼吸感，並打造一套從 `presplash.png` 到 `splashscreen` 絲滑過渡的專業開場片頭。",
    blocks: [
      {
        type: "h2",
        id: "stage-camera-splash-camera",
        text: "Camera 鏡頭節點：推拉特寫、橫搖與 3D 舞台",
      },
      {
        type: "p",
        text: "在傳統做法裡，想要給角色來一個「鏡頭推近特寫」，往往要同時放大背景和場上每一位角色，一旦比例算錯就會穿幫。使用 **`鏡頭（Camera）`** 節點可以直接操控 Ren'Py 的 `master` 圖層攝影機，對整個場景（背景 + 全部角色）進行整體縮放、平移、旋轉甚至 3D 縱深運鏡。",
      },
      {
        type: "ul",
        items: [
          "**3 套鏡頭專屬預設**：選中 `Camera` 節點並展開全螢幕 16:9 舞台導演後，切到右側 **「動畫」** 分頁會自動篩選出鏡頭專用預設：**鏡頭推進特寫（`cam_zoom_in`，預設 `0.8s` `easein_cubic`）**、**鏡頭拉遠復位（`cam_zoom_out`，平滑回歸 `0.5, 0.5, zoom 1.0, rotate 0`）**、**鏡頭震動（`cam_shake`，5 段衰減震動畫面）**，以及通用的**回憶泛黃濾鏡（`flashback_sepia`）**。",
          "**推近特寫與寬背景橫搖**：切到 `Keyframes` 模式後，先用 `KF #1` 固定開場構圖，再在 `KF #2` 調節 `xpos / ypos` 對準角色臉部並增大 `zoom`（如 `1.28`），就能做出電影級緩緩推焦；如果背景圖寬度超過 `1920px`，搭配平移 `xpos` 即可做出水平橫搖掃景（Pan）效果。",
          "**平滑復位 vs 瞬間復位**：想要柔和拉回全景，在後續插入一個 `Camera` 節點並選用「鏡頭拉遠復位」預設；如果想在切換新場景時立刻歸零所有鏡頭偏移與 3D 透視，只需在 `Camera` 檢查器勾選 **`重設鏡頭回預設視角（Reset camera to default view）`**，它會輸出乾淨的單行語句 `camera`。",
        ],
      },
      {
        type: "h3",
        id: "stage-camera-splash-camera-anchor",
        text: "為什麼編輯器始終為鏡頭輸出顯式錨點（<0.5px 精準對齊）",
      },
      {
        type: "callout",
        variant: "tip",
        title: "告別 Ren'Py 鏡頭放大時「往左上角跑偏」的頑疾",
        text: "原生 Ren'Py 的 `camera:` 語句如果不寫錨點，預設以畫布左上角 `(0, 0)` 為縮放基準，手寫 `zoom 1.3` 時畫面往往會莫名朝左上角裁切。Visual Editor 在產生鏡頭 ATL 時，**始終顯式輸出 `xpos`、`ypos`、`xanchor`、`yanchor`**（鏡頭預設置中為 `0.5 0.5 0.5 0.5`），確保縮放中心、平移方向與取景框與 Ren'Py `master` 圖層的實際算繪誤差嚴格控制在 **`<0.5px`** 以內。",
      },
      {
        type: "h3",
        id: "stage-camera-splash-3d-stage",
        text: "啟用 3D 舞台透視（perspective True）與 zpos 視差景深",
      },
      {
        type: "p",
        text: "想讓 2D 視覺小說擁有接近 Live2D 場景或 2.5D 攝影機的空間縱深感，只需兩步即可啟動 Ren'Py 8 內建的 3D 舞台：",
      },
      {
        type: "steps",
        items: [
          {
            title: "在 Camera 節點開啟 3D 透視",
            text: "選中 `Camera` 節點，在右側檢查器勾選 **`啟用 3D 舞台透視 (perspective True)`**。匯出時會在 `camera:` 區塊首行自動寫入 `perspective True`。",
          },
          {
            title: "替遠、中、近景圖層分配不同的 zpos",
            text: "開啟各個背景或立繪節點的全螢幕 16:9 舞台導演，在右側姿態面板設定 `zpos (3D)`：例如遠處背景設為 `-260`（向螢幕深處退後，可略微調大 `zoom` 補滿邊緣），中景主角維持 `0`，前景樹枝或近處角色設為 `+120`（更靠近鏡頭）。",
          },
          {
            title: "橫向移動或推進鏡頭，觀察真實視差",
            text: "當 `Camera` 節點發生 `xpos / xoffset` 平移或 `zoom` 推進時，距離攝影機更近的前景會比遠景移動得更快，自然呈現電影級多層次視差景深。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Camera 節點：3D 透視推進特寫與平滑復位",
        codeTitle: "產生的標準 Ren'Py Camera 腳本",
        actionText: "先用背景與立繪佈置縱深，再透過兩個 `Camera` 節點完成「3D 推近特寫 → 劇情台詞 → 拉遠復位」：",
        actionItems: [
          "第 1 個 `Camera` 節點：勾選 **`啟用 3D 舞台透視 (perspective True)`**，在全螢幕舞台導演中設定 `0.8s` `easein_cubic` 推向右側人物臉部（`xpos 0.38 ypos 0.42 zoom 1.28`）。",
          "中間穿插 1 到 2 個關鍵台詞 `Dialogue` 節點，特寫視角會在台詞期間持續保持。",
          "第 2 個 `Camera` 節點：勾選 **`重設鏡頭回預設視角`**（或使用「鏡頭拉遠復位」預設），恢復預設全景。",
        ],
        code: "# 推進特寫並啟用 3D 舞台透視\ncamera:\n    perspective True\n    subpixel True\n    xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5\n    easein_cubic 0.8 xpos 0.38 ypos 0.42 zoom 1.28\n\neileen \"你剛才說的話，是真的嗎？\"\n\n# 瞬間重設鏡頭（若需平滑拉回可用 cam_zoom_out 預設）\ncamera",
      },
      {
        type: "h2",
        id: "stage-camera-splash-transition",
        text: "轉場節點（with）與 ATL 動效的本質差異",
      },
      {
        type: "p",
        text: "初學者最容易混淆的兩個概念是**轉場節點（`Transition`，產生 `with ...`）**和**立繪 ATL 動效（產生 `at ...` 或縮排 ATL 區塊）**。記住下面這張對照表，從此不再用錯：",
      },
      {
        type: "table",
        headers: ["對比維度", "轉場節點（Transition / with）", "舞台 ATL 動效（Presets / Keyframes）"],
        rows: [
          ["**作用對象**", "作用於**整幀畫面對比**（將上一刻畫面與剛執行完的所有 `scene / show / hide` 結果混合過渡）", "作用於**單一圖層、立繪或 Camera** 的屬性軌跡（位置、縮放、旋轉、透明度、色調）"],
          ["**是否阻塞後續台詞**", "預設阻塞至轉場播完（玩家點擊可跳過），適合切場、全螢幕黑淡入、震動衝擊瞬間", "非阻塞！立繪一邊滑入、呼吸或緩慢變色，玩家可同時閱讀下方新彈出的台詞"],
          ["**組合使用技巧**", "連續放多個 `scene` + `show` 節點，再在末尾統一接 **1 個** `Transition (dissolve)`，即可讓新背景和全部新角色**同時**淡入", "給單個角色加 `Slide In` 或 `Surprise Hop`，再給整場切換背景加 `with fade`，兩者各司其職"],
        ],
      },
      {
        type: "p",
        text: "`轉場（Transition）` 節點內建 **「快捷預設（Quick Presets）」** 與 **「自訂轉場 VFX（Custom VFX）」** 雙模式工坊，並附帶即時動畫預覽窗。快捷預設包含 18 個常用 Ren'Py 原生轉場，切換至 **自訂轉場 VFX** 則無需手寫程式碼即可視覺化組裝帶色閃白、灰階遮罩擦除與像素溶解等商業級轉場：",
      },
      {
        type: "table",
        headers: ["分類", "常用轉場 / 自訂類別", "視覺效果與適用場景"],
        rows: [
          ["柔和切換", "`dissolve` / `fade`", "`dissolve` 為 0.5 秒柔和疊化（最萬用）；`fade` 為先黑場再亮起（適合時間跳躍、換天、換章節）"],
          ["位置補間", "`move` / `ease`", "當場上已顯示的角色透過新 `show` 改變了站位時，自動將其從舊位置絲滑移至新位置"],
          ["衝擊震動", "`vpunch` / `hpunch`", "`vpunch` 垂直震動（摔倒、拍桌、雷擊）；`hpunch` 水平震動（呼巴掌、劇烈撞擊）"],
          ["風格化擦除", "`wipeleft` / `wiperight` / `wipeup` / `wipedown` / `pixellate`", "方向擦除切鏡（像翻頁或時間流逝）；`pixellate` 像素馬賽克溶解（適合回憶、夢境、遊戲內畫面切換）"],
          ["滑移與光圈", "`slideleft` / `slideright` / `slideup` / `slidedown` / `irisin` / `irisout`", "全畫面推拉切景與圓形光圈聚攏/展開（喜劇落幕、望遠鏡視角切換）"],
          ["自訂 VFX 工坊", "`Dissolve(...)` / `Fade(out, hold, in, color=...)` / `ImageDissolve(...)` / `CropMove(...)` / `PushMove(...)` / `Pixellate(...)` / `MoveTransition(...)`", "切至 **自訂轉場 VFX** 分頁，可一鍵點擊 **閃白衝擊、電影黑幕、紅光警報、水墨遮罩擦除、像素夢境** 等常用畫面特效按鈕，或自訂淡出/停留/淡入時長、閃光顏色、灰階遮罩圖與邊緣柔化（`ramplen` / `reverse`），即時播放預覽並直接匯出標準 `with ...` 語句"],
        ],
      },
      {
        type: "h2",
        id: "stage-camera-splash-pacing",
        text: "節奏控制：Pause 停頓與 Window 對話框顯隱",
      },
      {
        type: "p",
        text: "好劇本離不開「留白」。在 Visual Editor 中，**`停頓（Pause）`** 節點把 Ren'Py 的**時間停頓（`pause`）**與**對話框視窗顯隱（`window`）**合而為一，你可以在同一個檢查器面板裡精細控制所有節奏細節：",
      },
      {
        type: "ul",
        items: [
          "**限時停頓（`pause 0.8`）**：在「停頓時長（秒）」填入數字（如 `0.8`）並勾選「輸出 pause 停頓語句」。畫面靜止 0.8 秒後自動繼續，玩家提前點擊滑鼠也可跳過。適合場景切換後的短暫喘息或音效落點。",
          "**等待點擊停頓（不帶參數的 `pause`）**：勾選「輸出 pause 停頓語句」，但將「停頓時長」**留空**。遊戲會一直停留在目前純畫面，直到玩家主動點擊才繼續！非常適合展示精美事件 CG、信件特寫或風景全貌。",
          "**強制不可跳過停頓（`Hard pause`）**：勾選 **`強制停頓（禁止點擊跳過）`** 後，會產生 `$ renpy.pause(0.8, hard=True)`。玩家在倒數期間無法誤觸跳過，適合恐怖突發驚嚇、關鍵轉折留白或開場版權提示。",
          "**對話框顯隱（`Dialogue Window`）**：如果只想切換對話框視窗而不停頓，只需取消勾選「輸出 pause 停頓語句」，再選擇對應模式：`window hide`（乾淨隱藏對話框，展示無遮擋 CG）、`window show`（在無台詞停頓前提前拉出空對話框）、`window auto`（交由 Ren'Py 在切場與停頓期間自動淡出對話框，台詞到來時再自動淡入）。",
        ],
      },
      {
        type: "h2",
        id: "stage-camera-splash-opening",
        text: "完整開場演出實戰：presplash.png 與 splashscreen",
      },
      {
        type: "p",
        text: "商業級視覺小說啟動時，通常由兩個無縫銜接的環節組成：**引擎載入期間瞬間彈出的啟動預載圖（`presplash.png`）**，以及**進入主選單前自動播放的製作組片頭動畫（`label splashscreen`）**。在 Visual Editor 裡三步即可全部配齊：",
      },
      {
        type: "steps",
        items: [
          {
            title: "第 1 步：在 GUI 設計器上傳啟動預載圖（presplash.png）",
            text: "點擊頂部切換進入 **GUI 設計器（GUI Studio）** → 開啟 **`貼圖庫（Artwork）`** 分頁 → 在「背景遮罩」分類下找到 **`啟動預載圖 (presplash.png)`** 槽位並上傳圖片（支援帶透明通道的異形工作室 Logo PNG）。匯出時會直接儲存至 `game/presplash.png`，玩家雙擊遊戲 `.exe` 後在 Python 腳本初始化的零點幾秒內就會立刻看到它。",
          },
          {
            title: "第 2 步：在頂部標籤列一鍵建立「+ 開場畫面」",
            text: "回到節點圖工作台，點擊頂部標籤列上的 **`+ 開場畫面`** 按鈕。編輯器會自動建立 Ren'Py 保留的特殊標籤 **`label splashscreen`**（若已存在則直接跳轉過去），並為你預置一條開箱即用的起手節點鏈（`Scene Black` → `Pause 0.8s + window hide` → `Splash Title` → `Pause 1.0s` → `Return`）。",
          },
          {
            title: "第 3 步：改造為工作室 Logo 淡入淡出片頭",
            text: "將工作室 Logo 圖片加入資源庫（如命名為 `studio_logo`），把預置鏈裡的文字節點替換為 `Show studio_logo`（在 16:9 舞台點 `truecenter` 置中），前後分別接上 `Transition (dissolve)`、`Pause (1.5s)`、`Scene black`、`Transition (fade)`，末尾保留 `Flow (return)` 節點即可。",
          },
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "生死攸關的鐵律：splashscreen 末尾必須使用 return，絕不能用 jump start！",
        text: "在 Ren'Py 啟動生命週期中，引擎會自動呼叫 `label splashscreen`，並期待它透過 **`return`** 交還控制權，隨後順理成章地開啟**主選單（Main Menu）**。如果你在片頭末尾誤用了 `jump start`，玩家每次打開遊戲都會直接繞過主選單被強行推進第一章，根本無法讀取存檔或進入設定！務必保持末尾節點為 **`Flow` 節點的 `return` 模式**。",
      },
      {
        type: "split",
        actionTitle: "完整工作室 Logo 開場片頭節點鏈",
        codeTitle: "產生的標準 label splashscreen 腳本",
        actionText: "搭配已上傳到 `game/presplash.png` 的啟動預載圖，下面這條 7 節點鏈即可實現完整的商業遊戲開場演出：",
        actionItems: [
          "`Image (scene black)`：先鋪純黑底幕。",
          "`Pause (window hide, 0.4s)`：隱藏對話框並留出 0.4 秒黑畫面過渡。",
          "`Image (show studio_logo)` + 16:9 舞台點擊 `truecenter` 置中，接 `Transition (dissolve)` 柔和浮現（需要更慢的 0.8 秒淡入可用 `Script` 寫 `with Dissolve(0.8)`）。",
          "`Pause (1.5s)`：讓玩家看清工作室標誌 1.5 秒（勾選 `Hard pause` 可防誤點跳過）。",
          "`Image (scene black)` → `Transition (fade)` 柔和淡出黑場 → `Flow (return)` 交還控制權進入主選單。",
        ],
        code: "label splashscreen:\n    scene black\n    window hide\n    pause 0.4\n    show studio_logo:\n        subpixel True\n        xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5\n    with Dissolve(0.8)\n    pause 1.5\n    scene black\n    with fade\n    return",
      },
      {
        type: "h2",
        id: "stage-camera-splash-faq",
        text: "運鏡、轉場與開場演出常見問答",
      },
      {
        type: "faq",
        items: [
          {
            q: "為什麼我給角色設定了 Camera 推進特寫後，切到下一張新背景時畫面還是放大的？",
            a: "在 Ren'Py 中，`scene` 語句只負責清空舊背景與立繪，**不會自動重設 `camera` 狀態**！因此，每當你用鏡頭推近、平移或旋轉完一段特寫後，切場前務必再放一個勾選了「重設鏡頭回預設視角」的 `Camera` 節點（輸出 `camera`），讓視角乾淨復位。",
          },
          {
            q: "為什麼我在 Scene 節點後面直接接了 Dialogue，卻沒有看到過渡動畫？",
            a: "節點圖中 `Image (scene)` 只負責宣告新背景，預設是瞬切。如果希望有淡入或黑場過渡，必須在 `Scene`（以及同時出場的 `Show`）節點之後、緊挨著下一條 `Dialogue` 之前插入一個 `Transition`（如 `dissolve` 或 `fade`）節點。",
          },
          {
            q: "在編輯器裡試玩（Play）時，為什麼沒有先播放 splashscreen？",
            a: "從某個劇情節點點擊「從目前節點真機試玩」會直接跳轉到你選中的節點以節省除錯時間；想完整驗收 `presplash.png` → `splashscreen` → 主選單的全流程，請點擊頂部主工具列的正常 **啟動遊戲（Launch / Play）** 從頭執行專案。",
          },
        ],
      },
    ],
  }
);
