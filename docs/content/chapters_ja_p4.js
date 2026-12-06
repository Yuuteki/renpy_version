window.MANUAL_CHAPTERS["ja"].push(
  {
    id: "gui-theming",
    navTitle: "11. 5分で着せ替え＆25枚のPNG自動再生成",
    title: "統合 GUI スタジオ：5分で着せ替え・フォント設定・25枚のPNG自動再生成",
    lead: "従来の Ren'Py プロジェクトで UI を着せ替えるには、`gui.rpy`、`screens.rpy`、`options.rpy`、そして `game/gui/` 内に散らばる数十枚の PNG 画像を行き来する必要がありました。Ren'Py Visual Editor は、テーマ配色、タイポグラフィ、25 枚の公式 UI テクスチャ自動再生成、さらにカスタムスクリーンの組み立てを 1 つの 16:9・3 ペイン構成のスタジオに統合しています。わずか 5 分でプロジェクト全体のデザインを一新し、Ren'Py 標準仕様に完全準拠した 3 段階構成の `02_ve_gui.rpy` を出力できます。",
    blocks: [
      { type: "h2", id: "gui-theming-layout", text: "1. 統合 3 ペイン・単一キャンバスの画面構成" },
      {
        type: "p",
        text: "メインエディタ上部のナビゲーションバーから **GUI スタジオ（GUI Studio）** へ切り替えると、左にスクリーンとレイヤー、中央にライブ操作できる 16:9 キャンバス、右に選択対象へ自動連動するインスペクターを備えた 3 ペイン画面が開きます。独立したモーダル画面を行き来することなく、すべての変更が同じキャンバス上へ即座に反映されます。",
      },
      {
        type: "figure",
        src: "./assets/gui-studio.png",
        alt: "Ren'Py Visual Editor 統合 3 ペイン GUI スタジオの全体画面",
        caption: "図 11-1：統合 3 ペイン構成の GUI スタジオ。左ペインで 10 種の公式スクリーンとカスタムスクリーンを切り替え、中央の 16:9 キャンバスで 4 状態のプレビューとボックスモデルを確認し、右ペインでプロパティ・全体テーマ・全 31 種の画像素材スロットを管理します。",
      },
      {
        type: "ul",
        items: [
          "**左ペイン（スクリーン・レイヤー管理）**：上部に **10 種の公式スクリーン**（メッセージ枠、メインメニュー、選択肢、クイックメニュー、セーブ / ロード、環境設定、バックログ、確認ダイアログ、スキップ / 通知、NVL 全画面）が並び、その下に **カスタムスクリーン** と **+ テンプレート** 作成ボタン、さらにリアルタイム同期される **要素・レイヤー（Elements & Layers）** ツリーが続きます。最下部にはデフォルトで折りたたまれた **詳細設定・コード（Advanced & Code）** ドロワーがあり、`gui.*` 変数一覧、Style エディタ、生 Screen ツリー、ミュージックルーム、CG ギャラリー、カスタムシェーダーパネルへ直接アクセスできます。",
          "**中央ペイン（インタラクティブ 16:9 キャンバス）**：上部ツールバーに 4 つの状態切替ボタン（**通常 / ホバー / 選択中 / 無効**）、**ボックスモデル（Box Model）** 境界ガイドの表示切替、および内部ノードを直接開く **ツリー編集（Raw Tree）** ショートカットを備えています。公式スクリーンモードでは、テキストボックス・ネームボックス・選択肢スタック・タイトルブロックを直接ドラッグして座標とサイズを調整できます。カスタムスクリーンモードでは、上部バーがウィジェット追加バーと「元に戻す / やり直す」コントロールに切り替わります。",
          "**右ペイン（3 タブ連動インスペクター）**：**プロパティ**、**全体テーマ**、**画像素材** の 3 タブで構成されます。キャンバス上の任意の要素をクリックすると自動で **プロパティ** が開き、**キャンバスの何もない背景をクリックすると即座に「全体テーマ」へ切り替わる** ため、いつでも配色・フォント・解像度を微調整できます。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "右上の 2 つの主要アクション：Ren'Py でプレビュー ＆ GUI .rpy を出力",
        text: "GUI スタジオの右上ヘッダーには **Ren'Py でプレビュー（Preview in Ren'Py）** と **GUI .rpy を出力（Export GUI .rpy）** が配置されています。編集内容はすべてプロジェクト状態へ自動保存されます。実際の `renpy.exe` 上でフォントのヒンティングやホバー時の挙動を確認したいときは、**Ren'Py でプレビュー** をクリックするだけで現在選択中のスクリーンをそのまま起動できます。",
      },
      { type: "h2", id: "gui-theming-presets", text: "2. ワンクリックで適用できる 4 種の内蔵テーマプリセット" },
      {
        type: "p",
        text: "十数個のカラーコードをゼロから手作業で選ぶ必要はありません。まず右ペインの **全体テーマ → テーマプリセット（Theme Presets）** から作品の雰囲気に近いプリセットを選んでみてください。プリセットをクリックすると 16 個の中核カラー変数（グローバル 10 カラーパレットに加え、選択肢ボタン・クイックメニュー・セーブスロット専用の状態色）が一括反映され、キャンバスが即座に更新されます。",
      },
      {
        type: "table",
        headers: ["プリセット名", "代表カラーパレット", "アクセント / ハイライト", "向いているジャンルと演出テイスト"],
        rows: [
          [
            "**ダークシアター（Dark Theater）**",
            "`#14171f` / `#f26d5b` / `#f4f6fb`",
            "アクセント `#f26d5b`・ホバー `#ffb4a8`",
            "ミステリー、都市群像劇、シネマティックなビジュアルノベルに最適です。深みのあるチャコール背景と温かみのあるコーラルアクセントで、長文セリフもくっきり読みやすく保ちます。",
          ],
          [
            "**温もりノベル（Warm Paper LN）**",
            "`#f5efe6` / `#c45d38` / `#3a2e28`",
            "アクセント `#c45d38`・ホバー `#e88b66`",
            "ファンタジー、歴史劇、文芸系、穏やかな日常ストーリー向けです。柔らかな羊皮紙調とテラコッタの色調が目の疲れを抑え、明朝体（セリフ体）と自然に調和します。",
          ],
          [
            "**サイバーネオン（Cyber Neon）**",
            "`#0d111d` / `#22d3ee` / `#e879f9`",
            "アクセント `#22d3ee`・選択時 `#f0abfc`",
            "SF、サイバーパンク、メカ、ハイテクスリラーに映えます。鮮やかなエレクトリックシアンとマゼンタの選択状態が、シャープなゴシック体（サンセリフ体）と好相性です。",
          ],
          [
            "**学園デイライト（Daylight Campus）**",
            "`#eef5fc` / `#3b82f6` / `#f59e0b`",
            "アクセント `#3b82f6`・ホバー `#60a5fa`",
            "恋愛、学園生活、明るいコメディ作品向けです。爽やかなスカイブルーと落ち着いたスレート系通常色の組み合わせにより、明るい屋外背景の上でも視認性を確保できます。",
          ],
        ],
      },
      { type: "h2", id: "gui-theming-project-colors", text: "3. プロジェクト解像度・ウィンドウ動作とグローバル 10 カラー変数" },
      { type: "h3", id: "gui-theming-resolution-window", text: "3.1 解像度（gui.init）・ウィンドウ動作・禁則改行ルール" },
      {
        type: "p",
        text: "**プロジェクト・解像度・ウィンドウ** カードでは、ゲーム実行時の基本構成を視覚的に設定できます。各入力欄は Ren'Py 標準の `gui.*` および `config.*` 変数と 1 対 1 で対応しています。",
      },
      {
        type: "ul",
        items: [
          "**解像度 (`gui.init`)**：プリセットの `1280 × 720 (720p)`、`1920 × 1080 (1080p)`、`1600 × 900 (900p)` に加え、**Custom** で任意の解像度（320×240 から 3840×2160 まで 16px 刻み）を指定できます。近年の商用作品や Steam 向けタイトルでは、2K / 4K 環境でも立ち絵や日本語文字の輪郭を鮮明に保てる **1920×1080** が推奨です。軽量な Web ビルドや試作では画像容量を抑えられる **1280×720** も有効です。",
          "**ゲームタイトル (`config.name`) とバージョン (`config.version`)**：OS ウィンドウのタイトルバー、セーブデータのメタ情報、メインメニュー上のタイトル表示に反映されます。タイトル背景画像に自前のロゴを描き込んでいる場合は、**メインメニューにタイトルとバージョンを表示 (`gui.show_name`)** のチェックを外して既定テキストを非表示にします。",
          "**About 画面テキスト (`gui.about`)**：スタッフクレジット、オープンソースライセンス表記、公式サイト URL などを複数行で記述できます。エクスポート時には翻訳対応の `_(\"...\")` 形式で自動的にラップされます。",
          "**メッセージ枠動作 (`config.window`)**：`auto`（推奨：セリフ表示時に自動で開き、場面転換や演出のみのシーンでは自動で閉じる）、`show`（常時表示）、`hide`（`window show` を明示的に呼ぶまで非表示）から選択できます。",
          "**禁則・改行ルール (`gui.language`)**：日本語・中国語・韓国語や多言語プロジェクトでは **`unicode`**、あるいは日本語特有の厳密な行頭・行末禁則を適用したい場合は **`japanese-strict`** を選択してください。CJK 文章で `western` を誤って選ぶと、空白のない日本語文全体が 1 単語とみなされ、テキストボックス右端からはみ出してしまいます。",
        ],
      },
      { type: "h3", id: "gui-theming-ten-colors", text: "3.2 グローバル 10 カラーパレット変数リファレンス" },
      {
        type: "p",
        text: "Ren'Py の標準 UI スタイルは、10 個の基本カラー変数からすべての文字・ボタン・スライダー・スクロールバーの配色を派生させます。スタジオ上の各項目では、カラーピッカーと `#rrggbb` テキスト入力欄が双方向に同期します。",
      },
      {
        type: "table",
        headers: ["インスペクター表記", "Ren'Py 変数名", "適用範囲と配色のコツ"],
        rows: [
          ["アクセント色", "`gui.accent_color`", "話者名の既定色、セクション見出し、選択中のチェック / ラジオマーク、スライダーつまみ、バー充填色。作品の象徴となる視認性の高い色を選びます。"],
          ["セリフ文字色", "`gui.text_color`", "`say` メッセージ枠および NVL 画面の本文テキスト色。暗色テキストボックス上では純白 `#ffffff` より `#f4f6fb` や `#fffaf3` の方が目が疲れにくく読みやすくなります。"],
          ["UI 文字色", "`gui.interface_text_color`", "環境設定・バックログ・About 画面・案内文などの標準前景色です。"],
          ["通常状態", "`gui.idle_color`", "未フォーカス時のナビゲーション項目、クイックメニューボタン、標準テキストボタンの色。本文よりやや控えめにするとホバー時の強調が際立ちます。"],
          ["小文字通常", "`gui.idle_small_color`", "セーブスロットの日時、ページ番号、補足ラベルなど、補助的な静的情報の文字色です。"],
          ["ホバー時", "`gui.hover_color`", "ボタン・スライダー・メニュー項目にポインターを重ねた際のハイライト色。通常はアクセント色より 1 段明るく設定します。"],
          ["選択時", "`gui.selected_color`", "有効化されている設定項目（フルスクリーンやオート進行オンなど）や現在開いているメニュータブの表示色です。"],
          ["無効時", "`gui.insensitive_color`", "実行できない操作（セーブ未作成時のクイックロードや先頭での巻き戻しなど）の色。彩度を抑えた中立グレーが適しています。"],
          ["バー背景色", "`gui.muted_color`", "音量スライダーの未充填トラック、スクロールバーの溝、および自動再生成 PNG の半透明ベース背景に使用されます。"],
          ["バーホバー背景", "`gui.hover_muted_color`", "選択肢ボタン・セーブスロット・スライダートラックをホバーした際の暗め背景トーンに使用されます。"],
        ],
      },
      { type: "h2", id: "gui-theming-typography", text: "4. 5 つのフォントスロット・6 つのサイズスライダー・文字の縁取り" },
      {
        type: "p",
        text: "Ren'Py 標準の `DejaVuSans.ttf` は日本語グリフを網羅しておらず既定感も強いため、**プロジェクト専用のフォントを追加することがビジュアルノベル仕上げの第一歩** になります。**フォント・サイズ・縁取り** セクションでは、フォント取り込み、ブラウザ上での即時プレビュー、可読性を高める縁取り・影設定を一括で行えます。",
      },
      {
        type: "steps",
        items: [
          {
            title: "フォントを game/fonts/ へ直接アップロード",
            text: "セクション見出しの **フォント追加（Upload Font）** をクリックし、商用利用可能な `.ttf` または `.otf` ファイル（Noto Sans JP / Noto Serif JP、Noto Sans CJK、LXGW WenKai、あるいは独自のタイトル書体など）を選択します。ローカルブリッジ経由で `game/fonts/` に自動コピーされ、`gui.text_font` と `gui.interface_text_font` の両方に割り当てられると同時に、ブラウザの `FontFace` API で読み込まれて 16:9 キャンバスへ即座に反映されます。",
          },
          {
            title: "用途別に最大 5 つのフォントスロットを割り当て",
            text: "セリフ本文は可読性の高いゴシック体、話者名やタイトルには情緒ある明朝体やデザイン書体といった組み合わせが可能です。対応スロットは `text_font`（セリフフォント）、`name_text_font`（話者名フォント）、`interface_text_font`（UI フォント）、`system_font`（システムフォント：エンジン側ダイアログや開発者メニュー用）、`glyph_font`（記号フォント：矢印やフォールバック記号用）の 5 種類です。",
          },
          {
            title: "6 つの文字サイズスライダーを調整",
            text: "スライダーまたは数値入力でピクセル単位のサイズを指定します：`text_size`（12〜64px。目安は 1080p で 30〜36px、720p で 22〜26px）、`name_text_size`（14〜72px）、`interface_text_size`（12〜64px）、`label_text_size`（12〜64px）、`notify_text_size`（10〜48px）、`title_text_size`（20〜120px）。",
          },
          {
            title: "セリフ文字の縁取り・ドロップシャドウを有効化",
            text: "**セリフ文字の縁取り・ドロップシャドウ** をオンにし、線幅 `W`（1〜2px 推奨）、縁取り色（黒または深いテーマ色）、ドロップシャドウのオフセット `X / Y`（例：`1, 1`）を設定します。エクスポート時は標準の `gui.dialogue_text_outlines = [ (2, \"#000000\", 1, 1) ]` が出力され、雪景色や晴天の空に半透明メッセージ枠を重ねてもセリフが明瞭に読めます。",
          },
        ],
      },
      { type: "h2", id: "gui-theming-regenerate-pngs", text: "5. 25 枚の公式 GUI PNG ワンクリック再生成と安全なエクスポート" },
      {
        type: "p",
        text: "Ren'Py 初心者がよく戸惑う点として、`gui.accent_color` や `gui.hover_color` をコーラルやシアンに変更して起動したのに、テキストボックス・選択肢バー・スライダーつまみ・チェックボックスが標準の青灰色のまま残ってしまう現象があります。これは、Ren'Py のデフォルトテンプレートが多くの UI 部品を事前レンダリング済みの静的 PNG で描画しており、変数を書き換えただけでは画像自体が再着色されないためです。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-theme-recolor.png",
        alt: "テーマプリセットパネルと 25 枚の GUI テクスチャを再生成するコントロール",
        caption: "図 11-2：配色を決めたら「配色で PNG を再生成」をクリックするだけで、現在のプロジェクト解像度に合わせて 25 枚の標準 Ren'Py UI テクスチャをローカル再生成できます。手動アップロード済みの独自素材は自動で保護されます。",
      },
      {
        type: "p",
        text: "**配色で PNG を再生成（Regenerate Theme PNGs）** をクリックすると、エディタが現在の解像度（`gui.init`）と各種レイアウト・配色変数（`accent_color`、`hover_color`、`muted_color`、`hover_muted_color`、`idle_color`、`textbox_height`、`choice_button_width`、`slot_button_width` など）を参照し、アンチエイリアス処理済みの Canvas 2D レンダリングで **25 枚すべて** の標準 Ren'Py UI テクスチャを生成して `game/gui/` へ直接書き出します。",
      },
      {
        type: "table",
        headers: ["テクスチャ分類", "枚数", "game/ 配下に書き出される相対パス"],
        rows: [
          [
            "メッセージ枠・フレーム・バナー",
            "6 枚",
            "`gui/textbox.png`, `gui/namebox.png`, `gui/frame.png`, `gui/skip.png`, `gui/notify.png`, `gui/nvl.png`",
          ],
          [
            "全画面オーバーレイ",
            "3 枚",
            "`gui/overlay/main_menu.png`, `gui/overlay/game_menu.png`, `gui/overlay/confirm.png`",
          ],
          [
            "選択肢・セーブスロットボタン",
            "4 枚",
            "`gui/button/choice_idle_background.png`, `gui/button/choice_hover_background.png`, `gui/button/slot_idle_background.png`, `gui/button/slot_hover_background.png`",
          ],
          [
            "チェックボックス・ラジオアイコン",
            "4 枚",
            "`gui/button/check_foreground.png`, `gui/button/check_selected_foreground.png`, `gui/button/radio_foreground.png`, `gui/button/radio_selected_foreground.png`",
          ],
          [
            "スライダー・スクロールバー・バー",
            "8 枚",
            "`gui/slider/horizontal_idle_bar.png`, `horizontal_hover_bar.png`, `horizontal_idle_thumb.png`, `horizontal_hover_thumb.png`; `gui/scrollbar/vertical_idle_bar.png`, `vertical_idle_thumb.png`; `gui/bar/left.png`, `gui/bar/right.png`",
          ],
        ],
      },
      {
        type: "callout",
        variant: "warn",
        title: "「手動アップロード済みの画像を保持」はオンのまま運用する",
        text: "**画像素材** タブや各要素の **差し替え（Replace）** ボタンから独自の画像素材（例：描き下ろしの `gui/textbox.png` や `gui/namebox.png`）を取り込むと、エディタはそのパスをプロジェクトの保護リスト `customUploadedPaths` に登録し、`Custom` バッジを付けます。**手動アップロード済みの画像を保持** にチェックが入った状態であれば、**配色で PNG を再生成** を実行しても残りのシステム系テクスチャ（スライダー・スクロールバー・チェックボックス・オーバーレイ等）だけが再生成され、独自イラストが誤って上書きされることはありません。",
      },
      { type: "h3", id: "gui-theming-5min-workflow", text: "実践ハンズオン：5 分でテーマ一式を着せ替えて出力する" },
      {
        type: "split",
        actionTitle: "GUI スタジオでの 5 分着せ替え手順",
        codeTitle: "自動生成される game/ve_generated/02_ve_gui.rpy（抜粋）",
        actionText: "キャンバスの背景をクリックして **全体テーマ** を開き、次の 5 ステップを順に実行してから右上の **GUI .rpy を出力** をクリックします：",
        actionItems: [
          "**テーマプリセット** から **ダークシアター（Dark Theater）** をクリックし、`アクセント色` が `#f26d5b` になっていることを確認します。",
          "**解像度 (gui.init)** を `1920 × 1080` に設定し、**ゲームタイトル** と **バージョン** を入力して、**禁則・改行ルール** が `unicode`（または `japanese-strict`）であることを確認します。",
          "**フォント追加** から `NotoSansJP-Regular.otf`（任意の `.ttf`/`.otf`）を読み込み、セリフサイズを `34`、話者名サイズを `42` に調整します。",
          "**セリフ文字の縁取り・ドロップシャドウ** をオンにして、`W=2`、`Color=#000000`、`X=1`、`Y=1` を設定します。",
          "**手動アップロード済みの画像を保持** がオンのまま **配色で PNG を再生成** をクリックし、最後に **GUI .rpy を出力** で仕上げます。",
        ],
        code: `# Ren'Py Visual Editor (GUI スタジオ) により自動生成
# 第1段階: 標準 screens.rpy がスタイルを評価する前に gui.init と gui.* 変数を初期化
init offset = -2

init python:
    if (getattr(config, "screen_width", None), getattr(config, "screen_height", None)) != (1920, 1080):
        gui.init(1920, 1080)

define gui.accent_color = "#f26d5b"
define gui.idle_color = "#9ba4b8"
define gui.hover_color = "#ffb4a8"
define gui.selected_color = "#ffffff"
define gui.text_color = "#f4f6fb"
define gui.muted_color = "#2b2228"
define gui.hover_muted_color = "#47323b"
define gui.text_font = "fonts/NotoSansJP-Regular.otf"
define gui.interface_text_font = "fonts/NotoSansJP-Regular.otf"
define gui.text_size = 34
define gui.name_text_size = 42
define gui.language = "unicode"
define gui.dialogue_text_outlines = [ (2, "#000000", 1, 1) ]

# 第2段階: スタイル上書きと Screen 定義（gui.* 変数の確定後に評価）
init offset = -1

# (カスタムスタイル、navigation、quick_menu、カスタム Screen はここに出力されます)

# 第3段階: config.*、preferences、および default ストアフラグ
init offset = 0

define config.name = _("星屑シアター")
define config.version = "1.0"
define config.window = "auto"`,
      },
      {
        type: "callout",
        variant: "info",
        title: "3 段階 init offset = -2 / -1 / 0 アーキテクチャの仕組み",
        text: "Ren'Py 標準テンプレートの `gui.rpy` は `init offset = -2` で、`screens.rpy` は `init offset = -1` で評価されます。Visual Editor は `game/ve_generated/02_ve_gui.rpy` 内部でこれと完全に同じ初期化順序を再現しています。第 1 段階（`init offset = -2`）で `gui.init` とすべての `gui.*` 変数を先に上書きし、後続のすべての公式スクリーンが新しい値を引き継ぐようにします。第 2 段階（`init offset = -1`）でスタイルと `screen` 定義を上書きし、第 3 段階（`init offset = 0`）で `config.*`・環境設定・`default` スイッチを設定します。元の `gui.rpy` を削除しなくても競合なく安全に上書きできます。",
      },
      { type: "h2", id: "gui-theming-faq", text: "6. 着せ替え・タイポグラフィ FAQ" },
      {
        type: "faq",
        items: [
          {
            q: "「配色で PNG を再生成」をクリックすると Ren'Py ランチャー経由での接続が必要と表示されるのはなぜですか？",
            a: "PNG の再生成では、ローカルディスク上の `game/gui/` フォルダへ 25 枚の画像ファイルを直接書き出します。オフラインで単独のブラウザタブから開いた状態ではプロジェクトフォルダへの直接書き込みができないため、Ren'Py ランチャーのブリッジ経由で Visual Editor を起動して PNG 再生成および `.rpy` 出力を有効にしてください。",
          },
          {
            q: "スタジオのキャンバス上ではきれいに表示されるのに、Ren'Py 実機で一部の約物や難しい漢字が豆腐（□）になるのはなぜですか？",
            a: "使用しているフォントファイル自体に該当文字のグリフが含まれていないことが原因です。Unicode および日本語・CJK の収録文字数が広いオープンソースフォント（Noto Sans JP / Noto Serif JP、Noto Sans CJK、LXGW WenKai など）へ切り替え、あわせて **記号フォント (`gui.glyph_font`)** にも記号カバレッジの高いフォントを割り当ててください。",
          },
          {
            q: "解像度を 1280×720 から 1920×1080 に変更したところ、UI テクスチャが小さく見えたりぼやけたりします。どう対処すればよいですか？",
            a: "`gui.init` を変更したあとで、もう一度 **配色で PNG を再生成** をクリックしてください。ジェネレーターが `textbox.png`、`choice_*.png`、`slot_*.png` などの再生成アセットを自動的に 1.5 倍スケールし、1080p 向けに鮮明に描き直します。`main_menu.png` などの独自フルスクリーン画像については、ネイティブ 1920×1080 解像度の画像を再アップロードしてください。",
          },
        ],
      },
    ],
  },
  {
    id: "gui-official-nineslice",
    navTitle: "12. 10種の公式スクリーン＆9スライス枠",
    title: "10 種の公式スクリーン微調整・メニュービルダー・9スライス Borders 活用",
    lead: "全体テーマの配色はあくまで土台です。商業品質のビジュアルノベル UI を仕上げるには、10 種の公式スクリーン（メッセージ枠・メインメニュー・選択肢・セーブ一覧など）の座標と余白を細部まで整え、ナビゲーションやクイックメニューのボタン構成を視覚的に編集し、9 スライス `Borders(...)` エディタで装飾枠の角が絶対に歪まないように切り出すことが欠かせません。",
    blocks: [
      { type: "h2", id: "gui-official-nineslice-ten-screens", text: "1. 全 10 種の公式スクリーン完全チューニングガイド" },
      {
        type: "p",
        text: "左ペインの **公式スクリーン** から任意の項目を選ぶと、Ren'Py 本来の構造を忠実に再現した画面が 16:9 キャンバスに描画されます。上部バーの状態切替（**通常 / ホバー / 選択中 / 無効**）と **ボックスモデル（Box Model）** を併用し、バウンディングボックス・テキスト領域・ホバー時のコントラストを確認しながら、直接ドラッグまたは右インスペクターのスライダーで仕上げます。",
      },
      {
        type: "table",
        headers: ["公式スクリーン ID", "調整できる主要要素と変数", "実制作向けの調整ポイント"],
        rows: [
          [
            "**メッセージ枠 (`say`)**",
            "`textbox_height`, `textbox_yalign`; `name_xpos` / `ypos` / `xalign`, `namebox_width` / `height`, `namebox_tile`; `dialogue_xpos` / `ypos` / `width`, `dialogue_text_xalign`",
            "テキストボックスの上端をドラッグすると直感的に高さを変更できます。`name_ypos` に負の値（例：`-46`）を設定すると、定番の独立ネームプレートを左上に浮かせて配置できます。`namebox_width` を `0` にすると `None` が出力され、話者名の長さに応じて枠幅が自動伸縮します。",
          ],
          [
            "**メインメニュー (`main_menu`)**",
            "`navigation_xpos`, `navigation_spacing`, `navigation_button_width`; `title_text_size`, `main_menu_text_xalign`, `main_menu_vbox` (`xalign`/`yalign`/`xoffset`/`yoffset`), `gui.show_name`",
            "キャンバス上のナビゲーション列をクリックすると、メニューボタンの追加・削除・並び替えを直接行えます。タイトルイラストの主役キャラクターが右側にいる場合は、`main_menu_vbox` を左上や左下へ寄せて視線を妨げない構図に整えましょう。",
          ],
          [
            "**選択肢 (`choice`)**",
            "`choice_vbox.ypos`, `choice_button_width`, `choice_button_height` (`0` = 自動), `choice_spacing`, `choice_button_text_size`, `choice_button_text_xalign`, `choice_button_tile`、および通常 / ホバー時の選択肢文字色",
            "ツールバーで **ホバー** に切り替え、ホバー文字色と `choice_hover_background.png` のコントラストを必ず確認してください。2 行以上にわたる選択肢を書く場合は `choice_button_height` を `0` にしておくと、文字切れせず自動で高さが広がります。",
          ],
          [
            "**クイックメニュー (`quick_menu`)**",
            "`default quick_menu`, `quick_text_size`, `quick_button_text_idle_color`, `quick_button_text_selected_color`、配置プリセット、およびボタンごとの表示オン / オフ",
            "**Bottom Center**、**Bottom Right**、**Top Center**、**Top Right** へワンクリックでドック配置できます。画面左端または右端に沿った縦並びサイドバーにしたい場合は、**詳細設定・コード → Styles / ツリー編集** を開き、`quick_menu` のコンテナを `vbox` に変えて `xalign` を調整します。",
          ],
          [
            "**セーブ / ロード (`save`)**",
            "`file_slot_cols`, `file_slot_rows`, `slot_button_width`, `slot_button_height`, `slot_spacing`, `page_spacing`, `config.thumbnail_width`, `config.thumbnail_height`, `slot_button_text_size`",
            "既定は `3 × 2` グリッド（1 ページ 6 スロット）です。**`thumbnail_width : thumbnail_height` は必ず 16:9 のアスペクト比を維持してください**（例：1080p なら `384 × 216`、720p なら `256 × 144`）。比率が崩れるとセーブサムネイルが縦横に潰れてしまいます。",
          ],
          [
            "**環境設定 (`preferences`)**",
            "`pref_spacing`, `pref_button_spacing`, `slider_size`, `scrollbar_size`, `bar_size`, `slider_tile` / `scrollbar_tile` / `bar_tile`, `gui.unscrollable`",
            "`gui.unscrollable` はスクロール不要時のバー挙動を決めます：`\"insensitive\"`（薄く無効表示）、`\"hide\"`（完全非表示）、`None`（常時アクティブ）。インスペクター最下部には、スライダー・チェック・ラジオ用 5 種の 9 スライス Borders への直行ボタンがまとまっています。",
          ],
          [
            "**バックログ (`history`)**",
            "`config.history_length`, `history_height`, `history_spacing`, `history_name_xpos` / `width` / `xalign`, `history_text_xpos` / `width` / `xalign`",
            "最も見やすいバックログレイアウトは、中央の縦ガターを挟んで話者名を右揃え（`history_name_xalign = 1.0`）、セリフ本文を左揃え（`history_text_xalign = 0.0`）にする構成です。長編シナリオでは `config.history_length` を 250 から 500 へ増やすのもおすすめです。",
          ],
          [
            "**確認ダイアログ (`confirm`)**",
            "`confirm_button_text_xalign`, `frame_tile`, `gui.frame_borders`（`gui/frame.png` と連動）、および背景幕 `gui/overlay/confirm.png`",
            "終了確認・セーブ上書き確認・設定リセットなどすべての確認モーダルが `frame.png` と `gui.frame_borders` を共有しているため、ここを整えるだけでゲーム全体のモーダル品質が統一されます。",
          ],
          [
            "**スキップ / 通知 (`skip_notify`)**",
            "`skip_ypos`, `notify_ypos`, `notify_text_size`, `gui.skip_frame_borders`, `gui.notify_frame_borders`",
            "画面上部に独自の HUD バーを常駐させるプロジェクトでは、`skip_ypos` と `notify_ypos` を下方向へ下げて（例：`72`〜`110`）、スキップ中表示やクイックセーブ通知が HUD と重ならないようにします。",
          ],
          [
            "**NVL 全画面 (`nvl`)**",
            "`nvl_list_length`, `nvl_height`, `nvl_spacing`, `nvl_name_xpos` / `width`, `nvl_text_xpos` / `width`, `nvl_thought_xpos` / `width`, `nvl_button_xpos`, `gui.nvl_borders`",
            "NVL モードでは過去の複数段落を同時に画面へ積み上げます。`nvl_list_length` で同時表示する段落数（通常 6〜10）を制限し、`nvl_spacing` と左右マージンにゆとりを持たせると長文の可読性が大幅に向上します。",
          ],
        ],
      },
      { type: "h3", id: "gui-official-nineslice-box-model-walkthrough", text: "ワークフローのコツ：ボックスモデルと 4 状態プレビューによる精密レイアウト" },
      {
        type: "steps",
        items: [
          {
            title: "ボックスモデルをオンにして境界線と文字領域を可視化",
            text: "中央ツールバーの **ボックスモデル（Box Model）** をオンにすると、すべての公式要素にピクセル枠・座標（`X / Y`）・寸法（`W × H px`）がオーバーレイ表示されます。`say` 画面なら、`dialogue_width` が右端へ寄りすぎていないか、ネームプレートがセリフ 1 行目に干渉していないかを一目で確認できます。",
          },
          {
            title: "16:9 キャンバス上で直接ドラッグ＆リサイズ",
            text: "テキストボックス、ネームボックス、セリフ領域、選択肢スタック、メインナビゲーション塊を選択し、そのままドラッグして位置調整したり、端のハンドルを引いて `textbox_height`、`dialogue_width`、`choice_button_width` を変更したりできます。マウスを離すと右インスペクターのスライダーと内部の `gui.*` 変数が同時に更新されます。",
          },
          {
            title: "エクスポート前に 4 つの状態すべてを点検",
            text: "**選択肢** や **セーブ / ロード** を調整した際は、上部バーの **通常**・**ホバー**・**選択中**・**無効** を順番に切り替えて確認してください。すべての状態でボタン背景と文字色のコントラストが十分あり、暗い背景に暗い文字が沈んでしまう箇所がないかをチェックします。",
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-menu-builders", text: "2. ナビゲーション＆クイックメニューのビジュアルビルダー" },
      {
        type: "p",
        text: "従来、メインメニューに CG ギャラリーや実績ボタンを追加したり、縦並びのサイドメニューを下部横並びバーへ変更したりするには、`screens.rpy` 内の `screen navigation()` や `screen quick_menu()` を手書きで編集する必要がありました。GUI スタジオでは、この 2 つのスクリーンに専用のビジュアルリストビルダーが組み込まれています。",
      },
      { type: "h3", id: "gui-official-nineslice-nav-builder", text: "2.1 メイン＆ゲームメニュー用ナビゲーション（screen navigation）のカスタマイズ" },
      {
        type: "ul",
        items: [
          "**開き方**：左ペインで **メインメニュー** を選び、キャンバス上のナビゲーションボタングループ（`main_nav`）をクリックします。右側のプロパティタブ最上部に **メニューボタン (screen navigation)** ビルダーが表示されます。",
          "**縦並び・横並びレイアウトの切替**：`Layout` ドロップダウンで定番サイドバーの `Vertical (vbox)` または上下バー向けの `Horizontal (hbox)` を切り替え、`yalign` で縦方向の基準位置を調整します。",
          "**きめ細かな表示条件**：各ボタンには 3 種類の表示スコープを指定できます：`Both`（メインメニューとゲーム中メニューの両方に表示）、`Main`（メインメニューのみ。コンパイル時は `if main_menu:` を出力）、`Game`（ゲーム中ポーズメニューのみ。コンパイル時は `if not main_menu:` を出力）。",
          "**ボタンの追加・並び替え・削除と標準 Action バインド**：**+ ボタン追加** をクリックして独自項目（例：ラベル `CG ギャラリー` にアクション `ShowMenu(\"gallery\")`、あるいは `実績` に `ShowMenu(\"achievements\")`）を追加できます。`↑ / ↓` で順序を入れ替え、`×` で不要な項目（短編デモでの `Help` や `History` など）を取り除けます。",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-quick-builder", text: "2.2 ゲーム中クイックバー（screen quick_menu）のカスタマイズ" },
      {
        type: "ul",
        items: [
          "**グローバル既定表示スイッチ**：`default quick_menu = True` のチェックボックスにより、ゲーム開始時にクイックバーを自動表示するかどうかを切り替えます（演出カットシーン中だけ隠したい場合は、シナリオ側から `$ quick_menu = False` で動的に制御可能です）。",
          "**4 箇所のワンクリック配置プリセット**：`Position` ドロップダウンから `Bottom Center`、`Bottom Right`、`Top Center`、`Top Right` を選べ、対応する `xalign` と `yalign` ルールが `style quick_menu` へ自動生成されます。",
          "**ボタン単位の有効化とカスタム追加**：標準 8 ボタン（`Back`、`History`、`Skip`、`Auto`、`Save`、`Q.Save`、`Q.Load`、`Prefs`）は設定を消さずにチェックだけで個別に非表示化でき、さらに **+ ボタン追加** でキャラクタープロフィール画面を開くショートカット（`ShowMenu(\"character_profile\")`）なども追加できます。",
        ],
      },
      {
        type: "split",
        actionTitle: "ナビゲーション＆クイックメニューの視覚設定",
        codeTitle: "02_ve_gui.rpy へコンパイルされる Screen コード",
        actionText: "`screen navigation` を `vbox` 配置（`yalign 0.5`）にして「CG Gallery」ボタンを追加し、`quick_menu` を `Bottom Right` に配置して `Q.Load` をオフにします：",
        actionItems: [
          "ナビゲーションメニュー：`Start`（`Main`）、`Save`（`Game`）、`Load`（`Both`）を残し、`CG Gallery`（`Both`、アクション `ShowMenu(\"gallery\")`）を追加します。",
          "クイックメニュー：`default quick_menu = True` を維持し、`Position` を `Bottom Right` に設定して `Q.Load` のチェックを外します。",
        ],
        code: `init offset = -1

style quick_menu:
    xalign 0.98
    yalign 1.0

screen navigation():
    vbox:
        style_prefix "navigation"
        xpos gui.navigation_xpos
        yalign 0.5
        spacing gui.navigation_spacing

        if main_menu:
            textbutton _("Start") action Start()
        if not main_menu:
            textbutton _("Save") action ShowMenu("save")
        textbutton _("Load") action ShowMenu("load")
        textbutton _("CG Gallery") action ShowMenu("gallery")
        textbutton _("Preferences") action ShowMenu("preferences")
        textbutton _("Quit") action Quit(confirm=not main_menu)

screen quick_menu():
    zorder 100
    if quick_menu:
        hbox:
            style "quick_menu"
            style_prefix "quick"
            textbutton _("Back") action Rollback()
            textbutton _("History") action ShowMenu("history")
            textbutton _("Skip") action Skip()
            textbutton _("Auto") action Preference("auto-forward", "toggle")
            textbutton _("Save") action ShowMenu("save")
            textbutton _("Q.Save") action QuickSave()
            textbutton _("Prefs") action ShowMenu("preferences")

init offset = 0

default quick_menu = True`,
      },
      { type: "h2", id: "gui-official-nineslice-artwork-31", text: "3. 全 31 種の公式画像素材スロット一覧（presplash.png 含む）" },
      {
        type: "p",
        text: "右ペインの **画像素材** タブを開くと、Ren'Py 標準の全 **31** 種類の UI 画像パスが 4 カテゴリーに分類されて一覧表示されます。各スロットカードにはリアルタイムサムネイル、正確なプロジェクト内パス、ワンクリックの **差し替え（Replace）** ボタンが表示され、9 スライス枠に対応するスロットにはすぐ隣に **9スライス（9-Slice）** ボタンも並びます。",
      },
      {
        type: "tabs",
        id: "artwork-31-tabs",
        tabs: [
          {
            label: "背景・オーバーレイ (7)",
            blocks: [
              {
                type: "table",
                headers: ["スロット名", "game/ 配下の相対パス", "役割と画像仕様"],
                rows: [
                  ["メインメニュー背景", "`gui/main_menu.png`", "タイトル画面の背景画像です。`gui.init` の解像度と完全一致させてください（例：1920×1080）。"],
                  ["ゲームメニュー背景", "`gui/game_menu.png`", "セーブ / ロード、環境設定、バックログ、About など下層メニュー共通の背景画像です。"],
                  ["メインメニューオーバーレイ", "`gui/overlay/main_menu.png`", "メインメニューのナビゲーション背面に敷くグラデーション暗幕で、ボタンの視認性を高めます。"],
                  ["ゲームメニューオーバーレイ", "`gui/overlay/game_menu.png`", "ゲームメニュー背景の上に重ねる半透明ベールで、セーブスロットや設定項目をくっきり見せます。"],
                  ["確認ダイアログオーバーレイ", "`gui/overlay/confirm.png`", "確認モーダル背後に表示される全画面の暗転幕です。"],
                  ["ウィンドウアイコン", "`gui/window_icon.png`", "OS のタスクバーやウィンドウ左上に表示されるアイコンです。256×256 等の正方形 PNG を推奨します。"],
                  ["起動プレスプラッシュ", "`presplash.png`", "`gui/` 配下ではなく `game/presplash.png` 直下に配置される点に注意してください。エンジン起動中に表示され、透過付きの不定形ロゴにも対応します。"],
                ],
              },
            ],
          },
          {
            label: "メッセージ枠 (6)",
            blocks: [
              {
                type: "table",
                headers: ["スロット名", "game/ 配下の相対パス", "連動する 9 スライス変数"],
                rows: [
                  ["テキストボックス背景", "`gui/textbox.png`", "（画面幅基準の 1 枚絵として直接配置。Borders なし）"],
                  ["ネームボックス", "`gui/namebox.png`", "`gui.namebox_borders`・`gui.namebox_tile`"],
                  ["汎用 / 確認フレーム", "`gui/frame.png`", "`gui.frame_borders`・`gui.frame_tile`"],
                  ["スキップ表示枠", "`gui/skip.png`", "`gui.skip_frame_borders`"],
                  ["通知バナー", "`gui/notify.png`", "`gui.notify_frame_borders`"],
                  ["NVL 全画面背景", "`gui/nvl.png`", "`gui.nvl_borders`"],
                ],
              },
            ],
          },
          {
            label: "ボタン・スロット (10)",
            blocks: [
              {
                type: "table",
                headers: ["スロット名", "game/ 配下の相対パス", "連動する 9 スライス変数"],
                rows: [
                  ["選択肢・通常 / ホバー", "`gui/button/choice_idle_background.png`, `choice_hover_background.png`", "`gui.choice_button_borders`・`gui.choice_button_tile`"],
                  ["セーブスロット・通常 / ホバー", "`gui/button/slot_idle_background.png`, `slot_hover_background.png`", "`gui.slot_button_borders`"],
                  ["汎用ボタン・通常 / ホバー", "`gui/button/idle_background.png`, `hover_background.png`", "`gui.button_borders`・`gui.button_tile`"],
                  ["チェックボックス・未選択 / 選択中", "`gui/button/check_foreground.png`, `check_selected_foreground.png`", "`gui.check_button_borders`"],
                  ["ラジオボタン・未選択 / 選択中", "`gui/button/radio_foreground.png`, `radio_selected_foreground.png`", "`gui.radio_button_borders`"],
                ],
              },
            ],
          },
          {
            label: "バー・スライダー (8)",
            blocks: [
              {
                type: "table",
                headers: ["スロット名", "game/ 配下の相対パス", "連動する 9 スライス変数"],
                rows: [
                  ["スライダーバー・通常 / ホバー", "`gui/slider/horizontal_idle_bar.png`, `horizontal_hover_bar.png`", "`gui.slider_borders`・`gui.slider_tile`"],
                  ["スライダーつまみ・通常 / ホバー", "`gui/slider/horizontal_idle_thumb.png`, `horizontal_hover_thumb.png`", "（つまみ画像は元のピクセル寸法のまま描画）"],
                  ["縦スクロールバー・トラック / つまみ", "`gui/scrollbar/vertical_idle_bar.png`, `vertical_idle_thumb.png`", "`gui.vscrollbar_borders`・`gui.scrollbar_tile`"],
                  ["ゲージ・充填側 / 空側", "`gui/bar/left.png`, `gui/bar/right.png`", "`gui.bar_borders`・`gui.bar_tile`"],
                ],
              },
            ],
          },
        ],
      },
      { type: "h2", id: "gui-official-nineslice-borders", text: "4. ビジュアル 9スライス Borders(...) エディタを使いこなす" },
      {
        type: "p",
        text: "繊細な装飾入りファンタジー風ネームプレート、ドット絵の選択肢枠、すりガラス調の確認パネルなどをインポートした際、そのまま横長バナーや縦長パネルへ拡大縮小すると角丸が楕円に潰れ、枠線の太さも不均一に伸びてしまいます。Ren'Py では 9 スライスの `Borders(...)` オブジェクトでこの問題を解決でき、内蔵の **9スライス Borders エディタ** を使えばピクセル単位の当てずっぽう作業から完全に解放されます。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-nine-slice.png",
        alt: "3 種類の縦横比ストレステスト付き 9スライス Borders エディタ",
        caption: "図 12-1：9スライス Borders エディタ。左側の 4 本のガイド線をドラッグして四隅を保護し、必要に応じて 8 引数パディングと tile=True を切り替えながら、右側で横長バナー・縦長パネル・コンパクトボタンの伸縮結果を同時検証できます。",
      },
      { type: "h3", id: "gui-official-nineslice-4arg-vs-8arg", text: "4.1 4 引数 Borders と 8 引数 Borders（負のパディング含む）の使い分け" },
      {
        type: "ul",
        items: [
          "**標準の 4 引数形式：`Borders(left, top, right, bottom)`**：左・上・右・下の各端からのピクセル切り出し幅を指定します。**ガイド線外側の 4 隅領域は歪みゼロの 1:1 で描画** され、上下辺は横方向のみ、左右辺は縦方向のみ、中央領域は縦横両方向へ伸縮します。既定では Ren'Py がこの 4 つの数値をそのままボタンやフレーム内テキストのパディングにも流用します。",
          "**高度な 8 引数形式：`Borders(l, t, r, b, pl, pt, pr, pb)`**：**カスタム内側パディング (8引数 Borders)** をオンにすると、4 つのパディング入力欄（`Pad L / Pad T / Pad R / Pad B`）が解放されます。前半 4 値は装飾コーナーや外周ドロップシャドウの保護専用とし、後半 4 値でコンテンツ内余白を完全に独立制御できます。",
          "**負の内側パディングが活きる場面**：たとえばモーダル枠 PNG に `24px` 分の外側グローと角装飾があり、アートを保護するため前半 4 つのスライス線を `32, 32, 32, 32` にせざるを得ないケースを考えます。テキストまで `32px` 内側へ押し込まれて余白過多になるのを防ぎたい場合や、タイトルバッジをグロー部分へわずかに重ねたい場合は、8 引数モードを有効にして小さめの正の値（`14, 10, 14, 10`）や負の値（`-6, -4, -6, -4`）を設定すると、スライス保護を壊さずにコンテンツを視覚枠へぴたりと収められます。",
        ],
      },
      { type: "h3", id: "gui-official-nineslice-tile-and-preview", text: "4.2 タイルモード（tile=True）と 3 形状ストレステスト" },
      {
        type: "ul",
        items: [
          "**`tile=True` をオンにすべき素材**：枠の辺に **ドット絵パターン、連続レース装飾、金属リベット、斜線ハッチング** などの繰り返し模様がある場合、既定の引き伸ばし（`tile=False`）では模様がぼやけた帯状に崩れてしまいます。**伸縮ではなくタイル状に敷き詰める (tile=True)** にチェックを入れると、辺と中央のタイルをくっきり反復描画します。逆に、滑らかなグラデーションや半透明ガラス質感の枠では継ぎ目を出さないため `tile=False` のままにします。",
          "**3 形状リアルタイム・ストレステスト**：エディタ右半分には、形状条件の厳しい 3 種類の実戦プレビューが同時に並びます：**横長バナー**（長文の選択肢ボタンを想定）、**縦長パネル**（縦型メニューサイドバーを想定）、**コンパクトボタン**（短い確認ボタンを想定）。ガイド線をドラッグしながら 3 つすべてで角の鮮明さ・線幅の均一性・文字余白のバランスを確認し、問題なければ **Borders を適用（Apply Borders）** をクリックします。",
        ],
      },
      {
        type: "split",
        actionTitle: "装飾入り確認フレームを 9 スライスエディタで切り出す",
        codeTitle: "02_ve_gui.rpy へ書き出される標準 Borders コード",
        actionText: "**画像素材** タブで `gui/frame.png` カードの **9スライス** を開き、以下を設定して **Borders を適用** をクリックします：",
        actionItems: [
          "4 本のスライスガイド線を `Left=28, Top=28, Right=28, Bottom=28` にドラッグし、装飾された四隅をぴったり囲みます。",
          "**カスタム内側パディング (8引数 Borders)** をチェックし、文字余白として `Pad L=16, Pad T=12, Pad R=16, Pad B=12` を入力します。",
          "**伸縮ではなくタイル状に敷き詰める (tile=True)** をチェックし、3 つのプレビューすべてで枠線が崩れないことを確認して **Borders を適用** をクリックします。",
        ],
        code: `init offset = -2

# 前半4値で28pxの装飾コーナーを固定し、後半4値でテキスト用の内側パディングを独立指定
define gui.frame_borders = Borders(28, 28, 28, 28, 16, 12, 16, 12)
define gui.frame_tile = True`,
      },
      { type: "h2", id: "gui-official-nineslice-faq", text: "5. 公式スクリーン＆9スライス FAQ" },
      {
        type: "faq",
        items: [
          {
            q: "9 スライスのガイド値が画像幅や高さの半分で止まってしまうのはなぜですか？",
            a: "安全クランプ機構（`clampNineSliceBorders`）が働いているためです。左右スライス値の合計が画像幅を超えると伸縮可能な中央領域が 0 または負になり、Ren'Py 上で描画崩れを引き起こします。角の装飾が極端に大きい場合は、インポート前に元 PNG の中央余白をやや広めに作成しておいてください。",
          },
          {
            q: "`screen navigation` をカスタマイズすると、元の `screens.rpy` 側のメニューと二重に描画されませんか？",
            a: "二重にはなりません。出力される `game/ve_generated/02_ve_gui.rpy` は同じ `init offset = -1` の中で `screens.rpy` より後に読み込まれるため、カスタマイズした `screen navigation()` と `screen quick_menu()` が既定定義をきれいに上書きします。",
          },
          {
            q: "`presplash.png` を差し替えたのに、起動時に一瞬で消えてしまう（またはほとんど見えない）のはなぜですか？",
            a: "SSD 環境の小規模プロジェクトは数十ミリ秒で初期化が完了するため、読み込み中のみ表示される `presplash.png` はごく短時間しか映りません。2 秒以上しっかり見せるブランドロゴ演出やオープニング画面を入れたい場合は、第 10 章で解説した `splashscreen` ラベルの演出ワークフローを使用してください。",
          },
        ],
      },
    ],
  },
  {
    id: "gui-custom-screens",
    navTitle: "13. カスタムスクリーン構築の実践",
    title: "カスタムスクリーン構築実践：検証済み 6 テンプレートと 15 種の公式ウィジェット",
    lead: "標準スクリーンの仕上げにとどまらず、育成シミュレーション・RPG・推理アドベンチャー・恋愛ゲームでは、専用の常駐 HUD、キャラクター好感度カード、複数スロットのアイテム欄、チャプター見出しバナーなどが必要になります。本章では、Lint 検証済みの 6 テンプレートと 15 種の公式ウィジェットを使って 16:9 キャンバス上でカスタムスクリーンを組み立て、自動整列と自由配置の使い分け、そしてストーリーグラフからの呼び出し方までを実践的に学びます。",
    blocks: [
      { type: "h2", id: "gui-custom-screens-templates", text: "1. Lint 検証済みの 6 テンプレートで 10 秒スタート" },
      {
        type: "p",
        text: "左ペインの **カスタムスクリーン** 横にある **+ テンプレート** をクリックすると、テンプレート選択ダイアログが開きます。内蔵の 6 テンプレートはいずれも Ren'Py Lint 検証済みの 100% 標準 Ren'Py Screen Language を生成します。同じテンプレートから複数作成した場合でも、重複を防ぐためスクリーン名が自動的に連番化（例：`status_hud_2`）されます。",
      },
      {
        type: "figure",
        src: "./assets/guide/gui-templates.png",
        alt: "6 種類の内蔵レイアウトとウィジェット構成を示すカスタムスクリーンテンプレート選択画面",
        caption: "図 13-1：すぐ使える 6 種のカスタムスクリーンテンプレート。`frame`、`hbox`、`vbox` の入れ子構造が整った状態から始められるため、骨組み作りの手間を大幅に削減できます。",
      },
      {
        type: "table",
        headers: ["テンプレート名", "既定スクリーン名", "モード＆レイヤー", "構造とマルチ解像度対応方針"],
        rows: [
          [
            "**キャラクター状態 HUD（Character Status HUD）**",
            "`status_hud`",
            "非モーダル・`zorder 50`",
            "左上固定（`xpos 32, ypos 28`）。外枠カード内の `hbox` で左にアイコン枠、右に `vbox`（話者名、好感度 / HP 用 `bar`、スタミナ・所持金テキスト）を配置します。プレイ中常駐させる `show screen` 用途に設計されています。",
          ],
          [
            "**プロフィール・好感度カード（Character Profile / Bond Modal）**",
            "`character_profile`",
            "モーダル `modal True`・`zorder 90`",
            "`xalign 0.5, yalign 0.5` で自動中央揃えされるため、720p でも 1080p でも画面中央を保ちます。左に立ち絵フレーム、右に名前・紹介文・好感度ゲージ・`null` スペーサー・`Return()` 付き閉じるボタンを備えます。",
          ],
          [
            "**アイテム欄 / CG ギャラリー（Inventory / CG Grid）**",
            "`inventory_menu`",
            "モーダル `modal True`・`zorder 85`",
            "中央配置パネルの上部にタイトルと戻るボタンの `hbox` ヘッダー、その下に 3 列 × 2 行の `grid` で 6 枚のカードボタンスロットを並べます。所持品バッグ、証拠品ボード、コレクション図鑑に最適です。",
          ],
          [
            "**チャプター / 場所バナー（Chapter / Location Banner）**",
            "`chapter_banner`",
            "非モーダル・`zorder 70`",
            "画面中央（`xalign 0.5, yalign 0.5`）の 3 行縦積み構成：チャプタータグ、大型タイトル、日付・天気サブタイトル。章の導入で `pause` や `dissolve` と組み合わせると映画的な演出になります。",
          ],
          [
            "**下部クイックドック（Bottom Action Dock）**",
            "`action_dock`",
            "非モーダル・`zorder 60`",
            "画面下端付近（`xalign 0.5, yalign 0.96`）にすっきり浮かぶ横並びドックです。4 つのショートカットボタン（`Map`、`Bag`、`Bond`、`Menu`）が解像度を問わず中央揃えで配置されます。",
          ],
          [
            "**空白キャンバス（Blank Canvas）**",
            "`custom_screen`",
            "非モーダル・`zorder 50`",
            "完全な空のスクリーンです。画像ボタン式のエリアマップ、ポイント＆クリック探索ホットスポット、独自ミニゲーム UI をゼロから組む際のベースに使います。",
          ],
        ],
      },
      { type: "h2", id: "gui-custom-screens-widgets", text: "2. 全 15 種の公式 Ren'Py ウィジェット完全リファレンス" },
      {
        type: "p",
        text: "カスタムスクリーンを選択すると、中央ツールバーにウィジェットパレットが表示されます。使用頻度の高い 10 種はバー上に直接並び、専門用途の 5 種は **その他 ▾（More ▾）** メニューに収められています。コンテナを選択した状態で追加するとその子要素として末尾に入り、コンテナ以外または未選択の場合はスクリーン直下に追加されます。",
      },
      {
        type: "table",
        headers: ["カテゴリー", "ウィジェット種別", "ツールバー表記", "主要プロパティと定番の使いどころ"],
        rows: [
          ["レイアウトコンテナ", "`frame`", "フレーム（Frame）", "背景画像または半透明 HEX 塗りと `padding` を持つ汎用ビジュアルカード。モーダルや HUD の外殻として最もよく使います。"],
          ["レイアウトコンテナ", "`window`", "ウィンドウ（Window）", "`frame` に似つつ会話枠やオーバーレイウィンドウとしての意味を持つコンテナ。**その他 ▾** 内に配置。"],
          ["レイアウトコンテナ", "`vbox`", "縦並び（VBox）", "子ウィジェットを上から下へ `spacing` 間隔で自動整列する縦方向フローコンテナです。"],
          ["レイアウトコンテナ", "`hbox`", "横並び（HBox）", "子ウィジェットを左から右へ `spacing` 間隔で並べる横方向フローコンテナです。"],
          ["レイアウトコンテナ", "`grid`", "グリッド（Grid）", "**列数 (`gridColumns`)** と **行数 (`gridRows`)** を指定して均等格子状に並べるコンテナ。アイテム欄や CG 一覧向けです。"],
          ["レイアウトコンテナ", "`fixed`", "自由配置（Fixed）", "子要素同士を重ねながら個別の `xpos`/`ypos` で自由配置できる領域。**その他 ▾** 内に配置。"],
          ["レイアウトコンテナ", "`viewport`", "ビューポート（Viewport）", "`scrollbars \"vertical\"` と `mousewheel True` が事前設定された固定サイズ・スクロール領域。長文用語集や大量アイテム表示用。**その他 ▾** 内に配置。"],
          ["コンテンツ", "`text`", "テキスト（Text）", "翻訳対応文字列 `_(\"...\")`、または **Ren'Py 式として評価（変数・数式）** をオンにして動的補間（例：`\"スタミナ: [energy]/100\"`）を描画します。"],
          ["操作ウィジェット", "`textbutton`", "ボタン（Button）", "背景とパディングを持つクリック可能なラベル付きボタン。右ペインの **Action** ビルダーから動作を直接割り当てます。"],
          ["操作ウィジェット", "`imagebutton`", "画像ボタン（ImgBtn）", "`idle` 画像と `hover` 画像で表現するグラフィックボタン。マップ上のピンやイラストアイコンボタンに最適です。"],
          ["コンテンツ", "`add`", "画像（Image）", "`game/` 内の PNG / WebP 立ち絵・アイコン・装飾パーツをプロジェクト画像ピッカーから配置します。"],
          ["値ゲージ", "`bar`", "バー（Bar）", "横方向の HP・好感度・経験値ゲージ。`StaticValue(78, 100)` やゲーム変数と連動する滑らかな `AnimatedValue(...)` に対応します。"],
          ["値ゲージ", "`vbar`", "縦バー（VBar）", "縦方向の数値ゲージ（チャージメーター、温度計、縦型好感度バー等）。**その他 ▾** 内に配置。"],
          ["操作ウィジェット", "`input`", "入力欄（Input）", "主人公の名前入力やパスコード入力に使うテキスト入力欄。最大文字数 `length` を設定できます。"],
          ["レイアウト補助", "`null`", "スペーサー（Spacer）", "`vbox` や `hbox` 内で要素同士に間隔を空けるための透明な `width`/`height` ブロック。**その他 ▾** 内に配置。"],
        ],
      },
      { type: "h2", id: "gui-custom-screens-flow-vs-free", text: "3. 自動整列 vs 自由配置と <= 1px の実機一致保証" },
      {
        type: "p",
        text: "カスタムスクリーンを自在に組むうえで最も重要なのが、**自動整列（フロー配置）** と **自由配置** の違いを理解することです。スタジオ側の制御ルールを押さえておけば、コンテナの自動レイアウトの快適さと、必要な箇所だけピクセル単位で追い込む自由度を両立できます。",
      },
      {
        type: "ul",
        items: [
          "**フローコンテナ保護（`vbox` / `hbox` / `grid`）**：明示的な `xpos`/`ypos` を持たないボタンやテキストが `vbox`・`hbox`・`grid` の中にある場合、プロパティパネルに **自動整列中（... 内）** バッジが表示され、`X (xpos)` と `Y (ypos)` は自動管理状態になります。うっかりドラッグしても絶対座標が差し込まれて整列が崩れることはなく、代わりに **上へ移動** / **下へ移動** でコンテナ内の順序をきれいに組み替えられます。",
          "**ワンクリックで自動整列と自由配置を往復**：特定の子要素だけをフローから外して任意の位置へ置きたい場合は、インスペクターまたは右クリックメニューの **自由配置に切替（Switch to Free Position）** をクリックします。現在の見た目座標をそのまま取り込んでドラッグ可能になり、いつでも **自動整列に戻す（Back to Flow Layout）** で絶対座標を消して元のフローへ復帰できます。",
          "**競合プロパティの自動除去による <= 1px 実機一致**：テンプレートのルートカードは画面中央を保つため初期状態で `xalign 0.5` と `yalign 0.5` を持ちます。Ren'Py では `xalign 0.5` を残したまま新しい `xpos 200` を書き足すとアンカーずれが起き、エディタ表示と実機実行が食い違ってしまいます。スタジオ上で自由配置ウィジェットをドラッグすると、描画中の正確なピクセル位置を取得したうえで競合する整列系プロパティ（`xalign`, `yalign`, `align`, `xanchor`, `yanchor`, `anchor`, `pos`, `xcenter`, `ycenter`, `xoffset`, `yoffset`, `offset`）をすべて自動除去し、整数値の `xpos` / `ypos` だけを書き出すため、キャンバスと `renpy.exe` の誤差を `<= 1px` に抑えられます。",
        ],
      },
      {
        type: "callout",
        variant: "tip",
        title: "中央モーダルは解像度非依存のままサイズ調整する",
        text: "プロフィールカードやアイテム欄のような中央表示モーダルで、ルートカードを固定ピクセル座標へ変えずに `xalign 0.5` / `yalign 0.5` を維持したい場合は、外枠ルートフレームをキャンバス上でドラッグする代わりに、右インスペクターの **幅 (`xsize`)** と **高さ (`ysize`)** を調整してください。どの解像度でも常に画面中央を保ったままサイズ変更できます。",
      },
      { type: "h2", id: "gui-custom-screens-editing-actions", text: "4. 高速キャンバス操作・Action ビルダー・ショートカット" },
      { type: "h3", id: "gui-custom-screens-canvas-ux", text: "4.1 インライン文字編集・スナップガイド・4 通りの削除操作" },
      {
        type: "ul",
        items: [
          "**ダブルクリックでインライン編集**：16:9 キャンバス上の `text` または `textbutton` を **ダブルクリック** すると、その場で文言を直接書き換えられます。[[Enter]] で確定、[[Esc]] でキャンセルでき、翻訳ラッパー `_(\"...\")` や Ren'Py 式評価モードの設定も自動で維持されます。",
          "**中央スナップガイド＆ 4px グリッド**：ツールバーの **スナップ（Snap）** がオンの状態で自由配置ウィジェットをドラッグすると、キャンバスの水平・垂直中央線から `±10px` 以内に近づいた際に鮮やかなガイド線が表示されて中央へ吸着し、それ以外の位置では `4px` グリッドに整然とスナップします。",
          "**用途に応じて選べる 4 通りの削除方法**：(1) 対象を選択して [[Delete]] または [[Backspace]] を押す、(2) ウィジェット上部のフローティング選択バーにある赤いゴミ箱アイコンをクリックする、(3) キャンバス上または **要素・レイヤー** ツリー上で右クリックして **ウィジェット削除** を選ぶ、(4) 右プロパティタブ最下部の赤い **ウィジェット削除** ボタンをクリックする、のいずれでも削除できます。",
          "**スクリーン別の元に戻す / やり直し＆深い複製**：カスタムスクリーンごとに独立した履歴を持ち、[[Ctrl+Z]] と [[Ctrl+Y]] で操作をやり直せます。入れ子の深いコンテナツリーを含む任意のウィジェットを選択して [[Ctrl+D]] を押すと、サブツリー全体を一発でディープクローンできます。",
        ],
      },
      { type: "h3", id: "gui-custom-screens-actions", text: "4.2 ビジュアル Action ビルダー" },
      {
        type: "p",
        text: "`textbutton` や `imagebutton` を選択し、右ペインの **Action** セクションからクリック時の動作を設定します。複数アクションの連結や `Show` / `Hide` / `Notify` を使いたい場合は、ドロップダウンを **カスタム式…（Custom Expression...）** に切り替えて任意の有効な Ren'Py アクション式やリストを直接記述できます。",
      },
      {
        type: "table",
        headers: ["アクション種別", "引数の記入例", "挙動と代表的な使用シーン"],
        rows: [
          ["**`Return()`**", "（引数なし、または任意の戻り値）", "`call screen` で開いたモーダルスクリーンを閉じ、呼び出し元のシナリオへ戻ります。"],
          ["**`ShowMenu`**", "`\"preferences\"` / `\"save\"`", "環境設定・セーブ / ロード画面、または自作メニュー画面を開きます。"],
          ["**`Jump`**", "`\"chapter_2\"`", "指定したストーリーの `label` へ即座にジャンプします（インタラクティブマップの章選択などに便利）。"],
          ["**`SetVariable`**", "`\"affection\", affection + 10`", "ストーリー変数を新しい数値や文字列へ更新します。"],
          ["**`ToggleVariable`**", "`\"show_hints\"`", "真偽値フラグを `True` と `False` で反転させます。"],
          ["**`Function`**", "`renpy.notify, \"報酬を受け取りました！\"`", "任意の Python 関数を呼び出します。内蔵テンプレートでは手軽なトースト通知にも活用されています。"],
          ["**カスタム式…（Custom Expression...）**", "`Show(\"character_profile\")`, `Hide(\"status_hud\")`, `Notify(\"鍵を手に入れた\")`", "**カスタム式…** を選ぶと `Show(\"...\")`、`Hide(\"...\")`、`Notify(\"...\")` や、`[SetVariable(\"gold\", gold - 50), Notify(\"購入しました！\"), Hide(\"shop_panel\")]` のような複数アクションリストを自由に記述できます。"],
        ],
      },
      { type: "h2", id: "gui-custom-screens-preview-story", text: "5. Ren'Py 実機プレビューとストーリーグラフからの呼び出し" },
      {
        type: "p",
        text: "カスタムスクリーンを組み立てたら、**Ren'Py でプレビュー → GUI .rpy を出力 → ストーリーワークベンチの Screen ノードから呼び出す** という一連のフローを完了させましょう。見た目の仕上がりだけでなく、実際のゲーム変数との連動まで確実に検証できます。",
      },
      {
        type: "steps",
        items: [
          {
            title: "実際のストーリー変数をバインド（好感度の例）",
            text: "`status_hud` 内の `Affection Bar` を選び、**Value** を仮置きの `StaticValue(78, 100)` から `StaticValue(affection, 100)`（滑らかにアニメーションさせたい場合は `AnimatedValue(value=affection, range=100, delay=0.4)`）へ変更します。次にステータス文字をダブルクリックし、**Ren'Py 式として評価（変数・数式）** をオンにして `_(\"好感度: [affection]/100   所持金: [gold]\")` と入力します。",
          },
          {
            title: "「Ren'Py でプレビュー」で renpy.exe 実機動作を確認",
            text: "右上ヘッダーの **Ren'Py でプレビュー** をクリックします。スタジオが一時的な `_ve_gui_preview` エントリーラベルを生成し、`renpy.exe` を直接起動して `call screen <対象スクリーン>` を実行します（10 種の公式スクリーンの場合は会話・選択肢・確認ダイアログの実行コンテキストも自動生成されます）。ボタンのホバー反応、文字の鮮明さ、クリック動作を実機ウィンドウ上で確認してください。",
          },
          {
            title: "02_ve_gui.rpy へエクスポート",
            text: "確認できたら **GUI .rpy を出力** をクリックし、全体テーマ・公式スクリーン上書き・すべてのカスタムスクリーンを `game/ve_generated/02_ve_gui.rpy` へ書き出します。右インスペクター最下部の **Ren'Py Screen コード** ドロワーを開けば、コンパイルされるコードをいつでもリアルタイム確認できます。",
          },
          {
            title: "ストーリーワークベンチから表示・呼び出し・非表示を制御",
            text: "メインのストーリーワークベンチへ戻り、**Screen** ノードを配置します。常駐 HUD オーバーレイ（`status_hud`、`action_dock`）にはセリフ進行を止めない **`show screen`** を使い、不要になったタイミングで **`hide screen`** を対にして閉じます。操作完了までシナリオを一時停止させたいモーダル（`character_profile`、`inventory_menu`）には **`call screen`** を選び、プレイヤーが `Return()` を持つボタンを押した時点で物語を再開させます。",
          },
        ],
      },
      {
        type: "split",
        actionTitle: "プロフィールモーダルを作成してシーンに組み込む",
        codeTitle: "02_ve_gui.rpy の定義 + 01_ve_story.rpy からの呼び出し",
        actionText: "GUI スタジオでテンプレートから `character_profile` と `status_hud` を作成・エクスポートし、ストーリーワークベンチの `Screen` ノードで演出を組み込みます：",
        actionItems: [
          "GUI スタジオ：`character_profile` と `status_hud` を作成し、バーの値を `affection` にバインドして、閉じるボタンのアクションが `Return()` になっていることを確認します。",
          "GUI スタジオ：**Ren'Py でプレビュー** で動作を検証してから **GUI .rpy を出力** をクリックします。",
          "ストーリーワークベンチ：シーン開始時に `status_hud` 用の `Screen (show)`、セリフの後に `character_profile` 用の `Screen (call)`、場面転換前に `status_hud` 用の `Screen (hide)` を配置します。",
        ],
        code: `# === game/ve_generated/02_ve_gui.rpy (init offset = -1) ===
screen character_profile():
    modal True
    zorder 90
    frame:
        xalign 0.5
        yalign 0.5
        xsize 840
        ysize 500
        padding (28, 24)
        background "#101521f0"
        hbox:
            spacing 26
            frame:
                xsize 260
                ysize 440
                padding (12, 12)
                background "#1d2638e6"
                add "images/eileen_portrait.png" xalign 0.5 yalign 0.5
            vbox:
                spacing 14
                text _("アイリーン") size 38 color "#f26d5b"
                text _("天体観測と古典推理小説を愛する生徒会副会長。") xsize 480 size 21 color "#e2e8f0"
                text _("現在の好感度：[affection] / 100") size 20 color "#94a3b8"
                bar value StaticValue(affection, 100) xsize 440 ysize 22
                null height 24
                textbutton _("閉じる") action Return() padding (28, 10) background "#263248f0"

# === game/ve_generated/01_ve_story.rpy (ストーリーからの呼び出し) ===
label start:
    $ affection = 82
    show screen status_hud
    e "左上にステータス HUD が常駐表示されました。次はキャラクタープロフィールカードを開いてみましょう。"
    call screen character_profile
    e "プロフィールカードを閉じると、ここからそのまま物語が再開されます。"
    hide screen status_hud
    return`,
      },
      { type: "h2", id: "gui-custom-screens-faq", text: "6. カスタムスクリーン トラブルシューティング FAQ" },
      {
        type: "faq",
        items: [
          {
            q: "`show screen` と `call screen` はどう使い分ければよいですか？",
            a: "判断基準はシンプルです。**セリフを読み進めながら画面に出し続けたい非ブロッキング表示**（ステータス HUD、チャプターバナー、下部ドックなど）には **`show screen`** を使い、後で `hide screen` で閉じます。**プレイヤーの操作が終わるまでシナリオを一時停止させたいブロッキングモーダル**（プロフィールカード、アイテム欄、パスコード入力、ミニゲームなど）には **`call screen`** を使い、少なくとも 1 つのボタンに `Return()` を設定してください。",
          },
          {
            q: "`modal True` を設定したカスタムスクリーンを開いたところ、どこをクリックしても反応せずゲームが進まなくなりました。",
            a: "`modal True` を持つスクリーンは背後のメッセージ枠へクリックが貫通しないよう全ポインター入力を捕捉します。既定の閉じるボタンを削除してしまうと抜け出す手段が失われます。モーダルスクリーンには必ず `action Return()` を割り当てたボタンを 1 つ以上残し、`show screen` で開く非モーダルスクリーンには `action Hide(\"screen_name\")` を設定してください。",
          },
          {
            q: "`status_hud` 内で `StaticValue(affection, 100)` をバインドしたら `NameError: name 'affection' is not defined` が出ます。",
            a: "あらかじめストーリーワークベンチの **変数（Variables）** パネルで `default affection = 0` を宣言しておいてください（第 6 章参照）。`default` は新規プレイ時だけでなく古いセーブデータの読み込み時にも未定義変数を自動初期化するため、スクリーンが `affection` を参照しても `NameError` にならず安全に評価できます。",
          },
        ],
      },
    ],
  }
);
