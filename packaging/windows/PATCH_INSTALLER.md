# Windows Overlay Patch Installer

这一套文件用于给 **已经安装 Ren'Py 8.5.x 的开发者** 构建覆盖式补丁包与补丁安装器。

补丁只包含本分支新增或改动的运行时文件：

- `visual_editor/**`
- `launcher/game/project.rpy`
- `launcher/game/visual_editor_bridge.py`
- `launcher/game/front_page.rpy`

## 构建入口

- [`../../scripts/build_visual_editor_patch.py`](../../scripts/build_visual_editor_patch.py)
  - 生成补丁 payload、`patch_manifest.json`、补丁 ZIP 与 `SHA256SUMS.txt`；
  - 可选调用 Inno Setup 6 编译补丁安装器 EXE。
- [`visual_editor_patch.iss`](visual_editor_patch.iss)
  - Inno Setup 补丁安装器脚本（覆盖前自动完整备份，并生成一键回滚脚本）。

## 推荐流程

仅生成补丁 payload ZIP：

```powershell
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2
```

如果本机已安装 Inno Setup 6，一并编译补丁安装器 EXE：

```powershell
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer
```

## 输出位置

默认输出到 `build/visual_editor_patch/<version>/`：

- `patch_payload/` — 补丁载荷（含 `_visual_editor_patch/patch_manifest.json`）
- `renpy-visual-editor-patch-<version>-payload.zip` — 手动覆盖用补丁包
- `installer/renpy-visual-editor-patch-<version>-setup.exe` — 带自动备份与一键回滚的安装程序
- `SHA256SUMS.txt` — 产物校验和清单

## 安装器与一键回滚行为

1. 让用户选择现有的 Ren'Py SDK 根目录，并校验是否存在 `renpy.exe`、`launcher/game/project.rpy` 与 `launcher/game/front_page.rpy`。
2. 覆盖前自动将原文件与已有 `visual_editor/` 备份至：
   `<RenPyRoot>/_visual_editor_backup/<version>-<timestamp>/`
3. 安装完成后写入安装回执 `<RenPyRoot>/_visual_editor_patch/last_install.txt`，并生成一键回滚脚本：
   - `<RenPyRoot>/_visual_editor_backup/<version>-<timestamp>/restore_backup.bat`
   - `<RenPyRoot>/_visual_editor_patch/restore_latest_backup.bat`
4. 双击上述任意 `.bat` 脚本（或命令行加 `--no-pause` 参数静默执行）即可完整还原原版 Ren'Py 启动器并清理旧 `.rpyc` 缓存。
