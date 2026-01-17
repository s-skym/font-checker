'use client';

import { useState, useEffect } from 'react';
import { samplePresets, getCategories } from '@/lib/sample-texts';
import { loadFont } from '@/lib/font-loader';

export default function SamplePage() {
  const [selectedPreset, setSelectedPreset] = useState(samplePresets[0]);
  const [customText, setCustomText] = useState('');
  const [fontSize, setFontSize] = useState(48);
  const [direction, setDirection] = useState<'horizontal' | 'vertical'>('horizontal');
  const [backgroundColor, setBackgroundColor] = useState<'white' | 'black' | 'gray'>('white');
  const [lineHeight, setLineHeight] = useState(1.8);
  const [fontLoaded, setFontLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [useCustomText, setUseCustomText] = useState(false);

  const fontFamily = 'KazuhataiFont';
  const fontPath = '/fonts/TAw-kazuhataiJ3v02-Regular.otf';

  // フォント読み込み
  useEffect(() => {
    const init = async () => {
      const success = await loadFont(fontPath, fontFamily);
      setFontLoaded(success);
      setLoading(false);
    };
    init();
  }, []);

  const displayText = useCustomText ? customText : selectedPreset.text;

  const bgColors = {
    white: 'bg-white',
    black: 'bg-black',
    gray: 'bg-gray-200'
  };

  const textColors = {
    white: 'text-black',
    black: 'text-white',
    gray: 'text-black'
  };

  const categories = getCategories();

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col lg:flex-row">
      {/* サイドパネル */}
      <div className="lg:w-80 bg-white border-b lg:border-r lg:border-b-0 overflow-auto p-4 space-y-4">
        {/* テキスト選択 */}
        <div>
          <div className="flex gap-2 mb-3">
            <button
              onClick={() => setUseCustomText(false)}
              className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                !useCustomText
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              プリセット
            </button>
            <button
              onClick={() => setUseCustomText(true)}
              className={`flex-1 px-3 py-2 rounded text-sm font-medium ${
                useCustomText
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              カスタム
            </button>
          </div>

          {!useCustomText ? (
            <div className="space-y-2">
              {categories.map((category) => (
                <div key={category}>
                  <p className="text-xs font-semibold text-gray-500 mb-1">{category}</p>
                  {samplePresets
                    .filter((p) => p.category === category)
                    .map((preset) => (
                      <button
                        key={preset.id}
                        onClick={() => setSelectedPreset(preset)}
                        className={`w-full text-left px-3 py-2 rounded text-sm mb-1 ${
                          selectedPreset.id === preset.id
                            ? 'bg-blue-100 text-blue-800 font-medium'
                            : 'bg-gray-50 text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                </div>
              ))}
            </div>
          ) : (
            <textarea
              value={customText}
              onChange={(e) => setCustomText(e.target.value)}
              placeholder="自由にテキストを入力してください"
              className="w-full h-40 px-3 py-2 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500 resize-none"
            />
          )}
        </div>

        {/* 設定 */}
        <div className="space-y-4 pt-4 border-t">
          {/* フォントサイズ */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              サイズ: {fontSize}px
            </label>
            <input
              type="range"
              min="12"
              max="200"
              value={fontSize}
              onChange={(e) => setFontSize(Number(e.target.value))}
              className="w-full"
            />
          </div>

          {/* 方向 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              方向
            </label>
            <div className="flex gap-2">
              <button
                onClick={() => setDirection('horizontal')}
                className={`flex-1 px-3 py-2 rounded text-sm ${
                  direction === 'horizontal'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                横書き
              </button>
              <button
                onClick={() => setDirection('vertical')}
                className={`flex-1 px-3 py-2 rounded text-sm ${
                  direction === 'vertical'
                    ? 'bg-blue-600 text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
              >
                縦書き
              </button>
            </div>
          </div>

          {/* 背景色 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              背景色
            </label>
            <div className="flex gap-2">
              {(['white', 'black', 'gray'] as const).map((color) => (
                <button
                  key={color}
                  onClick={() => setBackgroundColor(color)}
                  className={`flex-1 px-3 py-2 rounded text-sm ${
                    backgroundColor === color
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {color === 'white' ? '白' : color === 'black' ? '黒' : '灰'}
                </button>
              ))}
            </div>
          </div>

          {/* 行間 */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              行間: {lineHeight.toFixed(1)}
            </label>
            <input
              type="range"
              min="1"
              max="3"
              step="0.1"
              value={lineHeight}
              onChange={(e) => setLineHeight(Number(e.target.value))}
              className="w-full"
            />
          </div>
        </div>
      </div>

      {/* プレビューエリア */}
      <div className="flex-1 overflow-auto p-8">
        <div
          className={`
            ${bgColors[backgroundColor]}
            ${textColors[backgroundColor]}
            min-h-full p-8 rounded-lg shadow-lg
            ${direction === 'vertical' ? 'writing-mode-vertical-rl' : ''}
          `}
          style={{
            fontFamily: fontLoaded ? fontFamily : 'sans-serif',
            fontSize: `${fontSize}px`,
            lineHeight,
            whiteSpace: 'pre-wrap',
            writingMode: direction === 'vertical' ? 'vertical-rl' : 'horizontal-tb',
          }}
        >
          {displayText || 'テキストを入力してください'}
        </div>
      </div>
    </div>
  );
}