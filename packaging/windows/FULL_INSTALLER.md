# Windows Full Standalone Installer

这一套文件用于构建 Ren'Py Visual Editor 的 **完整独立版**（便携 ZIP + Windows 安装程序），内置完整的 Ren'Py 8.5.2 运行环境与官方可运行示例工程 `visual_editor_showcase/`。

它不会覆盖你电脑上已有的 Ren'Py 安装目录，适合绝大多数希望开箱即用的用户。

## 构建入口

- [`../../scripts/build_visual_editor_full.py`](../../scripts/build_visual_editor_full.py)
  - 整理干净的 `renpy_test_runtime/` 副本并内置 `examples/visual_editor_showcase/`；
  - 生成完整便携包 ZIP 与 `SHA256SUMS.txt`；
  - 可选调用 Inno Setup 6 编译 Windows 安装程序。
- [`visual_editor_full.iss`](visual_editor_full.iss)
  - Inno Setup 完整安装器脚本（支持管理员全局安装或当前用户便携安装）。

## 推荐流程

仅生成便携包 ZIP：

```powershell
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2
```

如果本机已安装 Inno Setup 6，直接一并编译安装程序 EXE：

```powershell
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer
```

## 输出位置

默认输出到 `build/visual_editor_full/<version>/`：

- `bundle/` — 整理后的完整运行目录（含 `_visual_editor_bundle/bundle_manifest.json`）
- `renpy-visual-editor-v<version>-full.zip` — 完整独立便携包
- `installer/renpy-visual-editor-v<version>-setup.exe` — Windows 安装程序
- `SHA256SUMS.txt` — 产物校验和清单

## 自动排除的运行残留

打包时会自动排除 `tmp/`、`saves/`、`cache/`、`__pycache__/`、`log.txt`、`errors.txt`、`traceback.txt`、`lint.txt`，以及官方示例工程下可能遗留的 `tutorial/visual_editor/` 与 `the_question/visual_editor/`。

## 安装器行为

1. 将完整运行环境安装到独立目录（默认 `C:\Program Files\RenPy Visual Editor\v1.0.0\`，亦可在安装向导中选择当前用户目录）。
2. 若目标目录已有 `renpy.exe`，弹窗提示确认是否覆盖。
3. 可选创建桌面快捷方式，安装完成后可直接启动 `renpy.exe`。
