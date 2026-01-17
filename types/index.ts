// 文字データの型
export interface Character {
  code: string;        // Unicode (例: "U+3042")
  char: string;        // 文字そのもの (例: "あ")
  category: string;    // カテゴリ (ひらがな/カタカナ/漢字/記号等)
}

// フィードバックの型
export interface Feedback {
  charCode: string;    // 対象文字のUnicode
  char: string;        // 対象文字
  status: 'unchecked' | 'needs-fix' | 'ok';
  comment: string;
  timestamp: number;
}

// 表示設定の型
export interface ViewSettings {
  fontSize: number;
  direction: 'horizontal' | 'vertical';
  backgroundColor: 'white' | 'black' | 'gray';
  lineHeight: number;
  letterSpacing: number;
}

// サンプルテキストのプリセット
export interface SamplePreset {
  id: string;
  name: string;
  text: string;
  category: string;
}

// フォント情報
export interface FontInfo {
  name: string;
  version: string;
  path: string;
  loaded: boolean;
}