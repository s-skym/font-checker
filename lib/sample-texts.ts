import { SamplePreset } from '@/types';

export const samplePresets: SamplePreset[] = [
  {
    id: 'newyear',
    name: '年賀状定型文',
    category: '定型文',
    text: `謹賀新年
本年もよろしくお願い申し上げます
皆様のご健康とご多幸を心よりお祈り申し上げます`
  },
  {
    id: 'catchcopy1',
    name: '和風キャッチコピー1',
    category: 'キャッチコピー',
    text: '日本の美しさを、文字に込めて'
  },
  {
    id: 'catchcopy2',
    name: '和風キャッチコピー2',
    category: 'キャッチコピー',
    text: '伝統と革新が織りなす書の世界'
  },
  {
    id: 'vertical1',
    name: '縦書き文章例1',
    category: '縦書き',
    text: '春はあけぼの\nやうやう白くなりゆく山ぎは\nすこしあかりて\nむらさきだちたる雲のほそくたなびきたる'
  },
  {
    id: 'vertical2',
    name: '縦書き文章例2',
    category: '縦書き',
    text: '祇園精舎の鐘の声\n諸行無常の響きあり\n沙羅双樹の花の色\n盛者必衰の理をあらはす'
  },
  {
    id: 'alphabet',
    name: '欧文',
    category: '欧文',
    text: `ABCDEFGHIJKLMNOPQRSTUVWXYZ
abcdefghijklmnopqrstuvwxyz
0123456789
!?.,;:'"()-–—`
  },
  {
    id: 'mixed1',
    name: '混植テスト1',
    category: '混植',
    text: '2024年 令和6年 新春セール開催中！'
  },
  {
    id: 'mixed2',
    name: '混植テスト2',
    category: '混植',
    text: '¥1,980(税込) ※送料無料 TEL: 0120-123-456'
  },
  {
    id: 'complex',
    name: '複雑な漢字',
    category: '漢字テスト',
    text: '鬱 薔薇 憂鬱 躊躇 醤油 麒麟 葡萄 檸檬 林檎'
  },
  {
    id: 'hiragana',
    name: 'ひらがな50音',
    category: '基本',
    text: `あいうえお かきくけこ さしすせそ たちつてと なにぬねの
はひふへほ まみむめも やゆよ らりるれろ わをん
がぎぐげご ざじずぜぞ だぢづでど ばびぶべぼ ぱぴぷぺぽ`
  },
  {
    id: 'katakana',
    name: 'カタカナ50音',
    category: '基本',
    text: `アイウエオ カキクケコ サシスセソ タチツテト ナニヌネノ
ハヒフヘホ マミムメモ ヤユヨ ラリルレロ ワヲン
ガギグゲゴ ザジズゼゾ ダヂヅデド バビブベボ パピプペポ`
  }
];

// カテゴリ一覧を取得
export const getCategories = (): string[] => {
  return Array.from(new Set(samplePresets.map(p => p.category)));
};

// カテゴリでフィルタリング
export const getPresetsByCategory = (category: string): SamplePreset[] => {
  return samplePresets.filter(p => p.category === category);
};

// IDでプリセットを取得
export const getPresetById = (id: string): SamplePreset | undefined => {
  return samplePresets.find(p => p.id === id);
};