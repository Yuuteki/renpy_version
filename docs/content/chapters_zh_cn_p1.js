window.MANUAL_CHAPTERS["zh-CN"].push(
  {
    id: "install",
    navTitle: "1. 安装、目录与无损回滚",
    title: "安装、目录结构与无损回滚",
    lead: "Ren'Py Visual Editor v1.0.0 基于 **Ren'Py 8.5.2** 构建，将无限节点剧情图、16:9 舞台导演与一体化 GUI 工作室无缝接入官方启动器。它不引入任何专有运行时插件，你编辑的一切都会直接编译为标准可读的 `game/ve_generated/*.rpy` 脚本，且覆盖补丁支持一键无损回滚。",
    primaryCta: {
      label: "前往 GitHub Releases 下载 v1.0.0",
      href: "https://github.com/Yuuteki/renpy_version/releases",
    },
    metaLine: "Ren'Py 8.5.2 基底 · 完整独立版 & 覆盖补丁版 · 16 章实战手册",
    blocks: [
      {
        type: "figure",
        src: "./assets/hero-workbench.png",
        alt: "Ren'Py Visual Editor v1.0.0 主工作台界面总览",
        caption: "Ren'Py Visual Editor v1.0.0 工作台：中央无限节点画布、左下角 16:9 实时画中画舞台、右侧属性检查器与顶部真引擎检查/试玩闭环。",
      },
      {
        type: "h2",
        id: "install-zero-lockin",
        text: "为什么选择 Ren'Py Visual Editor：零运行时锁定架构",
      },
      {
        type: "p",
        text: "许多可视化视觉小说工具会将你的作品锁死在私有工程格式或闭源播放器里，一旦需求变复杂就无法继续扩展。Ren'Py Visual Editor v1.0.0 采用了彻底不同的**源码编译式架构**：可视化编辑器本身仅在开发阶段通过启动器内置的本地桥接服务（`launcher/game/visual_editor_bridge.py`）运行在浏览器中，绝不向你的游戏成品注入专有运行时库。",
      },
      {
        type: "ul",
        items: [
          "**草稿与代码清晰分离**：画布节点坐标、分组框、属性草稿保存在 `visual_editor/project.json` 中；点击 **导出 .rpy** 后，编辑器会将其编译为符合 Ren'Py 8.5.2 规范的纯文本脚本，写入 `game/ve_generated/` 目录。",
          "**脱离编辑器照常运行与打包**：成品脚本不含任何加密壳或专有依赖。即使把项目拷给未安装本编辑器的合作者，对方用任意原版 Ren'Py 8.5.2 SDK 也能直接启动、Lint 检查并打包发布到 Windows / macOS / Linux / Android / Web。",
          "**手写代码与可视化并存**：策划和编剧可以在节点画布中高效搭建主线演出，程序员则可以继续在同项目的其他 `.rpy` 文件里编写自定义 Python 系统或复杂 Screen，两者共享同一个 Ren'Py 引擎环境。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "给团队与独立开发者的定心丸",
        text: "就算未来某天你决定完全回归纯代码开发，只需保留 `game/ve_generated/*.rpy`（甚至删掉 `visual_editor/` 文件夹），你的游戏依然是一个 100% 标准、干净、可长期维护的原生 Ren'Py 工程。",
      },
      {
        type: "h2",
        id: "install-packages",
        text: "选择你的安装包：完整独立版 vs 覆盖补丁版",
      },
      {
        type: "p",
        text: "v1.0.0 在 GitHub Releases 同时提供**完整独立版（Standalone Full Build）**与**覆盖补丁版（Overlay Patch）**两套发行包。请先对照下表选择最适合你当前电脑环境的方案：",
      },
      {
        type: "table",
        headers: ["对比维度", "完整独立版（推荐绝大多数用户）", "覆盖补丁版（已有 Ren'Py 8.5.x SDK）"],
        rows: [
          [
            "适用人群",
            "零基础新手、希望开箱即用、或不想动原有 Ren'Py 目录的创作者",
            "电脑上已安装 Ren'Py 8.5.x 并希望原地为现有启动器增加可视化编辑能力的开发者",
          ],
          [
            "发布产物",
            "`renpy-visual-editor-v1.0.0-setup.exe`（安装程序）与 `renpy-visual-editor-v1.0.0-full.zip`（便携包）",
            "`renpy-visual-editor-patch-1.0.0-setup.exe`（带自动备份安装程序）与 `renpy-visual-editor-patch-1.0.0-payload.zip`（手动载荷包）",
          ],
          [
            "内置引擎与示例",
            "已打包完整 **Ren'Py 8.5.2** 运行环境与官方可玩示例 `visual_editor_showcase/`",
            "复用你现有的 Ren'Py 8.5.x SDK，不包含重复引擎体积，包体轻量",
          ],
          [
            "对现有 SDK 的影响",
            "完全隔离安装在独立目录，与电脑上原有 Ren'Py 和平共处，互不干扰",
            "仅新增或替换启动器 4 处目标，安装前自动完整备份原文件",
          ],
          [
            "卸载与还原方式",
            "使用系统卸载程序或直接删除便携解压目录",
            "双击 `_visual_editor_patch/restore_latest_backup.bat` 一键还原至补丁前状态",
          ],
        ],
      },
      {
        type: "tabs",
        id: "install-edition-tabs",
        tabs: [
          {
            label: "完整独立版（推荐开箱即用）",
            blocks: [
              {
                type: "p",
                text: "完整独立版内置整理干净的 **Ren'Py 8.5.2** 运行时与官方示例工程 `visual_editor_showcase/`（打包时已自动剔除 `tmp/`、`saves/`、`cache/`、`__pycache__/` 与残留日志）。你可以按使用习惯二选一：",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "方式 A：使用 Windows 安装程序（`renpy-visual-editor-v1.0.0-setup.exe`）",
                    text: "双击运行 Inno Setup 6 安装向导。向导支持**管理员全局安装**（默认路径 `C:\\Program Files\\RenPy Visual Editor\\v1.0.0\\`）与**当前用户便携安装**（在权限提示时切换为仅当前用户即可免管理员权限安装到用户目录）。若目标目录已有 `renpy.exe`，安装器会弹窗提示确认是否覆盖。可按需勾选创建桌面快捷方式，完成后直接启动 `renpy.exe`。",
                  },
                  {
                    title: "方式 B：使用绿色便携包（`renpy-visual-editor-v1.0.0-full.zip`）",
                    text: "将 ZIP 完整解压到任意非系统受限目录（例如 `D:\\Tools\\RenPyVisualEditor-1.0.0\\`），避免放进 OneDrive 实时同步目录或带有特殊符号的路径。进入目录双击 `renpy.exe` 即可打开启动器。",
                  },
                  {
                    title: "首次启动验证",
                    text: "启动器打开后，在左侧项目列表中可以直接看到内置的 **`visual_editor_showcase`** 示例工程。选中它并点击右侧动作栏的 **Visual Editor**，系统会自动拉起本地桥接并在默认浏览器中打开工作台。",
                  },
                ],
              },
            ],
          },
          {
            label: "覆盖补丁版（现有 Ren'Py 8.5.x）",
            blocks: [
              {
                type: "p",
                text: "覆盖补丁版只触碰以下 **4 处精确目标**，绝不改动你的游戏工程目录、引擎底层二进制或个人存档：",
              },
              {
                type: "ul",
                items: [
                  "`visual_editor/**`：可视化节点工作台、16:9 舞台导演与一体化 GUI 编辑器的完整前端资源。",
                  "`launcher/game/project.rpy`：在启动器工程对象中注册可视化编辑器入口。",
                  "`launcher/game/visual_editor_bridge.py`：本地 HTTP 桥接器、脚本导入器、多文件导出器、真引擎 Lint 与试玩调度器。",
                  "`launcher/game/front_page.rpy`：在 Ren'Py 启动器主界面工程动作区添加 **Visual Editor** 按钮。",
                ],
              },
              {
                type: "steps",
                items: [
                  {
                    title: "推荐方式：运行自动备份安装器（`renpy-visual-editor-patch-1.0.0-setup.exe`）",
                    text: "关闭正在运行的 Ren'Py 启动器后双击安装器，在目录选择页指向你现有的 Ren'Py 8.5.x SDK 根目录。安装器会先校验目录中是否同时存在 `renpy.exe`、`launcher/game/project.rpy` 与 `launcher/game/front_page.rpy`，防止选错路径。",
                  },
                  {
                    title: "自动快照与写入回执",
                    text: "校验通过后，安装器会先把原版目标文件（及已有的 `visual_editor/`）完整备份到 `<RenPyRoot>/_visual_editor_backup/1.0.0-<时间戳>/`，随后写入补丁文件、安装回执 `_visual_editor_patch/last_install.txt` 以及一键回滚批处理脚本。",
                  },
                  {
                    title: "手动覆盖方式（`renpy-visual-editor-patch-1.0.0-payload.zip`）",
                    text: "若你习惯手工部署（或处于 macOS / Linux 环境），请先手动备份上述 `launcher/game/` 中的原始文件，将 payload ZIP 内容解压覆盖到 Ren'Py SDK 根目录，并删除 `launcher/game/project.rpyc`、`launcher/game/front_page.rpyc` 与 `launcher/game/__pycache__/` 缓存后再启动启动器。",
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
        text: "下载后校验：使用 SHA-256 核对文件完整性",
      },
      {
        type: "p",
        text: "每次发布都会随安装包一并上传 `SHA256SUMS.txt` 校验清单。为避免网络断流导致压缩包损坏或下载来源异常，建议在安装前用 PowerShell 的 `Get-FileHash` 核对摘要值：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. 切换到你的下载目录
cd $HOME\\Downloads

# 2. 计算本地安装包的 SHA-256（以完整独立版安装程序为例）
Get-FileHash .\\renpy-visual-editor-v1.0.0-setup.exe -Algorithm SHA256

# 3. 查看官方清单中的对应校验值并比对（不区分大小写）
Select-String -Path .\\SHA256SUMS.txt -Pattern "renpy-visual-editor-v1.0.0-setup.exe"`,
      },
      {
        type: "p",
        text: "如果两串 64 位十六进制哈希值完全一致，即可放心运行安装。在 macOS 上可使用 `shasum -a 256 <文件名>`，在 Linux 上可使用 `sha256sum -c SHA256SUMS.txt` 完成同样校验。",
      },
      {
        type: "h2",
        id: "install-directory-tree",
        text: "安装完成后的目录结构全览",
      },
      {
        type: "p",
        text: "了解安装目录中的关键文件夹，有助于你清晰区分「引擎本体」、「可视化编辑器前端」、「备份快照」与「自己的游戏项目」：",
      },
      {
        type: "code",
        lang: "text",
        code: `<RenPyRoot>/
├── renpy.exe                              # Windows 启动器主程序（macOS/Linux 为 renpy.sh）
├── visual_editor/                         # 可视化工作台、舞台导演与 GUI 编辑器前端
├── visual_editor_showcase/                # 官方内置可玩示例工程（完整独立版自带）
├── launcher/
│   └── game/
│       ├── front_page.rpy                 # [补丁目标] 启动器主界面按钮入口
│       ├── project.rpy                    # [补丁目标] 工程对象桥接钩子
│       └── visual_editor_bridge.py        # [补丁目标] 本地服务、导入/导出、Lint 与试玩调度
├── _visual_editor_bundle/                 # [完整独立版] 打包元信息目录
│   └── bundle_manifest.json               # 记录基底 Ren'Py 版本与完整包清单
├── _visual_editor_patch/                  # [覆盖补丁版] 补丁管理与最新回滚入口
│   ├── patch_manifest.json                # 补丁载荷清单
│   ├── last_install.txt                   # 最近一次安装的日期、目录与对应备份路径
│   └── restore_latest_backup.bat          # 一键还原最近一次备份的批处理脚本
└── _visual_editor_backup/                 # [覆盖补丁版] 按版本号与时间戳隔离的原文件快照
    └── 1.0.0-2026-12-06_15-30-00/
        ├── launcher/game/                 # 覆盖前的原版 project.rpy / front_page.rpy 等
        ├── visual_editor/                 # 若此前已安装过旧版编辑器，则一并完整备份
        └── restore_backup.bat             # 锁定还原到此特定历史快照的脚本`,
      },
      {
        type: "table",
        headers: ["目录或文件", "所属版本", "核心作用与维护建议"],
        rows: [
          ["`_visual_editor_bundle/`", "完整独立版", "存放 `bundle_manifest.json`，用于核对当前独立版版本号与基底 Ren'Py 8.5.2 信息，请勿手动修改。"],
          ["`_visual_editor_patch/`", "覆盖补丁版", "保存 `patch_manifest.json`、`last_install.txt` 安装回执以及 `restore_latest_backup.bat` 快捷回滚入口。"],
          ["`_visual_editor_backup/<version>-<timestamp>/`", "覆盖补丁版", "每次覆盖安装都会按 `yyyy-mm-dd_hh-nn-ss` 生成独立时间戳目录，支持多次升级后回退到任意历史节点。"],
          ["`visual_editor/`", "双版本共有", "纯静态 HTML/CSS/JS 前端资产，不包含你的游戏数据；你的项目草稿保存在各自游戏目录的 `visual_editor/project.json` 中。"],
        ],
      },
      {
        type: "h2",
        id: "install-rollback",
        text: "覆盖补丁版一键无损回滚教程",
      },
      {
        type: "p",
        text: "如果你通过补丁安装器覆盖了现有 Ren'Py SDK，后续随时希望彻底退回纯原版启动器（或回退到上一个补丁版本），无需重新下载 SDK，直接执行自动生成的回滚脚本即可。",
      },
      {
        type: "steps",
        items: [
          {
            title: "先关闭 Ren'Py 启动器与编辑器网页标签",
            text: "确保没有正在运行的 `renpy.exe` 或 `python.exe` 进程占用 `launcher/game/` 与 `visual_editor/` 内的文件，避免 Windows 报错无法删除。",
          },
          {
            title: "双击运行最新回滚脚本",
            text: "进入你的 Ren'Py SDK 根目录，打开 `_visual_editor_patch/`，双击 **`restore_latest_backup.bat`**。如果想回到更早的某次备份，请进入 `_visual_editor_backup/<version>-<timestamp>/` 运行该目录下的 `restore_backup.bat`。",
          },
          {
            title: "静默或自动化脚本执行（可选 `--no-pause`）",
            text: "在命令行或 CI 自动化脚本中调用时，传入 `--no-pause` 参数即可跳过结尾的 `按任意键继续` 暂停提示，执行完毕自动退出。",
          },
        ],
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 在 PowerShell 中静默执行一键回滚（无需手动按键确认）
& "C:\\renpy-8.5.2-sdk\\_visual_editor_patch\\restore_latest_backup.bat" --no-pause`,
      },
      {
        type: "h3",
        id: "install-rollback-details",
        text: "回滚脚本究竟还原和清理了哪些文件？",
      },
      {
        type: "ul",
        items: [
          "**覆盖还原启动器脚本**：将备份中的 `launcher/game/project.rpy` 与 `launcher/game/front_page.rpy` 原样写回 SDK。",
          "**智能处理桥接器**：如果打补丁前 SDK 里原本就有旧版 `launcher/game/visual_editor_bridge.py`，则将其恢复；如果原本是纯官方 SDK，则直接干净删除该文件。",
          "**重置前端目录**：先完整清空当前的 `visual_editor/` 目录；若备份快照里存在旧版 `visual_editor/`，则递归拷贝还原。",
          "**彻底清理编译缓存**：自动删除 `launcher/game/project.rpyc`、`launcher/game/front_page.rpyc` 以及整个 `launcher/game/__pycache__/` 文件夹。这样下次启动 `renpy.exe` 时，引擎必定根据还原后的 `.rpy` 重新编译，绝不会残留旧字节码导致的启动崩溃。",
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "回滚不会删除你的游戏项目",
        text: "回滚脚本只作用于 Ren'Py SDK 启动器自身的文件，绝不会触碰你电脑上任何游戏工程目录或 `game/ve_generated/` 中已经导出的 `.rpy` 脚本。",
      },
      {
        type: "h2",
        id: "install-macos-linux",
        text: "macOS 与 Linux 手动覆盖安装指南",
      },
      {
        type: "p",
        text: "Ren'Py Visual Editor 的后端桥接使用纯 Python 标准库编写，前端运行在你的系统现代浏览器（Chrome / Edge / Safari / Firefox）中，因此 **macOS** 与 **Linux** 同样可以使用官方 Ren'Py 8.5.2 SDK 搭配 `renpy-visual-editor-patch-1.0.0-payload.zip` 运行。",
      },
      {
        type: "steps",
        items: [
          {
            title: "准备官方 Ren'Py 8.5.2 SDK 目录",
            text: "从 Ren'Py 官网下载并解压 `renpy-8.5.2-sdk`。在 Linux 上进入解压后的根目录（内含 `renpy.sh` 与 `launcher/`）；在 macOS 上同样进入包含 `renpy.app`、`renpy.sh` 与 `launcher/` 的 SDK 根目录（请勿把补丁放进 `renpy.app/Contents/` 内部）。",
          },
          {
            title: "备份原版启动器文件并解压覆盖补丁",
            text: "先将 `launcher/game/project.rpy` 和 `launcher/game/front_page.rpy` 复制到备份目录，再把 `renpy-visual-editor-patch-1.0.0-payload.zip` 解压覆盖到 SDK 根目录。",
          },
          {
            title: "清理缓存、赋予执行权限并启动",
            text: "删除 `launcher/game/` 中旧的 `.rpyc` 与 `__pycache__/`，为 `renpy.sh` 赋予可执行权限后运行。macOS 若提示未签名应用拦截，可在目录上移除隔离属性后直接双击 `renpy.app` 或通过 `./renpy.sh` 启动。",
          },
        ],
      },
      {
        type: "code",
        lang: "bash",
        code: `# 进入官方 Ren'Py 8.5.2 SDK 根目录
cd ~/renpy-8.5.2-sdk

# 1. 手动备份原版启动器文件（便于随时回滚）
mkdir -p _manual_backup/launcher/game
cp launcher/game/project.rpy launcher/game/front_page.rpy _manual_backup/launcher/game/

# 2. 覆盖解压补丁载荷包
unzip -o ~/Downloads/renpy-visual-editor-patch-1.0.0-payload.zip -d .

# 3. 清理旧启动器编译缓存，确保新按钮立即生效
rm -f launcher/game/project.rpyc launcher/game/front_page.rpyc
rm -rf launcher/game/__pycache__

# 4. 赋予启动脚本执行权限并运行
chmod +x renpy.sh
# macOS 如遇 Gatekeeper 提示，可先执行：xattr -dr com.apple.quarantine .
./renpy.sh`,
      },
      {
        type: "h2",
        id: "install-faq",
        text: "安装阶段常见问答",
      },
      {
        type: "faq",
        items: [
          {
            q: "Windows 双击 .exe 安装器时弹出 SmartScreen「Windows 已保护你的电脑」怎么办？",
            a: "开源社区版本暂未购买商业代码签名证书，新版本初次发布时 Windows SmartScreen 可能会给出常规提示。只要你确认安装包来自官方 GitHub Releases 且已按上文通过 **SHA-256 校验**，点击「更多信息」→「仍要运行」即可正常安装；或者直接选用免安装的 `renpy-visual-editor-v1.0.0-full.zip` 便携包。",
          },
          {
            q: "电脑上已经装了官方 Ren'Py 8.x，再装完整独立版会冲突吗？",
            a: "完全不会冲突。完整独立版默认安装在独立的 `RenPy Visual Editor\\v1.0.0\\` 文件夹中，自带隔离的运行环境。两个启动器可以指向同一个项目目录列表，但建议不要在同一秒内对同一个工程同时开启两个编辑器实例。",
          },
          {
            q: "覆盖补丁后，为什么在启动器里看不到 Visual Editor 按钮？",
            a: "99% 的原因是旧的 `launcher/game/front_page.rpyc` 和 `launcher/game/project.rpyc` 字节码缓存没有被清理，导致 Ren'Py 继续读取覆盖前的编译缓存。请关闭启动器，删除这两个 `.rpyc` 文件以及 `launcher/game/__pycache__/` 后重新打开 `renpy.exe`。",
          },
          {
            q: "使用便携包解压在 C:\\Program Files 下为什么提示无法保存或日志报错？",
            a: "`C:\\Program Files` 对普通用户默认只读，便携 ZIP 直接解压进去会导致启动器无法写入缓存与临时配置。便携包请解压在个人目录或非系统盘（如 `D:\\Dev\\RenPyVE\\`）；若希望装在 `Program Files`，请改用 `.exe` 安装器。",
          },
        ],
      },
    ],
  },

  {
    id: "workspace",
    navTitle: "2. 认识主界面与工作流",
    title: "认识主界面与核心工作流",
    lead: "打开可视化编辑器后，你会看到一个专为视觉小说创作者设计的五区 Studio 工作台。本章将带你摸清顶部主栏、左侧资源导轨、无限节点画布、右侧属性检查器与 16:9 画中画舞台的精准分工，并建立高效的日常开发闭环。",
    blocks: [
      {
        type: "h2",
        id: "workspace-five-zones",
        text: "主界面五大核心区域全景解析",
      },
      {
        type: "p",
        text: "整个编辑器采用「画布居中心、工具四周环绕且按需收折」的布局哲学。当你在小屏笔记本上创作时，可以把左右侧边栏与画中画舞台随时折叠，留出接近 100% 的纯净节点编辑空间；需要精调参数或预览演出时再一键呼出。",
      },
      {
        type: "h3",
        id: "workspace-topbar",
        text: "区域 1：顶部主控制栏（Topbar）",
      },
      {
        type: "p",
        text: "顶部栏分为左、中、右三个功能区，聚合了最高频的全局操作：",
      },
      {
        type: "ul",
        items: [
          "**左侧（上下文与历史区）**：包含当前激活的 **标签图切换下拉框**（如 `start`、`splashscreen` 或自定义分幕标签，配合侧边栏「标签图」面板里的 **`+ 开场画面`** 按钮可一键生成标准 `label splashscreen` 流程）以及 **撤销**（[[Ctrl+Z]]）与 **重做**（[[Ctrl+Shift+Z]]）按钮。",
          "**中央（命令入口）**：醒目的 **命令面板** 按钮（快捷键 [[Ctrl+K]]），点击或按键即可模糊搜索全部节点、切换标签图或触发任意工作台指令。",
          "**右侧（生产闭环与偏好区）**：依次排列着 **GUI 编辑器**（跳转到一体化界面设计器）、**保存**（[[Ctrl+S]] 写入工程草稿）、**导出 .rpy**（编译生成标准 Ren'Py 脚本）、**检查脚本**（调用真引擎执行 Lint 检查并支持一键定位出错节点）、**试玩**（自动保存导出并启动真 Ren'Py 游戏窗口）；分隔线右侧则是 **4 语种实时切换器**（`EN / 简中 / 繁中 / 日本語`）、**明暗主题切换器**（在 `Porcelain Light` 瓷白浅色与 `Obsidian Dark` 黑曜深色之间以按钮点击点为圆心播放径向扩散过渡动画）以及 **快捷键速查弹窗**（[[?]]）。",
        ],
      },
      {
        type: "h3",
        id: "workspace-rail-sidebar",
        text: "区域 2：左侧图标导轨与可展开侧边栏（Left Rail & Sidebar）",
      },
      {
        type: "p",
        text: "屏幕最左侧是一条宽 `52px` 的固定窄导轨，配有平滑滑动的当前激活指示条与即时提示浮窗。点击导轨顶部的折叠箭头可展开或收起一旁的详细信息抽屉；点击任意图标都会立即切换到对应资源管理面板，将可视化配置一一映射到标准 Ren'Py 概念：",
      },
      {
        type: "table",
        headers: ["侧边栏导轨标签", "管理内容", "对应的 Ren'Py 核心概念与输出语法", "深入学习"],
        rows: [
          ["**项目（Project）**", "工程路径、节点与资源统计、保存/导出、接管旧版 GUI 文件", "统筹 `visual_editor/project.json` 与 `game/ve_generated/` 编译入口", "[第 4 章](#/import-showcase)"],
          ["**标签图（Label Graphs）**", "新建/重命名/切换剧情标签、一键 `+ 开场画面`、标签代码预览与场景回放（Replay）配置", "`label start:`、`label splashscreen:` 与 `renpy.end_replay()`", "[第 6 章](#/logic-variables)"],
          ["**图片（Images）**", "浏览 `game/images/` 缩略图、注册静态图/条件图/复合图层，支持直接拖入画布建节点", "`image bg_rooftop = \"images/...\"`、`LayeredImage`", "[第 7 章](#/resources-productivity)"],
          ["**Live2D**", "扫描与绑定 `.model3.json` 模型、配置表情与动作映射", "`image ... = Live2D(...)` 与运动参数定义", "[第 7 章](#/resources-productivity)"],
          ["**音频（Audio）**", "浏览 `game/audio/`、点击即听试音、注册音频别名，支持拖入画布创建播放节点", "`define audio.bgm_main = \"audio/...\"`", "[第 7 章](#/resources-productivity)"],
          ["**角色（Characters）**", "管理角色变量 ID、名称颜色、对话模式（ADV / Bubble / NVL）、关联图像标签与动态名", "`define e = Character(_(\"Eileen\"), kind=..., who_color=...)`", "[第 5 章](#/dialogue-narrative)"],
          ["**变量（Variables）**", "集中声明普通存档变量与跨周目持久化变量及其默认值", "`default affection = 0` 与 `default persistent.saw_ending = False`", "[第 6 章](#/logic-variables)"],
          ["**成就（Achievements）**", "定义成就 ID、展示标题、说明文本与解锁统计，生成成就注册代码", "`achievement.register(...)` 与 `achievement.grant(...)`", "[第 7 章](#/resources-productivity)"],
          ["**定义（Definitions）**", "编写与管理全局常量、`init python` 工具函数或外部导入的自定义定义块", "`define ...` 与 `init python:` 代码块", "[第 7 章](#/resources-productivity)"],
          ["**可复用变换（Transforms）**", "统一管理在舞台导演或代码中保存的 ATL 动画片段，供多个角色/场景反复调用", "`transform ve_rooftop_enter:` ATL 语句块", "[第 9 章](#/stage-atl)"],
          ["**底部快捷：GUI 编辑器 / 设置**", "一键打开一体化 GUI 工作室；查看工程状态、切换单/多文件导出布局等全局设置", "`gui.rpy`、`screens.rpy`、`options.rpy` 及 `exportLayout`", "[第 11 章](#/gui-theming)"],
        ],
      },
      {
        type: "h3",
        id: "workspace-canvas-toolbar",
        text: "区域 3：中央无限节点画布与底部悬浮工具条",
      },
      {
        type: "p",
        text: "中央区域是一块支持平滑缩放与无限平移的贝塞尔节点图画布。剧情从 **`Start`（起始节点）** 出发，顺着每个节点右侧的圆形输出端口连向下一个节点的输入端口执行。在画布空白处按住鼠标中键（或按住 [[Space]] 键 + 左键）即可拖拽漫游，滚动滚轮即可缩放视野。",
      },
      {
        type: "p",
        text: "画布正下方常驻着一条紧凑的**底部悬浮工具条（Viewport Toolbar）**，右下角则是按类别组织的 **`+` 添加积木面板（Add Block Dock）**：",
      },
      {
        type: "ul",
        items: [
          "**缩放组**：缩小（[[-]]）、重置为 `100%`（[[0]]）、放大（[[+]]）。",
          "**视图与整理组**：**适应视图**（[[F]]，一键把所有节点居中纳入屏幕）、**自动整理排版**（[[L]]，按执行拓扑自动整齐排列连线，彻底告别杂乱绕线）、**网格吸附开关**（[[G]]，拖拽节点时自动对齐网格线）、**全局小地图**（[[M]]，在角落显示整张图的微缩鸟瞰与视口框）、**16:9 画中画舞台开关**（[[P]]，显隐悬浮舞台预览窗）。",
          "**批量与组织工具组**：**框选多选**（[[V]] 或按住 [[Shift]] 拖拽画框，框选后顶部会弹出批量对齐、水平均分、一键打包成组、批量复制/删除条）、**添加分组注释框**（Group Box，用彩色半透明区域为「序章」「分支 A」「结局」做视觉分区）以及 **剧本批量导入**（粘贴 `角色名：台词` 纯文本或 Markdown，一键批量生成串联对话节点链）。",
          "**`+` 添加积木面板**：将所有积木按 **叙事与媒体**（对话、图片、转场、镜头、暂停、音频）、**流程与逻辑**（选项菜单、条件分支、流程跳转、Python）与 **系统与界面** 清晰归类，点击即可在画布中生成并自动就近衔接。",
        ],
      },
      {
        type: "h3",
        id: "workspace-inspector-pip",
        text: "区域 4：右侧上下文检查器 与 区域 5：悬浮 16:9 画中画舞台",
      },
      {
        type: "ul",
        items: [
          "**右侧上下文属性检查器（Context Inspector）**：当你点击画布中的任意节点时，检查器会自动切换为该节点专属的表单面板（例如选中「对话」节点时展示角色下拉、文本标签工具条、气泡坐标与双人同屏开关；选中「图片」节点时展示 `scene/show/hide` 模式、图层、转场与舞台坐标按钮）。顶部胶囊标签实时标明当前正在编辑的节点类型与标题，点击关闭按钮可随时收起。",
          "**悬浮 16:9 画中画舞台（PiP Stage）**：默认悬浮在画布一角，通过内置上下文重放引擎（Context Replay）自动追溯从 `Start` 到当前选中节点的历史指令，实时还原这一刻画面上应该呈现的背景、所有在场角色立绘位置、对话框样式、气泡位置甚至 NVL 叠字效果。点击舞台右上角放大按钮即可进入全屏 **16:9 舞台导演模态框（Stage Director）**，直接用鼠标拖拽角色站位与关键帧轨道（详见 [第 8 章](#/stage-positioning) 与 [第 9 章](#/stage-atl)）。",
        ],
      },
      {
        type: "h2",
        id: "workspace-save-vs-export",
        text: "必须搞懂的核心概念：保存草稿（Save）vs 导出脚本（Export .rpy）",
      },
      {
        type: "p",
        text: "新手最容易困惑的一点，是为什么顶栏同时有 **保存** 和 **导出 .rpy** 两个按钮。记住下面这张对照表，就能彻底理顺数据流向：",
      },
      {
        type: "table",
        headers: ["操作按钮", "快捷键", "写入磁盘的目标文件", "是否影响真 Ren'Py 引擎运行结果？", "典型使用时机"],
        rows: [
          [
            "**保存（Save Draft）**",
            "[[Ctrl+S]]",
            "`visual_editor/project.json`",
            "**否**。仅保存可视化工程源数据（节点坐标、分组框、未完成草稿、舞台关键帧与 GUI 配置）。",
            "写作过程中随手高频保存，不怕浏览器误关，且不会把半成品语法写入 `game/` 破坏可运行版本。",
          ],
          [
            "**导出 .rpy（Export .rpy）**",
            "顶栏主按钮 / [[Ctrl+K]] 搜索 Export",
            "`game/ve_generated/*.rpy`（旧单文件项目为 `game/generated_visual_editor.rpy`）",
            "**是**。先保存草稿，再将全部标签图、角色、图片、变量、变换与 GUI 编译输出为标准 Ren'Py 脚本，并自动清理已删标签遗留的过期生成文件。",
            "完成一个小节准备在启动器运行、用 Git 提交可运行代码、或让外部 IDE 审查 `.rpy` 时。",
          ],
          [
            "**检查脚本 / 试玩（Check / Run）**",
            "顶栏按钮 / 右键节点「从此节点试玩」",
            "先自动执行保存与导出，再唤起原生 Ren'Py 进程",
            "**是**。确保你体检或试玩的永远是画布上最新的一版。",
            "随时验证语法正确性与实际游戏演出手感。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "关于多文件输出结构",
        text: "v1.0.0 对所有新项目默认采用 Schema v2 多文件输出布局，按职责自动拆分为 `00_ve_settings.rpy`、`01_ve_definitions.rpy`、`02_ve_gui.rpy` 以及按标签拆分的 `10_ve_story_<label>.rpy`，既方便人类阅读，又极大减少团队 Git 合并冲突。深入原理请参阅 [第 14 章](#/export-i18n)。",
      },
      {
        type: "h2",
        id: "workspace-command-palette",
        text: "使用命令面板（Ctrl+K）轻松驾驭大型节点图",
      },
      {
        type: "p",
        text: "当你的单章剧情超过 50 甚至 200 个节点时，靠鼠标滚轮来回拖拽寻找某句台词会非常耗时。此时按下 [[Ctrl+K]]（macOS 为 [[Cmd+K]]）唤出**命令面板（Command Palette）**，是效率翻倍的秘诀：",
      },
      {
        type: "figure",
        src: "./assets/guide/command-palette.png",
        alt: "Ren'Py Visual Editor 命令面板（Ctrl+K）搜索与快速跳转",
        caption: "按下 Ctrl+K 打开命令面板：支持按台词片段、节点标题、标签名称或工作台指令进行毫秒级模糊过滤与键盘直达。",
      },
      {
        type: "ul",
        items: [
          "**秒级定位任意节点**：输入节点标题或一句台词里的几个关键词，按方向键选中并敲 [[Enter]]，画布会自动平滑飞行到该节点居中并选中它，右侧检查器同步展开。",
          "**跨标签图无缝切换**：输入目标 `label` 名称即可立刻切到对应分幕图谱，不必反复展开左侧栏。",
          "**纯键盘触发动作与建块**：输入 `Export`、`Lint`、`Layout`、`Dialogue` 等关键词，双手不离键盘即可触发整理排版、添加新积木、打开 GUI 编辑器或执行真引擎体检。",
        ],
      },
      {
        type: "h3",
        id: "workspace-large-graph-tips",
        text: "管理百节点长剧本的四条黄金法则",
      },
      {
        type: "ul",
        items: [
          "**善用多标签分幕**：不要把整部 10 万字作品全堆在 `label start` 一张画布里。按场景或章节新建 `ch1_rooftop`、`ch1_classroom` 等多个标签图，结尾用 **流程节点（Jump / Call）** 串联。",
          "**用分组注释框做视觉路标**：点击底部工具条的「添加分组注释框」，把同一段演出（例如「黄昏初遇」「分支选择 A」）框起来并配色命名；缩小视图或打开小地图（[[M]]）时依然一眼分清结构。",
          "**定期一键整理排版**：增删大量分支后连线变乱时，按 [[L]] 执行自动整理，再按 [[F]] 回到全览视角。",
          "**批量导入台词草稿**：长段纯对话可先在外部文档写完，点击底部工具条「剧本批量导入」，几秒钟就能变成整洁串联的节点链（详见 [第 7 章](#/resources-productivity)）。",
        ],
      },
      {
        type: "h2",
        id: "workspace-golden-loop",
        text: "推荐的日常创作闭环",
      },
      {
        type: "steps",
        items: [
          {
            title: "在侧边栏准备好演员与道具",
            text: "先在「角色」「图片」「音频」「变量」面板里把本章会用到的资源登记齐全，后续在节点表单中就能全部通过下拉框零拼写错误选取。",
          },
          {
            title: "搭建节点链并用 16:9 画中画实时校对构图",
            text: "连接好对话、立绘与分支节点，选中任意关键节点扫一眼画中画舞台，确认立绘站位、气泡遮挡与转场节奏是否自然。",
          },
          {
            title: "点击「检查脚本」跑一次真引擎 Lint",
            text: "顶栏点击 **检查脚本**，编辑器会调用真正的 Ren'Py 引擎扫描全项目。如果存在未定义图片或拼写错误，错误抽屉会直接提供 **定位节点** 按钮把你带到罪魁祸首面前（详见 [第 15 章](#/lint-play-build)）。",
          },
          {
            title: "点击「试玩」或右键「从此节点试玩」体验实机手感",
            text: "调试后半段演出时，无需每次从标题画面重头点起，直接在画布上右键任意节点选择 **从此节点试玩**，编辑器会自动重放前置状态并直达该句台词！",
          },
        ],
      },
    ],
  },

  {
    id: "first-game",
    navTitle: "3. 15 分钟做出第一个小游戏",
    title: "15 分钟实战：从零做出第一幕完整剧情",
    lead: "光看不练很难真正上手。现在让我们花 15 分钟，从新建一个空白 Ren'Py 工程开始，亲手做出一段包含黄昏背景、背景音乐、带滑入动效的立绘演出、双人对话、二选一分支与好感度记录的可运行小游戏「天台黄昏初遇」。",
    blocks: [
      {
        type: "h2",
        id: "first-game-goal",
        text: "本节实战蓝图：天台黄昏初遇",
      },
      {
        type: "p",
        text: "完成这 5 个步骤后，你将拥有一个 `1920x1080` 高清视觉小说工程，运行后包含完整的演出链条：切入黄昏天台背景 → 淡入播放 BGM → 艾琳伴随滑入动效登场 → 艾琳与露西展开 3 句开场对话 → 玩家在「打招呼」与「保持沉默」之间二选一 → 若选择打招呼则记录好感度 `affection = 1` → 干净返回标题菜单。",
      },
      {
        type: "h2",
        id: "first-game-step-1",
        text: "第一步：在 Ren'Py 启动器新建 1920x1080 工程并进入编辑器",
      },
      {
        type: "steps",
        items: [
          {
            title: "启动 Ren'Py 并点击「创建新工程」",
            text: "双击安装目录中的 `renpy.exe`（macOS / Linux 运行 `./renpy.sh`），在启动器左侧底部点击 **创建新工程（Create New Project）**。",
          },
          {
            title: "设定工程名与标准 16:9 分辨率",
            text: "输入英文工程名（例如 `RooftopFirstGame`），在分辨率选择页面务必勾选 **`1920x1080`**，再任选一组你喜欢的默认配色方案完成创建。",
          },
          {
            title: "打开 Visual Editor 工作台",
            text: "回到启动器主界面，在左侧选中刚建好的 `RooftopFirstGame`，点击右侧的 **Visual Editor**。稍候 1 到 2 秒，浏览器会自动打开你的专属空白画布（默认已有一个 `label start` 标签图和唯一的 `Start` 起始节点）。",
          },
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "为什么强烈推荐从 1920x1080 起步？",
        text: "编辑器的 16:9 舞台导演、官方预设模板与现代主流显示器均以 `1920x1080` 为基准。起步就使用 `1920x1080` 可以避免后期放大 `1280x720` 素材时发虚，也方便直接套用官方 GUI 九宫格素材。",
      },
      {
        type: "h2",
        id: "first-game-step-2",
        text: "第二步：放入图片与音频素材并在资源浏览器中核验",
      },
      {
        type: "p",
        text: "在 Ren'Py 启动器右侧点击 **打开目录 → game**，将你准备好的美术与音频放进对应文件夹。如果你手边暂时没有自己的素材，可以直接从完整独立版自带的 `visual_editor_showcase/game/images/` 复制 `bg_rooftop.png`、`eileen_smile.png` 与 `lucy_calm.png` 来练手：",
      },
      {
        type: "table",
        headers: ["放置目录", "推荐文件名", "用途与格式建议"],
        rows: [
          ["`game/images/`", "`bg_rooftop.png`", "黄昏天台背景图，建议 `1920x1080` PNG 或 JPG/WebP。"],
          ["`game/images/`", "`eileen_smile.png`", "艾琳微笑立绘，建议透明背景 PNG（如高 `950px-1080px`）。"],
          ["`game/images/`", "`lucy_calm.png`", "露西立绘（可选，用于丰富对话表现），透明背景 PNG。"],
          ["`game/audio/`", "`rooftop_dusk.ogg`", "黄昏氛围 BGM，推荐 `.ogg` 或 `.opus`（亦兼容 `.mp3` / `.wav`）。"],
        ],
      },
      {
        type: "p",
        text: "拷贝完成后回到浏览器工作台，分别点开左侧导轨的 **图片** 与 **音频** 面板（若目录刚新增文件，点一下面板右上角的刷新图标）。确认 `bg_rooftop.png` 与 `eileen_smile.png` 已显示清晰缩略图，并在音频面板点击播放图标试听 `rooftop_dusk.ogg` 确认声音正常。",
      },
      {
        type: "callout",
        variant: "warn",
        title: "素材命名铁律：小写英文 + 下划线",
        text: "所有放进 `game/images/` 与 `game/audio/` 的文件名请坚持使用**小写英文字母、数字与下划线**（如 `bg_rooftop.png`），不要包含中文、空格或括号。这能让你在 Windows、macOS、Linux 和移动端打包时彻底远离大小写敏感或路径转义报错。",
      },
      {
        type: "h2",
        id: "first-game-step-3",
        text: "第三步：创建角色、图片定义与好感度变量",
      },
      {
        type: "p",
        text: "先花两分钟把演员、图片和变量登记到左侧资源库，后面搭积木时只需要点选下拉菜单，既快又不会拼错：",
      },
      {
        type: "h3",
        id: "first-game-register-chars",
        text: "1. 在「角色（Characters）」面板创建两位角色",
      },
      {
        type: "ul",
        items: [
          "**角色 1（艾琳）**：点击「新建角色」，将变量 ID 设为 `e`，显示名称填 `艾琳`（或 `Eileen`），对话类型保持 `ADV`，姓名颜色输入 `#8ab8ff`，关联图片标签填 `eileen`，点击保存。",
          "**角色 2（露西）**：再次新建角色，变量 ID 设为 `l`，显示名称填 `露西`（或 `Lucy`），对话类型保持 `ADV`，姓名颜色输入 `#f09c82`，关联图片标签填 `lucy`，点击保存。",
        ],
      },
      {
        type: "h3",
        id: "first-game-register-assets",
        text: "2. 在「图片（Images）」与「变量（Variables）」面板完成登记",
      },
      {
        type: "ul",
        items: [
          "**登记背景图**：打开「图片」面板，新建静态图片定义，名称填 `bg_rooftop`，分类选 `background`，源路径选择 `images/bg_rooftop.png`。",
          "**登记角色立绘**：继续新建静态图片定义，名称填 `eileen smile`（注意空格：Ren'Py 以第一个词 `eileen` 作为角色图像标签，第二个词 `smile` 作为差分属性），分类选 `character`，源路径选择 `images/eileen_smile.png`。如果也复制了露西立绘，同理登记 `lucy calm` → `images/lucy_calm.png`。",
          "**登记好感度变量**：打开「变量」面板，点击新建变量，存储域留空（表示随游戏存档记录的标准 `default` 变量），名称填 `affection`，初始值填 `0`。",
        ],
      },
      {
        type: "h2",
        id: "first-game-step-4",
        text: "第四步：连接你的第一条可玩剧情节点链",
      },
      {
        type: "p",
        text: "现在回到中央 `label start` 画布，我们将从已有的 `Start` 节点出发，依次串联以下积木：",
      },
      {
        type: "code",
        lang: "text",
        code: `Start
  └→ [图片] Scene: bg_rooftop
        └→ [音频] Play Music: audio/rooftop_dusk.ogg
              └→ [图片] Show: eileen smile（舞台定位 + Slide In 滑入预设）
                    └→ [对话 1] 旁白：夕阳把教学楼天台染成了橘红色。
                          └→ [对话 2] e（艾琳）：终于放学啦！今天的晚风好舒服。
                                └→ [对话 3] l（露西）：你一个人站在栏杆边看什么呢？
                                      └→ [选项菜单] 你打算怎么做？
                                            ├─ 分支 1「打招呼」→ [Python/设变量] affection = 1 → [对话] e：开心回应 → [流程] Return
                                            └─ 分支 2「保持沉默」→ [对话] 旁白：静静吹风 → [流程] Return`,
      },
      {
        type: "steps",
        items: [
          {
            title: "添加背景（Scene）与背景音乐（Play BGM）",
            text: "点击右下角 `+` 面板添加 **图片（Image）** 节点，在右侧检查器把模式选为 **`scene`**、图片选 **`bg_rooftop`**，并把 `Start` 右侧输出端口拖线连到它的左侧输入端口。接着再添一个 **音频（Audio）** 节点，动作选 **`play`**、通道选 **`music`**、音频文件选 `audio/rooftop_dusk.ogg`，淡入时长填 `1.0`，从背景节点连线接入。",
          },
          {
            title: "让艾琳登场并配置 16:9 舞台定位与 Slide In 滑入动效",
            text: "新建第二个 **图片（Image）** 节点并连在音频节点之后，模式选 **`show`**，图片选 **`eileen smile`**。在检查器中点击 **在 16:9 舞台中编辑** 打开舞台导演：将艾琳拖到画面偏左三分线附近（约 `xpos 0.34, ypos 1.0`，底部居中锚点 `xanchor 0.5, yanchor 1.0`），然后在右侧动效预设下拉中选择 **Slide In（滑入）**，点击预览播放按钮确认她从左侧平滑淡入，满意后保存返回画布。",
          },
          {
            title: "串联 3 句开场对话",
            text: "依次添加 3 个 **对话（Dialogue）** 节点并首尾相连：第 1 句说话人留空（旁白），台词填「夕阳把教学楼天台染成了橘红色。」；第 2 句说话人选 `e`（艾琳），台词填「终于放学啦！今天的晚风好舒服。」；第 3 句说话人选 `l`（露西），台词填「你一个人站在栏杆边看什么呢？」。此时看一眼左下角 16:9 画中画舞台，已经能看到完整构图与对话框预览！",
          },
          {
            title: "添加二选一「选项菜单（Choice）」与分支汇合",
            text: "在第 3 句对话后接入一个 **选项（Choice / Menu）** 节点，提示语可填「面对艾琳的微笑，你打算怎么做？」，添加两个分支选项：**「打招呼」** 与 **「保持沉默」**。你会看到选项节点右侧长出了两个独立输出端口。",
          },
          {
            title: "补全两条分支内容并连接到 Return",
            text: "从「打招呼」输出端口连出一个 **Python / 设变量** 节点，写入单行语句 `affection = 1`，再接一句艾琳的开心回应对话；从「保持沉默」输出端口直接连出一句旁白对话。最后新建一个 **流程（Flow）** 节点，模式选 **`return`**，把两条分支末尾的对话节点都连到这个 `Return` 节点上完成汇合。",
          },
        ],
      },
      {
        type: "h3",
        id: "first-game-split-stage-dialogue",
        text: "所见即所得对照 1：背景、音乐、舞台滑入与三句对话",
      },
      {
        type: "split",
        actionTitle: "前半段可视化操作要点",
        codeTitle: "编译生成的标准 Ren'Py 脚本",
        actionText: "在画布上依次串联 `Scene`、`Audio`、`Show（含舞台定位 + Slide In）` 与 3 个 `Dialogue` 节点后，编辑器会自动生成专属 `transform` 与整洁的剧本指令：",
        actionItems: [
          "`Image (scene)` 自动清屏并切换背景 `bg_rooftop`。",
          "`Audio (play music)` 生成带 `fadein 1.0` 的背景音乐指令。",
          "在 16:9 舞台中套用 `Slide In` 预设后，编辑器自动输出可复用的 ATL 变换并挂在 `show eileen smile at ...` 上。",
          "说话人留空即输出标准旁白句；选定角色 ID `e` / `l` 则输出对应角色对白。",
        ],
        code: `# 01_ve_definitions.rpy（自动生成的滑入变换片段）
transform ve_eileen_slide_in:
    xpos 0.24
    ypos 1.0
    xanchor 0.5
    yanchor 1.0
    alpha 0.0
    easeout_cubic 0.45 xpos 0.34 ypos 1.0 alpha 1.0

# 10_ve_story_start.rpy（开场演出片段）
label start:
    scene bg_rooftop
    play music "audio/rooftop_dusk.ogg" fadein 1.0
    show eileen smile at ve_eileen_slide_in
    "夕阳把教学楼天台染成了橘红色。"
    e "终于放学啦！今天的晚风好舒服。"
    l "你一个人站在栏杆边看什么呢？"`,
      },
      {
        type: "h3",
        id: "first-game-split-menu",
        text: "所见即所得对照 2：二选一分支菜单与好感度赋值",
      },
      {
        type: "split",
        actionTitle: "分支菜单可视化操作要点",
        codeTitle: "编译生成的标准 Ren'Py 脚本",
        actionText: "使用 `Choice (Menu)` 节点拆分出两条路径，并在第一条路径插入设置变量节点与回应台词，最后统一汇入 `Flow (Return)`：",
        actionItems: [
          "选项节点右侧的每个分支端口都会编译为 `menu:` 下缩进工整的一个选项块。",
          "分支 1 中的设变量操作编译为单行 Python 赋值 `$ affection = 1`（前置变量声明已自动写入 `00_ve_settings.rpy` 的 `default affection = 0`）。",
          "两条分支汇合到同一个 `Return` 节点后，脚本在末尾输出 `return`，安全回到游戏主菜单。",
        ],
        code: `    menu:
        "面对艾琳的微笑，你打算怎么做？"

        "打招呼":
            $ affection = 1
            e "呀，你也来天台吹风呀！明天放学还一起聊吧！"

        "保持沉默":
            "你只是轻轻点了点头，和大家一起静静看着远处的晚霞。"

    return`,
      },
      {
        type: "h2",
        id: "first-game-step-5",
        text: "第五步：导出 .rpy、通过真引擎体检并运行试玩",
      },
      {
        type: "steps",
        items: [
          {
            title: "保存草稿并导出标准脚本",
            text: "按下 [[Ctrl+S]] 保存草稿，然后点击顶栏醒目的 **导出 .rpy** 按钮。由于新建的空白 Ren'Py 模板里自带一份默认 `game/script.rpy`（里面也定义了一个占位 `label start:`），如果弹出旧脚本接管确认提示，点击确认即可由可视化编辑器干净接管主流程入口。",
          },
          {
            title: "点击「检查脚本」确认 0 错误",
            text: "点击顶栏 **检查脚本（Check）**，等待 2 到 3 秒即可看到 Ren'Py 原生 Lint 报告面板弹出。看到 **「Ren'Py lint 未发现脚本错误（0 个错误）」** 绿色提示，说明你的所有资源路径、变量与缩进语法已 100% 过关。",
          },
          {
            title: "点击「试玩」享受你的第一幕成品！",
            text: "点击顶栏 **试玩（Run）** 按钮，真正的 Ren'Py 游戏窗口会立刻弹出。点击主菜单的 **开始游戏**，看看艾琳滑入天台画面、听着黄昏 BGM，并把「打招呼」和「保持沉默」两条分支都完整体验一遍吧！",
          },
        ],
      },
      {
        type: "h2",
        id: "first-game-troubleshooting",
        text: "新手首战高频排错清单",
      },
      {
        type: "p",
        text: "如果第一次试玩没有按预期出现画面或剧情，先对照以下 5 条最常见的原因逐一排查，95% 的问题都能在 1 分钟内定位：",
      },
      {
        type: "table",
        headers: ["现象", "最常见原因", "快速修复办法"],
        rows: [
          [
            "画面中图片没出现，或者弹出找不到图片报错",
            "图片没放进 `game/images/`，或者图片定义里的 `sourcePath` 拼写/大小写与磁盘实际文件不一致；也可能误把 `Image` 节点设成了 `hide`。",
            "打开左侧「图片」面板确认能看到清晰缩略图，核对 `Image` 节点的模式（背景用 `scene`，立绘用 `show`）及名称与定义完全一致。",
          ],
          [
            "点「开始游戏」后立刻闪退回主菜单，或后半段剧情完全没播",
            "画布上某两个节点之间**忘了拖线连接**！只有从 `Start` 沿连线可达的节点才会被顺序执行，断开后的孤立节点不会生效。",
            "按下 [[F]] 查看整张画布，检查从 `Start` 到 `Return` 的每一根贝塞尔连线是否首尾闭合，分支端口是否都接上了后续节点。",
          ],
          [
            "在网页里改了台词，但回到 Ren'Py 启动器运行游戏还是旧内容",
            "只点了 **保存（Ctrl+S）** 而没有点 **导出 .rpy**。保存只更新 `visual_editor/project.json`，不会改写 `game/ve_generated/`。",
            "每次准备从启动器外部运行时先点一次 **导出 .rpy**；或者直接使用工作台顶栏的 **试玩（Run）**（它会自动先保存再导出）。",
          ],
          [
            "点击「检查脚本」报 `label start is defined twice`",
            "Ren'Py 模板默认自带的 `game/script.rpy` 与新导出的 `game/ve_generated/10_ve_story_start.rpy` 同时定义了 `label start:`。",
            "在侧边栏「项目」面板确认接管旧主脚本，或手动删除/重命名旧 `game/script.rpy` 及其 `.rpyc` 缓存后再重新检查。",
          ],
          [
            "播放 BGM 节点已经连好，但游戏里听不到音乐",
            "音频文件放错了目录（应为 `game/audio/`），或者路径拼写少写了 `audio/` 前缀，也可能是游戏内偏好设置的音乐音量为 0。",
            "先在左侧「音频」面板点试听确认文件完好，再用下拉框重新选中该音频文件并重新导出试玩。",
          ],
        ],
      },
    ],
  },

  {
    id: "import-showcase",
    navTitle: "4. 示例工程与导入老项目",
    title: "拆解官方示例工程与无损导入既有老项目",
    lead: "除了从空白起步，快速精通 v1.0.0 全部进阶特性的捷径是直接拆解内置官方示例 `visual_editor_showcase`。此外，如果你手里已经有手写到一半的 Ren'Py 老项目或旧版 v0.6 可视化工程，本章也会详细演示如何安全导入、按需接管与平滑升级。",
    blocks: [
      {
        type: "h2",
        id: "import-showcase-overview",
        text: "官方内置示例工程（visual_editor_showcase）全貌",
      },
      {
        type: "p",
        text: "在完整独立版根目录（或源码仓库的 `examples/visual_editor_showcase/`）中，官方为你准备了一个麻雀虽小五脏俱全的可玩示例工程。建议先在 Ren'Py 启动器里选中它点一次 **启动项目（Launch Project）** 完整看一遍实际演出效果，再点击 **Visual Editor** 边对照画布边学习。",
      },
      {
        type: "p",
        text: "先看看它的多文件导出产物 `game/ve_generated/` 是如何干净分工的：",
      },
      {
        type: "ul",
        items: [
          "`game/ve_generated/00_ve_settings.rpy`：集中声明跨周目持久化变量 `default persistent.saw_showcase_ending = False` 与普通变量 `default showcase_mood = \"dusk\"`。",
          "`game/ve_generated/01_ve_definitions.rpy`：注册 4 张图片（`bg_rooftop`、`eileen smile`、`eileen surprised`、`lucy calm`）、4 个不同模式的角色定义（ADV 艾琳 `e`、漫画气泡艾琳 `eb`（`kind=bubble, retain=True`）、ADV 露西 `l`、全屏旁白 `n`（`kind=nvl`））以及舞台关键帧变换 `transform ve_rooftop_enter`。",
          "`game/ve_generated/02_ve_gui.rpy`：自定义 HUD 悬浮界面 `screen status_hud()`，实时在左上角展示标题与动态变量 `[showcase_mood]`。",
          "`game/ve_generated/10_ve_story_splashscreen.rpy`：配合 `game/presplash.png` 演示进入主菜单前的开场启动序列 `label splashscreen`。",
          "`game/ve_generated/10_ve_story_start.rpy`：主线演示流 `label start`，每一段代码上方都附带 `# @ve:node=label_start:<nodeId>` 溯源锚点注释，将代码行号与画布节点精确绑定。",
        ],
      },
      {
        type: "h2",
        id: "import-showcase-nodes",
        text: "逐节点拆解：示例工程节点与本手册章节对照表",
      },
      {
        type: "p",
        text: "示例工程包含 **`label splashscreen`** 与 **`label start`** 两张标签图。其中 `label splashscreen` 由 `start` → `splash_bg`（`scene black`）→ `splash_pause_in`（`window hide` + `pause 0.6`）→ `splash_title`（`{cps=26}Ren'Py Visual Editor Showcase{/cps}` 打字机标题）→ `splash_return` 组成。下表完整拆解了两张图中每一个代表性节点的功能、输出代码以及对应的深度教学章节：",
      },
      {
        type: "table",
        headers: ["标签 / 节点 ID", "演示特性与核心原理", "对应的核心 Ren'Py 语句", "推荐精读章节"],
        rows: [
          [
            "`splashscreen` + `presplash.png`",
            "冷启动预加载图 + 黑屏停顿 `0.6s`（同时隐藏对话框）+ 控速打字机标题",
            "`scene black` / `window hide` / `pause 0.6` / `\"{cps=26}...{/cps}\"`",
            "[第 10 章：镜头与开场画面](#/stage-camera-splash)",
          ],
          [
            "`start` → `n_bg` (`bg_rooftop`)",
            "切入 16:9 黄昏天台场景背景，清空旧图层状态",
            "`scene bg_rooftop`",
            "[第 8 章：16:9 舞台定位](#/stage-positioning)",
          ],
          [
            "`n_hud` (`status_hud`)",
            "在主剧情中呼出自定义 HUD 界面，顶部实时绑定并刷新 `[showcase_mood]` 变量",
            "`show screen status_hud`（结束前配对 `hide screen status_hud`）",
            "[第 13 章：自定义 Screen 与 HUD](#/gui-custom-screens)",
          ],
          [
            "`n_eileen_show` (`ve_rooftop_enter`)",
            "通过舞台导演设定 `xpos 0.34, ypos 1.0` 站位，并编译多段关键帧淡入动画",
            "`show eileen smile at ve_rooftop_enter`",
            "[第 9 章：ATL 关键帧动效](#/stage-atl)",
          ],
          [
            "`n_audio_reverb` 与 `n_audio_clear`",
            "对 `music` 通道实时挂载混响音频滤镜（`Reverb(0.65)`），演示完毕后再清空恢复原音色",
            "`$ renpy.music.set_audio_filter(\"music\", renpy.audio.filter.Reverb(0.65), replace=True)` 与 `None` 清除",
            "[第 7 章：音频滤镜与资源管理](#/resources-productivity)",
          ],
          [
            "`n_bubble` (`eb` 角色)",
            "漫画气泡对话模式：在 16:9 舞台直接拖拉调整气泡矩形 `(720, 140, 520, 180)` 与左下尾标 `bottom_left`",
            "`$ bubble.tag_properties[\"eileen\"] = ...` + `eb \"...\" id ve_bubble_label_start_n_bubble`",
            "[第 5 章：对话与叙事全解](#/dialogue-narrative)",
          ],
          [
            "`n_lucy_show` + `n_multiple`",
            "露西右侧登场后，艾琳与露西以 `multiple=2` 并发说出两句对白，编辑器预览与实机同屏并排显示",
            "`e \"...\" (multiple=2)` 与 `l \"...\" (multiple=2)`",
            "[第 5 章：对话与叙事全解](#/dialogue-narrative)",
          ],
          [
            "`n_nvl_1` 与 `n_nvl_2`",
            "切换全屏小说式 NVL 叙事，演示段前（`before`）与段后（`after`）自动插入清屏指令",
            "`nvl clear` + `n \"...\"`",
            "[第 5 章：对话与叙事全解](#/dialogue-narrative)",
          ],
          [
            "`n_choice` (`persistent.*`)",
            "二选一分支：选项 1 写入跨周目持久化标记 `persistent.saw_showcase_ending = True`；选项 2 执行 `jump start` 循环重玩",
            "`menu:` + `$ persistent.saw_showcase_ending = True` / `jump start`",
            "[第 6 章：分支、变量与持久化](#/logic-variables)",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "隐藏亮点：# @ve:node=... 溯源注释",
        text: "打开 `examples/visual_editor_showcase/game/ve_generated/10_ve_story_start.rpy` 时，你会看到每个积木前都有类似 `# @ve:node=label_start:n_bubble` 的注释。不要手动删掉它们：正是这行注释让 **检查脚本（Lint）** 能在报错时精准把你跳回画布上的出错节点，并支撑右键 **从此节点试玩**。",
      },
      {
        type: "h2",
        id: "import-showcase-existing",
        text: "无损导入既有的手写 Ren'Py 老项目",
      },
      {
        type: "p",
        text: "如果你已经有一个写了一半的原生 Ren'Py 项目，完全不需要推倒重来。直接用安装了本编辑器的 Ren'Py 启动器打开该项目并点击 **Visual Editor**，桥接器会在检测到 `visual_editor/project.json` 尚不存在时，自动启动只读导入分析。",
      },
      {
        type: "h3",
        id: "import-showcase-auto-parse",
        text: "首次打开时导入器会自动解析哪些内容？",
      },
      {
        type: "table",
        headers: ["扫描源", "自动提取的内容", "在编辑器中的呈现方式"],
        rows: [
          [
            "`game/options.rpy`",
            "项目配置项（`config.*`）、默认偏好设置（`preferences.*`）与自定义 `store` 变量",
            "汇总进入 GUI 与工程设定模型，保留你原有的窗口名、版本与音频/构建配置。",
          ],
          [
            "`game/gui.rpy`",
            "全部 `gui.*` 颜色、字体、字号、边距变量、`gui.preference` 与样式规则",
            "无缝带入一体化 GUI 编辑器，打开即可直接沿用原项目配色与排版（详见 [第 11 章](#/gui-theming)）。",
          ],
          [
            "`game/screens.rpy`",
            "项目已有的 `screen` 界面定义与 `style` 样式声明",
            "作为只读/可接管的界面蓝图导入，避免你重新搭建原有界面结构。",
          ],
          [
            "`game/` 下其余手写 `.rpy`",
            "自动扫描既有角色（`Character`）、标签（`label`）、图片（`image`）、变换（`transform`）等脚本符号",
            "直接出现在节点检查器的下拉候选框中！你在可视化节点里可以直接调用老脚本里的角色，也可以用 `Flow (Jump / Call)` 跳转到手写 `.rpy` 中的旧 `label`。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "只读分析，绝不擅自改写老代码",
        text: "首次打开老项目时，导入器只读取你的 `.rpy` 文件并在内存中生成初始草稿预览，**不会修改或删除任何已有文件**。只有当你明确点击 **保存草稿**、**导出 .rpy** 或手动点击接管按钮时，磁盘文件才会发生变化。",
      },
      {
        type: "h3",
        id: "import-showcase-takeover",
        text: "接管旧版 GUI / 脚本文件与自动备份安全网",
      },
      {
        type: "p",
        text: "在老项目中，只要不定义重名的 `label` 或重复的 `screen`，手写脚本与可视化导出的 `game/ve_generated/` 就可以长期和平共存。但如果你决定彻底把 `options.rpy`、`gui.rpy`、`screens.rpy` 交给可视化 GUI 编辑器统一管理，或者由可视化画布接管主入口 `label start:`，则必须清除旧文件以避免 Ren'Py 报重复定义错误。为此，编辑器内置了严格的**先备份、再接管**保护流程：",
      },
      {
        type: "ul",
        items: [
          "**接管旧版 GUI 文件（Take Over Legacy GUI Files）**：在左侧「项目」面板点击该危险操作按钮并确认后，桥接器会**先将**现有的 `game/options.rpy`、`game/gui.rpy`、`game/screens.rpy` 及其对应的 `.rpyc` 字节码文件完整拷贝备份至 **`visual_editor/backups/takeover_<hash>/`**（保留原始相对目录结构，并将备份路径与文件清单记录在 `project.json` 的 `meta.legacyGuiTakeover` 字段中），确认备份成功后再移除旧文件并立即刷新生成脚本。",
          "**接管旧版主剧情脚本（`game/script.rpy`）**：当检测到项目存在冲突的旧 `game/script.rpy`（及 `game/script.rpyc`）时，系统会弹出接管确认；确认后移除冲突入口文件并在 `meta.legacyScriptTakeover` 中留痕。若你的旧 `script.rpy` 里写有大量珍贵手写剧情，强烈建议先将里面的剧情重命名为独立文件（如 `game/legacy_ch1.rpy`）并做好 Git 提交，再把 `label start:` 交由可视化画布接管。",
        ],
      },
      {
        type: "p",
        text: "如果你在接管旧版 GUI 文件后希望撤回，直接从 `visual_editor/backups/takeover_<hash>/` 把原版 `.rpy` 拷回 `game/` 并清掉冲突生成文件即可恢复：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 示例：从 takeover 备份快照还原老项目的 GUI 源文件
cd X:\\MyLegacyGame
$backupDir = Get-ChildItem .\\visual_editor\\backups -Directory -Filter "takeover_*" |
    Sort-Object LastWriteTime -Descending | Select-Object -First 1

# 将原版 options.rpy / gui.rpy / screens.rpy 拷回 game/
Copy-Item "$($backupDir.FullName)\\game\\*.rpy" .\\game\\ -Force
# 清理可能残留的旧 .rpyc 缓存，重启引擎即可生效
Remove-Item .\\game\\options.rpyc, .\\game\\gui.rpyc, .\\game\\screens.rpyc -ErrorAction SilentlyContinue`,
      },
      {
        type: "h2",
        id: "import-showcase-v06-upgrade",
        text: "从 v0.6 单文件工程平滑升级到 v1.0.0（Schema v2）",
      },
      {
        type: "p",
        text: "如果你之前使用过 v0.6 等早期版本的 Ren'Py Visual Editor，旧项目的编译产物通常是单一文件 `game/generated_visual_editor.rpy`。升级到 v1.0.0 后，桥接器为你提供了**零破坏向后兼容**与**自愿迁入多文件布局**两种路线：",
      },
      {
        type: "table",
        headers: ["布局模式（exportLayout）", "输出位置", "v1.0.0 默认行为", "适用场景"],
        rows: [
          [
            "**单文件模式（`single_file`）**",
            "`game/generated_visual_editor.rpy`",
            "当检测到老项目已有 `visual_editor/project.json` 且存在 `game/generated_visual_editor.rpy` 时，桥接器**自动保持** `single_file` 模式，不破坏旧工作流。",
            "临近发售的老项目、只想享受 v1.0 编辑器体验而暂不想调整目录结构。",
          ],
          [
            "**多文件模式（`multi_file`）**",
            "`game/ve_generated/`（`00_ve_settings.rpy`、`01_ve_definitions.rpy`、`02_ve_gui.rpy`、`10_ve_story_<label>.rpy`）",
            "所有**全新项目**默认启用；老项目也可在做好备份后随时一键切入。",
            "长期维护项目、多人 Git 协作、需要把设置/定义/GUI/各章剧情清晰解耦的团队。",
          ],
        ],
      },
      {
        type: "steps",
        items: [
          {
            title: "备份旧工程并直接用 v1.0.0 打开",
            text: "先用 Git 提交当前变更（或复制一份工程文件夹备份）。在 v1.0.0 启动器中打开旧项目并点击 **Visual Editor**，编辑器会自动载入旧版 `visual_editor/project.json`，并在下一次保存时无痛将数据结构升级为 **`\"schemaVersion\": 2`**，完整保留所有历史节点、角色与舞台坐标。",
          },
          {
            title: "决定继续单文件，还是切换到多文件 `game/ve_generated/`",
            text: "若打算稳妥维持单文件，直接继续创作、保存并导出即可，编辑器仍会照常覆盖更新 `game/generated_visual_editor.rpy`。若希望迁移到推荐的多文件架构，请在左侧「设置 / 项目」导出选项中将导出布局切换为 **多文件（`multi_file`）**（或检查 `project.json` 中 `meta.exportLayout` 设为 `\"multi_file\"`）。",
          },
          {
            title: "执行导出并移除旧单文件防冲突",
            text: "点击顶栏 **导出 .rpy**，确认 `game/ve_generated/` 已生成全套拆分脚本后，将旧的 `game/generated_visual_editor.rpy` 及 `game/generated_visual_editor.rpyc` 移出 `game/` 目录（避免与新多文件产生重名定义冲突）。",
          },
          {
            title: "运行真引擎 Lint 确认迁移成功",
            text: "点击顶栏 **检查脚本（Check）**，确认报告为 **0 个错误** 后点击 **试玩（Run）** 验证，即可正式享受 v1.0.0 多文件架构与全部新特性（详见 [第 14 章](#/export-i18n)）。",
          },
        ],
      },
      {
        type: "faq",
        items: [
          {
            q: "升级到 Schema v2 后，还能在老项目里直接使用气泡对话、双人同屏和音频滤镜吗？",
            a: "可以！无论你保持 `single_file` 还是切换到 `multi_file`，升级到 v1.0.0 后所有新节点能力（Speech Bubble、`multiple=2`、NVL、AudioFilter、ATL 关键帧与自定义 Screen）都会完整解锁。",
          },
          {
            q: "我手写了一个很复杂的战斗小游戏 game/battle.rpy，会被可视化编辑器删掉吗？",
            a: "绝对不会。可视化编辑器只会管理它自己的生成目录 `game/ve_generated/`（或旧版 `game/generated_visual_editor.rpy`）。你手写的 `game/battle.rpy` 不仅丝毫无损，还可以在画布里通过 `Flow (Call)` 直接调用 `battle.rpy` 中定义的标签。",
          },
          {
            q: "示例工程里的 visual_editor_showcase 可以直接拿来改造成我自己的游戏吗？",
            a: "完全可以！建议把 `visual_editor_showcase` 文件夹复制一份并重命名为你的新项目目录，然后直接在副本里替换图片、增删标签图和调整 GUI 主题，即可保留开场动画、HUD、气泡和 NVL 的全套现成范例。",
          },
        ],
      },
    ],
  }
);
