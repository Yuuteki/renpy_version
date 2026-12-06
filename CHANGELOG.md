# Changelog

本文件记录这个 Ren'Py 可视化编辑分支的重要更新。

## [1.0.0] - 2026-12-06

### Added

- **统一单时间轴 NLE + 剪映式 16:9 舞台导演与专业动画工作台（[director_modal.js](visual_editor/src/stage/director_modal.js)、[stage_renderer.js](visual_editor/src/stage/stage_renderer.js)、[atl_engine.js](visual_editor/src/stage/atl_engine.js)、[transition_builder.js](visual_editor/src/core/transition_builder.js)、[frame_anim_editor.js](visual_editor/src/stage/frame_anim_editor.js)）**：
  - **默认「静态」/ 一键「动画」双工作态**：未做动画的节点默认进入满屏干净的 **静态** 摆位态（隐藏时间轴与关键帧菱形）；切至 **动画**（或点击右侧「动画」预设页）立即展开统一固定比例 NLE 时间轴并在后台静默开启自动 K 帧，切回静态时自动暂存动画防止误丢。
  - **可缩放画外工作区（Pasteboard）与 60 步弹窗内撤销/重做**：支持画布滚轮缩放（`35%–250%`）、中键 / `Alt+拖拽` 平移、画外半透明遮罩、实时拖拽 HUD，以及 `Ctrl+Z / Ctrl+Y`、`Delete`、`Ctrl+C / Ctrl+V` 关键帧复制粘贴与 `, / .` 步进。
  - **剪映式右侧「画面 | 动画」检查器**：`画面` 内含首屏全露的 `基础`（缩放、等比开关、位置、360° 旋钮、6 向对齐 & 翻转、标签滑动改数、Ren'Py 8.5.2 原生 `blend` 混合模式 `normal/add/multiply/min/max` 与不透明度）、`蒙版模糊`（`blur` 景深模糊 + `crop` 条形特写/上半身裁剪）与 `调色`（`matrixcolor`）；`动画` 收纳全部 `入场 / 反应/出场 / 循环` 预设与实时时长/幅度/曲线滑块，点击直接写入可编辑关键帧。
  - **统一固定比例多角色 NLE 时间轴**：多角色树状同屏合拍、可拖右边缘伸缩的实体片段时长条、展开分属性独立轨道 + `parallel:` 无限循环轨、贝塞尔 `knot` 弧线轨迹、洋葱皮预览、点击连线段弹出 12 宫格 SVG 缓动曲线选择器，以及 `repeat` / `repeat N` 循环模式。
  - **自定义转场与屏幕 VFX 工坊**：在转场节点提供 18 预设与可视化自定义构建器（`Dissolve`、带色/停留 `Fade`、`ImageDissolve` 灰度遮罩、`CropMove`、`PushMove`、`Pixellate`、`MoveTransition`），支持快捷 VFX 芯片与实时预览。
  - **图像定义内建「序列帧与随机眨眼工坊」**：支持批量选图、单帧停留时间配置、一键生成标准 `choice: pause ...` + `repeat` 随机眨眼 ATL，并与原始 ATL 步骤无缝切换。
  - **GUI 编辑器默认入口与检查器精简**：点击「打开 GUI 编辑器」默认直接打开 **GUI 设计器（`guiStudioSection`）**；移除图片/镜头属性面板冗余的舞台入口大卡片，统一通过右上角 16:9 画中画预览双击或展开进入舞台导演。
- **GitHub Pages 四语交互式官方在线手册（[docs/index.html](docs/index.html)）**：
  - 零外部 CDN、零构建依赖的静态文档站（自托管 `IBM Plex Sans` + `JetBrains Mono`），完整覆盖概览下载、5 分钟快速上手、节点画布、16:9 舞台导演、一体化 GUI 设计器、高阶叙事与真机闭环、快捷键速查、开发者校验与 FAQ。
  - 复刻编辑器同款 **瓷白浅色（默认）/ 曜黑深色圆形扩散切换动效**、**EN / 简中 / 繁中 / 日本語** 实时切换、`Ctrl+K` / `/` 全文即时搜索、代码块一键复制与高分辨率截图灯箱放大，并配备无头 Chrome 桌面端与移动端回归测试（[test_e2e_docs_manual.mjs](tests/visual_editor/test_e2e_docs_manual.mjs)）。
- **四语完整本地化与日语 README（[README.ja.md](README.ja.md)）**：
  - 全编辑器 5 个词典文件（1,800 个 key × 4 语种 = 7,200 条纯 UTF-8 词条）及 GUI 设计器 / 舞台导演界面全面补齐 **日本語 (`ja`)** 支持，并通过 [check_i18n.py](scripts/check_i18n.py) 100% 四语键名与占位符对齐校验。
  - 新增旗舰版 [README.ja.md](README.ja.md)，并统一更新 [README.md](README.md)、[README.zh-CN.md](README.zh-CN.md)、[README.zh-TW.md](README.zh-TW.md) 与在线手册直达入口。
- **瓷白浅色默认主题与统一右键删除菜单（[theme.js](visual_editor/theme.js)、[app.js](visual_editor/app.js)）**：
  - 默认切换为高质感 **Porcelain Light（瓷白浅色）** 视觉系统，支持在顶栏一键以 View Transitions 圆形扩散动效切至 **Obsidian Dark（曜黑深色）**，并同步刷新多语言按钮提示。
  - 为侧边栏的 Live2D、变量、成就与图像定义补齐统一的右键删除上下文菜单，并修复长文件名导致的侧边栏横向溢出。
- **真实 Ren'Py 8.5.2 编译与 1:1 像素级位置校准回归（[test_real_renpy_position_and_compile_parity.mjs](tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs)）**：
  - 新增直接驱动真实 `renpy.exe` Cython 渲染树的端到端自动化校验，逐项验证 `.rpy` 语法编译、零警告 `lint` 以及舞台立绘、旋转枢轴、裁剪锚点、12 条 ATL 缓动曲线、5 种原生 `blend` 模式、贝塞尔 `knot` 轨迹、多轨 `parallel:` / `repeat`、17 种自定义转场、眨眼/序列帧 ATL、镜头运镜、气泡区域（含回滚检查点与发布模式）、官方 GUI 与自定义 Screen 控件的像素级一致性。

### Changed

- **正式版打包与安装器转正（[build_visual_editor_full.py](scripts/build_visual_editor_full.py)、[build_visual_editor_patch.py](scripts/build_visual_editor_patch.py)、[visual_editor_full.iss](packaging/windows/visual_editor_full.iss)、[visual_editor_patch.iss](packaging/windows/visual_editor_patch.iss)）**：
  - 移除 `Alpha / Beta / rc1` 预发布渠道标识，统一产物命名为 `renpy-visual-editor-v1.0.0-full.zip`、`renpy-visual-editor-v1.0.0-setup.exe`、`renpy-visual-editor-patch-1.0.0-payload.zip` 与 `renpy-visual-editor-patch-1.0.0-setup.exe`，并自动生成 `SHA256SUMS.txt` 校验清单。
  - 安装器新增 `PrivilegesRequiredOverridesAllowed=dialog`（兼容全局安装与便携用户目录），回滚脚本 `restore_backup.bat` 支持 `--no-pause` 参数并自动清理 `launcher/game/__pycache__`。
  - 内置示例工程 [examples/visual_editor_showcase](examples/visual_editor_showcase) 同步升级至 `1.0.0`。

### Fixed

- **14 项真实 Ren'Py 8.5.2 编译与舞台 / 动效 / GUI 真机渲染一致性修复**：
  - 修复部分怀旧色（`0 < sepia < 1`）导出 `SepiaMatrix(0.75)` 在 Ren'Py 8.5.2 运行期抛出 `TypeError: 'float' object is not iterable` 的崩溃（`SepiaMatrix` 参数为颜色值而非浮点强度），改为完整怀旧输出 `SepiaMatrix()`、部分怀旧输出等价平滑插值 `TintMatrix(...) * SaturationMatrix(1 - sepia)`。
  - 修复舞台预演与曲线选择器中 8 条二次/三次/回弹/弹跳缓动曲线（`easein_quad` / `easeout_quad` / `easein_cubic` / `easeout_cubic` / `easein_back` / `easeout_back` / `easein_bounce` / `easeout_bounce`）与 Ren'Py 8.5.2 `000atl.rpy` 官方反向命名不一致的问题，实现全 12 条 ATL 曲线与真机 `4.34e-19` 数学一致，并校准默认入场/退场预设曲线。
  - 修复 `crop` 裁剪特写在浏览器中仅用 `clip-path` 未先按裁剪尺寸重算锚点导致的 `352px` 垂直偏差，对齐 `renpy/display/accelerator.pyx` 裁剪锚点算法，真机误差归零（`0.00px`）。
  - 修复气泡台词 `bubble.db` 同步语句误用 `dict.update(...)`（在 Ren'Py `store` 中 `dict` 为 `RevertableDict`）导致真机回滚激活时抛出 `AttributeError: '_JSONDBDict' object has no attribute '_clean'` 的运行期崩溃，改用官方非回滚 `python_dict.update(...)`。
  - 修复自定义 Screen 的 `tag` 误加引号导致 `slparser.py` 编译报错的问题，以及无参 Screen 补齐 `():` 消除 `lint` 警告。
  - 修复未接管原版 GUI 时误覆盖 `game/screens.rpy` 样式化 `screen confirm` 的问题。
  - 修复 `kind=bubble` 角色缺省 `image` 启动异常，并为气泡台词导出确定性 `id` 与 `bubble.db` 同步，确保 `retain=True` 及发布模式（`config.developer = False`）下气泡位置与舞台拖拽完全一致。
  - 立绘旋转自动导出 `transform_anchor True`，将旋转枢轴误差从 `-169px, -85px` 校准至 `0.00px`。
  - 镜头 ATL 始终导出显式 `xpos/ypos/xanchor/yanchor` 并对齐 Ren'Py `master` 图层锚点公式，彻底消除缩放/平移偏移与方向反转。
  - 校准官方 GUI `say`（`namebox` / `dialogue_text`）、`main_title`、`quick_menu`、`history`、`nvl` 与自定义 Screen 控件（完整支持 `align/pos/anchor/center/offset`、流式居中与拖拽自动清理冲突对齐属性），与真机坐标误差降至 `<= 1px`。

## [0.9.0-rc1] - 2026-12-05

### Added

- **Ren'Py 官方高频叙事与系统特性完整覆盖（[v09_features.js](visual_editor/src/core/v09_features.js)、[context_replay.js](visual_editor/src/stage/context_replay.js)、[stage_renderer.js](visual_editor/src/stage/stage_renderer.js)、[app.js](visual_editor/app.js)）**：
  - **对话气泡（Speech Bubble）**：角色面板新增 `kind=bubble` 与 `retain=True` 开关；对话节点支持自定义气泡位置与 5 种官方尖角/思考云样式（`bottom_left`、`bottom_right`、`top_left`、`top_right`、`thought`），**可在 16:9 舞台直接拖拽气泡与调整尺寸**，导出官方 `$ bubble.tag_properties[key] = { "area": (x, y, w, h), "properties": "<tail>" }`。
  - **NVL 全屏模式增强**：支持本句前/后插入 `nvl clear`，并在 16:9 舞台上实时还原多行 NVL 堆叠与清屏效果。
  - **双人同屏对话（Multiple Dialogue）**：对话节点支持启用 `(multiple=2)` 并发台词与第二说话人，在 16:9 舞台双列同步预览并导出合法的双行 `(multiple=2)` 语法。
  - **开场画面与启动预载图**：标签栏新增「`+ 开场画面`」一键创建标准 `label splashscreen` 节点链；GUI 贴图库新增 `presplash.png` 槽位。
  - **跨周目持久变量与音频滤镜**：变量面板新增一键「跨周目持久变量（`persistent.*`）」开关；音频节点内置 5 套零配置 `AudioFilter` 预设（回忆混响、电话/通讯、门外闷音、水下/梦境、广播高通）及清除滤镜（支持 `replace=True`）。
  - **多语言翻译兼容**：非动态角色名与 `renpy.input(...)` 提示词自动包裹 `_("...")`，兼容官方 `Generate Translations` 工作流。
- **内置可运行官方示例工程（[examples/visual_editor_showcase](examples/visual_editor_showcase)）**：
  - 自包含原创程序化 PNG 素材（背景、双角色立绘、气泡九宫格、`presplash.png`）、完整 `visual_editor/project.json`（Schema v2）与多文件导出产物 `game/ve_generated/`，覆盖 `splashscreen`、舞台 ATL、气泡对话、双人 `multiple=2`、NVL、`persistent.*`、音频滤镜与自定义 HUD，已通过真实 `renpy.exe lint` 零警告/零报错验证。
- **纯 UTF-8 国际化治理与三语一致性校验（[check_i18n.py](scripts/check_i18n.py)）**：
  - 将 `visual_editor/i18n.js` 中全部 2,516 处 `\uXXXX` 转义还原为可读纯 UTF-8，并补齐英文缺失的 405 条词条，实现 5 个词典文件、1,792 个 key × 3 种语言（`en` / `zh-CN` / `zh-TW`）100% 键名与占位符对齐，零 `\uXXXX` 残留。
- **打包、回滚、跨平台与自动化回归加固**：
  - `scripts/build_visual_editor_patch.py` 与 `scripts/build_visual_editor_full.py` 新增 `--base-version` 参数，修复完整包默认版本号读取，并在完整包中自动内置 `visual_editor_showcase` 示例工程。
  - `packaging/windows/visual_editor_patch.iss` 在每次安装补丁时于 `_visual_editor_backup/<version>-<timestamp>/` 与 `_visual_editor_patch/` 自动生成一键回滚脚本 `restore_backup.bat` / `restore_latest_backup.bat`。
  - 加固 `launcher/game/visual_editor_bridge.py` 跨平台启动辅助（Windows 静默 Lint `CREATE_NO_WINDOW` 防护、macOS `.app` 工作目录与 Linux/macOS `renpy.sh` 权限兜底）。
  - 新增 `test_v09_modules.mjs`、`test_import_regression.py`（覆盖官方 `the_question` 与示例工程导入回归）、`test_e2e_v09_features.mjs`（真实 Chrome E2E 验证气泡/双人/NVL/音频滤镜/开场画面），并扩展 `test_renpy_lint_golden.py` 真引擎 `lint` 用例。

## [0.8.2] - 2026-12-05

### Changed

- **一体化单画布「GUI 设计器」（[gui_studio.js](visual_editor/src/gui/gui_studio.js) + [screen_templates.js](visual_editor/src/gui/screen_templates.js)）**：
  - 将原先割裂的「主题与贴图」「官方界面画布」「自由拼装 Screen」三个可视化模式彻底整合为**单一 16:9 三栏设计工作台**：左栏统一列出「官方 10 大界面 + 自定义界面（含模板新建）+ 当前界面图层树」，中间为唯一的 16:9 实时交互画布，右栏为 `[属性 | 全局主题 | 贴图库]` 上下文切换面板（点画布空白处自动切到「全局主题」）；原 8 项高级底层入口收纳进可折叠的「高级与底层代码 ▸」分组。
  - **6 套开箱即用的自定义 Screen 模板**：点「+ 模板新建」可通过卡片弹窗一键创建 **角色状态栏 HUD、角色资料/好感度弹窗、多宫格物品栏/图鉴、章节标题横幅、底部快捷功能栏、空白画布**，且 6 套模板全部通过真实 `renpy.exe lint` 零报错校验。
  - **完整删除、撤销与直操交互**：打通 4 条控件删除路径（键盘 `Delete / Backspace`、画布选中控件顶部悬浮操作条、右键上下文菜单、右侧属性栏底部醒目红色「删除此控件」按钮），自定义界面列表与工具栏支持直接复制/删除界面；新增 `Ctrl+Z / Ctrl+Y` 撤销重做（同步恢复选中态）、`Ctrl+D` 复制、画布双击文字就地编辑与居中磁吸对齐参考线。

### Fixed

- **修复流式容器拖拽破坏布局**：`vbox / hbox / grid` 内的子控件不再因拖拽误写死 `xpos / ypos` 飞出容器，改为排序调整，并提供一键「转为自由定位 / 回归流式排布」切换。
- **修复属性栏保存后对象引用失效 Bug**：重写自定义控件读写逻辑，全部按 `screenId + nodeId` 实时定位最新状态，彻底解决自动保存后继续编辑失效的问题，并将文本、背景透明度与内边距改为纯自然语言可视化输入。

## [0.8.1] - 2026-12-04

### Added

- **GUI 编辑器全面重构（对齐 Ren'Py 8.5.2 官方 `gui.rst` / `gui_advanced.rst` 全能力）**：
  - **严格 `init offset = -2 / -1 / 0` 导出顺序 + 顶栏一键导出与真机界面预览**：修复 `02_ve_gui.rpy` 导出初始化相位（`init offset = -2` 写入 `gui.init(W, H)` 与 `define gui.*` → `init offset = -1` 写入 `style` 与 `screen` → `init offset = 0` 写入 `config.* / default`），新增 `POST /export_gui` 接口及 GUI 顶栏 **导出 GUI .rpy** 与 **真机预览界面** 按钮（直接用 `renpy.exe` 打开当前正在编辑的官方界面或自定义 Screen）。
  - **主题与贴图工坊升级（`quick_theme.js` + `gui_png_generator.js` + `nine_slice.js`）**：支持分辨率预设与自定义（`gui.init`）、`gui.about`、`gui.language`、完整 10 色全局配色系统、**按当前配色一键重绘 25 张默认 GUI PNG**（勾选保留手动上传贴图）、全部 5 个字体槽位与 6 项字号滑块、可视化台词文字描边/投影编辑器（`gui.dialogue_text_outlines`）、分 4 大标签页覆盖 **Ren'Py 官方全部 28+ 贴图槽位**，以及支持 **4/8 参数 `Borders(...)`（含负值内边距）与 `tile=True/False` 平铺模式** 的九宫格切图器。
  - **官方 10 大界面全覆盖可视化画布（`screen_preview.js` + `visual_canvas.js`）**：扩展至全部 **10 个官方界面**（`say` 对话框、`main_menu` 主菜单、`choice` 分支选项、`quick_menu` 快捷菜单、`save` 存读档、`preferences` 系统设置、`history` 历史记录、`confirm` 确认弹窗、`skip_notify` 快进/通知、`nvl` 全屏 NVL），所有核心区域支持画布直接拖拽定位与缩放；主菜单内置 **导航按钮可视化编辑器**（增删/改名/排序/显隐/Action/`vbox`/`hbox` 切换，直接编译生成真实 `screen navigation`），快捷菜单内置 **快捷按钮与四方位可视化编辑器**（直接编译生成真实 `screen quick_menu`）。
  - **第三层「自由拼装 Screen（WYSIWYG Screen Builder）」(`screen_builder.js`)**：在 16:9 画布上可视化创建和编辑任意自定义 `screen`（HUD、角色资料卡、商店、画廊等），内置 15 种官方控件工具箱（`frame / window / vbox / hbox / grid / fixed / viewport / text / textbutton / imagebutton / add / bar / vbar / input / null`）、层级树联动、画布拖拽 `xpos/ypos` 与手柄缩放 `xsize/ysize`、项目图片选择器、可视化 Action 构建器与实时 Ren'Py Screen 代码预览。
- **扩展回归测试**：`test_v08_modules.mjs`、`test_bridge.py`、`test_renpy_lint_golden.py` 及 `test_e2e_v08_gui_and_workbench.mjs` 全面覆盖 8 参数 Borders、描边、PNG 重绘、10 界面直操、导航按钮增删、自由拼装 Screen 及浏览器导出 `02_ve_gui.rpy` 的真实 `renpy.exe lint` 零报错校验。

## [0.8] - 2026-12-04

### Added

- **GUI 编辑器两层式所见即所得工作台（`visual_editor/src/gui/`）**：
  - **第一层「快速主题（Quick Theme）」**（设为新默认首屏）：内置 4 套工作室配色预设（暗黑剧场、暖纸轻小说、霓虹赛博、日系校园）、项目标题/版本号/`config.window` 策略、全局取色器、`FontFace` 真实字体渲染与 `.ttf/.otf` 上传、核心界面贴图一键替换（`textbox / namebox / main_menu / game_menu / choice_idle / choice_hover / frame`）以及右侧 16:9 实时多界面预览。
  - **第二层「可视化 16:9 界面画布（Visual Canvas）」**：支持 **对话框 (`say`)、主菜单 (`main_menu`)、分支选项 (`choice`)、存读档 (`save`)、系统设置 (`preferences`)、快捷菜单 (`quick_menu`)** 六大标准界面切换；点击元素高亮选中、支持画布直操拖拽定位与边缘手柄缩放、`padding / margin` 盒模型叠加可视化、`[默认 / 悬停 / 选中 / 禁用]` 四态即时切换，并一键跳转至底层 Screen 树/代码。
  - **可视化九宫格 `Borders(l, t, r, b)` 切图工具**：在真实底图上直接拖动四条切割线，右侧同步呈现宽幅横条、竖向面板、紧凑按钮三种拉伸比例的防变形实时预览。
- **真 Ren'Py 引擎联调闭环（`launcher/game/visual_editor_bridge.py` + `visual_editor/src/workbench/engine_loop.js`）**：
  - 新增 `POST /lint` 端点与代码生成 `# @ve:node=<graphId>:<nodeId>` 定位锚点：顶栏点击 **检查脚本** 直接调用真实 Ren'Py 引擎执行 `lint`，在侧边抽屉列出报错与警告，点击任意一条错误即可自动切到对应 Label 并聚焦高亮出错节点。
  - 新增 `POST /launch` 端点：顶栏点击 **试玩** 自动保存、导出并拉起真 Ren'Py 游戏；节点右键菜单新增 **从此节点试玩**（通过 `--warp` 直达当前演出状态）。
- **主编辑器长篇剧本效率套件（`visual_editor/src/workbench/`）**：
  - **框选多选与批量操作**：支持 `Shift + 点击`、`Shift + 拖拽` 及工具栏框选模式（`V`）多选节点，同步拖动多个节点，并提供悬浮批量操作条（左对齐、顶对齐、水平均分、一键建分组框、复制、删除）。
  - **跨 Label 复制粘贴（`Ctrl+C / Ctrl+V`）**：完整保留选中节点之间的内部连线，跨标签粘贴时自动重分配唯一 ID。
  - **分组注释框（`graph.groups`）**：支持在画布上创建、重命名、切色、调整大小并拖动带走框内全部节点，持久化至 `project.json` 且不干扰 `.rpy` 导出。
  - **剧本批量导入器**：支持粘贴纯文本或 Markdown 对白（`角色：台词` / `**Speaker**: Line` / 旁白），自动匹配或创建角色并在毫秒级生成串联好的对话节点链。
  - **可视素材浏览器升级**：左侧图片列表展示真实缩略图、音频列表支持内联试听，且可直接将图片/音频拖到画布空白处自动生成对应 `Scene / Show Image` 或 `Play Audio` 节点。
- **v0.8 自动化测试套件**：新增 [test_v08_modules.mjs](tests/visual_editor/test_v08_modules.mjs)、[test_e2e_v08_gui_and_workbench.mjs](tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs)，并在 [test_bridge.py](tests/visual_editor/test_bridge.py) 中加入真 `renpy.exe lint` 节点报错回溯测试。

### Fixed

- **16:9 舞台与真 Ren'Py 渲染一致性重构**：修复未连接 `start` 的草稿链及跨 Label 跳转时上游立绘丢失、原生像素 1:1 尺寸锁定、真实 `gui.rpy` 文本框与字体渲染，并严格对齐 Ren'Py `000window.rpy` 语义（插入 `show / hide` 立绘不再隐藏或清空之前的台词）。
- 移除属性面板中冗余的“在 16:9 舞台上编辑”卡片，统一由画布上的 PiP 舞台入口进入全屏导演模式。

## [0.7] - 2026-12-03

### Added

- **主编辑器 16:9 悬浮实时舞台 + 一键全屏舞台与动效工作台（方案 2）**：
  - 画布右下角新增可拖拽位置、可自由缩放、可折叠（快捷键 `P`）的 **PiP 16:9 上下文舞台**，选中任意剧情/立绘/镜头节点时自动回放上游 `scene / show / hide / camera / dialogue` 演出链，实时呈现真实项目背景图、同框立绘与对话框安全区，支持一键预览当前动效或转场。
  - 双击 PiP 舞台或在立绘/镜头属性栏点击按钮即可一键展开 **全屏 16:9 舞台与动效工作台**：支持鼠标直操拖拽立绘（带磁吸参考线与方向键微调）、四角缩放（`zoom`）、旋转柄（`rotate` / `Shift` 15° 吸附）、九宫格无跳变锚点切换（`xanchor / yanchor`）、水平镜像与相对比例（`0–1`）/逻辑像素（`px`）无损互转。
  - 新增两档式立绘/镜头动效编排：内置 **18 个高频 Galgame 与运镜预设**（进退场、点头、惊讶小跳、受击抖动、呼吸循环、非说话变暗、回忆泛黄、镜头推进/震动等），并支持**轻量级关键帧时间轴**（Ren'Py 原生 `warper` 缓动、停顿 `pause`、循环 `repeat`、运动轨迹预览与 **`matrixcolor` 亮度/饱和度/对比度/复古/染色关键帧过渡**），一键生成干净的 Ren'Py ATL 代码。
- **可复用变换库（`Transforms`）**：左侧栏新增变换库面板，可将任意舞台站位与关键帧动效保存为 `transform <name>:` 全局复用，并自动补全到节点的 `at` 候选列表。
- **新增 `Camera`（镜头 / 3D 舞台）与 `Pause`（停顿 / 对话框显隐）节点**：支持 `camera:`、`perspective True`、`zpos` 纵深以及 `window show / hide / auto`、`pause` 与强制停顿 `renpy.pause(..., hard=True)`；原 `Animation` 节点明确区分为 **转场（`Transition / with`）**。
- **本地资产只读代理与数据防损机制**：
  - 本地 Bridge 新增沙箱化 `GET /project_file/*`（支持 `ETag` 与音频 `Range` 请求）和 `GET /project_assets`（纯 Python 快速解析图片宽高与项目虚拟分辨率），浏览器可直接渲染真实项目素材。
  - `project.json` 升级至 `schemaVersion: 2`，所有写盘升级为 `.tmp` + `os.replace` 原子写入；每次覆盖前自动保存去重滚动快照（`visual_editor/backups/snapshots/`，最多保留 20 份），并支持在设置面板一键恢复。
- **干净的多文件导出模式**：新项目默认导出到 `game/ve_generated/`（拆分 `00_ve_settings.rpy`、`01_ve_definitions.rpy`、`02_ve_gui.rpy` 及按 Label 拆分的 `10_ve_story_<label>.rpy`），自动清理失效生成文件且不触碰手写 `.rpy`；`v0.6` 老工程默认保持单文件兼容并可在设置中自由切换。
- **自动化回归测试套件**：新增 `tests/visual_editor/`（Python Bridge 单元测试、ES Module 数学/ATL/回放单元测试与无头 Chrome 端到端测试）。

### Changed

- **后端 Bridge 解耦重构**：将 `launcher/game/project.rpy` 中约 2,800 行可视化编辑器后端逻辑提取至独立模块 `launcher/game/visual_editor_bridge.py`，并显式声明 `.js/.mjs` 等 MIME 类型以兼容 Windows 原生浏览器 ES Modules。
- **零构建 ES Modules 前端底座**：新增 `visual_editor/src/stage/` 模块目录与 `visual_editor/styles/stage.css`，主编辑器按渐进式架构接入共享 16:9 舞台内核。

### Fixed

- 修复 `scripts/build_visual_editor_patch.py` 与 `scripts/build_visual_editor_full.py` 在未构建本地 Cython 时找不到 `renpy/vc_version.py` 的问题，自动回退读取 `renpy_test_runtime/renpy/vc_version.py`，并将 `visual_editor_bridge.py` 纳入补丁打包与运行时同步脚本。

## [0.6] - 2026-12-03

### Added

- 为主编辑器新增 `studio_ux.js` 工作台交互层：支持 60 步撤销/重做（`Ctrl+Z` / `Ctrl+Shift+Z`）、命令面板（`Ctrl+K`）、拓扑自动排版（`L`）、网格吸附（`G`）、小地图导航（`M`）、快捷键速查面板（`?`）、双击空白画布定位添加节点、连线悬停点击断开与全站代码预览一键复制。
- 为 `GUI Editor` 新增 `gui_editor_ux.js` 交互层：支持左侧导航与状态前缀标签滑动指示器、列表实时筛选框、代码预览一键复制按钮与浮动轻提示。
- 新增自托管字体 `IBM Plex Sans` 与 `JetBrains Mono`（`visual_editor/fonts/`），无需外网即可获得一致的高可读排版与代码视图。
- 整合繁体中文（`zh-TW`）本地化，并补齐 GUI Editor 语言下拉选项与全部新增工作台文案的中/繁/英三语翻译。

### Changed

- 全面重构主编辑器与 `GUI Editor` 的视觉设计与动效体系（暗色工作室风格、顶栏统一控制栏、12 类语义化节点卡片与平滑贝塞尔连线、响应式移动端抽屉及 `prefers-reduced-motion` 无障碍支持）。
- 精简界面噪音：移除主编辑器与 `GUI Editor` 中花哨的健康检查指示灯、红黄绿状态圆点、同步状态胶囊弹层以及开发阶段式提示文案，界面更克制清爽。
- 优化画布交互与节点创建：新建节点默认落在当前可视画布区域正中央（连续新建自动轻微错位防重叠）；支持在空白处左键拖拽、画布任意位置中键拖拽以及按住 `Space` 拖拽平移画布。

### Fixed

- 修复偶发画布拖不动的问题（解决输入框失焦 / `lostpointercapture` 中断拖拽、浏览器原生文本选中抢占事件、`.graph-nodes` 命中区域分裂以及与视角缓动动画冲突等根因）。
- 修复英文模式下部分缺失的 i18n 键将界面文字覆盖为原始 key 名称的问题。
- 修复对话文本工具折叠面板的标签闭合错误以及缺失 `/favicon.ico` 导致的 404 报错。

## [0.5] - 2026-05-18

### 重要更新：发布预发布包
详情请见release


## [0.4.15] - 2026-05-03

### Added

- 新增 `visual_editor/i18n.js` 国际化层，开始将主编辑器与 GUI 编辑器的界面文案、状态提示和诊断信息集中管理，支持后续稳定汉化。
- 新增 `renpy_test_runtime/` 测试运行环境镜像，用于在 Windows 上直接验证 launcher 集成、前端加载、保存和导出链路。
- 为 launcher bridge 新增静态编辑器托管能力，`Visual Editor` 现在通过 `http://127.0.0.1:<port>/editor/index.html` 打开，不再依赖浏览器直接读取 `file://` 页面。
- 为 bridge 新增项目脚本扫描、健康检查、资源导入、旧 GUI 文件接管和旧脚本清理接口，覆盖 `symbols`、`health`、`import_asset_file`、`takeover_legacy_files`、`cleanup_legacy_script_files` 等工作流。
- 新增从已有 `game/options.rpy`、`game/gui.rpy`、`game/screens.rpy` 导入可识别设置的能力，首次创建 `visual_editor/project.json` 时可以带入部分旧项目配置。
- 新增 `scripts/sync_visual_editor_runtime.py`，用于将根目录源码同步到 `renpy_test_runtime`，避免测试运行环境和源码真身继续分叉。

### Changed

- launcher 项目页回到单一 `Visual Editor` 入口，`project.json` 保存改为编辑器内自动同步，`.rpy` 导出仍由编辑器内手动触发。
- `visual_editor/README.md` 更新为新的本地 HTTP bridge 启动方式，并补充旧 GUI 文件接管、自动导入和生成文件职责说明。
- 主编辑器增加项目健康状态提示，用于提醒 bridge 连接、`project.json` 同步、旧脚本残留和旧 GUI 文件残留等风险。
- GUI 接管流程会备份并移除 `options.rpy`、`gui.rpy`、`screens.rpy` 及匹配的 `.rpyc` 文件，然后刷新 `generated_visual_editor.rpy`，降低新旧 GUI 定义互相覆盖的概率。
- GUI Editor 左侧导航栏改为可滚动且计数徽标固定宽度，避免汉化后长文本与数量徽标互相重合。
- 合并 `visual_editor/app.js` 与 `renpy_test_runtime/visual_editor/app.js` 的分叉，明确以后以根目录源码为唯一维护入口。
- 修复主编辑器左侧栏收起后，图像等快捷入口的标题和辅助标签被英文硬编码覆盖的问题。
- 修复图像与音频列表折叠/局部刷新后，分类标题和资源摘要回退为英文的问题。
- 修复主编辑器表单下拉框同时显示原生箭头和自定义箭头的问题。
- 修复图像位置字段汉化标记写法错误导致页面结构异常的问题。
- 修复图片、Live2D、音频、角色、变量、成就和定义列表过长时，新建按钮会跟随侧边栏滚动的问题。
- 优化 `data-i18n-placeholder` 处理逻辑，使 placeholder、title 和 aria-label 统一通过可扩展的属性翻译配置表更新。
- 将 GUI Editor 左侧说明改为可关闭的首次提示，关闭后会按项目记录到本地存储并保持隐藏。
- 开始按功能区块推进 GUI Editor 完整汉化；公共区域的顶部同步状态、语言切换、左侧导航和首次提示现在会稳定跟随当前语言刷新。
- 完成 GUI Editor `Styles` 区块汉化，覆盖样式列表、详情表单、状态前缀、属性帮助、placeholder、样式操作状态和删除确认。
- 完成 GUI Editor `Screens` 区块汉化，覆盖 screen 列表、模板选择、节点树、节点详情、action/value/input 表单、预览占位、诊断提示和 screen/node 操作状态。
- 完成 GUI Editor `Extras` 区块汉化，覆盖 Replay、Music Rooms、Galleries 的表单、列表摘要、嵌套条目、placeholder、删除确认、保存状态和相关诊断提示。
- 完成 GUI Editor `Config & Defaults` 区块汉化，覆盖配置列表、五类 scope 的动态表单标签和 placeholder、输出说明、创建/更新/删除状态、删除确认和配置诊断提示。
- 完成 GUI Editor `Python UI` 区块汉化，覆盖 helper 模板列表、动态类型表单、Action/BarValue/InputValue/Displayable/Statement/restart/define_screen 面板、使用提示、placeholder、操作状态、删除确认和诊断提示。
- 完成 GUI Editor `Cursors` 区块汉化，覆盖硬件鼠标光标、可视组件鼠标光标、使用片段表单、引用列表、placeholder、操作状态、删除确认和鼠标光标相关诊断提示。
- 完成 GUI Editor `Shaders` 区块汉化，覆盖默认文本着色器、样式着色器、callback 映射、自定义注册表单、使用提示、placeholder、操作状态、删除确认和文本着色器诊断提示。
- 完成 GUI Editor `Diagnostics / Suggested Output` 收尾汉化，覆盖诊断说明、统计徽标、空状态、建议输出占位，以及 style/screen 节点相关诊断提示。
- 补全主编辑器 `Keymap Settings` 动态卡片汉化，覆盖分类卡片、事件名称与说明、事件计数、展开后的绑定列表、raw override 表单、操作按钮和状态提示。
- 修复 GUI Editor `Config & Defaults` 区块在内容较长或窄屏布局下无法正常上下滚动的问题，新增入口改为单行下拉按钮，列表和输出预览现在会在各自区域内滚动。
- 将 GUI Editor `Python UI` 的新增 helper 入口同步改为单行下拉按钮，避免模板按钮过多挤占左侧列表空间。
- 将 GUI Editor `Cursors` 的新增鼠标光标入口同步改为单行下拉按钮，保持左侧资源列表的可用空间。

## [0.4.13] - 2026-04-26

### Added

- 新增 launcher 侧 Visual Editor 本地桥接服务，打开编辑器时会传入 `bridge` 与一次性 `token`，前端可安全写回当前项目。
- 新增真实项目状态保存：主编辑器与 GUI 编辑器会在保留 `localStorage` 草稿的同时，同步写入 `<project>/visual_editor/project.json`。
- 新增真实导出：主编辑器 `Export` 会生成并写入 `<project>/game/generated_visual_editor.rpy`，覆盖项目设置、定义、资源、GUI 与 label 图。
- 在 launcher 项目页新增 `Sync Visual Editor` 入口，可打开编辑器并自动执行一次状态同步与 `.rpy` 导出。

### Changed

- `visual_editor/README.md` 更新为当前持久化模型说明，明确 `localStorage` 只是兜底草稿，`visual_editor/project.json` 才是 launcher 打开后的项目状态源。
- 主编辑器与 GUI 编辑器互相跳转时会保留 launcher bridge 参数，避免进入 GUI 页后丢失真保存能力。

## [0.4.12] - 2026-04-26

### Added

- 为 `GUI Editor` 新增独立的 `Python UI` 分栏，可集中管理 `Action`、`BarValue`、`InputValue`、`restart_interaction()` helper 和 `renpy.define_screen()` helper 模板。
- 为 `Python UI` 新增 `Displayable Class` 和 `Custom Statement` 两类模板，可生成 `renpy.Displayable` 子类与 `python early: renpy.register_statement(...)` 骨架代码。
- 为上述 Python UI 模板新增代码生成与使用提示，方便直接接到现有 `Screens` 节点的 Raw Action / Raw Value 工作流里。
- 为 `Python UI` 模块新增基础诊断，能检查缺失的 `get_adjustment()`、`get_text()/set_text()`、`define_screen` 名称冲突和缺失的刷新目标。

### Changed

- 主编辑器对 GUI 状态的兼容保留范围继续扩大，新增的 `pythonUiHelpers` 不会在回到主页面后丢失。
- 主编辑器的 GUI 概览统计现在会显示 `Python UI` 模板数量，方便确认高级界面脚本资产是否已经建好。
- `Python UI` 详情页说明更新为覆盖 `Displayable` 与 creator-defined statement，两类模板会根据字段动态切换到对应的方法面板。

## [0.4.11] - 2026-04-25

### Added

- 为 `GUI Editor > Config & Defaults` 新增 `GUI Preference` 条目类型，可生成 `define gui.* = gui.preference(...)` 绑定。
- 为 `GUI Editor > Screens` 的 action 列表新增 `gui.SetPreference(...)`、`gui.TogglePreference(...)` 和 `Function(gui.rebuild)`。
- 为 `preferences` 特殊 screen 模板补充高级 GUI 示例，直接展示字体切换和字号切换用法。

### Changed

- `Config & Defaults` 详情表单现在会根据 scope 动态切换字段标签、占位提示和说明，不再把 GUI preference 误混到普通 `preferences` / `store` 条目里。
- `Diagnostics` 现在会检查 screen 里的 GUI preference action 是否引用了已定义的 GUI preference，并对 `gui.rebuild` 给出性能提示。
- 主编辑器对 GUI 数据的兼容保留范围扩大，新增的 `guiPreferences` 不会在回到主页面后被清掉。

## [0.4.10] - 2026-04-25

### Added

- 为主编辑器 `Settings` 面板新增 `Save / Rollback Settings`，可配置 `config.has_autosave`、`config.autosave_frequency`、`config.has_quicksave`、`config.rollback_enabled`、`config.rollback_length`、`config.hard_rollback_limit` 和 `config.fix_rollback_without_choice`。
- 为上述存档与回滚配置新增实时代码预览，方便直接对照生成的 `define config.*` 语句。
- 为 `GUI Editor > Screens` 的节点 action 列表补充 `FileSave`、`FileLoad`、`FileDelete`、`FilePage`、`FilePageNext`、`FilePagePrevious`、`QuickSave` 和 `QuickLoad`。

### Changed

- `save` / `load` 特殊 screen 模板现在升级为更接近 Ren'Py 默认文件页的可用骨架，包含页签切换、自动存档/快速存档入口、页名输入、槽位循环、缩略图和存档名展示。
- 主编辑器统计面板现在会显示当前项目的存档特性与回滚状态，方便快速确认项目级设置。

## [0.4.9] - 2026-04-25

### Added

- 为主编辑器新增独立的 `Achievements` 资源栏，可定义成就名称、标题、说明、Steam 名映射以及进度型 `stat_max / stat_modulo`。
- 为主剧情画布新增 `Achievement Block`，支持 `grant / progress / clear / sync` 四种运行时动作。
- 为 `Condition` 和 `Choice` 的条件系统新增 `achievement.has(...)` 可视化模式，支持“已获得 / 未获得”两种判断。
- 为成就详情新增注册代码预览与常用运行时/GUI 用法预览，方便直接对照 Ren'Py 成就 API。
- 为 `GUI Editor > Screens` 的 action 选择新增 `achievement.Sync()`，可直接做成就同步按钮。

### Changed

- 主编辑器统计面板现在会显示项目内成就数量。
- 条件表达式生成逻辑现在可以同时覆盖变量判断和成就判断，减少手写表达式的需要。

## [0.4.8] - 2026-04-24

### Added

- 为主编辑器 `Settings` 面板新增 `Keymap Settings`，可直接配置常用 `config.keymap` 事件。
- 新增常用按键事件预设，包括对话推进、回滚、菜单、跳过、焦点移动、输入框编辑、viewport 和 bar 控件。
- 新增自定义 keymap 事件入口，允许项目额外添加不在预设列表中的事件名。
- 为每个 keymap 事件新增 `Raw Override Expression` 兜底输入，可直接写表达式覆盖可视化列表输出。

### Changed

- 项目设置代码预览现在会额外生成 `config.keymap[...]` 覆盖代码，并且只输出被项目实际修改过的事件。
- `Settings` 面板的项目级配置范围进一步扩展，不再只覆盖语音和 side image。

## [0.4.7] - 2026-04-24

### Added

- 为主剧情画布新增 `Screen Block`，支持 `show screen / call screen / hide screen` 三种调用方式。
- 为 `Screen Block` 新增 GUI screen 建议列表、参数输入、`call screen` 返回值保存和代码生成。
- 为 `GUI Editor > Screens` 新增特殊 screen 的自动接管提示，明确哪些 screen 通常由 Ren'Py 自动调用。

### Changed

- 主编辑器的 `Screen Block` inspector 现在会区分特殊 screen 与普通自定义 screen，并在缺失定义时给出更明确的提示。
- `GUI Editor` 的 screen 列表现在会标记 `say / choice / input / preferences` 等自动管理的特殊 screen，降低误以为必须手动调用的概率。

## [0.4.6] - 2026-04-24

### Added

- 为主编辑器的 label 代码预览页新增 `Replay` 配置表单，可直接启用回放、设置按钮文本、锁定模式、scope 和自动 `renpy.end_replay()`。
- 为 `GUI Editor` 新增 `Extras` 工作区内的 `Replay / Music Rooms / Galleries` 三块实际可用的编辑流。
- 为 `MusicRoom()` 新增曲目列表编辑、导入音频引用、手动文件路径回退和代码预览。
- 为 `Gallery()` 新增按钮列表编辑、条件行、图片行、缩略图与 `make_button()` 代码预览。

### Changed

- 主编辑器的 `gui` 状态模型现在会保留 `replayMenu / musicRooms / galleries`，避免在两个编辑器之间来回切换时丢失 Extras 数据。
- `GUI Editor` 左侧导航统计现在会把 `Extras` 计入数量，并在设置面板中显示 `Replay / Music / Gallery` 概览。
- `Music Room` 表单中的动作字段更明确对应 `stop_action`，生成代码时与 Ren'Py 文档保持一致。

## [0.4.5] - 2026-04-24

### Added

- 为主编辑器的 `Settings` 面板新增 `Side Image Settings`，覆盖常用的 `config.side_image_*` 配置项与代码预览。
- 为图片定义新增 `Define As Side Image` 工作流，可直接生成 `image side ...` 形式的代码。
- 为 `GUI Editor` 的 `say` 模板接入 `SideImage()` 节点与近似头像预览。

### Changed

- 将角色资源字段中的 `Image Tag` 明确改为 `Linked Image Tag`，更贴近 `Character(image=...)` 的真实含义。
- 为 `GUI Editor` 的 `say` 诊断补充 `SideImage()` 缺失提示，方便排查头像为什么不显示。
- 为主编辑器补充可复用的图像标签建议列表，同时服务角色 linked image tag 和 side image 配置。

## [0.4.4] - 2026-04-24

### Added

- 为 `GUI Editor` 的 `input` 节点补充 `InputValue` 工作流，区分普通 `Value` 和 `InputValue` 绑定。
- 为 `GUI Editor` 的 `input` 节点补充输入专用属性，包括初始文本、字符限制、长度、像素宽度、掩码和复制粘贴开关。
- 在主剧情画布中新增 `Input Block`，用于可视化生成 `renpy.input()` 逻辑。

### Changed

- 将 `GUI Editor` 的特殊 `input` 模板改为更贴近官方文档的结构：`screen input(prompt)` 与 `input id "input"`。
- 为 `GUI Editor` 的 `Screens` 诊断系统补充 `input` 特殊界面检查和 `InputValue` 缺失提示。
- 为主剧情画布的 `Input Block` 增加空值回退、自动 `strip()` 和常见输入参数生成。

## [0.4.3] - 2026-04-24

### Changed

- 修正 `GUI Editor` 中 `Screens` 左侧底部操作区的横向溢出问题。
- 为模板选择框和底部按钮补充宽度约束与自动换行规则，避免长文本把整个侧栏撑出范围。

## [0.4.2] - 2026-04-24

### Changed

- 调整 `GUI Editor` 中 `Screens` 模块的详情区排版，拆分为 `Screen Detail / Node Tree / Node Inspector` 三段式结构。
- 修正 `Screens` 详情容器缺少通用表单栈布局的问题，统一与其他 GUI 面板的间距和卡片层次。
- 优化节点树区域的滚动与删除按钮位置，减少信息挤压和视觉混乱。

## [0.4.1] - 2026-04-24

### Added

- 新增 `GUI Editor` 的 `Screens` 模块，支持 screen 基本信息编辑、节点树编辑和节点增删改。
- 新增常用 screen 语言节点支持，包括文本、按钮、图片按钮、布局容器、条件、循环、use、default、timer、key、transform 等。
- 新增特殊界面模板库，可从模板创建 `say`、`choice`、`input`、`nvl`、`notify`、`skip_indicator`、`ctc`、`main_menu`、`navigation`、`save`、`load`、`preferences`、`confirm`。
- 新增 `Action / Value` 表单编辑，支持常用行为和值构造器，并保留原始表达式兜底。
- 新增 GUI 近似实时预览区，用于快速检查 screen 结构和布局意图。
- 新增 `Config / Preferences / Store` 编辑模块与统一代码输出。
- 新增 `Cursors` 编辑模块，覆盖硬件鼠标光标、可视组件光标和使用片段。
- 新增 `Text Shaders` 编辑模块，覆盖默认文本着色器、样式文本着色器、回调映射和自定义注册。
- 新增 `Diagnostics` 面板，对 screen 结构、缺失 action/value、未定义光标、样式目标缺失等问题给出静态检查结果。

### Changed

- `GUI Editor` 左侧导航从单一样式入口扩展为完整的多模块工作区。
- 代码生成从单纯的 style 语句扩展为 screen、config、cursor、shader 多模块输出。

## [0.4.0] - 2026-04-24

### Added

- 新增独立的 `GUI Editor` 页面骨架与主编辑器入口。
- 建立 `gui.styles`、`gui.screens`、`gui.config`、`gui.preferences`、`gui.store`、`gui.cursors`、`gui.textShaders` 数据模型。
- 新增 `Style` 编辑器 MVP，支持样式列表、详情表单和代码预览。
- 新增类型化样式属性编辑，覆盖 `color / bool / int / float / position / tuple / displayable / string`。
- 新增状态前缀编辑系统，支持 `base / idle / hover / selected / insensitive / selected_idle / selected_hover / selected_insensitive`。
- 新增高频样式分类面板，覆盖 `Text / Window / Button / Bar / Box / Grid / Margin`。

### Changed

- `GUI Editor` 的代码输出更适合直接生成 Ren'Py `style` 语句。
- 样式输入对表达式和字符串做了更谨慎的区分，减少误加引号的问题。

## [0.3.0] - 2026-04-10

### Added

- 新增 `Live2D` 独立资源栏，并接入主编辑器资源体系。
- 新增 `Live2D` 资源在 `image block` 中的专用 inspector 字段，包括动作、表情和附加属性。
- 新增 `Layered Image` 定义编辑器，支持 `always / group / attribute / default / null / auto / multiple / when / at`。
- 新增 `Layered Image` 在 `image block` 中的属性选择区，允许 block 使用时单独指定 group/attribute。
- 新增 `matrixcolor` 预设构建器与自定义表达式兜底。
- 新增 image 定义中的 transform/ATL 编辑补充。

### Changed

- 图片定义体系从单纯静态图扩展为更接近 Ren'Py 实际资源系统的复合定义结构。
- 右侧 inspector 会根据选中的资源类型切换不同的专用表单。

## [0.2.0] - 2026-04-01

### Added

- 新增角色、图像、音频、变量、定义等资源侧栏与详情页。
- 新增角色定义、图像资源分类、音频资源分类、语音归属和旁白语音支持。
- 新增右键删除、重命名、确认删除等资源管理行为。
- 新增 voice 相关工作流，包括角色语音归属、对话块语音勾选和按角色过滤语音选择。

### Changed

- 左侧侧栏信息架构进行了多轮重组，分离项目、label、资源和详情内容。
- Inspector 和资源面板的交互方式从原型状态逐步统一为“列表 + 详情”的工作流。

## [0.1.3] - 2026-03-16

### Added

- 新增画布平移、缩放、节点拖拽、Inspector 收展和新建 block 悬浮入口。
- 新增 block 连接系统，支持从一个 block 的输出拖到另一个 block 的输入形成逻辑顺序。
- 新增 `start` 节点的逻辑约束，使每个 label 默认只有一个起始节点。
- 新增更多 block 类型与逻辑结构支持，包括对话、菜单、跳转/调用/返回、条件、Python、图像、动画、音频等。
- 新增基于连接顺序的 label 代码生成，而不是简单按创建顺序输出。
- 新增连接替换和连接取消行为，贴近图形化编辑习惯。

### Changed

- block 的表单逻辑逐步拆开，不再强行共用同一套字段。
- 节点编辑与代码生成越来越以 Ren'Py 逻辑约束为核心，而不是只做视觉原型。

## [0.1.2] - 2026-03-15

### Added

- 新增 label 列表管理、排序、重命名、代码预览和双击进入逻辑。
- 新增左侧栏多区切换、收起展开、图标入口和固定竖栏交互。
- 新增 Inspector 迁移和右侧详情布局，减少对画布可视区域的挤压。

### Changed

- 左侧栏经过多次布局调整，逐步形成“固定竖栏 + 可切换内容区”的结构。
- 拖拽排序动画和标签位置反馈经过修正，更接近预期体验。

## [0.1.1] - 2026-03-13

### Added

- 新增深色、低色彩偏向的原型界面方向。
- 新增画布铺满页面、侧栏隐藏和右下角新建入口等原型级交互尝试。
- 新增更贴近节点编辑器的界面布局探索。

### Changed

- 视觉方向从初始原型逐步调整为更克制、偏护眼的中性深色界面。
- 页面空间分配开始围绕“把有效编辑区域最大化”这个目标优化。

## [0.1.0] - 2026-03-12

### Added

- 新增 `visual_editor/` 初始原型脚手架。
- 支持从 Ren'Py launcher 打开可视化编辑器页面。
- 新增项目路径解析、基础页面布局、占位画布和本地草稿存储。

### Notes

- 这是当前分支里可追溯的最早可视化编辑原型阶段。
