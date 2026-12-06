window.MANUAL_CHAPTERS["zh-CN"].push(
  {
    id: "dialogue-narrative",
    navTitle: "5. 对话系统与现代叙事模式",
    title: "对话系统与现代叙事模式精讲",
    lead: "全面掌握标准 ADV 对话、语音逐行绑定、Ren'Py 富文本标签，以及 v1.0 原生可视化支持的漫画式对话气泡（Speech Bubbles）、NVL 全屏小说模式与双人同屏发言（multiple=2）。所有高级叙事演出均可在 16:9 舞台所见即所得预览，并编译输出标准 Ren'Py 8.5.2 脚本。",
    blocks: [
      {
        type: "h2",
        id: "dialogue-narrative-adv",
        text: "标准 ADV 对话节点、语音绑定与富文本标签",
      },
      {
        type: "p",
        text: "ADV（底部对话框）是视觉小说最核心的叙事形式。在画布中添加或选中任意 `Dialogue`（对话）节点后，右侧属性检查器会依次提供 **说话人 (Speaker)**、**语音 (Voice)**、**台词正文 (Content)**、**文本工具 (Text Tools)** 以及 **NVL / 气泡 / 双人对话** 五大配置区。",
      },
      {
        type: "ul",
        items: [
          "**说话人与旁白**：在 `Speaker` 下拉框中可选择左侧面板已定义的任意角色（如 `eileen`、`lucy`）；若保持为 `旁白 (Narrator)`，导出时会生成不带角色前缀的标准旁白语句（等价于 `None` 说话人）。",
          "**单节点多段台词**：在 `Content` 文本框中，使用**一个空行**分隔段落即可在一个节点内顺序导出多句连贯台词，减少长段独白造成的节点碎片化。",
          "**逐行语音绑定 (`voice`)**：勾选 `Voice` 复选框后，编辑区会切换为 **语音行 (Voice Lines)** 列表。每一行台词都可独立绑定已导入的配音音频资源或直接填写路径，导出时会在对应台词前自动插入 `voice \"audio/...\"` 语句，与 Ren'Py 语音播放、自动跳过和历史回放完全兼容。",
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-text-tags",
        text: "文本工具栏与常用 Ren'Py 富文本标签速查",
      },
      {
        type: "p",
        text: "展开检查器中的 **文本工具 (Text Tools)** 折叠面板，可以直接点击按钮在光标处插入变量插值 `[var]`、换行 `\\n`、样式标签与节奏停顿标签，无需死记语法。下表汇总了实际开发中最常用的 Ren'Py 文本标签与转义规则：",
      },
      {
        type: "table",
        headers: ["标签 / 语法", "作用说明", "写法示例与演出效果"],
        rows: [
          ["`{b}...{/b}`", "粗体强调", "`请务必{b}在日落前{/b}赶到天台。`"],
          ["`{i}...{/i}`", "斜体（常用于内心独白或外语）", "`{i}刚才那道影子，真的是她吗？{/i}`"],
          ["`{color=#RRGGBB}...{/color}`", "局部修改文字十六进制颜色", "`发现关键线索：{color=#f26d5b}旧天文台钥匙{/color}。`"],
          ["`{size=+N}` / `{size=N}`", "相对增减或绝对指定字号", "`{size=+8}别回头！{/size}` 适合突然惊呼"],
          ["`{w=0.5}` / `{w}`", "按秒自动停顿，或等待玩家点击后继续输出后续文字", "`我数到三……{w=0.5}一、{w=0.5}二、{w=0.5}三！`"],
          ["`{p}`", "段落停顿：自动换行并等待点击再继续显示下一段", "`第一段日记内容。{p}点击后在同一对话框继续显示第二段。`"],
          ["`{cps=25}...{/cps}`", "局部覆盖打字机速度（每秒字符数，`0` 为瞬间出现）", "`{cps=12}信号正在逐渐中断……{/cps}`"],
          ["`{nw}`", "不等待点击：台词显示完毕后立即跳到下一句（常用于打断台词）", "`等一下，其实我一直想{nw}` → 下一句立刻切入打断"],
          ["`{fast}`", "跳过打字机动画，瞬间显示 `{fast}` 之前的全部文字", "`先前已读文字{fast}{w=0.3}随后逐字浮现的新内容。`"],
          ["`%%` / `{{` / `[[`", "特殊符号转义：分别输出字面 `%`、`{` 与 `[` 字符", "`完成度 100%%`，`输入 {{ 和 [[ 避免触发标签或变量插值`"],
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 组合使用语音、变速、停顿、高亮与转义字符的标准导出结果
voice "audio/voice/eileen_012.ogg"
eileen "同步率已达到 98%%。{w=0.4}记住这个指令：{color=#f26d5b}{b}{{OPEN_GATE}}{/b}{/color}！{p}{cps=15}如果我没回来……{/cps}{nw}"
lucy "别说丧气话，我们一起进去。"`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "台词中显示方括号或花括号时的排错要点",
        text: "Ren'Py 会把单层 `[name]` 解析为 Python 变量插值，把 `{tag}` 解析为文本样式标签。如果你要在剧情里写出类似系统日志或代码片段的字面符号，请使用文本工具栏里的 `[[` 与 `{{` 按钮进行双写转义，否则实机运行时会触发 `NameError` 或无效标签报错。",
      },
      {
        type: "h2",
        id: "dialogue-narrative-bubble",
        text: "漫画式对话气泡（Speech Bubbles / kind=bubble）",
      },
      {
        type: "p",
        text: "Ren'Py 8.x 原生内置了对话气泡系统，但传统手写流程需要启动游戏后反复按 Shift+B 框选、保存 `bubble.json` 再手动维护。在 Ren'Py Visual Editor v1.0 中，你可以直接在 16:9 舞台上可视化拖拽气泡位置与尺寸、实时切换 5 种尖角样式，并在打包正式版后保持 100% 精准一致。",
      },
      {
        type: "figure",
        src: "./assets/guide/bubble-stage.png",
        alt: "16:9 舞台对话气泡定位与右侧检查器配置界面",
        caption: "选中气泡对话节点后，可在 16:9 舞台中直接拖拽与缩放气泡框，右侧检查器实时同步 X、Y、W、H 坐标与尖角预设。",
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-char",
        text: "第一步：创建气泡角色与 image 自动绑定保护",
      },
      {
        type: "steps",
        items: [
          {
            title: "新建并设置角色类型为 bubble",
            text: "打开左侧 **角色 (Characters)** 面板，点击新建角色（例如变量 ID 设为 `eb`，显示名设为 `艾琳`），将 **角色类型 (Kind)** 切换为 `bubble（对话气泡）`。",
          },
          {
            title: "按需开启历史气泡保留 (`retain=True`)",
            text: "勾选 **保留屏幕上的历史气泡 (retain=True)** 后，屏幕会像分镜漫画一样同时保留上一句气泡，适合快节奏吐槽或多角色连续交锋；若希望每次只显示当前一句，则保持取消勾选。",
          },
          {
            title: "理解 image 标签自动绑定防崩溃机制",
            text: "Ren'Py 官方内核 `00speechbubble.rpy` 要求气泡角色必须关联有效的 `image` 标签才能索引 `bubble.tag_properties`，否则会在运行期抛错。在 v1.0 导出器中，即使你未手动填写 `Image Tag`，系统也会自动补全 `image=\"<角色ID>\"`（例如 `image=\"eb\"`），确保零报错启动。",
          },
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-stage",
        text: "第二步：在 16:9 舞台直拖定位与 5 种尖角样式",
      },
      {
        type: "p",
        text: "在对话节点检查器中将说话人切换为刚创建的气泡角色，展开底部的 **NVL / 气泡 / 双人对话 (NVL / Bubble / Multiple)** 面板，勾选 **在 16:9 舞台自定义气泡坐标（可直接拖拽）**。此时 PiP 预览舞台与全屏舞台导演都会立即渲染可交互的气泡框：直接按住气泡主体即可拖动 `X / Y`，拖动四角手柄即可调整 `W / H`（基于 `1920x1080` 基准坐标系，最小尺寸自动限制为 `180x96` 以防文字裁切）。",
      },
      {
        type: "table",
        headers: ["预设值 (`properties`)", "中文选项名", "适用构图与叙事场景"],
        rows: [
          ["`bottom_left`", "尖角：左下", "角色位于画面左侧，气泡摆放在人物右上方（默认推荐）"],
          ["`bottom_right`", "尖角：右下", "角色位于画面右侧，气泡摆放在人物左上方"],
          ["`top_left`", "尖角：左上", "人物站在高处或特写构图，气泡悬停在人物左下方"],
          ["`top_right`", "尖角：右上", "人物偏右上方时，将气泡置于其下方避免遮挡面部"],
          ["`thought`", "内心思考云", "云朵状气泡样式，表现角色未说出口的心声、回忆或悄悄话"],
        ],
      },
      {
        type: "h3",
        id: "dialogue-narrative-bubble-db",
        text: "底层原理解析：确定性 id ve_bubble_... 与 bubble.db 双写同步",
      },
      {
        type: "p",
        text: "熟悉 Ren'Py 气泡机制的开发者知道，引擎在运行时会优先读取 `bubble.db[say_id]`（由内置气泡编辑器写入），其次回退到 `bubble.tag_properties[image_tag]`。如果仅依赖外部 `bubble.json`，一旦调整文案或打包关闭 `config.developer = False`，坐标很容易错位丢失。v1.0 为每个开启自定义坐标的气泡节点自动生成确定性的语句标识符 `id ve_bubble_<标签ID>_<节点ID>`，并在发言前同步更新 `bubble.tag_properties` 与 `bubble.db` 两个字典，彻底杜绝开发版与发行版表现不一致的问题。",
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（气泡角色 + 舞台拖拽）",
        codeTitle: "生成的标准 Ren'Py 气泡脚本 (.rpy)",
        actionText: "创建 `kind=bubble` 角色 `eb` 并勾选 `retain=True`；在对话节点展开 `NVL / 气泡 / 双人对话`，勾选自定义坐标，拖至 `(720, 140, 520, 180)` 并选择 `尖角：左下`。",
        actionItems: [
          "角色 `eb` 自动绑定 `image=\"eb\"`",
          "气泡坐标支持舞台直拖或微调 `X / Y / W / H` 数值框",
          "导出器自动附带确定性 `id ve_bubble_...` 并双写 `bubble.db`",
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
    eb "对话气泡可以直接在 16:9 舞台上拖拽与缩放！" id ve_bubble_label_start_dialogue_3`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-nvl",
        text: "NVL 全屏小说模式（kind=nvl）",
      },
      {
        type: "p",
        text: "当你需要大段心理描写、日记摘录、书信朗读或视觉冲击力极强的全屏独白时，可以使用 **NVL 模式**。NVL 文本会在半透明暗幕上自上而下逐段堆叠，直至你主动执行 `nvl clear` 翻页。",
      },
      {
        type: "figure",
        src: "./assets/guide/nvl-stage.png",
        alt: "16:9 舞台 NVL 全屏多行历史预览与 nvl clear 设置",
        caption: "PiP 舞台会自动回溯上游相邻的 NVL 节点并堆叠预览，右侧检查器可一键设置本句前或本句后的 nvl clear 清屏时机。",
      },
      {
        type: "ul",
        items: [
          "**创建 NVL 角色**：在左侧 `角色` 面板新建角色（例如变量 ID 为 `n`），将 `角色类型 (Kind)` 设为 `nvl`（导出为 `kind=nvl`）。如果你希望呈现纯粹的电子书旁白，可将显示名称留空，仅保留 `kind=nvl`。",
          "**控制翻页时机 (`NVL 清屏`)**：在对话节点的 `NVL / 气泡 / 双人对话` 面板中，`NVL Clear` 下拉框提供三个选项：`不清屏`（紧接上一行继续堆叠）、`本句前清屏 (nvl clear)`（先清空屏幕再显示本句，适合开启新的一页）、`本句后清屏 (nvl clear)`（本句阅读完毕后立即清空，适合结束 NVL 段落并切回 ADV）。",
          "**单句独立成页技巧**：若希望某一句重要独白前后都清屏（独立占据一整屏），可将上一句末尾设为 `本句后清屏` 且将本句也设为 `本句后清屏`，或将本句设为 `本句前清屏`、下一句设为 `本句前清屏`，精准对齐每一次点击翻页。",
          "**舞台多行历史预览**：16:9 舞台内置上下文回放引擎，选中任意 NVL 节点时会自动沿上游连线回溯直到最近一次 `nvl clear`，让你直观判断当前页的行数是否即将溢出屏幕底部。",
        ],
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（NVL 连续段落 + 翻页）",
        codeTitle: "生成的标准 Ren'Py NVL 脚本 (.rpy)",
        actionText: "将第一条 NVL 节点设为 `本句前清屏`，中间节点设为 `不清屏`，末尾节点设为 `本句后清屏`，即可自然衔接回标准 ADV 对话。",
        actionItems: [
          "角色 `n` 配置 `kind=nvl`",
          "节点 1：`NVL Clear = Clear before line`",
          "节点 2：`NVL Clear = Clear after line`",
        ],
        code: `define n = Character(
    None,
    kind=nvl
)

label flashback_diary:
    nvl clear
    n "十月十二日，雨。天文台的铁门从昨晚起就一直虚掩着。"
    n "如果明天放晴，我打算把那卷胶片彻底冲洗出来。"
    nvl clear`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-multiple",
        text: "双人同屏对话（multiple=2）",
      },
      {
        type: "p",
        text: "双人同屏对话是 Ren'Py 非常出彩的戏剧演出手段，常用于「两位角色异口同声说出同一句话」「左右分屏展示截然相反的内心吐槽」或「电话两端的双线交谈」。v1.0 将这一语法直接集成在单个对话节点内，无需拆成两个易错节点。",
      },
      {
        type: "steps",
        items: [
          {
            title: "填写第一位说话人与主台词",
            text: "按常规方式选定第一位说话人（例如 `eileen`）并填写她的主台词。",
          },
          {
            title: "启用双角色同时发言",
            text: "展开检查器里的 **NVL / 气泡 / 双人对话**，勾选 **启用双角色同时发言 (Show 2 characters speaking simultaneously)**。",
          },
          {
            title: "选择第二位说话人并输入第二段台词",
            text: "在展开的二级面板中选择 `第二位说话人 (Second Speaker)`（如 `lucy`，也可设为旁白），填入 `第二段同屏台词 (Second Line)`。此时 16:9 舞台会立刻呈现左右分栏的双人同屏对话框预览。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（启用 multiple=2）",
        codeTitle: "生成的标准配对 (multiple=2) 代码",
        actionText: "主说话人选 `eileen`，勾选「启用双角色同时发言」，第二位说话人选 `lucy` 并填写同屏台词。",
        actionItems: [
          "单节点内直接维护配对台词，拖动连线不会拆散配对",
          "若主台词含多空行段落，`(multiple=2)` 自动附着在最后一段与第二台词配对",
        ],
        code: `label rooftop_sync:
    # @ve:node=label_rooftop_sync:dialogue_7
    eileen "我们甚至可以在同一瞬间说出两段台词！" (multiple=2)
    lucy "而且不需要手写任何重复参数。" (multiple=2)`,
      },
      {
        type: "h2",
        id: "dialogue-narrative-faq",
        text: "叙事模式常见问题与避坑",
      },
      {
        type: "faq",
        items: [
          {
            q: "为什么在游戏里切换回标准 ADV 对话时，屏幕上还留着上一页的 NVL 文字？",
            a: "这是因为最后一条 NVL 对话节点没有执行 `nvl clear`。请在最后一条 NVL 节点的 `NVL / 气泡 / 双人对话` 面板中，将 `NVL Clear` 设为 **本句后清屏 (Clear after line)**，即可在玩家点击进入下一句 ADV 前自动清空 NVL 图层。",
          },
          {
            q: "我给气泡角色改了名字或换了立绘，导出后会不会导致 00speechbubble.rpy 报错？",
            a: "不会。只要角色类型保持为 `bubble`，导出器会自动保障 `Character(..., kind=bubble, image=\"...\")` 含有合法的图像标签，并且每个启用坐标定位的节点都会同时更新 `bubble.tag_properties` 与确定性 `bubble.db[\"ve_bubble_...\"]`，即便在关闭开发者模式的打包版中也能稳定运行。",
          },
          {
            q: "使用双人同屏对话 (multiple=2) 需要自己改写 GUI 界面吗？",
            a: "不需要。Ren'Py 8.x 默认工程的 `screens.rpy` 已内置 `multiple_dialogue` 样式支持，编辑器生成的两行连续 `(multiple=2)` 语句开箱即可左右并排显示；若你在 GUI 设计器中自定义了 `say` 界面，请保留官方的 `multiple` 参数传递。",
          },
          {
            q: "同一对话节点中能同时开启气泡定位和双人同屏吗？",
            a: "语法上 Ren'Py 允许对气泡角色使用 `multiple=2`，但在构图上建议为双人对话使用标准 ADV 分栏（视觉更清晰），或使用两个依次相连且开启 `retain=True` 的气泡角色节点来模拟漫画双气泡同屏，可控性更高。",
          },
        ],
      },
    ],
  },
  {
    id: "logic-variables",
    navTitle: "6. 分支、变量与逻辑控制",
    title: "分支、变量、持久存档与逻辑控制",
    lead: "视觉小说的可玩性取决于分支结构与状态记忆。本章深入讲解菜单选项（menu）、条件分流（if/elif/else）、多 Label 剧情架构（jump/call/return）、普通变量与跨周目持久变量（persistent.*），以及玩家输入、Python 代码块与成就系统。",
    blocks: [
      {
        type: "h2",
        id: "logic-variables-menu",
        text: "玩家选项分支（menu 节点）",
      },
      {
        type: "p",
        text: "`Menu`（选项分支）节点用于在关键剧情处弹出交互按钮，将故事走向交给玩家决定。在画布中创建 `Menu` 节点后，右侧检查器允许你配置标题提示词、增删任意数量的选项以及为单个选项设置解锁条件。",
      },
      {
        type: "ul",
        items: [
          "**菜单提示词 (Prompt / Caption)**：选填项。填写后，选项列表弹出时底部对话框会保留这段提示句（例如 `天台的铁门紧锁着，现在要怎么做？`），让玩家不必靠记忆猜测选项背景。",
          "**条件显示选项 (`if ...`)**：每个选项均支持独立配置显示条件。你可以选择 **默认变量 (Default Variable)** 快捷模式直接挑选变量与比较符，或切换为自由 Python 表达式（如 `has_key`、`affection >= 3`）。条件为 `False` 时，该选项会自动隐藏。",
          "**多端口分流与干净合流**：`Menu` 节点右侧会为每个选项生成一个独立输出端口。你可以将不同选项连向各自专属的反馈台词或变量修改节点，随后把多条支线的尾节点共同连回到**同一个下游主线节点**，即可实现干净的菱形合流，无需手动复制后续主线剧情。",
        ],
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（带条件选项的 Menu 节点）",
        codeTitle: "生成的标准 Ren'Py menu 脚本",
        actionText: "新建 `Menu` 节点，填入 Prompt 提示词并添加 3 个选项，为第 3 个选项设置条件 `has_key`，将三个输出端口分别连向对应分支。",
        actionItems: [
          "空分支不会导致语法错误，导出器会自动补全 `pass`",
          "建议把仅影响 2 到 5 句的轻分支留在当前 Label 内合流，把整章分歧用 `Jump` 转入独立 Label",
        ],
        code: `label rooftop_door:
    menu:
        "天台的铁门紧锁着，现在要怎么做？"
        "敲门试探里面是否有人":
            eileen "有人在里面吗？"
            $ courage += 1
        "转身回教室寻找线索":
            jump act1_classroom
        "用生锈的铜钥匙开门" if has_key:
            $ opened_rooftop = True
            jump rooftop_secret`,
      },
      {
        type: "h2",
        id: "logic-variables-condition",
        text: "自动条件分流（if / elif / else 节点）",
      },
      {
        type: "p",
        text: "与需要玩家点击的 `Menu` 不同，`Condition`（条件判断）节点会在后台静默求值，根据当前好感度、道具持有状态或跨周目通关记录自动把剧情导向不同分支。它是实现多结局判定、角色初次见面与重逢差分台词的核心节点。",
      },
      {
        type: "ul",
        items: [
          "**多分支子句顺序**：默认包含 `if` 与兜底的 `else`，点击检查器中的新增按钮可任意追加 `elif` 子句。Ren'Py 会严格自上而下逐条判断，命中第一条为 `True` 的分支后即跳过其余分支。",
          "**常用 Python 条件表达式**：支持标准数值比较（`affection >= 5`）、布尔取反（`not met_lucy`）、字符串精确匹配（`showcase_mood == \"dusk\"`）、逻辑组合（`affection >= 5 and has_key`）、跨周目检测（`persistent.saw_showcase_ending`）以及成就检测（`achievement.has(\"true_ending\")`）。",
          "**务必保持 `else` 兜底安全**：即使你认为所有条件已被前面覆盖，也建议保留 `else` 支路连向默认剧情或安全结局，防止极端数值组合下出现无事发生的断流。",
        ],
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（三结局自动判定）",
        codeTitle: "生成的标准 if / elif / else 脚本",
        actionText: "添加 `Condition` 节点，设置 `if` 为 `persistent.saw_showcase_ending and affection >= 8`，追加一条 `elif` 为 `affection >= 5`，并将三条端口分别连向不同结局的 `Jump` 节点。",
        actionItems: [
          "条件顺序应遵循「最严格的条件排在最前面」",
          "支持在检查器内按 `Default Variable` 图形化拼装条件，减少手打拼写错误",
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
        text: "多 Label 剧情架构（jump、call 与 return）",
      },
      {
        type: "p",
        text: "当剧本超过 50 个节点时，把整部游戏塞进单一 `start` 画布会让视图变得臃肿。你可以点击顶部标签下拉菜单或左侧 **标签 (Labels)** 面板，按章节或事件拆分出多个独立画布（如 `start`、`act1_school`、`act2_rooftop`、`daily_shop`、`bad_ending`），再用 `Flow`（流程跳转）节点将它们串联起来。",
      },
      {
        type: "table",
        headers: ["流程指令", "执行机制", "输出端口行为", "典型使用场景"],
        rows: [
          ["`jump <label>`", "单向无返跳转：直接移交执行权，不记录返回点", "终止当前链（不执行后续连线）", "章节切换（第一章 → 第二章）、进入路线分支、跳转至各结局"],
          ["`call <label>`", "子程序调用：把当前位置压入调用栈，等目标标签执行 `return` 后回到此处继续", "保留后续输出端口，返回后继续往下走", "可复用商店、每日养成事件、通用小游戏、多次触发的回忆片段"],
          ["`return`", "从当前调用返回；若处于顶层主流程，则结束本局游戏并返回主菜单", "终止当前链", "子程序结尾归还控制权，或各条结局末尾正常退回标题画面"],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "区分 jump 与 call 的黄金法则",
        text: "切勿把需要返回的通用事件误写成 `jump`，否则目标标签执行 `return` 时游戏会直接退回主菜单；反之，如果主线章节跳转滥用 `call` 却从不 `return`，调用栈会不断累积并给存档兼容性带来隐患。记住：**线性推进和结局用 `jump`，可复用子流程用 `call` + `return`**。",
      },
      {
        type: "h2",
        id: "logic-variables-state",
        text: "普通变量（default）与跨周目持久变量（persistent.*）",
      },
      {
        type: "p",
        text: "打开左侧 **变量 (Variables)** 面板点击 **新建变量 (New Variable)**，即可可视化声明游戏状态。编辑器所有变量均采用 Ren'Py 官方推荐的 `default` 声明语法，这意味着变量不仅会在开始新游戏时自动初始化，还能完整享受 Ren'Py 的**存档持久化**与**滚轮回滚 (Rollback)** 保护。",
      },
      {
        type: "table",
        headers: ["Python 数据类型", "初始值写法示例", "常见叙事用途"],
        rows: [
          ["布尔值 (`bool`)", "`False` / `True`", "是否拿到钥匙、是否触发过隐藏对话、是否开启二周目"],
          ["整数 / 浮点数 (`int` / `float`)", "`0` / `100` / `1.5`", "角色好感度、金钱、体力值、剩余天数、调查进度"],
          ["字符串 (`str`)", "`\"dusk\"` / `\"旅人\"`", "玩家自定义姓名、当前时段氛围、选中路线标识"],
          ["列表 (`list`)", "`[]` / `[\"map\"]`", "背包道具列表、已解锁线索清单"],
          ["字典 (`dict`)", "`{}` / `{\"eileen\": 0}`", "多角色好感汇总表、任务完成状态映射"],
        ],
      },
      {
        type: "h3",
        id: "logic-variables-persistent",
        text: "一键开启跨周目持久变量（persistent.*）",
      },
      {
        type: "p",
        text: "普通 `default` 变量随单个存档独立保存，玩家点「开始新游戏」就会全部重置。如果你要制作 **真结局二周目解锁**、**CG 画廊收集**、**多周目隐藏台词** 或 **已通关结局标记**，只需在变量详情页勾选 **跨周目持久变量 (persistent.*)** 开关：",
      },
      {
        type: "ul",
        items: [
          "勾选后，编辑器会自动将变量的 `Store Path` 设为 `persistent`，并导出标准语句 `default persistent.saw_showcase_ending = False`。",
          "持久变量保存在 Ren'Py 全局持久数据文件中，跨存档、跨新游戏甚至重启游戏后依然永久保留。",
          "在剧情任意位置，只需添加一个 `Python` 节点写入 `$ persistent.saw_showcase_ending = True` 即可永久点亮标记；在二周目开场即可通过 `Condition` 节点检测 `persistent.saw_showcase_ending` 解锁隐藏分支。",
          "**在台词中实时插值显示变量**：无论是普通变量还是持久变量，在任意 `Dialogue` 节点正文里用方括号包裹变量名（例如 `[player_name]`、`[affection]`、`[showcase_mood]`），游戏运行时就会自动替换为当前值。",
        ],
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（普通变量 + 持久变量联动）",
        codeTitle: "生成的标准 default 与 persistent 脚本",
        actionText: "在 `Variables` 面板创建 `showcase_mood = \"dusk\"`、`affection = 0`，再勾选持久开关创建 `persistent.saw_showcase_ending = False`；在画布中用 Python 节点修改数值，并在对话中插值显示。",
        actionItems: [
          "普通变量随新游戏重置，持久变量跨周目永久保留",
          "左侧变量列表会用 `persistent` 角标直观区分跨周目变量",
        ],
        code: `default showcase_mood = "dusk"
default affection = 0
default persistent.saw_showcase_ending = False

label ending_epilogue:
    $ affection += 2
    $ persistent.saw_showcase_ending = True
    eileen "现在是 [showcase_mood] 时分，我们的羁绊已经达到 [affection] 点。"
    if persistent.saw_showcase_ending:
        "系统提示：已永久解锁二周目天台隐藏路线！"
    return`,
      },
      {
        type: "h2",
        id: "logic-variables-input-python-ach",
        text: "玩家输入、Python 代码块与成就系统",
      },
      {
        type: "p",
        text: "除了基础分支与变量外，v1.0 还为三类高频系统功能提供了开箱即用的专用节点与侧边栏面板。点击下方选项卡分别查看详细配置与生成代码：",
      },
      {
        type: "tabs",
        id: "logic-variables-advanced-tabs",
        tabs: [
          {
            label: "玩家输入 (renpy.input)",
            blocks: [
              {
                type: "p",
                text: "添加 `Input`（输入）节点后，可在检查器中可视化设置目标保存变量（如 `player_name`）、提示文案（自动包裹 `_(\"...\")` 支持多语言翻译）、默认值（`default`）、最大字符数（`length`）、最大像素宽度（`pixel_width`）、允许/禁止字符集（`allow` / `exclude`）、密码遮罩字符（`mask`）、首尾去空格（`.strip()`）以及玩家留空时的兜底默认值（`Fallback`）。",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# Input 节点标准导出：带默认值、字数上限、去空白与空值兜底
$ player_name = renpy.input(_("请输入你的名字："), default="艾琳", length=16).strip()
if not player_name:
    $ player_name = "旅人"
eileen "初次见面，[player_name]！欢迎来到天文台。"`,
              },
            ],
          },
          {
            label: "Python 单行与多行代码块",
            blocks: [
              {
                type: "p",
                text: "`Python` 节点提供 **单行模式 (`$ ...`)** 与 **代码块模式 (`python:`)** 两种形态。单行模式适合简洁的变量加减或函数调用；多行代码块模式支持完整缩进逻辑，并可选配置 `hide`（隐藏局部变量，避免污染全局存档空间）与 `in <store>`（指定自定义命名空间）。",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# 单行模式（Line）：快速修改变量或追加道具
$ inventory.append("rooftop_key")

# 多行模式（Block + hide）：计算复杂结算且不产生多余存档变量
python hide:
    bonus = 3 if showcase_mood == "dusk" else 1
    affection = min(10, affection + bonus)`,
              },
              {
                type: "callout",
                variant: "tip",
                title: "何时写入 Python 节点，何时放入 Definitions？",
                text: "只修改状态、增减道具或执行一次性计算时，使用画布里的 `Python` 节点；如果要定义可复用的自定义类、战斗公式函数或全局配置，请放到左侧 `自定义定义 (Definitions)` 的 `init python:` 块中，再在剧情节点里用一行 `$ ...` 调用。",
              },
            ],
          },
          {
            label: "成就注册与解锁 (Achievements)",
            blocks: [
              {
                type: "p",
                text: "Ren'Py 内置了跨平台成就模块（无缝对接 Steam 成就与本地持久存档）。首先在左侧 **成就 (Achievements)** 面板注册成就 ID、展示标题、描述、可选的 Steam API 映射名（`steam=\"...\"`），以及进度型成就的 `stat_max` / `stat_modulo`；然后在画布中放置 `Achievement` 节点执行 `grant`（解锁）、`progress`（设定或累加进度）、`clear`（重置）或 `sync`（同步平台状态）。",
              },
              {
                type: "code",
                lang: "renpy",
                code: `# 左侧 Achievements 面板自动导出的初始化注册代码
init python:
    achievement.register("rooftop_clear", steam="ACH_ROOFTOP_CLEAR")
    achievement.register("cg_collector", stat_max=10)

# 画布 Achievement 节点导出的运行时操作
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
        text: "逻辑与变量排错指南",
      },
      {
        type: "faq",
        items: [
          {
            q: "为什么在条件里写 showcase_mood == dusk 会报 NameError？",
            a: "在 Python 表达式中，文本字符串必须用双引号或单引号包裹，否则引擎会把 `dusk` 当成一个未定义的变量名。正确写法应为 `showcase_mood == \"dusk\"`。",
          },
          {
            q: "为什么编辑器强制用 default 定义普通变量，而不是 define？",
            a: "在 Ren'Py 中，`define` 仅用于永不改变的常量（如角色对象、音频路径、GUI 样式），它不会被写入存档也不会随回滚恢复；凡是游戏中会变化的状态（好感度、道具、开关）都必须使用 `default`，编辑器在变量面板已为你彻底规范好这一点。",
          },
          {
            q: "如果在 Python 节点里修改了 persistent.*，玩家点击鼠标滚轮回滚会撤销吗？",
            a: "不会。`persistent.*` 属于全局跨周目数据，刻意设计为不受单局回滚或读档撤销影响，因此非常适合记录「已看过的结局」「已解锁 CG」与「成就状态」；会随剧情回退而还原的好感度或道具请使用普通 `default` 变量。",
          },
          {
            q: "为什么我把两个菜单选项的输出端口连向同一个下游节点后，导出的代码里下游剧情出现了两次？",
            a: "这是图结构线性化为缩进 `menu:` 语法时的正常展开行为，适用于短小合流片段。如果你的公共后续剧情非常长（超过十几个节点），推荐把公共主线放到一个独立的 Label（例如 `after_rooftop_choice`），再在每条支线末端放一个 `Jump` 节点跳过去，生成的 `.rpy` 代码就会极其干净且零重复。",
          },
        ],
      },
    ],
  },
  {
    id: "resources-productivity",
    navTitle: "7. 资源、音频滤镜与长篇效率",
    title: "资源管理、音频滤镜与长篇效率套件",
    lead: "面向中长篇视觉小说项目的完整工程化工具集：从左侧全资源卡片、统一右键清理、三大音频通道与 5 大零配置 AudioFilter 滤镜，到可视化素材拖放建节点、纯文本/Markdown 剧本批量导入，以及框选对齐、跨 Label 复制粘贴、分组注释框与 60 步撤销重做。",
    blocks: [
      {
        type: "h2",
        id: "resources-productivity-sidebar",
        text: "侧边栏全资源卡片体系（角色、图像、分层立绘、Live2D 与定义）",
      },
      {
        type: "p",
        text: "Ren'Py Visual Editor 将「全局资源声明」与「单个 Label 的剧情流」清晰分离。左侧窄导航条将全部工程级定义拆分为独立面板，任何资源只需定义一次，即可在全工程所有章节、16:9 舞台和 GUI 设计器中反复调用。",
      },
      {
        type: "table",
        headers: ["侧边栏面板", "管理内容与核心特性", "导出的标准 Ren'Py 结构"],
        rows: [
          ["**角色 (Characters)**", "配置 ADV / NVL / Bubble 类型、姓名颜色 `who_color`、关联图像标签 `image`、语音标签 `voice_tag`、动态名称 `dynamic=True` 与专属样式", "`define eileen = Character(...)`"],
          ["**图像 (Images)**", "支持静态背景/立绘、视频显示对象 (`Movie`) 以及 **LayeredImage（分层立绘）** 的 `always` 基础层与 `group` 互斥表情/服装属性组（含默认属性标记）", "`image bg rooftop = \"...\"` / `layeredimage eileen:`"],
          ["**Live2D**", "导入 Cubism `.model3.json` 模型，配置缩放 `zoom`、定位 `top / base / height`、动作循环 `loop`、过渡 `fade / seamless`、动作/表情目录、非互斥属性与别名映射", "`image hiyori = Live2D(...)` + `define config.gl2 = True`"],
          ["**音频 (Audio)**", "按 `music` / `sound` / `voice` 通道归档音频素材，支持浏览真实项目目录并直接在列表卡片内试听", "`define audio.rooftop_bgm = \"audio/...\"`"],
          ["**变量与成就**", "集中管理 `default` 普通变量、`persistent.*` 跨周目变量与 `achievement.register(...)` 成就目录", "`default ...` / `init python: achievement.register(...)`"],
          ["**自定义定义 (Definitions)**", "管理高级 `config.*`、`gui.*`、`preferences.*`、自定义 `transform`、鼠标指针、文字着色器与任意 `init python:` 辅助脚本", "`define ...` / `transform ...` / `init python:`"],
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-layered-live2d",
        text: "分层立绘（LayeredImage）与 Live2D 配置要点",
      },
      {
        type: "ul",
        items: [
          "**LayeredImage 分层换装与差分**：在 `Images` 面板中新建图像并将类型切为 `Layered Image`。将身体底图和线稿放入 **Always Layers（常驻层）**，再按部位建立 **Groups（属性组）**（如 `outfit` 组放校服/便服，`eyes` 组放微笑/惊讶），并为每组勾选一个 `Default` 默认属性。之后在画布的 `Image` 节点中即可像搭积木一样下拉组合 `show eileen casual smile`。",
          "**序列帧与随机眨眼工坊（Frames & Blink）**：双击任意图像定义并勾选启用 ATL 动画后，即可进入可视化的 **序列帧与眨眼（Frames & Blink）** 工坊。支持从项目目录批量选图、逐帧设定停留秒数（`Hold (s)`）与循环开关（`repeat`），更内置一键 **眨眼生成器（Blink Generator）**，只需指定睁眼/半闭/闭眼帧与随机等待间隔，即可自动生成标准的 `choice: pause ...` + `repeat` 眨眼 ATL，并随时切换至 **原始 ATL 步骤（Raw ATL Steps）** 精修。",
          "**Live2D 动作与表情映射**：在 `Live2D` 面板填入 `.model3.json` 路径并在 `Catalog` 中列出可用 `Motions`（如 `idle`、`wave`）、`Expressions`（如 `smile`、`angry`、`null`）与 `Aliases`（如 `smile = exp_00`）。需要特别注意：Live2D 依赖 Ren'Py 的 `config.gl2 = True` 与原生 Cubism SDK，且 **Ren'Py Web 网页版不支持 Live2D 播放**，桌面端与移动端可正常运行。",
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-context-delete",
        text: "统一右键删除菜单（Unified Right-Click Delete）",
      },
      {
        type: "p",
        text: "在长篇项目迭代中，经常需要快速清理废弃的测试角色、临时图片或不再使用的变量。v1.0 为全部侧边栏资源卡片统一接入了 **右键删除菜单**：直接在 **Characters（角色）**、**Images（图像）**、**Audio（音频）**、**Live2D**、**Variables（变量）**、**Achievements（成就）** 或 **Definitions（自定义定义）** 卡片上点击鼠标右键，即可一键执行删除，无需先双击进入详情页再翻到底部找删除按钮。",
      },
      {
        type: "callout",
        variant: "tip",
        title: "安全删除工作流",
        text: "清理完多余资源后，建议顺手点击顶部工具栏的 **检查脚本 (Check)** 按钮运行真引擎 `Ren'Py Lint`。若画布中仍有遗留节点引用了刚删除的资源，Lint 抽屉会立即定位到出错节点并支持一键跳转修复。",
      },
      {
        type: "h2",
        id: "resources-productivity-audio",
        text: "音频通道与 5 大零配置 AudioFilter 音频滤镜",
      },
      {
        type: "p",
        text: "声音氛围是视觉小说沉浸感的一半。添加 `Audio` 节点即可精细控制背景音乐、音效与配音的播放、排队、淡入淡出和实时音频滤镜，无需手写复杂的音频过滤器实例化代码。",
      },
      {
        type: "figure",
        src: "./assets/guide/audio-filter.png",
        alt: "Audio 节点检查器中的音频滤镜预设与 replace=True 选项",
        caption: "右侧 Audio 节点检查器支持一键选择 5 大内置 AudioFilter 预设并勾选 replace=True 即时作用于正在播放的音频；左侧同时展示了 persistent 持久变量卡片。",
      },
      {
        type: "h3",
        id: "resources-productivity-audio-channels",
        text: "三大音频通道与播放控制参数",
      },
      {
        type: "ul",
        items: [
          "**通道选择 (`Channel`)**：`music` 专用于背景音乐（默认循环播放，切曲自然）；`sound` 用于单次触发的环境音或动作音效（如开门、雷声、手机震动）；`voice` 对应角色语音通道。",
          "**动作类型 (`Node Action`)**：`play` 立即播放指定曲目；`queue` 将曲目加入当前通道队列，待正在播放的曲目自然播完后无缝衔接（非常适合前奏 + 循环主旋律拼接）；`stop` 停止当前通道播放。",
          "**精细听感参数**：可分别配置 `Fade In`（淡入秒数）、`Fade Out`（停止时的淡出秒数）、`Volume`（相对音量，如 `0.75`）、`Loop`（强制循环）以及 **If Changed (`if_changed`)**。勾选 `If Changed` 后，若目标 BGM 当前已在播放，切入新场景或跨 Label 跳转时不会生硬地从 00:00 重头播放。",
        ],
      },
      {
        type: "h3",
        id: "resources-productivity-audio-filters",
        text: "5 大零配置 AudioFilter 滤镜预设与即时生效（replace=True）",
      },
      {
        type: "p",
        text: "Ren'Py 8.x 引入了强大的原生音频 DSP 滤镜管线 `renpy.audio.filter`。v1.0 将视觉小说最常用的 5 种声学氛围封装为零配置下拉预设，并提供 **清除滤镜（恢复原声）** 与 **立即作用于正在播放的音频 (`replace=True`)** 开关：",
      },
      {
        type: "table",
        headers: ["预设 ID", "检查器中文选项", "自动生成的 Ren'Py 滤镜表达式", "推荐演出场景"],
        rows: [
          ["`reverb`", "回忆混响 (Reverb)", "`renpy.audio.filter.Reverb(0.65)`", "回忆片段、空旷礼堂、超现实空间独白"],
          ["`phone`", "电话 / 通讯音", "`[renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)]`", "手机通话、对讲机联络、耳机远程通讯"],
          ["`muffled`", "门外闷音 (Lowpass)", "`renpy.audio.filter.Lowpass(500)`", "隔门偷听、推门离开喧闹派对、人物昏迷苏醒前"],
          ["`underwater`", "水下 / 梦境低通", "`[renpy.audio.filter.Lowpass(350), renpy.audio.filter.Reverb(0.45)]`", "潜入水中、梦境抽离感、意识模糊的慢镜头"],
          ["`highpass`", "广播高通 (Highpass)", "`renpy.audio.filter.Highpass(900)`", "校园喇叭广播、车站播音、老式收音机新闻"],
          ["`clear`", "清除滤镜（恢复原声）", "`None`", "回忆结束、挂断电话或推门入场，瞬间恢复清晰原声"],
          ["空值（默认）", "保持当前滤镜", "不输出滤镜语句", "沿用通道当前滤镜状态，适合普通切曲"],
        ],
      },
      {
        type: "p",
        text: "**为什么默认勾选 `replace=True` 至关重要？** 如果不带 `replace=True`，Ren'Py 只会在**下一首**新播放的曲目上应用滤镜；而勾选 `replace=True` 后，滤镜会毫秒级平滑作用于**此刻正在播放的音频流**，音乐进度完全不断档！例如主角从喧闹的大厅推门走到走廊，只需放一个 `Audio` 节点将 `music` 设为 `muffled` + `replace=True`，就能瞬间听见隔着门板的低沉闷音，进屋时再用 `clear` 还原。",
      },
      {
        type: "split",
        actionTitle: "编辑器可视化操作（门外闷音 + 电话声 + 恢复原声）",
        codeTitle: "生成的标准 AudioFilter 与播放脚本",
        actionText: "先播放背景乐并勾选 `If Changed`；离开房间时选 `Behind Door (Muffled)` + `replace=True`；接起电话时在 `voice` 通道启用 `Telephone / Comms`；结束通话后切回 `Clear Filter`。",
        actionItems: [
          "滤镜状态绑定在通道级别，回忆或通话结束后记得用 `clear` 清除",
          "支持在 `play`、`queue` 与 `stop` 节点上灵活叠加滤镜切换",
        ],
        code: `label hallway_call:
    # 播放派对 BGM，且重复进入时不重头播放
    play music audio.party_theme loop fadein 1.0 volume 0.8 if_changed

    # 主角走到走廊外：实时给正在播放的 BGM 加上门外闷音滤镜
    $ renpy.music.set_audio_filter("music", renpy.audio.filter.Lowpass(500), replace=True)

    # 接通来电：给 voice 通道套用电话/通讯带通滤镜
    $ renpy.music.set_audio_filter("voice", [renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)], replace=True)
    voice "audio/voice/lucy_phone_01.ogg"
    lucy "喂？你现在还在楼顶吗？信号有点不太好……"

    # 挂断电话并回到室内：清空双通道滤镜恢复原声
    $ renpy.music.set_audio_filter("voice", None, replace=True)
    $ renpy.music.set_audio_filter("music", None, replace=True)`,
      },
      {
        type: "h2",
        id: "resources-productivity-asset-dnd",
        text: "可视化素材浏览器、内联试听与拖放建节点",
      },
      {
        type: "p",
        text: "当编辑器通过本地桥接打开真实 Ren'Py 工程时，左侧 `图像 (Images)` 与 `音频 (Audio)` 列表会自动升级为**可视化素材浏览器**，彻底消除「一边翻资源文件夹、一边手打文件名」的低效割裂感：",
      },
      {
        type: "ul",
        items: [
          "**真实缩略图预览**：已关联 `game/images/` 文件的静态图与分层立绘卡片会自动加载实时缩略图，一眼辨认背景色调与角色差分。",
          "**音频卡片内联试听**：每张音频卡片右侧均内置一键试听 / 停止按钮，直接播放 `game/audio/` 下的真实 OGG/MP3/WAV 文件，边听情绪边排剧情。",
          "**直接拖拽到画布自动建节点**：按住任意图像或音频卡片拖放到画布空白处，编辑器会按素材类型智能生成已预填全部字段的节点：",
        ],
      },
      {
        type: "table",
        headers: ["拖放的素材卡片", "智能识别规则", "自动生成的画布节点"],
        rows: [
          ["背景图像卡片", "分类为 `bg` 或名称以 `bg` 开头（如 `bg_rooftop`、`bg classroom`）", "`Image` 节点（模式自动设为 `scene`，标题 `Scene <名称>`）"],
          ["立绘 / 道具图像卡片", "其他非背景图像定义（如 `eileen smile`）", "`Image` 节点（模式自动设为 `show`，标题 `Show <名称>`）"],
          ["音频素材卡片", "根据资源的 `channel` 或分类（`bgm` / `sfx` / `voice`）自动映射通道", "`Audio` 节点（动作设为 `play`，已绑定资源与正确通道）"],
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-batch-import",
        text: "纯文本与 Markdown 剧本批量导入",
      },
      {
        type: "p",
        text: "长篇视觉小说作者通常习惯先在 Markdown、Obsidian、Notion 或记事本中一口气起草几百行对白，再进入编辑器加工演出。点击画布底部工具栏的 **剧本批量导入 (Batch Import Script)** 按钮，即可在几毫秒内把 50 行乃至数百行纯文本草稿一次性转为首尾相连、蛇形整齐排布的对话节点链。",
      },
      {
        type: "figure",
        src: "./assets/guide/batch-import.png",
        alt: "剧本批量导入弹窗与实时对话块计数徽标",
        caption: "批量导入弹窗会实时统计识别出的对话块数量，支持一键自动创建缺失角色并无缝接续在当前选中节点之后。",
      },
      {
        type: "h3",
        id: "resources-productivity-import-syntax",
        text: "支持的剧本文本语法与智能排版规则",
      },
      {
        type: "ul",
        items: [
          "**中英文冒号与 Markdown 加粗**：原生识别 `Speaker: Line`、`角色：台词` 以及 Markdown 加粗格式 `**艾琳**：台词`、`__Eileen__: Line`，并自动剥离台词外层多余的 `「」`、`\"\"` 或 `“”` 引号。",
          "**旁白自动归类**：不带冒号的纯文本行，或说话人为 `Narrator`、`旁白`、`叙述`、`敘述`、`旁白君` 的条目，都会自动生成旁白对话节点。",
          "**Markdown 结构降噪**：自动跳过 `#` 至 `######` 各级标题与 `---` 分隔线，同时剥离 `- `、`* `、`> ` 等列表与引用前缀，可直接整段复制 Markdown 剧本大纲。",
          "**场景提示行保留提醒**：如果在粘贴文本中夹杂了 `scene bg_rooftop` 这类无冒号切景备忘行，解析器会先将其保留为一条旁白占位节点（如上方截图 5 行文本即时显示 `5 dialogue block(s) ready`），方便你在导入后精准定位切景位置，再拖入真实 `Scene` 节点替换。",
          "**蛇形网格自动排布**：批量生成的节点会按每行 5 列、奇偶行交替（从左到右 → 折返从右到左）的蛇形矩阵布局，相邻节点间距紧凑（横向 `320px`、纵向 `200px`），彻底避免换行时拉出横穿全屏的凌乱长斜线。",
        ],
      },
      {
        type: "code",
        lang: "markdown",
        code: `## 第一幕：天台重逢
---
> 旁白：傍晚的风拂过铁丝网，远处的城市灯火次第亮起。
**艾琳**：你比约定时间晚了五分钟哦。
- 露西：「抱歉，路上遇到老师问了点事。」
Eileen: 没关系，日落刚好才开始。`,
      },
      {
        type: "steps",
        items: [
          {
            title: "配置「自动创建未定义的角色」",
            text: "默认勾选。解析器会先按显示名或变量 ID（忽略大小写）匹配已有角色；若遇到剧本里新登场的人物，会自动创建标准 `adv` 角色并分配合法的变量 ID（纯中文名自动分配 `char_N` 并保留中文显示名）。",
          },
          {
            title: "配置「从当前选中节点之后接续串联」",
            text: "默认勾选。先在画布中点选某个节点作为起点（例如刚拖放好的 `Scene bg_rooftop`），再打开批量导入弹窗并点击 **一键生成节点链 (Generate Blocks)**，新生成的整条对话链就会自动连线接在该节点右侧。",
          },
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-graph-tools",
        text: "长篇节点图效率套件：多选、对齐、跨 Label 复制、分组框与 60 步撤销",
      },
      {
        type: "p",
        text: "当单个章节增长到上百个节点时，画布的整理与重构效率直接决定开发体验。v1.0 内置了一整套专业级节点图生产力工具：",
      },
      {
        type: "steps",
        items: [
          {
            title: "框选多选与成组平移",
            text: "按快捷键 [[V]] 切换到框选模式（或直接在画布空白处按住 [[Shift]] 拖拽拉出选框），也可按住 [[Shift]] 逐个点击节点增减选区。选中 2 个及以上节点后，拖拽任意一个选中节点即可整体同步平移，连线实时跟随重绘。",
          },
          {
            title: "浮动批量对齐工具栏",
            text: "多选 2 个及以上节点时，画布底部自动弹出批量工具栏，支持一键 **左对齐 (Align Left)**、**顶对齐 (Align Top)**、**水平均分 (Distribute)**（3 个及以上节点自动等距排布）、**建分组框 (Group)**、**复制 (Copy)** 与 **批量删除 (Delete)**。",
          },
          {
            title: "跨 Label 子图复制粘贴（Ctrl+C / Ctrl+V）",
            text: "选中单个或多个节点按 [[Ctrl+C]]，编辑器会自动过滤掉不可重复的 `start` 节点，并将所选节点及其**全部内部连线**打包进剪贴板。切换到任意其他 Label 画布按 [[Ctrl+V]]，系统会自动重映射全新节点 ID 与边 ID，并按 `+48px` 递增偏移落位，瞬间复用复杂演出模板或每日流程。",
          },
          {
            title: "分组注释框（Group Comment Boxes）",
            text: "点击画布底部工具栏的 **添加分组注释框**，或在多选节点后点击批量栏的 **建分组框**，即可用半透明色块包裹整段剧情幕次（例如「序章：校门偶遇」「线索调查分支」）。分组框支持直接点击标题重命名、循环切换 5 种柔和配色（岩灰 Slate / 珊瑚 Coral / 青绿 Teal / 靛蓝 Indigo / 琥珀 Amber）、拖拽右下角缩放范围，且**按住标题栏拖动时会自动携带框内所有节点一起移动**。",
          },
          {
            title: "60 步全工程快照撤销与重做（Ctrl+Z / Ctrl+Y）",
            text: "工作台内置深度高达 **60 步** 的完整工程状态历史栈，涵盖节点增删、批量移动、连线改动、分组框调整、脚本批量导入与属性编辑；针对连续打字做了 `450ms` 智能合并，按 [[Ctrl+Z]] 撤销时以整段语义为单位回退，按 [[Ctrl+Y]] 或顶部重做按钮随时恢复。",
          },
        ],
      },
      {
        type: "table",
        headers: ["快捷键 / 操作", "功能说明"],
        rows: [
          ["[[V]]", "切换画布框选模式（框选结束后自动恢复普通拖拽光标）"],
          ["[[Shift]] + 空白处拖拽", "临时拉出框选矩形，累加选中多个节点"],
          ["[[Shift]] + 单击节点", "将该节点加入或移出当前多选集合"],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "复制选中子图并保留内部连线，支持跨 Label 粘贴"],
          ["[[Delete]] / [[Backspace]]", "批量删除当前选中的多个节点（自动保留 start 入口节点）"],
          ["[[Ctrl+Z]] / [[Ctrl+Y]]", "60 步撤销 / 重做全工程状态快照"],
          ["[[Esc]]", "清空当前多选状态并退出框选模式"],
          ["[[Ctrl+K]]", "随时唤起全局命令面板，快速跳节点、切 Label 或新建块"],
        ],
      },
      {
        type: "h2",
        id: "resources-productivity-faq",
        text: "资源与长篇协作常见问题",
      },
      {
        type: "faq",
        items: [
          {
            q: "为什么我用 Audio 节点开启了回忆混响 (reverb) 滤镜，跳到下一章后音乐还是带着回音？",
            a: "Ren'Py 的音频滤镜是绑定在通道（例如 `music` 或 `voice`）上的持久状态，不会因为执行 `jump` 或播放新曲目而自动取消。请在回忆或通话结束的出口处添加一个 `Audio` 节点，把对应通道的滤镜预设选为 **清除滤镜（恢复原声）**（导出 `set_audio_filter(..., None, replace=True)`）。",
          },
          {
            q: "把图片卡片拖到画布上时，为什么有的变成 Scene 节点，有的变成 Show 节点？",
            a: "拖放引擎会自动检测图像定义的分类与命名：若分类为背景 (`bg`) 或图像名称以 `bg` 开头（如 `bg_rooftop`、`bg classroom`），会自动生成切背景用的 `Image (scene)` 节点；其他名称默认按立绘/前景处理，生成 `Image (show)` 节点。你随时也可以在右侧检查器里手动切换模式。",
          },
          {
            q: "跨 Label 复制粘贴多个节点时，原来的连线会丢失吗？",
            a: "被选中的节点**彼此之间**的所有内部连线都会完整保留并自动更新为新节点 ID；指向选区外部节点的连线会自动断开，以免污染目标 Label 的拓扑结构。粘贴后只需把首尾接上目标 Label 的主线即可。",
          },
          {
            q: "分组注释框会影响导出的 .rpy 脚本代码或游戏性能吗？",
            a: "完全不会。分组注释框属于纯编辑器可视化辅助数据，仅保存在 `visual_editor/project.json` 工程文件中，不会向 `.rpy` 注入任何冗余语句，零运行时开销，可以放心大量使用来梳理长篇故事结构。",
          },
        ],
      },
    ],
  }
);
