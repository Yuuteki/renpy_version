window.MANUAL_CHAPTERS["zh-TW"].push(
  {
    id: "install",
    navTitle: "1. 安裝、目錄與無損還原",
    title: "安裝、目錄結構與無損還原",
    lead: "Ren'Py Visual Editor v1.0.0 基於 **Ren'Py 8.5.2** 建構，將無限節點劇情圖、16:9 舞台導演與一體化 GUI 工作室無縫整合至官方啟動器。它不引入任何專有執行環境外掛，你編輯的所有內容都會直接編譯為標準可讀的 `game/ve_generated/*.rpy` 腳本，且覆蓋補丁版支援一鍵無損還原。",
    primaryCta: {
      label: "前往 GitHub Releases 下載 v1.0.0",
      href: "https://github.com/Yuuteki/renpy_version/releases",
    },
    metaLine: "Ren'Py 8.5.2 基底 · 完整獨立版 & 覆蓋補丁版 · 16 章實戰手冊",
    blocks: [
      {
        type: "figure",
        src: "./assets/hero-workbench.png",
        alt: "Ren'Py Visual Editor v1.0.0 主工作台介面總覽",
        caption: "Ren'Py Visual Editor v1.0.0 工作台：中央無限節點畫布、左下角 16:9 即時子母畫面舞台、右側屬性檢查器，以及頂部真引擎檢查與試玩流程。",
      },
      {
        type: "h2",
        id: "install-zero-lockin",
        text: "為什麼選擇 Ren'Py Visual Editor：零執行環境鎖定架構",
      },
      {
        type: "p",
        text: "許多視覺化視覺小說工具會將你的作品綁死在私有專案格式或閉源播放器中，一旦需求變複雜就難以擴充。Ren'Py Visual Editor v1.0.0 採用截然不同的**原始碼編譯架構**：視覺化編輯器本身僅於開發階段透過啟動器內建的本機橋接服務（`launcher/game/visual_editor_bridge.py`）在瀏覽器中運作，絕不會向你的遊戲成品注入任何專有執行環境程式庫。",
      },
      {
        type: "ul",
        items: [
          "**草稿與程式碼清晰分離**：畫布節點座標、分組註解框與屬性草稿儲存在 `visual_editor/project.json` 中；點擊 **匯出 .rpy** 後，編輯器會將其編譯為符合 Ren'Py 8.5.2 規範的純文字腳本，寫入 `game/ve_generated/` 資料夾。",
          "**脫離編輯器照常執行與封裝**：成品腳本不含任何加密殼層或專有相依套件。即使將專案交給未安裝本編輯器的合作夥伴，對方使用任意原版 Ren'Py 8.5.2 SDK 也能直接啟動、執行 Lint 檢查，並封裝發布至 Windows / macOS / Linux / Android / Web。",
          "**手寫程式碼與視覺化並存**：企劃與編劇可在節點畫布中高效編排主線演出，程式設計師則能繼續在同專案的其他 `.rpy` 檔案中撰寫自訂 Python 系統或複雜 Screen，雙方共享同一個 Ren'Py 引擎執行環境。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "給團隊與獨立開發者的定心丸",
        text: "即使未來某天你決定完全回歸純程式碼開發，只要保留 `game/ve_generated/*.rpy`（甚至移除 `visual_editor/` 資料夾），你的遊戲依然是 100% 標準、乾淨且可長期維護的原生 Ren'Py 專案。",
      },
      {
        type: "h2",
        id: "install-packages",
        text: "選擇你的安裝套件：完整獨立版 vs 覆蓋補丁版",
      },
      {
        type: "p",
        text: "v1.0.0 在 GitHub Releases 同時提供**完整獨立版（Standalone Full Build）**與**覆蓋補丁版（Overlay Patch）**兩套發行套件。請先對照下表，挑選最適合你目前電腦環境的方案：",
      },
      {
        type: "table",
        headers: ["比較項目", "完整獨立版（推薦絕大多數使用者）", "覆蓋補丁版（已有 Ren'Py 8.5.x SDK）"],
        rows: [
          [
            "適用對象",
            "零基礎新手、希望開箱即用，或不想更動原有 Ren'Py 目錄的創作者",
            "電腦中已安裝 Ren'Py 8.5.x，希望直接在現有啟動器加上視覺化編輯功能的開發者",
          ],
          [
            "發行檔案",
            "`renpy-visual-editor-v1.0.0-setup.exe`（安裝程式）與 `renpy-visual-editor-v1.0.0-full.zip`（免安裝可攜壓縮檔）",
            "`renpy-visual-editor-patch-1.0.0-setup.exe`（自動備份安裝程式）與 `renpy-visual-editor-patch-1.0.0-payload.zip`（手動補丁壓縮檔）",
          ],
          [
            "內建引擎與範例",
            "已封裝完整 **Ren'Py 8.5.2** 執行環境與官方可玩範例 `visual_editor_showcase/`",
            "沿用你現有的 Ren'Py 8.5.x SDK，不重複打包引擎本體，檔案體積輕巧",
          ],
          [
            "對現有 SDK 的影響",
            "完全隔離安裝於獨立資料夾，與電腦上原有的 Ren'Py 和平共存、互不干擾",
            "僅新增或取代啟動器 4 處目標檔案，安裝前會自動完整備份原檔",
          ],
          [
            "解除安裝與還原方式",
            "透過系統解除安裝程式移除，或直接刪除可攜版解壓縮資料夾",
            "點兩下 `_visual_editor_patch/restore_latest_backup.bat` 一鍵還原至安裝補丁前的狀態",
          ],
        ],
      },
      {
        type: "tabs",
        id: "install-edition-tabs",
        tabs: [
          {
            label: "完整獨立版（推薦開箱即用）",
            blocks: [
              {
                type: "p",
                text: "完整獨立版內建整理乾淨的 **Ren'Py 8.5.2** 執行環境與官方範例專案 `visual_editor_showcase/`（封裝時已自動清除 `tmp/`、`saves/`、`cache/`、`__pycache__/` 與殘留紀錄檔）。你可以依使用習慣二選一：",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "方式 A：使用 Windows 安裝程式（`renpy-visual-editor-v1.0.0-setup.exe`）",
                    text: "點兩下執行 Inno Setup 6 安裝精靈。安裝精靈支援**系統管理員全機安裝**（預設路徑 `C:\\Program Files\\RenPy Visual Editor\\v1.0.0\\`）與**目前使用者獨立安裝**（在權限提示時切換為僅限目前使用者，即可免系統管理員權限安裝至使用者資料夾）。若目標資料夾已有 `renpy.exe`，安裝程式會跳出提示視窗請你確認是否覆蓋。可依需求勾選建立桌面捷徑，完成後直接啟動 `renpy.exe`。",
                  },
                  {
                    title: "方式 B：使用免安裝可攜壓縮檔（`renpy-visual-editor-v1.0.0-full.zip`）",
                    text: "將 ZIP 完整解壓縮至任意非系統受限資料夾（例如 `D:\\Tools\\RenPyVisualEditor-1.0.0\\`），避免放進 OneDrive 即時同步資料夾或含特殊符號的路徑。進入資料夾點兩下 `renpy.exe` 即可開啟啟動器。",
                  },
                  {
                    title: "首次啟動驗證",
                    text: "啟動器開啟後，在左側專案清單中可直接看到內建的 **`visual_editor_showcase`** 範例專案。選取它並點擊右側操作區的 **Visual Editor**，系統會自動啟動本機橋接服務並在預設瀏覽器中開啟工作台。",
                  },
                ],
              },
            ],
          },
          {
            label: "覆蓋補丁版（現有 Ren'Py 8.5.x）",
            blocks: [
              {
                type: "p",
                text: "覆蓋補丁版只會異動以下 **4 處精確目標**，絕不修改你的遊戲專案資料夾、引擎底層執行檔或個人存檔：",
              },
              {
                type: "ul",
                items: [
                  "`visual_editor/**`：視覺化節點工作台、16:9 舞台導演與一體化 GUI 編輯器的完整前端資源。",
                  "`launcher/game/project.rpy`：在啟動器專案物件中註冊視覺化編輯器入口。",
                  "`launcher/game/visual_editor_bridge.py`：本機 HTTP 橋接服務、腳本匯入器、多檔匯出器、真引擎 Lint 與試玩調度器。",
                  "`launcher/game/front_page.rpy`：在 Ren'Py 啟動器主畫面專案操作區新增 **Visual Editor** 按鈕。",
                ],
              },
              {
                type: "steps",
                items: [
                  {
                    title: "推薦方式：執行自動備份安裝程式（`renpy-visual-editor-patch-1.0.0-setup.exe`）",
                    text: "先關閉正在執行的 Ren'Py 啟動器再點兩下安裝程式，於目錄選擇頁指向現有的 Ren'Py 8.5.x SDK 根目錄。安裝程式會先驗證資料夾內是否同時存在 `renpy.exe`、`launcher/game/project.rpy` 與 `launcher/game/front_page.rpy`，防止選錯路徑。",
                  },
                  {
                    title: "自動快照與安裝紀錄",
                    text: "驗證通過後，安裝程式會先將原版目標檔案（及既有的 `visual_editor/`）完整備份至 `<RenPyRoot>/_visual_editor_backup/1.0.0-<時間戳記>/`，再寫入補丁檔案、安裝紀錄 `_visual_editor_patch/last_install.txt` 以及一鍵還原批次檔。",
                  },
                  {
                    title: "手動覆蓋方式（`renpy-visual-editor-patch-1.0.0-payload.zip`）",
                    text: "若你習慣手動部署（或處於 macOS / Linux 環境），請先自行備份上述 `launcher/game/` 中的原始檔案，將 payload ZIP 壓縮檔內容解壓縮覆蓋至 Ren'Py SDK 根目錄，並刪除 `launcher/game/project.rpyc`、`launcher/game/front_page.rpyc` 與 `launcher/game/__pycache__/` 快取後再開啟啟動器。",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        type: "h2",
        id: "install-checksum",
        text: "下載後驗證：使用 SHA-256 核對檔案完整性",
      },
      {
        type: "p",
        text: "每次發布都會隨安裝套件一併附上 `SHA256SUMS.txt` 驗證清單。為避免網路中斷導致壓縮檔損毀或下載來源異常，建議在安裝前先用 PowerShell 的 `Get-FileHash` 比對雜湊值：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. 切換到你的下載資料夾
cd $HOME\\Downloads

# 2. 計算本機安裝程式的 SHA-256（以完整獨立版安裝程式為例）
Get-FileHash .\\renpy-visual-editor-v1.0.0-setup.exe -Algorithm SHA256

# 3. 查詢官方清單中的對應雜湊值並核對（不區分大小寫）
Select-String -Path .\\SHA256SUMS.txt -Pattern "renpy-visual-editor-v1.0.0-setup.exe"`,
      },
      {
        type: "p",
        text: "若兩串 64 字元十六進位雜湊值完全相符，即可安心執行安裝。在 macOS 上可使用 `shasum -a 256 <檔名>`，在 Linux 上則可使用 `sha256sum -c SHA256SUMS.txt` 完成相同驗證。",
      },
      {
        type: "h2",
        id: "install-directory-tree",
        text: "安裝完成後的目錄結構全覽",
      },
      {
        type: "p",
        text: "認識安裝目錄中的關鍵資料夾，能幫助你清楚區分「引擎本體」、「視覺化編輯器前端」、「備份快照」與「自己的遊戲專案」：",
      },
      {
        type: "code",
        lang: "text",
        code: `<RenPyRoot>/
├── renpy.exe                              # Windows 啟動器主程式（macOS/Linux 為 renpy.sh）
├── visual_editor/                         # 視覺化工作台、舞台導演與 GUI 編輯器前端
├── visual_editor_showcase/                # 官方內建可玩範例專案（完整獨立版隨附）
├── launcher/
│   └── game/
│       ├── front_page.rpy                 # [補丁目標] 啟動器主畫面按鈕入口
│       ├── project.rpy                    # [補丁目標] 專案物件橋接掛鉤
│       └── visual_editor_bridge.py        # [補丁目標] 本機服務、匯入/匯出、Lint 與試玩調度
├── _visual_editor_bundle/                 # [完整獨立版] 封裝中繼資訊資料夾
│   └── bundle_manifest.json               # 記錄基底 Ren'Py 版本與完整套件清單
├── _visual_editor_patch/                  # [覆蓋補丁版] 補丁管理與最新還原入口
│   ├── patch_manifest.json                # 補丁檔案清單
│   ├── last_install.txt                   # 最近一次安裝的日期、目錄與對應備份路徑
│   └── restore_latest_backup.bat          # 一鍵還原最近一次備份的批次檔
└── _visual_editor_backup/                 # [覆蓋補丁版] 依版本號與時間戳記隔離的原檔快照
    └── 1.0.0-2026-12-06_15-30-00/
        ├── launcher/game/                 # 覆蓋前的原版 project.rpy / front_page.rpy 等
        ├── visual_editor/                 # 若先前已安裝舊版編輯器，亦會一併完整備份
        └── restore_backup.bat             # 鎖定還原至此特定歷史快照的批次檔`,
      },
      {
        type: "table",
        headers: ["資料夾或檔案", "所屬版本", "核心用途與維護建議"],
        rows: [
          ["`_visual_editor_bundle/`", "完整獨立版", "存放 `bundle_manifest.json`，用於核對目前獨立版版本號與基底 Ren'Py 8.5.2 資訊，請勿手動修改。"],
          ["`_visual_editor_patch/`", "覆蓋補丁版", "保存 `patch_manifest.json`、`last_install.txt` 安裝紀錄，以及 `restore_latest_backup.bat` 快速還原入口。"],
          ["`_visual_editor_backup/<version>-<timestamp>/`", "覆蓋補丁版", "每次覆蓋安裝都會依 `yyyy-mm-dd_hh-nn-ss` 建立獨立時間戳記資料夾，支援多次升級後退回任意歷史節點。"],
          ["`visual_editor/`", "雙版本共有", "純靜態 HTML/CSS/JS 前端資源，不含你的遊戲資料；你的專案草稿儲存在各自遊戲資料夾內的 `visual_editor/project.json` 中。"],
        ],
      },
      {
        type: "h2",
        id: "install-rollback",
        text: "覆蓋補丁版一鍵無損還原教學",
      },
      {
        type: "p",
        text: "如果你透過補丁安裝程式覆蓋了現有 Ren'Py SDK，日後隨時想徹底還原為純原版啟動器（或退回上一個補丁版本），無須重新下載 SDK，直接執行自動產生的還原批次檔即可。",
      },
      {
        type: "steps",
        items: [
          {
            title: "先關閉 Ren'Py 啟動器與編輯器瀏覽器分頁",
            text: "確認目前沒有執行中的 `renpy.exe` 或 `python.exe` 處理程序佔用 `launcher/game/` 與 `visual_editor/` 內的檔案，以免 Windows 提示無法刪除檔案。",
          },
          {
            title: "點兩下執行最新還原批次檔",
            text: "進入你的 Ren'Py SDK 根目錄，開啟 `_visual_editor_patch/`，點兩下 **`restore_latest_backup.bat`**。若想還原至更早的某次備份，請進入 `_visual_editor_backup/<version>-<timestamp>/` 執行該資料夾內的 `restore_backup.bat`。",
          },
          {
            title: "靜默或自動化腳本執行（選用 `--no-pause`）",
            text: "在命令列或 CI 自動化腳本中呼叫時，加上 `--no-pause` 參數即可略過結尾的 `請按任意鍵繼續` 暫停提示，執行完成後自動結束。",
          },
        ],
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 在 PowerShell 中靜默執行一鍵還原（無須手動按鍵確認）
& "C:\\renpy-8.5.2-sdk\\_visual_editor_patch\\restore_latest_backup.bat" --no-pause`,
      },
      {
        type: "h3",
        id: "install-rollback-details",
        text: "還原批次檔實際還原與清理了哪些檔案？",
      },
      {
        type: "ul",
        items: [
          "**覆蓋還原啟動器腳本**：將備份中的 `launcher/game/project.rpy` 與 `launcher/game/front_page.rpy` 原封不動寫回 SDK。",
          "**智慧處理橋接服務**：若套用補丁前 SDK 內原本就有舊版 `launcher/game/visual_editor_bridge.py`，則將其還原；若原本為純官方 SDK，則直接乾淨移除該檔案。",
          "**重設前端資料夾**：先清空目前的 `visual_editor/` 資料夾；若備份快照中含有舊版 `visual_editor/`，則遞迴複製還原。",
          "**徹底清除編譯快取**：自動刪除 `launcher/game/project.rpyc`、`launcher/game/front_page.rpyc` 以及整個 `launcher/game/__pycache__/` 資料夾。下次啟動 `renpy.exe` 時，引擎一定會根據還原後的 `.rpy` 重新編譯，絕不會因殘留舊位元組碼而導致啟動當機。",
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "還原絕不會刪除你的遊戲專案",
        text: "還原批次檔僅處理 Ren'Py SDK 啟動器本身的檔案，絕對不會動到電腦上任何遊戲專案資料夾，或 `game/ve_generated/` 中已匯出的 `.rpy` 腳本。",
      },
      {
        type: "h2",
        id: "install-macos-linux",
        text: "macOS 與 Linux 手動覆蓋安裝指南",
      },
      {
        type: "p",
        text: "Ren'Py Visual Editor 的後端橋接以純 Python 標準函式庫撰寫，前端則運作於系統現代瀏覽器（Chrome / Edge / Safari / Firefox），因此 **macOS** 與 **Linux** 同樣能使用官方 Ren'Py 8.5.2 SDK 搭配 `renpy-visual-editor-patch-1.0.0-payload.zip` 順利執行。",
      },
      {
        type: "steps",
        items: [
          {
            title: "準備官方 Ren'Py 8.5.2 SDK 資料夾",
            text: "自 Ren'Py 官網下載並解壓縮 `renpy-8.5.2-sdk`。在 Linux 上進入解壓縮後的根目錄（內含 `renpy.sh` 與 `launcher/`）；在 macOS 上同樣進入包含 `renpy.app`、`renpy.sh` 與 `launcher/` 的 SDK 根目錄（請勿將補丁放進 `renpy.app/Contents/` 內部）。",
          },
          {
            title: "備份原版啟動器檔案並解壓縮覆蓋補丁",
            text: "先將 `launcher/game/project.rpy` 與 `launcher/game/front_page.rpy` 複製至備份資料夾，再將 `renpy-visual-editor-patch-1.0.0-payload.zip` 解壓縮覆蓋到 SDK 根目錄。",
          },
          {
            title: "清理快取、賦予執行權限並啟動",
            text: "刪除 `launcher/game/` 內舊的 `.rpyc` 與 `__pycache__/`，為 `renpy.sh` 賦予可執行權限後即可執行。macOS 若出現未簽署應用程式阻擋提示，可於目錄移除隔離屬性後直接點兩下 `renpy.app` 或執行 `./renpy.sh` 啟動。",
          },
        ],
      },
      {
        type: "code",
        lang: "bash",
        code: `# 進入官方 Ren'Py 8.5.2 SDK 根目錄
cd ~/renpy-8.5.2-sdk

# 1. 手動備份原版啟動器檔案（方便日後隨時還原）
mkdir -p _manual_backup/launcher/game
cp launcher/game/project.rpy launcher/game/front_page.rpy _manual_backup/launcher/game/

# 2. 覆蓋解壓縮補丁壓縮檔
unzip -o ~/Downloads/renpy-visual-editor-patch-1.0.0-payload.zip -d .

# 3. 清除舊啟動器編譯快取，確保新按鈕立即生效
rm -f launcher/game/project.rpyc launcher/game/front_page.rpyc
rm -rf launcher/game/__pycache__

# 4. 賦予啟動腳本執行權限並執行
chmod +x renpy.sh
# macOS 若遇到 Gatekeeper 提示，可先執行：xattr -dr com.apple.quarantine .
./renpy.sh`,
      },
      {
        type: "h2",
        id: "install-faq",
        text: "安裝階段常見問答",
      },
      {
        type: "faq",
        items: [
          {
            q: "Windows 點兩下 .exe 安裝程式時彈出 SmartScreen「Windows 已保護您的電腦」怎麼辦？",
            a: "開源社群版本尚未購買商業程式碼簽署憑證，新版本初次發布時 Windows SmartScreen 可能會顯示例行提醒。只要確認安裝套件來自官方 GitHub Releases 且已依上文通過 **SHA-256 驗證**，點擊「其他資訊」→「仍要執行」即可正常安裝；也可改用免安裝的 `renpy-visual-editor-v1.0.0-full.zip` 可攜壓縮檔。",
          },
          {
            q: "電腦裡已經裝了官方 Ren'Py 8.x，再裝完整獨立版會衝突嗎？",
            a: "完全不會衝突。完整獨立版預設安裝在獨立的 `RenPy Visual Editor\\v1.0.0\\` 資料夾中，擁有彼此隔離的執行環境。兩個啟動器可指向相同的專案資料夾清單，但建議不要同時針對同一個專案開啟兩個編輯器視窗。",
          },
          {
            q: "覆蓋補丁後，為什麼在啟動器裡看不到 Visual Editor 按鈕？",
            a: "99% 的原因是舊的 `launcher/game/front_page.rpyc` 與 `launcher/game/project.rpyc` 位元組碼快取未清除，導致 Ren'Py 繼續讀取覆蓋前的編譯快取。請先關閉啟動器，刪除這兩個 `.rpyc` 檔案及 `launcher/game/__pycache__/` 後再重新開啟 `renpy.exe`。",
          },
          {
            q: "把可攜壓縮檔解壓縮到 C:\\Program Files 後，為什麼提示無法儲存或紀錄檔錯誤？",
            a: "`C:\\Program Files` 對一般使用者預設為唯讀權限，直接將可攜版 ZIP 解壓縮進去會導致啟動器無法寫入快取與暫存設定。可攜壓縮檔請解壓縮到個人資料夾或非系統磁碟（如 `D:\\Dev\\RenPyVE\\`）；若希望安裝在 `Program Files`，請改用 `.exe` 安裝程式。",
          },
        ],
      },
    ],
  },

  {
    id: "workspace",
    navTitle: "2. 認識主介面與工作流程",
    title: "認識主介面與核心工作流程",
    lead: "開啟視覺化編輯器後，你會看到專為視覺小說創作者打造的五區 Studio 工作台。本章將帶你快速掌握頂部主控列、左側資源導覽軌、無限節點畫布、右側屬性檢查器與 16:9 子母畫面舞台的明確分工，並建立流暢的日常創作循環。",
    blocks: [
      {
        type: "h2",
        id: "workspace-five-zones",
        text: "主介面五大核心區域全覽",
      },
      {
        type: "p",
        text: "整個編輯器採「以畫布為中心、工具環繞四周且依需求收合」的配置哲學。使用小螢幕筆電創作時，隨時可將左右側邊欄與子母畫面舞台收起，釋放出接近 100% 的純淨節點編輯空間；需要微調參數或預覽演出時再一鍵展開。",
      },
      {
        type: "h3",
        id: "workspace-topbar",
        text: "區域 1：頂部主控制列（Topbar）",
      },
      {
        type: "p",
        text: "頂部列分為左、中、右三個功能區，匯集最常用的全域操作：",
      },
      {
        type: "ul",
        items: [
          "**左側（目前標籤與歷史區）**：包含目前啟用的 **標籤圖切換下拉式選單**（如 `start`、`splashscreen` 或自訂分幕標籤，搭配側邊欄「標籤圖」面板的 **`+ 開場畫面`** 按鈕即可一鍵產生標準 `label splashscreen` 流程），以及 **復原**（[[Ctrl+Z]]）與 **重做**（[[Ctrl+Shift+Z]]）按鈕。",
          "**中央（指令入口）**：醒目的 **指令面板** 按鈕（快速鍵 [[Ctrl+K]]），點擊或按鍵即可模糊搜尋全部節點、切換標籤圖或執行任意工作台指令。",
          "**右側（製作流程與偏好區）**：依序排列 **GUI 編輯器**（切換至一體化介面設計器）、**儲存**（[[Ctrl+S]] 寫入專案草稿）、**匯出 .rpy**（編譯產生標準 Ren'Py 腳本）、**檢查腳本**（呼叫真引擎執行 Lint 檢查並支援一鍵定位出錯節點）、**試玩**（自動儲存匯出並開啟真 Ren'Py 遊戲視窗）；分隔線右側為 **4 語系即時切換器**（`EN / 简中 / 繁中 / 日本語`）、**淺深色主題切換器**（以點擊位置為圓心播放徑向擴散動畫，於 `Porcelain Light` 瓷白淺色與 `Obsidian Dark` 黑曜深色之間切換），以及 **快速鍵速查視窗**（[[?]]）。",
        ],
      },
      {
        type: "h3",
        id: "workspace-rail-sidebar",
        text: "區域 2：左側圖示導覽軌與可展開側邊欄（Left Rail & Sidebar）",
      },
      {
        type: "p",
        text: "畫面最左側是一條寬 `52px` 的固定窄導覽軌，配備滑順移動的啟用指示條與即時提示浮標。點擊導覽軌頂部的收合箭頭即可展開或收起側邊詳細抽屜；點擊任一圖示便會立即切換至對應的資源管理面板，將視覺化設定一一對應到標準 Ren'Py 概念：",
      },
      {
        type: "table",
        headers: ["側邊欄導覽標籤", "管理內容", "對應的 Ren'Py 核心概念與輸出語法", "延伸閱讀"],
        rows: [
          ["**專案（Project）**", "專案路徑、節點與資源統計、儲存/匯出、接管舊版 GUI 檔案", "統籌 `visual_editor/project.json` 與 `game/ve_generated/` 編譯入口", "[第 4 章](#/import-showcase)"],
          ["**標籤圖（Label Graphs）**", "新增/重新命名/切換劇情標籤、一鍵 `+ 開場畫面`、標籤程式碼預覽與場景回想（Replay）設定", "`label start:`、`label splashscreen:` 與 `renpy.end_replay()`", "[第 6 章](#/logic-variables)"],
          ["**圖片（Images）**", "瀏覽 `game/images/` 縮圖、註冊靜態圖/條件圖/分層影像，支援直接拖曳進畫布建立節點", "`image bg_rooftop = \"images/...\"`、`LayeredImage`", "[第 7 章](#/resources-productivity)"],
          ["**Live2D**", "掃描並綁定 `.model3.json` 模型、設定表情與動作對應", "`image ... = Live2D(...)` 與動作參數定義", "[第 7 章](#/resources-productivity)"],
          ["**音訊（Audio）**", "瀏覽 `game/audio/`、點擊即聽試音、註冊音訊別名，支援拖曳進畫布建立播放節點", "`define audio.bgm_main = \"audio/...\"`", "[第 7 章](#/resources-productivity)"],
          ["**角色（Characters）**", "管理角色變數 ID、名稱顏色、對話模式（ADV / Bubble / NVL）、關聯影像標籤與動態名稱", "`define e = Character(_(\"Eileen\"), kind=..., who_color=...)`", "[第 5 章](#/dialogue-narrative)"],
          ["**變數（Variables）**", "集中宣告一般存檔變數與跨周目持久化變數及其預設值", "`default affection = 0` 與 `default persistent.saw_ending = False`", "[第 6 章](#/logic-variables)"],
          ["**成就（Achievements）**", "定義成就 ID、顯示標題、說明文字與解鎖統計，產生對應成就註冊程式碼", "`achievement.register(...)` 與 `achievement.grant(...)`", "[第 7 章](#/resources-productivity)"],
          ["**定義（Definitions）**", "撰寫與管理全域常數、`init python` 工具函式或外部匯入的自訂定義區塊", "`define ...` 與 `init python:` 程式碼區塊", "[第 7 章](#/resources-productivity)"],
          ["**可重複使用變換（Transforms）**", "統一管理在舞台導演或程式碼中儲存的 ATL 動畫片段，供多個角色或場景重複套用", "`transform ve_rooftop_enter:` ATL 語句區塊", "[第 9 章](#/stage-atl)"],
          ["**底部快捷：GUI 編輯器 / 設定**", "一鍵開啟一體化 GUI 工作室；檢視專案狀態、切換單檔/多檔匯出配置等全域設定", "`gui.rpy`、`screens.rpy`、`options.rpy` 及 `exportLayout`", "[第 11 章](#/gui-theming)"],
        ],
      },
      {
        type: "h3",
        id: "workspace-canvas-toolbar",
        text: "區域 3：中央無限節點畫布與底部懸浮工具列",
      },
      {
        type: "p",
        text: "中央區域是一張支援流暢縮放與無限平移的貝茲曲線節點畫布。劇情從 **`Start`（起始節點）** 出發，順著每個節點右側的圓形輸出埠連接到下一個節點的輸入埠依序執行。在畫布空白處按住滑鼠中鍵（或按住 [[Space]] 鍵 + 左鍵）即可拖曳平移，滾動滑鼠滾輪即可縮放視野。",
      },
      {
        type: "p",
        text: "畫布正下方常駐一條精簡的**底部懸浮工具列（Viewport Toolbar）**，右下角則是依類別整理的 **`+` 新增積木面板（Add Block Dock）**：",
      },
      {
        type: "ul",
        items: [
          "**縮放組**：縮小（[[-]]）、重設為 `100%`（[[0]]）、放大（[[+]]）。",
          "**檢視與整理組**：**適應視野**（[[F]]，一鍵將所有節點置中納入畫面）、**自動整理排版**（[[L]]，依執行拓撲自動整齊排列連線，徹底告別雜亂交錯）、**格線吸附開關**（[[G]]，拖曳節點時自動對齊格線）、**全域小地圖**（[[M]]，於角落顯示全圖縮影與檢視區外框）、**16:9 子母畫面舞台開關**（[[P]]，切換懸浮舞台預覽視窗顯示或隱藏）。",
          "**批次與組織工具組**：**框選多選**（[[V]] 或按住 [[Shift]] 拖曳拉框，選取後頂部會出現批次對齊、水平均分、建分組框、批次複製/刪除工具列）、**新增分組註解框**（Group Box，以半透明色塊替「序章」「分支 A」「結局」劃分視覺區塊），以及 **劇本批次匯入**（貼上 `角色名：台詞` 純文字或 Markdown，一鍵批次產生串聯對話節點鏈）。",
          "**`+` 新增積木面板**：將所有積木依 **敘事與媒體**（對話、圖片、轉場、鏡頭、暫停、音訊）、**流程與邏輯**（選項選單、條件分支、流程跳轉、Python）與 **系統與介面** 清楚分類，點擊即可在畫布中產生並自動就近銜接。",
        ],
      },
      {
        type: "h3",
        id: "workspace-inspector-pip",
        text: "區域 4：右側屬性檢查器 與 區域 5：懸浮 16:9 子母畫面舞台",
      },
      {
        type: "ul",
        items: [
          "**右側屬性檢查器（Context Inspector）**：當你點擊畫布中的任意節點時，檢查器會自動切換為該節點專屬的設定表單（例如選取「對話」節點時會顯示角色下拉式選單、文字標籤工具列、氣泡座標與雙人同畫面開關；選取「圖片」節點時則顯示 `scene/show/hide` 模式、圖層、轉場與舞台座標按鈕）。頂部膠囊標籤會即時標示目前編輯的節點類型與標題，點擊關閉按鈕即可隨時收起。",
          "**懸浮 16:9 子母畫面舞台（PiP Stage）**：預設懸浮於畫布一角，透過內建前後文重播引擎（Context Replay）自動回溯從 `Start` 到目前選取節點的所有前置指令，即時算繪還原這一刻畫面上的背景、所有在場角色立繪位置、對話框樣式、氣泡位置乃至於 NVL 疊字效果。點擊舞台右上角放大按鈕即可進入全螢幕 **16:9 舞台導演視窗（Stage Director）**，直接用滑鼠拖曳角色站位並編排關鍵影格時間軸（詳見 [第 8 章](#/stage-positioning) 與 [第 9 章](#/stage-atl)）。",
        ],
      },
      {
        type: "h2",
        id: "workspace-save-vs-export",
        text: "務必搞懂的核心觀念：儲存草稿（Save）vs 匯出腳本（Export .rpy）",
      },
      {
        type: "p",
        text: "新手最常疑惑的問題，是為什麼頂部列同時有 **儲存** 與 **匯出 .rpy** 兩個按鈕。記住下面這張對照表，就能徹底釐清資料流向：",
      },
      {
        type: "table",
        headers: ["操作按鈕", "快速鍵", "寫入磁碟的目標檔案", "是否影響真 Ren'Py 引擎執行結果？", "常見使用時機"],
        rows: [
          [
            "**儲存（Save Draft）**",
            "[[Ctrl+S]]",
            "`visual_editor/project.json`",
            "**否**。只儲存視覺化專案原始資料（節點座標、分組註解框、未完成草稿、舞台關鍵影格與 GUI 設定）。",
            "創作途中隨時高頻率存檔，不怕誤關瀏覽器，也不會將半成品語法寫入 `game/` 破壞可執行版本。",
          ],
          [
            "**匯出 .rpy（Export .rpy）**",
            "頂部列主按鈕 / [[Ctrl+K]] 搜尋 Export",
            "`game/ve_generated/*.rpy`（舊單檔專案為 `game/generated_visual_editor.rpy`）",
            "**是**。先儲存草稿，再將全部標籤圖、角色、圖片、變數、變換與 GUI 編譯輸出為標準 Ren'Py 腳本，並自動清理已刪標籤遺留的過期產生檔。",
            "完成一個段落準備從啟動器試玩、使用 Git 提交可執行程式碼，或讓外部 IDE 檢視 `.rpy` 時。",
          ],
          [
            "**檢查腳本 / 試玩（Check / Run）**",
            "頂部列按鈕 / 節點右鍵「從此節點試玩」",
            "先自動執行儲存與匯出，再啟動原生 Ren'Py 處理程序",
            "**是**。確保你檢查或試玩的永遠是畫布上最新的一版。",
            "隨時驗證語法正確性與實際遊戲演出手感。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "關於多檔輸出結構",
        text: "v1.0.0 對所有新專案預設採用 Schema v2 多檔輸出配置，依職責自動拆分為 `00_ve_settings.rpy`、`01_ve_definitions.rpy`、`02_ve_gui.rpy` 以及依標籤拆分的 `10_ve_story_<label>.rpy`，不僅便於閱讀，更能大幅減少團隊 Git 合併衝突。深入原理請參閱 [第 14 章](#/export-i18n)。",
      },
      {
        type: "h2",
        id: "workspace-command-palette",
        text: "善用指令面板（Ctrl+K）輕鬆駕馭大型節點圖",
      },
      {
        type: "p",
        text: "當單章劇情超過 50 甚至 200 個節點時，光靠滑鼠滾輪來回拖曳找某一句台詞會相當耗時。此時按下 [[Ctrl+K]]（macOS 為 [[Cmd+K]]）叫出**指令面板（Command Palette）**，就是讓效率翻倍的關鍵：",
      },
      {
        type: "figure",
        src: "./assets/guide/command-palette.png",
        alt: "Ren'Py Visual Editor 指令面板（Ctrl+K）搜尋與快速跳轉截圖",
        caption: "按下 Ctrl+K 開啟指令面板：支援依台詞片段、節點標題、標籤名稱或工作台指令進行毫秒級模糊篩選，並以鍵盤直接跳轉。",
      },
      {
        type: "ul",
        items: [
          "**秒速定位任意節點**：輸入節點標題或台詞中的幾個關鍵字，以方向鍵選取後按下 [[Enter]]，畫布便會流暢平移至該節點置中並選取它，右側檢查器亦同步展開。",
          "**跨標籤圖無縫切換**：輸入目標 `label` 名稱即可立即切至對應分幕圖譜，省去反覆展開左側欄的步驟。",
          "**純鍵盤觸發操作與新增積木**：輸入 `Export`、`Lint`、`Layout`、`Dialogue` 等關鍵字，雙手無須離開鍵盤即可整理排版、新增積木、開啟 GUI 編輯器或執行真引擎檢查。",
        ],
      },
      {
        type: "h3",
        id: "workspace-large-graph-tips",
        text: "管理百節點長篇劇本的四條黃金法則",
      },
      {
        type: "ul",
        items: [
          "**善用多標籤分幕**：別把整部十萬字作品全都塞在 `label start` 一張畫布裡。依場景或章節建立 `ch1_rooftop`、`ch1_classroom` 等多張標籤圖，結尾用 **流程節點（Jump / Call）** 串聯。",
          "**以分組註解框建立視覺路標**：點擊底部工具列的「新增分組註解框」，將同一段演出（例如「黃昏初遇」「分支選項 A」）框起來並配色命名；縮小檢視或開啟小地圖（[[M]]）時依然一目了然。",
          "**定期一鍵自動整理排版**：增刪大量分支後連線變亂時，按下 [[L]] 執行自動整理，再按 [[F]] 回到全覽視野。",
          "**批次匯入純文字台詞草稿**：長段純對話可先於外部文件寫好，點擊底部工具列「劇本批次匯入」，幾秒內即可轉為整齊串聯的節點鏈（詳見 [第 7 章](#/resources-productivity)）。",
        ],
      },
      {
        type: "h2",
        id: "workspace-golden-loop",
        text: "推薦的日常創作循環",
      },
      {
        type: "steps",
        items: [
          {
            title: "先於側邊欄備妥角色與資源",
            text: "先在「角色」「圖片」「音訊」「變數」面板中把本章會用到的資源登記齊全，後續在節點表單裡就能全部透過下拉式選單零拼字錯誤地挑選。",
          },
          {
            title: "連接節點鏈並以 16:9 子母畫面即時校對構圖",
            text: "串好對話、立繪與分支節點後，選取關鍵節點掃一眼子母畫面舞台，確認立繪站位、氣泡遮擋與轉場節奏是否自然。",
          },
          {
            title: "點擊「檢查腳本」執行一次真引擎 Lint",
            text: "按下頂部列 **檢查腳本**，編輯器會呼叫真正的 Ren'Py 引擎掃描全專案。若有未定義圖片或拼字錯誤，錯誤面板會直接提供 **定位節點** 按鈕帶你直達出錯處（詳見 [第 15 章](#/lint-play-build)）。",
          },
          {
            title: "點擊「試玩」或右鍵「從此節點試玩」體驗實機手感",
            text: "測試後半段演出時，不必每次都從標題畫面重頭點起，只要在畫布上對任意節點按右鍵選擇 **從此節點試玩**，編輯器就會自動重播前置狀態並直達那一句台詞！",
          },
        ],
      },
    ],
  },

  {
    id: "first-game",
    navTitle: "3. 15 分鐘做出第一個小遊戲",
    title: "15 分鐘實戰：從零做出第一幕完整劇情",
    lead: "光看不練很難真正上手。現在就花 15 分鐘，從建立一個空白 Ren'Py 專案開始，親手完成一段包含黃昏背景、背景音樂、滑入動效立繪演出、雙人對話、二選一分支與好感度紀錄的可玩小遊戲「頂樓黃昏初遇」。",
    blocks: [
      {
        type: "h2",
        id: "first-game-goal",
        text: "本節實戰藍圖：頂樓黃昏初遇",
      },
      {
        type: "p",
        text: "完成這 5 個步驟後，你將擁有一個 `1920x1080` 高畫質視覺小說專案，執行後具備完整演出流程：切入黃昏頂樓背景 → 淡入播放 BGM → 艾琳伴隨滑入動效登場 → 艾琳與露西展開 3 句開場對話 → 玩家在「打招呼」與「保持沉默」之間二選一 → 若選擇打招呼則記錄好感度 `affection = 1` → 乾淨返回標題選單。",
      },
      {
        type: "h2",
        id: "first-game-step-1",
        text: "第一步：在 Ren'Py 啟動器建立 1920x1080 專案並進入編輯器",
      },
      {
        type: "steps",
        items: [
          {
            title: "啟動 Ren'Py 並點擊「建立新專案」",
            text: "點兩下安裝資料夾中的 `renpy.exe`（macOS / Linux 執行 `./renpy.sh`），於啟動器左下方點擊 **建立新專案（Create New Project）**。",
          },
          {
            title: "設定專案名稱與標準 16:9 解析度",
            text: "輸入英文專案名稱（例如 `RooftopFirstGame`），在解析度選擇頁務必勾選 **`1920x1080`**，再任選一組喜愛的預設配色主題完成建立。",
          },
          {
            title: "開啟 Visual Editor 工作台",
            text: "回到啟動器主畫面，在左側選取剛建立的 `RooftopFirstGame`，點擊右側 **Visual Editor**。稍候 1 至 2 秒，瀏覽器便會自動開啟專屬空白畫布（預設已含一張 `label start` 標籤圖與唯一的 `Start` 起始節點）。",
          },
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "為什麼強烈建議從 1920x1080 起步？",
        text: "編輯器的 16:9 舞台導演、官方預設範本與現代主流螢幕皆以 `1920x1080` 為基準。一開始就選用 `1920x1080` 能避免日後放大 `1280x720` 素材導致畫面模糊，也方便直接套用官方 GUI 九宮格素材。",
      },
      {
        type: "h2",
        id: "first-game-step-2",
        text: "第二步：放入圖片與音訊素材並於資源瀏覽器確認",
      },
      {
        type: "p",
        text: "在 Ren'Py 啟動器右側點擊 **開啟資料夾 → game**，把準備好的美術與音訊檔案放入對應資料夾。如果手邊暫時沒有自備素材，可直接從完整獨立版內建的 `visual_editor_showcase/game/images/` 複製 `bg_rooftop.png`、`eileen_smile.png` 與 `lucy_calm.png` 來練習：",
      },
      {
        type: "table",
        headers: ["放置資料夾", "建議檔名", "用途與格式建議"],
        rows: [
          ["`game/images/`", "`bg_rooftop.png`", "黃昏頂樓背景圖，建議 `1920x1080` PNG 或 JPG/WebP。"],
          ["`game/images/`", "`eileen_smile.png`", "艾琳微笑立繪，建議透明背景 PNG（例如高 `950px-1080px`）。"],
          ["`game/images/`", "`lucy_calm.png`", "露西立繪（選用，用於豐富對話表現），透明背景 PNG。"],
          ["`game/audio/`", "`rooftop_dusk.ogg`", "黃昏氛圍 BGM，建議 `.ogg` 或 `.opus`（亦相容 `.mp3` / `.wav`）。"],
        ],
      },
      {
        type: "p",
        text: "複製完成後回到瀏覽器工作台，分別點開左側導覽軌的 **圖片** 與 **音訊** 面板（若資料夾剛加入新檔，請點一下面板右上角的重新整理圖示）。確認 `bg_rooftop.png` 與 `eileen_smile.png` 已顯示清晰縮圖，並在音訊面板點擊播放按鈕試聽 `rooftop_dusk.ogg`，確認聲音播放正常。",
      },
      {
        type: "callout",
        variant: "warn",
        title: "素材命名鐵則：小寫英文 + 底線",
        text: "所有放進 `game/images/` 與 `game/audio/` 的檔名都請堅持使用**小寫英文字母、數字與底線**（例如 `bg_rooftop.png`），切勿包含中文、空格或括號。這能讓你日後在 Windows、macOS、Linux 與行動裝置封裝時徹底遠離大小寫敏感或路徑跳脫錯誤。",
      },
      {
        type: "h2",
        id: "first-game-step-3",
        text: "第三步：建立角色、圖片定義與好感度變數",
      },
      {
        type: "p",
        text: "先花兩分鐘將演員、圖片與變數登記進左側資源庫，接下來組裝積木時只需點選下拉式選單，既快速又不會拼錯名稱：",
      },
      {
        type: "h3",
        id: "first-game-register-chars",
        text: "1. 在「角色（Characters）」面板建立兩位角色",
      },
      {
        type: "ul",
        items: [
          "**角色 1（艾琳）**：點擊「新增角色」，將變數 ID 設為 `e`，顯示名稱填 `艾琳`（或 `Eileen`），對話類型維持 `ADV`，姓名顏色輸入 `#8ab8ff`，關聯影像標籤填 `eileen`，點擊儲存。",
          "**角色 2（露西）**：再次新增角色，變數 ID 設為 `l`，顯示名稱填 `露西`（或 `Lucy`），對話類型維持 `ADV`，姓名顏色輸入 `#f09c82`，關聯影像標籤填 `lucy`，點擊儲存。",
        ],
      },
      {
        type: "h3",
        id: "first-game-register-assets",
        text: "2. 在「圖片（Images）」與「變數（Variables）」面板完成登記",
      },
      {
        type: "ul",
        items: [
          "**登記背景圖**：開啟「圖片」面板，新增靜態影像定義，名稱填 `bg_rooftop`，分類選 `background`，來源路徑選取 `images/bg_rooftop.png`。",
          "**登記角色立繪**：接著新增靜態影像定義，名稱填 `eileen smile`（注意中間的空格：Ren'Py 會將第一個字詞 `eileen` 視為角色影像標籤，第二個字詞 `smile` 視為差分屬性），分類選 `character`，來源路徑選取 `images/eileen_smile.png`。若也複製了露西立繪，同樣登記 `lucy calm` → `images/lucy_calm.png`。",
          "**登記好感度變數**：開啟「變數」面板，點擊新增變數，儲存域留空（代表隨遊戲存檔記錄的標準 `default` 變數），名稱填 `affection`，初始值填 `0`。",
        ],
      },
      {
        type: "h2",
        id: "first-game-step-4",
        text: "第四步：串聯你的第一條可玩劇情節點鏈",
      },
      {
        type: "p",
        text: "現在回到中央 `label start` 畫布，我們將從現有的 `Start` 節點出發，依序串聯以下積木：",
      },
      {
        type: "code",
        lang: "text",
        code: `Start
  └→ [圖片] Scene: bg_rooftop
        └→ [音訊] Play Music: audio/rooftop_dusk.ogg
              └→ [圖片] Show: eileen smile（舞台定位 + Slide In 滑入預設）
                    └→ [對話 1] 旁白：夕陽把教學大樓頂樓染成了橘紅色。
                          └→ [對話 2] e（艾琳）：終於放學了！今天的晚風好舒服。
                                └→ [對話 3] l（露西）：你一個人站在欄杆旁看什麼呢？
                                      └→ [選項選單] 你打算怎麼做？
                                            ├─ 分支 1「打招呼」→ [Python/設變數] affection = 1 → [對話] e：開心回應 → [流程] Return
                                            └─ 分支 2「保持沉默」→ [對話] 旁白：靜靜吹風 → [流程] Return`,
      },
      {
        type: "steps",
        items: [
          {
            title: "新增背景（Scene）與背景音樂（Play BGM）",
            text: "點擊右下角 `+` 面板新增 **圖片（Image）** 節點，於右側檢查器將模式設為 **`scene`**、圖片選 **`bg_rooftop`**，再從 `Start` 右側輸出埠拖曳連線至它的左側輸入埠。接著再新增一個 **音訊（Audio）** 節點，動作選 **`play`**、通道選 **`music`**、音訊檔案選 `audio/rooftop_dusk.ogg`，淡入時間填 `1.0`，從背景節點連線接入。",
          },
          {
            title: "讓艾琳登場並設定 16:9 舞台定位與 Slide In 滑入動效",
            text: "建立第二個 **圖片（Image）** 節點並接在音訊節點後方，模式選 **`show`**，圖片選 **`eileen smile`**。於檢查器點擊 **在 16:9 舞台中編輯** 開啟舞台導演：將艾琳拖曳至畫面偏左三分線附近（約 `xpos 0.34, ypos 1.0`，底部置中錨點 `xanchor 0.5, yanchor 1.0`），接著在右側動效預設下拉式選單選擇 **Slide In（滑入）**，點擊預覽播放按鈕確認她自左側平滑淡入，滿意後儲存返回畫布。",
          },
          {
            title: "串聯 3 句開場對話",
            text: "依序新增 3 個 **對話（Dialogue）** 節點並首尾相連：第 1 句說話者留空（旁白），台詞填「夕陽把教學大樓頂樓染成了橘紅色。」；第 2 句說話者選 `e`（艾琳），台詞填「終於放學了！今天的晚風好舒服。」；第 3 句說話者選 `l`（露西），台詞填「你一個人站在欄杆旁看什麼呢？」。此時瞄一眼左下角 16:9 子母畫面舞台，已經能看到完整構圖與對話框預覽！",
          },
          {
            title: "新增二選一「選項選單（Choice）」與分支分流",
            text: "在第 3 句對話後方接上一個 **選項（Choice / Menu）** 節點，提示語可填「面對艾琳的微笑，你打算怎麼做？」，新增兩個分支選項：**「打招呼」** 與 **「保持沉默」**。你會看到選項節點右側長出兩個獨立輸出埠。",
          },
          {
            title: "補齊兩條分支內容並匯合至 Return",
            text: "從「打招呼」輸出埠拉出一個 **Python / 設變數** 節點，寫入單行語句 `affection = 1`，再接上一句艾琳開心的回應台詞；從「保持沉默」輸出埠則直接接出一句旁白對話。最後新增一個 **流程（Flow）** 節點，模式選 **`return`**，將兩條分支末尾的對話節點都連到這個 `Return` 節點完成匯合。",
          },
        ],
      },
      {
        type: "h3",
        id: "first-game-split-stage-dialogue",
        text: "所見即所得對照 1：背景、音樂、舞台滑入與三句對話",
      },
      {
        type: "split",
        actionTitle: "前半段視覺化操作重點",
        codeTitle: "編譯產生的標準 Ren'Py 腳本",
        actionText: "在畫布上依序串聯 `Scene`、`Audio`、`Show（含舞台定位 + Slide In）` 與 3 個 `Dialogue` 節點後，編輯器會自動產生專屬 `transform` 與整潔的劇本指令：",
        actionItems: [
          "`Image (scene)` 自動清空畫面並切換背景 `bg_rooftop`。",
          "`Audio (play music)` 產生帶有 `fadein 1.0` 的背景音樂指令。",
          "在 16:9 舞台套用 `Slide In` 預設後，編輯器會自動輸出可重複使用的 ATL 變換並掛載至 `show eileen smile at ...`。",
          "說話者留空即輸出標準旁白句；選定角色 ID `e` / `l` 則輸出對應角色對白。",
        ],
        code: `# 01_ve_definitions.rpy（自動產生的滑入變換片段）
transform ve_eileen_slide_in:
    xpos 0.24
    ypos 1.0
    xanchor 0.5
    yanchor 1.0
    alpha 0.0
    easeout_cubic 0.45 xpos 0.34 ypos 1.0 alpha 1.0

# 10_ve_story_start.rpy（開場演出片段）
label start:
    scene bg_rooftop
    play music "audio/rooftop_dusk.ogg" fadein 1.0
    show eileen smile at ve_eileen_slide_in
    "夕陽把教學大樓頂樓染成了橘紅色。"
    e "終於放學了！今天的晚風好舒服。"
    l "你一個人站在欄杆旁看什麼呢？"`,
      },
      {
        type: "h3",
        id: "first-game-split-menu",
        text: "所見即所得對照 2：二選一分支選單與好感度指派",
      },
      {
        type: "split",
        actionTitle: "分支選單視覺化操作重點",
        codeTitle: "編譯產生的標準 Ren'Py 腳本",
        actionText: "透過 `Choice (Menu)` 節點分出兩條路徑，並在第一條路徑插入設變數節點與回應台詞，最後統一匯入 `Flow (Return)`：",
        actionItems: [
          "選項節點右側的每個分支輸出埠，都會編譯成 `menu:` 下縮排工整的選項區塊。",
          "分支 1 中的設變數操作會編譯為單行 Python 指派 `$ affection = 1`（前置變數宣告已自動寫入 `00_ve_settings.rpy` 的 `default affection = 0`）。",
          "兩條分支匯合至同一個 `Return` 節點後，腳本結尾會輸出 `return`，安全返回遊戲主選單。",
        ],
        code: `    menu:
        "面對艾琳的微笑，你打算怎麼做？"

        "打招呼":
            $ affection = 1
            e "呀，你也來頂樓吹風啊！明天放學再一起聊天吧！"

        "保持沉默":
            "你只是輕輕點了點頭，陪著大家靜靜望著遠方的晚霞。"

    return`,
      },
      {
        type: "h2",
        id: "first-game-step-5",
        text: "第五步：匯出 .rpy、通過真引擎健檢並啟動試玩",
      },
      {
        type: "steps",
        items: [
          {
            title: "儲存草稿並匯出標準腳本",
            text: "按下 [[Ctrl+S]] 儲存草稿，接著點擊頂部列醒目的 **匯出 .rpy** 按鈕。由於新建的空白 Ren'Py 範本會內建一份預設 `game/script.rpy`（內含占位用的 `label start:`），若彈出舊腳本接管確認視窗，按下確認即可讓視覺化編輯器乾淨接管主流程入口。",
          },
          {
            title: "點擊「檢查腳本」確認 0 個錯誤",
            text: "點擊頂部列 **檢查腳本（Check）**，等待 2 至 3 秒即會跳出 Ren'Py 原生 Lint 報告面板。看到 **「Ren'Py lint 未發現腳本錯誤（0 個錯誤）」** 的綠色提示，即代表所有資源路徑、變數與縮排語法皆已 100% 過關。",
          },
          {
            title: "點擊「試玩」欣賞你的第一幕成品！",
            text: "點擊頂部列 **試玩（Run）** 按鈕，真正的 Ren'Py 遊戲視窗就會立刻開啟。點選主選單的 **開始遊戲**，看看艾琳滑入頂樓畫面、聆聽黃昏 BGM，並把「打招呼」與「保持沉默」兩條分支完整體驗一遍吧！",
          },
        ],
      },
      {
        type: "h2",
        id: "first-game-troubleshooting",
        text: "新手首戰常見疑難排解清單",
      },
      {
        type: "p",
        text: "如果第一次試玩沒有照預期出現畫面或劇情，先對照以下 5 項最常見原因逐一排查，95% 的狀況都能在 1 分鐘內找出癥結：",
      },
      {
        type: "table",
        headers: ["異常現象", "最常見原因", "快速修復方法"],
        rows: [
          [
            "畫面中圖片沒有出現，或跳出找不到圖片錯誤",
            "圖片未放進 `game/images/`，或圖片定義中的 `sourcePath` 拼字／大小寫與磁碟實檔不符；也可能是誤將 `Image` 節點設成 `hide`。",
            "開啟左側「圖片」面板確認能看到清晰縮圖，核對 `Image` 節點的模式（背景用 `scene`、立繪用 `show`）及名稱是否與定義完全一致。",
          ],
          [
            "點「開始遊戲」後立刻跳回主選單，或後半段劇情完全沒播",
            "畫布上某兩個節點之間**忘了拉線連接**！只有從 `Start` 沿著連線可到達的節點才會依序執行，斷線後的孤立節點不會生效。",
            "按下 [[F]] 檢視全圖，檢查從 `Start` 到 `Return` 的每一條貝茲連線是否首尾接妥，分支輸出埠是否皆已接上後續節點。",
          ],
          [
            "在網頁裡改了台詞，但回到 Ren'Py 啟動器執行遊戲還是舊內容",
            "只按了 **儲存（Ctrl+S）** 卻沒按 **匯出 .rpy**。儲存只會更新 `visual_editor/project.json`，不會改寫 `game/ve_generated/`。",
            "每次準備從啟動器外部執行前，記得先點一次 **匯出 .rpy**；或直接使用工作台頂部列的 **試玩（Run）**（系統會自動先儲存再匯出）。",
          ],
          [
            "點擊「檢查腳本」回報 `label start is defined twice`",
            "Ren'Py 範本預設附帶的 `game/script.rpy` 與新匯出的 `game/ve_generated/10_ve_story_start.rpy` 同時定義了 `label start:`。",
            "於側邊欄「專案」面板確認接管舊主腳本，或手動刪除／重新命名舊 `game/script.rpy` 與其 `.rpyc` 快取後重新檢查。",
          ],
          [
            "播放 BGM 節點已經接好，但遊戲中聽不到音樂",
            "音訊檔案放錯資料夾（應置於 `game/audio/`）、路徑漏寫了 `audio/` 前綴，或遊戲內偏好設定的音樂音量被調成 0。",
            "先到左側「音訊」面板點擊試聽確認檔案完好，再用下拉式選單重新選取該音訊檔後重新匯出試玩。",
          ],
        ],
      },
    ],
  },

  {
    id: "import-showcase",
    navTitle: "4. 範例專案與匯入既有專案",
    title: "拆解官方範例專案與無損匯入既有專案",
    lead: "除了從空白專案起步，想快速精通 v1.0.0 全部進階功能，最快的方式就是直接拆解內建官方範例 `visual_editor_showcase`。此外，如果你手邊已有手寫到一半的既有 Ren'Py 專案或舊版 v0.6 視覺化專案，本章也會完整示範如何安全匯入、按需接管並平滑升級。",
    blocks: [
      {
        type: "h2",
        id: "import-showcase-overview",
        text: "官方內建範例專案（visual_editor_showcase）全貌",
      },
      {
        type: "p",
        text: "在完整獨立版根目錄（或原始碼儲存庫的 `examples/visual_editor_showcase/`）中，官方預先準備了一個麻雀雖小、五臟俱全的可玩範例專案。建議先在 Ren'Py 啟動器選取它點一次 **啟動專案（Launch Project）** 完整看過一遍實機演出，再點擊 **Visual Editor** 邊對照畫布邊學習。",
      },
      {
        type: "p",
        text: "先來看看它的多檔匯出產物 `game/ve_generated/` 是如何清楚分工的：",
      },
      {
        type: "ul",
        items: [
          "`game/ve_generated/00_ve_settings.rpy`：集中宣告跨周目持久化變數 `default persistent.saw_showcase_ending = False` 與一般變數 `default showcase_mood = \"dusk\"`。",
          "`game/ve_generated/01_ve_definitions.rpy`：註冊 4 張圖片（`bg_rooftop`、`eileen smile`、`eileen surprised`、`lucy calm`）、4 種不同模式的角色定義（ADV 艾琳 `e`、漫畫氣泡艾琳 `eb`（`kind=bubble, retain=True`）、ADV 露西 `l`、全螢幕旁白 `n`（`kind=nvl`）），以及舞台關鍵影格變換 `transform ve_rooftop_enter`。",
          "`game/ve_generated/02_ve_gui.rpy`：自訂 HUD 懸浮介面 `screen status_hud()`，於左上角即時顯示標題與動態變數 `[showcase_mood]`。",
          "`game/ve_generated/10_ve_story_splashscreen.rpy`：搭配 `game/presplash.png` 示範進入主選單前的開場啟動流程 `label splashscreen`。",
          "`game/ve_generated/10_ve_story_start.rpy`：主線示範流程 `label start`，每段程式碼上方皆附有 `# @ve:node=label_start:<nodeId>` 溯源錨點註解，將程式碼行號與畫布節點精確綁定。",
        ],
      },
      {
        type: "h2",
        id: "import-showcase-nodes",
        text: "逐節點拆解：範例專案節點與本手冊章節對照表",
      },
      {
        type: "p",
        text: "範例專案包含 **`label splashscreen`** 與 **`label start`** 兩張標籤圖。其中 `label splashscreen` 由 `start` → `splash_bg`（`scene black`）→ `splash_pause_in`（`window hide` + `pause 0.6`）→ `splash_title`（`{cps=26}Ren'Py Visual Editor Showcase{/cps}` 打字機標題）→ `splash_return` 組成。下表完整拆解這兩張圖裡每個代表性節點的功能、輸出程式碼與對應深入教學章節：",
      },
      {
        type: "table",
        headers: ["標籤 / 節點 ID", "示範特性與核心原理", "對應的核心 Ren'Py 語句", "建議精讀章節"],
        rows: [
          [
            "`splashscreen` + `presplash.png`",
            "冷啟動預載圖 + 黑畫面停頓 `0.6s`（同時隱藏對話框）+ 控速打字機標題",
            "`scene black` / `window hide` / `pause 0.6` / `\"{cps=26}...{/cps}\"`",
            "[第 10 章：鏡頭與開場畫面](#/stage-camera-splash)",
          ],
          [
            "`start` → `n_bg` (`bg_rooftop`)",
            "切入 16:9 黃昏頂樓場景背景，清空舊圖層狀態",
            "`scene bg_rooftop`",
            "[第 8 章：16:9 舞台定位](#/stage-positioning)",
          ],
          [
            "`n_hud` (`status_hud`)",
            "在主線劇情中呼叫出自訂 HUD 介面，上方即時綁定並更新 `[showcase_mood]` 變數",
            "`show screen status_hud`（結束前配對 `hide screen status_hud`）",
            "[第 13 章：自訂 Screen 與 HUD](#/gui-custom-screens)",
          ],
          [
            "`n_eileen_show` (`ve_rooftop_enter`)",
            "透過舞台導演設定 `xpos 0.34, ypos 1.0` 站位，並編譯多段關鍵影格淡入動畫",
            "`show eileen smile at ve_rooftop_enter`",
            "[第 9 章：ATL 關鍵影格動效](#/stage-atl)",
          ],
          [
            "`n_audio_reverb` 與 `n_audio_clear`",
            "對 `music` 通道即時套用殘響音訊濾鏡（`Reverb(0.65)`），示範結束後再清除還原原音",
            "`$ renpy.music.set_audio_filter(\"music\", renpy.audio.filter.Reverb(0.65), replace=True)` 與 `None` 清除",
            "[第 7 章：音訊濾鏡與資源管理](#/resources-productivity)",
          ],
          [
            "`n_bubble` (`eb` 角色)",
            "漫畫氣泡對話模式：在 16:9 舞台直接拖曳調整氣泡矩形 `(720, 140, 520, 180)` 與左下尖角 `bottom_left`",
            "`$ bubble.tag_properties[\"eileen\"] = ...` + `eb \"...\" id ve_bubble_label_start_n_bubble`",
            "[第 5 章：對話與敘事全解](#/dialogue-narrative)",
          ],
          [
            "`n_lucy_show` + `n_multiple`",
            "露西於右側登場後，艾琳與露西以 `multiple=2` 同時說出兩句對白，編輯器預覽與實機皆同畫面並排呈現",
            "`e \"...\" (multiple=2)` 與 `l \"...\" (multiple=2)`",
            "[第 5 章：對話與敘事全解](#/dialogue-narrative)",
          ],
          [
            "`n_nvl_1` 與 `n_nvl_2`",
            "切換全螢幕小說式 NVL 敘事，示範段前（`before`）與段後（`after`）自動插入清空畫面指令",
            "`nvl clear` + `n \"...\"`",
            "[第 5 章：對話與敘事全解](#/dialogue-narrative)",
          ],
          [
            "`n_choice` (`persistent.*`)",
            "二選一分支：選項 1 寫入跨周目持久化標記 `persistent.saw_showcase_ending = True`；選項 2 執行 `jump start` 循環重玩",
            "`menu:` + `$ persistent.saw_showcase_ending = True` / `jump start`",
            "[第 6 章：分支、變數與持久化](#/logic-variables)",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "隱藏亮點：# @ve:node=... 溯源註解",
        text: "開啟 `examples/visual_editor_showcase/game/ve_generated/10_ve_story_start.rpy` 時，你會看到每塊積木上方都有類似 `# @ve:node=label_start:n_bubble` 的註解。請勿手動刪掉它們：正是這行註解讓 **檢查腳本（Lint）** 能在報錯時精準跳回畫布上對應的出錯節點，也支撐右鍵 **從此節點試玩** 功能。",
      },
      {
        type: "h2",
        id: "import-showcase-existing",
        text: "無損匯入既有的手寫 Ren'Py 專案",
      },
      {
        type: "p",
        text: "如果你手上已經有一個手寫到一半的原生 Ren'Py 專案，完全不需要打掉重練。直接使用安裝了本編輯器的 Ren'Py 啟動器開啟該專案並點擊 **Visual Editor**，橋接服務在偵測到 `visual_editor/project.json` 尚未建立時，便會自動執行唯讀匯入分析。",
      },
      {
        type: "h3",
        id: "import-showcase-auto-parse",
        text: "首次開啟時匯入器會自動解析哪些內容？",
      },
      {
        type: "table",
        headers: ["掃描來源", "自動擷取內容", "在編輯器中的呈現方式"],
        rows: [
          [
            "`game/options.rpy`",
            "專案設定項（`config.*`）、預設偏好設定（`preferences.*`）與自訂 `store` 變數",
            "整合進 GUI 與專案設定模型，保留你原有的視窗名稱、版本號以及音訊／封裝設定。",
          ],
          [
            "`game/gui.rpy`",
            "全部 `gui.*` 顏色、字型、字級、邊距變數、`gui.preference` 與樣式規則",
            "無縫匯入一體化 GUI 編輯器，一開啟即可沿用原專案的配色與排版（詳見 [第 11 章](#/gui-theming)）。",
          ],
          [
            "`game/screens.rpy`",
            "專案既有的 `screen` 介面定義與 `style` 樣式宣告",
            "以唯讀／可接管的介面藍圖形式匯入，無須重頭重建原有介面結構。",
          ],
          [
            "`game/` 下其餘手寫 `.rpy`",
            "自動掃描既有角色（`Character`）、標籤（`label`）、圖片（`image`）、變換（`transform`）等腳本符號",
            "直接出現在節點檢查器的下拉候選清單中！你在視覺化節點裡可直接選用舊腳本的角色，也能以 `Flow (Jump / Call)` 跳轉至手寫 `.rpy` 裡的舊 `label`。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "唯讀分析，絕不擅自改寫既有程式碼",
        text: "首次開啟既有專案時，匯入器僅讀取你的 `.rpy` 檔案並在記憶體中產生初始草稿預覽，**不會修改或刪除任何既有檔案**。唯有在你明確點擊 **儲存草稿**、**匯出 .rpy** 或手動按下接管按鈕時，磁碟檔案才會實際變動。",
      },
      {
        type: "h3",
        id: "import-showcase-takeover",
        text: "接管舊版 GUI / 腳本檔案與自動備份安全網",
      },
      {
        type: "p",
        text: "在既有專案中，只要沒有重複定義同名的 `label` 或 `screen`，手寫腳本與視覺化匯出的 `game/ve_generated/` 就能長期和平共存。但若你決定將 `options.rpy`、`gui.rpy`、`screens.rpy` 全面交由視覺化 GUI 編輯器統一管理，或改由視覺化畫布接管主入口 `label start:`，就必須移開舊檔以避免 Ren'Py 回報重複定義錯誤。為此，編輯器內建嚴謹的**先備份、再接管**安全機制：",
      },
      {
        type: "ul",
        items: [
          "**接管舊版 GUI 檔案（Take Over Legacy GUI Files）**：在左側「專案」面板點擊此進階操作按鈕並確認後，橋接服務會**先將**現有的 `game/options.rpy`、`game/gui.rpy`、`game/screens.rpy` 及其對應的 `.rpyc` 位元組碼檔案完整複製備份至 **`visual_editor/backups/takeover_<hash>/`**（保留原始相對目錄結構，並於 `project.json` 的 `meta.legacyGuiTakeover` 欄位記錄備份路徑與檔案清單），待確認備份完成後才移除舊檔並立即重新產生腳本。",
          "**接管舊版主劇情腳本（`game/script.rpy`）**：當系統偵測到專案存在衝突的舊 `game/script.rpy`（與 `game/script.rpyc`）時，會跳出接管確認視窗；確認後即移除衝突入口檔並於 `meta.legacyScriptTakeover` 留下紀錄。若你原本的 `script.rpy` 寫有大量珍貴的手寫劇情，強烈建議先將其重新命名為獨立檔案（例如 `game/legacy_ch1.rpy`）並完成 Git 提交，再把 `label start:` 交由視覺化畫布接管。",
        ],
      },
      {
        type: "p",
        text: "如果在接管舊版 GUI 檔案後希望回復原狀，只要從 `visual_editor/backups/takeover_<hash>/` 將原版 `.rpy` 複製回 `game/` 並清理衝突產生檔即可還原：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 範例：從 takeover 備份快照還原既有專案的 GUI 原始檔
cd X:\\MyLegacyGame
$backupDir = Get-ChildItem .\\visual_editor\\backups -Directory -Filter "takeover_*" |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1

# 將原版 options.rpy / gui.rpy / screens.rpy 複製回 game/
Copy-Item "$($backupDir.FullName)\\game\\*.rpy" .\\game\\ -Force
# 清除可能殘留的舊 .rpyc 快取，重啟引擎即可生效
Remove-Item .\\game\\options.rpyc, .\\game\\gui.rpyc, .\\game\\screens.rpyc -ErrorAction SilentlyContinue`,
      },
      {
        type: "h2",
        id: "import-showcase-v06-upgrade",
        text: "從 v0.6 單檔專案平滑升級至 v1.0.0（Schema v2）",
      },
      {
        type: "p",
        text: "如果你先前使用過 v0.6 等早期版本的 Ren'Py Visual Editor，舊專案的編譯輸出通常為單一檔案 `game/generated_visual_editor.rpy`。升級到 v1.0.0 後，橋接服務同時提供**零破壞向下相容**與**自由遷移至多檔配置**兩條路線：",
      },
      {
        type: "table",
        headers: ["配置模式（exportLayout）", "輸出路徑", "v1.0.0 預設行為", "適用情境"],
        rows: [
          [
            "**單檔模式（`single_file`）**",
            "`game/generated_visual_editor.rpy`",
            "當偵測到舊專案已有 `visual_editor/project.json` 且存在 `game/generated_visual_editor.rpy` 時，橋接服務會**自動維持** `single_file` 模式，不破壞原有工作流程。",
            "即將發售的舊專案、只想體驗 v1.0 編輯器而暫不調整目錄結構的團隊。",
          ],
          [
            "**多檔模式（`multi_file`）**",
            "`game/ve_generated/`（`00_ve_settings.rpy`、`01_ve_definitions.rpy`、`02_ve_gui.rpy`、`10_ve_story_<label>.rpy`）",
            "所有**全新專案**預設啟用；舊專案亦可在做好備份後隨時一鍵切換。",
            "長期維護專案、多人 Git 協作、希望將設定／定義／GUI／各章劇情清楚分離的團隊。",
          ],
        ],
      },
      {
        type: "steps",
        items: [
          {
            title: "備份舊專案並直接以 v1.0.0 開啟",
            text: "先用 Git 提交目前變更（或複製一份專案資料夾備份）。在 v1.0.0 啟動器中開啟舊專案並點擊 **Visual Editor**，編輯器會自動載入舊版 `visual_editor/project.json`，並於下次儲存時無痛將資料結構升級為 **`\"schemaVersion\": 2`**，完整保留所有既有節點、角色與舞台座標。",
          },
          {
            title: "決定維持單檔，或切換為多檔 `game/ve_generated/`",
            text: "若想穩妥維持單檔模式，直接繼續創作、儲存並匯出即可，編輯器仍會照常覆蓋更新 `game/generated_visual_editor.rpy`。若想遷移至推薦的多檔架構，請在左側「設定 / 專案」匯出選項中將匯出配置改為 **多檔（`multi_file`）**（或確認 `project.json` 內的 `meta.exportLayout` 已設為 `\"multi_file\"`）。",
          },
          {
            title: "執行匯出並移開舊單檔避免衝突",
            text: "點擊頂部列 **匯出 .rpy**，確認 `game/ve_generated/` 已產生全套拆分腳本後，再將舊的 `game/generated_visual_editor.rpy` 與 `game/generated_visual_editor.rpyc` 移出 `game/` 資料夾（避免與新多檔產生重複定義衝突）。",
          },
          {
            title: "執行真引擎 Lint 驗證遷移完成",
            text: "點擊頂部列 **檢查腳本（Check）**，確認結果為 **0 個錯誤** 後按下 **試玩（Run）** 驗證，即可正式啟用 v1.0.0 多檔架構與全部新特性（詳見 [第 14 章](#/export-i18n)）。",
          },
        ],
      },
      {
        type: "faq",
        items: [
          {
            q: "升級至 Schema v2 後，舊專案也能直接使用對話氣泡、雙人同畫面與音訊濾鏡嗎？",
            a: "可以！無論你維持 `single_file` 還是切換為 `multi_file`，只要升級至 v1.0.0，所有新節點能力（Speech Bubble、`multiple=2`、NVL、AudioFilter、ATL 關鍵影格與自訂 Screen）都會完整開放。",
          },
          {
            q: "我手寫了一個複雜的戰鬥小遊戲 game/battle.rpy，會被視覺化編輯器刪掉嗎？",
            a: "絕對不會。視覺化編輯器只會管理它自己的產生資料夾 `game/ve_generated/`（或舊版 `game/generated_visual_editor.rpy`）。你手寫的 `game/battle.rpy` 不但完好無損，還能在畫布中透過 `Flow (Call)` 直接呼叫 `battle.rpy` 裡定義的標籤。",
          },
          {
            q: "範例專案 visual_editor_showcase 可以直接拿來改造成我自己的遊戲嗎？",
            a: "完全可以！建議將 `visual_editor_showcase` 資料夾複製一份並重新命名為你的新專案資料夾，接著直接在副本裡替換圖片、增刪標籤圖與調整 GUI 主題，就能直接延續開場動畫、HUD、氣泡與 NVL 的完整範例架構。",
          },
        ],
      },
    ],
  }
);
