<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg" />
  <img alt="Ren'Py Visual Editor" src="docs/assets/banner-dark.svg" width="100%" />
</picture>

<br />

<p>
  <a href="README.md">English</a> &nbsp;·&nbsp;
  <strong>简体中文</strong> &nbsp;·&nbsp;
  <a href="README.zh-TW.md">繁體中文</a> &nbsp;·&nbsp;
  <a href="README.ja.md">日本語</a>
</p>

<p>
  <strong>直接集成于 Ren'Py Launcher 的现代化可视化视觉小说创作工作台。</strong><br />
  在节点画布中编排多分支剧情，在 16:9 实时舞台中直操立绘与 ATL 关键帧演出，<br />
  在一站式 GUI 设计器中定制官方与自定义界面，并一键导出干净可读的标准 <code>.rpy</code> 脚本。
</p>

<p>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/版本-v1.0.0-f26d5b?style=flat-square&labelColor=161b26" alt="版本 v1.0.0" /></a>
  <a href="https://yuuteki.github.io/renpy_version/?lang=zh-CN"><img src="https://img.shields.io/badge/在线手册-GitHub_Pages-e55442?style=flat-square&labelColor=161b26" alt="官方在线手册" /></a>
  <img src="https://img.shields.io/badge/Ren'Py_基底-8.5.2-60a5fa?style=flat-square&labelColor=161b26" alt="Ren'Py 8.5.2" />
  <img src="https://img.shields.io/badge/多语言-EN_%7C_%E7%AE%80%E4%B8%AD_%7C_%E7%B9%81%E4%B8%AD_%7C_%E6%97%A5%E6%9C%AC%E8%AA%9E-94a3b8?style=flat-square&labelColor=161b26" alt="四语界面" />
  <img src="https://img.shields.io/badge/自动化验证-单元_%2B_E2E_%2B_真机坐标校准-34d399?style=flat-square&labelColor=161b26" alt="全量自动化验证" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/许可证-MIT_(Fork)-cbd5e1?style=flat-square&labelColor=161b26" alt="MIT 许可证" /></a>
</p>

<p>
  <a href="https://yuuteki.github.io/renpy_version/?lang=zh-CN"><strong>在线使用手册</strong></a> &nbsp;·&nbsp;
  <a href="#功能演示">功能演示</a> &nbsp;·&nbsp;
  <a href="#核心能力一览">核心能力</a> &nbsp;·&nbsp;
  <a href="#安装与版本选择">下载安装</a> &nbsp;·&nbsp;
  <a href="#开发者快速上手">快速上手</a> &nbsp;·&nbsp;
  <a href="#系统架构">系统架构</a> &nbsp;·&nbsp;
  <a href="#版本路线图">路线图</a>
</p>

</div>

---

<div align="center">
  <img src="docs/assets/hero-workbench.png" alt="Ren'Py Visual Editor — 节点画布工作台与 16:9 实时画中画舞台" width="100%" />
  <p><sub><b>主编辑工作台</b> — 曲线节点剧本编排、悬浮 16:9 实时舞台预览、双人同屏对话呈现与上下文属性面板。</sub></p>
</div>

## 为什么做这个分支？

Ren'Py 是极其成熟强大的视觉小说引擎，但调立绘站位、手写 ATL 动画关键帧、改官方 GUI 界面、反复重载排查脚本错误，对创作者依然存在不小的门槛。

**Ren'Py Visual Editor** 致力于在不绑架引擎运行时的前提下打通全流程可视化创作：

- **可视化优先，代码完全可控** — 所有节点、变换、气泡与自定义界面均编译为干净、标准的 Ren'Py 8.5.2 `.rpy` 脚本（位于 `game/ve_generated/`），随时可在原生 Ren'Py 中运行和二次手改。
- **与真引擎对齐的 16:9 所见即所得** — 实时舞台严格遵循 Ren'Py 规则（真实 `gui.init` 分辨率比例、`window auto` 策略、NVL 堆叠与清屏、可拖拽气泡、双人 `multiple=2` 同屏与 ATL 缓动曲线）。
- **零切换的真引擎闭环** — 顶栏一键调用真实 `renpy.exe lint` 并点击报错直接跳到对应节点，支持一键试玩与「从此节点试玩（`--warp`）」。

---

## 功能演示

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/stage-director.png" alt="16:9 全屏舞台导演与统一 NLE 动画工作室" width="100%" />
      <p align="center"><sub><b>16:9 舞台导演 &amp; 统一 NLE 动画工作室</b></sub></p>
      <ul>
        <li>默认以无干扰 <b>静态</b> 模式满屏摆位，支持可缩放画外工作区（<code>35%–250%</code>）、画外半透明遮罩、实时拖拽 HUD 与 60 步弹窗内撤销/重做。</li>
        <li>一键切至 <b>动画</b> 模式展开固定比例多角色 NLE 时间轴：后台静默自动 K 帧、可拉长片段条、分属性独立轨道、<code>parallel:</code> 无限循环轨、贝塞尔弧线轨迹、洋葱皮与 12 宫格 SVG 缓动曲线选择器。</li>
        <li>剪映式 <b>画面</b> &amp; <b>动画</b> 双主面板：标签滑动改数、360° 旋钮、6 向对齐与水平/垂直翻转、原生 <code>blend</code> 混合模式（<code>normal/add/multiply/min/max</code>）、<code>blur</code> 模糊、<code>crop</code> 条形特写、<code>matrixcolor</code> 调色与入场/反应/循环预设库。</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/gui-studio.png" alt="一体化单画布三栏 GUI 设计器" width="100%" />
      <p align="center"><sub><b>一体化单画布三栏 GUI 设计器</b></sub></p>
      <ul>
        <li>单画布统管 <b>Ren'Py 官方 10 大标准界面</b>（对话框、主菜单、分支选项、快捷菜单、存读档、系统设置、历史记录、确认弹窗、快进通知、NVL）。</li>
        <li>内置 <b>6 套自定义 Screen 模板</b>（状态栏 HUD、角色资料卡、物品栏、章节横幅等），支持完整撤销重做、居中磁吸线与 4 条删除路径。</li>
        <li>覆盖 <b>31 个贴图槽位</b>（含 <code>presplash.png</code>）、一键按主题重绘默认 PNG，以及支持 4/8 参数的 <code>Borders(...)</code> 可视化九宫格切图器。</li>
      </ul>
    </td>
  </tr>
</table>

---

## 核心能力一览

| 模块 | 核心特性 |
| :--- | :--- |
| **节点画布与长篇效率** | 多 Label 剧本图（`start`、`splashscreen`、子标签）、`menu` 分支与 `if/elif/else` 条件、`call/jump/return`、框选多选与自动对齐、跨 Label 复制粘贴（`Ctrl+C / Ctrl+V`）、分组注释框、60 步撤销重做、命令面板（`Ctrl+K`）与毫秒级纯文本/Markdown 剧本批量导入。 |
| **Ren'Py 高频叙事特性** | 完整 **NVL** 堆叠与句前/句后 `nvl clear` · **对话气泡**（`kind=bubble`、`retain=True`、舞台拖拽 `bubble.tag_properties`） · **双人同屏对话**（`multiple=2`） · 一键创建 **`label splashscreen`** · 跨周目 **`persistent.*`** 持久变量 · 5 套零配置 **`AudioFilter`** 音频滤镜（回忆混响、电话通讯、门外闷音、水下梦境、广播高通） · 自动包裹 `_("...")` 兼容官方多语言翻译。 |
| **16:9 舞台与专业 ATL 演出** | 悬浮画中画预览 + 全屏舞台导演（默认 **静态** 满屏摆位 + 一键 **动画** 展开统一 NLE 时间轴并静默自动 K 帧） · 可缩放画外工作区与 60 步撤销/重做 · 分属性通道、`parallel:` 循环轨、贝塞尔 `knot` 弧线、洋葱皮、12 曲线 SVG 选择器 · 原生 `blend` / `blur` / `crop` 特写 / `matrixcolor` 调色 · 入场/反应/循环预设库 · 可复用 `transform` 库 · LayeredImage / Live2D · `camera` / `pause` / `window`。 |
| **转场特效与序列帧 / 眨眼工坊** | **自定义转场与屏幕 VFX 工坊**（18 预设 + 可视化配置 `Dissolve`、带色 `Fade`、`ImageDissolve` 灰度遮罩、`CropMove`、`Pixellate`、`AlphaDissolve`、`MultipleTransition` 及实时动画预览） · 图像定义内置 **序列帧与随机眨眼工坊**（批量选图、单帧时长、一键生成 `choice: pause` + `repeat` 眨眼 ATL）。 |
| **一体化 GUI 设计器** | 打开 GUI 编辑器默认直达 **GUI 设计器** · 严格 `init offset = -2 / -1 / 0` 导出（`02_ve_gui.rpy`） · 10 大官方界面 + 15 种自由拼装控件 + 6 套模板 · 可视化 `navigation` 导航与 `quick_menu` 快捷栏编辑器 · 台词描边/阴影配置 · 顶栏一键真机界面预览与独立导出。 |
| **真引擎联调与工程安全** | 内置本地认证桥接服务，真实 **`renpy.exe lint`** 错误精确定位到节点（`# @ve:node=...`）、一键**试玩**与**从此节点试玩（`--warp`）**、旧工程 `options/gui/screens` 导入与自动备份、原子写入与历史快照回滚、**默认素瓷浅色 / 深色主题径向扩散动效切换**，以及 100% 纯 UTF-8 四语界面（简中 / 繁中 / 英文 / 日语）。 |

---

## 安装与版本选择

预编译 `v1.0.0` Windows 正式版安装包（含 `SHA256SUMS.txt` 校验清单）通过 [GitHub Releases](https://github.com/Yuuteki/renpy_version/releases) 发布，完整图文指南请阅读 **[官方在线使用手册](https://yuuteki.github.io/renpy_version/?lang=zh-CN)**。

| 分发版本 | 适用人群 | 说明 |
| :--- | :--- | :--- |
| **完整独立版**（`v1.0.0-full.zip` / `v1.0.0-setup.exe`） | **绝大多数用户**（推荐首选） | 自带完整 Ren'Py 8.5.2 运行时、Visual Editor 与内置 `visual_editor_showcase` 示例工程，安装至独立目录，不改动你原有的 Ren'Py 环境。 |
| **覆盖补丁版**（`patch-1.0.0-payload.zip` / `patch-1.0.0-setup.exe`） | 已有 Ren'Py 8.5.x 的开发者 | 自动校验目标目录，安装前将原文件备份至 `_visual_editor_backup/<版本>-<时间戳>/`，并自动生成**一键回滚脚本 `restore_backup.bat`**。 |

> **平台支持**：Windows 为当前主力支持与完整安装包平台；本地桥接服务（`launcher/game/visual_editor_bridge.py`）同时兼容 macOS（`.app` / `renpy.sh`）与 Linux（`renpy.sh`）调用路径。

---

## 开发者快速上手

### 1. 体验内置官方示例工程

仓库内置了完整的零报错可玩示例工程 [`examples/visual_editor_showcase`](examples/visual_editor_showcase/README.md)，集中演示开场画面 `splashscreen`、`presplash.png`、16:9 舞台关键帧、对话气泡、双人 `multiple=2`、NVL、`persistent.*`、音频滤镜与自定义 HUD。

启动 Ren'Py Launcher（Windows 下为 `renpy_test_runtime/renpy.exe`），将项目目录指向 `examples/`，选中 **`visual_editor_showcase`** 即可直接进入 **Visual Editor** 或启动试玩。

### 2. 源码同步至本地运行时

仓库根目录的 [`visual_editor/`](visual_editor) 与 [`launcher/game/`](launcher/game) 是唯一源码源；`renpy_test_runtime/` 为可运行的 Windows 测试副本。

```powershell
# 修改源码后同步至本地测试运行时
python scripts/sync_visual_editor_runtime.py

# 检查源码与运行时是否完全一致（CI 校验）
python scripts/sync_visual_editor_runtime.py --check
```

### 3. 运行全量自动化测试

```powershell
# 1. 纯 UTF-8 与四语词典 100% 一致性校验（1,930 个 key × 4 语种）
python scripts/check_i18n.py

# 2. 前端模块单元测试（舞台、GUI 设计器、工作台、叙事辅助）
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 3. Python 桥接、旧工程导入回归与真实 renpy.exe lint 校验
python -m unittest discover -s tests/visual_editor -v

# 4. 真实无头 Chrome 浏览器 E2E 与真 Ren'Py 8.5.2 像素级坐标校准回归
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_pro_animation.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs
```

### 4. 构建 Windows 安装包

```powershell
# 构建覆盖补丁包 + Inno Setup 安装程序 + SHA256SUMS.txt
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer

# 构建完整独立版 + Inno Setup 安装程序 + SHA256SUMS.txt
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer
```

---

## 系统架构

```mermaid
flowchart LR
  L["Ren'Py Launcher\n(front_page.rpy / project.rpy)"] -->|启动与鉴权| B["本地 HTTP 桥接服务\n(visual_editor_bridge.py)"]
  B -->|提供前端模块与项目媒体| UI["Visual Editor & GUI 设计器\n(visual_editor/)"]
  UI -->|原子写入 + 历史快照| S[("visual_editor/project.json\nSchema v2")]
  UI -->|多文件结构化导出| G["game/ve_generated/\n00_settings · 01_defs · 02_gui · 10_story"]
  B -->|POST /lint · /launch · /preview| E["真实 Ren'Py 8.5.2 引擎\n(lint · 试玩 · --warp)"]
  E -->|精确映射到节点的诊断结果| UI
```

<details>
<summary><b>仓库结构与文档索引</b></summary>

<br />

| 路径 | 说明 |
| :--- | :--- |
| [`visual_editor/`](visual_editor) | 前端源码：节点画布、16:9 舞台导演（`src/stage/`）、一体化 GUI 设计器（`src/gui/`）、效率工作台（`src/workbench/`）与叙事辅助模块（`src/core/`）。 |
| [`docs/`](docs/index.html) | 零构建四语 GitHub Pages 交互式官方使用手册（`https://yuuteki.github.io/renpy_version/`）。 |
| [`launcher/game/visual_editor_bridge.py`](launcher/game/visual_editor_bridge.py) | 本地鉴权 HTTP 桥接服务、媒体流服务、原子快照、旧工程 `.rpy` 导入器与真实 Ren'Py `lint` / `--warp` 调度器。 |
| [`launcher/game/front_page.rpy`](launcher/game/front_page.rpy) & [`project.rpy`](launcher/game/project.rpy) | Ren'Py Launcher 入口按钮与项目级会话集成。 |
| [`examples/visual_editor_showcase/`](examples/visual_editor_showcase/README.md) | 开箱即玩的内置官方示例工程，完整覆盖 v1.0 能力。 |
| [`scripts/`](scripts) | 运行时同步脚本（`sync_visual_editor_runtime.py`）、四语校验脚本（`check_i18n.py`）与 Windows 完整包/补丁包构建脚本。 |
| [`packaging/windows/`](packaging/windows) | Inno Setup 安装器脚本（含一键回滚生成）与打包文档（[完整版](packaging/windows/FULL_INSTALLER.md) · [补丁版](packaging/windows/PATCH_INSTALLER.md)）。 |
| [`tests/visual_editor/`](tests/visual_editor) | 单元测试、桥接测试、旧工程导入回归、真实 `renpy.exe lint` 黄金用例与无头 Chrome E2E 测试套件。 |
| [`visual_editor/README.md`](visual_editor/README.md) & [`CHANGELOG.md`](CHANGELOG.md) | 编辑器详细技术说明与完整版本更新日志。 |

</details>

---

## 版本路线图

- [x] **v0.7** — 16:9 悬浮画中画舞台、全屏舞台导演、ATL 关键帧与 `matrixcolor` 调色、可复用 Transform 库、镜头与停顿、多文件导出与原子快照
- [x] **v0.8 / v0.8.2** — 一体化单画布三栏 GUI 设计器（10 大官方界面、6 套自定义模板、PNG 主题重绘、4/8 参数九宫格）、真引擎 `lint` 点击跳节点与一键试玩、多选/分组/剧本批量导入
- [x] **v0.9 RC** — 可拖拽对话气泡、NVL 与 `nvl clear`、双人 `(multiple=2)` 对话、开场画面与启动预载图、`persistent.*`、5 套音频滤镜、纯 UTF-8 四语 100% 校验（EN / 简中 / 繁中 / 日本語）、内置示例工程与补丁一键回滚
- [x] **v1.0.0 GA** — 统一单时间轴 NLE + 剪映式舞台导演（默认静态 / 一键动画静默自动 K 帧、可缩放画外工作区、分属性轨道、`parallel:` 循环、贝塞尔曲线、`blend`/`blur`/`crop`、12 曲线 SVG 选择器）、自定义转场与屏幕 VFX 工坊、序列帧与随机眨眼工坊、真 Ren'Py 8.5.2 编译与亚像素级坐标一致性回归、四语 GitHub Pages 在线使用手册（EN / 简中 / 繁中 / 日本語）、统一右键删除、瓷白/曜黑径向切换动效，以及带 `SHA256SUMS.txt` 的正式 `v1.0.0` 完整版与补丁版 Release

---

## 参与贡献与许可证

欢迎通过 Issue 或 PR 参与缺陷修复、导入导出链路优化、GUI / 舞台体验打磨、macOS / Linux 实测与文档翻译，详见 [CONTRIBUTING.md](CONTRIBUTING.md)。

- 本分支中由 `Yuteki` 新增的 fork 专属内容按 **[MIT License](LICENSE)** 发布。
- 上游 Ren'Py 引擎源码、运行时文件与仓库内第三方组件均保留各自原始许可证；分发源码、完整包或补丁包时请一并保留 [NOTICE.md](NOTICE.md) 中的归属说明。
