<div align="center">

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/assets/banner-dark.svg" />
  <source media="(prefers-color-scheme: light)" srcset="docs/assets/banner-light.svg" />
  <img alt="Ren'Py Visual Editor" src="docs/assets/banner-dark.svg" width="100%" />
</picture>

<br />

<p>
  <a href="README.md">English</a> &nbsp;·&nbsp;
  <a href="README.zh-CN.md">简体中文</a> &nbsp;·&nbsp;
  <a href="README.zh-TW.md">繁體中文</a> &nbsp;·&nbsp;
  <strong>日本語</strong>
</p>

<p>
  <strong>Ren'Py ランチャーに直接統合されたモダンなビジュアルノベル制作スタジオ。</strong><br />
  ノードグラフで分岐シナリオを構築し、16:9 ライブステージ上で立ち絵と ATL キーフレームを演出、<br />
  統合 GUI スタジオで公式・カスタム画面をデザインし、読みやすい標準の <code>.rpy</code> スクリプトを出力します。
</p>

<p>
  <a href="CHANGELOG.md"><img src="https://img.shields.io/badge/version-v1.0.0-f26d5b?style=flat-square&labelColor=161b26" alt="Version v1.0.0" /></a>
  <a href="https://yuuteki.github.io/renpy_version/?lang=ja"><img src="https://img.shields.io/badge/公式マニュアル-GitHub_Pages-e55442?style=flat-square&labelColor=161b26" alt="公式オンラインマニュアル" /></a>
  <img src="https://img.shields.io/badge/Ren'Py_Base-8.5.2-60a5fa?style=flat-square&labelColor=161b26" alt="Ren'Py 8.5.2" />
  <img src="https://img.shields.io/badge/i18n-EN_%7C_%E7%AE%80%E4%B8%AD_%7C_%E7%B9%81%E4%B8%AD_%7C_%E6%97%A5%E6%9C%AC%E8%AA%9E-94a3b8?style=flat-square&labelColor=161b26" alt="4言語対応" />
  <img src="https://img.shields.io/badge/verified-Unit_%2B_E2E_%2B_実機座標検証-34d399?style=flat-square&labelColor=161b26" alt="全量自動検証済み" />
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT_(Fork)-cbd5e1?style=flat-square&labelColor=161b26" alt="MIT License" /></a>
</p>

<p>
  <a href="https://yuuteki.github.io/renpy_version/?lang=ja"><strong>オンラインマニュアル</strong></a> &nbsp;·&nbsp;
  <a href="#機能ショーケース">ショーケース</a> &nbsp;·&nbsp;
  <a href="#主な機能">主な機能</a> &nbsp;·&nbsp;
  <a href="#インストールとダウンロード">ダウンロード</a> &nbsp;·&nbsp;
  <a href="#開発者向けクイックスタート">クイックスタート</a> &nbsp;·&nbsp;
  <a href="#アーキテクチャ">アーキテクチャ</a> &nbsp;·&nbsp;
  <a href="#ロードマップ">ロードマップ</a>
</p>

</div>

---

<div align="center">
  <img src="docs/assets/hero-workbench.png" alt="Ren'Py Visual Editor — ノードグラフワークベンチとフローティング 16:9 ライブステージ" width="100%" />
  <p><sub><b>メインワークベンチ</b> — 曲線ノードグラフによるシナリオ制作、16:9 フローティング PiP ステージ、2 人同時会話プレビュー、コンテキスト連動インスペクタ。</sub></p>
</div>

## このフォークの特徴

Ren'Py は非常に強力なビジュアルノベルエンジンですが、立ち絵の細かな配置、ATL アニメーションの記述、公式 GUI の調整、スクリプト修正と再読み込みの往復には依然として高いコストがかかります。

**Ren'Py Visual Editor** は、専用ランタイムに縛られることなく制作ワークフロー全体をビジュアル化します：

- **ビジュアル優先、コードは 100% 標準** — すべてのノード、Transform、吹き出し、カスタム画面は `game/ve_generated/` 配下のクリーンな Ren'Py 8.5.2 `.rpy` スクリプトへコンパイルされ、純正 Ren'Py でそのまま実行・編集できます。
- **実機準拠の 16:9 プレビュー** — ステージは実際の `gui.init` 比率、`window auto`、NVL スタック、ドラッグ可能な吹き出し、`multiple=2` 同時会話、ATL イージングおよび回転軸をサブピクセル精度で再現します。
- **実機エンジンと直結した検証ループ** — エディタ上部から実機の `renpy.exe lint` を実行して該当ノードへワンクリックジャンプでき、通常起動や選択ノードからの直接試遊（`--warp`）にも対応します。

---

## 機能ショーケース

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/assets/stage-director.png" alt="16:9 全画面ステージディレクター＆統合 NLE アニメーションスタジオ" width="100%" />
      <p align="center"><sub><b>16:9 ステージディレクター &amp; 統合 NLE アニメーションスタジオ</b></sub></p>
      <ul>
        <li>初期状態はすっきりした全高 <b>静止</b> モード。ズーム対応ペーストボード（<code>35%–250%</code>）、画面外マスク、リアルタイムドラッグ HUD、60 段階アンドゥ/リドゥを内蔵。</li>
        <li><b>アニメ</b> へ切り替えると固定スケール NLE タイムラインが展開し、バックグラウンド自動キー打点・クリップ伸縮・プロパティ別チャンネル・<code>parallel:</code> ループ・ベジェ曲線軌道・オニオンスキン・12 種 SVG カーブ選択に対応。</li>
        <li>CapCut 風の <b>画面</b> &amp; <b>アニメーション</b> タブ構成：ラベルスクラブ数値変更、360° 回転ダイヤル、6 方向整列＆反転、標準 <code>blend</code>（<code>normal/add/multiply/min/max</code>）、<code>blur</code>、<code>crop</code> カットイン、<code>matrixcolor</code>、入場/リアクション/ループプリセットを搭載。</li>
      </ul>
    </td>
    <td width="50%" valign="top">
      <img src="docs/assets/gui-studio.png" alt="統合シングルキャンバス 3 カラム GUI スタジオ" width="100%" />
      <p align="center"><sub><b>統合シングルキャンバス 3 カラム GUI スタジオ</b></sub></p>
      <ul>
        <li><b>Ren'Py 公式 10 画面</b>（会話、メインメニュー、選択肢、クイックメニュー、セーブ/ロード、設定、履歴、確認、スキップ/通知、NVL）を単一ワークスペースで編集。</li>
        <li><b>6 種類のカスタム Screen テンプレート</b>（ステータス HUD、プロフィール、インベントリ等）を同梱し、Undo/Redo・スナップガイド・4 通りの削除操作に対応。</li>
        <li><b>31 個の画像スロット</b>（<code>presplash.png</code> 含む）、25 枚デフォルト PNG の一括再着色、4/8 引数 <code>Borders(...)</code> 9 スライスエディタを内蔵。</li>
      </ul>
    </td>
  </tr>
</table>

---

## 主な機能

| 領域 | ハイライト |
| :--- | :--- |
| **ノードグラフとシナリオ効率化** | マルチラベル構成（`start`、`splashscreen`、サブラベル）、`menu` 分岐と `if/elif/else` 条件、`call/jump/return`、範囲選択と整列、別ラベル間 `Ctrl+C / Ctrl+V`、グループコメント枠、60 段階アンドゥ/リドゥ、コマンドパレット（`Ctrl+K`）、テキスト/Markdown 原稿の一括取り込み。 |
| **Ren'Py 現代叙事機能** | **NVL** スタックと前後 `nvl clear` · **吹き出し会話**（`kind=bubble`、`retain=True`、ステージ配置と `bubble.db` 同期） · **2 人同時会話**（`multiple=2`） · ワンクリック **`label splashscreen`** · 周回をまたぐ **`persistent.*`** 永続変数 · 5 種類の **`AudioFilter`** プリセット · 翻訳対応の `_("...")` 自動出力。 |
| **16:9 ステージ＆プロ ATL スタジオ** | フローティング PiP プレビュー + 全画面ステージディレクター（標準 **静止** モード + ワンクリック **アニメ** 統合 NLE タイムライン＆自動キー打点） · ズーム対応ペーストボード＆ 60 段階 Undo/Redo · プロパティ別チャンネル、`parallel:` ループ、ベジェ `knot` 曲線、オニオンスキン、12 種 SVG ワーパー選択 · 標準 `blend` / `blur` / `crop` カットイン / `matrixcolor` · 入場/リアクション/ループプリセット · 再利用 `transform` ライブラリ · LayeredImage / Live2D · `camera` / `pause` / `window`。 |
| **トランジション＆コマ送り・まばたき** | **カスタムトランジション＆画面 VFX スタジオ**（18 プリセット + `Dissolve`・カラー `Fade`・`ImageDissolve` マスク・`CropMove`・`Pixellate`・`AlphaDissolve`・`MultipleTransition` のビジュアル構築＆ライブ再生） · 画像定義内蔵の **コマ送り＆ランダムまばたきスタジオ**（一括選択、コマ時間、`choice: pause` + `repeat` 自動生成）。 |
| **統合 GUI スタジオ** | GUI エディター起動時に直接 **GUI スタジオ** を表示 · 厳密な `init offset = -2 / -1 / 0` 書き出し（`02_ve_gui.rpy`） · 公式 10 画面 + 15 種のカスタムウィジェット + 6 テンプレート · `navigation` と `quick_menu` ビジュアルビルダー · 文字縁取りエディタ · 実機 Ren'Py でのワンクリック画面プレビュー。 |
| **実機ループと安全性** | 認証付きローカルブリッジ、ノードアンカー（`# @ve:node=...`）付き実機 **`renpy.exe lint`**、ワンクリック試遊と **`--warp` ノード試遊**、既存 `options/gui/screens` の自動バックアップ取り込み、アトミック保存、**Porcelain Light（標準）/ Obsidian Dark の円形アニメーション切替**、100% 純粋 UTF-8 4 言語 UI（EN / 简中 / 繁中 / 日本語）。 |

---

## インストールとダウンロード

`SHA256SUMS.txt` 付きのビルド済み `v1.0.0` Windows パッケージは [GitHub Releases](https://github.com/Yuuteki/renpy_version/releases) から入手できます。詳しい手順は **[公式オンラインマニュアル](https://yuuteki.github.io/renpy_version/?lang=ja)** をご覧ください。

| 配布形態 | おすすめ対象 | 動作概要 |
| :--- | :--- | :--- |
| **フル独立版**（`v1.0.0-full.zip` / `v1.0.0-setup.exe`） | **ほとんどのユーザー**（最も安全・手軽） | Ren'Py 8.5.2 ランタイム、Visual Editor、内蔵 `visual_editor_showcase` を同梱。独立ディレクトリに導入され既存環境を変更しません。 |
| **上書きパッチ版**（`patch-1.0.0-payload.zip` / `patch-1.0.0-setup.exe`） | 既存の Ren'Py 8.5.x SDK をお使いの開発者 | 対象フォルダを自動検証し、変更ファイルを `_visual_editor_backup/<version>-<timestamp>/` へ退避した上で **ワンクリック復元スクリプト `restore_backup.bat`** を生成します。 |

> **対応プラットフォーム**：Windows がフルインストーラー付きの主要対応環境です。ローカルブリッジ（`launcher/game/visual_editor_bridge.py`）は macOS（`.app` / `renpy.sh`）および Linux（`renpy.sh`）の実行パスにも対応しています。

---

## 開発者向けクイックスタート

### 1. 内蔵サンプルプロジェクトを試す

リポジトリには全機能を網羅したサンプル [`examples/visual_editor_showcase`](examples/visual_editor_showcase/README.md) を同梱しています。Ren'Py ランチャー（Windows は `renpy_test_runtime/renpy.exe`）を起動し、プロジェクトディレクトリを `examples/` に指定して **`visual_editor_showcase`** を開いてください。

### 2. ソースをローカルランタイムへ同期

ルートの [`visual_editor/`](visual_editor) と [`launcher/game/`](launcher/game) が正本であり、`renpy_test_runtime/` は実行可能な Windows コピーです。

```powershell
# 変更を renpy_test_runtime へ同期
python scripts/sync_visual_editor_runtime.py

# ソースとランタイムの一致を検証（CI チェック）
python scripts/sync_visual_editor_runtime.py --check
```

### 3. 全量自動テストを実行

```powershell
# 1. 純粋 UTF-8 と 4 言語辞書 100% 整合性チェック（1,930 キー × 4 言語）
python scripts/check_i18n.py

# 2. フロントエンド ESM 単体テスト
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 3. Python ブリッジ、既存プロジェクト取込、実機 renpy.exe lint 検証
python -m unittest discover -s tests/visual_editor -v

# 4. ヘッドレス Chrome E2E と Ren'Py 8.5.2 実機座標一致テスト
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_pro_animation.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs
```

### 4. Windows パッケージをビルド

```powershell
# 上書きパッチ ZIP + Inno Setup インストーラー + SHA256SUMS.txt
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer

# フル独立版 ZIP + Inno Setup インストーラー + SHA256SUMS.txt
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer
```

---

## アーキテクチャ

```mermaid
flowchart LR
  L["Ren'Py Launcher\n(front_page.rpy / project.rpy)"] -->|起動・トークン認証| B["ローカル HTTP ブリッジ\n(visual_editor_bridge.py)"]
  B -->|ESM・プロジェクト素材配信| UI["Visual Editor & GUI スタジオ\n(visual_editor/)"]
  UI -->|アトミック保存 + 世代バックアップ| S[("visual_editor/project.json\nSchema v2")]
  UI -->|マルチファイル出力| G["game/ve_generated/\n00_settings · 01_defs · 02_gui · 10_story"]
  B -->|POST /lint · /launch · /preview| E["実機 Ren'Py 8.5.2 エンジン\n(lint · 試遊 · --warp)"]
  E -->|ノード単位の診断マッピング| UI
```

<details>
<summary><b>リポジトリ構成と主要ドキュメント</b></summary>

<br />

| パス | 説明 |
| :--- | :--- |
| [`visual_editor/`](visual_editor) | ノードグラフ、16:9 ステージディレクター（`src/stage/`）、統合 GUI スタジオ（`src/gui/`）、ワークベンチ機能（`src/workbench/`）、叙事ヘルパー（`src/core/`）のフロントエンドソース。 |
| [`docs/`](docs/index.html) | ビルド不要の 4 言語 GitHub Pages 公式マニュアル（`https://yuuteki.github.io/renpy_version/`）。 |
| [`launcher/game/visual_editor_bridge.py`](launcher/game/visual_editor_bridge.py) | 認証付きローカル HTTP ブリッジ、メディア配信、アトミック保存、既存 `.rpy` インポーター、実機 `lint` / `--warp` 実行制御。 |
| [`launcher/game/front_page.rpy`](launcher/game/front_page.rpy) & [`project.rpy`](launcher/game/project.rpy) | Ren'Py ランチャーの起動導線とプロジェクト連携フック。 |
| [`examples/visual_editor_showcase/`](examples/visual_editor_showcase/README.md) | v1.0 全機能を網羅したプレイ可能な内蔵サンプルプロジェクト。 |
| [`scripts/`](scripts) | ランタイム同期（`sync_visual_editor_runtime.py`）、4 言語辞書検証（`check_i18n.py`）、Windows フル/パッチビルドスクリプト。 |
| [`packaging/windows/`](packaging/windows) | Inno Setup インストーラー定義（ワンクリック復元付き）とビルド手順（[フル版](packaging/windows/FULL_INSTALLER.md) · [パッチ版](packaging/windows/PATCH_INSTALLER.md)）。 |
| [`tests/visual_editor/`](tests/visual_editor) | 単体テスト、ブリッジテスト、既存取込回帰、実機 `renpy.exe lint`、実機座標一致検証、ヘッドレス Chrome E2E スイート。 |
| [`visual_editor/README.md`](visual_editor/README.md) & [`CHANGELOG.md`](CHANGELOG.md) | エディタ詳細ガイドとバージョン履歴。 |

</details>

---

## ロードマップ

- [x] **v0.7** — 16:9 フローティング PiP ステージ、全画面ステージディレクター、ATL キーフレームと `matrixcolor`、再利用 Transform、カメラ・一時停止、マルチファイル出力、アトミック保存
- [x] **v0.8 / v0.8.2** — 統合シングルキャンバス 3 カラム GUI スタジオ（公式 10 画面、6 テンプレート、PNG 一括再着色、4/8 引数 9 スライス）、実機 `lint` ジャンプとワンクリック試遊、複数選択・グループ・テキスト一括取込
- [x] **v0.9 RC** — ステージドラッグ対応吹き出し、NVL と `nvl clear`、2 人同時会話 `(multiple=2)`、スプラッシュ画面、`persistent.*`、5 種のオーディオフィルター、純粋 UTF-8 4 言語 100% 検証、内蔵サンプルとワンクリックパッチ復元
- [x] **v1.0.0 GA** — 統合 NLE＋CapCut 風ステージディレクター（標準静止／ワンクリックアニメ自動キー打点、ズーム対応ペーストボード、プロパティ別チャンネル、`parallel:` ループ、ベジェ曲線、`blend`/`blur`/`crop`、12 種 SVG カーブ選択）、カスタムトランジション＆画面 VFX スタジオ、コマ送り＆まばたきスタジオ、実機 Ren'Py 8.5.2 コンパイル＆サブピクセル座標一致検証、4 言語 GitHub Pages オンラインマニュアル、統一右クリック削除、Porcelain Light / Obsidian Dark アニメーション切替、`SHA256SUMS.txt` 付き `v1.0.0` フル版・パッチ版正式リリース

---

## コントリビューションとライセンス

バグ修正、入出力改善、GUI / ステージ体験の磨き込み、macOS / Linux での検証、翻訳など、あらゆる貢献を歓迎します。Pull Request の前に [CONTRIBUTING.md](CONTRIBUTING.md) をご確認ください。

- 本フォークで `Yuteki` が追加した独自コードは **[MIT License](LICENSE)** の下で公開されています。
- アップストリームの Ren'Py エンジン本体・ランタイム・同梱サードパーティコンポーネントはそれぞれの元ライセンスを保持します。再配布の際は [NOTICE.md](NOTICE.md) の帰属表記を含めてください。
