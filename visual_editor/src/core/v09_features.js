/* Ren'Py Visual Editor — v0.9 RC Narrative, Bubble, Multiple, Splashscreen & AudioFilter Helpers */

export const BUBBLE_TAIL_OPTIONS = [
  { id: "bottom_left", labelEn: "Tail: Bottom Left", labelZh: "尖角：左下", labelJa: "しっぽ：左下" },
  { id: "bottom_right", labelEn: "Tail: Bottom Right", labelZh: "尖角：右下", labelJa: "しっぽ：右下" },
  { id: "top_left", labelEn: "Tail: Top Left", labelZh: "尖角：左上", labelJa: "しっぽ：左上" },
  { id: "top_right", labelEn: "Tail: Top Right", labelZh: "尖角：右上", labelJa: "しっぽ：右上" },
  { id: "thought", labelEn: "Thought Cloud", labelZh: "内心思考云", labelJa: "心の声（雲）" },
];

export const AUDIO_FILTER_PRESETS = [
  { id: "", labelEn: "Keep Current Filter", labelZh: "保持当前滤镜", labelJa: "現在のフィルタを維持", expr: "" },
  { id: "clear", labelEn: "Clear Filter (Normal)", labelZh: "清除滤镜（恢复原声）", labelJa: "フィルタ解除（通常）", expr: "None" },
  { id: "reverb", labelEn: "Memory Reverb", labelZh: "回忆混响 (Reverb)", labelJa: "回想リバーブ (Reverb)", expr: "renpy.audio.filter.Reverb(0.65)" },
  { id: "phone", labelEn: "Telephone / Comms", labelZh: "电话 / 通讯音", labelJa: "電話 / 通信音声", expr: "[renpy.audio.filter.Highpass(400), renpy.audio.filter.Lowpass(3200)]" },
  { id: "muffled", labelEn: "Behind Door (Muffled)", labelZh: "门外闷音 (Lowpass)", labelJa: "扉越し・こもり音 (Lowpass)", expr: "renpy.audio.filter.Lowpass(500)" },
  { id: "underwater", labelEn: "Underwater / Dream", labelZh: "水下 / 梦境低通", labelJa: "水中 / 夢境ローパス", expr: "[renpy.audio.filter.Lowpass(350), renpy.audio.filter.Reverb(0.45)]" },
  { id: "highpass", labelEn: "Radio Highpass", labelZh: "广播高通 (Highpass)", labelJa: "ラジオ・ハイパス (Highpass)", expr: "renpy.audio.filter.Highpass(900)" },
];

export const DEFAULT_BUBBLE_AREA = { x: 760, y: 120, w: 460, h: 170 };

export function normalizeBubbleArea(raw, stageSize = { width: 1920, height: 1080 }) {
  const W = Number(stageSize?.width) || 1920;
  const H = Number(stageSize?.height) || 1080;
  const x = Number.isFinite(Number(raw?.x)) ? Math.round(Number(raw.x)) : Math.round(W * 0.42);
  const y = Number.isFinite(Number(raw?.y)) ? Math.round(Number(raw.y)) : Math.round(H * 0.14);
  const w = Math.max(180, Math.min(W, Number.isFinite(Number(raw?.w)) ? Math.round(Number(raw.w)) : Math.round(W * 0.28)));
  const h = Math.max(96, Math.min(H, Number.isFinite(Number(raw?.h)) ? Math.round(Number(raw.h)) : Math.round(H * 0.18)));
  return {
    x: Math.max(0, Math.min(W - w, x)),
    y: Math.max(0, Math.min(H - h, y)),
    w,
    h,
  };
}

export function normalizeBubbleTail(raw) {
  return BUBBLE_TAIL_OPTIONS.some((o) => o.id === raw) ? raw : "bottom_left";
}

export function formatBubbleSetupStatement(imageTag, area, tail = "bottom_left", sayId = "") {
  const a = normalizeBubbleArea(area);
  const cleanTail = normalizeBubbleTail(tail);
  const cleanTag = `${imageTag || ""}`.trim();
  const keyExpr = cleanTag ? `"${cleanTag.replaceAll("\\", "\\\\").replaceAll('"', '\\"')}"` : "None";
  const dictExpr = `{ "area": (${a.x}, ${a.y}, ${a.w}, ${a.h}), "properties": "${cleanTail}" }`;
  const tagLine = `$ bubble.tag_properties[${keyExpr}] = ${dictExpr}`;
  const cleanSayId = `${sayId || ""}`.trim().replace(/[^A-Za-z0-9_]/g, "_");
  if (!cleanSayId) {
    return tagLine;
  }
  return `${tagLine}\n$ if getattr(bubble, "db", None) is not None: python_dict.update(bubble.db["${cleanSayId}"], ${dictExpr})`;
}

export function formatAudioFilterStatement(channel = "music", presetId = "", replace = true) {
  const preset = AUDIO_FILTER_PRESETS.find((p) => p.id === presetId);
  if (!preset || !preset.expr) return "";
  const ch = `${channel || "music"}`.trim() || "music";
  const replaceSuffix = replace ? ", replace=True" : "";
  return `$ renpy.music.set_audio_filter("${ch}", ${preset.expr}${replaceSuffix})`;
}

export const V09_I18N = {
  en: {
    "character-type-bubble": "bubble (Speech Bubble)",
    "character-bubble-retain": "Retain previous bubbles on screen (retain=True)",
    "variable-persistent": "Cross-playthrough persistent (persistent.*)",
    "inspector.audio-filter": "Audio Filter Preset",
    "inspector.audio-filter.keep": "Keep Current Filter",
    "inspector.audio-filter.clear": "Clear Filter (Normal)",
    "inspector.audio-filter.reverb": "Memory Reverb (Reverb)",
    "inspector.audio-filter.phone": "Telephone / Comms",
    "inspector.audio-filter.muffled": "Behind Door (Muffled)",
    "inspector.audio-filter.underwater": "Underwater / Dream",
    "inspector.audio-filter.highpass": "Radio Highpass",
    "inspector.audio-filter-replace": "Apply immediately to playing audio (replace=True)",
    "inspector.dialogue-narrative.title": "NVL / Bubble / Multiple",
    "inspector.dialogue-narrative.subtitle": "Advanced Ren'Py presentation modes",
    "inspector.dialogue-nvl-clear": "NVL Clear",
    "inspector.dialogue-nvl-clear.none": "None",
    "inspector.dialogue-nvl-clear.before": "Clear before line (nvl clear)",
    "inspector.dialogue-nvl-clear.after": "Clear after line (nvl clear)",
    "inspector.dialogue-bubble-title": "Speech Bubble Placement",
    "inspector.dialogue-bubble-enable": "Custom bubble position on 16:9 stage",
    "inspector.dialogue-bubble-tail": "Bubble Style / Tail",
    "inspector.dialogue-bubble-tail.bottom_left": "Bottom Left",
    "inspector.dialogue-bubble-tail.bottom_right": "Bottom Right",
    "inspector.dialogue-bubble-tail.top_left": "Top Left",
    "inspector.dialogue-bubble-tail.top_right": "Top Right",
    "inspector.dialogue-bubble-tail.thought": "Thought Cloud",
    "inspector.dialogue-multiple-title": "Dual / Multiple Dialogue (multiple=2)",
    "inspector.dialogue-multiple-enable": "Show 2 characters speaking simultaneously",
    "inspector.dialogue-multiple-speaker": "Second Speaker",
    "inspector.dialogue-multiple-text": "Second Line",
    "label.new-splashscreen": "+ Splashscreen",
    "project.presplash.heading": "Startup Presplash (presplash.png)",
    "project.presplash.upload": "Upload presplash.png",
    "project.presplash.min_time": "Minimum Display Time (s)",
  },
  "zh-CN": {
    "character-type-bubble": "bubble（对话气泡）",
    "character-bubble-retain": "保留屏幕上的历史气泡 (retain=True)",
    "variable-persistent": "跨周目持久变量 (persistent.*)",
    "inspector.audio-filter": "音频滤镜预设",
    "inspector.audio-filter.keep": "保持当前滤镜",
    "inspector.audio-filter.clear": "清除滤镜（恢复原声）",
    "inspector.audio-filter.reverb": "回忆混响 (Reverb)",
    "inspector.audio-filter.phone": "电话 / 通讯音",
    "inspector.audio-filter.muffled": "门外闷音 (Lowpass)",
    "inspector.audio-filter.underwater": "水下 / 梦境低通",
    "inspector.audio-filter.highpass": "广播高通 (Highpass)",
    "inspector.audio-filter-replace": "立即作用于正在播放的音频 (replace=True)",
    "inspector.dialogue-narrative.title": "NVL / 气泡 / 双人对话",
    "inspector.dialogue-narrative.subtitle": "Ren'Py 官方高级叙事模式",
    "inspector.dialogue-nvl-clear": "NVL 清屏 (nvl clear)",
    "inspector.dialogue-nvl-clear.none": "不清屏",
    "inspector.dialogue-nvl-clear.before": "本句前清屏 (nvl clear)",
    "inspector.dialogue-nvl-clear.after": "本句后清屏 (nvl clear)",
    "inspector.dialogue-bubble-title": "对话气泡位置 (Speech Bubble)",
    "inspector.dialogue-bubble-enable": "在 16:9 舞台自定义气泡坐标（可直接拖拽）",
    "inspector.dialogue-bubble-tail": "气泡尖角 / 样式",
    "inspector.dialogue-bubble-tail.bottom_left": "尖角：左下",
    "inspector.dialogue-bubble-tail.bottom_right": "尖角：右下",
    "inspector.dialogue-bubble-tail.top_left": "尖角：左上",
    "inspector.dialogue-bubble-tail.top_right": "尖角：右上",
    "inspector.dialogue-bubble-tail.thought": "内心思考云",
    "inspector.dialogue-multiple-title": "双人同屏对话 (multiple=2)",
    "inspector.dialogue-multiple-enable": "启用双角色同时发言",
    "inspector.dialogue-multiple-speaker": "第二位说话人",
    "inspector.dialogue-multiple-text": "第二段同屏台词",
    "label.new-splashscreen": "+ 开场画面",
    "project.presplash.heading": "启动预载图 (presplash.png)",
    "project.presplash.upload": "上传 presplash.png",
    "project.presplash.min_time": "最短显示时长 (秒)",
  },
  "zh-TW": {
    "character-type-bubble": "bubble（對話氣泡）",
    "character-bubble-retain": "保留畫面上的歷史氣泡 (retain=True)",
    "variable-persistent": "跨周目持久變數 (persistent.*)",
    "inspector.audio-filter": "音訊濾鏡預設",
    "inspector.audio-filter.keep": "保持目前濾鏡",
    "inspector.audio-filter.clear": "清除濾鏡（恢復原聲）",
    "inspector.audio-filter.reverb": "回憶混響 (Reverb)",
    "inspector.audio-filter.phone": "電話 / 通訊音",
    "inspector.audio-filter.muffled": "門外悶音 (Lowpass)",
    "inspector.audio-filter.underwater": "水下 / 夢境低通",
    "inspector.audio-filter.highpass": "廣播高通 (Highpass)",
    "inspector.audio-filter-replace": "立即套用於正在播放的音訊 (replace=True)",
    "inspector.dialogue-narrative.title": "NVL / 氣泡 / 雙人對話",
    "inspector.dialogue-narrative.subtitle": "Ren'Py 官方進階敘事模式",
    "inspector.dialogue-nvl-clear": "NVL 清屏 (nvl clear)",
    "inspector.dialogue-nvl-clear.none": "不清屏",
    "inspector.dialogue-nvl-clear.before": "本句前清屏 (nvl clear)",
    "inspector.dialogue-nvl-clear.after": "本句後清屏 (nvl clear)",
    "inspector.dialogue-bubble-title": "對話氣泡位置 (Speech Bubble)",
    "inspector.dialogue-bubble-enable": "在 16:9 舞台自訂氣泡座標（可直接拖曳）",
    "inspector.dialogue-bubble-tail": "氣泡尖角 / 樣式",
    "inspector.dialogue-bubble-tail.bottom_left": "尖角：左下",
    "inspector.dialogue-bubble-tail.bottom_right": "尖角：右下",
    "inspector.dialogue-bubble-tail.top_left": "尖角：左上",
    "inspector.dialogue-bubble-tail.top_right": "尖角：右上",
    "inspector.dialogue-bubble-tail.thought": "內心思考雲",
    "inspector.dialogue-multiple-title": "雙人同屏對話 (multiple=2)",
    "inspector.dialogue-multiple-enable": "啟用雙角色同時發言",
    "inspector.dialogue-multiple-speaker": "第二位說話者",
    "inspector.dialogue-multiple-text": "第二段同屏台詞",
    "label.new-splashscreen": "+ 開場畫面",
    "project.presplash.heading": "啟動預載圖 (presplash.png)",
    "project.presplash.upload": "上傳 presplash.png",
    "project.presplash.min_time": "最短顯示時長 (秒)",
  },
  ja: {
    "character-type-bubble": "bubble（吹き出し）",
    "character-bubble-retain": "前の吹き出しを画面に残す (retain=True)",
    "variable-persistent": "周回をまたぐ永続変数 (persistent.*)",
    "inspector.audio-filter": "オーディオフィルタープリセット",
    "inspector.audio-filter.keep": "現在のフィルターを維持",
    "inspector.audio-filter.clear": "フィルター解除（原音に戻す）",
    "inspector.audio-filter.reverb": "回想リバーブ (Reverb)",
    "inspector.audio-filter.phone": "電話・無線ボイス",
    "inspector.audio-filter.muffled": "扉越し・くもり音 (Lowpass)",
    "inspector.audio-filter.underwater": "水中・夢の中ローパス",
    "inspector.audio-filter.highpass": "ラジオ・ハイパス (Highpass)",
    "inspector.audio-filter-replace": "再生中の音声へ即座に適用 (replace=True)",
    "inspector.dialogue-narrative.title": "NVL / 吹き出し / 同時発話",
    "inspector.dialogue-narrative.subtitle": "Ren'Py 公式の高度な表示モード",
    "inspector.dialogue-nvl-clear": "NVL 画面クリア (nvl clear)",
    "inspector.dialogue-nvl-clear.none": "クリアなし",
    "inspector.dialogue-nvl-clear.before": "この行の前にクリア (nvl clear)",
    "inspector.dialogue-nvl-clear.after": "この行の後にクリア (nvl clear)",
    "inspector.dialogue-bubble-title": "吹き出し配置 (Speech Bubble)",
    "inspector.dialogue-bubble-enable": "16:9 ステージ上で吹き出し位置を指定（ドラッグ対応）",
    "inspector.dialogue-bubble-tail": "吹き出しのしっぽ・スタイル",
    "inspector.dialogue-bubble-tail.bottom_left": "しっぽ：左下",
    "inspector.dialogue-bubble-tail.bottom_right": "しっぽ：右下",
    "inspector.dialogue-bubble-tail.top_left": "しっぽ：左上",
    "inspector.dialogue-bubble-tail.top_right": "しっぽ：右上",
    "inspector.dialogue-bubble-tail.thought": "心の声（雲）",
    "inspector.dialogue-multiple-title": "2人同時セリフ (multiple=2)",
    "inspector.dialogue-multiple-enable": "2キャラクター同時発話を有効化",
    "inspector.dialogue-multiple-speaker": "2人目の話者",
    "inspector.dialogue-multiple-text": "2人目の同時セリフ",
    "label.new-splashscreen": "+ スプラッシュ",
    "project.presplash.heading": "起動プレスプラッシュ (presplash.png)",
    "project.presplash.upload": "presplash.png をアップロード",
    "project.presplash.min_time": "最小表示時間 (秒)",
  },
};

export function registerV09I18n() {
  window.visualEditorI18n?.registerMessages?.(V09_I18N);
}
