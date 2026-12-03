# Ren'Py Visual Editor Fork

这是一个基于 Ren'Py 的实验性分支。  
把一个能用的可视化编辑器，接进 Ren'Py Launcher 里。

它现在还不是官方 SDK，也不是稳定的正式版本。

如果你一直觉得 Ren'Py 很强，但写剧情、搭 GUI、接资源、反复导出脚本这套流程还不够顺手，那这个分支就是朝这个方向在努力。

## 现在到什么阶段了？

当前预发布版本：`v0.6`

- 可以直接从 Launcher 打开 `Visual Editor`
- 可以把编辑状态同步到 `<project>/visual_editor/project.json`
- 可以手动导出到 `<project>/game/generated_visual_editor.rpy`
- 主编辑器与 `GUI Editor` 采用统一暗色工作台界面与动效体系，精简了冗余状态灯与阶段提示
- 支持画布自由平移（左键空白区、中键或按住 `Space` 拖拽）、滚轮缩放、当前视角居中新建节点、一键自动整理布局、网格吸附与小地图导航
- 支持 60 步撤销/重做（`Ctrl+Z` / `Ctrl+Shift+Z`）、命令面板（`Ctrl+K`）、快捷键面板（`?`）与代码预览一键复制
- 有独立的 `GUI Editor`（样式、界面、扩展、配置、Python UI、鼠标、着色器、诊断与实时预览）
- 能导入旧项目里的 `options.rpy`、`gui.rpy`、`screens.rpy`
- 能在接管旧 GUI / 脚本文件前自动备份
- 有资源导入与项目相对路径处理
- 编辑器支持简体中文、繁体中文与英文三语界面切换
- 目前只支持 Windows 系统


## 我应该下载哪个版本？

发布文件会放在 GitHub Releases 里，目前分成两类：

### Alpha

完整独立版，适合大多数人。

如果你只是想：

- 尽快装上试试
- 不想动你现有的 Ren'Py 安装目录
- 想把测试环境和正式环境分开

那就优先下载 `Alpha`。

### Beta

覆盖补丁版，适合已经安装了 Ren'Py 的用户。

如果你：

- 已经有现成的 Ren'Py
- 想把 Visual Editor 功能补进现有安装
- 能接受“先备份、再覆盖、再测试”的流程

那就可以使用 `Beta`。

如果你不确定选哪个，默认选 `Alpha` 就对了。

## 这个仓库里最重要的内容

如果你只是想快速看懂这个仓库，先看这些：

- [visual_editor](visual_editor)  
  Visual Editor 前端源码

- [visual_editor/README.md](visual_editor/README.md)  
  编辑器本体、导入、导出、GUI 编辑等更细的说明

- [launcher/game/project.rpy](launcher/game/project.rpy)  
  Launcher bridge、项目读写、资源导入和接管逻辑

- [launcher/game/front_page.rpy](launcher/game/front_page.rpy)  
  Launcher 项目页入口

- [scripts/sync_visual_editor_runtime.py](scripts/sync_visual_editor_runtime.py)  
  把源码同步到 Windows 测试运行时

- [scripts/build_visual_editor_full.py](scripts/build_visual_editor_full.py)  
  构建 `Alpha` 完整安装包

- [scripts/build_visual_editor_patch.py](scripts/build_visual_editor_patch.py)  
  构建 `Beta` 覆盖安装包

- [packaging/windows](packaging/windows)  
  Windows 安装器脚本和打包说明

- [CHANGELOG.md](CHANGELOG.md)  
  更新日志

## 如果你想直接开始测试
最好使用 Windows系统。

默认维护方式是：

- 根目录里的 [visual_editor](visual_editor) 和 [launcher/game](launcher/game) 是源码
- [renpy_test_runtime](renpy_test_runtime) 是可运行的 Windows 测试副本

如果你改了编辑器或 Launcher 集成代码，先同步运行时再测：

```powershell
python scripts/sync_visual_editor_runtime.py
```

如果你只想检查源码和运行时是不是已经分叉：

```powershell
python scripts/sync_visual_editor_runtime.py --check
```


## 文档入口

- 功能更新： [CHANGELOG.md](CHANGELOG.md)
- 编辑器说明： [visual_editor/README.md](visual_editor/README.md)
- Windows 完整安装包： [packaging/windows/FULL_INSTALLER.md](packaging/windows/FULL_INSTALLER.md)
- Windows 覆盖安装包： [packaging/windows/PATCH_INSTALLER.md](packaging/windows/PATCH_INSTALLER.md)

## Contributing

如果你也想参与这个分支，欢迎提 issue、提建议，或者直接提交 PR。

目前最欢迎的贡献方向包括：

- bug 修复
- 导出链路和导入链路改进
- GUI Editor / Visual Editor 体验优化
- Windows 工作流改进
- 汉化与文档完善

更具体的贡献说明见 [CONTRIBUTING.md](CONTRIBUTING.md)。

## 许可证

- 本分支中由 `Yuteki` 新增的 fork 专属内容，按 [MIT License](LICENSE) 发布
- 上游 Ren'Py 代码、运行时文件和仓库内第三方组件保留各自原始许可证
- 更详细的说明见 [NOTICE.md](NOTICE.md)

如果你分发本仓库、完整运行时或补丁安装包，请同时保留上游许可证和第三方许可证说明。
