/* Ren'Py Visual Editor v1.0 Manual Content (Japanese) */
window.MANUAL_LOCALES.ja = {
  htmlLang: "ja",
  pageTitle: "Ren'Py Visual Editor v1.0 公式マニュアル",
  ui: {
    skipToContent: "マニュアル本文へ移動",
    searchPlaceholderShort: "マニュアルを検索...",
    searchPlaceholder: "章、機能、ショートカット、コマンドを検索...",
    manualTitle: "マニュアル",
    onThisPage: "このページの目次",
    backToTop: "トップへ戻る",
    copy: "コピー",
    copied: "コピーしました",
    switchToLight: "ライトモードに切り替え",
    switchToDark: "ダークモードに切り替え",
    searchEmpty: "一致する項目が見つかりません。別のキーワードをお試しください。",
    searchHintNav: "上下キーと Enter で移動",
    searchHintOpen: "どこからでも / または Ctrl+K で検索",
    footerNote: "Ren'Py Visual Editor v1.0.0（Ren'Py 8.5.2 ベース）。標準の .rpy スクリプトを出力するビジュアル制作環境。",
    releasesLink: "GitHub Releases",
  },
  navGroups: [
    { label: "はじめに", ids: ["overview", "quickstart"] },
    { label: "制作スタジオ", ids: ["workbench", "stage", "gui"] },
    { label: "応用機能とリファレンス", ids: ["advanced", "reference"] },
  ],
  resources: [
    { label: "v1.0.0 正式版をダウンロード", href: "https://github.com/Yuuteki/renpy_version/releases" },
    { label: "内蔵サンプルプロジェクト", href: "https://github.com/Yuuteki/renpy_version/tree/main/examples/visual_editor_showcase" },
    { label: "不具合の報告・要望", href: "https://github.com/Yuuteki/renpy_version/issues" },
  ],
  sections: [
    {
      id: "overview",
      navTitle: "概要とダウンロード",
      title: "Ren'Py Visual Editor v1.0 公式マニュアル",
      lead: "曲線ノードグラフで分岐シナリオを構築し、1:1 比率の 16:9 ステージ上で立ち絵と ATL モーションを直感的に演出。統合 GUI スタジオで公式・カスタム画面をデザインし、標準的な Ren'Py 8.5.2 の `.rpy` スクリプトとして書き出せます。",
      primaryCta: {
        label: "GitHub Releases から v1.0.0 をダウンロード",
        href: "https://github.com/Yuuteki/renpy_version/releases",
      },
      metaLine: "Ren'Py 8.5.2 ベース · フル独立版 / パッチ版 · EN / 简中 / 繁中 / 日本語",
      blocks: [
        {
          type: "figure",
          src: "./assets/hero-workbench.png",
          alt: "Ren'Py Visual Editor のメインノードワークベンチとフローティング 16:9 ステージプレビュー",
          caption: "メインワークベンチ：マルチラベル対応ノードグラフ、16:9 リアルタイム PiP ステージ、同時会話プレビュー、コンテキスト連動インスペクタ。クリックで拡大表示できます。",
        },
        {
          type: "h3",
          id: "overview-packages",
          text: "配布パッケージの選び方",
        },
        {
          type: "p",
          text: "正式版では検証用 `SHA256SUMS.txt` を添えた 2 種類の Windows パッケージを配布しています。初めて利用する方には**フル独立版**をおすすめします。既存の Ren'Py 8.5.x SDK に追加したい場合は**上書きパッチ版**をご利用ください。",
        },
        {
          type: "tabs",
          id: "install-tabs",
          tabs: [
            {
              label: "フル独立版（おすすめ）",
              blocks: [
                {
                  type: "p",
                  text: "完全な Ren'Py 8.5.2 ランタイム、Visual Editor 本体、すぐに遊べる公式サンプル `visual_editor_showcase` を同梱しています。独立フォルダに導入されるため、既存の Ren'Py 環境を変更しません。",
                },
                {
                  type: "ul",
                  items: [
                    "**インストーラー版 (`renpy-visual-editor-v1.0.0-setup.exe`)**：管理者インストール・ユーザー専用インストールの両方に対応。デスクトップショートカット作成やインストール直後の起動に対応します。",
                    "**ポータブル ZIP 版 (`renpy-visual-editor-v1.0.0-full.zip`)**：任意のフォルダに展開して `renpy.exe` を実行するだけで起動します。",
                  ],
                },
              ],
            },
            {
              label: "上書きパッチ版（既存の Ren'Py 8.5.x 向け）",
              blocks: [
                {
                  type: "p",
                  text: "既存の Ren'Py 8.5.x ルートフォルダに、`visual_editor/**`、`launcher/game/project.rpy`、`launcher/game/visual_editor_bridge.py`、`launcher/game/front_page.rpy` の 4 箇所のみを追加・適用します。",
                },
                {
                  type: "ul",
                  items: [
                    "**パッチインストーラー (`renpy-visual-editor-patch-1.0.0-setup.exe`)**：対象フォルダを自動検証し、上書き前に元ファイルを `_visual_editor_backup/<version>-<timestamp>/` へバックアップした上で、ワンクリック復元スクリプト `restore_backup.bat` を自動生成します。",
                    "**手動パッチ ZIP (`renpy-visual-editor-patch-1.0.0-payload.zip`)**：上級者や macOS / Linux 環境での手動適用向けです。",
                  ],
                },
                {
                  type: "callout",
                  variant: "tip",
                  title: "ワンクリックで純正環境へ復元可能",
                  text: "純正の Ren'Py に戻したい場合は、Ren'Py フォルダ内の `_visual_editor_patch/restore_latest_backup.bat` をダブルクリックするだけです。元のランチャースクリプトを復元し、古い `.rpyc` キャッシュも自動で削除します。",
                },
              ],
            },
          ],
        },
        {
          type: "h3",
          id: "overview-platforms",
          text: "対応プラットフォーム",
        },
        {
          type: "p",
          text: "Windows を主要検証・インストーラー配布対象としています。ローカルブリッジ (`launcher/game/visual_editor_bridge.py`) は macOS の `.app` 構成および Linux の `renpy.sh` 起動にも対応しており、手動パッチ適用で利用可能です。",
        },
      ],
    },
    {
      id: "quickstart",
      navTitle: "5 分クイックスタート",
      title: "5 分クイックスタート",
      lead: "ランチャー起動からノード編集、ステージ配置、標準 `.rpy` 書き出し、実機テストプレイまでを一通り体験できます。",
      blocks: [
        {
          type: "steps",
          items: [
            {
              title: "Ren'Py ランチャーを開いてプロジェクトを選択",
              text: "`renpy.exe` を起動します。全機能をすぐ試すには内蔵の **`visual_editor_showcase`** を選ぶか、新しいプロジェクトを作成してください。",
            },
            {
              title: "ランチャーから Visual Editor を起動",
              text: "右側のアクション欄にある **Visual Editor** をクリックします。認証付きローカルブリッジ (`127.0.0.1`) が起動し、ブラウザでエディタが自動的に開きます。",
            },
            {
              title: "既存プロジェクトの安全な自動取り込み",
              text: "手書きの既存プロジェクトを初めて開く際は、`options.rpy`、`gui.rpy`、`screens.rpy` とラベル定義を自動で読み取り、タイムスタンプ付きバックアップを保持した上で `visual_editor/project.json`（Schema v2）へ同期します。",
            },
            {
              title: "ノード編集、ステージ演出、GUI カスタマイズ",
              text: "キャンバス上でセリフ・選択肢・画像ノードを接続します。ノードを選択すると右下の 16:9 フローティング PiP ステージが即座に更新され、**ステージを展開** から全画面で立ち絵配置や ATL キーフレーム編集を行えます。",
            },
            {
              title: "エクスポート、実機 Lint チェック、ノード試遊",
              text: "**エクスポート** で `game/ve_generated/` に分割スクリプトを書き出し、**スクリプト検査 (Lint)** で実機エラーを確認・該当ノードへジャンプ。**プレイ** または **選択ノードから試遊** (`--warp`) でそのまま動作確認できます。",
            },
          ],
        },
        {
          type: "callout",
          variant: "info",
          title: "ライト・ダーク切替と 4 言語対応",
          text: "エディタ右上のテーマボタンから、標準の **Porcelain Light（白基調）** と **Obsidian Dark（黒基調）** を円形トランジション付きで切り替えられます。言語メニューから **English / 简体中文 / 繁體中文 / 日本語** をリアルタイムに切替可能です。",
        },
      ],
    },
    {
      id: "workbench",
      navTitle: "ノードグラフとシナリオ制作",
      title: "ノードグラフとシナリオ制作ワークフロー",
      lead: "マルチラベル構成、リソース管理、テキスト一括取り込みで大規模なノベルゲームの分岐を明快に管理できます。",
      blocks: [
        {
          type: "h3",
          id: "workbench-nodes",
          text: "ノード種別とマルチラベル構成",
        },
        {
          type: "p",
          text: "上部タブで `start`、`splashscreen` や任意のサブラベルを切り替えます。会話、`menu` 分岐、`if / elif / else` 条件、`call / jump / return` フロー制御、背景・立ち絵、トランジション (`with`)、カメラ (`camera`)、`pause` / `window` 制御、音声・フィルター、Live2D モーション、カスタム画面 (`screen`)、Python ブロック、実績解除を直感的に接続できます。",
        },
        {
          type: "h3",
          id: "workbench-resources",
          text: "リソース管理と統一右クリック削除",
        },
        {
          type: "ul",
          items: [
            "**キャラクターと画像定義**：標準 `adv`、`nvl`、`bubble` キャラクター、LayeredImage、Live2D モデル、再利用可能な `transform` ライブラリ、静的画像定義を一元管理します。",
            "**通常変数と永続変数 (`persistent.*`)**：通常の `default` 変数に加え、周回をまたいで保持される **永続変数 (`persistent.*`)** をスイッチ一つで切り替えられます。",
            "**アセットブラウザ**：プロジェクト内の `game/images/` と `game/audio/` をサムネイル表示・音声試聴でき、キャンバスへ直接ドラッグしてノードを作成できます。",
            "**統一右クリックメニュー**：サイドバー上のキャラクター、画像、画像定義、Live2D、変数、実績を右クリックして安全に削除できます。",
          ],
        },
        {
          type: "h3",
          id: "workbench-productivity",
          text: "長編シナリオ向けの効率化機能",
        },
        {
          type: "ul",
          items: [
            "**テキスト / Markdown 一括インポート**：「話者：セリフ」形式のテキストや Markdown 原稿を貼り付けるだけで、数ミリ秒で連結済みノード列へ変換します。",
            "**範囲選択とグループコメント枠**：ドラッグ矩形選択で複数ノードの整列・移動、別ラベルをまたいだコピー＆ペースト (`Ctrl+C` / `Ctrl+V`)、シーン区画をまとめるコメント枠に対応します。",
            "**60 段階のアンドゥ・リドゥとコマンドパレット**：[[Ctrl+Z]] / [[Ctrl+Y]] で選択状態ごと履歴復元でき、[[Ctrl+K]] からノードや操作をキーボードで素早く呼び出せます。",
          ],
        },
      ],
    },
    {
      id: "stage",
      navTitle: "16:9 ステージ演出と ATL",
      title: "16:9 ステージディレクターと ATL モーション",
      lead: "背景、複数立ち絵、カメラワーク、吹き出し、多段 ATL キーフレームを 1:1 の実機準拠座標で直接編集できます。",
      blocks: [
        {
          type: "figure",
          src: "./assets/stage-director.png",
          alt: "全画面 16:9 ステージディレクターと ATL キーフレームタイムライン",
          caption: "全画面 16:9 ステージディレクター：セーフゾーン・三分割ガイド付きで立ち絵を直接ドラッグ・拡縮・回転し、Ren'Py ATL タイムラインを編集できます。",
        },
        {
          type: "h3",
          id: "stage-pip",
          text: "フローティング PiP コンテキストプレビュー",
        },
        {
          type: "p",
          text: "任意のノードを選択すると、そこまでの実行経路を 50ms 以内で自動再生し、現在の背景、表示中キャラクター、変形、テキストボックス安全域、NVL 履歴スタック、同時会話、吹き出し位置をリアルタイムに再現します。",
        },
        {
          type: "h3",
          id: "stage-atl",
          text: "全画面ステージ操作と ATL キーフレーム",
        },
        {
          type: "ul",
          items: [
            "**正確な直接操作と回転基準点**：相対座標 (`0.0-1.0`) または絶対ピクセルで立ち絵を配置し、均等・軸別ズーム (`zoom` / `xzoom` / `yzoom`)、左右反転、回転を操作できます。回転時は自動で `transform_anchor True` を出力し、実機との回転軸ズレを `0.00px` に抑えます。",
            "**15 種類のノベルゲーム向けモーションプリセット**：スライドイン、ジャンプ、振動、フェードなどの定番演出をワンクリックで適用し、タイムラインで微調整できます。",
            "**タイムラインと `matrixcolor` 色調演出**：座標・拡大率・回転・不透明度 (`alpha`)・一時停止 (`pause`)・ループ (`repeat`)・Ren'Py 標準ワーパー (`ease` / `linear` 等) に加え、回想セピアや夜景暗転などの `matrixcolor` 補間に対応します。",
            "**カメラ演出と再利用 Transform**：`camera` ノードは常に明示的な `xpos/ypos/xanchor/yanchor` を出力し、Ren'Py `master` レイヤーと完全一致します。よく使う演出はサイドバーの `Transform` ライブラリに保存できます。",
          ],
        },
        {
          type: "code",
          lang: "renpy",
          code: 'transform ve_rooftop_enter:\n    xpos 0.34 ypos 1.0 xanchor 0.5 yanchor 1.0\n    alpha 0.0\n    linear 0.45 xpos 0.34 ypos 1.0 alpha 1.0\n    ease 0.35 xpos 0.37 ypos 1.0 zoom 1.04',
        },
      ],
    },
    {
      id: "gui",
      navTitle: "統合 GUI スタジオ",
      title: "統合シングルキャンバス GUI スタジオ",
      lead: "3 カラムの 16:9 ワークスペース上で、テーマ配色、25 枚のデフォルト画像再着色、公式 10 画面の調整、9 スライス設定、カスタム画面の組み立てまでを一貫して行えます。",
      blocks: [
        {
          type: "figure",
          src: "./assets/gui-studio.png",
          alt: "統合シングルキャンバス 3 カラム GUI スタジオ",
          caption: "統合 GUI スタジオ：左に公式・カスタム画面一覧とレイヤーツリー、中央にスナップガイド付き 16:9 キャンバス、右にプロパティ・全体テーマ・画像アセットパネルを配置。",
        },
        {
          type: "h3",
          id: "gui-theme",
          text: "5 分テーマ変更と 25 枚 GUI 画像の一括再着色",
        },
        {
          type: "p",
          text: "キャンバスの余白をクリックするか右側の **全体テーマ** タブへ切り替えると、解像度 (`gui.init`)、10 色のカラーパレット、5 つのフォントスロット（`.ttf / .otf` アップロード対応）、6 段階の文字サイズ、セリフの縁取り・影 (`gui.dialogue_text_outlines`) を編集できます。**デフォルト GUI 画像を再着色** を押すと、手動差し替え済み画像を保持したまま 25 枚の標準 PNG を一括生成します。",
        },
        {
          type: "h3",
          id: "gui-official",
          text: "公式 10 画面と 9 スライス Borders エディタ",
        },
        {
          type: "ul",
          items: [
            "**公式 10 画面に対応**：`say`、`main_menu`、`choice`、`quick_menu`、`save`、`preferences`、`history`、`confirm`、`skip_notify`、`nvl` の主要領域を 16:9 キャンバス上で直接ドラッグ調整できます。",
            "**ナビゲーション・クイックメニュー構築**：`screen navigation` と `screen quick_menu` のボタン追加・並び替え・非表示・アクション設定・縦横切替をビジュアルに編集できます。",
            "**31 個の画像スロットと 4/8 引数 9 スライス**：`textbox.png`、`namebox.png`、`presplash.png`、各種ボタンやフレームを管理し、画像上の分割線をドラッグして正確な `Borders(...)`（負の内余白 8 引数や `tile=True/False` を含む）を作成できます。",
          ],
        },
        {
          type: "h3",
          id: "gui-custom",
          text: "カスタム Screen 制作と 6 種類のテンプレート",
        },
        {
          type: "p",
          text: "**+ テンプレートから作成** から、実機 `lint` 検証済みの 6 テンプレート（**ステータス HUD、プロフィール/好感度ポップアップ、多枠インベントリ/ギャラリー、章タイトルバナー、下部クイックバー、空のキャンバス**）で即座に制作開始できます。15 種類の公式ウィジェット配置、ダブルクリックでの文字直接編集、上部ボタンからの **実機プレビュー表示** に対応しています。",
        },
        {
          type: "callout",
          variant: "tip",
          title: "厳密な初期化順序（02_ve_gui.rpy）",
          text: "GUI 出力は必ず `init offset = -2`（`gui.init` と `define gui.*`）→ `init offset = -1`（`style` と `screen`）→ `init offset = 0`（`config.*` と `default`）の順に書き出されます。未編集の標準 `screen confirm` などを意図せず上書きすることはありません。",
        },
      ],
    },
    {
      id: "advanced",
      navTitle: "応用機能と実機ループ",
      title: "Ren'Py 応用機能と実機検証ループ",
      lead: "Ren'Py 8.5.2 の最新演出構文をビジュアルに扱い、手書き `.rpy` ファイルと綺麗に共存しながら実機検証を行えます。",
      blocks: [
        {
          type: "h3",
          id: "advanced-narrative",
          text: "対応している主要 Ren'Py 8.5.2 機能",
        },
        {
          type: "table",
          headers: ["機能", "エディタ上の操作", "出力される標準 Ren'Py コード"],
          rows: [
            [
              "吹き出し会話 (Speech Bubble)",
              "キャラクターを `kind=bubble`（任意で `retain=True`）に設定し、5 種類のしっぽ形状を選んで 16:9 ステージ上で直接ドラッグ・リサイズ。",
              "一意の `id` と `bubble.tag_properties` / `bubble.db` を同時出力し、リリース設定 (`config.developer = False`) でも正確な位置を維持します。",
            ],
            [
              "NVL 全画面モード",
              "`kind=nvl` 話者を使い、セリフ前後の `nvl clear` をオン・オフ。ステージ上で複数行スタックを即時確認できます。",
              "標準の `nvl clear` と NVL セリフ構文を出力。",
            ],
            [
              "2 人同時会話",
              "会話ノードで同時発話を有効化し、2 人目の話者とセリフを設定。ステージ上で左右並列プレビュー表示。",
              "公式の `(multiple=2)` ペア構文を出力。",
            ],
            [
              "スプラッシュ画面と起動画像",
              "ラベルバーの `+ スプラッシュ画面` から標準の起動演出を作成。GUI アセット欄で `presplash.png` を登録可能。",
              "`label splashscreen:` と `game/presplash.png`。",
            ],
            [
              "オーディオフィルター",
              "音声ノードで 5 種類のプリセット（回想リバーブ、電話音声、ドア越し、水中・夢境、高域ラジオ）または解除を選択。",
              "`renpy.music.set_audio_filter(channel, renpy.audio.filter.<Preset>, replace=True)`。",
            ],
            [
              "翻訳ワークフロー対応",
              "非動的キャラクター名や `renpy.input(...)` プロンプトを通常通り入力。",
              "自動で `_(\"...\")` に包まれ、公式の Generate Translations にそのまま対応します。",
            ],
          ],
        },
        {
          type: "h3",
          id: "advanced-files",
          text: "マルチファイル出力と手書き .rpy の共存",
        },
        {
          type: "p",
          text: "新規プロジェクトは役割ごとに `game/ve_generated/` へ分割出力されるため、手書きの Python モジュールや `.rpy` シナリオと安全に共存できます。",
        },
        {
          type: "code",
          lang: "text",
          code: "game/ve_generated/\n  00_ve_settings.rpy      # config.*, default, persistent.*\n  01_ve_definitions.rpy   # キャラクター、画像、Live2D、Transform 定義\n  02_ve_gui.rpy           # init offset -2 / -1 / 0 準拠の GUI と Screen\n  10_ve_story_start.rpy   # start ラベル本文（# @ve:node=... アンカー付き）\n  10_ve_story_<label>.rpy # 各サブラベルごとの分割スクリプト",
        },
        {
          type: "h3",
          id: "advanced-loop",
          text: "実機 Lint ジャンプと選択ノードからの試遊",
        },
        {
          type: "ul",
          items: [
            "**スクリプト検査 (`POST /lint`)**：バックグラウンドで実機の `renpy.exe lint` を実行します。各行の `# @ve:node=<graphId>:<nodeId>` アンカーにより、エラー一覧をクリックするだけで該当ラベルへ切り替わり問題ノードをハイライトします。",
            "**ワンクリック起動・ノード試遊 (`POST /launch`)**：最初から起動するだけでなく、選択中のノードへ Ren'Py の `--warp` で直接ジャンプして確認できます。",
            "**アトミック保存と自動スナップショット**：`visual_editor/project.json` は原子的書き込みで保護され、`visual_editor/backups/` に世代バックアップが保存されます。",
          ],
        },
      ],
    },
    {
      id: "reference",
      navTitle: "ショートカット・検証・FAQ",
      title: "ショートカット、検証手順、FAQ",
      lead: "キーボードショートカット一覧、開発者向け検証コマンド、導入や移行に関するよくある質問をまとめています。",
      blocks: [
        {
          type: "h3",
          id: "reference-shortcuts",
          text: "キーボードショートカット",
        },
        {
          type: "table",
          headers: ["ショートカット", "対象エリア", "操作内容"],
          rows: [
            ["[[Ctrl+K]]", "ワークベンチ / マニュアル", "コマンドパレットまたはマニュアル検索を開く"],
            ["[[Ctrl+S]]", "ワークベンチ / GUI スタジオ", "プロジェクトを即時保存"],
            ["[[Ctrl+Z]] / [[Ctrl+Y]]", "ワークベンチ / GUI スタジオ", "元に戻す・やり直し（最大 60 段階、選択状態も復元）"],
            ["[[Ctrl+C]] / [[Ctrl+V]]", "ワークベンチ", "選択ノードのコピー＆ペースト（別ラベル間も対応）"],
            ["[[Ctrl+D]]", "GUI スタジオ", "選択中のカスタムウィジェットを複製"],
            ["[[Delete]] / [[Backspace]]", "ワークベンチ / GUI スタジオ", "選択中のノードや GUI ウィジェットを削除"],
            ["[[ダブルクリック]]", "GUI スタジオキャンバス", "16:9 キャンバス上でテキストを直接編集"],
            ["[[右クリック]]", "サイドバー / キャンバス", "統一コンテキストメニューからリソースやウィジェットを削除"],
          ],
        },
        {
          type: "h3",
          id: "reference-verify",
          text: "開発者向けフル検証スイート",
        },
        {
          type: "p",
          text: "ソースコードへ貢献する際は、Pull Request の前に以下の全検証コマンドを実行してください。",
        },
        {
          type: "code",
          lang: "powershell",
          code: "# 1. ソースと renpy_test_runtime の同期確認\npython scripts/sync_visual_editor_runtime.py --check\n\n# 2. 純粋 UTF-8 と 4 言語辞書 100% 整合性チェック（1,800 キー x 4 言語）\npython scripts/check_i18n.py\n\n# 3. フロントエンド ESM 単体テスト\nnode tests/visual_editor/test_stage_modules.mjs\nnode tests/visual_editor/test_v08_modules.mjs\nnode tests/visual_editor/test_v09_modules.mjs\n\n# 4. Python ブリッジ、既存プロジェクト取込、実機 Lint テスト\npython -m unittest discover -s tests/visual_editor -v\n\n# 5. 実ブラウザ E2E と Ren'Py 8.5.2 実機座標一致テスト\nnode tests/visual_editor/test_e2e_stage.mjs\nnode tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs\nnode tests/visual_editor/test_e2e_v09_features.mjs\nnode tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs",
        },
        {
          type: "h3",
          id: "reference-faq",
          text: "よくある質問 (FAQ)",
        },
        {
          type: "faq",
          items: [
            {
              q: "このエディタで作ったゲームは純正の Ren'Py で動きますか？",
              a: "はい。`game/ve_generated/` 配下に標準の Ren'Py 8.5.2 `.rpy` スクリプトを出力するため、専用ランタイムに依存せず純正 Ren'Py でそのまま実行・手動編集・配布ビルドが可能です。",
            },
            {
              q: "上書きパッチ適用後に純正の Ren'Py へ戻すにはどうすればいいですか？",
              a: "Ren'Py SDK ルートフォルダ内の `_visual_editor_patch/restore_latest_backup.bat`（または `_visual_editor_backup/` 内の各 `restore_backup.bat`）をダブルクリックすると、元のランチャーファイルへ自動復元されます。",
            },
            {
              q: "v0.6 以前のプロジェクトを v1.0.0 で開いても壊れませんか？",
              a: "安全に開けます。`project.json` は自動的に Schema v2 へ移行され、設定を変更しない限り既存の単一ファイル (`generated_visual_editor.rpy`) 出力形式がそのまま維持されます。",
            },
            {
              q: "ステージや GUI キャンバス上の位置と実機表示にズレは出ませんか？",
              a: "v1.0.0 には実機 Ren'Py 8.5.2 の描画ツリーを直接検証する自動回帰テスト (`test_real_renpy_position_and_compile_parity.mjs`) を備えており、回転軸 (`transform_anchor True`)、カメラ、吹き出し、公式 GUI、カスタム画面の座標精度をサブピクセル単位で担保しています。",
            },
          ],
        },
      ],
    },
  ],
};
