window.MANUAL_CHAPTERS["zh-CN"].push(
  {
    id: "export-i18n",
    navTitle: "14. 导出架构、手写共存与多语发布",
    title: "导出文件架构、手写 .rpy 共存与多语言本地化",
    lead: "Ren'Py Visual Editor 坚持可视化优先、代码原生（Visual-First, Code-Native）原则：所有画布节点、舞台演出与 GUI 界面都会无锁编译为干净的标准 Ren'Py 8.5.2 `.rpy` 脚本。本章拆解多文件导出架构、三阶段 `init offset` 加载机制、与手写 `.rpy` / Python 模块的混合协作规范，以及多语言翻译发布全流程。",
    blocks: [
      {
        type: "h2",
        id: "export-i18n-multifile-anatomy",
        text: "多文件导出架构全解（game/ve_generated/）",
      },
      {
        type: "p",
        text: "从 v0.7 起，Visual Editor 默认采用**多文件隔离导出架构**。你的可视化工程状态唯一保存在项目根目录的 `visual_editor/project.json`（Schema v2）中；当你点击顶栏 **导出 .rpy**、**检查脚本** 或 **试玩** 时，编辑器会将全部剧本与界面编译输出到受管目录 `game/ve_generated/`，并通过数字前缀精确控制 Ren'Py 的脚本扫描与初始化顺序。",
      },
      {
        type: "table",
        headers: ["生成文件路径", "核心职责与包含内容", "推荐用途与协作价值"],
        rows: [
          [
            "`game/ve_generated/00_ve_settings.rpy`",
            "项目全局 `default` 变量、跨周目 `default persistent.*` 变量、基础工程设置、音频与键位映射配置。",
            "集中声明全局状态，保证所有后续脚本与手写模块都能安全读取变量默认值。",
          ],
          [
            "`game/ve_generated/01_ve_definitions.rpy`",
            "`image` / `layeredimage` / `Live2D` 图像定义、`define` 角色（含 `kind=nvl`、`kind=bubble`、`retain=True`）、可复用 `transform` 动画、音频宏与成就注册。",
            "统一管理全项目的角色、美术和动效资产，结构清晰易读。",
          ],
          [
            "`game/ve_generated/02_ve_gui.rpy`",
            "统一 GUI 设计器导出的 `gui.init`、配色字号变量、自定义 `style`、10 大官方界面与自定义 `screen`、光标、着色器、音乐室与画廊。",
            "按 `init offset = -2 / -1 / 0` 严格分段，既覆盖主题样式又不破坏原生工程结构。",
          ],
          [
            "`game/ve_generated/10_ve_story_start.rpy`",
            "主入口 `label start:` 剧情图编译结果（若启用了开屏演出，还会独立输出 `10_ve_story_splashscreen.rpy`）。",
            "游戏主线入口脚本，每条节点语句前自动附带 `# @ve:node=...` 锚点供 Lint 精确定位。",
          ],
          [
            "`game/ve_generated/10_ve_story_<label>.rpy`",
            "每一个子标签图按标签名单独导出一个文件（例如 `10_ve_story_chapter_2.rpy`、`10_ve_story_ending_true.rpy`）。",
            "按章节与结局物理拆分，Git 提交 diff 极小，团队多人分章编辑几乎不冲突。",
          ],
          [
            "`game/ve_generated/.ve_manifest.json`",
            "受管文件清单元数据（记录 `schemaVersion: 2`、`layout: \"multi_file\"` 以及本次生成的所有受管相对路径）。",
            "供本地桥接服务执行增量比对与陈旧文件自动清理，避免残留失效脚本。",
          ],
        ],
      },
      {
        type: "h3",
        id: "export-i18n-stale-cleanup",
        text: "重命名或删除标签后的陈旧文件自动清理",
      },
      {
        type: "p",
        text: "在纯手写 Ren'Py 项目中，删除或重命名脚本文件后如果忘了顺手删掉对应的 `.rpyc` 编译缓存，引擎启动时常会出现幽灵标签重复定义或旧剧情仍在执行的怪异现象。Visual Editor 通过 `.ve_manifest.json` 彻底根除了这一隐患：",
      },
      {
        type: "ul",
        items: [
          "**自动计算差集清理**：每次多文件导出时，桥接服务都会读取上次写入的 `.ve_manifest.json`，将不再存在于本次导出列表中的受管 `.rpy` 文件及其同名 `.rpyc` 缓存一并安全删除。",
          "**严格限定边界**：自动清理仅作用于 `.ve_manifest.json` 登记过且位于 `game/ve_generated/` 目录内的受管文件，绝不会误触你在 `game/` 根目录或自定义子目录编写的手写脚本。",
          "**旧版单文件平滑迁移**：如果旧项目之前使用单文件 `game/generated_visual_editor.rpy`，首次切换至多文件导出时，系统会先在 `visual_editor/backups/layout_switch_*` 下自动备份旧文件，再移除旧单文件与 `.rpyc`，杜绝标签重名冲突。",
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
        title: "切勿直接手动修改 game/ve_generated/ 内的文件",
        text: "`game/ve_generated/` 是纯粹的编译产物目录。下一次你在 Visual Editor 中点击 **导出 .rpy**、**检查脚本** 或 **试玩** 时，该目录下的受管文件会被 `visual_editor/project.json` 重新生成覆盖。任何需要手写维护的脚本或 Python 代码，请一律放在 `game/ve_generated/` 外部。",
      },
      {
        type: "h2",
        id: "export-i18n-init-offset",
        text: "深入 02_ve_gui.rpy：为什么 init offset = -2 / -1 / 0 至关重要？",
      },
      {
        type: "p",
        text: "Ren'Py 在游戏启动时会按 `init` 优先级从小到大依次执行初始化语句。官方默认模板中，`game/gui.rpy` 运行在 `init offset = -2`，`game/screens.rpy` 运行在 `init offset = -1`，而常规 `config.*` 和游戏脚本运行在 `init offset = 0`。如果可视化导出器把 `define gui.accent_color` 留在 `0` 阶段，那么在 `-1` 阶段就已经求值完毕的 `style` 和 `screen` 就完全读不到你修改的新配色。",
      },
      {
        type: "p",
        text: "为此，Visual Editor v1.0 导出 `02_ve_gui.rpy` 时，严格按照 Ren'Py 引擎初始化时序自动拆分为三个阶段：",
      },
      {
        type: "table",
        headers: ["初始化阶段", "导出的核心语句", "为什么必须在这一阶段执行"],
        rows: [
          [
            "`init offset = -2`",
            "`gui.init(width, height)`（带分辨率变化守卫）、全部 `define gui.*` 配色/字号/尺寸/边框变量、`gui.preference(...)`。",
            "保证在原版 `screens.rpy` 与可视化样式（`-1` 阶段）求值之前，所有主题色、字体、九宫格边距与画布基准分辨率均已生效。",
          ],
          [
            "`init offset = -1`",
            "全部自定义 `style` 声明，以及 10 大官方界面覆盖与你在 GUI 设计器制作的自定义 `screen`。",
            "此时 `-2` 阶段的 `gui.*` 变量已全部就绪，Screen Language 能直接引用最新的颜色、字号与 `Borders(...)` 参数。",
          ],
          [
            "`init offset = 0`",
            "`config.*`、`preferences.*`、自定义 `store` 默认值、Python UI 辅助类（`Action` / `BarValue` / `InputValue` / `Displayable`）、鼠标光标、自定义着色器、音乐室与画廊。",
            "运行在界面注册完成之后、游戏主循环启动之前，确保自定义 Python 类、滤镜和扩展系统可以安全访问已初始化的 GUI 资源。",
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
        text: "零 Lint 警告的界面代码规范设计",
      },
      {
        type: "p",
        text: "Ren'Py 8.5.2 的 `lint` 对界面语法检查非常严格。Visual Editor 在底层代码生成器中内置了三项静默护栏，确保你导出的 `02_ve_gui.rpy` 原生通过严格检查：",
      },
      {
        type: "ul",
        items: [
          "**未接管旧版 GUI 时保留原版 `screen confirm`**：当你仅调整主题配色或新增自定义 HUD，而保留了工程原有的 `game/screens.rpy` 时，编辑器不会强行生成重复的 `screen confirm`，避免覆盖原版退出/覆盖存档确认框；只有在执行了 **接管旧版 GUI 文件（Take Over Legacy GUI Files）** 且工程内尚无 `confirm` 或 `yesno_prompt` 时，才会自动补全一份标准兜底确认界面。",
          "**严格输出无引号的 `tag menu`**：Ren'Py Screen Language 要求 `tag` 后的名称必须是裸标识符（如 `tag menu`），若误加引号写成 `tag \"menu\"` 会引发解析异常。导出器会自动剥离误填引号并清洗非法字符。",
          "**所有 Screen 统一带括号签名 `screen foo():`**：新版 Ren'Py `lint` 会对省略括号的旧写法 `screen status_hud:` 发出缺少参数列表的警告。Visual Editor 导出的每一个无参或带参界面都规范输出 `screen status_hud():`，真正实现零警告编译。",
        ],
      },
      {
        type: "h2",
        id: "export-i18n-coexistence",
        text: "与手写 .rpy 脚本及 Python 模块优雅共存",
      },
      {
        type: "p",
        text: "对于中大型商业项目，最高效的研发模式往往是**可视化与手写代码混合开发**：80% 的日常对话、支线分歧、立绘调度、ATL 镜头演出与常用 UI 交由 Visual Editor 高效完成；而高度定制的养成日程表、回合制战斗、小游戏或第三方 Python 库，则写在独立的手写 `.rpy` 文件中，两者共享同一个 Ren'Py Store，无需任何桥接插件即可无缝互通。",
      },
      {
        type: "ul",
        items: [
          "**物理目录隔离约定**：建议将所有手写脚本统一命名为 `game/custom_*.rpy`（例如 `game/custom_shop.rpy`、`game/custom_battle.rpy`）或放入 `game/custom/` 目录，彻底避开 `game/ve_generated/`。",
          "**可视化节点调用手写逻辑**：在节点画布中，**Jump** / **Call** 节点可以直接填写手写脚本里的 `label` 名（如 `custom_shop_loop`）；**Screen** 节点可以直接 `show screen` 或 `call screen` 你手写的界面；**Python** 节点可直接调用手写 `init python:` 里定义的函数与类。",
          "**手写脚本回调可视化剧情与变量**：在可视化 **变量面板** 中声明的 `default gold = 100` 和 `default persistent.saw_showcase_ending = False` 都是原生 Ren'Py 变量，手写 `.rpy` 可直接读取、修改，也可以在逻辑结束时 `return` 返回可视化节点链，或直接 `jump ending_rich` 进入可视化结局图。",
        ],
      },
      {
        type: "split",
        actionTitle: "可视化工作台操作（主线剧情）",
        codeTitle: "手写 game/custom_shop.rpy 与生成的剧本协作",
        actionText: "以制作一个由手写逻辑驱动的道具商店为例，在 Visual Editor 中只需配置 4 步即可与手写模块闭环联动：",
        actionItems: [
          "在左侧 **变量** 面板新增普通变量 `gold = 120` 与持久化变量 `persistent.unlocked_vip = False`（导出到 `00_ve_settings.rpy`）。",
          "在 `start` 标签中拖入 **Screen** 节点显示 `status_hud`，随后接入 **Call** 节点，目标标签填写手写标签 `custom_shop_loop`。",
          "在 Call 节点之后连接 **Condition（条件分支）** 节点，分支条件填写 `gold >= 50 and persistent.unlocked_vip`。",
          "将满足条件的出口连向可视化子标签 `vip_afterparty`，不满足的出口连向常规对话节点。",
        ],
        code: `# === 手写文件：game/custom_shop.rpy ===
init python:
    def apply_vip_discount(price):
        return int(price * 0.8) if persistent.unlocked_vip else price

label custom_shop_loop:
    # 直接读取并修改可视化变量面板定义的 gold 与 persistent.*
    $ cost = apply_vip_discount(60)
    menu:
        "购买纪念徽章（花费 [cost] 金币，当前余额 [gold]）" if gold >= cost:
            $ gold -= cost
            $ persistent.unlocked_vip = True
            "店主" "感谢惠顾，你已成为 VIP 会员！"
        "暂时离开商店":
            pass
    # 返回到可视化画布中 Call 节点的下一个节点
    return

# === 自动生成：game/ve_generated/10_ve_story_start.rpy ===
label start:
    # @ve:node=label_start:n_hud
    show screen status_hud
    # @ve:node=label_start:n_call_shop
    call custom_shop_loop
    # @ve:node=label_start:n_branch
    if gold >= 50 and persistent.unlocked_vip:
        jump vip_afterparty
    else:
        e "下次攒够金币再来逛逛吧。"`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "进阶技巧：接管已有手写文件的单个标签体（Managed Label Body）",
        text: "如果你正在维护一份庞大的手写老项目，不希望把某些标签拆出到 `game/ve_generated/`，也可以在导入已有标签后使用 **接管标签体** 功能。编辑器会先备份原文件，再在目标 `label` 内部插入成对的受管注释标记，每次导出仅刷新标记区间内的剧情代码，标签外部的手写注释与结构原封不动保留。",
      },
      {
        type: "h2",
        id: "export-i18n-localization",
        text: "多语言本地化与多语版本发布（Generate Translations）",
      },
      {
        type: "p",
        text: "准备面向 Steam、itch.io 或全球玩家发行中文、英文、日文等多语言版本时，Visual Editor 已经为你提前铺平了 Ren'Py 官方本地化管线。Ren'Py 的翻译系统分为**剧情对话翻译**（引擎自动按语句扫描）与**界面/字符串翻译**（必须使用 `_(\"...\")` 标记）两类。",
      },
      {
        type: "h3",
        id: "export-i18n-auto-wrap",
        text: "编辑器自动为你完成的 _(\"...\") 翻译包装",
      },
      {
        type: "ul",
        items: [
          "**非动态角色显示名自动包装**：在 **角色面板** 创建角色时，只要未勾选 `dynamic=True`，导出到 `01_ve_definitions.rpy` 的定义会自动生成 `define e = Character(_(\"Eileen\"), ...)`。译者只需在 `strings.rpy` 中翻译一次角色名，全游戏对话框、历史记录与气泡中的姓名栏都会同步切换。",
          "**动态角色名智能豁免**：当你为可由玩家自定义名字的主角勾选 `dynamic=True` 时，角色名字段存放的是 Python 变量名（如 `\"player_name\"`），导出器会自动去掉 `_()` 包装，防止错误翻译变量标识。",
          "**文本输入提示自动包装**：**Input（玩家输入）** 节点导出的 `renpy.input(_(\"请输入主角名字：\"), ...)` 会自动包裹 `_()`，进入字符串翻译表。",
          "**GUI 按钮与自定义 Screen 文本**：GUI 设计器内置模板与按钮文本同样默认生成 `_(\"...\")` 格式，配合多语言字体切换即可一键本地化全套菜单。",
        ],
      },
      {
        type: "h3",
        id: "export-i18n-workflow",
        text: "从导出到多语切换测试的 5 步实战流程",
      },
      {
        type: "steps",
        items: [
          {
            title: "完成剧本导出并通过 Lint 零错误检查",
            text: "在 Visual Editor 顶栏点击 **导出 .rpy**，随后点击 **检查脚本** 确保当前多文件脚本没有语法或引用错误。只有可正常编译的脚本才能完整抽取翻译条目。",
          },
          {
            title: "在 Ren'Py 启动器执行 Generate Translations",
            text: "返回 Ren'Py 启动器，选中你的项目，点击右侧操作栏的 **生成翻译文件（Generate Translations）**。输入目标语言目录名（例如 `english`、`japanese`、`tchinese`），勾选 **为翻译生成空字符串**，点击确认生成。",
          },
          {
            title: "填写 game/tl/<language>/ 下的翻译脚本",
            text: "打开 `game/tl/english/ve_generated/` 目录，你会发现每个章节的 `10_ve_story_*.rpy` 都已按原目录结构镜像生成。逐条填写双引号内的译文；角色名、输入框提示与菜单按钮则集中在 `game/tl/english/common.rpy` 或新建的 `strings.rpy` 中统一翻译。",
          },
          {
            title: "配置多语切换按钮与支持该语种的字体",
            text: "在 GUI 设计器（或 `screens.rpy` 的 `preferences` 界面）添加语言切换按钮，绑定标准动作 `Language(None)`（恢复源语言）与 `Language(\"english\")`。若目标语种包含中日韩文字，可在对应语言的 `translate <lang> style default:` 块中指定专属字体。",
          },
          {
            title: "真机切换验证与文本溢出检查",
            text: "启动游戏打开设置页切换语言，重点核查长句英文在对话框和选项按钮内是否换行正常、角色姓名与 `renpy.input` 弹窗是否已完整替换，且译文中的 `[变量]` 插值与 `{color}` 标签均完好无损。",
          },
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 示例 1：game/tl/english/ve_generated/10_ve_story_start.rpy（剧情对白翻译）
translate english start_a1b2c3d4:
    # e "欢迎来到天台，准备好开始今天的排练了吗？"
    e "Welcome to the rooftop. Ready to start today's rehearsal?"

# 示例 2：game/tl/english/strings.rpy（由 _("...") 自动捕获的角色名、输入提示与 UI）
translate english strings:
    old "艾琳"
    new "Eileen"

    old "请输入你的名字："
    new "Please enter your name:"

    old "返回主菜单"
    new "Main Menu"

# 示例 3：在设置界面添加实时语言切换按钮
vbox:
    style_prefix "radio"
    label _("语言 / Language")
    textbutton "简体中文" action Language(None)
    textbutton "English" action Language("english")
    textbutton "日本語" action Language("japanese")`,
      },
      {
        type: "callout",
        variant: "info",
        title: "翻译时请务必保留文本插值与样式标签",
        text: "如果原文台词包含 `[player_name]`、`{b}重点{/b}` 或 `{w=0.5}` 等 Ren'Py 标记，译文中必须原样保留方括号变量名和成对花括号标签，切勿将变量名本身翻译成中文或漏写闭合斜杠，否则会在翻译后触发运行时异常。",
      },
    ],
  },
  {
    id: "lint-play-build",
    navTitle: "15. 真机 Lint 排错、试玩与打包",
    title: "真引擎 Lint 排错、节点试玩与游戏打包发行",
    lead: "可视化开发最怕画布看着没问题、一进真引擎全报错。Ren'Py Visual Editor 通过本地桥接把真实的 `renpy.exe lint`、`--warp` 单节点空降试玩、GUI 界面真机预览与原子滚动快照全部拉回工作台，形成修改 → 校验 → 试玩 → 打包的极速闭环。",
    blocks: [
      {
        type: "h2",
        id: "lint-play-build-lint-architecture",
        text: "真机 Lint 诊断机制与一键定位节点",
      },
      {
        type: "p",
        text: "Visual Editor 的脚本检查并不是前端模拟的简单正则校验，而是直接驱动当前项目的真实 Ren'Py 8.5.2 引擎。当你点击顶部工具栏的 **检查脚本（Check）** 按钮时，整个后台流水线会在几秒内自动完成：",
      },
      {
        type: "steps",
        items: [
          {
            title: "自动保存并同步最新多文件脚本",
            text: "前端向本地桥接发送 `POST /lint` 请求（默认携带 `exportBeforeLint: true`），后端先以原子方式保存 `visual_editor/project.json`，再将全部受管脚本更新到 `game/ve_generated/`。",
          },
          {
            title: "静默拉起真实 renpy.exe lint",
            text: "桥接服务以隐藏窗口且禁用音频（`RENPY_DISABLE_SOUND=1`）的方式在后台调用真实的 `renpy.exe <项目路径> lint`，完整执行词法解析、标签连通性检查、图像引用核查、文本标签配对校验与 Screen 编译检测。",
          },
          {
            title: "通过 # @ve:node 锚点精确反查画布节点",
            text: "导出器在每个节点的 `.rpy` 代码正上方都会写入一行锚点注释 `# @ve:node=<graphId>:<nodeId>`。桥接服务解析 `lint` 输出的 `文件:行号` 后，在向上 45 行范围内匹配最近锚点，自动把原始代码行号映射回精确的画布节点。",
          },
          {
            title: "点击定位节点直达病灶并高亮脉冲提示",
            text: "在右侧滑出的 **Ren'Py 引擎脚本检查（Ren'Py Lint Report）** 抽屉中，点击任意报错卡片上的 **定位节点（Locate Node）**，编辑器会自动切换到出错标签、平滑平移视口将问题节点居中、触发高亮脉冲边框，并同步打开属性检查器供你立即修正。",
          },
        ],
      },
      {
        type: "figure",
        src: "./assets/guide/lint-jump-drawer.png",
        alt: "Ren'Py Visual Editor 右侧滑出的真机 Lint 诊断抽屉，展示不存在的跳转标签报错及定位节点按钮",
        caption: "点击顶栏 Check（检查脚本）后，右侧抽屉实时展示真实 renpy.exe lint 报错详情；点击 Locate Node（定位节点）即可跨标签居中选中问题节点。",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 导出脚本 game/ve_generated/10_ve_story_start.rpy 中的自动锚点示例：
label start:
    # @ve:node=label_start:n_bg
    scene bg_rooftop
    # @ve:node=label_start:n_jump_end
    jump missing_epilogue_scene

# 当真机 renpy.exe lint 返回：
#   game/ve_generated/10_ve_story_start.rpy:6 The jump is to nonexistent label 'missing_epilogue_scene'.
# 桥接服务自动向上匹配第 5 行锚点 -> graphId="label_start", nodeId="n_jump_end"
# 点击抽屉中的「定位节点」即可瞬间选中 n_jump_end 节点！`,
      },
      {
        type: "h2",
        id: "lint-play-build-debugging-walkthrough",
        text: "三大高频报错实战排错演练",
      },
      {
        type: "p",
        text: "下面通过新手和连载项目中最常遇到的 3 类真实报错，演示如何借助 Lint 抽屉在 10 秒内定位并清零问题。点击切换下方标签页查看完整排错步骤：",
      },
      {
        type: "tabs",
        id: "lint-walkthrough-tabs",
        tabs: [
          {
            label: "案例 1：跳转标签拼写错误",
            blocks: [
              {
                type: "p",
                text: "**典型 Lint 报错原文**：`game/ve_generated/10_ve_story_start.rpy:18 The jump is to nonexistent label 'missing_epilogue_scene'.`",
              },
              {
                type: "p",
                text: "**常见诱因**：在 **Jump** 或 **Call** 节点中手工输入了目标标签名，但后续将子标签重命名了，或少打了一个下划线导致拼写不一致。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "打开 Lint 抽屉并点击定位节点",
                    text: "点击顶栏 **检查脚本**，在报错卡片上点击 **定位节点**，画布立即跳转到出错的 Jump 节点并打开其右侧属性面板。",
                  },
                  {
                    title: "从现存标签列表重新选择目标",
                    text: "在属性面板的 **目标标签（Target Label）** 中，将拼错的 `missing_epilogue_scene` 替换为工程内真实存在的 `epilogue_scene`（或点击左侧标签栏新建缺失的 `epilogue_scene` 子图）。",
                  },
                  {
                    title: "点击抽屉顶部的重新检查确认清零",
                    text: "无需关闭抽屉，直接点击右上角 **重新检查（Re-run Check）**，看到绿色提示 **Ren'Py lint 未发现脚本错误** 即完成修复。",
                  },
                ],
              },
            ],
          },
          {
            label: "案例 2：引用未定义图像标签",
            blocks: [
              {
                type: "p",
                text: "**典型 Lint 报错原文**：`game/ve_generated/10_ve_story_start.rpy:9 Image 'eileen angry' is not defined.` 或 `Could not load image 'images/eileen_angry.png'.`",
              },
              {
                type: "p",
                text: "**常见诱因**：在 **Show Image** 节点写了 `eileen angry`，但左侧 **图像定义** 里只注册了 `eileen smile`，或者图片虽已注册但忘记把对应 PNG 放入项目 `game/images/` 目录（亦或文件名含大写字母在部分环境下未匹配）。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "定位到报错的图像演出节点",
                    text: "点击 Lint 卡片的 **定位节点**，确认该 Show/Scene 节点当前填写的图像标签与属性组合。",
                  },
                  {
                    title: "核对左侧图像资源面板与磁盘文件",
                    text: "打开左侧 **图像（Images）** 面板，检查是否存在 `eileen angry` 定义；若缺少定义，可直接点击新增或把 `game/images/eileen_angry.png` 拖入画布自动注册。",
                  },
                  {
                    title: "规范路径后复测 Lint",
                    text: "确保磁盘文件路径全小写、无异常空格且位于 `game/` 目录内，再次点击 **重新检查** 确认图像校验通过。",
                  },
                ],
              },
            ],
          },
          {
            label: "案例 3：Python 条件表达式语法错误",
            blocks: [
              {
                type: "p",
                text: "**典型 Lint 报错原文**：`File \"game/ve_generated/10_ve_story_chapter_1.rpy\", line 24: SyntaxError: invalid syntax`",
              },
              {
                type: "p",
                text: "**常见诱因**：在 **Condition（条件分支）** 或 **Python 代码** 节点里，将相等判断 `==` 误写成了单个赋值号 `=`（例如 `affection = 10`），或漏写了字符串的右引号、混用了中文全角引号与括号。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "定位问题分支或代码节点",
                    text: "在 Lint 抽屉点击 **定位节点**，编辑器将高亮选中具体的条件分支节点或 Python 节点。",
                  },
                  {
                    title: "修正运算符与英文半角标点",
                    text: "检查条件表达式：相等判断必须使用 `==`（如 `affection == 10`），不等于用 `!=`，字符串必须成对使用英文半角引号（如 `showcase_mood == \"dusk\"`）。",
                  },
                  {
                    title: "复检并确认语法解析通过",
                    text: "保存后点击抽屉里的 **重新检查**；如果脚本同时存在多个语法错，Ren'Py 解析器通常先报最靠前的一处，逐个修复后再次复检直至 0 错误。",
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
        title: "外部手写脚本的报错同样会汇总显示",
        text: "因为底层运行的是完整的全项目 `renpy.exe lint`，如果你在 `game/custom_*.rpy` 等手写脚本里写出了语法或标签错误，Lint 抽屉也会如实列出文件名、行号与详细报错信息（外部文件条目不带定位节点标签），方便你在一个面板里统筹全项目健康状态。",
      },
      {
        type: "h2",
        id: "lint-play-build-play-vs-warp",
        text: "全流程试玩、节点闪电试玩（--warp）与 GUI 真机预览",
      },
      {
        type: "p",
        text: "开发一部十几章的长篇视觉小说时，每次改完第 10 章的一句台词或一个立绘入场动作，如果都得从标题画面一路快进点过去，会浪费大量时间。Visual Editor 根据不同调试场景提供了三种直连真引擎的启动模式：",
      },
      {
        type: "table",
        headers: ["启动模式", "触发入口", "底层执行机制", "最佳适用场景"],
        rows: [
          [
            "**全流程试玩（Run）**",
            "主工作台顶部工具栏 **试玩（Run）** 按钮",
            "调用 `POST /launch`，自动保存并导出最新多文件脚本，随后以正常流程启动真 Ren'Py 窗口（完整经过 `presplash` → `splashscreen` → 主菜单）。",
            "验证开屏动画、标题菜单、存档/读档、整章流程串联与最终通关体验。",
          ],
          [
            "**从此节点试玩（--warp）**",
            "节点右键菜单 **从此节点试玩**、浮窗 PiP 舞台或全屏 16:9 导演模式顶部 **在 Ren'Py 中运行**",
            "通过上下文重放器推演该节点之前的背景、立绘与相机状态，生成临时脚本 `game/_ve_stage_preview.rpy` 并以 `RENPY_SKIP_SPLASHSCREEN=1` 和 `--warp game/_ve_stage_preview.rpy:<line>` 空降直达目标节点。",
            "长篇中后期章节精细打磨立绘站位、ATL 关键帧缓动、气泡位置、相机缩放与音频滤镜，1 秒直达现场。",
          ],
          [
            "**GUI 界面真机预览**",
            "统一 GUI 设计器顶部 **在 Ren'Py 中预览（Preview in Ren'Py）**",
            "针对当前正在编辑的界面自动生成临时预览脚本（`label _ve_gui_preview:` 自动执行 `call screen` 或展示对话/选项/NVL/确认弹窗；预览 `main_menu` 时直接正常启动主菜单）。",
            "在 GUI 设计器内即时检验真实中文字体渲染、描边、九宫格拉伸与自定义 HUD 按钮交互。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "临时预览文件与进程自动清理，绝不污染项目",
        text: "通过 `--warp` 或 GUI 预览生成的 `game/_ve_stage_preview.rpy` 及其 `.rpyc` 会在你关闭预览窗口后由后台守护线程自动删除；如果你在旧预览窗口尚未关闭时再次点击试玩，桥接服务也会先安全结束旧预览进程，再启动最新窗口，确保桌面清爽且不残留测试代码。",
      },
      {
        type: "h2",
        id: "lint-play-build-distribution",
        text: "使用 Ren'Py 启动器打包与多平台发行",
      },
      {
        type: "p",
        text: "当你的剧本、美术、音频、GUI 与多语言翻译全部就绪，就可以直接通过 Ren'Py 官方启动器一键构建面向 Windows、macOS、Linux、Web 或 Android/iOS 的正式发行包。**打包前最关键的一步，是把编辑器草稿目录 `visual_editor/` 排除在玩家安装包之外**，只将编译好的 `game/ve_generated/` 随游戏一起打包。",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 建议在 game/options.rpy 的 build 配置区确认以下规则：
init python:
    # 1. 明确排除可视化编辑器草稿与快照，避免泄露工程 JSON 或增大包体
    build.classify('visual_editor/**', None)
    build.classify('game/_ve_stage_preview.rpy*', None)
    build.classify('**~', None)
    build.classify('**.bak', None)
    build.classify('**/.**', None)

    # 2. 将游戏脚本（含 game/ve_generated/*.rpyc）与美术音频打入加密归档 archive.rpa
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
            title: "执行发布前最终导出与 Lint 体检",
            text: "在 Visual Editor 中点击 **导出 .rpy**，再点击 **检查脚本**，确保 `errorCount` 为 0 且已排查全部关键警告。",
          },
          {
            title: "核对版本号与排除规则",
            text: "确认 `game/options.rpy` 中的 `config.name`、`config.version`、`build.name` 已更新为本次发行版本号，并已按上方代码段加入排除 `visual_editor/` 的 `build.classify` 规则（`game/ve_generated/.ve_manifest.json` 属于点开头隐藏文件，也会被 Ren'Py 默认隐藏文件规则自动排除）。",
          },
          {
            title: "在 Ren'Py 启动器选择生成分发版",
            text: "回到 Ren'Py 启动器，选中项目后点击右侧 **生成分发版（Build Distributions）**。Ren'Py 会自动把 `game/ve_generated/*.rpy` 编译成高效的 `.rpyc` 字节码。",
          },
          {
            title: "勾选目标平台并开始构建",
            text: "按发布渠道勾选 **PC: Windows and Linux**、**Macintosh** 或 **Market Builds（Steam/itch.io 独立包）**，点击 **构建（Build）** 等待完成。",
          },
          {
            title: "在干净目录解压试玩验收",
            text: "打开生成的 `<项目名>-<版本>-dists/` 目录，将成品压缩包解压到不含源工程的新文件夹中运行，完整走查开屏、主菜单、自定义 HUD、音效、存档与翻译切换，确认没有任何缺失资源或路径大小写报错。",
          },
        ],
      },
      {
        type: "h2",
        id: "lint-play-build-atomic-snapshots",
        text: "数据安全网：原子写入与滚动快照恢复",
      },
      {
        type: "p",
        text: "长篇视觉小说往往凝结了数月心血。为杜绝断电、浏览器异常关闭或大规模误操作导致工程文件损坏，本地桥接服务在存储层内置了**双重容灾保护**：",
      },
      {
        type: "ul",
        items: [
          "**操作系统级原子写入（Atomic Write）**：每次保存 `visual_editor/project.json` 或写出任何 `.rpy` 文件时，后端都会先写入同目录的临时文件（`.<文件名>.<pid>.<随机码>.tmp`），调用 `flush()` 与 `os.fsync()` 强制刷入磁盘，最后使用原子替换 `os.replace()` 瞬间切换目标文件。哪怕写入瞬间遭遇断电，原文件也绝不会变成 0 字节残缺文件。",
          "**SHA-256 去重滚动快照（Rolling Snapshots）**：每次覆盖 `visual_editor/project.json` 之前，桥接服务会自动校验内容哈希；只要工程确有改动，就会在 `visual_editor/backups/snapshots/` 下留存一份带时间戳的 `project_YYYYMMDD_HHMMSS_*.json` 副本，默认滚动保留最近 **20 份** 历史快照并自动修剪超额旧快照。",
          "**不可逆变更前的专项备份**：当你触发 **接管旧版 GUI 文件**、**接管已有标签体** 或 **单文件切多文件布局** 等高风险动作时，被修改或移除的原始 `.rpy` 文件都会完整复制到 `visual_editor/backups/` 下带前缀的独立子目录中，随时可无损找回。",
        ],
      },
      {
        type: "h3",
        id: "lint-play-build-recover-snapshot",
        text: "大幅改坏或误删节点后如何回滚到历史快照",
      },
      {
        type: "steps",
        items: [
          {
            title: "先关闭当前 Visual Editor 浏览器标签页",
            text: "防止你在替换磁盘文件时，浏览器端的延迟自动保存再次把错误状态写回 `project.json`。",
          },
          {
            title: "定位最近的健康快照文件",
            text: "打开项目文件夹下的 `visual_editor/backups/snapshots/`，按修改时间倒序排列，挑选出误操作之前时间点最新的 `project_*.json`。",
          },
          {
            title: "保留现场并替换 project.json",
            text: "将项目现有的 `visual_editor/project.json` 重命名为 `project.json.bak` 备份留底，然后把选中的历史快照复制到 `visual_editor/` 目录并改名为 `project.json`。",
          },
          {
            title: "重新启动编辑器并同步导出 .rpy",
            text: "回到 Ren'Py 启动器点击 **Visual Editor** 重新打开工程，确认丢失的章节、立绘配置或界面样式已经恢复如初后，点击 **导出 .rpy** 使 `game/ve_generated/` 同步回到该快照版本。",
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "浏览器 localStorage 草稿与磁盘 project.json 的优先级",
        text: "当你从 Ren'Py 启动器正常打开编辑器时，磁盘上的 `visual_editor/project.json` 始终是唯一权威数据源；浏览器的 `localStorage` 仅作为离线演示或桥接断开时的应急缓存，不会覆盖已持久化的磁盘工程。",
      },
    ],
  },
  {
    id: "reference-faq",
    navTitle: "16. 快捷键、报错速查与 FAQ",
    title: "快捷键大全、常见报错速查表与 FAQ",
    lead: "把本章加入书签，作为日常创作、排查报错与工程维护的随手速查手册。涵盖全工作区键鼠快捷键、10 类高频 Ren'Py Lint 与运行时报错解法、贡献者与打包者的全套测试构建命令，以及 8 个核心常见问题解答。",
    blocks: [
      {
        type: "h2",
        id: "reference-faq-shortcuts",
        text: "全工作区键鼠快捷键大全",
      },
      {
        type: "p",
        text: "以下快捷键默认在光标**未位于输入框 / 文本框**时生效（[[Ctrl+K]]、[[Ctrl+S]] 与 [[Escape]] 在全局均可响应）。macOS 用户可将 [[Ctrl]] 替换为 [[Cmd]]。",
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-workbench",
        text: "主工作台与全局命令",
      },
      {
        type: "table",
        headers: ["快捷键", "对应功能", "补充说明"],
        rows: [
          ["[[Ctrl+K]] 或 [[/]]", "打开 / 关闭全局命令面板", "支持模糊搜索全部标签、节点内容、快速新建节点与触发工作区操作。"],
          ["[[Ctrl+S]]", "立即保存工程草稿", "将当前状态原子写入 `visual_editor/project.json` 并按需记录滚动快照。"],
          ["[[Ctrl+Z]]", "撤销上一步编辑", "主工作台支持最多 60 步撤销历史栈。"],
          ["[[Ctrl+Y]] 或 [[Ctrl+Shift+Z]]", "重做已撤销的操作", "快速恢复刚撤销的节点、连线或属性修改。"],
          ["[[A]]", "展开 / 收起添加节点面板", "快速呼出全部节点分类列表进行点选添加。"],
          ["[[P]]", "显示 / 隐藏 16:9 浮动 PiP 舞台", "写纯对白时可临时收起浮窗，腾出更大画布空间。"],
          ["`[` / `]`", "切换左侧资源栏 / 右侧属性检查器", "一键进入沉浸式宽屏节点编排视图。"],
          ["[[?]]", "打开工作台快捷键速查浮窗", "忘记某个画布单键时随时唤出查看。"],
          ["[[Escape]]", "关闭当前弹层或取消操作", "依次关闭命令面板、快捷键窗、添加节点浮层、右键菜单或退出框选状态。"],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-canvas",
        text: "节点画布平移、缩放、框选与节点编辑",
      },
      {
        type: "table",
        headers: ["键鼠操作", "对应功能", "补充说明"],
        rows: [
          ["[[Space]] + 鼠标左键拖拽 / 鼠标中键拖拽", "自由平移画布视角", "无需切换工具即可顺滑浏览大型分支剧情图。"],
          ["鼠标滚轮 / [[+]] / [[-]] / [[0]]", "缩放画布 / 重置 100%", "滚轮围绕当前指针缩放；按 [[0]] 一键复位至 100% 原始比例。"],
          ["[[F]]", "自适应居中全部节点（Fit to View）", "将当前标签内的所有节点平滑缩放至可视安全区中央。"],
          ["[[L]]", "一键自动整理排版（Tidy Layout）", "按剧情连接拓扑自动重排节点坐标，告别连线交叉混乱。"],
          ["[[G]] / [[M]]", "切换网格吸附 / 切换画布小地图", "开启网格吸附便于对齐节点；小地图适合长章快速定位。"],
          ["[[V]] 或 [[Shift]] + 左键拖拽空白处", "框选多选模式（Marquee）", "框选多个节点后自动浮现批量左对齐、顶对齐、水平均分、建分组注释框与批量删除工具栏。"],
          ["画布空白处 **双击（Double-Click）**", "在指针坐标处原地新建节点", "比从侧边栏拖放更快捷，节点会精准落在双击位置。"],
          ["节点或资源项 **右键（Right-Click）**", "打开统一上下文菜单", "支持复制节点、断开全部连线、从此节点试玩、重命名以及统一的右键删除。"],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "复制 / 粘贴选中节点或子图", "支持跨标签粘贴，自动保留选中多节点之间的内部连线关系。"],
          ["[[Ctrl+D]]", "原地快速克隆当前选中节点", "连续编写相似对话或立绘调度时效率倍增。"],
          ["[[Delete]] 或 [[Backspace]]", "删除当前选中的单个或多个节点", "删除同时自动清理与之相连的入边与出边；可按 [[Ctrl+Z]] 撤销。"],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-stage-gui-manual",
        text: "16:9 舞台导演、统一 GUI 设计器与本在线手册",
      },
      {
        type: "table",
        headers: ["所属区域", "键鼠操作", "对应功能"],
        rows: [
          ["16:9 舞台导演", "双击右上角 PiP 舞台（或点展开）", "打开当前选中（或最近上游）立绘 / 镜头的全屏 16:9 舞台导演（无动画节点默认静态模式）。"],
          ["16:9 舞台导演", "舞台滚轮 / 中键或 [[Alt]] + 拖拽", "缩放画外工作区（`35%–250%`）或平移舞台视口；顶栏点 `Fit` 复位适配。"],
          ["16:9 舞台导演", "按住数值标签左右划动 / 双击标签", "无级滑动调节缩放、坐标、旋转与不透明度（按住 [[Shift]] 加速）；双击标签快速复位默认。"],
          ["16:9 舞台导演", "[[Ctrl+Z]] / [[Ctrl+Y]]", "舞台导演弹窗内专属 60 步撤销 / 重做（覆盖拖拽、调参、关键帧与模式切换）。"],
          ["16:9 舞台导演", "[[Space]] / [[,]] [[.]]", "在动画模式下播放/暂停时间轴，或按 `±0.05s` 逐格步进播放头。"],
          ["16:9 舞台导演", "[[Ctrl+C]] / [[Ctrl+V]] / [[Delete]]", "在动画模式下复制、跨时间粘贴或删除当前选中的关键帧；[[Ctrl]] + 滚轮可缩放时间轴比例。"],
          ["16:9 舞台导演", "[[↑]] [[↓]] [[←]] [[→]]（配合 [[Shift]]）", "以 1 px 步进微调当前选中立绘或镜头的坐标；按住 [[Shift]] 切换为 10 px 步进。"],
          ["16:9 舞台导演", "[[Escape]]", "退出全屏导演弹窗并返回主工作台画布。"],
          ["统一 GUI 设计器", "[[Ctrl+S]]", "保存当前 GUI 主题配置、官方界面属性与自定义 Screen。"],
          ["统一 GUI 设计器", "[[Ctrl+Z]] / [[Ctrl+Y]]（或 [[Ctrl+Shift+Z]]）", "自定义 Screen 画布专属撤销 / 重做（按界面独立记录历史）。"],
          ["统一 GUI 设计器", "[[Ctrl+D]] / [[Delete]] / [[Backspace]]", "克隆或删除当前选中的自定义界面控件（Widget）。"],
          ["统一 GUI 设计器", "画布控件 **双击** / [[Enter]] / [[Escape]]", "双击文本/按钮控件原地行内编辑文案；按 [[Enter]] 确认，[[Escape]] 取消或清除选中。"],
          ["本在线教程手册", "[[Ctrl+K]] 或 [[/]]", "随时打开全 16 章跨章实时搜索对话框，支持中英术语与报错原文检索。"],
          ["本在线教程手册", "[[↑]] / [[↓]] + [[Enter]] / [[Escape]]", "在搜索结果中上下切换并直达对应小节；按 [[Escape]] 关闭搜索框或截图大图灯箱。"],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-error-table",
        text: "Ren'Py Lint 与运行时常见报错速查表",
      },
      {
        type: "p",
        text: "遇到红字报错不用慌，下表整理了 Ren'Py 视觉小说开发中最常见的 10 类真实报错信息、根因分析以及在 Visual Editor 中的一步到位解法：",
      },
      {
        type: "table",
        headers: ["典型报错信息", "根因分析", "在 Visual Editor 中的修复步骤"],
        rows: [
          [
            "`The jump is to nonexistent label '...'` 或 `The call is to nonexistent label '...'`",
            "跳转或调用了不存在的标签名，常见于子标签改名后未同步更新引用，或手工拼写出错。",
            "在 Lint 抽屉点击 **定位节点**，核对右侧检查器中的目标标签下拉选项并更正拼写，或在左侧标签列表补建同名标签。",
          ],
          [
            "`Image '...' is not defined.` 或 `uses image '...', which is not defined`",
            "`Show` / `Scene` 节点引用了尚未注册的图像标签，或图片文件未放进 `game/images/` 目录。",
            "定位出错节点，打开左侧 **图像** 面板补全该图像定义，并核实图片文件真实存在于 `game/` 目录下（建议全小写命名）。",
          ],
          [
            "`Could not find font '...'` 或游戏内中文显示为方框 `□□□`",
            "GUI 字体路径拼写错误、字体文件未放入 `game/`，或所选西文字体不包含中文/日文字形。",
            "将含完整 CJK 字形的 `.ttf` / `.otf` 字体放入 `game/fonts/`，在 GUI 设计器 **字体设置** 中填入相对 `game/` 的准确路径（如 `fonts/NotoSansSC-Regular.otf`）。",
          ],
          [
            "`Couldn't find file 'gui/bubble.png'` 或 `bubble.db` 相关异常",
            "角色启用了 `kind=bubble` 对话气泡，但旧模板工程 `game/gui/` 下缺少气泡底图，或未给角色绑定 `image` 标签。",
            "在 GUI 设计器素材槽检查并补齐 `gui/bubble.png` 与 `gui/thoughtbubble.png`；检查该气泡角色定义是否已绑定立绘标签；导出后确保引擎版本为 Ren'Py 8.5.x。",
          ],
          [
            "`label start is defined twice`（`script.rpy` 与 `ve_generated/10_ve_story_start.rpy` 冲突）",
            "Ren'Py 新建项目默认自带 `game/script.rpy` 并包含一个 `label start:`，与可视化导出的入口标签撞名。",
            "若不再需要默认模板脚本，可将原 `game/script.rpy` 移出 `game/` 或重命名其中的旧标签；也可使用工作台的 **接管标签体** 模式直接托管原文件内的 `start`。",
          ],
          [
            "`Text tag 'color' is not closed` 或 `Unknown text tag`",
            "对话文本中写了 `{color=#e55442}重点` 却漏了闭合 `{/color}`，或者在台词中直接输入了未转义的英文花括号 `{` 或方括号 `[`。",
            "定位报错对话节点，补齐成对闭合标签 `{/color}`；如果只是想显示字面花括号或方括号，改为双写 `{{` 或 `[[` 即可转义。",
          ],
          [
            "`NameError: name '...' is not defined`",
            "条件分支或 Python 节点引用了未声明的变量名，或比较字符串时忘记加双引号（引擎把单词当成了变量）。",
            "前往左侧 **变量** 面板为该变量添加 `default` 初始值（导出至 `00_ve_settings.rpy`）；若是字符串常量，务必加上英文双引号。",
          ],
          [
            "`SyntaxError: invalid syntax`（条件分支或 Python 节点）",
            "把相等比较 `==` 误写成了赋值 `=`，混入了中文全角标点（如全角引号、全角逗号），或 Python 代码块缩进不一致。",
            "通过 Lint 定位到该节点，将比较改为 `==` / `!=`，把所有标点替换为英文半角，并使用统一的 4 空格缩进后点击 **重新检查**。",
          ],
          [
            "`Couldn't load audio '...'`（本地正常但打包后或跨平台报错）",
            "音频路径大小写与磁盘实际文件名不一致（Windows 不区分大小写，但 `.rpa` 归档及 macOS/Linux 严格区分），或音频编码不受支持。",
            "统一将音频放入 `game/audio/` 并使用全小写英文文件名，格式优先选用标准 `.ogg` / `.opus` / `.wav`，并在节点中重新选择资源。",
          ],
          [
            "`Screen '...' has already been defined` 或主题配色修改不生效",
            "手写 `game/screens.rpy` / `game/gui.rpy` 与 `02_ve_gui.rpy` 定义了同名 Screen，或手写脚本在更高 `init` 阶段覆写了相同 `gui.*` 变量。",
            "避免在两个文件重复定义同一 Screen；需要全权可视化定制官方界面时请通过 GUI 设计器管理，手写扩展界面请使用独立的新 Screen 名称。",
          ],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-dev-commands",
        text: "开发者验证测试与 Windows 打包命令速查",
      },
      {
        type: "p",
        text: "如果你从源码仓库对 Visual Editor 进行二次开发、本地化校对或打包分发，以下 PowerShell 命令覆盖了全部同步校验、单元测试、真引擎坐标对齐测试、手册 E2E 与 Windows 安装程序构建流程：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. 同步源码（visual_editor/ 与 launcher/game/）到可运行测试副本 renpy_test_runtime/
python scripts/sync_visual_editor_runtime.py

# 校验源码树与运行时副本是否完全一致（CI 必检项）
python scripts/sync_visual_editor_runtime.py --check

# 2. 纯 UTF-8 与四语言（en / zh-CN / zh-TW / ja）词条完整性校验
python scripts/check_i18n.py

# 3. 前端 ESM 核心模块单元测试（舞台数学/ATL、工作台、GUI 设计器与叙事模块）
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 4. Python 本地桥接、旧版脚本导入回归与真引擎 Lint 黄金测试
python -m unittest discover -s tests/visual_editor -v

# 5. 无头 Chrome 全流程 E2E、真 Ren'Py 8.5.2 像素坐标对齐与在线手册 E2E
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs

# 6. 构建 Windows 增量覆盖补丁包与独立完整版（自动生成 ZIP、Inno Setup 安装器与 SHA256SUMS.txt）
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer`,
      },
      {
        type: "callout",
        variant: "info",
        title: "源码真源原则",
        text: "仓库根目录的 `visual_editor/` 与 `launcher/game/` 是唯一修改入口，`renpy_test_runtime/` 只是供真机启动测试的镜像目录。任何源码改动后请先运行 `python scripts/sync_visual_editor_runtime.py`，再执行真机验证或构建打包。",
      },
      {
        type: "h2",
        id: "reference-faq-faq",
        text: "常见问题解答（FAQ）",
      },
      {
        type: "faq",
        items: [
          {
            q: "用 Ren'Py Visual Editor 制作的游戏，脱离本编辑器后还能在官方原版 Ren'Py 中打开和打包吗？",
            a: "完全可以。Visual Editor 不依赖任何私有或闭源运行时，所有节点、ATL 动画、对话气泡、音频滤镜与 GUI 界面最终都会编译为 `game/ve_generated/` 下的纯净标准 Ren'Py 8.5.2 `.rpy` 脚本。你随时可以把项目文件夹交给未安装本编辑器的协作者，在任何原版 Ren'Py 8.5.x 启动器中照常试玩、Lint、生成翻译或构建多平台安装包。",
          },
          {
            q: "安装 Windows 增量覆盖补丁（Overlay Patch）后，如果以后想退回纯净原版 Ren'Py 怎么办？",
            a: "无需重装整个 SDK。补丁安装器在覆盖前会自动校验目标 Ren'Py 目录，并将被改动的 `launcher/game/` 原始文件备份到 `_visual_editor_backup/<version>-<timestamp>/` 目录中，同时自动生成一键还原脚本 `restore_backup.bat`。双击运行该脚本即可无损回滚至安装前的纯净原版状态。如果你更偏好零入侵体验，也推荐直接下载独立完整版（Standalone Full Build）。",
          },
          {
            q: "我之前用 v0.6 或更早单文件版本创建的项目，升级到 v1.0.0 会不会丢数据或冲突？",
            a: "不会丢数据。v1.0.0 能直接读取旧版 `visual_editor/project.json` 并自动补齐新增字段的默认值；当工程从旧版单文件 `game/generated_visual_editor.rpy` 切换为新的 `game/ve_generated/` 多文件布局时，桥接服务会先在 `visual_editor/backups/layout_switch_*` 中完整备份旧单文件，再自动移除旧单文件及其 `.rpyc` 缓存，平滑过渡且不产生重复标签报错。",
          },
          {
            q: "16:9 舞台预览和 GUI 设计器里摆好的位置，和真 Ren'Py 跑出来的画面真的是 1:1 对齐的吗？",
            a: "是的。舞台与 GUI 画布严格遵循 Ren'Py 引擎的 `gui.init` 基准分辨率比例、锚点（`xanchor` / `yanchor`）与小数/像素坐标换算、`window auto`、相机缩放以及对话气泡 `area` 矩形规则。项目验证套件中的 `test_real_renpy_position_and_compile_parity.mjs` 会在发版前实际拉起 Ren'Py 8.5.2 渲染真机画面，并与编辑器坐标模型做亚像素级校验。",
          },
          {
            q: "如何在 Visual Editor 中使用 Live2D 立绘？为什么我配置了模型却提示缺少运行库？",
            a: "Visual Editor 已经内置了完整的 Live2D 资源定义面板（支持配置 `modelPath`、`zoom`、`top`、`base`、`height`、`loop`、`motions`、`expressions` 等元数据并生成标准 `Live2D(...)` 定义）以及图像节点的动作/表情选择器。但受 Live2D 官方许可协议限制，任何 Ren'Py 发行版都无法预装 Live2D Cubism SDK for Native 动态库：你仍需按照 Ren'Py 官方文档指引，自行前往 Live2D 官网下载 Cubism SDK 并将库文件放入 Ren'Py 目录，随后即可在真机试玩与打包版本中正常渲染 Live2D。",
          },
          {
            q: "团队用 Git 管理 Visual Editor 项目时，哪些文件该提交？.gitignore 应该怎么配置？",
            a: "建议将 `visual_editor/project.json`、`game/ve_generated/`（含 `.ve_manifest.json`）、所有手写 `.rpy` 脚本以及美术音频资源全部纳入 Git 版本控制；按标签拆分的多文件导出让每次剧情修改的 diff 非常清晰。同时应在 `.gitignore` 中忽略：`*.rpyc`、`*.rpymc`、`game/cache/`、`game/saves/`、`visual_editor/backups/` 与 `game/_ve_stage_preview.rpy`。",
          },
          {
            q: "macOS 和 Linux 用户可以使用 Ren'Py Visual Editor 吗？",
            a: "Windows 是当前提供完整一键安装器（Full 与 Patch Inno Setup）的首要支持平台。同时，Python 桥接层 `launcher/game/visual_editor_bridge.py` 已经原生兼容 macOS（`.app` / `renpy.sh`）与 Linux（`renpy.sh`）的可执行文件查找、无窗口 Lint 与 `--warp` 启动路径。macOS 与 Linux 用户只需将仓库的 `visual_editor/` 目录与 `launcher/game/` 下的 3 个集成文件同步至本地 Ren'Py 8.5.2 目录即可启动体验。",
          },
          {
            q: "遇到 Bug、导出异常或有功能建议时，如何反馈能最快得到解决？",
            a: "欢迎前往 [GitHub Issues](https://github.com/Yuuteki/renpy_version/issues) 提交问题单。提交时请尽量附带：1）Visual Editor 与 Ren'Py 基础版本号；2）清晰的操作复现步骤；3）`Ren'Py Lint Report` 中的完整报错文字或浏览器开发者工具 Console 报错截图；4）若涉及特定节点导出问题，附上精简后的 `visual_editor/project.json` 片段即可大幅加快定位速度。",
          },
        ],
      },
    ],
  }
);
