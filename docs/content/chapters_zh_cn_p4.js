window.MANUAL_CHAPTERS["zh-CN"].push(
  {
    id: "gui-theming",
    navTitle: "11. 5 分钟换肤与 25 张贴图重绘",
    title: "一体化 GUI 设计器：5 分钟换肤、字体与 25 张贴图重绘",
    lead: "传统 Ren'Py 换肤往往需要在 `gui.rpy`、`screens.rpy`、`options.rpy` 和几十张散落于 `game/gui/` 的 PNG 之间来回切换。Ren'Py Visual Editor 将界面换肤、字体排版、25 张官方贴图自动重绘与自定义 Screen 拼装整合进同一个 16:9 单画布三栏设计器，让你在 5 分钟内完成整套项目的视觉换装，并导出完全合规的三阶段 `02_ve_gui.rpy`。",
    blocks: [
      { type: "h2", id: "gui-theming-layout", text: "一、认识一体化三栏单画布架构" },
      {
        type: "p",
        text: "在主编辑器顶部切换到 **GUI 设计器（GUI Studio）** 后，界面采用清晰的三栏结构：左侧管界面与图层，中间实时预览并直接拖拽，右侧按当前选中对象自动切换检查器标签。你不需要在多个孤立弹窗间跳转，所有改动都能在同一块 16:9 画布上即时反馈。",
      },
      {
        type: "figure",
        src: "./assets/gui-studio.png",
        alt: "Ren'Py Visual Editor 一体化三栏 GUI 设计器主视图",
        caption: "图 11-1：一体化三栏 GUI 设计器。左侧切换 10 大官方界面与自定义 Screen，中间提供四态切换与盒模型叠加的 16:9 画布，右侧聚合属性、全局主题与 31 个贴图槽位。",
      },
      {
        type: "ul",
        items: [
          "**左栏（界面与图层导航）**：顶部是 **10 大官方界面**（对话框、主菜单、分支选项、快捷菜单、存读档、系统设置、历史记录、确认弹窗、快进/通知、NVL全屏）；中间是 **自定义界面** 与 **+ 模板新建** 入口；下方为实时同步的 **元素与图层（Elements & Layers）** 树；最底部保留了默认折叠的 **高级与底层代码（Advanced & Code）** 折叠组，供资深用户直接进入完整 `gui.*` 变量表、Style 样式器、底层 Screen 树、音乐室、CG 画廊与自定义 Shader 面板。",
          "**中栏（16:9 交互式主画布）**：顶部工具条提供四态预览开关（**默认 Idle / 悬停 Hover / 选中 Selected / 禁用 Disabled**）、**盒模型（Box Model）** 边距线覆盖层开关，以及一键直达底层节点的 **底层树（Raw Tree）** 按钮。在官方界面模式下可直接拖拽对话框、名框、选项堆叠或标题块调整坐标与尺寸；在自定义界面模式下顶部会展开控件插入栏与撤销/重做工具。",
          "**右栏（上下文三标签检查器）**：包含 **属性（Properties）**、**全局主题（Global Theme）**、**贴图库（Artwork）** 三个标签页。点击画布上任意元素时右侧自动切回 **属性**；**点击画布空白背景时，右侧会自动切到「全局主题」**，方便你随时微调整体色板、字体与分辨率。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "顶部两个核心动作：真机预览界面与导出 GUI .rpy",
        text: "GUI 设计器右上角提供 **真机预览界面（Preview in Ren'Py）** 与 **导出 GUI .rpy（Export GUI .rpy）**。所有调整都会实时保存在工程状态中；当你希望在真实 `renpy.exe` 里检查字体渲染或交互反馈时，一键即可直接热启动当前选中的界面。",
      },
      { type: "h2", id: "gui-theming-presets", text: "二、4 套内置一键主题套色预设" },
      {
        type: "p",
        text: "如果不想从零搭配十几个十六进制色值，可以先在右侧 **全局主题 → 一键主题套色（Theme Presets）** 中挑选最贴近题材的起点预设。点击任意预设会立刻写入 16 个核心颜色变量（包含 10 个全局色板变量，以及分支选项、快捷菜单和存档槽的专用状态色），画布随即刷新。",
      },
      {
        type: "table",
        headers: ["预设名称", "代表色板", "核心强调色 / 悬停色", "适用题材与风格特点"],
        rows: [
          [
            "**暗黑剧场 (Dark Theater)**",
            "`#14171f` / `#f26d5b` / `#f4f6fb`",
            "强调 `#f26d5b` · 悬停 `#ffb4a8`",
            "悬疑、都市群像、电影感视觉小说。深炭底色配合暖珊瑚强调色，对话框文字高对比易读。",
          ],
          [
            "**暖纸轻小说 (Warm Paper LN)**",
            "`#f5efe6` / `#c45d38` / `#3a2e28`",
            "强调 `#c45d38` · 悬停 `#e88b66`",
            "奇幻、复古、书卷气或慢节奏日常。暖棕与赭石色调温和护眼，非常适合搭配衬线/宋体字体。",
          ],
          [
            "**霓虹赛博 (Cyber Neon)**",
            "`#0d111d` / `#22d3ee` / `#e879f9`",
            "强调 `#22d3ee` · 选中 `#f0abfc`",
            "科幻、赛博朋克、近未来机甲与推理。冷青电光搭配洋红选中态，搭配硬朗无衬线字体效果出众。",
          ],
          [
            "**日系校园 (Daylight Campus)**",
            "`#eef5fc` / `#3b82f6` / `#f59e0b`",
            "强调 `#3b82f6` · 悬停 `#60a5fa`",
            "青春恋爱、校园日常、轻喜剧。明快天空蓝主色配清爽灰蓝默认态，在亮色室外背景上同样清晰。",
          ],
        ],
      },
      { type: "h2", id: "gui-theming-project-colors", text: "三、项目分辨率、窗口策略与 10 个全局颜色变量" },
      { type: "h3", id: "gui-theming-resolution-window", text: "1. 分辨率（gui.init）、窗口策略与 CJK 断行设置" },
      {
        type: "p",
        text: "在 **项目、分辨率与窗口** 卡片中，你可以可视化配置整个工程的基础运行时参数。所有选项均直接映射到官方标准 `gui.*` 与 `config.*` 变量：",
      },
      {
        type: "ul",
        items: [
          "**分辨率 (`gui.init`)**：内置 `1280 × 720 (720p)`、`1920 × 1080 (1080p)`、`1600 × 900 (900p)` 以及 **Custom 自定义宽高**（范围 320×240 至 3840×2160，步进 16px）。现代商业/Steam 发行项目推荐直接选 **1920×1080**，让 2K/4K 显示器下的立绘与中文字体保持锐利；轻量化网页或快速原型可选 **1280×720** 节省贴图体积。",
          "**游戏标题 (`config.name`) 与版本号 (`config.version`)**：同时决定窗口标题栏文字、存档元信息与主菜单右上角/标题区展示；取消勾选 **在主菜单显示标题与版本号 (`gui.show_name`)** 即可隐藏默认文字标题，改用自绘 Logo 背景图。",
          "**关于页文案 (`gui.about`)**：支持多行输入制作人员名单、开源协议或官网链接，导出时自动包装为可本地化的 `_(\"...\")` 字符串。",
          "**对话框策略 (`config.window`)**：`auto`（推荐，有台词时自动弹出对话框，切换场景或纯演出时自动隐藏）、`show`（始终保持对话框可见）、`hide`（默认隐藏，仅在脚本显式 `window show` 时显示）。",
          "**换行规则 (`gui.language`)**：**中文与日文项目强烈建议保持 `unicode`**（或日文严格禁则 `japanese-strict`）。切勿误选 `western`，否则没有空格分隔的长中文句子会被当成单个英文长词而直接冲出对话框右边界。",
        ],
      },
      { type: "h3", id: "gui-theming-ten-colors", text: "2. 全局 10 色板变量完整速查" },
      {
        type: "p",
        text: "Ren'Py 官方 UI 样式体系通过 10 个基础颜色变量统一驱动所有界面文字、按钮、滑块与滚动条状态。在编辑器中每个颜色均提供取色器与 `#rrggbb` 文本输入框双向同步：",
      },
      {
        type: "table",
        headers: ["面板中文名", "Ren'Py 变量名", "控制范围与配色建议"],
        rows: [
          ["主强调色", "`gui.accent_color`", "角色名默认色、分段标题、复选/单选激活态、滑块手柄与进度条填充色。建议选用高辨识度主题主色。"],
          ["台词文字", "`gui.text_color`", "对话框（`say`）与 NVL 正文台词颜色。深色对话框推荐 `#f4f6fb` 或 `#fffaf3`，避免纯白 `#ffffff` 刺眼。"],
          ["界面文字", "`gui.interface_text_color`", "系统设置说明、历史记录、关于页与提示文案的默认前景色。"],
          ["默认态", "`gui.idle_color`", "主菜单导航、快捷按钮、普通文字按钮未被鼠标指中时的颜色。建议略暗于正文，突出当前焦点。"],
          ["小字默认", "`gui.idle_small_color`", "存档槽日期时间、页码、设置页小号说明等次级静态信息色。"],
          ["悬停态", "`gui.hover_color`", "鼠标移到按钮、滑块或菜单项上时的高亮反馈色。通常比主强调色更亮一档。"],
          ["选中态", "`gui.selected_color`", "当前激活的设置项（如已开启全屏、已开启自动播放）与当前所在菜单标签文字色。"],
          ["禁用态", "`gui.insensitive_color`", "不可点击按钮（如无存档时的快速读档、已达顶部时的回退）颜色，建议用低饱和度中性灰。"],
          ["进度条底色", "`gui.muted_color`", "音量滑块空白槽、滚动条轨道及自动重绘 PNG 的半透明底板基色。"],
          ["悬停底色", "`gui.hover_muted_color`", "鼠标悬停在选项按钮、存档槽或滑块槽上时对应的暗色背景高亮基色。"],
        ],
      },
      { type: "h2", id: "gui-theming-typography", text: "四、5 个字体槽、6 组字号滑块与文字描边" },
      {
        type: "p",
        text: "Ren'Py 默认自带的 `DejaVuSans.ttf` 并不包含完整中文汉字字形，因此**导入中文字体几乎是所有中文视觉小说项目的第一步**。在 **字体、字号与文字描边** 分组中，你可以一步完成字体导入、即时预览与描边强化。",
      },
      {
        type: "steps",
        items: [
          {
            title: "一键上传中文字体到 game/fonts/",
            text: "点击分组右上角的 **上传字体（Upload Font）** 按钮，选择本地可商用 `.ttf` 或 `.otf` 字体文件（例如思源黑体、思源宋体、霞鹜文楷或阿里巴巴普惠体）。编辑器会通过本地桥接将其复制到项目的 `game/fonts/` 目录，自动将 `gui.text_font` 与 `gui.interface_text_font` 指向该字体，并通过浏览器 `FontFace` API 立即加载到 16:9 画布中进行实时预览。",
          },
          {
            title: "按场景分配 5 个独立字体槽",
            text: "你可以为不同文本角色混搭字体，例如正文用清爽易读的黑体，角色名和主菜单标题用更有表现力的宋体或手写体：`text_font`（台词正文）、`name_text_font`（角色名框）、`interface_text_font`（菜单与按钮）、`system_font`（系统级弹窗/开发者工具）、`glyph_font`（特殊符号或箭头回退字形）。",
          },
          {
            title: "微调 6 组字号滑块",
            text: "拖动滑块或直接输入像素值调整 `text_size`（12-64px，1080p 常用 30-36px，720p 常用 22-26px）、`name_text_size`（14-72px）、`interface_text_size`（12-64px）、`label_text_size`（12-64px）、`notify_text_size`（10-48px）与 `title_text_size`（20-120px）。",
          },
          {
            title: "开启台词文字描边与投影",
            text: "勾选 **台词文字描边 / 投影**，设置描边宽度 `W`（推荐 1-2px）、描边颜色（通常为深黑或深主题色）以及投影偏移 `X / Y`（例如 `1, 1`）。编辑器会输出标准的 `gui.dialogue_text_outlines = [ (2, \"#000000\", 1, 1) ]`，即使对话框设为高透明磨砂风格，台词在雪地、蓝天等高光立绘背景前依然清晰锐利。",
          },
        ],
      },
      { type: "h2", id: "gui-theming-regenerate-pngs", text: "五、一键重绘 25 张官方 GUI 贴图与安全导出" },
      {
        type: "p",
        text: "许多刚接触 Ren'Py 的作者会遇到一个经典困惑：明明把 `gui.accent_color` 和 `gui.hover_color` 改成了暖橘色或霓虹青，运行游戏后对话框底图、选项框、滑块手柄和勾选框却依然是原厂蓝灰色。原因在于 Ren'Py 官方模板把大量 UI 控件外观做成了静态 PNG 贴图，修改变量并不会自动给旧图重新上色。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-theme-recolor.png",
        alt: "一键主题套色与按配色重绘 25 张 GUI PNG 贴图面板",
        caption: "图 11-2：选好配色方案后，点击「按配色重绘 PNG」即可在本地按当前分辨率重新渲染全部 25 张官方标准贴图，并自动跳过你手动上传过的美术图。",
      },
      {
        type: "p",
        text: "点击 **按配色重绘 PNG（Regenerate Theme PNGs）** 后，编辑器会在浏览器端使用抗锯齿 Canvas 2D，严格按你当前的分辨率（`gui.init`）与 `accent_color` / `hover_color` / `muted_color` / `hover_muted_color` / `idle_color` / `textbox_height` / `choice_button_width` / `slot_button_width` 等实时尺寸参数，一次性重绘并覆盖写入以下 **25 张**标准 Ren'Py UI 贴图到 `game/gui/`：",
      },
      {
        type: "table",
        headers: ["贴图类别", "数量", "覆盖写入的 game/ 相对路径清单"],
        rows: [
          [
            "对话、弹窗与功能条",
            "6 张",
            "`gui/textbox.png`、`gui/namebox.png`、`gui/frame.png`、`gui/skip.png`、`gui/notify.png`、`gui/nvl.png`",
          ],
          [
            "全屏氛围遮罩",
            "3 张",
            "`gui/overlay/main_menu.png`、`gui/overlay/game_menu.png`、`gui/overlay/confirm.png`",
          ],
          [
            "分支选项与存档槽",
            "4 张",
            "`gui/button/choice_idle_background.png`、`gui/button/choice_hover_background.png`、`gui/button/slot_idle_background.png`、`gui/button/slot_hover_background.png`",
          ],
          [
            "复选框与单选框图标",
            "4 张",
            "`gui/button/check_foreground.png`、`gui/button/check_selected_foreground.png`、`gui/button/radio_foreground.png`、`gui/button/radio_selected_foreground.png`",
          ],
          [
            "滑块、滚动条与进度条",
            "8 张",
            "`gui/slider/horizontal_idle_bar.png`、`horizontal_hover_bar.png`、`horizontal_idle_thumb.png`、`horizontal_hover_thumb.png`；`gui/scrollbar/vertical_idle_bar.png`、`vertical_idle_thumb.png`；`gui/bar/left.png`、`gui/bar/right.png`",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "务必保持「保留我手动替换过的贴图」处于勾选状态",
        text: "每当你通过右侧「贴图库」或属性面板的「替换」按钮手动上传一张自制美术图（例如画师精绘的 `gui/textbox.png` 或 `gui/namebox.png`），编辑器会自动将该路径登记到工程的 `customUploadedPaths` 保护清单并打上 `Custom` 标签。勾选 **保留我手动替换过的贴图** 后，再次点击「按配色重绘 PNG」只会重绘其余未自定义的系统控件（如滑块、滚动条、复选框），绝不会误覆写你的精绘素材。",
      },
      { type: "h3", id: "gui-theming-5min-workflow", text: "实战演练：5 分钟完成整套新主题换肤并导出" },
      {
        type: "split",
        actionTitle: "GUI 设计器 5 分钟换肤操作",
        codeTitle: "自动导出的 game/ve_generated/02_ve_gui.rpy（节选）",
        actionText: "点击画布空白处打开「全局主题」，按顺序完成以下 5 步，然后点击右上角 **导出 GUI .rpy**：",
        actionItems: [
          "在 **一键主题套色** 点击 **暗黑剧场 (Dark Theater)**，并微调 `主强调色` 为 `#f26d5b`。",
          "将 **分辨率** 设为 `1920 × 1080`，填写 **游戏标题** 与 **版本号**，确认 **换行规则** 为 `unicode`。",
          "点击 **上传字体** 导入 `NotoSansSC-Regular.otf`，将台词字号调到 `34`，名字字号调到 `42`。",
          "勾选 **台词文字描边 / 投影**，设置 `W=2`、`Color=#000000`、`X=1`、`Y=1`。",
          "保持勾选 **保留我手动替换过的贴图**，点击 **按配色重绘 PNG**，最后点 **导出 GUI .rpy**。",
        ],
        code: `# Generated by Ren'Py Visual Editor (GUI Studio)
# Phase 1: gui.init 与 gui.* 变量优先初始化（在默认 screens.rpy 读取样式前生效）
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
define gui.text_font = "fonts/NotoSansSC-Regular.otf"
define gui.interface_text_font = "fonts/NotoSansSC-Regular.otf"
define gui.text_size = 34
define gui.name_text_size = 42
define gui.language = "unicode"
define gui.dialogue_text_outlines = [ (2, "#000000", 1, 1) ]

# Phase 2: 样式覆盖与 Screen 定义（在 gui.* 变量就绪之后求值）
init offset = -1

# (自定义样式与 navigation / quick_menu / 自定义 Screen 将生成于此阶段)

# Phase 3: config.* / preferences / store 默认值
init offset = 0

define config.name = _("星夜剧场")
define config.version = "1.0"
define config.window = "auto"`,
      },
      {
        type: "callout",
        variant: "info",
        title: "理解三阶段 init offset = -2 / -1 / 0 架构",
        text: "Ren'Py 官方模板的 `gui.rpy` 默认在 `init offset = -2`，而 `screens.rpy` 默认在 `init offset = -1`。视觉编辑器将导出文件 `game/ve_generated/02_ve_gui.rpy` 同样精准拆分为三段：第一段 `init offset = -2` 先覆盖 `gui.init` 与全部 `gui.*` 变量，确保后续所有官方 Screen 读取到的都是你的新数值；第二段 `init offset = -1` 覆盖样式与 `screen` 定义；第三段 `init offset = 0` 写入 `config.*`、`preferences` 与 `default` 开关。你完全不需要手工删除原版 `gui.rpy` 就能安全无冲突覆盖。",
      },
      { type: "h2", id: "gui-theming-faq", text: "六、换肤与字体常见问题" },
      {
        type: "faq",
        items: [
          {
            q: "为什么点击「按配色重绘 PNG」提示需要从 Ren'Py 启动器连接？",
            a: "重绘 PNG 需要把生成的 25 张图片直接写入你硬盘上的 `game/gui/` 目录。浏览器纯离线打开静态页时无法直接写盘，请通过 Ren'Py Launcher 启动「Visual Editor」本地桥接模式后再执行重绘与直接导出。",
          },
          {
            q: "导入中文字体后，在画布里正常，真机运行时仍有部分标点变成小方块怎么办？",
            a: "说明所选字体本身缺少对应生僻字或符号字形。请换用字库覆盖 GB2312/GBK/CJK 扩展区的开源字体（如思源黑体、思源宋体、霞鹜文楷），并在 **符号字体 (`gui.glyph_font`)** 中也指定一份支持完整符号集的字体。",
          },
          {
            q: "把分辨率从 1280×720 切换到 1920×1080 后，之前的贴图变小或发糊了怎么办？",
            a: "切换 `gui.init` 分辨率后，请再点击一次 **按配色重绘 PNG**，编辑器会自动按 1920×1080 比例（1.5 倍缩放）重新生成高分辨率的 `textbox.png`、`choice_*.png` 与 `slot_*.png`；自行绘制的 `main_menu.png` 等大图则建议按 1920×1080 尺寸重新上传替换。",
          },
        ],
      },
    ],
  },
  {
    id: "gui-official-nineslice",
    navTitle: "12. 10 大官方界面与九宫格切图",
    title: "10 大官方界面精调、导航菜单与九宫格 Borders 详解",
    lead: "完成全局换肤只是第一步。要让作品呈现出真正的商业级 UI 质感，还需要针对对话框、主菜单、分支选项、存档网格等 10 大官方界面逐项微调布局，按需增删导航与快捷按钮，并借助可视化九宫格 `Borders(...)` 切图器让自定义边框在任何尺寸下都丝滑不变形。",
    blocks: [
      { type: "h2", id: "gui-official-nineslice-ten-screens", text: "一、10 大官方界面逐项精调全指南" },
      {
        type: "p",
        text: "在 GUI 设计器左栏 **官方界面（Official Screens）** 列表中点击任意界面名称，16:9 画布会立刻渲染该界面的真实结构。搭配中栏顶部的 **四态预览（默认 / 悬停 / 选中 / 禁用）** 与 **盒模型（Box Model）** 按钮，你可以直观检查边界线、文字区域和悬停颜色，并通过拖拽或右侧滑块实时微调。",
      },
      {
        type: "table",
        headers: ["官方界面 ID", "核心可调元素与变量", "实战精调建议"],
        rows: [
          [
            "**对话框 (`say`)**",
            "`textbox_height`、`textbox_yalign`；`name_xpos` / `ypos` / `xalign`、`namebox_width` / `height`、`namebox_tile`；`dialogue_xpos` / `ypos` / `width`、`dialogue_text_xalign`",
            "拖动对话框上边缘可直观增减高度；将 `name_ypos` 设为负值（如 `-46`）即可做出浮在对话框左上角上方的经典独立名牌；`namebox_width` 填 `0` 代表 `None`（按名字长度自动伸缩）。",
          ],
          [
            "**主菜单 (`main_menu`)**",
            "`navigation_xpos`、`navigation_spacing`、`navigation_button_width`；标题 `title_text_size`、`main_menu_text_xalign`、`main_menu_vbox` 的 `xalign`/`yalign`/`xoffset`/`yoffset`、`gui.show_name`",
            "点击右侧导航区可直接增删改排按钮；若背景图右侧已有角色立绘，建议把标题 `main_menu_vbox` 移至左上或左下避让画面焦点。",
          ],
          [
            "**分支选项 (`choice`)**",
            "`choice_vbox.ypos`、`choice_button_width`、`choice_button_height`（0=自动）、`choice_spacing`、`choice_button_text_size`、`choice_button_text_xalign`、`choice_button_tile`、选项默认/悬停文字色",
            "建议打开中栏 **悬停（Hover）** 状态预览，核对悬停文字与 `choice_hover_background.png` 的对比度；长句选项把 `choice_button_height` 保持 `0` 以便自动折行撑高。",
          ],
          [
            "**快捷菜单 (`quick_menu`)**",
            "`default quick_menu`、`quick_text_size`、`quick_button_text_idle_color`、`quick_button_text_selected_color`、停靠位置预设与单项启停开关",
            "支持一键停靠到 **底部居中 / 底部右侧 / 顶部居中 / 顶部右侧**；若想做成垂直贴左或贴右的侧边快捷条，可切入「高级与底层代码 → 样式 / 底层树」将 `quick_menu` 容器改为 `vbox` 并调整 `xalign`。",
          ],
          [
            "**存读档 (`save`)**",
            "`file_slot_cols`、`file_slot_rows`、`slot_button_width`、`slot_button_height`、`slot_spacing`、`page_spacing`、`config.thumbnail_width`、`config.thumbnail_height`、`slot_button_text_size`",
            "默认 `3 × 2` 共 6 格；**务必让 `thumbnail_width : thumbnail_height` 保持 16:9 比例**（如 1080p 下 `384 × 216`，720p 下 `256 × 144`），避免存档截屏被压扁。",
          ],
          [
            "**系统设置 (`preferences`)**",
            "`pref_spacing`、`pref_button_spacing`、`slider_size`、`scrollbar_size`、`bar_size`、`slider_tile` / `scrollbar_tile` / `bar_tile`、`gui.unscrollable`",
            "`gui.unscrollable` 决定列表未超出视口时滚动条的行为：`\"insensitive\"`（变暗占位）、`\"hide\"`（彻底隐藏）或 `None`（常显）。属性栏底部还直连 5 个滑块/选框的九宫格切图按钮。",
          ],
          [
            "**历史记录 (`history`)**",
            "`config.history_length`、`history_height`、`history_spacing`、`history_name_xpos` / `width` / `xalign`、`history_text_xpos` / `width` / `xalign`",
            "最经典排版是左列角色名右对齐（`history_name_xalign = 1.0`），右列台词左对齐（`history_text_xalign = 0.0`），形成工整的中轴线；长剧本可把 `config.history_length` 从 250 提高到 500。",
          ],
          [
            "**确认弹窗 (`confirm`)**",
            "`confirm_button_text_xalign`、`frame_tile`、`gui.frame_borders`（关联 `gui/frame.png`）与背景遮罩 `gui/overlay/confirm.png`",
            "所有「确定退出」「覆盖存档」提示共用 `frame.png` 与 `gui.frame_borders`，调整一次即可统一全游戏弹窗气质。",
          ],
          [
            "**快进 / 通知 (`skip_notify`)**",
            "`skip_ypos`、`notify_ypos`、`notify_text_size`、`gui.skip_frame_borders`、`gui.notify_frame_borders`",
            "如果游戏顶部有自定义 HUD 状态栏，请把 `skip_ypos` 与 `notify_ypos` 适当下移（例如 `72` 到 `110`），避免快进提示条或「已快速存档」通知与 HUD 重叠。",
          ],
          [
            "**NVL 全屏 (`nvl`)**",
            "`nvl_list_length`、`nvl_height`、`nvl_spacing`、`nvl_name_xpos` / `width`、`nvl_text_xpos` / `width`、`nvl_thought_xpos` / `width`、`nvl_button_xpos`、`gui.nvl_borders`",
            "NVL 模式下屏幕同时展示多段历史台词，`nvl_list_length` 控制最多保留条数（通常 6-10 条），适当增大 `nvl_spacing` 与左右边距可大幅提升长文阅读舒适度。",
          ],
        ],
      },
      { type: "h3", id: "gui-official-nineslice-box-model-walkthrough", text: "实战技巧：用盒模型与四态切换精准调优官方界面" },
      {
        type: "steps",
        items: [
          {
            title: "开启盒模型（Box Model）核对边界与内边距",
            text: "点击画布上方工具条的 **盒模型** 按钮，画布上会叠加显示每个官方元素的精确像素框、坐标（`X / Y`）与宽高（`W × H px`）。调整 `say` 界面时，一眼即可看出台词文本区域（`dialogue_width`）是否紧贴屏幕右边，或者名牌框是否与正文首行产生视觉挤压。",
          },
          {
            title: "直接在 16:9 画布上拖拽元素并拉伸边缘",
            text: "选中对话框、名牌框、台词文本、分支选项堆叠或主菜单导航区后，既可以用鼠标拖动位置，也可以拉动元素边缘手柄直接改变 `textbox_height`、`dialogue_width` 或 `choice_button_width`。松手瞬间右侧属性滑块与底层 `gui.*` 变量同步更新。",
          },
          {
            title: "轮流点击四态按钮验收全部交互态",
            text: "切到 **分支选项（Choices）** 与 **存读档（Save / Load）** 时，依次点击顶部的 **默认（Idle）**、**悬停（Hover）**、**选中（Selected）**、**禁用（Disabled）**，确保四种状态下按钮文字与贴图底色均有充足对比度，不存在深字配深底的隐身按钮。",
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-menu-builders", text: "二、可视化导航菜单与快捷菜单构建器" },
      {
        type: "p",
        text: "在传统 Ren'Py 开发中，想给主菜单加一个「CG 画廊」或「成就系统」入口，或者把主菜单从竖排改成横排底部导航，必须手改 `screens.rpy` 里的 `screen navigation()` 与 `screen quick_menu()`。在一体化 GUI 设计器里，这两大官方菜单已升级为完全可视化列表构建器。",
      },
      { type: "h3", id: "gui-official-nineslice-nav-builder", text: "1. 定制主菜单与游戏内导航（screen navigation）" },
      {
        type: "ul",
        items: [
          "**进入方式**：左侧选择 **主菜单（Main Menu）**，再点击画布上的导航按钮组（`main_nav`），右侧属性面板顶部即出现 **主菜单导航按钮 (screen navigation)** 构建器。",
          "**横纵排一键切换**：在 `Layout` 下拉菜单选择 `Vertical (vbox)`（经典竖排侧栏）或 `Horizontal (hbox)`（横向底栏/顶栏），并调整 `yalign` 控制垂直落点。",
          "**精细控制可见范围**：每条按钮提供三种可见模式：`Both`（主菜单与游戏内菜单均显示）、`Main`（仅主菜单显示，编译为 `if main_menu:`）、`Game`（仅游戏暂停菜单显示，编译为 `if not main_menu:`）。",
          "**增删改排与绑定官方 Action**：点击 **+ 添加按钮** 即可插入新入口（如标签填 `CG 画廊`，Action 填 `ShowMenu(\"gallery\")`；或标签填 `成就`，Action 填 `ShowMenu(\"achievements\")`），点 `↑ / ↓` 调整排列顺序，点 `×` 隐藏不需要的按钮（例如单线短篇可直接移除 `Help` 或 `History`）。",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-quick-builder", text: "2. 定制局内快捷条（screen quick_menu）" },
      {
        type: "ul",
        items: [
          "**全局启停**：通过顶部 `default quick_menu = True` 复选框控制游戏开场是否默认显示快捷条（剧情特殊演出中仍可用脚本 `$ quick_menu = False` 临时隐藏）。",
          "**4 组一键停靠位置**：`Position` 下拉提供 `Bottom Center`（底部居中）、`Bottom Right`（底部右侧）、`Top Center`（顶部居中）、`Top Right`（顶部右侧），自动生成对应的 `style quick_menu` `xalign`/`yalign`。",
          "**单项开关与扩展按钮**：内置 `Back`、`History`、`Skip`、`Auto`、`Save`、`Q.Save`、`Q.Load`、`Prefs` 8 个标准按钮，取消左侧复选框即可隐藏某项而不丢失配置；也可以点 **+ 添加按钮** 塞入自定义功能（例如打开好感度界面 `ShowMenu(\"character_profile\")`）。",
        ],
      },
      {
        type: "split",
        actionTitle: "导航菜单与快捷栏可视化配置",
        codeTitle: "编译输出到 02_ve_gui.rpy 的标准 Screen 代码",
        actionText: "在主菜单导航添加「CG 画廊」并切为 `vbox`（`yalign 0.5`），同时在快捷栏将位置设为 `Bottom Right` 并关闭 `Q.Load`：",
        actionItems: [
          "主菜单导航：保留 `Start`（仅 `Main`）、`Save`（仅 `Game`）、`Load`（`Both`），新增 `CG 画廊`（`Both`，Action 为 `ShowMenu(\"gallery\")`）。",
          "快捷菜单：保持 `default quick_menu = True`，`Position` 选 `Bottom Right`，取消勾选 `Q.Load`。",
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
        textbutton _("CG 画廊") action ShowMenu("gallery")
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
      { type: "h2", id: "gui-official-nineslice-artwork-31", text: "三、31 个官方贴图槽位全景（含 presplash.png）" },
      {
        type: "p",
        text: "切换到右侧 **贴图库（Artwork）** 标签页，编辑器把 Ren'Py 官方全部 **31 个**内置界面图片路径按照使用场景划归为 4 大分类。每一张槽位卡片都实时显示当前缩略图、准确路径、一键 **替换** 按钮；凡是支持九宫格拉伸的槽位，还会并排显示 **九宫格** 切图入口。",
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
                headers: ["槽位名称", "game/ 相对路径", "用途与美术规范"],
                rows: [
                  ["主菜单背景", "`gui/main_menu.png`", "进入游戏标题画面时的底图，建议与 `gui.init` 分辨率严格一致（如 1920×1080）。"],
                  ["游戏菜单背景", "`gui/game_menu.png`", "存读档、设置、历史、关于等二级菜单的通用底层背景。"],
                  ["主菜单暗角遮罩", "`gui/overlay/main_menu.png`", "叠在主菜单导航栏背后的渐变暗条，提升左侧按钮文字可读性。"],
                  ["游戏菜单遮罩", "`gui/overlay/game_menu.png`", "叠在二级菜单背景之上的半透明底罩，让存档槽和设置文字清晰突出。"],
                  ["确认框背景遮罩", "`gui/overlay/confirm.png`", "弹出确认对话框时铺满全屏的半透明压暗遮罩。"],
                  ["窗口任务栏图标", "`gui/window_icon.png`", "操作系统任务栏与窗口左上角图标，推荐正方形 PNG（如 256×256）。"],
                  ["启动预载图", "`presplash.png`", "注意它直接位于 `game/presplash.png` 而非 `gui/` 子目录！引擎刚启动尚未进入主菜单时的瞬时闪屏，支持带透明通道的异形 Logo。"],
                ],
              },
            ],
          },
          {
            label: "对话弹窗（6）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名称", "game/ 相对路径", "关联九宫格变量"],
                rows: [
                  ["对话框底图", "`gui/textbox.png`", "（按全宽贴图直接定位，无 Borders）"],
                  ["角色名框", "`gui/namebox.png`", "`gui.namebox_borders` · `gui.namebox_tile`"],
                  ["通用/确认弹窗框", "`gui/frame.png`", "`gui.frame_borders` · `gui.frame_tile`"],
                  ["快进指示框", "`gui/skip.png`", "`gui.skip_frame_borders`"],
                  ["系统通知条", "`gui/notify.png`", "`gui.notify_frame_borders`"],
                  ["NVL 全屏底图", "`gui/nvl.png`", "`gui.nvl_borders`"],
                ],
              },
            ],
          },
          {
            label: "按钮选框（10）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名称", "game/ 相对路径", "关联九宫格变量"],
                rows: [
                  ["选项默认 / 悬停底图", "`gui/button/choice_idle_background.png`、`choice_hover_background.png`", "`gui.choice_button_borders` · `gui.choice_button_tile`"],
                  ["存档槽默认 / 悬停底图", "`gui/button/slot_idle_background.png`、`slot_hover_background.png`", "`gui.slot_button_borders`"],
                  ["通用按钮默认 / 悬停底图", "`gui/button/idle_background.png`、`hover_background.png`", "`gui.button_borders` · `gui.button_tile`"],
                  ["复选框未选 / 选中图标", "`gui/button/check_foreground.png`、`check_selected_foreground.png`", "`gui.check_button_borders`"],
                  ["单选框未选 / 选中图标", "`gui/button/radio_foreground.png`、`radio_selected_foreground.png`", "`gui.radio_button_borders`"],
                ],
              },
            ],
          },
          {
            label: "滑块滚动条（8）",
            blocks: [
              {
                type: "table",
                headers: ["槽位名称", "game/ 相对路径", "关联九宫格变量"],
                rows: [
                  ["滑块默认 / 悬停槽", "`gui/slider/horizontal_idle_bar.png`、`horizontal_hover_bar.png`", "`gui.slider_borders` · `gui.slider_tile`"],
                  ["滑块默认 / 悬停手柄", "`gui/slider/horizontal_idle_thumb.png`、`horizontal_hover_thumb.png`", "（手柄按原像素尺寸绘制）"],
                  ["垂直滚动条轨道 / 滑块", "`gui/scrollbar/vertical_idle_bar.png`、`vertical_idle_thumb.png`", "`gui.vscrollbar_borders` · `gui.scrollbar_tile`"],
                  ["进度条已填充 / 未填充", "`gui/bar/left.png`、`gui/bar/right.png`", "`gui.bar_borders` · `gui.bar_tile`"],
                ],
              },
            ],
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-borders", text: "四、彻底掌握可视化九宫格 Borders(...) 切图器" },
      {
        type: "p",
        text: "当你换上自己绘制的欧式花纹名牌框、像素风选项框或圆角毛玻璃确认框时，如果直接把小图拉成宽横条或高面板，四个圆角会被拉成难看的椭圆，花边线条也会粗细失衡。Ren'Py 用 **九宫格切图对象 `Borders(...)`** 解决这一问题，而视觉编辑器的可视化切图器让你无需盲猜像素坐标。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-nine-slice.png",
        alt: "可视化九宫格 Borders 切图工具与三形态拉伸预览",
        caption: "图 12-1：九宫格 Borders 切图工具。在左侧直接拖动四条切割线锁定四角，按需展开 8 参数自定义内边距与 tile=True 平铺模式，右侧实时校验宽幅横条、竖向面板与紧凑按钮三种极限形态。",
      },
      { type: "h3", id: "gui-official-nineslice-4arg-vs-8arg", text: "1. 4 参数 vs 8 参数 Borders（含负值内边距妙用）" },
      {
        type: "ul",
        items: [
          "**基础 4 参数形式：`Borders(left, top, right, bottom)`**：四个数字分别表示从左、上、右、下边缘向内切入的像素数。切线外侧的 **4 个角块严格锁定 1:1 渲染绝不变形**；上下边缘只做水平拉伸，左右边缘只做垂直拉伸，中心块双向填充。同时，这四个值也会默认当作按钮/窗口内部文字的留白内边距。",
          "**进阶 8 参数形式：`Borders(l, t, r, b, pl, pt, pr, pb)`**：勾选 **启用自定义内边距（8 参数 Borders）** 后展开后四位 `Pad L / Pad T / Pad R / Pad B`。前四位只负责切割保护花边和阴影，后四位独立控制内容文字距离外边缘的真实留白。",
          "**负值内边距的实战场景**：假如你的弹窗底图四周带有 `24px` 宽的半透明外发光阴影与装饰角花，前四位切线必须设为 `32, 32, 32, 32` 才能避免角花变形；但你不希望内部文字也缩进 `32px` 显得太空，甚至希望标题图标略微压到发光边界上。此时启用 8 参数模式，把后四位设为较小的正值（如 `14, 10, 14, 10`）甚至负值（如 `-6, -4, -6, -4`），即可让内容优雅贴合内框而不破坏外围阴影切线。",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-tile-and-preview", text: "2. 平铺模式（tile=True）与三形态压力测试" },
      {
        type: "ul",
        items: [
          "**何时勾选 `tile=True`**：如果边框贴图是 **像素艺术点阵、反复蕾丝花纹、金属铆钉或斜纹装饰**，默认拉伸（`tile=False`）会把图案拉成模糊色带；勾选 **平铺边缘与中心而非拉伸 (`tile=True`)** 后，Ren'Py 会把四条边与中心纹理整齐重复拼贴，保持像素锐利。相反，若边框边缘是平滑渐变或纯色半透明玻璃，请保持取消勾选（`tile=False`）避免出现拼接接缝。",
          "**三形态实时压力测试预览**：切图器右侧同步渲染三种最容易暴露切图破绽的目标尺寸：**宽幅横条（Wide Banner，模拟长分支选项）**、**竖向面板（Tall Panel，模拟菜单侧栏）**、**紧凑按钮（Compact Button，模拟短文本确认键）**。拖动切线时紧盯这三块预览，确保四角圆弧自然、边缘线条粗细一致、文字既不压线也不拥挤，再点击 **应用 Borders**。",
        ],
      },
      {
        type: "split",
        actionTitle: "在九宫格切图器中设置花纹弹窗框",
        codeTitle: "写入 02_ve_gui.rpy 的标准 Borders 代码",
        actionText: "在贴图库中点击 `gui/frame.png` 卡片的 **九宫格** 按钮，完成以下调整并点 **应用 Borders**：",
        actionItems: [
          "拖动四条切线至 `Left=28, Top=28, Right=28, Bottom=28`，刚好包住四角雕花与圆角。",
          "勾选 **启用自定义内边距（8 参数 Borders）**，填入 `Pad L=16, Pad T=12, Pad R=16, Pad B=12` 让弹窗正文更舒展。",
          "勾选 **平铺边缘与中心而非拉伸 (tile=True)**，在右侧三形态预览确认花边无拉伸变形后应用。",
        ],
        code: `init offset = -2

# 前 4 位锁定 28px 雕花四角，后 4 位独立设置文字内边距
define gui.frame_borders = Borders(28, 28, 28, 28, 16, 12, 16, 12)
define gui.frame_tile = True`,
      },
      { type: "h2", id: "gui-official-nineslice-faq", text: "五、官方界面与九宫格常见问题" },
      {
        type: "faq",
        items: [
          {
            q: "为什么拖动九宫格切线时数值被限制在图片宽高的一半以内？",
            a: "这是切图器的安全夹紧保护（`clampNineSliceBorders`）。如果左切线加右切线超过图片总宽，中间可拉伸区域宽度会变成 0 或负数，导致 Ren'Py 渲染异常。若圆角确实非常大，请把原始 PNG 边框图的中心区域画宽一些后再导入。",
          },
          {
            q: "修改了 `screen navigation` 的按钮后，原版 `screens.rpy` 里的旧导航会重复出现吗？",
            a: "不会。导出后的 `game/ve_generated/02_ve_gui.rpy` 在 `init offset = -1` 阶段按字母序后加载，同名 `screen navigation()` 与 `screen quick_menu()` 会自动接管覆盖原版定义。",
          },
          {
            q: "为什么我替换了 `presplash.png` 却在游戏启动时一闪而过甚至没看见？",
            a: "本地 SSD 上小工程加载极快，`presplash.png` 可能只停留几十毫秒。如果希望展示品牌 Logo 动画或停留 2 秒以上的片头，请使用第 10 章介绍的 `splashscreen` 启动标签演出流程。",
          },
        ],
      },
    ],
  },
  {
    id: "gui-custom-screens",
    navTitle: "13. 自由拼装自定义 Screen 实战",
    title: "自由拼装自定义 Screen：6 套模板与 15 种控件实战",
    lead: "除了改造官方界面，养成、RPG、悬疑推理解谜和恋爱模拟游戏往往还需要专属 HUD 状态栏、角色资料好感度卡、多宫格物品栏或章节转场横幅。本章带你用 6 套通过 Lint 校验的模板和 15 种官方控件，在 16:9 画布上自由拼装自定义 Screen，理解流式与自由定位的本质区别，并在剧本中一键调用与真机验收。",
    blocks: [
      { type: "h2", id: "gui-custom-screens-templates", text: "一、从 6 套 Lint 验证模板 10 秒起步" },
      {
        type: "p",
        text: "在 GUI 设计器左栏 **自定义界面（Custom Screens）** 标题右侧点击 **+ 模板新建（+ Template）**，会弹出模板选择器。全部 6 套内置模板均生成 100% 标准且通过 Ren'Py Lint 静态检查的 Screen Language，重复新建同一个模板时编辑器会自动递增命名（例如 `status_hud_2`）避免重名冲突。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-templates.png",
        alt: "自定义界面 6 套内置模板选择器与画布控件拼装",
        caption: "图 13-1：6 套开箱即用的自定义 Screen 模板。从现成容器结构出发，可以大幅减少新手手搭 `frame`、`hbox` 与 `vbox` 嵌套的时间。",
      },
      {
        type: "table",
        headers: ["模板名称", "默认 Screen 名", "模式与层级", "内置结构与跨分辨率自适应策略"],
        rows: [
          [
            "**角色状态栏 HUD**",
            "`status_hud`",
            "非模态 · `zorder 50`",
            "锚定左上角（`xpos 32, ypos 28`），外层卡片框嵌套横向 `hbox`，左侧头像框 + 右侧 `vbox`（角色名、好感/血量 `bar`、能量与金币数值）。适合剧情全程 `show screen` 常驻。",
          ],
          [
            "**角色资料 / 好感度弹窗**",
            "`character_profile`",
            "模态 `modal True` · `zorder 90`",
            "使用 `xalign 0.5, yalign 0.5` 自动居中，无论 720p 还是 1080p 均完美居中不偏移；左侧立绘展示框，右侧角色名、简介、好感等级条、空白占位 `null` 与带 `Return()` 的关闭按钮。",
          ],
          [
            "**多宫格物品栏 / 图鉴**",
            "`inventory_menu`",
            "模态 `modal True` · `zorder 85`",
            "居中大面板 + 顶部标题与返回按钮 `hbox` + 3 列 × 2 行 `grid`（内置 6 个卡片按钮槽），非常适合背包道具、证物收集或 CG 鉴赏页。",
          ],
          [
            "**章节标题 / 地点横幅**",
            "`chapter_banner`",
            "非模态 · `zorder 70`",
            "屏幕正中（`xalign 0.5, yalign 0.5`）三段居中纵排：章节编号标签 + 大号主标题 + 日期天气副标题，适合搭配 `pause` 与 `dissolve` 做新章开场。",
          ],
          [
            "**底部快捷功能栏**",
            "`action_dock`",
            "非模态 · `zorder 60`",
            "采用 `xalign 0.5, yalign 0.96` 悬浮贴合底边，内置 `Map`、`Bag`、`Bond`、`Menu` 四个横向快捷入口按钮，跨分辨率自动保持底部居中。",
          ],
          [
            "**空白画布**",
            "`custom_screen`",
            "非模态 · `zorder 50`",
            "完全干净的空界面，适合从零自由摆放图片按钮、地图热点或特殊小游戏面板。",
          ],
        ],
      },
      { type: "h2", id: "gui-custom-screens-widgets", text: "二、15 种官方 Ren'Py 控件完整速查" },
      {
        type: "p",
        text: "选中任意自定义界面后，16:9 画布上方会切换为控件工具栏：10 个高频控件直接平铺展示，其余 5 个进阶控件收纳在 **更多 ▾（More）** 下拉菜单中。选中一个容器再点击工具栏控件，新控件会自动作为子元素插入该容器；未选中容器时则直接插入界面根层级。",
      },
      {
        type: "table",
        headers: ["分类", "控件类型", "工具栏名称", "核心属性与典型用途"],
        rows: [
          ["布局容器", "`frame`", "卡片框 (Frame)", "带背景图/半透明纯色与 `padding` 内边距的通用视觉面板，弹窗与 HUD 最常用外壳。"],
          ["布局容器", "`window`", "窗口容器 (Window)", "类似 `frame`，语义上表示对话或浮层窗口容器，位于「更多 ▾」菜单中。"],
          ["布局容器", "`vbox`", "纵排 (VBox)", "纵向流式容器，按 `spacing` 自动垂直堆叠子控件。"],
          ["布局容器", "`hbox`", "横排 (HBox)", "横向流式容器，按 `spacing` 自动水平并排子控件。"],
          ["布局容器", "`grid`", "网格 (Grid)", "等分行列网格容器，可在右侧设置 **列数 (`gridColumns`)** 与 **行数 (`gridRows`)**，适合背包/CG 墙。"],
          ["布局容器", "`fixed`", "自由容器 (Fixed)", "自由定位画布区域，子元素可按独立 `xpos`/`ypos` 自由重叠叠放，位于「更多 ▾」。"],
          ["布局容器", "`viewport`", "滚动视口 (Viewport)", "固定尺寸的可滚动区域，默认开启 `scrollbars \"vertical\"` 与 `mousewheel True`，适合长文本图鉴或超多物品栏，位于「更多 ▾」。"],
          ["内容控件", "`text`", "文本 (Text)", "显示静态多语言文案 `_(\"...\")` 或勾选「按 Ren'Py 表达式解析」动态插值变量（如 `\"体力：[energy]/100\"`）。"],
          ["交互控件", "`textbutton`", "按钮 (Button)", "带背景、内边距和文字的可点击按钮，右侧直接绑定点击 `Action`。"],
          ["交互控件", "`imagebutton`", "图按钮 (ImgBtn)", "用默认图 (`idle`) 与悬停图 (`hover`) 构成的图片按钮，适合大地图地点图标与精美美术按钮。"],
          ["内容控件", "`add`", "图片 (Image)", "直接放置 `game/` 中的任意 PNG/WebP 贴图、角色头像或装饰花边，支持下拉选择项目图片。"],
          ["数值控件", "`bar`", "进度条 (Bar)", "水平血条/好感条/经验条，支持 `StaticValue(78, 100)` 或绑定真实变量的 `AnimatedValue(...)`。"],
          ["数值控件", "`vbar`", "纵向条 (VBar)", "垂直方向进度条（如蓄力槽、体温计、好感竖条），位于「更多 ▾」。"],
          ["交互控件", "`input`", "输入框 (Input)", "让玩家输入自定义主角姓名或密码锁，支持限制最大字符长度 `length`。"],
          ["排版辅助", "`null`", "空白占位 (Spacer)", "不可见的固定 `width`/`height` 弹性留白块，用于在 `vbox`/`hbox` 中撑开间距，位于「更多 ▾」。"],
        ],
      },
      { type: "h2", id: "gui-custom-screens-flow-vs-free", text: "三、新手必懂：流式容器 vs 自由定位与 <= 1px 对齐机制" },
      {
        type: "p",
        text: "在视觉编辑器拼装自定义界面时，**区分「流式排布」与「自由定位」是最关键的概念**。理解这一机制后，你既能享受自动整齐排版的效率，又能精准把任何元素摆到像素级目标位置。",
      },
      {
        type: "ul",
        items: [
          "**流式容器（`vbox` / `hbox` / `grid`）保护机制**：当一个按钮或文本位于 `vbox`、`hbox` 或 `grid` 内部且未手写 `xpos`/`ypos` 时，右侧属性面板顶部会亮出 **「流式排布中（位于 xxx 内）」** 徽章，同时 `X (xpos)` 与 `Y (ypos)` 输入框处于自动托管状态。此时直接拖动该控件不会强行塞入绝对坐标破坏整行排版，而是提示你通过 **上移 ↑ / 下移 ↓** 调整它在容器中的顺序。",
          "**一键双向切换自由定位**：若你确实想把容器里的某个子元素拉出来自由微调，点击属性栏或右键菜单中的 **「转为自由定位」（Switch to Free Position）** 即可将其锁定为当前视觉坐标并允许自由拖放；想恢复自动对齐时，再点击 **「回归流式排布」（Back to Flow Layout）** 即可一键清零绝对坐标回到流式队列。",
          "**拖拽自动剥离冲突对齐属性，实现 <= 1px 真机一致**：很多模板根卡片最初带有 `xalign 0.5` 和 `yalign 0.5`（居中对齐）。在 Ren'Py 里，如果同时保留 `xalign 0.5` 又写入 `xpos 200`，锚点偏移会让真机渲染位置与画布严重错位！因此每当你在画布上拖动自由定位控件时，编辑器会先读取其当前真实渲染像素，再自动剥离全部冲突属性（`xalign`、`yalign`、`align`、`xanchor`、`yanchor`、`anchor`、`pos`、`xcenter`、`ycenter`、`xoffset`、`yoffset`、`offset`），只写入干净的整数 `xpos` / `ypos`，让画布位置与 `renpy.exe` 真实运行画面保持 `<= 1px` 一致。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "保持居中弹窗自适应的小技巧",
        text: "像角色资料卡或物品栏这类需要居中显示的弹窗，如果不想把 `xalign 0.5 / yalign 0.5` 变成固定像素 `xpos/ypos`，请直接调整右侧属性面板里的 **宽度 (`xsize`)** 和 **高度 (`ysize`)**，而不要在画布上拖移外层根卡片。这样弹窗既能改变尺寸，又能继续在不同分辨率下保持绝对居中。",
      },
      { type: "h2", id: "gui-custom-screens-editing-actions", text: "四、画布高效交互、点击行为构建器与快捷键" },
      { type: "h3", id: "gui-custom-screens-canvas-ux", text: "1. 原地改字、磁吸参考线与 4 种顺手删除方式" },
      {
        type: "ul",
        items: [
          "**双击原地改字**：在 16:9 画布上直接 **双击** 任意 `text` 或 `textbutton`，文字区会立刻变成输入框，输入完毕按 [[Enter]] 提交、按 [[Esc]] 取消，自动保留本地化 `_(\"...\")` 格式或表达式模式。",
          "**磁吸（Snap）中心参考线**：保持画布顶部 **磁吸** 开关开启后，拖拽自由定位控件接近画布水平中线或垂直中线 `±10px` 范围内会自动吸附并亮出醒目引导线；其余位置默认按 `4px` 像素栅格吸附，轻松对齐整齐边线。",
          "**4 种控件删除途径**：① 选中控件后直接按键盘 [[Delete]] 或 [[Backspace]]；② 点击选中框顶部悬浮操作条里的红色删除按钮；③ 在画布控件或左栏图层树上点击鼠标右键，选择 **删除此控件**；④ 点击右侧属性面板底部的红色 **删除此控件 (Del)** 按钮。",
          "**独立撤销重做与快速复制**：每个自定义 Screen 都维护独立历史栈，随时按 [[Ctrl+Z]] 撤销、[[Ctrl+Y]] 重做；选中任意控件（哪怕是嵌套多层子控件的整个卡片容器）按 [[Ctrl+D]] 即可一键深拷贝一份副本。",
        ],
      },
      { type: "h3", id: "gui-custom-screens-actions", text: "2. 可视化点击行为（Action）构建器" },
      {
        type: "p",
        text: "选中 `textbutton` 或 `imagebutton` 后，在右侧 **点击行为 (Action)** 分组中选择动作类型并填写参数即可生成标准 Ren'Py 交互逻辑；需要调用多个联动动作或 `Show`/`Hide`/`Notify` 时，切换到 **自定义表达式（Raw Action）** 即可直接输入任意官方 Action 或列表：",
      },
      {
        type: "table",
        headers: ["动作类型 / 写法", "参数示例", "生成效果与典型用途"],
        rows: [
          ["**关闭 / 返回 `Return()`**", "（无需参数，也可填返回值）", "关闭通过 `call screen` 呼出的模态弹窗并把流程交还剧本。"],
          ["**打开菜单 `ShowMenu`**", "`\"preferences\"` / `\"save\"`", "切入系统设置、存读档或自定义菜单界面。"],
          ["**跳转标签 `Jump`**", "`\"chapter_2\"`", "点击后立即跳转到指定剧情 `label`（适合大地图选关按钮）。"],
          ["**设置变量 `SetVariable`**", "`\"affection\", affection + 10`", "直接修改剧情变量数值或字符串状态。"],
          ["**切换开关 `ToggleVariable`**", "`\"show_hints\"`", "在 `True` 与 `False` 之间切换布尔开关。"],
          ["**调用函数 `Function`**", "`renpy.notify, \"已领取奖励\"`", "执行任意 Python 函数，默认模板常用于快速弹出系统提示条。"],
          ["**自定义表达式（Raw Action）**", "`Show(\"character_profile\")` / `Hide(\"status_hud\")` / `Notify(\"获得钥匙\")`", "在下拉选 **自定义表达式…** 后自由编写 `Show(\"...\")`、`Hide(\"...\")`、`Notify(\"...\")` 或组合列表 `[SetVariable(\"gold\", gold - 50), Notify(\"购买成功\"), Hide(\"shop_panel\")]`。"],
        ],
      },
      { type: "h2", id: "gui-custom-screens-preview-story", text: "五、真机实时预览与在剧本中调用自定义界面" },
      {
        type: "p",
        text: "做好自定义 Screen 后，建议立刻走完「**真机预览验收 → 导出 GUI .rpy → 主工作台 Screen 节点调用**」的完整闭环，确保界面既美观又与剧情变量正确联动。",
      },
      {
        type: "steps",
        items: [
          {
            title: "绑定真实剧情变量（以好感度为例）",
            text: "在 `status_hud` 模板中，选中 `Affection Bar` 进度条，把右侧 **数值绑定 (Value)** 从演示用的 `StaticValue(78, 100)` 改为 `StaticValue(affection, 100)`（若希望数值变化带平滑动画则填 `AnimatedValue(value=affection, range=100, delay=0.4)`）；再双击数值文本，勾选 **按 Ren'Py 表达式解析** 并填入 `_(\"好感度：[affection]/100   金币：[gold]\")`。",
          },
          {
            title: "点击「真机预览界面」直接用 renpy.exe 验收",
            text: "点击 GUI 设计器右上角的 **真机预览界面（Preview in Ren'Py）**。编辑器会自动生成临时入口标签 `_ve_gui_preview` 并启动真实 `renpy.exe` 直接执行 `call screen <你的界面名>`（如果是 10 大官方界面，则自动构造真实对话、分支菜单或确认框上下文）。你可以直接在真机窗口里测试按钮悬停、字体清晰度与点击响应。",
          },
          {
            title: "点击「导出 GUI .rpy」写入工程",
            text: "验收无误后点击 **导出 GUI .rpy**，编辑器会将所有全局主题、官方界面修改与自定义 Screen 一并写入 `game/ve_generated/02_ve_gui.rpy`（你也可以展开右侧属性栏底部的 **Ren'Py Screen 代码** 折叠块随时查看实时编译源码）。",
          },
          {
            title: "在主工作台通过 Screen 节点呼出与隐藏",
            text: "切换回主工作台节点画布，添加 **界面（Screen）** 节点：常驻型 HUD（如 `status_hud`、`action_dock`）选择 **显示界面 (`show screen`)**，剧情会继续往下推进，需要收起时再放一个 **隐藏界面 (`hide screen`)**；阻塞型弹窗（如 `character_profile`、`inventory_menu`）选择 **调用界面 (`call screen`)**，剧情会暂停等待玩家点完带 `Return()` 的关闭按钮后自动继续。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "新建角色资料弹窗并在剧情中联调调用",
        codeTitle: "02_ve_gui.rpy 定义 + 01_ve_story.rpy 剧情调用",
        actionText: "在 GUI 设计器用模板新建 `character_profile` 并导出，然后在主工作台用 `Screen` 节点先展示常驻 HUD，再在关键节点弹出资料卡：",
        actionItems: [
          "GUI 设计器：新建 `character_profile` 弹窗与 `status_hud` 状态栏，将进度条绑定至 `affection` 变量，确认关闭按钮 Action 为 `Return()`。",
          "GUI 设计器：点 **真机预览界面** 实测无误后，点 **导出 GUI .rpy**。",
          "主工作台：在开场添加 `Screen (show)` 节点填 `status_hud`，在对话后添加 `Screen (call)` 节点填 `character_profile`，切场前用 `Screen (hide)` 收起 `status_hud`。",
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
                text _("学生会副会长，热爱观星与古典推理小说。") xsize 480 size 21 color "#e2e8f0"
                text _("当前好感度：[affection] / 100") size 20 color "#94a3b8"
                bar value StaticValue(affection, 100) xsize 440 ysize 22
                null height 24
                textbutton _("关闭") action Return() padding (28, 10) background "#263248f0"

# === game/ve_generated/01_ve_story.rpy (剧本调用片段) ===
label start:
    $ affection = 82
    show screen status_hud
    e "左上角现在已经常驻显示我们的状态栏了，接下来查看一下角色资料卡吧。"
    call screen character_profile
    e "资料卡关闭后，剧情会从这里无缝继续。"
    hide screen status_hud
    return`,
      },
      { type: "h2", id: "gui-custom-screens-faq", text: "六、自定义 Screen 实战常见问题" },
      {
        type: "faq",
        items: [
          {
            q: "`show screen` 和 `call screen` 到底该怎么选？",
            a: "记住一条黄金法则：**不影响玩家继续点对话框读剧情的悬浮层（状态栏 HUD、章节横幅、底部快捷栏）用 `show screen`**，不用时记得 `hide screen`；**需要暂停剧情等玩家操作完才继续的模态弹窗（角色资料卡、物品栏、密码输入、小游戏）用 `call screen`**，并确保界面内至少有一个按钮绑定了 `Return()`。",
          },
          {
            q: "打开自己做的 `modal True` 弹窗后点哪里都关不掉，整个游戏卡住了怎么办？",
            a: "当 Screen 开启 `modal True` 时，它会拦截底层对话框的点击。如果你删掉了默认的关闭按钮，玩家就无法退出该界面。请务必在模态界面里保留至少一个 `action Return()` 的关闭按钮，或者给 `show screen` 呼出的非模态弹窗绑上 `action Hide(\"界面名\")`。",
          },
          {
            q: "在 `status_hud` 里用 `StaticValue(affection, 100)` 报错提示 `NameError: name 'affection' is not defined` 怎么解决？",
            a: "请先在主工作台的 **变量管理** 面板中声明 `default affection = 0`（详见第 6 章）。由于 `default` 会在新游戏和旧存档读档时自动补齐初始值，能彻底避免界面渲染读取变量时抛出 `NameError`。",
          },
        ],
      },
    ],
  }
);
