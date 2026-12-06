window.MANUAL_CHAPTERS["zh-CN"].push(
  {
    id: "stage-positioning",
    navTitle: "8. 16:9 舞台与精确站位原理",
    title: "16:9 舞台导演基础与精确站位原理",
    lead: "告别盲猜小数坐标与反复重启游戏试错。本章系统讲解 Ren'Py Visual Editor 的双态 16:9 实时舞台、相对/像素坐标系、图钉式锚点模型、旋转零漂移原理与图层排序，让你在浏览器里拖出的每一像素都与 Ren'Py 8.5.2 真机渲染完全对齐。",
    blocks: [
      {
        type: "figure",
        src: "./assets/stage-director.png",
        alt: "Ren'Py Visual Editor 全屏 16:9 舞台导演界面",
        caption: "全屏 16:9 舞台导演：中央为原生比例虚拟舞台与辅助线，右侧为场上图层、站位姿态与明暗色调检查器，底部为静态/预设/关键帧三态动效坞。",
      },
      {
        type: "h2",
        id: "stage-positioning-dual-stage",
        text: "浮窗实时舞台与全屏舞台导演",
      },
      {
        type: "p",
        text: "在传统手写 `.rpy` 流程中，调整一个立绘的站位往往需要「修改坐标 → 保存 → 按 Shift+R 重载 → 目测偏差 → 再改代码」。Visual Editor 将这一闭环拆解为**浮窗实时舞台（Floating PiP）**与**全屏舞台导演（Fullscreen Stage Director）**两种无缝衔接的工作态：",
      },
      {
        type: "table",
        headers: ["工作态", "典型用途", "打开与交互方式", "显示内容"],
        rows: [
          [
            "**浮窗 16:9 实时舞台（PiP）**",
            "编排节点图时随时确认画面构图、对话排版与立绘出场状态",
            "按快捷键 [[P]] 或点击画布工具栏开关；拖标题栏移动，拖右下角缩放（`280px` 到 `580px`），点收起按钮折叠为细条",
            "同步还原当前选中节点的背景、全部场上立绘、镜头视角与真实 `gui.rpy` 对话框/气泡/NVL 外观",
          ],
          [
            "**全屏 16:9 舞台导演**",
            "直接拖拽立绘站位、调节缩放/旋转/锚点、编排预设与关键帧动画、调试 `matrixcolor` 色调",
            "点击浮窗右上角 **展开（Expand）** 按钮，或直接**双击浮窗画面**，或在 `Image` / `Camera` 节点检查器中进入",
            "完整 16:9 虚拟像素舞台、安全区/三分法/轨迹辅助线、场上图层列表、姿态与调色检查器、ATL 代码实时预览抽屉",
          ],
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-context-replay",
        text: "上下文回放引擎：如何做到 50ms 内还原整场画面",
      },
      {
        type: "p",
        text: "当你在节点图中点击任意一个 `Dialogue`、`Image`、`Camera` 或 `Pause` 节点时，内置的上下文回放引擎（Context Replay）会立即沿着执行路径回溯至该节点，在 **50ms 以内**自动重建整个舞台快照，无需你手动重复指定背景和前序角色：",
      },
      {
        type: "ul",
        items: [
          "**完整上游链路追踪**：从 `start` 节点出发顺着连线回放所有 `scene`（清场换背景）、`show`（出场/更换差分表情/继承位置）、`hide`（离场）与 `camera` 状态；即便你正在搭建一段尚未连回 `start` 的草稿子链，引擎也会沿入边逆向追溯到该草稿链起点，绝不会丢失上游背景与角色。",
          "**跨分支路径切换**：如果上游存在 `Menu`（选项分支）或 `If`（条件分支），浮窗底部的分支栏会自动出现可点击的分支标签，让你一键切换「走路线 A 时的立绘组合」与「走路线 B 时的立绘组合」。",
          "**浮窗快捷按钮**：标题栏自带 4 个高频工具按钮，依次为**播放动效/转场预览**、**从当前节点启动真机 Ren'Py 试玩**、**展开全屏舞台导演**以及**折叠预览窗**；你的窗口位置、宽度和折叠状态会自动记住在本地存储中。",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-director-session",
        text: "全屏导演中的安全编辑：应用并关闭 vs 放弃更改",
      },
      {
        type: "p",
        text: "进入全屏舞台导演后，所有拖拽、改参数、试播动效都在**临时草稿状态（Draft）**中运行，不会在调到一半时破坏原节点数据。退出时请注意顶部工具栏三个按钮的区别：",
      },
      {
        type: "ul",
        items: [
          "**应用并关闭（Apply & Close）**与**返回节点图（Back to Graph）**：将本次调整后的站位、色调与动效正式写回节点并触发保存，立刻更新节点图与生成代码。",
          "**放弃更改（Discard）**：撤销本次进入全屏导演后所做的全部实验性修改，原封不动退回节点图。非常适合大胆尝试构图或极端镜头角度而不怕改乱。",
          "**场上图层（Stage Layers）快速切换**：右侧顶部会列出当前同屏的 `Camera`、所有场上角色（带 `z:层级` 徽章）与背景。直接点击图层项或点击舞台上的另一个角色，就能自动保存当前角色并切换到对应节点继续微调多人站位。",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-coords",
        text: "两种坐标系：0-1 相对比例与 px 逻辑像素",
      },
      {
        type: "p",
        text: "在右侧检查器的「位置与姿态（Position & Transform）」右上角，有一个 **`0-1` / `px`** 切换开关，对应 Ren'Py 引擎原生的两种坐标语义。点击切换时，编辑器会自动按当前工程分辨率（默认 `1920x1080`）做等价换算，立绘在画面上**不会产生任何跳动**。",
      },
      {
        type: "table",
        headers: ["坐标模式", "Ren'Py 数据类型", "1920x1080 舞台示例", "适用场景与优势"],
        rows: [
          [
            "**相对比例（`0-1`）**",
            "Python 浮点数（`float`），如 `0.34`、`1.0`、`0.0`",
            "`xpos 0.34 ypos 1.0` 等价于横坐标 `0.34 * 1920 = 652.8px`，纵坐标 `1.0 * 1080 = 1080px`",
            "**默认推荐**。未来如果将工程从 `1280x720` 升级到 `1920x1080` 或 `2560x1440`，角色依然精准保持在画面 34% 的黄金比例位置。",
          ],
          [
            "**逻辑像素（`px`）**",
            "Python 整数（`int`），如 `653`、`1080`、`0`",
            "`xpos 653 ypos 1080` 直接将锚点钉死在虚拟画布第 `653` 列、第 `1080` 行像素上",
            "适合需要与背景道具逐像素严丝合缝对齐的场景（例如让立绘手肘恰好搭在背景窗台边缘、或把提示图标对齐到固定 HUD 卡片）。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "Ren'Py 坐标最经典的新手陷阱：整数 1 与浮点数 1.0 完全不同",
        text: "在 Ren'Py 中，`ypos 1.0`（浮点数）代表屏幕最底部（1080px），而 `ypos 1`（整数）代表距离屏幕最顶部仅有 **1 个像素**！使用 Visual Editor 时无需担心手滑漏写小数点：在 `0-1` 模式下，代码生成器会自动把整数边界格式化为 `0.0` 和 `1.0`；在 `px` 模式下则严格输出四舍五入后的整数。",
      },
      {
        type: "h3",
        id: "stage-positioning-offset",
        text: "用 xoffset 与 yoffset 做非破坏性像素微调",
      },
      {
        type: "p",
        text: "`xoffset` 与 `yoffset` 永远以**虚拟整数像素**为单位，在 `xpos / ypos` 定位完成后再叠加上去，实际锚点落点为：`屏幕坐标 = 解析后的 xpos/ypos + offset`。它有两个极其好用的实战技巧：",
      },
      {
        type: "ul",
        items: [
          "**半身立绘下沉贴边**：把角色留在 `ypos 1.0`，再加 `yoffset 24`，既保留了清晰的底部基准语义，又把立绘底边顺滑沉出画面 `24px`，防止轻微震动或缩放时底部露白边。",
          "**动效与站位解耦**：做「从左侧滑入」或「点头/小跳」动画时，只改 `xoffset` 或 `yoffset`（例如 `xoffset -280` 过渡到 `xoffset 0`），就能让同一套入场动画直接复用于 `left`、`center`、`right` 任意站位，而不会覆盖原本的 `xpos`。",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-anchor",
        text: "锚点原理：图钉与钉孔的直觉模型",
      },
      {
        type: "p",
        text: "很多初学者对 `xpos` 和 `xanchor` 傻傻分不清，其实只需要记住一个生活比喻：**把角色立绘想象成一张海报，`xanchor / yanchor` 是你把图钉扎在海报自身的哪个位置（0.0 是左/上边，0.5 是正中，1.0 是右/下边）；而 `xpos / ypos` 是舞台墙壁上钉孔的位置。**渲染时，Ren'Py 会把海报上的图钉严格对准墙壁上的钉孔。",
      },
      {
        type: "code",
        lang: "text",
        code: "立绘左上角 X = (xpos 换算像素 + xoffset) - (xanchor * 立绘缩放后宽度)\n立绘左上角 Y = (ypos 换算像素 + yoffset) - (yanchor * 立绘缩放后高度)",
      },
      {
        type: "ul",
        items: [
          "**为什么角色立绘默认使用 `xanchor 0.5, yanchor 1.0`（底边居中 `BC`）**：视觉小说里不同角色身高不同（有的立绘 `920px` 高，有的 `760px` 高）。把图钉扎在脚底正中（`0.5, 1.0`）并挂到屏幕底边（`ypos 1.0`），无论谁上场都能稳稳踩在底边线上；而且当你调大 `zoom` 凑近镜头时，角色会以脚底为支点自然向上放大，不会莫名其妙飘到半空。",
          "**为什么图标、道具、CG 特效与镜头默认使用 `xanchor 0.5, yanchor 0.5`（正中心 `C`）**：把图钉扎在图片正中央并挂到 `(0.5, 0.5)`（即 `truecenter`），缩放时会向四周均匀扩张，旋转时也会围绕画面中心原地转动。",
          "**九宫格锚点选择器不跳动重定位**：在右侧检查器的「锚点位置」3x3 九宫格（`TL` / `TC` / `TR` / `ML` / `C` / `MR` / `BL` / `BC` / `BR`）中点击任意格子时，编辑器会自动反算新的 `xpos / ypos`，让立绘**原地不动、只换支点**，彻底省去手动换算。",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-presets",
        text: "6 个一键站位快捷按钮详解",
      },
      {
        type: "p",
        text: "检查器顶部内置了 6 个与 Ren'Py 经典站位完全一致的快捷芯片，点击即可立即复位到标准构图，并作为精细拖拽的起点：",
      },
      {
        type: "table",
        headers: ["按钮名称", "对应 Ren'Py 语义", "坐标与锚点参数", "典型用法"],
        rows: [
          ["`left`", "左边缘对齐", "`xpos 0.0 ypos 1.0 xanchor 0.0 yanchor 1.0`", "双人或三人对话时的左侧角色，立绘左边缘紧贴画面左边界"],
          ["`center`", "底部居中（默认）", "`xpos 0.5 ypos 1.0 xanchor 0.5 yanchor 1.0`", "单人特写、主角独白或三人构图中的中心焦点角色"],
          ["`right`", "右边缘对齐", "`xpos 1.0 ypos 1.0 xanchor 1.0 yanchor 1.0`", "双人或三人对话时的右侧角色，立绘右边缘紧贴画面右边界"],
          ["`truecenter`", "画布正中心", "`xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5`", "物品展示、Logo、特效贴图、全屏 CG 以及镜头默认锚点"],
          ["`off-L`", "左侧屏幕外（`offscreenleft`）", "`xpos 0.0 ypos 1.0 xanchor 1.0 yanchor 1.0`", "立绘右边缘紧贴屏幕左边，完全隐藏在画外；适合做入场第 1 帧或退场终点"],
          ["`off-R`", "右侧屏幕外（`offscreenright`）", "`xpos 1.0 ypos 1.0 xanchor 0.0 yanchor 1.0`", "立绘左边缘紧贴屏幕右边，完全隐藏在画外；配合关键帧实现大跨度横穿入场"],
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-transform-layer",
        text: "缩放、镜像、旋转防漂移与层级控制",
      },
      {
        type: "p",
        text: "除了二维位置之外，姿态检查器还提供了一整套实时所见即所得的几何属性控制：",
      },
      {
        type: "ul",
        items: [
          "**等比缩放（`zoom`）与非等比缩放（`xzoom` / `yzoom`）**：`zoom` 支持 `0.05` 到 `8.0` 倍等比放大缩小；在 ATL 底层，水平最终倍率等于 `zoom * xzoom`，垂直最终倍率等于 `zoom * yzoom`，既支持等比推近，也兼容立绘挤压拉伸（Squash & Stretch）。",
          "**一键水平镜像（`水平镜像 / Flip H`）**：点击按钮会将 `xzoom` 在 `1.0` 与 `-1.0` 之间反转，输出 `xzoom -1.0`。当美术只画了「朝右看」的立绘，但剧情需要她站在画面右侧「朝左看」与主角对话时，一键镜像即可解决，无需多导出占体积的反转素材。",
          "**不透明度（`alpha`）**：取值 `0.0`（全透明）到 `1.0`（完全不透明），常用于幽灵/回忆虚影状态或配合关键帧实现平滑淡入淡出。",
          "**3D 纵深（`zpos`）**：默认 `0`，当镜头开启 3D 舞台透视（`perspective True`）后生效，正值更靠近镜头、负值退向背景深处（详见第 10 章）。",
        ],
      },
      {
        type: "h3",
        id: "stage-positioning-rotate-parity",
        text: "为什么旋转必须自动输出 transform_anchor True",
      },
      {
        type: "callout",
        variant: "tip",
        title: "0.00px 级渲染一致性的秘密",
        text: "在原生 Ren'Py 中，默认 `transform_anchor` 为 `False`：这意味着即便你把锚点设在脚底 `(0.5, 1.0)`，一旦设置 `rotate -6.0`，Ren'Py 会把旋转后的包围盒中心重新对齐，导致人物在真机里明显发生位置漂移，与设计器里看到的位置对不上。因此，**只要静态姿态或任意关键帧中存在非零 `rotate`（绝对值 ≥ 0.01°），Visual Editor 就会自动输出 `transform_anchor True` 与 `subpixel True`**，强制引擎以 `(xanchor, yanchor)` 为精确转轴，确保 16:9 舞台预览与 Ren'Py 8.5.2 真机画面对齐误差为 `0.00px`。",
      },
      {
        type: "h3",
        id: "stage-positioning-zorder-guides",
        text: "zorder、behind 层级控制与舞台构图辅助线",
      },
      {
        type: "p",
        text: "多人同屏或前景遮挡物（如课桌、雨丝、光晕）重叠时，选中 `Show`（图片）节点，可在节点检查器中通过两个原生属性精确控制遮挡顺序：",
      },
      {
        type: "ul",
        items: [
          "**`zorder`（整数层级）**：默认所有立绘的 `zorder` 均为 `0`，后出场的盖在先出场的上面。指定数字后，数值越大越靠前，例如前景栏杆设为 `zorder 20`、当前说话主角设为 `zorder 10`、远处路人设为 `zorder -5`。",
          "**`behind`（置于某标签之后）**：填入场上另一个已显示图像的标签名（如 `eileen`），即可把当前图层精准插在它背后，例如 `show sakura_petals behind eileen`，不必重新规划全场 `zorder` 编号。",
          "**顶部 3 个辅助显示开关**：全屏导演顶部提供**安全区（Safe Zone）**（标示画面边缘与底部对话框占位，防止字幕遮挡角色下巴或胸口表情）、**辅助线（Grid）**（三分法构图网格，拖动立绘时会自动触发 `16px` 磁吸对齐，支持吸附画布 `25%` / `1/3` / `50%` / `2/3` / `75%` 与同屏其他角色的中轴线及脚底基线）、以及**轨迹（Path）**（在有预设或关键帧动画时，直接在画面上画出锚点运动路径与节点圆点）。",
        ],
      },
      {
        type: "h2",
        id: "stage-positioning-split-demo",
        text: "实战对照：精确定位、镜像与防漂移旋转",
      },
      {
        type: "split",
        actionTitle: "全屏 16:9 舞台导演操作",
        codeTitle: "生成的标准 Ren'Py ATL 脚本",
        actionText: "以角色 `eileen happy` 在左三分之一处略微前倾、面向右侧对话为例：",
        actionItems: [
          "在节点检查器将 `Z-Order` 设为 `10`，随后双击 16:9 浮窗进入全屏导演。",
          "确认坐标系处于 **`0-1`** 相对模式，直接拖动立绘吸附到左三分线附近（`xpos 0.34`, `ypos 1.0`），将 `xoffset` 微调为 `-12`。",
          "将 `zoom` 设为 `1.08`，点击 **`水平镜像（Flip H）`** 翻转朝向，将 `rotate` 设为 `-6` 度。",
          "点击顶部 **`ATL 代码预览`** 可实时核对代码，确认无误后点击 **`应用并关闭`**。",
        ],
        code: "show eileen happy zorder 10:\n    subpixel True\n    transform_anchor True\n    xpos 0.34 ypos 1.0 xanchor 0.5 yanchor 1.0 xoffset -12 zoom 1.08 xzoom -1.0 rotate -6.0",
      },
      {
        type: "h2",
        id: "stage-positioning-faq",
        text: "常见站位排错问答",
      },
      {
        type: "faq",
        items: [
          {
            q: "为什么我只拖动了一下立绘，代码里就多了 subpixel True 和一堆 xpos/ypos/xanchor/yanchor？",
            a: "`subpixel True` 开启亚像素抗锯齿，能消除缓慢移动或小数缩放时的像素抖动；同时显式输出 `xpos/ypos/xanchor/yanchor` 是为了覆盖 Ren'Py 角色旧站位残留的默认值，确保任何上下文下站位都确定无误。如果你希望使用最简短的默认居中站位，只需不启用自定义变换或点击检查器中的 `Reset Pose`。",
          },
          {
            q: "同一角色换表情（如从 eileen neutral 换到 eileen smile）需要重新拖拽一遍站位吗？",
            a: "不需要。在 Ren'Py 中，只要主标签名（`eileen`）相同，后续只执行 `show eileen smile` 而不改动变换时，引擎会自动继承该角色当前的屏幕位置和缩放；只有当你需要改变她的站位或播放新动作时，才需要展开 16:9 舞台重新设定。",
          },
          {
            q: "多人同屏时，如何快速把两个角色的脚底对齐在同一水平线上？",
            a: "保持顶部**辅助线（Grid）**处于开启状态。拖动第二个角色接近第一个角色底部时，磁吸引擎会自动识别同屏兄弟立绘的 `Baseline`（脚底基线）与 `Align X`（中轴对齐）并弹出高亮对齐线，松手即可实现像素级齐平。",
          },
        ],
      },
    ],
  },
  {
    id: "stage-atl",
    navTitle: "9. ATL 关键帧与 15 套动效实战",
    title: "ATL 关键帧时间轴、15 套预设与调色实战",
    lead: "视觉小说的生命力来自恰到好处的表演节奏：轻快滑入、惊讶一跳、非说话压暗、回忆泛黄与呼吸感律动。本章带你掌握舞台导演底部的三种动效模式、15 套原生 Galgame 演出预设、手把手多段关键帧编排、`matrixcolor` 氛围调色，以及可复用的 `Transform` 变换库。",
    blocks: [
      {
        type: "figure",
        src: "./assets/guide/stage-presets.png",
        alt: "16:9 舞台导演底部的 15 套 Galgame 动效预设与参数调优区",
        caption: "全屏舞台导演底部的「预设动效」面板：一键套用入场、退场与表演动效，通过 Duration、Intensity 与 Warper 实时微调并可随时转为关键帧继续深化。",
      },
      {
        type: "h2",
        id: "stage-atl-modes",
        text: "三种动效模式：如何选择最省时的路径",
      },
      {
        type: "p",
        text: "全屏舞台导演底部的动效坞（Motion Dock）提供三个标签页：**`静态站位（Static）`**、**`预设动效（Presets）`** 与 **`关键帧时间轴（Keyframes）`**。不同演出需求对应不同的最佳模式：",
      },
      {
        type: "table",
        headers: ["模式标签", "底层状态", "何时选用", "典型产物"],
        rows: [
          [
            "**静态站位（Static）**",
            "`mode: none`",
            "只需固定摆放立绘/道具位置、缩放、旋转或静态调色，不需要随时间变化的位移动画",
            "单行静态 ATL 属性（配合场景转场 `with dissolve` 即可自然切换）",
          ],
          [
            "**预设动效（Presets）**",
            "`mode: preset`",
            "80% 的日常 Galgame 表演：角色入场、离场、点头、惊讶跳起、受击震动、呼吸循环、发言高亮/非发言变暗",
            "一键生成标准多段 ATL 缓动语句，可通过滑块微调时长、幅度与缓动曲线",
          ],
          [
            "**关键帧时间轴（Keyframes）**",
            "`mode: keyframes`",
            "需要多拍连贯演出（如「左滑入 → 停顿 0.2s → 放大靠近」）、自定义抛物路径、或同时编排位移与色调渐变",
            "按时间顺序编译每帧的 `pause` 与 `warper duration props...` 语句，支持时间轴拖拽预览",
          ],
        ],
      },
      {
        type: "h2",
        id: "stage-atl-presets",
        text: "15 套内置 Galgame 演出预设全表",
      },
      {
        type: "p",
        text: "针对立绘与常规图层，Visual Editor 内置了 **15 套高频 Galgame 动效预设**，按「入场」「退场」「表演与氛围」三大类组织。点击任意预设按钮会立即在 16:9 舞台上试播效果（此外，编辑 `Camera` 节点时还会自动显示另外 3 套镜头专用预设，详见第 10 章）：",
      },
      {
        type: "table",
        headers: ["分类", "预设名称（中 / 英）", "默认时长与曲线", "核心动画效果说明"],
        rows: [
          ["入场", "**左侧滑入** / `Slide In (Left)`", "`0.48s` · `easeout_quad`", "从当前位置偏左 `280px` 且全透明滑入到位并淡入"],
          ["入场", "**右侧滑入** / `Slide In (Right)`", "`0.48s` · `easeout_quad`", "从当前位置偏右 `280px` 且全透明滑入到位并淡入"],
          ["入场", "**底部升起** / `Rise From Bottom`", "`0.45s` · `easeout_cubic`", "从下方 `140px` 处全透明平滑上浮至目标站位，适合坐起或探头登场"],
          ["入场", "**淡入放大** / `Fade & Zoom In`", "`0.42s` · `easeout_quad`", "从略微缩小状态（约 `0.88x`）全透明淡入并放大至目标尺寸，极具登场焦点感"],
          ["退场", "**向左滑出** / `Slide Out (Left)`", "`0.42s` · `easein_quad`", "从当前姿态加速向左滑动 `280px` 并淡出至全透明"],
          ["退场", "**向右滑出** / `Slide Out (Right)`", "`0.42s` · `easein_quad`", "从当前姿态加速向右滑动 `280px` 并淡出至全透明"],
          ["退场", "**渐隐退场** / `Fade Out`", "`0.35s` · `easeout`", "原地平滑将 `alpha` 降至 `0.0`，适合思绪消散或安静离场"],
          ["表演", "**点头确认** / `Nod`", "`0.36s` · `ease`", "分两拍下沉 `28px` 再回弹至原位，模拟自然点头应答"],
          ["表演", "**惊讶小跳** / `Surprise Hop`", "`0.34s` · `easeout_quad` + `easein_quad`", "快速向上跳起 `46px` 后加速落回原位，表达吃惊、害羞或兴奋"],
          ["表演", "**受击抖动** / `Impact Shake`", "`0.32s` · `linear` 5 段衰减", "以 `±24px` 左右高频往复震荡并逐步衰减回正，适合受到惊吓或打击"],
          ["表演", "**凑近镜头** / `Step Closer`", "`0.45s` · `easeout_cubic`", "等比放大 `1.14x` 并略微下移 `24px`，营造角色向前迈步贴近玩家的压迫感或亲密感"],
          ["表演", "**轻微呼吸循环** / `Breathing Loop`", "`2.40s` · `ease`（默认循环）", "以 `6px` 极细微幅度上下缓慢起伏并自动附加 `repeat`，赋予静态立绘生命感"],
          ["氛围", "**非说话变暗** / `Dim (Not Speaking)`", "`0.25s` · `ease`", "通过 `matrixcolor` 将亮度压低 `-0.28`、饱和度降至 `0.78`，突出当前正在发言的另一角色"],
          ["氛围", "**聚焦提亮复位** / `Highlight Speaker`", "`0.22s` · `easeout_quad`", "轻微放大 `1.03x` 并将 `matrixcolor` 平滑复位为 `IdentityMatrix()`，让发言者重新成为视觉中心"],
          ["氛围", "**回忆泛黄滤镜** / `Flashback Sepia`", "`0.60s` · `ease`（立绘与镜头通用）", "平滑过渡到 `SepiaMatrix(0.75)` 与暖纸色 `TintMatrix(\"#ffeed4\")`，一键进入回忆杀氛围"],
        ],
      },
      {
        type: "h3",
        id: "stage-atl-preset-tuning",
        text: "预设参数微调与一键转为关键帧",
      },
      {
        type: "p",
        text: "选中任意预设后，面板右侧会展开 4 个微调控件和一个进阶转换按钮：",
      },
      {
        type: "ul",
        items: [
          "**Duration（时长）**：滑块范围 `0.1s` 到 `4.0s`。喜剧节奏适合缩短到 `0.25s-0.35s`，悬疑或抒情戏份可拉长到 `0.8s-1.5s`。",
          "**Intensity（强度倍率）**：滑块范围 `0.2x` 到 `2.5x`。它会自动按比例缩放滑入距离、跳跃高度、抖动振幅或滤镜深浅（例如把「惊讶小跳」调到 `1.6x` 就是夸张弹跳，调到 `0.5x` 就是轻微一颤）。",
          "**Warper（缓动曲线）**：自由替换默认曲线，例如把「左侧滑入」改为 `easeout_back` 即可获得带微弱刹车回弹的活泼入场感。",
          "**Repeat loop（循环播放）**：勾选后会在生成的 ATL 末尾自动追加 `repeat` 语句，让动作持续循环直至下一个 `show` 或 `hide` 打断。",
          "**转为关键帧精调（Convert to Keyframes）**：当你喜欢某个预设的骨架、但还想在末尾追加停顿或第二段动作时，点击该按钮即可把预设无损展开为独立的关键帧节点，直接进入时间轴继续魔改。",
        ],
      },
      {
        type: "h2",
        id: "stage-atl-keyframes-tutorial",
        text: "手把手实战：三段式关键帧入场演出",
      },
      {
        type: "p",
        text: "下面我们通过一个经典戏剧桥段 **「左滑入 → 停顿 0.2s → 轻微放大靠近」**，完整演练关键帧时间轴的制作流程：",
      },
      {
        type: "steps",
        items: [
          {
            title: "建立起点姿态（基础位与第 1 帧）",
            text: "选中节点 `show eileen smile`，双击浮窗进入全屏舞台导演。点击底部 **`关键帧时间轴（Keyframes）`** 标签页。先点击 **`+ 添加关键帧`** 建立 `KF #1`，将其 `Duration (s)` 设为 `0`（表示瞬间就位），在右侧检查器设为 `xpos 0.18`、`ypos 1.0`、`zoom 1.0`、`alpha 0.0`（角色待命在左侧略偏外且全透明）。",
          },
          {
            title: "添加第 2 帧：顺滑左滑入场",
            text: "点击 **`+ 添加关键帧`** 生成 `KF #2`。直接用鼠标在 16:9 舞台上把 Eileen 拖到画面左侧黄金构图位（`xpos 0.36`），在检查器把 `alpha` 改回 `1.0`。然后在底部时间轴把 `KF #2` 的 `Duration (s)` 设为 `0.45`，`Pause Before (s)` 保持 `0`，`Warper` 选为 `easeout_cubic`（先快后慢平稳刹停）。",
          },
          {
            title: "添加第 3 帧：停顿 0.2s 后轻微放大靠近",
            text: "再次点击 **`+ 添加关键帧`** 生成 `KF #3`。把 `Pause Before (s)` 设为 `0.2`（让角色站稳呼吸 0.2 秒再凑近），`Duration (s)` 设为 `0.38`，`Warper` 选为 `easeout_back`（带轻微弹性过冲）。在右侧检查器将 `zoom` 调至 `1.08`，`yoffset` 设为 `18`。",
          },
          {
            title: "拖拽时间轴、试播并核对 ATL 代码",
            text: "拖动时间轴工具栏上的进度滑块（Scrubber）逐帧检查轨迹，或点击顶部 **`播放（Play）`** 观看 `0.00s / 1.03s` 的连续演出。打开顶部 **`ATL 代码预览（ATL Preview）`** 抽屉确认生成代码，最后点击 **`应用并关闭`**。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "三段式关键帧编排结果（内联 ATL）",
        codeTitle: "自动生成的原生 Ren'Py 关键帧代码",
        actionText: "保持底部导出模式为默认的 **`内联 ATL（Inline ATL）`**，编辑器会直接将时间轴编译到当前 `show` 语句块内：",
        actionItems: [
          "`KF #1`（`duration: 0`）：直接输出为瞬时初始化行，不耗费动画时间。",
          "`KF #2`（`duration: 0.45`, `easeout_cubic`）：平滑滑动并恢复不透明度。",
          "`KF #3`（`pauseBefore: 0.2`, `duration: 0.38`, `easeout_back`）：自动先输出 `pause 0.2`，再执行弹性放大靠近。",
        ],
        code: "show eileen smile:\n    subpixel True\n    xpos 0.36 ypos 1.0 xanchor 0.5 yanchor 1.0\n    xpos 0.18 ypos 1.0 zoom 1.0 alpha 0.0\n    easeout_cubic 0.45 xpos 0.36 alpha 1.0\n    pause 0.2\n    easeout_back 0.38 zoom 1.08 yoffset 18",
      },
      {
        type: "h3",
        id: "stage-atl-warpers",
        text: "12 种 Ren'Py 原生缓动曲线（Warper）速查",
      },
      {
        type: "p",
        text: "Visual Editor 的前端实时预览器完整复刻了 Ren'Py 内核 `renpy/atl.py` 的数学公式，确保 12 种内置缓动曲线在编辑器与真机里的速度曲线分毫不差：",
      },
      {
        type: "table",
        headers: ["曲线家族", "可选 Warper 名称", "运动物理手感", "推荐演出用途"],
        rows: [
          ["匀速", "`linear`", "全程恒定速度，无加减速", "镜头恒速横摇、受击高频抖动、机械物体平移、滚动字幕"],
          ["正弦标准", "`ease` / `easein` / `easeout`", "最柔和的自然起步与停顿", "呼吸循环、非说话变暗、回忆泛黄过渡、舒缓淡入淡出"],
          ["二次方", "`easein_quad` / `easeout_quad`", "轻盈干净的加减速，视觉小说主力曲线", "日常左右滑入（`easeout_quad`）、加速滑出（`easein_quad`）、惊讶小跳"],
          ["三次方", "`easein_cubic` / `easeout_cubic`", "起步更猛、刹车尾段更绵长优雅", "大跨度登场、镜头推进特写、情感高潮时的缓慢拉近"],
          ["回弹过冲", "`easein_back` / `easeout_back`", "冲过目标点一小段后再弹回（`easein_back` 先蓄力后冲出）", "元气角色弹出、对话框/道具 Q 弹出现、戏剧化突然凑近"],
          ["弹性落地", "`easein_bounce` / `easeout_bounce`", "像皮球落地一样连续回弹衰减", "Q 版角色跳落、搞笑摔倒、宝箱或徽章掉落桌面"],
        ],
      },
      {
        type: "h2",
        id: "stage-atl-matrixcolor",
        text: "matrixcolor 氛围调色与动态滤镜过渡",
      },
      {
        type: "p",
        text: "在右侧检查器下方展开 **「明暗与色调（matrixcolor）」**，你无需在 Photoshop 里为同一套立绘重复导出「黄昏版」「夜晚版」「回忆版」「变暗版」，一套原图即可实时渲染多种光影氛围：",
      },
      {
        type: "tabs",
        id: "stage-atl-color-tabs",
        tabs: [
          {
            label: "5 个一键氛围预设",
            blocks: [
              {
                type: "table",
                headers: ["预设按钮", "亮度 / 饱和度 / 对比度 / 怀旧 / 着色", "典型场景"],
                rows: [
                  ["**还原（Reset）**", "`0` / `1.0` / `1.0` / `0` / `#ffffff`", "一键清空所有滤镜，在关键帧中自动生成 `IdentityMatrix()` 平滑退回原色"],
                  ["**非说话变暗（Dim）**", "`-0.28` / `0.78` / `1.0` / `0` / `#ffffff`", "双人或多人对话时压暗旁听者，让玩家目光瞬间锁定当前发言人"],
                  ["**回忆泛黄（Flashback）**", "`-0.05` / `0.8` / `1.05` / `0.72` / `#ffeed4`", "往事倒叙、老照片过场、梦境片段"],
                  ["**黄昏暖调（Sunset）**", "`+0.04` / `1.15` / `1.04` / `0.15` / `#ffc999`", "放学后的教室、夕阳天台告白，让人物融入暖橙环境光"],
                  ["**夜晚冷调（Night）**", "`-0.18` / `0.85` / `1.08` / `0` / `#9cb8e8`", "深夜街道、月光庭院、悬疑潜入，赋予立绘自然冷蓝暗部"],
                ],
              },
            ],
          },
          {
            label: "手动滑块进阶调色",
            blocks: [
              {
                type: "ul",
                items: [
                  "**黑白单色（Monochrome）**：将 `Saturation`（饱和度）拉到 `0`，`Contrast`（对比度）微调至 `1.15`，即可获得电影感黑白定格画面，非常适合震惊或悲剧转折。",
                  "**高光提亮聚焦（Vivid Highlight）**：将 `Brightness` 轻推至 `+0.06`、`Saturation` 设为 `1.22`、`Contrast` 设为 `1.08`，适合魔法觉醒或情绪爆发高光帧。",
                  "**跨关键帧平滑变色**：在 `Keyframes` 模式下，选中不同关键帧并分别点击氛围预设或拖动滑块，Ren'Py 会自动在两个颜色矩阵之间逐帧插值（例如在 0.8 秒内从黄昏暖调渐变到夜晚冷调，或从黑白慢慢恢复色彩）。",
                ],
              },
            ],
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "恢复原色时的 IdentityMatrix() 自动补全机制",
        text: "在 Ren'Py ATL 中，如果第 1 帧设置了非中性 `matrixcolor`，而第 2 帧想恢复正常原色却省略 `matrixcolor` 字段，引擎会保持第 1 帧的滤镜不恢复。Visual Editor 的编译器会自动追踪整条时间轴：只要前序基础位或关键帧出现过调色，后续还原原色的关键帧会自动输出 `matrixcolor IdentityMatrix()`，确保颜色平滑退回。",
      },
      {
        type: "h2",
        id: "stage-atl-inline-vs-transform",
        text: "内联 ATL 与可复用 Transform 变换库",
      },
      {
        type: "p",
        text: "如果某个演出动作（例如「天台黄昏登场并从暗部聚焦提亮」）全剧本只用一次，保持底部导出栏为 **`内联 ATL（Inline ATL）`** 最省心；但如果你打算在几十个场景中反复复用同一套签名入场动作，就应该把它存进左侧边栏的 **变换库（Transforms）**：",
      },
      {
        type: "steps",
        items: [
          {
            title: "为动效起一个清晰的英文标识符",
            text: "在全屏导演底部右侧的导出栏中，在输入框填入合法名称（例如 `ve_rooftop_enter`；即便输入空格或横线，编辑器也会自动规范化为合法的 Ren'Py 标识符）。",
          },
          {
            title: "点击「存为复用变换（Save to Transforms）」",
            text: "系统会立即在全局变换库创建一条 `transform ve_rooftop_enter:` 定义，并自动把当前节点的导出模式切换为 **`复用 Transform（Reusable Transform）`**。",
          },
          {
            title: "在任意其他节点一键复用与全局同步修改",
            text: "之后在其他 `Show` 节点的检查器 `At Transform` 下拉框中直接选取 `ve_rooftop_enter` 即可。未来你想微调整个项目的入场节奏，只需在左侧 **变换库** 打开它修改一次，全工程引用它的数十个镜头都会同步更新！",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "保存为可复用 Transform 并在场景中调用",
        codeTitle: "生成的全局 transform 定义与精简调用",
        actionText: "将「黄昏暖调入场 → 聚焦提亮」存为 `ve_rooftop_enter` 后，导出脚本会自动将定义与调用干净分离：",
        actionItems: [
          "在导出栏输入 `ve_rooftop_enter` 并点击 **`存为复用变换`**。",
          "全局定义块自动生成可跨章节共享的 `transform ve_rooftop_enter:`。",
          "剧情标签内不再堆砌冗长缩进，仅需一行优雅的 `show eileen smile at ve_rooftop_enter`。",
        ],
        code: "# 全局变换库定义（所有章节可复用）\ntransform ve_rooftop_enter:\n    subpixel True\n    xpos 0.35 ypos 1.0 xanchor 0.5 yanchor 1.0\n    xoffset -220 alpha 0.0 matrixcolor BrightnessMatrix(-0.18) * SaturationMatrix(0.85) * TintMatrix(\"#9cb8e8\")\n    easeout_cubic 0.5 xoffset 0 alpha 1.0\n    ease 0.35 matrixcolor BrightnessMatrix(0.04) * ContrastMatrix(1.04) * SaturationMatrix(1.15) * SepiaMatrix(0.15) * TintMatrix(\"#ffc999\")\n\n# 剧情标签内的极简调用\nshow eileen smile at ve_rooftop_enter",
      },
      {
        type: "h2",
        id: "stage-atl-faq",
        text: "ATL 动效与调色常见问答",
      },
      {
        type: "faq",
        items: [
          {
            q: "为什么我套用了「轻微呼吸循环」之后，角色在对话推进时一直在动，怎么停下来？",
            a: "`repeat` 会让当前 ATL 一直循环播放，直到你对同一角色执行新的 `show`（带新站位/动作或应用 `reset`）或 `hide`。这正是呼吸待机动画的理想行为：只要角色留在场上就持续轻柔呼吸，退场或切换其他表演动作时会自动平滑接管。",
          },
          {
            q: "浏览器舞台里预览的 matrixcolor 效果，和真机 Ren'Py 会有一点色差吗？",
            a: "浏览器 16:9 舞台使用 CSS 滤镜高速近似模拟亮度、对比度、饱和度与怀旧色调，用于快速构图与节奏调校；导出到 `.rpy` 时则生成标准的 `BrightnessMatrix * ContrastMatrix * SaturationMatrix * SepiaMatrix * TintMatrix` 硬件着色器矩阵乘法。若对精细肤色与 `TintMatrix` 混合度有严苛要求，可随时点击全屏导演顶部的「真机试玩（Run in Ren'Py）」一键在真引擎中直接核验当前节点。",
          },
          {
            q: "预设里的「向左滑出」播完后，角色已经全透明了，还需要补一个 Hide 节点吗？",
            a: "强烈建议在滑出/渐隐结束后补接一个 `Hide` 节点（或在恰当的停顿后隐藏）。因为 `alpha 0.0` 只是视觉上看不见，角色图层依然驻留在内存中；显式 `hide` 可以释放显示层级，避免后续场景误以为该角色仍在场上。",
          },
        ],
      },
    ],
  },
  {
    id: "stage-camera-splash",
    navTitle: "10. 镜头运镜、转场与开场演出",
    title: "镜头运镜、转场、节奏控制与开场演出",
    lead: "当单个立绘站稳并活起来之后，真正拉开作品电影感差距的是导演级调度：通过 `Camera` 镜头节点做推拉特写与 3D 舞台视差、清晰区分 `with` 全屏转场与 ATL 动效、用 `Pause` 与 `Window` 掌控留白呼吸感，并打造一套从 `presplash.png` 到 `splashscreen` 丝滑过渡的专业开场片头。",
    blocks: [
      {
        type: "h2",
        id: "stage-camera-splash-camera",
        text: "Camera 镜头节点：推拉特写、横摇与 3D 舞台",
      },
      {
        type: "p",
        text: "在传统做法里，想要给角色来一个「镜头推近特写」，往往要同时放大背景和场上每一个角色，一旦比例算错就会穿帮。使用 **`镜头（Camera）`** 节点可以直接操控 Ren'Py 的 `master` 图层摄影机，对整个场景（背景 + 全部角色）做整体缩放、平移、旋转甚至 3D 纵深运镜。",
      },
      {
        type: "ul",
        items: [
          "**3 套镜头专属预设**：选中 `Camera` 节点并展开全屏 16:9 舞台导演后，底部预设面板会自动切换为镜头专用预设：**镜头推进特写（`cam_zoom_in`，默认 `0.8s` `easeout_cubic`）**、**镜头拉远复位（`cam_zoom_out`，平滑回归 `0.5, 0.5, zoom 1.0, rotate 0`）**、**镜头震动（`cam_shake`，5 段衰减震屏）**，以及通用的**回忆泛黄滤镜（`flashback_sepia`）**。",
          "**推近特写与宽背景横摇**：切到 `Keyframes` 模式后，先用 `KF #1` 固定开场构图，再在 `KF #2` 调节 `xpos / ypos` 对准角色面部并增大 `zoom`（如 `1.28`），就能做出电影级缓缓推焦；如果背景图宽度超过 `1920px`，配合平移 `xpos` 即可做出水平横摇扫景（Pan）效果。",
          "**平滑复位 vs 瞬间复位**：想要柔和拉回全景，在后续插入一个 `Camera` 节点并选用「镜头拉远复位」预设；如果想在切换新场景时立刻归零所有镜头偏移与 3D 透视，只需在 `Camera` 检查器勾选 **`重置镜头回默认视角（Reset camera to default view）`**，它会输出干净的裸语句 `camera`。",
        ],
      },
      {
        type: "h3",
        id: "stage-camera-splash-camera-anchor",
        text: "为什么编辑器始终为镜头输出显式锚点（<0.5px 精准对齐）",
      },
      {
        type: "callout",
        variant: "tip",
        title: "告别 Ren'Py 镜头放大时「往左上角跑偏」的顽疾",
        text: "原生 Ren'Py 的 `camera:` 语句如果不写锚点，默认以画布左上角 `(0, 0)` 为缩放基准，手写 `zoom 1.3` 时画面往往会莫名其妙朝左上角裁切。Visual Editor 在生成镜头 ATL 时，**始终显式输出 `xpos`、`ypos`、`xanchor`、`yanchor`**（镜头默认居中为 `0.5 0.5 0.5 0.5`），确保缩放中心、平移方向和取景框与 Ren'Py `master` 图层的实际渲染误差严格控制在 **`<0.5px`** 以内。",
      },
      {
        type: "h3",
        id: "stage-camera-splash-3d-stage",
        text: "启用 3D 舞台透视（perspective True）与 zpos 视差景深",
      },
      {
        type: "p",
        text: "想让 2D 视觉小说拥有接近 Live2D 场景或 2.5D 摄影机的空间纵深感，只需两步即可激活 Ren'Py 8 内置的 3D 舞台：",
      },
      {
        type: "steps",
        items: [
          {
            title: "在 Camera 节点开启 3D 透视",
            text: "选中 `Camera` 节点，在右侧检查器勾选 **`启用 3D 舞台透视 (perspective True)`**。导出时会在 `camera:` 块首行自动写入 `perspective True`。",
          },
          {
            title: "给远、中、近景图层分配不同的 zpos",
            text: "打开各个背景或立绘节点的全屏 16:9 舞台导演，在右侧姿态面板设置 `zpos (3D)`：例如远处背景设为 `-260`（向屏幕深处退后，可略微调大 `zoom` 补满边缘），中景主角保持 `0`，前景树枝或近处角色设为 `+120`（更靠近镜头）。",
          },
          {
            title: "横向移动或推进镜头，观察真实视差",
            text: "当 `Camera` 节点发生 `xpos / xoffset` 平移或 `zoom` 推进时，距离摄影机更近的前景会比远景移动更快，自然呈现电影级多层次视差景深。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "Camera 节点：3D 透视推进特写与平滑复位",
        codeTitle: "生成的标准 Ren'Py Camera 脚本",
        actionText: "先用背景与立绘布置纵深，再通过两个 `Camera` 节点完成「3D 推近特写 → 剧情台词 → 拉远复位」：",
        actionItems: [
          "第 1 个 `Camera` 节点：勾选 **`启用 3D 舞台透视 (perspective True)`**，在全屏舞台导演中设置 `0.8s` `easeout_cubic` 推向右侧人物脸部（`xpos 0.38 ypos 0.42 zoom 1.28`）。",
          "中间穿插 1 到 2 个关键台词 `Dialogue` 节点，特写视角会在台词期间持续保持。",
          "第 2 个 `Camera` 节点：勾选 **`重置镜头回默认视角`**（或使用「镜头拉远复位」预设），恢复默认全景。",
        ],
        code: "# 推进特写并启用 3D 舞台透视\ncamera:\n    perspective True\n    subpixel True\n    xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5\n    easeout_cubic 0.8 xpos 0.38 ypos 0.42 zoom 1.28\n\neileen \"你刚才说的话，是真的吗？\"\n\n# 瞬间重置镜头（若需平滑拉回可用 cam_zoom_out 预设）\ncamera",
      },
      {
        type: "h2",
        id: "stage-camera-splash-transition",
        text: "转场节点（with）与 ATL 动效的本质区别",
      },
      {
        type: "p",
        text: "初学者最容易混淆的两个概念是**转场节点（`Transition`，生成 `with ...`）**和**立绘 ATL 动效（生成 `at ...` 或缩进 ATL 块）**。记住下面这张对照表，从此不再用错：",
      },
      {
        type: "table",
        headers: ["对比维度", "转场节点（Transition / with）", "舞台 ATL 动效（Presets / Keyframes）"],
        rows: [
          ["**作用对象**", "作用于**整帧画面对比**（把上一刻画面与刚刚执行完的所有 `scene / show / hide` 结果混合过渡）", "作用于**单个图层、立绘或 Camera** 的属性轨迹（位置、缩放、旋转、透明度、色调）"],
          ["**是否阻塞后续台词**", "默认阻塞至转场播完（玩家点击可跳过），适合切场、全屏黑淡入、震屏瞬间", "非阻塞！立绘一边滑入、呼吸或缓慢变色，玩家可同时阅读下方新弹出的台词"],
          ["**组合使用技巧**", "连续放多个 `scene` + `show` 节点，再在末尾统一接 **1 个** `Transition (dissolve)`，即可让新背景和全部新角色**同时**淡入", "给单个角色加 `Slide In` 或 `Surprise Hop`，再给整场切换背景加 `with fade`，两者各司其职"],
        ],
      },
      {
        type: "p",
        text: "`转场（Transition）` 节点的检查器下拉框内置了 18 个常用 Ren'Py 原生预设，覆盖绝大多数剪辑需求：",
      },
      {
        type: "table",
        headers: ["分类", "常用转场名称", "视觉效果与适用场景"],
        rows: [
          ["柔和切换", "`dissolve` / `fade`", "`dissolve` 为 0.5 秒柔和叠化（最万能）；`fade` 为先黑场再亮起（适合时间跳跃、换天、换章节）"],
          ["位置补间", "`move` / `ease`", "当场上已显示的角色通过新 `show` 改变了站位时，自动将其从旧位置丝滑滑移到新位置"],
          ["冲击震屏", "`vpunch` / `hpunch`", "`vpunch` 垂直震动（摔倒、拍桌、雷击）；`hpunch` 水平震动（挨耳光、剧烈撞击）"],
          ["风格化擦除", "`wipeleft` / `wiperight` / `wipeup` / `wipedown` / `pixellate`", "方向擦除切镜（像翻页或时间流逝）；`pixellate` 像素马赛克溶解（适合回忆、梦境、游戏内切屏）"],
          ["滑移与光圈", "`slideleft` / `slideright` / `slideup` / `slidedown` / `irisin` / `irisout`", "整屏推拉切景与圆形光圈聚拢/展开（喜剧落幕、望远镜视角切换）"],
          ["自定义参数转场", "`blinds`、`Dissolve(0.8)`、`Fade(0.5, 0.3, 0.5)`", "若需百叶窗 `blinds` 或自定义时长（如 `Dissolve(0.8)`），可在 `Variables / Define` 定义 `define slow_dissolve = Dissolve(0.8)`，或用 `Script` 节点直接写 `with Dissolve(0.8)` / `with blinds`"],
        ],
      },
      {
        type: "h2",
        id: "stage-camera-splash-pacing",
        text: "节奏控制：Pause 停顿与 Window 对话框显隐",
      },
      {
        type: "p",
        text: "好剧本离不开「留白」。在 Visual Editor 中，**`停顿（Pause）`** 节点把 Ren'Py 的**时间停顿（`pause`）**与**对话框显隐（`window`）**合二为一，你可以在同一个检查器面板里精细控制所有节奏细节：",
      },
      {
        type: "ul",
        items: [
          "**限时停顿（`pause 0.8`）**：在「停顿时长（秒）」填入数字（如 `0.8`）并勾选「输出 pause 停顿语句」。画面静止 0.8 秒后自动继续，玩家提前点击鼠标也可跳过。适合场景切换后的短暂喘息或音效落点。",
          "**等待点击停顿（裸 `pause`）**：勾选「输出 pause 停顿语句」，但将「停顿时长」**留空**。游戏会一直停留在当前纯画面，直到玩家主动点击才继续！非常适合展示精美事件 CG、信件特写或风景全貌。",
          "**强制不可跳过停顿（`Hard pause`）**：勾选 **`强制停顿（禁止点击跳过）`** 后，会生成 `$ renpy.pause(0.8, hard=True)`。玩家在倒计时内无法误触跳过，适合恐怖跳吓、关键转折留白或开场版权提示。",
          "**对话框显隐（`Dialogue Window`）**：如果只想切换对话框而不停顿，只需取消勾选「输出 pause 停顿语句」，再选择对应模式：`window hide`（干净隐藏对话框，展示无遮挡 CG）、`window show`（在无台词停顿前提前拉出空对话框）、`window auto`（交由 Ren'Py 在切场与停顿期间自动淡出对话框，台词到来时再自动淡入）。",
        ],
      },
      {
        type: "h2",
        id: "stage-camera-splash-opening",
        text: "完整开场演出实战：presplash.png 与 splashscreen",
      },
      {
        type: "p",
        text: "商业级视觉小说启动时，通常由两个无缝衔接的环节组成：**引擎加载期间瞬间弹出的预载图（`presplash.png`）**，以及**进入主菜单前自动播放的制作组片头动画（`label splashscreen`）**。在 Visual Editor 里三步即可全部配齐：",
      },
      {
        type: "steps",
        items: [
          {
            title: "第 1 步：在 GUI 设计器上传启动预载图（presplash.png）",
            text: "点击顶部切换进入 **GUI 设计器（GUI Studio）** → 打开 **`美术素材（Artwork）`** 标签页 → 在「背景与遮罩」分类下找到 **`启动预载图 (presplash.png)`** 槽位并上传图片（支持带透明通道的异形工作室 Logo PNG）。导出时会直接保存到 `game/presplash.png`，玩家双击游戏 `.exe` 后在 Python 脚本初始化的零点几秒内就会立刻看到它。",
          },
          {
            title: "第 2 步：在顶部标签栏一键创建「+ 开场画面」",
            text: "回到节点图工作台，点击顶部标签栏上的 **`+ 开场画面`** 按钮。编辑器会自动创建 Ren'Py 保留的特殊标签 **`label splashscreen`**（若已存在则直接跳转过去），并为你预置一条开箱即用的起手链路（`Scene Black` → `Pause 0.8s + window hide` → `Splash Title` → `Pause 1.0s` → `Return`）。",
          },
          {
            title: "第 3 步：改造为工作室 Logo 淡入淡出片头",
            text: "将工作室 Logo 图片添加到资源库（如命名为 `studio_logo`），把预置链里的文字节点替换为 `Show studio_logo`（在 16:9 舞台点 `truecenter` 居中），前后分别接上 `Transition (dissolve)`、`Pause (1.5s)`、`Scene black`、`Transition (fade)`，末尾保留 `Flow (return)` 节点即可。",
          },
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "生死攸关的铁律：splashscreen 末尾必须使用 return，绝不能用 jump start！",
        text: "在 Ren'Py 启动生命周期中，引擎会自动调用 `label splashscreen`，并期待它通过 **`return`** 交还控制权，随后顺理成章地打开**主菜单（Main Menu）**。如果你在片头末尾误用了 `jump start`，玩家每次打开游戏都会直接绕过主菜单被强行扔进第一章，根本无法读取存档或进入设置！务必保持末尾节点为 **`Flow` 节点的 `return` 模式**。",
      },
      {
        type: "split",
        actionTitle: "完整工作室 Logo 开场片头节点链",
        codeTitle: "生成的标准 label splashscreen 脚本",
        actionText: "配合已上传到 `game/presplash.png` 的启动预载图，下面这条 7 节点链即可实现完整的商业游戏开场演出：",
        actionItems: [
          "`Image (scene black)`：先铺纯黑底幕。",
          "`Pause (window hide, 0.4s)`：隐藏对话框并留出 0.4 秒黑屏过渡。",
          "`Image (show studio_logo)` + 16:9 舞台点击 `truecenter` 居中，接 `Transition (dissolve)` 柔和浮现（需要更慢的 0.8 秒淡入可用 `Script` 写 `with Dissolve(0.8)`）。",
          "`Pause (1.5s)`：让玩家看清工作室标志 1.5 秒（勾选 `Hard pause` 可防误点跳过）。",
          "`Image (scene black)` → `Transition (fade)` 柔和淡出黑场 → `Flow (return)` 交还控制权进入主菜单。",
        ],
        code: "label splashscreen:\n    scene black\n    window hide\n    pause 0.4\n    show studio_logo:\n        subpixel True\n        xpos 0.5 ypos 0.5 xanchor 0.5 yanchor 0.5\n    with Dissolve(0.8)\n    pause 1.5\n    scene black\n    with fade\n    return",
      },
      {
        type: "h2",
        id: "stage-camera-splash-faq",
        text: "运镜、转场与开场演出常见问答",
      },
      {
        type: "faq",
        items: [
          {
            q: "为什么我给角色设置了 Camera 推进特写后，切到下一张新背景时画面还是放大的？",
            a: "在 Ren'Py 中，`scene` 语句只负责清空旧背景和立绘，**不会自动重置 `camera` 状态**！因此，每当你用镜头推近、平移或旋转完一段特写后，切场前务必再放一个勾选了「重置镜头回默认视角」的 `Camera` 节点（输出 `camera`），让视角干净复位。",
          },
          {
            q: "为什么我在 Scene 节点后面直接接了 Dialogue，却没有看到过渡动画？",
            a: "节点图中 `Image (scene)` 只负责声明新背景，默认是瞬切。如果希望有淡入或黑场过渡，必须在 `Scene`（以及同时出场的 `Show`）节点之后、紧挨着下一条 `Dialogue` 之前插入一个 `Transition`（如 `dissolve` 或 `fade`）节点。",
          },
          {
            q: "在编辑器里试玩（Play）时，为什么没有先播放 splashscreen？",
            a: "从某个剧情节点点击「从当前节点真机试玩」会直接跳转到你选中的节点以节省调试时间；想完整验收 `presplash.png` → `splashscreen` → 主菜单的全流程，请点击顶部主工具栏的正常 **启动游戏（Launch / Play）** 从头运行工程。",
          },
        ],
      },
    ],
  }
);
