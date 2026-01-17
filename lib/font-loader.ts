import { FontInfo } from '@/types';

// フォントを読み込む
export const loadFont = async (fontPath: string, fontFamily: string): Promise<boolean> => {
  try {
    const font = new FontFace(fontFamily, `url(${fontPath})`);
    await font.load();
    document.fonts.add(font);
    return true;
  } catch (error) {
    console.error('フォントの読み込みに失敗しました:', error);
    return false;
  }
};

// フォント読み込みの進捗を監視
export const loadFontWithProgress = (
  fontPath: string,
  fontFamily: string,
  onProgress?: (progress: number) => void
): Promise<boolean> => {
  return new Promise((resolve) => {
    // プログレスのシミュレーション（実際のファイルサイズは取得できないため）
    let progress = 0;
    const interval = setInterval(() => {
      progress += 10;
      onProgress?.(Math.min(progress, 90));
      
      if (progress >= 90) {
        clearInterval(interval);
      }
    }, 200);

    loadFont(fontPath, fontFamily).then((success) => {
      clearInterval(interval);
      onProgress?.(100);
      setTimeout(() => resolve(success), 300);
    });
  });
};

// 文字セットを生成（Unicodeから）
export const generateCharacterSet = (
  ranges: Array<{ start: number; end: number; category: string }>
) => {
  const characters = [];
  
  for (const range of ranges) {
    for (let code = range.start; code <= range.end; code++) {
      characters.push({
        code: `U+${code.toString(16).toUpperCase().padStart(4, '0')}`,
        char: String.fromCharCode(code),
        category: range.category
      });
    }
  }
  
  return characters;
};

// 標準的な日本語文字セット（3000文字以上）
export const getJapaneseCharacterSet = () => {
  return generateCharacterSet([
    // ひらがな
    { start: 0x3041, end: 0x3096, category: 'ひらがな' },
    // カタカナ
    { start: 0x30A1, end: 0x30FA, category: 'カタカナ' },
    // 記号
    { start: 0x3000, end: 0x303F, category: '記号' },
    // 常用漢字（JIS第一水準）
    { start: 0x4E00, end: 0x9FFF, category: '漢字' },
    // アルファベット
    { start: 0x0041, end: 0x005A, category: '欧文' }, // A-Z
    { start: 0x0061, end: 0x007A, category: '欧文' }, // a-z
    // 数字
    { start: 0x0030, end: 0x0039, category: '数字' },
    // 全角英数
    { start: 0xFF10, end: 0xFF19, category: '全角数字' },
    { start: 0xFF21, end: 0xFF3A, category: '全角欧文' },
    { start: 0xFF41, end: 0xFF5A, category: '全角欧文' },
  ]);
};

// フォント情報を取得
export const getFontInfo = (fontPath: string): FontInfo => {
  const filename = fontPath.split('/').pop() || '';
  const [name, version] = filename.replace(/\.(woff2?|otf|ttf)$/, '').split('-v');
  
  return {
    name: name || 'Unknown Font',
    version: version || '1.0',
    path: fontPath,
    loaded: false
  };
};

// 文字が実際に描画されるかチェック
export const checkCharacterRendering = (char: string, fontFamily: string): boolean => {
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  if (!ctx) return false;

  canvas.width = 50;
  canvas.height = 50;
  
  ctx.font = `40px ${fontFamily}`;
  ctx.fillText(char, 5, 40);
  
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  
  // ピクセルが描画されているかチェック
  for (let i = 0; i < imageData.data.length; i += 4) {
    if (imageData.data[i + 3] > 0) return true; // アルファ値が0より大きい
  }
  
  return false;
};

// カスタム文字セットを読み込む
export const loadCustomCharacterSet = async (filePath: string) => {
  try {
    const response = await fetch(filePath);
    const text = await response.text();
    
    const characters = [];
    let currentCategory = '未分類';
    
    // 行ごとに処理
    const lines = text.split('\n');
    
    for (const line of lines) {
      const trimmedLine = line.trim();
      
      // カテゴリ行（[xxx]の形式）
      if (trimmedLine.startsWith('[') && trimmedLine.endsWith(']')) {
        currentCategory = trimmedLine.slice(1, -1);
      }
      // 文字行
      else if (trimmedLine.length > 0) {
        // 1文字ずつ分割
        for (const char of trimmedLine) {
          if (char.trim()) {
            const code = char.charCodeAt(0);
            characters.push({
              code: `U+${code.toString(16).toUpperCase().padStart(4, '0')}`,
              char: char,
              category: currentCategory
            });
          }
        }
      }
    }
    
    return characters;
  } catch (error) {
    console.error('文字セットの読み込みに失敗しました:', error);
    return [];
  }
};