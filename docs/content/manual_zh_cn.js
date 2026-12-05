/* Ren'Py Visual Editor v1.0 Manual Content (Simplified Chinese) */
window.MANUAL_LOCALES["zh-CN"] = {
  htmlLang: "zh-CN",
  pageTitle: "Ren'Py Visual Editor v1.0 官方使用手册",
  ui: {
    skipToContent: "跳转到手册正文",
    searchPlaceholderShort: "搜索手册...",
    searchPlaceholder: "搜索章节、功能、快捷键、命令...",
    manualTitle: "使用手册",
    onThisPage: "本页目录",
    backToTop: "返回顶部",
    copy: "复制",
    copied: "已复制",
    switchToLight: "切换到浅色模式",
    switchToDark: "切换到深色模式",
    searchEmpty: "没有找到匹配的章节，请尝试其他关键词。",
    searchHintNav: "使用方向键与 Enter 跳转",
    searchHintOpen: "任意位置按 / 或 Ctrl+K 搜索",
    footerNote: "Ren'Py Visual Editor v1.0.0（基于 Ren'Py 8.5.2）。可视化创作，编译输出原生标准 .rpy 脚本。",
    releasesLink: "GitHub Releases 下载",
  },
  navGroups: [
    { label: "快速开始", ids: ["overview", "quickstart"] },
    { label: "核心工作台", ids: ["workbench", "stage", "gui"] },
    { label: "高阶能力与速查", ids: ["advanced", "reference"] },
  ],
  resources: [
    { label: "下载 v1.0.0 正式版", href: "https://github.com/Yuuteki/renpy_version/releases" },
    { label: "官方内置示例工程", href: "https://github.com/Yuuteki/renpy_version/tree/main/examples/visual_editor_showcase" },
    { label: "反馈问题与建议", href: "https://github.com/Yuuteki/renpy_version/issues" },
  ],
  sections: [
    {
      id: "overview",
      navTitle: "概览与下载安装",
      title: "Ren'Py Visual Editor v1.0 官方使用手册",
      lead: "在现代化曲线节点画布中编排分支剧情，在 1:1 真实比例的 16:9 舞台上直操立绘与 ATL 动效，在一体化 GUI 设计器中定制官方与自定义界面，并一键编译导出标准、干净、不绑定运行时的 Ren'Py 8.5.2 `.rpy` 脚本。",
      primaryCta: {
        label: "前往 GitHub Releases 下载 v1.0.0",
        href: "https://github.com/Yuuteki/renpy_version/releases",
      },
      metaLine: "基于 Ren'Py 8.5.2 · 提供完整独立版与补丁版 · EN / 简中 / 繁中 / 日本語",
      blocks: [
        {
          type: "figure",
          src: "./assets/hero-workbench.png",
          alt: "Ren'Py Visual Editor 主节点工作台与悬浮 16:9 实时舞台预览",
          caption: "主工作台：多标签曲线节点图、悬浮 16:9 实时上下文舞台、双人同屏对话预览与右侧属性检查器。点击任意截图可放大查看。",
        },
        {
          type: "h3",
          id: "overview-packages",
          text: "选择适合你的安装包",
        },
        {
          type: "p",
          text: "正式版提供两套 Windows 分发产物并附带 `SHA256SUMS.txt` 校验清单。绝大多数用户推荐直接选用**完整独立版**；如果你已在本地维护 Ren'Py 8.5.x SDK，则可选择**覆盖补丁版**。",
        },
        {
          type: "tabs",
          id: "install-tabs",
          tabs: [
            {
              label: "完整独立版（推荐首选）",
              blocks: [
                {
                  type: "p",
                  text: "自带完整的 Ren'Py 8.5.2 运行环境、Visual Editor 编辑器以及开箱即玩的官方示例工程 `visual_editor_showcase`。安装至独立目录，完全不触碰你原有的 Ren'Py 环境。",
                },
                {
                  type: "ul",
                  items: [
                    "**安装程序 (`renpy-visual-editor-v1.0.0-setup.exe`)**：标准 Windows 安装向导，支持管理员全局安装或当前用户目录安装，可选桌面快捷方式并支持安装后直接启动。",
                    "**便携压缩包 (`renpy-visual-editor-v1.0.0-full.zip`)**：解压到任意目录，双击 `renpy.exe` 即可运行。",
                  ],
                },
              ],
            },
            {
              label: "覆盖补丁版（已有 Ren'Py 8.5.x）",
              blocks: [
                {
                  type: "p",
                  text: "只向你现有的 Ren'Py 8.5.x 根目录写入本分支改动的 4 处文件：`visual_editor/**`、`launcher/game/project.rpy`、`launcher/game/visual_editor_bridge.py` 与 `launcher/game/front_page.rpy`。",
                },
                {
                  type: "ul",
                  items: [
                    "**补丁安装程序 (`renpy-visual-editor-patch-1.0.0-setup.exe`)**：自动校验目标目录是否为合法 Ren'Py 根目录，覆盖前将原文件备份至 `_visual_editor_backup/<版本>-<时间戳>/`，并自动生成一键回滚脚本 `restore_backup.bat`。",
                    "**手动补丁包 (`renpy-visual-editor-patch-1.0.0-payload.zip`)**：适合高级开发者或 macOS / Linux SDK 手动覆盖使用。",
                  ],
                },
                {
                  type: "callout",
                  variant: "tip",
                  title: "内置一键无损回滚",
                  text: "任何时候想恢复原版 Ren'Py，只需双击 Ren'Py 根目录下的 `_visual_editor_patch/restore_latest_backup.bat`，即可自动还原原版启动器脚本并清理旧 `.rpyc` 字节码缓存。",
                },
              ],
            },
          ],
        },
        {
          type: "h3",
          id: "overview-platforms",
          text: "平台支持说明",
        },
        {
          type: "p",
          text: "Windows 为主测试与自动化安装包支持平台。本地启动桥接服务 (`launcher/game/visual_editor_bridge.py`) 亦已兼容 macOS `.app` 包结构与 Linux `renpy.sh` 启动路径，可配合补丁包手动使用。",
        },
      ],
    },
    {
      id: "quickstart",
      navTitle: "5 分钟快速上手",
      title: "5 分钟快速上手",
      lead: "从启动 Ren'Py 启动器到编辑剧情节点、在舞台摆好立绘、导出原生 `.rpy` 并真机试玩，完整走通创作闭环。",
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: "打开 Ren'Py 启动器并选择工程",
              text: "运行 `renpy.exe`。如果你想第一时间体验全部 v1.0 特性，可以直接打开内置的 **`visual_editor_showcase`** 示例工程，或新建一个空白 Ren'Py 项目。",
            },
            {
              title: "从启动器进入 Visual Editor",
              text: "在右侧操作栏点击 **Visual Editor**。启动器会自动拉起带令牌鉴权的本地服务 (`127.0.0.1`) 并在默认浏览器中打开编辑器。",
            },
            {
              title: "打开既有手写工程时自动安全导入",
              text: "首次打开已有手写项目时，后端会自动解析 `options.rpy`、`gui.rpy`、`screens.rpy` 及剧本标签，同步写入 `visual_editor/project.json`（Schema v2），并在修改前保留带时间戳的原始备份。",
            },
            {
              title: "编排节点、舞台直操或快速换肤",
              text: "在画布上拖放对话、选项或图片节点；选中任意节点即可在右下角悬浮 16:9 PiP 舞台中看到实时画面，点击**展开舞台**可全屏拖拽立绘与编排 ATL 关键帧。",
            },
            {
              title: "一键导出、真机 Lint 检查与节点试玩",
              text: "点击**导出**将干净的多文件脚本写入 `game/ve_generated/`；点击**检查脚本 (Lint)** 调用真实 Ren'Py 引擎扫描错误并点击报错定位节点；点击**试玩**或**从选中节点试玩** (`--warp`) 立即运行。",
            },
          ],
        },
        {
          type: "callout",
          variant: "info",
          title: "瓷白/曜黑切换与四语界面",
          text: "点击编辑器顶栏右侧的主题按钮可在默认的**瓷白浅色**与**曜黑深色**之间以圆形扩散动效平滑切换；点击语言下拉即可实时切换 **English / 简体中文 / 繁體中文 / 日本語**。",
        },
      ],
    },
    {
      id: "workbench",
      navTitle: "节点画布与叙事工具",
      title: "节点画布与叙事工作流",
      lead: "通过多标签剧情图、资源面板与批量剧本导入，清晰高效地管理中大型视觉小说项目。",
      blocks: [
        {
          type: "h3",
          id: "workbench-nodes",
          text: "完整节点家族与多标签管理",
        },
        {
          type: "p",
          text: "在顶部标签栏统一管理 `start`、`splashscreen` 与任意子 Label。通过连线直观编排对话、`menu` 分支选项、`if / elif / else` 条件判断、`call / jump / return` 流程控制、场景与立绘显示、转场 (`with`)、镜头控制 (`camera`)、`pause` 与 `window` 开关、音频与滤镜、Live2D 动作、自定义界面 (`screen`)、Python 代码块及成就触发。",
        },
        {
          type: "h3",
          id: "workbench-resources",
          text: "侧边资源管理与统一右键删除",
        },
        {
          type: "ul",
          items: [
            "**角色与图像定义**：统一管理标准 `adv`、`nvl` 与 `bubble` 角色、LayeredImage 分层立绘、Live2D 模型、可复用 `transform` 库与静态图像定义。",
            "**普通变量与跨周目持久变量**：声明普通 `default` 变量，或一键勾选**跨周目持久变量 (`persistent.*`)** 用于多周目结局与图鉴解锁记录。",
            "**项目素材浏览器**：实时缩略图浏览 `game/images/` 与 `game/audio/`，支持音频一键试听，并可将图片/音频直接拖入画布自动生成对应节点。",
            "**统一右键删除菜单**：在侧边栏中右键任意角色、图片、图像定义、Live2D、变量或成就条目，即可通过上下文菜单安全删除。",
          ],
        },
        {
          type: "h3",
          id: "workbench-productivity",
          text: "长篇剧本效率套件",
        },
        {
          type: "ul",
          items: [
            "**纯文本 / Markdown 剧本批量导入**：直接粘贴“角色名：台词”格式的文本或 Markdown 剧本，毫秒级自动拆分并串联为完整节点链。",
            "**框选多选与分组注释框**：框选多个节点批量移动、横向/纵向对齐，支持跨 Label 复制粘贴 (`Ctrl+C` / `Ctrl+V`)，并可用分组注释框整理支线剧情区块。",
            "**60 步撤销重做与命令面板**：全操作支持 [[Ctrl+Z]] / [[Ctrl+Y]] 完整历史回退，按 [[Ctrl+K]] 呼出命令面板快速跳转节点、标签或常用操作。",
          ],
        },
      ],
    },
    {
      id: "stage",
      navTitle: "16:9 舞台导演与动效",
      title: "16:9 舞台导演与 ATL 关键帧动效",
      lead: "所见即所得地编排背景、同框立绘、镜头运镜、对话气泡与多段 ATL 关键帧，坐标与真实 Ren'Py 8.5.2 渲染结果 1:1 对齐。",
      blocks: [
        {
          type: "figure",
          src: "./assets/stage-director.png",
          alt: "全屏 16:9 舞台导演与 ATL 关键帧时间轴",
          caption: "全屏 16:9 舞台导演：安全区与三分线参考、立绘自由拖拽缩放旋转，以及多段 Ren'Py ATL 关键帧时间轴。",
        },
        {
          type: "h3",
          id: "stage-pip",
          text: "悬浮 PiP 上下文实时舞台",
        },
        {
          type: "p",
          text: "在主画布选中任意节点时，上下文回放引擎会在 50ms 内自动还原该节点之前累积的背景图、所有同框立绘与变换、对话框安全区、NVL 多行文本栈、双人并发对话列或气泡位置。",
        },
        {
          type: "h3",
          id: "stage-atl",
          text: "全屏舞台直操与 ATL 关键帧时间轴",
        },
        {
          type: "ul",
          items: [
            "**精准直操与锚点对齐**：在 16:9 舞台中直接拖拽立绘（支持相对小数 `0.0-1.0` 或绝对像素模式）、等比或分轴缩放 (`zoom` / `xzoom` / `yzoom`)、水平镜像与自由旋转（旋转时自动导出 `transform_anchor True`，确保枢轴与真机误差低至 `0.00px`）。",
            "**15 套 Galgame 预设动效**：内置左滑入、右滑入、轻跳、震惊抖动、淡入淡出等 15 套常用预设，一键套用后可在时间轴上继续微调。",
            "**多段关键帧与色彩滤镜**：支持串联位置、缩放、旋转、透明度 (`alpha`)、停顿 (`pause`)、循环 (`repeat`)、Ren'Py 原生缓动函数 (`ease` / `easein` / `easeout` / `linear`) 以及 `matrixcolor` 情绪调色（回忆泛黄、夜晚压暗、黑白去色等）。",
            "**镜头运镜与可复用 Transform**：`camera` 节点始终导出显式 `xpos/ypos/xanchor/yanchor`，镜头缩放与平移方向及幅度与 Ren'Py `master` 图层完全一致；常用动效可保存进侧边栏可复用 `Transform` 库。",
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
      navTitle: "一体化 GUI 设计器",
      title: "一体化单画布 GUI 设计器",
      lead: "在一个三栏式 16:9 工作台中完成全局配色换肤、25 张贴图重绘、10 大官方界面直操、九宫格切图以及自定义 Screen 拼装。",
      blocks: [
        {
          type: "figure",
          src: "./assets/gui-studio.png",
          alt: "一体化单画布三栏式 GUI 设计器",
          caption: "一体化 GUI 设计器：左栏界面列表与图层树、中央 16:9 可视化画布与居中磁吸参考线、右栏上下文属性 / 全局主题 / 贴图库面板。",
        },
        {
          type: "h3",
          id: "gui-theme",
          text: "5 分钟全局换肤与 25 张贴图一键重绘",
        },
        {
          type: "p",
          text: "点击画布空白处或切换至右侧**全局主题**面板，即可设置游戏分辨率 (`gui.init`)、10 项全局配色、5 个字体槽位（支持上传 `.ttf / .otf` 并即时预览）、6 档字号滑块以及台词描边与投影 (`gui.dialogue_text_outlines`)。点击**按当前配色重绘默认贴图**即可一键重绘全套 25 张 Ren'Py 默认 GUI PNG，同时自动保留你手动上传的自定义贴图。",
        },
        {
          type: "h3",
          id: "gui-official",
          text: "10 大官方界面全覆盖与九宫格切图器",
        },
        {
          type: "ul",
          items: [
            "**10 大官方界面**：在 16:9 画布中直接预览并拖拽调整 `say` 对话框、`main_menu` 主菜单、`choice` 分支选项、`quick_menu` 快捷菜单、`save` 存读档、`preferences` 设置、`history` 历史记录、`confirm` 确认弹窗、`skip_notify` 提示与 `nvl` 全屏界面的坐标与尺寸。",
            "**导航与快捷菜单可视化构建**：直观增删、改名、排序、隐藏或绑定 `screen navigation` 与 `screen quick_menu` 按钮，支持横纵排布与四边停靠。",
            "**31 个贴图槽位与 4/8 参数九宫格**：覆盖 `textbox.png`、`namebox.png`、`presplash.png`、按钮、滚动条与边框；直接在底图上拖动切线生成精确 `Borders(...)`（支持 8 参数负值内边距与 `tile=True/False` 平铺预览）。",
          ],
        },
        {
          type: "h3",
          id: "gui-custom",
          text: "自由拼装自定义 Screen 与 6 套开箱模板",
        },
        {
          type: "p",
          text: "点击**+ 模板新建**即可从 6 套通过真实 `lint` 零报错校验的模板快速起步：**角色状态栏 HUD、角色资料/好感度弹窗、多宫格物品栏/图鉴、章节标题横幅、底部快捷功能栏、空白画布**。支持 15 种官方控件（`frame / window / vbox / hbox / grid / fixed / viewport / text / textbutton / imagebutton / add / bar / vbar / input / null`）、画布双击就地改字、居中磁吸参考线与顶栏一键**真机预览界面**。",
        },
        {
          type: "callout",
          variant: "tip",
          title: "严格的初始化相位顺序（02_ve_gui.rpy）",
          text: "导出 GUI 时严格按 `init offset = -2`（`gui.init` 与 `define gui.*`）→ `init offset = -1`（`style` 与 `screen`）→ `init offset = 0`（`config.*` 与 `default`）分层输出，且未接管的原版 `screen confirm` 等官方界面不会被误覆盖。",
        },
      ],
    },
    {
      id: "advanced",
      navTitle: "高阶叙事与真机联调",
      title: "高阶 Ren'Py 特性与真机闭环",
      lead: "可视化驾驭 Ren'Py 8.5.2 高频现代叙事语法，与手写 `.rpy` 优雅共存，并直连真实引擎完成校验与试玩。",
      blocks: [
        {
          type: "h3",
          id: "advanced-narrative",
          text: "高频现代叙事特性一览",
        },
        {
          type: "table",
          headers: ["特性", "编辑器内操作", "导出的标准 Ren'Py 语法"],
          rows: [
            [
              "对话气泡 (Speech Bubble)",
              "将角色设为 `kind=bubble`（可选 `retain=True`），选择 5 种尖角/思考云样式并在 16:9 舞台直接拖拽缩放气泡。",
              "自动生成确定性 `id` 并同步写入 `bubble.tag_properties` 与 `bubble.db`，即使在发布模式 (`config.developer = False`) 下位置依然完全精准。",
            ],
            [
              "NVL 全屏模式",
              "使用 `kind=nvl` 角色并按需勾选句前/句后 `nvl clear`，舞台实时渲染多行堆叠与清屏。",
              "导出标准 `nvl clear` 与 NVL 说话人语句。",
            ],
            [
              "双人同屏对话",
              "在对话节点启用双人并发模式并填写第二说话人，舞台双列同步预览。",
              "导出官方标准的成对 `(multiple=2)` 语句。",
            ],
            [
              "开场画面与启动预载图",
              "在标签栏点击 `+ 开场画面` 快速建立开场链；在 GUI 贴图库上传 `presplash.png`。",
              "标准 `label splashscreen:` 节点链与 `game/presplash.png`。",
            ],
            [
              "音频滤镜预设",
              "在音频节点任选 5 套预设（回忆混响、电话通讯、门外闷音、水下梦境、广播高通）或清除滤镜。",
              "`renpy.music.set_audio_filter(channel, renpy.audio.filter.<Preset>, replace=True)`。",
            ],
            [
              "多语言翻译友好",
              "正常填写非动态角色显示名与 `renpy.input(...)` 提示文本。",
              "自动包裹 `_(\"...\")`，原生兼容官方 Generate Translations 翻译流程。",
            ],
          ],
        },
        {
          type: "h3",
          id: "advanced-files",
          text: "清晰的多文件导出与手写 .rpy 共存",
        },
        {
          type: "p",
          text: "新建项目默认按职责拆分输出到 `game/ve_generated/` 目录，不会污染你自己编写的 Python 工具模块或手写 `.rpy` 支线脚本：",
        },
        {
          type: "code",
          lang: "text",
          code: "game/ve_generated/\n  00_ve_settings.rpy      # config.*、default、persistent.* 持久变量\n  01_ve_definitions.rpy   # 角色、图像、Live2D、可复用 Transform\n  02_ve_gui.rpy           # 严格按 init offset -2 / -1 / 0 导出的 GUI 与 Screen\n  10_ve_story_start.rpy   # start 主标签剧情（含 # @ve:node=... 定位锚点）\n  10_ve_story_<label>.rpy # 每个子标签独立一份干净脚本",
        },
        {
          type: "h3",
          id: "advanced-loop",
          text: "真引擎 Lint 节点定位与从当前节点试玩",
        },
        {
          type: "ul",
          items: [
            "**检查脚本 (`POST /lint`)**：后台静默调用真实 `renpy.exe lint`。每条导出语句都带 `# @ve:node=<graphId>:<nodeId>` 锚点注释，点击抽屉里的任意报错或警告，自动切到对应 Label 并聚焦高亮出错节点。",
            "**一键运行与从当前节点试玩 (`POST /launch`)**：可直接从头启动游戏，或选中任意剧情节点通过 Ren'Py `--warp` 参数秒进当前画面试玩。",
            "**原子写盘与滚动快照**：每次保存采用原子替换写入 `visual_editor/project.json`，并在 `visual_editor/backups/` 维护滚动快照，断电或误操作均可随时恢复。",
          ],
        },
      ],
    },
    {
      id: "reference",
      navTitle: "快捷键、测试与常见问题",
      title: "快捷键、开发校验与常见问题",
      lead: "高频操作快捷键速查、开发者全量回归测试命令，以及关于回滚、兼容与真机校准的常见解答。",
      blocks: [
        {
          type: "h3",
          id: "reference-shortcuts",
          text: "常用快捷键速查",
        },
        {
          type: "table",
          headers: ["快捷键", "适用范围", "功能说明"],
          rows: [
            ["[[Ctrl+K]]", "主工作台 / 在线手册", "呼出命令面板或实时搜索手册"],
            ["[[Ctrl+S]]", "主工作台 / GUI 设计器", "立即保存项目快照"],
            ["[[Ctrl+Z]] / [[Ctrl+Y]]", "主工作台 / GUI 设计器", "撤销或重做（最高 60 步，自动恢复选中态）"],
            ["[[Ctrl+C]] / [[Ctrl+V]]", "主工作台", "复制与粘贴选中节点（支持跨 Label 粘贴）"],
            ["[[Ctrl+D]]", "GUI 设计器", "快速复制当前选中的自定义控件"],
            ["[[Delete]] / [[Backspace]]", "主工作台 / GUI 设计器", "删除选中节点或自定义界面控件"],
            ["[[双击文字]]", "GUI 设计器画布", "直接在 16:9 画布上就地编辑控件文字"],
            ["[[右键点击]]", "侧边栏 / 画布", "打开统一上下文菜单删除资源或控件"],
          ],
        },
        {
          type: "h3",
          id: "reference-verify",
          text: "开发者全量验证命令",
        },
        {
          type: "p",
          text: "参与源码开发或提交 Pull Request 前，可在仓库根目录执行以下完整校验流程：",
        },
        {
          type: "code",
          lang: "powershell",
          code: "# 1. 检查根目录源码与 renpy_test_runtime 运行时是否完全同步\npython scripts/sync_visual_editor_runtime.py --check\n\n# 2. 纯 UTF-8 与 4 语词典 100% 一致性校验（1,800 条 x 4 语）\npython scripts/check_i18n.py\n\n# 3. 前端 ES 模块单元测试\nnode tests/visual_editor/test_stage_modules.mjs\nnode tests/visual_editor/test_v08_modules.mjs\nnode tests/visual_editor/test_v09_modules.mjs\n\n# 4. Python 后端桥接、既有项目导入回归与真引擎 Lint 黄金测试\npython -m unittest discover -s tests/visual_editor -v\n\n# 5. 真实无头 Chrome E2E 与真 Ren'Py 8.5.2 像素级坐标校准回归\nnode tests/visual_editor/test_e2e_stage.mjs\nnode tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs\nnode tests/visual_editor/test_e2e_v09_features.mjs\nnode tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs",
        },
        {
          type: "h3",
          id: "reference-faq",
          text: "常见问题 (FAQ)",
        },
        {
          type: "faq",
          items: [
            {
              q: "用 Ren'Py Visual Editor 做出来的游戏，能在官方原版 Ren'Py 中运行和打包吗？",
              a: "完全可以。编辑器最终编译输出的是位于 `game/ve_generated/` 下的原生标准 Ren'Py 8.5.2 `.rpy` 脚本，不依赖任何私有运行时，你可以随时用官方原版 Ren'Py 运行、二次手写扩展或跨平台打包发布。",
            },
            {
              q: "安装覆盖补丁版后，怎么一键恢复到原版 Ren'Py？",
              a: "打开你的 Ren'Py SDK 根目录，双击 `_visual_editor_patch/restore_latest_backup.bat`（或 `_visual_editor_backup/<版本>-<时间戳>/restore_backup.bat`）即可自动还原原始启动器脚本、移除 `visual_editor/` 并清理 `.rpyc` 缓存。",
            },
            {
              q: "以前在 v0.6 创建的老项目升级到 v1.0.0 会损坏吗？",
              a: "不会。打开老项目时会自动无损迁移至 Schema v2，并默认保留原有的单文件 `generated_visual_editor.rpy` 导出布局；如果你希望切换为多文件结构，可在项目设置中随时手动开启。",
            },
            {
              q: "编辑器 16:9 舞台与 GUI 画布拖出来的位置，进真游戏后会偏移吗？",
              a: "v1.0.0 配备了专门的真引擎像素级一致性自动化回归测试 (`test_real_renpy_position_and_compile_parity.mjs`)，直接运行 Ren'Py 8.5.2 渲染树对立绘旋转枢轴 (`transform_anchor True`)、镜头运镜、气泡 `window_area`、官方 GUI 区域及自定义 Screen 控件坐标进行亚像素级比对校验。",
            },
          ],
        },
      ],
    },
  ],
};
