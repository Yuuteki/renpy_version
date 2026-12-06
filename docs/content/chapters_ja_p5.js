window.MANUAL_CHAPTERS["ja"].push(
  {
    id: "export-i18n",
    navTitle: "14. 出力構成・手書き共存・多言語対応",
    title: "マルチファイル出力構成、手書き .rpy との共存、および多言語ローカライズ",
    lead: "Ren'Py Visual Editor は「Visual-First, Code-Native（視覚的制作を主軸とし、ネイティブコードを出力する）」設計思想を採用しています。キャンバス上のすべてのノード、ステージ演出、および GUI スクリーンは、ロックインなしでクリーンな標準 Ren'Py 8.5.2 の `.rpy` スクリプトへコンパイルされます。本章では、マルチファイル出力構成、3 段階の `init offset` 起動シーケンス、手書き `.rpy` や Python モジュールとのハイブリッド開発、そして多言語版の公開手順までを体系的に解説します。",
    blocks: [
      {
        type: "h2",
        id: "export-i18n-multifile-anatomy",
        text: "マルチファイル出力構成（game/ve_generated/）",
      },
      {
        type: "p",
        text: "v0.7 以降、Visual Editor はデフォルトで独立した**マルチファイル出力構成**を採用しています。ビジュアルプロジェクトの状態は、プロジェクトルート配下の `visual_editor/project.json`（Schema v2）を唯一の正本データとして一元管理します。上部バーの **.rpy をエクスポート**、**構文チェック**、または **テスト実行** をクリックするたびに、エディターはすべてのストーリーグラフと画面定義を管理対象ディレクトリ `game/ve_generated/` へコンパイル出力し、ファイル名の数値プレフィックスによって Ren'Py のスクリプト読み込み順および初期化順を厳密に制御します。",
      },
      {
        type: "table",
        headers: ["生成ファイルパス", "主な役割と出力内容", "共同開発・設計上のメリット"],
        rows: [
          [
            "`game/ve_generated/00_ve_settings.rpy`",
            "グローバルな `default` 変数、周回をまたぐ `default persistent.*` 変数、基本プロジェクト設定、オーディオ構成、キーマップ設定。",
            "共有グローバル状態を先頭で宣言するため、後続のストーリーファイルや手書きモジュールから安全な初期値を参照できます。",
          ],
          [
            "`game/ve_generated/01_ve_definitions.rpy`",
            "`image`、`layeredimage`、`Live2D` の画像定義、`define` キャラクター（`kind=nvl`、`kind=bubble`、`retain=True` を含む）、再利用可能な `transform` アニメーション、オーディオマクロ、実績登録。",
            "登場キャラクター、画像、モーション関連の資産を見通しのよい 1 つの定義ファイルに集約できます。",
          ],
          [
            "`game/ve_generated/02_ve_gui.rpy`",
            "統合 GUI スタジオの出力結果：`gui.init`、カラーパレットおよびタイポグラフィ変数、カスタム `style` ルール、公式 10 スクリーンの上書き定義、カスタム `screen` 定義、マウスカーソル、シェーダー、ミュージックルーム、ギャラリー。",
            "`init offset = -2 / -1 / 0` に厳密に分割して出力されるため、元のプロジェクト構造を壊さずにテーマ上書きを適用できます。",
          ],
          [
            "`game/ve_generated/10_ve_story_start.rpy`",
            "メインの `label start:` グラフのコンパイル結果（スプラッシュスクリーン演出を有効にしている場合は、独立した `10_ve_story_splashscreen.rpy` も併せて出力されます）。",
            "ゲームのメイン入口スクリプトです。すべてのノードブロックの直前に `# @ve:node=...` アンカーコメントが付与され、Lint から正確なノード移動ができます。",
          ],
          [
            "`game/ve_generated/10_ve_story_<label>.rpy`",
            "子ラベルグラフごとにラベル名を冠した専用スクリプトファイルを 1 つずつ生成します（例：`10_ve_story_chapter_2.rpy` や `10_ve_story_ending_true.rpy`）。",
            "章やエンディング単位でファイルが物理的に分離されるため、Git の差分が小さく抑えられ、複数人で別シーンを同時編集してもコンフリクトしにくくなります。",
          ],
          [
            "`game/ve_generated/.ve_manifest.json`",
            "`schemaVersion: 2`、`layout: \"multi_file\"`、および直近のエクスポートで生成された管理対象ファイルの相対パス一覧を記録するマニフェスト。",
            "ローカルブリッジが差分比較と不要ファイルの自動削除を行う基準となり、孤立した古いスクリプトの残留を防ぎます。",
          ],
        ],
      },
      {
        type: "h3",
        id: "export-i18n-stale-cleanup",
        text: "ラベルの名前変更・削除に伴う不要ファイルの自動クリーンアップ",
      },
      {
        type: "p",
        text: "手書きの Ren'Py プロジェクトでは、`.rpy` ファイルを削除またはリネームした際にコンパイル済みの `.rpyc` キャッシュを消し忘れると、存在しないはずのラベル重複エラーや古いシーンが実行され続ける不具合が起きがちです。Visual Editor は `.ve_manifest.json` を使ってこの問題を根本から防ぎます：",
      },
      {
        type: "ul",
        items: [
          "**差分ベースの自動クリーンアップ**：マルチファイル出力のたびに、ローカルブリッジは前回の `.ve_manifest.json` と最新のファイル一覧を比較し、不要になった管理対象の `.rpy` ファイルと対になる `.rpyc` バイトコードキャッシュを安全に削除します。",
          "**厳格な管理境界**：自動削除の対象は `game/ve_generated/` 内の `.ve_manifest.json` に記録されているパスのみに限定されます。`game/` 直下や独自サブディレクトリにある手書きスクリプトには一切触れません。",
          "**旧単一ファイル構成からのスムーズな移行**：従来の単一ファイル `game/generated_visual_editor.rpy` を使用していた旧プロジェクトを初めてマルチファイル構成へ切り替える際、ブリッジはまず旧ファイルを `visual_editor/backups/layout_switch_*` へ自動バックアップしてから、古い `.rpy` および `.rpyc` を削除してラベル衝突を防ぎます。",
        ],
      },
      {
        type: "code",
        lang: "json",
        code: `{
  "schemaVersion": 2,
  "layout": "multi_file",
  "files": [
    "00_ve_settings.rpy",
    "01_ve_definitions.rpy",
    "02_ve_gui.rpy",
    "10_ve_story_splashscreen.rpy",
    "10_ve_story_start.rpy",
    "10_ve_story_chapter_1.rpy"
  ]
}`,
      },
      {
        type: "callout",
        variant: "warn",
        title: "game/ve_generated/ 内のファイルを直接編集しないでください",
        text: "`game/ve_generated/` は純粋なビルド生成物ディレクトリです。Visual Editor で次に **.rpy をエクスポート**、**構文チェック**、または **テスト実行** をクリックすると、配下の管理対象ファイルはすべて `visual_editor/project.json` から再生成されて上書きされます。手書きのスクリプトや独自の Python モジュールは、必ず `game/ve_generated/` の外に配置してください。",
      },
      {
        type: "h2",
        id: "export-i18n-init-offset",
        text: "02_ve_gui.rpy の内部構造：なぜ init offset = -2 / -1 / 0 が重要なのか",
      },
      {
        type: "p",
        text: "Ren'Py は起動時に `init` ブロックを優先度の昇順（数値が小さい順）に実行します。標準の Ren'Py プロジェクトでは、`game/gui.rpy` が `init offset = -2`、`game/screens.rpy` が `init offset = -1`、通常の `config.*` 設定やストーリー定義が `init offset = 0` で評価されます。もしビジュアルエクスポーターが `define gui.accent_color` をオフセット `0` のまま出力してしまうと、すでに `-1` の段階で評価が終わった `style` や `screen` には新しい配色がまったく反映されません。",
      },
      {
        type: "p",
        text: "Ren'Py エンジンの起動シーケンスと完全に整合させるため、Visual Editor v1.0 は `02_ve_gui.rpy` を以下の 3 つの初期化フェーズへ自動的に分割して出力します：",
      },
      {
        type: "table",
        headers: ["初期化フェーズ", "出力されるステートメント", "このフェーズが必要な理由"],
        rows: [
          [
            "`init offset = -2`",
            "解像度変更ガード付きの `gui.init(width, height)`、すべての `define gui.*` 配色・フォント・サイズ・枠線変数、および `gui.preference(...)`。",
            "標準の `screens.rpy` やカスタムスタイルが `-1` で評価される前に、テーマカラー、フォント、9 スライス余白、基準解像度を確実に有効化します。",
          ],
          [
            "`init offset = -1`",
            "すべてのカスタム `style` 宣言、公式 10 スクリーンの上書き定義、および統合 GUI スタジオで作成したカスタム `screen` 定義。",
            "`-2` の直後に評価されるため、Screen Language 内で最新の `gui.*` カラー、フォントサイズ、`Borders(...)` 値をそのまま参照できます。",
          ],
          [
            "`init offset = 0`",
            "`config.*`、`preferences.*`、カスタム `store` 初期値、Python UI ヘルパークラス（`Action`、`BarValue`、`InputValue`、`Displayable`）、マウスカーソル、カスタムシェーダー、ミュージックルーム、ギャラリー。",
            "スクリーンの登録が完了した後、ゲームループ開始前に実行されることで、カスタム Python クラスやシェーダー、拡張機能が初期化済みの GUI リソースを安全に参照できます。",
          ],
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# This file was generated by Ren'Py Visual Editor.
# --- GUI ---
init offset = -2

init python:
    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1920, 1080):
        gui.init(1920, 1080)

define gui.accent_color = u'#e55442'
define gui.text_font = "fonts/SourceHanSansCN-Regular.otf"
define gui.textbox_height = 278

init offset = -1

style say_label is default:
    bold True
    outlines [ (2, "#111927", 0, 0) ]

screen status_hud():
    tag hud
    modal False
    zorder 50
    frame:
        xpos 36
        ypos 32
        padding (20, 12)
        background Solid("#111927cc")
        hbox:
            spacing 16
            text _("Visual Editor Showcase") size 22 color "#8ab8ff"
            text _("Mood: [showcase_mood]") size 22 color "#dce6f7"

init offset = 0

define config.window = "auto"
default preferences.text_cps = 42`,
      },
      {
        type: "h3",
        id: "export-i18n-zero-lint-gui",
        text: "Lint 警告ゼロを保つスクリーンコード生成ガードレール",
      },
      {
        type: "p",
        text: "Ren'Py 8.5.2 では、Screen Language 構文に対して厳格な `lint` チェックが行われます。`02_ve_gui.rpy` がそのままクリーンにチェックを通過するよう、Visual Editor のコード生成器には次の 3 つの自動ガードレールが組み込まれています：",
      },
      {
        type: "ul",
        items: [
          "**旧版 GUI を引き継がない限り標準の `screen confirm` を温存**：既存の `game/screens.rpy` を残したままテーマカラーの調整やカスタム HUD の追加だけを行う場合、エクスポーターは重複する `screen confirm` を出力せず、元の終了・上書き確認ダイアログを壊しません。標準のフォールバック確認スクリーンが出力されるのは、**旧版 GUI ファイルを引き継ぐ** を実行し、かつプロジェクト内に `confirm` または `yesno_prompt` スクリーンが存在しない場合のみです。",
          "**`tag menu` を常に引用符なしで出力**：Ren'Py の Screen Language では、`tag` の後に引用符なしの識別子（例：`tag menu`）を指定する必要があり、`tag \"menu\"` と書くと構文エラーになります。エクスポーターは誤って入力された引用符を自動で除去し、不正な文字をサニタイズします。",
          "**すべてのスクリーン定義に括弧付きシグネチャ（`screen foo():`）を出力**：近年の Ren'Py `lint` では、`screen status_hud:` のような引数括弧を省略した旧記法に対して警告が出ます。Visual Editor が出力するすべてのスクリーンは明示的な引数リスト（`screen status_hud():`）を備えており、警告ゼロのビルドを維持できます。",
        ],
      },
      {
        type: "h2",
        id: "export-i18n-coexistence",
        text: "手書き .rpy スクリプトおよび Python モジュールとのクリーンな共存",
      },
      {
        type: "p",
        text: "中規模以上のタイトルや商業作品において最も開発効率が高い手法は**ハイブリッド開発**です。日常会話、選択肢分岐、立ち絵演出、ATL カメラワーク、標準 UI といった全体の約 80% を Visual Editor で素早く組み上げつつ、専用の育成スケジュール管理、ターン制バトル、ミニゲーム、あるいは外部 Python ライブラリ連携は別の手書き `.rpy` ファイルに分離します。両者はまったく同じ Ren'Py ストアを共有するため、特別なブリッジプラグインなしでネイティブに相互連携できます。",
      },
      {
        type: "ul",
        items: [
          "**ディレクトリによる物理的な分離**：手書きスクリプトは `game/custom_*.rpy`（例：`game/custom_shop.rpy`、`game/custom_battle.rpy`）のように命名するか、`game/custom/` 配下に配置し、`game/ve_generated/` とは完全に分けて管理します。",
          "**ビジュアルノードから手書きロジックを呼び出す**：**ジャンプ（Jump）** ノードや **コール（Call）** ノードの遷移先に手書きラベル（例：`custom_shop_loop`）を直接指定できます。同様に、**スクリーン（Screen）** ノードで手書きスクリーンを `show screen` / `call screen` したり、**Python** ノードから `init python:` で定義した関数やクラスを呼び出したりできます。",
          "**手書きスクリプトからビジュアル側のグラフや変数へ戻る**：左側の **変数** パネルで作成した変数（`default gold = 100` や `default persistent.saw_showcase_ending = False` など）はネイティブの Ren'Py 変数です。手書きスクリプトから直接参照・更新できるほか、`return` でビジュアル側のノードフローへ制御を戻したり、`jump ending_rich` でビジュアル側のエンディンググラフへ直接遷移したりできます。",
        ],
      },
      {
        type: "split",
        actionTitle: "ビジュアルワークベンチ側の設定（本編ストーリー）",
        codeTitle: "手書き game/custom_shop.rpy と自動生成スクリプトの連携例",
        actionText: "手書きの Python ロジックで動くアイテムショップを例にとると、Visual Editor 側での往復連携はわずか 4 ステップで完結します：",
        actionItems: [
          "左側の **変数** パネルで通常変数 `gold = 120` と永続変数 `persistent.unlocked_vip = False` を追加します（`00_ve_settings.rpy` に出力されます）。",
          "`start` ラベル内に **スクリーン** ノードを置いて `status_hud` を表示し、続けて **コール（Call）** ノードを接続して遷移先に手書きラベル `custom_shop_loop` を指定します。",
          "Call ノードの直後に **条件（Condition）** ノードを接続し、条件式に `gold >= 50 and persistent.unlocked_vip` を設定します。",
          "条件が真（True）の分岐をビジュアル側の子ラベル `vip_afterparty` へ、偽（False）の分岐を通常のセリフノードへ接続します。",
        ],
        code: `# === 手書きファイル：game/custom_shop.rpy ===
init python:
    def apply_vip_discount(price):
        return int(price * 0.8) if persistent.unlocked_vip else price

label custom_shop_loop:
    # 変数パネルで宣言した gold と persistent.* を直接読み書き
    $ cost = apply_vip_discount(60)
    menu:
        "記念バッジを買う（[cost] ゴールド、所持金：[gold]）" if gold >= cost:
            $ gold -= cost
            $ persistent.unlocked_vip = True
            "店主" "毎度ありがとうございます。VIP 会員に登録されました！"
        "今は店を出る":
            pass
    # ビジュアルグラフ上の Call ノードの次へ戻る
    return

# === 自動生成ファイル：game/ve_generated/10_ve_story_start.rpy ===
label start:
    # @ve:node=label_start:n_hud
    show screen status_hud
    # @ve:node=label_start:n_call_shop
    call custom_shop_loop
    # @ve:node=label_start:n_branch
    if gold >= 50 and persistent.unlocked_vip:
        jump vip_afterparty
    else:
        e "もう少しゴールドを貯めてからまた来よう。"`,
      },
      {
        type: "callout",
        variant: "tip",
        title: "応用テクニック：既存の手書きファイル内でラベル本体のみを管理する（Managed Label Body）",
        text: "大規模な既存の手書きプロジェクトを保守しており、特定のラベルを `game/ve_generated/` へ移動させたくない場合は、既存のラベルをインポートしたうえで **管理対象ラベル本体（Managed Label Body）** の引き継ぎを有効にできます。Visual Editor は元のファイルを先にバックアップしたあと、対象の `label` 内部に対になった管理コメントマーカーを挿入します。以降のエクスポートではマーカー間の行だけが書き換わり、周囲の手書きコメントやファイル構成はそのまま維持されます。",
      },
      {
        type: "h2",
        id: "export-i18n-localization",
        text: "多言語ローカライズと多言語版の公開（翻訳の生成）",
      },
      {
        type: "p",
        text: "Steam や itch.io などのグローバルストアに向けて英語、中国語、日本語などの多言語版をリリースする場合、Visual Editor は Ren'Py 公式の翻訳パイプラインとシームレスに連携します。Ren'Py の翻訳システムは、**セリフ翻訳**（ステートメントごとに自動抽出）と **UI / 文字列翻訳**（`_(\"...\")` による明示マークが必要）の 2 つに分かれています。",
      },
      {
        type: "h3",
        id: "export-i18n-auto-wrap",
        text: "エディターが自動で行う _(\"...\") ラッピング",
      },
      {
        type: "ul",
        items: [
          "**非ダイナミックなキャラクター表示名**：**キャラクター** パネルで `dynamic=True` を付けずにキャラクターを作成すると、エクスポーターは `01_ve_definitions.rpy` に `define e = Character(_(\"Eileen\"), ...)` を出力します。`strings.rpy` で名前を 1 か所翻訳するだけで、ゲーム全体のメッセージ枠、バックログ、吹き出しに一括反映されます。",
          "**`dynamic=True` キャラクターのスマート除外**：プレイヤーが名前を入力する主人公などで `dynamic=True` を有効にしている場合、名前欄には Python の変数識別子（`\"player_name\"` など）が入ります。エクスポーターは自動的に `_()` を省き、翻訳によって変数参照が壊れるのを防ぎます。",
          "**入力ノードのプロンプト**：**入力（Input）** ノードが出力するプロンプト（`renpy.input(_(\"Please enter your name:\"), ...)`）は自動的に `_()` で囲まれ、文字列翻訳テーブルへ抽出されます。",
          "**GUI ボタンとカスタムスクリーンテキスト**：GUI スタジオの組み込みテンプレートやボタンラベルもデフォルトで `_(\"...\")` 付きで出力されるため、言語ごとのフォント設定と組み合わせるだけでメニュー全体をローカライズできます。",
        ],
      },
      {
        type: "h3",
        id: "export-i18n-workflow",
        text: "エクスポートから多言語動作確認までの 5 ステップ",
      },
      {
        type: "steps",
        items: [
          {
            title: "スクリプトをエクスポートし、Lint をエラーゼロで通過させる",
            text: "Visual Editor 上部バーの **.rpy をエクスポート** をクリックし、続いて **構文チェック** を実行してマルチファイル出力に構文エラーや参照エラーがないことを確認します。Ren'Py はクリーンにコンパイルできるスクリプトからのみ完全な翻訳テーブルを抽出できます。",
          },
          {
            title: "Ren'Py ランチャーで「翻訳の生成（Generate Translations）」を実行する",
            text: "Ren'Py ランチャーで対象プロジェクトを開き、アクション欄の **翻訳の生成（Generate Translations）** をクリックします。翻訳先の言語ディレクトリ名（例：`japanese`、`schinese`、`tchinese`、`spanish`、`english`）を入力し、**翻訳用に空の文字列を生成** にチェックを入れて実行します。",
          },
          {
            title: "game/tl/<language>/ 配下の翻訳ファイルを記入する",
            text: "`game/tl/japanese/ve_generated/`（または指定した言語ディレクトリ）を開きます。各章の `10_ve_story_*.rpy` がマルチファイル構成を保ったまま自動でミラー生成されています。各ストーリーファイルに翻訳済みセリフを記入し、話者名・入力プロンプト・メニュー項目は `game/tl/<language>/common.rpy` または専用の `strings.rpy` に翻訳します。",
          },
          {
            title: "言語切替ボタンと対象言語向けフォントを設定する",
            text: "GUI スタジオ（または `screens.rpy` の `preferences` スクリーン）に、`Language(None)`（原文言語）や `Language(\"japanese\")`、`Language(\"schinese\")` を割り当てた切替ボタンを追加します。日中韓のグリフが必要な言語では、`translate <lang> style default:` ブロック内で専用フォントを指定します。",
          },
          {
            title: "リアルタイム切替とテキスト溢れを実機確認する",
            text: "ゲームを起動して設定画面から言語をリアルタイムに切り替えます。翻訳後の長文がメッセージ枠や選択肢ボタン内で自然に折り返されるか、話者名や `renpy.input` のプロンプトが正しく切り替わるか、さらに `[variable]` の変数展開や `{color}` タグが崩れていないかを確認します。",
          },
        ],
      },
      {
        type: "code",
        lang: "renpy",
        code: `# 例 1：game/tl/japanese/ve_generated/10_ve_story_start.rpy（セリフ翻訳）
translate japanese start_a1b2c3d4:
    # e "Welcome to the rooftop. Ready to start today's rehearsal?"
    e "屋上へようこそ。今日のリハーサルを始める準備はできた？"

# 例 2：game/tl/japanese/strings.rpy（_("...") により自動抽出された話者名・入力プロンプト・UI）
translate japanese strings:
    old "Eileen"
    new "アイリーン"

    old "Please enter your name:"
    new "名前を入力してください："

    old "Main Menu"
    new "メインメニュー"

# 例 3：設定（Preferences）画面に配置するリアルタイム言語切替ボタン
vbox:
    style_prefix "radio"
    label _("Language")
    textbutton "English" action Language(None)
    textbutton "简体中文" action Language("schinese")
    textbutton "日本語" action Language("japanese")`,
      },
      {
        type: "callout",
        variant: "info",
        title: "翻訳時は変数展開とテキストタグをそのまま維持してください",
        text: "原文のセリフに `[player_name]`、`{b}important{/b}`、`{w=0.5}` などの Ren'Py マークアップが含まれる場合、翻訳文でも角括弧内の変数名は原文のまま残し、開始タグと終了タグのペアを漏れなく維持してください。変数名を翻訳したり終了タグのスラッシュを落としたりすると、その言語を選択した際に実行時エラーが発生します。",
      },
    ],
  },
  {
    id: "lint-play-build",
    navTitle: "15. 実機 Lint・テスト再生・ビルド",
    title: "実機 Lint 診断、ノード単位のテスト再生、およびパッケージビルド",
    lead: "ビジュアル制作ツールで最も避けたいのは、キャンバス上では問題なく見えたグラフが実機ランタイムで突然エラーを起こす事態です。Ren'Py Visual Editor は、本物の `renpy.exe lint`、単一ノードからの `--warp` テスト再生、GUI の実機プレビュー、そしてアトミックなローリングスナップショットをワークベンチへ直接統合し、「編集 → 診断 → テスト再生 → パッケージ出力」の高速な開発ループを実現します。",
    blocks: [
      {
        type: "h2",
        id: "lint-play-build-lint-architecture",
        text: "実機 Lint パイプラインとワンクリックでのノード移動",
      },
      {
        type: "p",
        text: "Visual Editor の構文チェックはブラウザ上の簡易な正規表現シミュレーションではなく、プロジェクトに紐づく本物の Ren'Py 8.5.2 エンジンを直接呼び出して実行します。上部ツールバーの **構文チェック** をクリックすると、数秒以内に次の診断パイプライン全体が走ります：",
      },
      {
        type: "steps",
        items: [
          {
            title: "自動保存とマルチファイルスクリプトの同期",
            text: "フロントエンドがローカルブリッジへ `POST /lint` を送信します（デフォルトで `exportBeforeLint: true`）。バックエンドは `visual_editor/project.json` をアトミックに保存し、`game/ve_generated/` 内のすべての管理対象スクリプトを最新状態へ更新します。",
          },
          {
            title: "本物の renpy.exe lint をバックグラウンドでサイレント実行",
            text: "ブリッジはウィンドウを非表示にし音声出力を無効化した状態（`RENPY_DISABLE_SOUND=1`）で実機の `renpy.exe <project_path> lint` を起動し、字句・構文解析、ラベル到達性解析、画像参照チェック、テキストタグの対応検証、Screen コンパイル検証を漏れなく実行します。",
          },
          {
            title: "# @ve:node アンカー経由でファイル・行番号をキャンバスノードへ逆引き",
            text: "エクスポーターは各ノードから生成される `.rpy` ステートメントの直前にアンカーコメント（`# @ve:node=<graphId>:<nodeId>`）を書き出します。ブリッジは `lint` が出力した `file:line` を解析したあと、該当行から最大 45 行上まで走査して最も近いアンカーを見つけ、原因となったキャンバスノードを特定します。",
          },
          {
            title: "「ノードへ移動」クリックで問題ノードへ即座にフォーカス",
            text: "右側に開く **Ren'Py Lint 診断レポート** ドロワーで、任意のエラーカードの **ノードへ移動** をクリックすると、対象のラベルグラフへ自動的に切り替わり、問題ノードを画面中央へ滑らかにパン表示して点滅ハイライト枠を点灯させ、同時にインスペクターを開いて即座に修正できる状態にします。",
          },
        ],
      },
      {
        type: "figure",
        src: "./assets/guide/lint-jump-drawer.png",
        alt: "Ren'Py Visual Editor の右側からスライドインした Ren'Py Lint 診断レポートドロワー。存在しないジャンプ先ラベルのエラーとノードへ移動ボタンが表示されている",
        caption: "上部バーの「構文チェック」をクリックすると、実機 renpy.exe lint の結果が右側ドロワーに表示されます。「ノードへ移動」をクリックすれば即座に該当ラベルへ切り替わり、問題ノードが中央に表示されます。",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# game/ve_generated/10_ve_story_start.rpy 内に出力されるアンカーコメント：
label start:
    # @ve:node=label_start:n_bg
    scene bg_rooftop
    # @ve:node=label_start:n_jump_end
    jump missing_epilogue_scene

# 実機の renpy.exe lint が次のエラーを報告した場合：
#   game/ve_generated/10_ve_story_start.rpy:6 The jump is to nonexistent label 'missing_epilogue_scene'.
# ブリッジは 5 行目まで上方向に走査 → graphId="label_start", nodeId="n_jump_end" を特定
# ドロワーの「ノードへ移動」をクリックすると n_jump_end が即座に選択・中央表示されます。`,
      },
      {
        type: "h2",
        id: "lint-play-build-debugging-walkthrough",
        text: "頻出エラー 3 パターンの実践デバッグ手順",
      },
      {
        type: "p",
        text: "初心者から長期連載プロジェクトまで特に遭遇しやすい 3 つの実機エラーを取り上げ、Lint ドロワーを使って 10 秒以内に特定・修正する流れを解説します。タブを切り替えて各ケースを確認してください：",
      },
      {
        type: "tabs",
        id: "lint-walkthrough-tabs",
        tabs: [
          {
            label: "ケース 1：ジャンプ先ラベルのスペルミス",
            blocks: [
              {
                type: "p",
                text: "**代表的な Lint 出力**：`game/ve_generated/10_ve_story_start.rpy:18 The jump is to nonexistent label 'missing_epilogue_scene'.`",
              },
              {
                type: "p",
                text: "**主な原因**：**ジャンプ（Jump）** ノードまたは **コール（Call）** ノードで遷移先ラベル名を手入力したあと、子ラベルを改名した、あるいはアンダースコアの抜けなどスペルミスがある場合に発生します。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "Lint ドロワーを開き「ノードへ移動」をクリックする",
                    text: "上部ツールバーの **構文チェック** をクリックし、エラーカードの **ノードへ移動** を押します。キャンバスが該当の Jump ノードへ直接移動し、インスペクターが開きます。",
                  },
                  {
                    title: "インスペクターで実在するラベルを選択する",
                    text: "遷移先ラベル欄の誤記 `missing_epilogue_scene` をプロジェクト内の正しいラベル `epilogue_scene` に修正します（または左側の **ラベルグラフ** 一覧で不足している `epilogue_scene` を新規作成します）。",
                  },
                  {
                    title: "「再チェック」でエラーゼロを確認する",
                    text: "ドロワーを閉じずに右上の **再チェック** をクリックし、緑色の確認バナー **Ren'Py lint でエラーは見つかりませんでした。** が表示されることを確認します。",
                  },
                ],
              },
            ],
          },
          {
            label: "ケース 2：未定義の画像タグ",
            blocks: [
              {
                type: "p",
                text: "**代表的な Lint 出力**：`game/ve_generated/10_ve_story_start.rpy:9 Image 'eileen angry' is not defined.` または `Could not load image 'images/eileen_angry.png'.`",
              },
              {
                type: "p",
                text: "**主な原因**：**画像（Show）** ノードで `eileen angry` を参照しているにもかかわらず、**画像** パネルには `eileen smile` しか登録されていない、あるいは PNG ファイルが `game/images/` にコピーされていない（または大文字・小文字が一致していない）場合に発生します。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "エラー対象のビジュアルノードへ移動する",
                    text: "Lint カードの **ノードへ移動** をクリックし、Show または Scene ノードに設定されている画像タグと属性を確認します。",
                  },
                  {
                    title: "画像定義とディスク上の実ファイルを確認する",
                    text: "左側の **画像** パネルを開き、`eileen angry` が定義されているか確認します。未登録であればパネルから定義を追加するか、`game/images/eileen_angry.png` をキャンバスへドロップして自動登録します。",
                  },
                  {
                    title: "パスを整えて再チェックを実行する",
                    text: "画像ファイルが `game/` 配下にあり、不要な空白を含まない小文字ファイル名になっていることを確認したうえで、**再チェック** をクリックして通過を検証します。",
                  },
                ],
              },
            ],
          },
          {
            label: "ケース 3：Python 条件式の SyntaxError",
            blocks: [
              {
                type: "p",
                text: "**代表的な Lint 出力**：`File \"game/ve_generated/10_ve_story_chapter_1.rpy\", line 24: SyntaxError: invalid syntax`",
              },
              {
                type: "p",
                text: "**主な原因**：**条件（Condition）** ノードや **Python** ノードで等価比較 `==` の代わりに代入の `=` を使ってしまった（例：`affection = 10`）、閉じ引用符が抜けている、または全角記号やスマートクォートが混入している場合に発生します。",
              },
              {
                type: "steps",
                items: [
                  {
                    title: "エラーの出ている分岐ノードまたは Python ノードへ移動する",
                    text: "Lint ドロワーの **ノードへ移動** をクリックし、該当の条件ノードまたは Python ノードをハイライト選択します。",
                  },
                  {
                    title: "演算子と半角 ASCII 記号を修正する",
                    text: "式を見直します。等価比較には `==`（例：`affection == 10`）、不一致には `!=` を使用し、文字列は必ず半角のストレート引用符で囲みます（例：`showcase_mood == \"dusk\"`）。",
                  },
                  {
                    title: "エラー件数が 0 になるまで再チェックを繰り返す",
                    text: "保存して **再チェック** をクリックします。Ren'Py のパーサーは 1 ファイルにつき最初の構文エラーで解析を止めるため、報告された箇所を 1 つずつ修正し、エラー件数が 0 になるまで再実行します。",
                  },
                ],
              },
            ],
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "外部の手書きスクリプトのエラーもここにまとめて表示されます",
        text: "Visual Editor はプロジェクト全体に対して `renpy.exe lint` を実行するため、`game/custom_*.rpy` のような手書きファイル内の構文エラーやラベル不整合も、ファイルパス・行番号・詳細メッセージ付きで Lint ドロワーに表示されます（外部ファイルの項目には「ノードへ移動」ボタンは表示されません）。これにより、プロジェクト全体の健全性を 1 か所で確認できます。",
      },
      {
        type: "h2",
        id: "lint-play-build-play-vs-warp",
        text: "通常テスト実行、単一ノードワープ（--warp）、GUI 実機プレビュー",
      },
      {
        type: "p",
        text: "複数章にわたるビジュアルノベル制作で、セリフ 1 行や立ち絵の登場演出を確かめるたびにタイトル画面から第 10 章までスキップしていては膨大な時間を失います。Visual Editor では、デバッグ目的に応じた 3 種類の実機起動モードを用意しています：",
      },
      {
        type: "table",
        headers: ["起動モード", "起動場所", "内部の実行メカニズム", "適した用途"],
        rows: [
          [
            "**通常テスト実行（テスト実行）**",
            "メインワークベンチ上部バーの **テスト実行** ボタン",
            "`POST /launch` を呼び出し、最新のマルチファイルスクリプトを保存・エクスポートしたうえで通常の Ren'Py ウィンドウ（`presplash` → `splashscreen` → メインメニュー）を起動します。",
            "スプラッシュスクリーン、タイトルメニュー、セーブ・ロード導線、章をまたいだ通しプレイの確認。",
          ],
          [
            "**このノードからテスト再生（--warp）**",
            "ノード右クリックメニューの **このノードからテスト再生**、フローティング PiP ステージ、またはフルスクリーン 16:9 ステージディレクターの **Ren'Py で実行**",
            "上流のグラフ文脈をリプレイして現在の背景・立ち絵・カメラ状態を再構築し、一時ファイル `game/_ve_stage_preview.rpy` を生成したうえで `RENPY_SKIP_SPLASHSCREEN=1` と `--warp game/_ve_stage_preview.rpy:<line>` を付けて起動します。",
            "終盤チャプターの奥にあるシーンでも、立ち絵配置、ATL イージングキーフレーム、吹き出しの `area`、カメラズーム、オーディオフィルターをわずか 1 秒で確認・微調整したいとき。",
          ],
          [
            "**GUI 実機プレビュー**",
            "統合 GUI スタジオ上部バーの **Ren'Py でプレビュー**",
            "選択中のスクリーンに合わせた一時プレビュースクリプトを生成します（`label _ve_gui_preview:` から `call screen` を実行するか、say / choice / NVL / confirm の各状態を表示します。`main_menu` をプレビューする場合は直接タイトル画面を起動します）。",
            "実際のフォント描画、文字の縁取り、9 スライス枠線、インタラクティブな HUD 操作を Ren'Py 実機上で直接検証したいとき。",
          ],
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "一時プレビュースクリプトとプロセスは自動で後片付けされます",
        text: "`--warp` や GUI プレビューで生成される一時スクリプト `game/_ve_stage_preview.rpy` および対応する `.rpyc` キャッシュは、プレビューウィンドウを閉じた瞬間にバックグラウンドの監視スレッドが自動削除します。前回のプレビューウィンドウが開いたまま新しいプレビューを起動した場合も、ブリッジが旧プレビュープロセスを先にクリーン終了するため、デスクトップやプロジェクトフォルダが散らかることはありません。",
      },
      {
        type: "h2",
        id: "lint-play-build-distribution",
        text: "Ren'Py ランチャーによるパッケージングとマルチプラットフォーム配布",
      },
      {
        type: "p",
        text: "シナリオ、画像、音声、GUI、翻訳がすべて仕上がったら、公式の Ren'Py ランチャーを使って Windows、macOS、Linux、Web、または Android / iOS 向けの配布パッケージをビルドします。**ビルド前に最も重要なのは、エディターの作業ドラフト用フォルダ `visual_editor/` を配布アーカイブから除外すること**です。これにより、コンパイル済みの `game/ve_generated/` スクリプトだけがプレイヤー向けパッケージへ収録されます。",
      },
      {
        type: "code",
        lang: "renpy",
        code: `# game/options.rpy の build セクションで以下の分類ルールを確認してください：
init python:
    # 1. Visual Editor のドラフトやスナップショットを除外し、project.json がプレイヤーへ配布されないようにする
    build.classify('visual_editor/**', None)
    build.classify('game/_ve_stage_preview.rpy*', None)
    build.classify('**~', None)
    build.classify('**.bak', None)
    build.classify('**/.**', None)

    # 2. ゲーム素材を archive.rpa へ格納する（game/ve_generated/*.rpyc は自動でコンパイル収録されます）
    build.classify('game/**.png', 'archive')
    build.classify('game/**.webp', 'archive')
    build.classify('game/**.jpg', 'archive')
    build.classify('game/**.ogg', 'archive')
    build.classify('game/**.opus', 'archive')
    build.classify('game/**.ttf', 'archive')
    build.classify('game/**.otf', 'archive')`,
      },
      {
        type: "steps",
        items: [
          {
            title: "リリース前の最終エクスポートと Lint チェックを実行する",
            text: "Visual Editor で **.rpy をエクスポート** をクリックし、続いて **構文チェック** を実行して `errorCount` が 0 であること、および重要な警告がすべて解消されていることを確認します。",
          },
          {
            title: "バージョン情報と除外ルールを確認する",
            text: "`game/options.rpy` の `config.name`、`config.version`、`build.name` がリリース版の内容になっているか確認し、上記の `build.classify` ルールで `visual_editor/` が除外されていることを確かめます（`game/ve_generated/.ve_manifest.json` のようなドット始まりのファイルも Ren'Py の隠しファイルルールで自動除外されます）。",
          },
          {
            title: "Ren'Py ランチャーで「ディストリビューションのビルド」を開く",
            text: "Ren'Py ランチャーに戻り、対象プロジェクトを選択して **ディストリビューションのビルド（Build Distributions）** をクリックします。Ren'Py が `game/ve_generated/*.rpy` を最適化された `.rpyc` バイトコードへ自動コンパイルします。",
          },
          {
            title: "配布プラットフォームを選んでビルドする",
            text: "**PC: Windows and Linux**、**Macintosh**、または Steam / itch.io 向けの **マーケットビルド（Market Builds）** など必要なパッケージにチェックを入れ、**ビルド（Build）** をクリックします。",
          },
          {
            title: "クリーンなフォルダへ展開してスモークテストを行う",
            text: "`<project>-<version>-dists/` を開き、生成された配布アーカイブをソースフォルダとは別のまっさらなフォルダへ展開します。起動してスプラッシュスクリーン、メインメニュー、カスタム HUD、音声再生、セーブ・ロード、言語切替を一通り確認し、素材欠落や大文字・小文字不一致によるエラーが起きないことを検証します。",
          },
        ],
      },
      {
        type: "h2",
        id: "lint-play-build-atomic-snapshots",
        text: "データ保護セーフティネット：アトミック書き込みとローリングスナップショット復元",
      },
      {
        type: "p",
        text: "長編ビジュアルノベルは数か月にわたる制作の結晶です。停電、ブラウザのクラッシュ、あるいは誤操作による大量削除からプロジェクトを守るため、ローカルブリッジはストレージ層に **2 段階のクラッシュ保護** を実装しています：",
      },
      {
        type: "ul",
        items: [
          "**OS レベルのアトミック書き込み**：ブリッジが `visual_editor/project.json` や各種 `.rpy` ファイルを保存する際は、必ず同一ディレクトリに一時ファイル（`.<filename>.<pid>.<nonce>.tmp`）を書き出し、`flush()` と `os.fsync()` でディスクへ確実にフラッシュしたうえで `os.replace()` によって原子的に差し替えます。保存途中に突然電源が落ちても、途中切れや 0 バイトの破損ファイルが残ることはありません。",
          "**SHA-256 重複排除付きローリングスナップショット**：`visual_editor/project.json` を上書きする直前に内容のハッシュを計算し、実際に変更があった場合のみタイムスタンプ付きの控え（`project_YYYYMMDD_HHMMSS_*.json`）を `visual_editor/backups/snapshots/` に保存します。デフォルトで最新 **20 世代** を保持し、古いものは自動で整理されます。",
          "**影響範囲の大きい操作前の専用バックアップ**：**旧版 GUI ファイルを引き継ぐ**、**管理対象ラベル本体（Managed Label Body）** の引き継ぎ、または単一ファイルからマルチファイルへの構成切替を実行する際には、元の `.rpy` ファイルがそのまま `visual_editor/backups/` 配下のプレフィックス付きサブディレクトリへ退避されるため、いつでも元の状態へ戻せます。",
        ],
      },
      {
        type: "h3",
        id: "lint-play-build-recover-snapshot",
        text: "過去のスナップショットへロールバックする手順",
      },
      {
        type: "steps",
        items: [
          {
            title: "まず開いている Visual Editor のブラウザタブを閉じる",
            text: "ディスク上でファイルを入れ替える最中に、ブラウザの遅延自動保存が走って `project.json` を再上書きしてしまうのを防ぐため、先にタブを閉じます。",
          },
          {
            title: "問題発生直前の正常なスナップショットを探す",
            text: "プロジェクトフォルダ内の `visual_editor/backups/snapshots/` を開き、更新日時順（降順）に並べて、誤操作の直前に記録された最新の `project_*.json` を選びます。",
          },
          {
            title: "現在のファイルを退避し、スナップショットを復元する",
            text: "念のため現在の `visual_editor/project.json` を `project.json.bak` にリネームして保管し、選んだスナップショットを `visual_editor/` へコピーして `project.json` にリネームします。",
          },
          {
            title: "Visual Editor を開き直し、.rpy 出力を同期する",
            text: "Ren'Py ランチャーから **Visual Editor** をクリックしてプロジェクトを再読み込みします。消えていた章や立ち絵設定、GUI スタイルが元に戻っていることを確認したら、**.rpy をエクスポート** をクリックして `game/ve_generated/` も復元時点の状態へ同期します。",
          },
        ],
      },
      {
        type: "callout",
        variant: "info",
        title: "ブラウザの localStorage ドラフトとディスク上の project.json の優先順位",
        text: "Ren'Py ランチャー経由でエディターを起動した場合、常にディスク上の `visual_editor/project.json` が唯一の正本として優先されます。ブラウザの `localStorage` はオフラインデモやブリッジ未接続時のフォールバック専用であり、ディスクに保存されたプロジェクトを上書きすることはありません。",
      },
    ],
  },
  {
    id: "reference-faq",
    navTitle: "16. ショートカット・エラー辞典・FAQ",
    title: "キーボードショートカット、よくあるエラー早見表、および FAQ",
    lead: "日々のシナリオ制作、デバッグ、プロジェクト保守のデスクリファレンスとして本章をブックマークしておくと便利です。全ワークスペースのキーボード・マウス操作、実機で遭遇しやすい Ren'Py Lint および実行時エラー 10 選とその対処法、コントリビューター向けのテストおよび Windows パッケージビルドコマンド、さらに 8 つの代表的な FAQ を網羅しています。",
    blocks: [
      {
        type: "h2",
        id: "reference-faq-shortcuts",
        text: "ワークスペース別キーボード・マウスショートカット一覧",
      },
      {
        type: "p",
        text: "以下のショートカットは、フォーカスが**テキスト入力欄やテキストエリア内にないとき**に有効です（[[Ctrl+K]]、[[Ctrl+S]]、[[Escape]] はグローバルに反応します）。macOS では [[Ctrl]] を [[Cmd]] に読み替えてください。",
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-workbench",
        text: "メインワークベンチおよびグローバル操作",
      },
      {
        type: "table",
        headers: ["ショートカット", "操作内容", "補足"],
        rows: [
          ["[[Ctrl+K]] または [[/]]", "グローバルのコマンドパレットを開く / 閉じる", "全ラベルやノード内容をあいまい検索し、ノードの素早い追加やワークスペース操作を呼び出せます。"],
          ["[[Ctrl+S]]", "プロジェクトドラフトを即時保存", "`visual_editor/project.json` をアトミックに保存し、変更があればローリングスナップショットも記録します。"],
          ["[[Ctrl+Z]]", "直前の編集を元に戻す（Undo）", "メインワークベンチは最大 60 ステップ分の取り消し履歴を保持します。"],
          ["[[Ctrl+Y]] または [[Ctrl+Shift+Z]]", "取り消した編集をやり直す（Redo）", "直前に取り消したノード、接続線、プロパティの変更を復元します。"],
          ["[[A]]", "ノード追加パレットを開閉", "カテゴリ別のノードピッカーを開き、素早くブロックを配置できます。"],
          ["[[P]]", "フローティング 16:9 PiP ステージを表示 / 非表示", "セリフ執筆に集中したいときにプレビューを隠してキャンバス領域を広げられます。"],
          ["`[` / `]`", "左アセットサイドバー / 右インスペクターを開閉", "グラフのレイアウト作業向けにワイド画面の集中モードへ切り替えられます。"],
          ["[[?]]", "ショートカット一覧チートシートを開く", "キャンバス上の単キー操作を素早く確認できるオーバーレイを表示します。"],
          ["[[Escape]]", "開いているオーバーレイを閉じる / モード解除", "コマンドパレット、ショートカット一覧、ノード追加ポップオーバー、コンテキストメニュー、範囲選択を終了します。"],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-canvas",
        text: "ノードキャンバスのパン、ズーム、範囲選択、編集",
      },
      {
        type: "table",
        headers: ["キーボード / マウス操作", "操作内容", "補足"],
        rows: [
          ["[[Space]] + 左ドラッグ / 中ボタンドラッグ", "キャンバスを自由にパン移動", "ツールを切り替えずに大規模な分岐グラフ内を滑らかに移動できます。"],
          ["マウスホイール / [[+]] / [[-]] / [[0]]", "キャンバスを拡大・縮小 / 100% へリセット", "ホイール操作はポインター位置を中心にズームします。[[0]] で 100% 倍率へ戻ります。"],
          ["[[F]]", "全ノードを画面に収める（全体を表示 / Fit to View）", "現在開いているラベル内の全ノードを安全表示領域内へ滑らかに収めます。"],
          ["[[L]]", "グラフを自動整列（レイアウトを整列 / Tidy Layout）", "グラフの接続構造からノード座標を再計算し、交差した接続線をすっきり整えます。"],
          ["[[G]] / [[M]]", "グリッドスナップ切替 / ミニマップ切替", "グリッドスナップでノード配置を揃え、ミニマップで長編チャプター内の移動を高速化します。"],
          ["[[V]] またはキャンバス上で [[Shift]] + 左ドラッグ", "範囲選択（マーキー複数選択）モード", "複数ノードを選択するとフローティングツールバーが現れ、左揃え・上揃え・水平均等配置・グループ枠作成・一括削除ができます。"],
          ["空きキャンバスを **ダブルクリック**", "ポインター位置にノードを作成", "サイドバーからドラッグするより高速で、カーソル直下に新規ノードを配置できます。"],
          ["ノードまたはアセット項目を **右クリック**", "統合コンテキストメニューを開く", "ノードの複製、全接続の解除、このノードからテスト再生、名前変更、削除を一貫したメニューから実行できます。"],
          ["[[Ctrl+C]] / [[Ctrl+V]]", "選択ノードまたはサブグラフをコピー / ペースト", "コピーしたノード群の内部接続を保ったまま、別ラベルへの貼り付けにも対応しています。"],
          ["[[Ctrl+D]]", "選択ノードをその場で複製", "連続するセリフや立ち絵演出のテンポよい量産に役立ちます。"],
          ["[[Delete]] または [[Backspace]]", "選択中のノードを削除", "接続されていた入出力エッジも自動で整理されます。[[Ctrl+Z]] で元に戻せます。"],
        ],
      },
      {
        type: "h3",
        id: "reference-faq-shortcuts-stage-gui-manual",
        text: "16:9 ステージディレクター、統合 GUI スタジオ、および本マニュアル",
      },
      {
        type: "table",
        headers: ["ワークスペース", "キーボード / マウス操作", "操作内容"],
        rows: [
          ["16:9 ステージディレクター", "右上の PiP ステージをダブルクリック（または展開ボタン）", "選択中（または最も近い上流）の立ち絵・カメラノードを対象に、フルスクリーンの 16:9 ステージディレクターを開きます（アニメーション未設定ノードは既定で静止モード）。"],
          ["16:9 ステージディレクター", "ステージ上でホイール / 中ボタンまたは [[Alt]] + ドラッグ", "ペーストボードのズーム（`35%` 〜 `250%`）やステージビューポートのパン移動を行います。上部バーの `Fit` で全体表示へリセットします。"],
          ["16:9 ステージディレクター", "数値ラベルを左右ドラッグ / ラベルをダブルクリック", "拡大縮小・座標・回転・不透明度を無段階でスクラブ調整します（[[Shift]] を押しながらで高速移動）。ダブルクリックで既定値へリセットします。"],
          ["16:9 ステージディレクター", "[[Ctrl+Z]] / [[Ctrl+Y]]", "ステージディレクターモーダル専用の 60 段階アンドゥ / リドゥ（ドラッグ、パラメータ調整、キーフレーム編集、モード切替に対応）。"],
          ["16:9 ステージディレクター", "[[Space]] / [[,]] [[.]]", "アニメモードでタイムラインを再生 / 一時停止、または再生ヘッドを `±0.05s` ずつステップ移動します。"],
          ["16:9 ステージディレクター", "[[Ctrl+C]] / [[Ctrl+V]] / [[Delete]]", "アニメモードで選択中のキーフレームをコピー、任意の再生位置へペースト、または削除します。[[Ctrl]] + ホイールでタイムライン倍率を拡大縮小できます。"],
          ["16:9 ステージディレクター", "[[↑]] [[↓]] [[←]] [[→]]（[[Shift]] 併用可）", "選択中の立ち絵またはカメラ位置を 1 px 単位で微調整します。[[Shift]] を押しながら操作すると 10 px 単位になります。"],
          ["16:9 ステージディレクター", "[[Escape]]", "フルスクリーンのステージディレクターを閉じてノードキャンバスへ戻ります。"],
          ["統合 GUI スタジオ", "[[Ctrl+S]]", "現在の GUI テーマ設定、公式スクリーン上書き、およびカスタムスクリーンを保存します。"],
          ["統合 GUI スタジオ", "[[Ctrl+Z]] / [[Ctrl+Y]]（または [[Ctrl+Shift+Z]]）", "カスタムスクリーンデザイナー上の編集をスクリーン単位で元に戻す / やり直します。"],
          ["統合 GUI スタジオ", "[[Ctrl+D]] / [[Delete]] / [[Backspace]]", "選択中のカスタムスクリーンウィジェットを複製または削除します。"],
          ["統合 GUI スタジオ", "ウィジェットを **ダブルクリック** / [[Enter]] / [[Escape]]", "テキストやボタンをダブルクリックして文言をインライン編集します。[[Enter]] で確定、[[Escape]] でキャンセルまたは選択解除します。"],
          ["オンラインマニュアル", "[[Ctrl+K]] または [[/]]", "全 16 章を対象に用語、ノード項目、エラーメッセージ全文をリアルタイム検索します。"],
          ["オンラインマニュアル", "[[↑]] / [[↓]] + [[Enter]] / [[Escape]]", "検索候補を移動して任意のセクションへジャンプします。[[Escape]] で検索パネルまたは画像拡大ビューを閉じます。"],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-error-table",
        text: "Ren'Py Lint・実行時エラー早見表",
      },
      {
        type: "p",
        text: "赤いエラーメッセージが出ても慌てる必要はありません。実務で最もよく遭遇する Ren'Py のエラー 10 件について、根本原因と Visual Editor 上での直接的な解決策をまとめました：",
      },
      {
        type: "table",
        headers: ["代表的なエラーメッセージ", "根本原因", "Visual Editor での対処法"],
        rows: [
          [
            "`The jump is to nonexistent label '...'` または `The call is to nonexistent label '...'`",
            "存在しないラベルへジャンプまたはコールしている状態です。多くの場合、子ラベルの改名後やスペルミスが原因です。",
            "Lint ドロワーの **ノードへ移動** をクリックし、インスペクターのドロップダウンから実在する遷移先ラベルを選ぶか、左側の **ラベルグラフ** 一覧に不足ラベルを作成します。",
          ],
          [
            "`Image '...' is not defined.` または `uses image '...', which is not defined`",
            "`Show` または `Scene` ノードが未登録の画像タグを参照しているか、`game/images/` に画像ファイルが存在しません。",
            "該当ノードへ移動し、左側の **画像** パネルで画像タグを定義するとともに、`game/` 内に実ファイルがあるか確認します（小文字ファイル名を推奨）。",
          ],
          [
            "`Could not find font '...'` または日中韓テキストが `□□□` と文字化けする",
            "フォントパスのスペルミス、フォントファイルが `game/` の外にある、または欧文専用フォントで日本語・中国語グリフが含まれていないことが原因です。",
            "必要なグリフを収録した `.ttf` または `.otf` フォントを `game/fonts/` へコピーし、GUI スタジオの **フォント・サイズ・縁取り** に `game/` からの相対パス（例：`fonts/NotoSansSC-Regular.otf`）を指定します。",
          ],
          [
            "`Couldn't find file 'gui/bubble.png'` または `bubble.db` 関連のエラー",
            "キャラクターに `kind=bubble` を設定しているにもかかわらず、古いプロジェクトテンプレートで `game/gui/` に吹き出し用画像が不足しているか、キャラクターに `image` タグが紐づいていません。",
            "GUI スタジオの素材スロットを確認して `gui/bubble.png` と `gui/thoughtbubble.png` を配置し、吹き出しキャラクターに有効な画像タグを紐づけ、Ren'Py 8.5.x で実行していることを確認します。",
          ],
          [
            "`label start is defined twice`（`script.rpy` と `ve_generated/10_ve_story_start.rpy` の衝突）",
            "新規 Ren'Py プロジェクトに初期同梱されている `game/script.rpy` 内の `label start:` が、Visual Editor の自動生成ラベルと重複しています。",
            "初期の `game/script.rpy` が不要であれば `game/` の外へ移動するか古いラベルを改名してください。既存ファイルを維持したい場合は **管理対象ラベル本体（Managed Label Body）** 引き継ぎを使用します。",
          ],
          [
            "`Text tag 'color' is not closed` または `Unknown text tag`",
            "セリフ内で `{color=#e55442}highlight` を開いたまま `{/color}` で閉じていないか、エスケープしていない `{` や `[` をそのまま記述しています。",
            "該当のセリフノードへ移動して `{/color}` を補います。波括弧や角括弧を文字として表示したい場合は、`{{` や `[[` のように 2 つ重ねてエスケープしてください。",
          ],
          [
            "`NameError: name '...' is not defined`",
            "条件ノードや Python ノードが未宣言の変数を参照しているか、文字列リテラルに引用符を付け忘れて変数名として解釈されています。",
            "左側の **変数** パネルで `default` 初期値付きの変数を宣言する（`00_ve_settings.rpy` に出力されます）か、文字列リテラルを半角の引用符で囲みます。",
          ],
          [
            "`SyntaxError: invalid syntax`（条件ノードまたは Python ノード）",
            "比較に `==` ではなく代入の `=` を使った、全角記号やスマートクォートが混入した、または Python ブロック内のインデントが混在しています。",
            "Lint ドロワーから該当ノードへ移動し、比較演算子を `==` / `!=` に修正、記号をすべて半角 ASCII へ統一し、インデントを半角スペース 4 文字で揃えて **再チェック** を実行します。",
          ],
          [
            "`Couldn't load audio '...'`（Windows ローカルでは鳴るが、ビルド版や macOS / Linux で失敗する）",
            "オーディオパスの大文字・小文字がディスク上の実ファイル名と一致していない（Windows は区別しませんが、`.rpa` アーカイブ、macOS、Linux は厳密に区別します）、または非対応コーデックです。",
            "音声ファイルはすべて小文字の半角英数字名で `game/audio/` に保存し、形式は `.ogg`、`.opus`、または `.wav` を使用したうえでノード側で再選択します。",
          ],
          [
            "`Screen '...' has already been defined` またはテーマカラー変更が反映されない",
            "手書きの `game/screens.rpy` または `game/gui.rpy` が `02_ve_gui.rpy` と同名のスクリーンを定義しているか、より高い `init` オフセットで同じ `gui.*` 変数を再上書きしています。",
            "同じスクリーン名を 2 つのファイルで二重定義しないでください。公式スクリーンの上書きは GUI スタジオ側で一元管理し、手書きの独自スクリーンには別の名前を付けます。",
          ],
        ],
      },
      {
        type: "h2",
        id: "reference-faq-dev-commands",
        text: "開発者向け検証および Windows パッケージビルドコマンド",
      },
      {
        type: "p",
        text: "ソースコードから Visual Editor をカスタマイズする場合や、翻訳の網羅性監査、リリース成果物のビルドを行う場合は、以下の PowerShell コマンドでランタイム同期チェック、単体テスト、実機座標一致検証、オンラインマニュアル E2E テスト、および Windows インストーラーのビルドを実行できます：",
      },
      {
        type: "code",
        lang: "powershell",
        code: `# 1. ソースツリー（visual_editor/ と launcher/game/）を実行用ミラー renpy_test_runtime/ へ同期
python scripts/sync_visual_editor_runtime.py

# ソースツリーとランタイムミラーがバイト単位で一致しているか検証（CI ゲート）
python scripts/sync_visual_editor_runtime.py --check

# 2. 純粋 UTF-8 検証および 4 言語（en / zh-CN / zh-TW / ja）の i18n キー網羅性チェック
python scripts/check_i18n.py

# 3. フロントエンド ESM 単体テスト（ステージ演算・ATL、ワークベンチ、GUI スタジオ、物語モジュール）
node tests/visual_editor/test_stage_modules.mjs
node tests/visual_editor/test_v08_modules.mjs
node tests/visual_editor/test_v09_modules.mjs

# 4. Python ローカルブリッジ、旧版スクリプトインポート回帰、および実機 Lint ゴールデンテスト
python -m unittest discover -s tests/visual_editor -v

# 5. ヘッドレス Chrome による総合 E2E、実機 Ren'Py 8.5.2 ピクセル一致検証、およびマニュアル E2E
node tests/visual_editor/test_e2e_stage.mjs
node tests/visual_editor/test_e2e_v08_gui_and_workbench.mjs
node tests/visual_editor/test_e2e_v09_features.mjs
node tests/visual_editor/test_real_renpy_position_and_compile_parity.mjs
node tests/visual_editor/test_e2e_docs_manual.mjs

# 6. Windows 上書きパッチ版およびスタンドアロン完全版をビルド（ZIP、Inno Setup インストーラー、SHA256SUMS.txt）
python scripts/build_visual_editor_patch.py --version 1.0.0 --base-version 8.5.2 --compile-installer
python scripts/build_visual_editor_full.py --version 1.0.0 --base-version 8.5.2 --compile-installer`,
      },
      {
        type: "callout",
        variant: "info",
        title: "単一ソース・オブ・トゥルース（Single Source of Truth）の原則",
        text: "編集対象となる正本パスはリポジトリ直下の `visual_editor/` と `launcher/game/` のみです。`renpy_test_runtime/` は実機テスト用に同期されたランタイムミラーであるため直接編集しないでください。ソースを変更した後は、実機検証やパッケージビルドを実行する前に必ず `python scripts/sync_visual_editor_runtime.py` を実行してください。",
      },
      {
        type: "h2",
        id: "reference-faq-faq",
        text: "よくある質問（FAQ）",
      },
      {
        type: "faq",
        items: [
          {
            q: "Ren'Py Visual Editor で制作したゲームは、エディターを入れない公式の Ren'Py だけでも開いてビルドできますか？",
            a: "はい、そのまま開いてビルドできます。Visual Editor は独自のランタイムやクローズドソースの仕組みに一切依存しません。すべてのノード、ATL アニメーション、吹き出し、オーディオフィルター、GUI スクリーンは `game/ve_generated/` 内の標準 Ren'Py 8.5.2 `.rpy` スクリプトへコンパイルされます。Visual Editor をインストールしていない共同制作者へプロジェクトフォルダを渡しても、標準の Ren'Py 8.5.x ランチャーでそのままテストプレイ、Lint、翻訳生成、マルチプラットフォーム配布ビルドを行えます。",
          },
          {
            q: "Windows 上書きパッチ版をインストールした後、元のクリーンな公式 Ren'Py SDK へ戻すことはできますか？",
            a: "SDK を再インストールする必要はありません。パッチインストーラーは上書き前にターゲットの Ren'Py ディレクトリを検証し、`launcher/game/` 配下の変更対象ファイルをすべて `_visual_editor_backup/<version>-<timestamp>/` へバックアップしたうえで、ワンクリックで復元できる `restore_backup.bat` を生成します。このバッチファイルをダブルクリックするだけで元の状態へきれいに復元できます。完全に分離された環境を使いたい場合は、スタンドアロン完全版（Standalone Full Build）をご利用ください。",
          },
          {
            q: "v0.6 や旧単一ファイル版で作成したプロジェクトを v1.0.0 へ移行すると、データが消えたり競合したりしませんか？",
            a: "いいえ、安全に移行できます。v1.0.0 は旧バージョンの `visual_editor/project.json` をそのまま読み込み、新しく追加された項目のデフォルト値を自動補完します。旧単一ファイル `game/generated_visual_editor.rpy` から `game/ve_generated/` マルチファイル構成へ切り替える際も、ブリッジが旧ファイルを `visual_editor/backups/layout_switch_*` へ先に退避してから古い `.rpy` と `.rpyc` を削除するため、ラベル重複エラーは起きません。",
          },
          {
            q: "16:9 ステージディレクターや GUI スタジオで調整した座標は、本当に実機 Ren'Py の描画と 1:1 で一致しますか？",
            a: "はい、一致します。ステージおよび GUI キャンバスの両方が、Ren'Py の `gui.init` 基準解像度スケーリング、`xanchor` / `yanchor` 揃え、小数座標とピクセル座標の計算式、`window auto`、カメラズーム、吹き出しの `area` 矩形をそのまま再現しています。さらにリリースごとに `test_real_renpy_position_and_compile_parity.mjs` が本物の Ren'Py 8.5.2 を起動して描画結果をキャプチャし、エディターのレイアウトモデルとサブピクセル単位で一致していることを自動検証しています。",
          },
          {
            q: "Visual Editor で Live2D 立ち絵を使うにはどうすればよいですか？また起動時にネイティブライブラリ不足のエラーが出るのはなぜですか？",
            a: "Visual Editor には専用の Live2D 定義パネル（`modelPath`、`zoom`、`top`、`base`、`height`、`loop`、`motions`、`expressions` を設定して標準の `Live2D(...)` 定義を出力）と、画像表示ノード上のモーション・表情ピッカーが備わっています。ただし Live2D のライセンス規約上、いかなる Ren'Py 配布物にも Live2D Cubism SDK for Native のライブラリを事前同梱することはできません。Ren'Py 公式ドキュメントの手順に従って Live2D 公式サイトから Cubism SDK をダウンロードし、ライブラリを Ren'Py ディレクトリへ配置すれば、テストプレイでもビルド版でも正常に Live2D が描画されます。",
          },
          {
            q: "チーム開発ではどのファイルを Git にコミットし、何を .gitignore に入れるべきですか？",
            a: "`visual_editor/project.json`、`game/ve_generated/`（`.ve_manifest.json` を含む）、すべての手書き `.rpy` スクリプト、および画像・音声アセットをコミットしてください。ラベル単位のマルチファイル出力により、シナリオ差分が明快でレビューしやすくなります。一方、`.gitignore` には `*.rpyc`、`*.rpymc`、`game/cache/`、`game/saves/`、`visual_editor/backups/`、`game/_ve_stage_preview.rpy` を指定してください。",
          },
          {
            q: "macOS や Linux でも Ren'Py Visual Editor を動かせますか？",
            a: "ワンクリックの完全版・パッチ版 Inno Setup インストーラーを提供している主要対応プラットフォームは Windows です。一方で、Python ブリッジ（`launcher/game/visual_editor_bridge.py`）自体は macOS（`.app` / `renpy.sh`）および Linux（`renpy.sh`）の実行ファイル探索、ヘッドレス Lint 実行、`--warp` 起動にネイティブ対応しています。macOS / Linux ユーザーは、リポジトリの `visual_editor/` フォルダと `launcher/game/` 配下の 3 つの統合ファイルをローカルの Ren'Py 8.5.2 環境へ同期することで利用できます。",
          },
          {
            q: "不具合やエクスポートの問題、機能要望を素早く解決してもらうにはどう報告すればよいですか？",
            a: "[GitHub Issues](https://github.com/Yuuteki/renpy_version/issues) からチケットを作成してください。次の 4 点を添えていただくと原因調査が大幅に早まります：（1）ご利用の Visual Editor およびベース Ren'Py のバージョン、（2）再現までの具体的な手順、（3）`Ren'Py Lint 診断レポート` のエラー全文、またはブラウザの開発者ツール Console エラーのスクリーンショット、（4）特定ノードの出力に関する不具合であれば、`visual_editor/project.json` の該当箇所を抜粋したスニペット。",
          },
        ],
      },
    ],
  }
);
