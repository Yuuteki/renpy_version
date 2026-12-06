# 贡献指南 / Contributing

感谢你关注并愿意参与 **Ren'Py Visual Editor**（基于 Ren'Py 8.5.2）的共建！无论是提交可复现的 Bug 报告、完善四语文档、补充测试用例，还是贡献代码修复与体验优化，都非常欢迎。

> English contributors are equally welcome — please refer to [README.md](README.md) for the architecture overview and use our English Issue / PR templates in [`.github/`](.github).

---

## 核心设计原则

在动手修改代码之前，请先了解本分支长期坚持的 5 条红线：

1. **零运行时锁定的标准 `.rpy` 输出**
   默认导出至多文件目录 `game/ve_generated/`（`00_ve_settings.rpy`、`01_ve_definitions.rpy`、`02_ve_gui.rpy`、`10_ve_story_<label>.rpy`，兼容单文件 `game/generated_visual_editor.rpy`）。所有产物必须是标准、可读、脱离 Visual Editor 也能直接运行的原生 Ren'Py 8.5.2 脚本。
2. **与真机 Ren'Py 8.5.2 渲染 1:1 一致**
   浏览器中的 16:9 舞台预览（立绘坐标、旋转枢轴 `transform_anchor True`、`crop` 裁剪锚点、全部 12 条 ATL 缓动曲线、原生 `blend`、贝塞尔 `knot`、镜头运镜、对话气泡）以及一体化 GUI 设计器（10 大官方界面与自定义 Screen）都必须与真实 `renpy.exe` 渲染结果保持一致。
3. **纯 UTF-8 四语完整同步**
   界面完整支持 `EN / 简中 / 繁中 / 日本語` 四种语言。所有词典文件必须为可读纯 UTF-8（禁止 `\uXXXX` 转义），增删改任何词条后必须通过 `python scripts/check_i18n.py` 校验。
4. **零构建前端栈与离线可用**
   编辑器前端与 [docs/](docs) 在线手册均为原生 ES Modules + CSS + 本地自托管字体，不引入 Webpack / Vite 等重型构建链，也不依赖外部 CDN。
5. **对上游 Ren'Py 保持最小侵入**
   只修改必要的启动器集成文件（`launcher/game/project.rpy`、`front_page.rpy`、`visual_editor_bridge.py`），不轻易深改 Ren'Py 核心 parser / Cython runtime。涉及重大架构或导出格式变更前，请先开 Issue 讨论。

---

## 仓库目录速览

| 路径 | 说明 |
| :--- | :--- |
| [visual_editor/](visual_editor) | 编辑器前端源码（`app.js`、`gui_editor.js`、`i18n.js`、`theme.js`） |
| [visual_editor/src/stage/](visual_editor/src/stage) | 16:9 悬浮/全屏舞台导演、NLE 单时间轴、ATL 曲线引擎、序列帧与眨眼工坊 |
| [visual_editor/src/gui/](visual_editor/src/gui) | 一体化单画布 GUI 设计器、25 张 PNG 重绘、九宫格与 6 套自定义 Screen 模板 |
| [visual_editor/src/workbench/](visual_editor/src/workbench) | 批量导入、节点分组、拖拽建节点、真机 Lint 跳转与试玩闭环 |
| [visual_editor/src/core/](visual_editor/src/core) | 自定义转场与屏幕 VFX 工坊（`transition_builder.js`）、气泡/音频滤镜等现代叙事模块 |
| [launcher/game/](launcher/game) | Ren'Py Launcher 集成与带鉴权的本地 HTTP 桥接（`visual_editor_bridge.py`） |
| [renpy_test_runtime/](renpy_test_runtime) | Windows 可运行测试副本（**勿直接在此开发**，由同步脚本从源码同步） |
| [examples/visual_editor_showcase/](examples/visual_editor_showcase) | 内置可运行的官方示例工程（含多文件导出与程序化素材） |
| [docs/](docs) | GitHub Pages 四语 16 章交互式在线手册（[在线访问](https://yuuteki.github.io/renpy_version/)） |
| [tests/visual_editor/](tests/visual_editor) | 全量单元测试、Python 桥接/导入/真机 Lint、无头 Chrome E2E 与真机渲染一致校验 |
| [scripts/](scripts) & [packaging/windows/](packaging/windows) | 同步脚本、i18n 校验、完整独立版与覆盖补丁版构建及 Inno Setup 安装器脚本 |

---

## 最适合切入的贡献方向

- **Bug 修复与真机边界案例**：ATL 导出、自定义转场、旧项目 `.rpy` 导入解析、GUI 接管、资源路径与边缘报错处理
- **跨平台体验完善**：macOS / Linux 下的 Launcher 启动、浏览器打开与本地桥接测试反馈
- **四语本地化与在线手册**：润色 `en` / `zh-CN` / `zh-TW` / `ja` 翻译，完善 [docs/content/](docs/content) 16 章手册中的教程与排错指南
- **自动化测试与回归补充**：为新修的真机渲染或导出边界问题补充对应的单元测试 / E2E / 真机 `renpy.exe` 校验

---

## 本地开发工作流

1. **前置环境**：Python 3.10+、Node.js 20+（用于运行 ESM 单元测试与无头 Chrome E2E）；如需运行真机测试，本仓库已自带 `renpy_test_runtime/renpy.exe`（Windows）。
2. **仅修改源码目录**：在根目录 [visual_editor/](visual_editor) 与 [launcher/game/](launcher/game) 中开发，**不要直接编辑 `renpy_test_runtime/` 下的编辑器副本**。
3. **同步到本地运行时**：
   ```powershell
   python scripts/sync_visual_editor_runtime.py
   ```
   提交前务必检查源码与运行时完全同步（零漂移）：
   ```powershell
   python scripts/sync_visual_editor_runtime.py --check
   ```
4. **保持工作区干净**：试玩过程中在 `renpy_test_runtime/tutorial/` 等示例目录产生的临时修改、存档或测试素材，请勿纳入 Git 提交。

---

## 提交 PR 前的自动化校验

请根据改动范围运行对应的校验命令（核心改动建议全跑）：

### 1. 基础必跑（同步 + 四语纯 UTF-8 校验）

```powershell
python scripts/sync_visual_editor_runtime.py --check
python scripts/check_i18n.py
```

### 2. Node ESM 单元测试（舞台 / ATL / GUI / 叙事辅助）

```powershell
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs
```

### 3. Python 桥接、导入回归与真机 `renpy.exe lint`

```powershell
python tests/visual_editor/test_bridge.py
python tests/visual_editor/test_import_regression.py
python tests/visual_editor/test_renpy_lint_golden.py
```

### 4. 无头 Chrome E2E 与真 Ren'Py 8.5.2 渲染一致回归

```powershell
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_pro_animation.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs
```

> 修改了 [docs/](docs) 在线手册时，除运行 `test_e2e_docs_manual.mjs` 外，请保持四语章节结构对齐、纯 UTF-8 编码且正文不使用中文排版外的长破折号残留。

---

## 提 Issue 与发 PR 建议

### 提交 Bug Report

请使用 [Bug Report 模板](.github/ISSUE_TEMPLATE/bug_report.md)，尽量提供：

- 版本号与分发方式（例如 `v1.0.0` 完整安装版 / 便携 ZIP / 补丁安装版 / 补丁 ZIP / 源码运行）
- 操作系统与基础 Ren'Py 版本（如 `8.5.2`）
- 稳定的最小复现步骤、预期行为与实际行为
- 相关报错截图、浏览器控制台输出、`renpy.exe lint` 信息，以及出错的 `game/ve_generated/*.rpy` 或 `visual_editor/project.json` 片段

### 提交 Pull Request

- **聚焦小步提交**：尽量避免把无关的 UI 调整、导出逻辑、桥接改动与打包脚本混在同一个 PR 中。
- **修 Bug 带回归测试**：修复导出语法、坐标一致或导入解析 Bug 时，请尽量在 `tests/visual_editor/` 中补充最小回归用例，防止后续版本回退。
- **文档与打包参考**：涉及 Windows 打包流程时，请参阅 [FULL_INSTALLER.md](packaging/windows/FULL_INSTALLER.md) 与 [PATCH_INSTALLER.md](packaging/windows/PATCH_INSTALLER.md)。

---

## 许可证说明

本分支中由 `Yuuteki`（原署名 `Yuteki`）新增的 Visual Editor 专属代码与文档按根目录 [MIT License](LICENSE) 发布；上游 Ren'Py 源码及内置第三方组件保留其原有许可证，详情见 [NOTICE.md](NOTICE.md)。

提交 Pull Request 即表示你同意你的贡献按本仓库相同的许可协议分发。
