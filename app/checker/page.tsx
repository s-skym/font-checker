'use client';

import { useState, useEffect } from 'react';
import CharacterGrid from '@/components/CharacterGrid';
import CharacterModal from '@/components/CharacterModal';
import { Character } from '@/types';
import { loadFont, loadCustomCharacterSet } from '@/lib/font-loader';
import { saveFeedback } from '@/lib/feedback-storage';

export default function CheckerPage() {
  const [characters, setCharacters] = useState<Character[]>([]);
  const [selectedCharacter, setSelectedCharacter] = useState<Character | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number>(-1);
  const [fontLoaded, setFontLoaded] = useState(false);
  const [loading, setLoading] = useState(true);
  const [gridSize, setGridSize] = useState<'small' | 'medium' | 'large'>('medium');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedCharacters, setSelectedCharacters] = useState<Set<string>>(new Set());
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);

  const fontFamily = 'KazuhataiFont';
  const fontPath = '/fonts/TAw-kazuhataiJ3v02-Regular.otf';

  // フォントと文字セットの読み込み
  useEffect(() => {
    const init = async () => {
      setLoading(true);
      
      // フォント読み込み
      const success = await loadFont(fontPath, fontFamily);
      setFontLoaded(success);
      
      // カスタム文字セット読み込み
      const charSet = await loadCustomCharacterSet('/character-set.txt');
      setCharacters(charSet);
      
      setLoading(false);
    };

    init();
  }, []);

  // 文字をクリックしたときの処理
  const handleCharacterClick = (character: Character) => {
    const index = filteredCharacters.findIndex(c => c.code === character.code);
    setSelectedCharacter(character);
    setSelectedIndex(index);
  };

  // 次の文字へ
  const handleNext = () => {
    if (selectedIndex < filteredCharacters.length - 1) {
      const nextChar = filteredCharacters[selectedIndex + 1];
      setSelectedCharacter(nextChar);
      setSelectedIndex(selectedIndex + 1);
    }
  };

  // 前の文字へ
  const handlePrev = () => {
    if (selectedIndex > 0) {
      const prevChar = filteredCharacters[selectedIndex - 1];
      setSelectedCharacter(prevChar);
      setSelectedIndex(selectedIndex - 1);
    }
  };

  // 複数選択のトグル
  const toggleCharacterSelection = (charCode: string) => {
    const newSelected = new Set(selectedCharacters);
    if (newSelected.has(charCode)) {
      newSelected.delete(charCode);
    } else {
      newSelected.add(charCode);
    }
    setSelectedCharacters(newSelected);
  };

  // 選択した文字にステータスを一括適用
  const applyBulkStatus = (status: 'unchecked' | 'needs-fix' | 'ok') => {
    selectedCharacters.forEach(charCode => {
      const character = characters.find(c => c.code === charCode);
      if (character) {
        const feedback = {
          charCode: character.code,
          char: character.char,
          status,
          comment: '',
          timestamp: Date.now()
        };
        saveFeedback(feedback);
      }
    });
    setSelectedCharacters(new Set());
    // 画面を更新するため強制的に再レンダリング
    setCharacters([...characters]);
  };

  // 全選択解除
  const clearSelection = () => {
    setSelectedCharacters(new Set());
  };

  // カテゴリでフィルタリング
  const filteredCharacters = filterCategory === 'all'
    ? characters
    : characters.filter(c => c.category === filterCategory);

  // カテゴリ一覧を取得
  const categories = ['all', ...Array.from(new Set(characters.map(c => c.category)))];

  if (loading) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">フォントを読み込んでいます...</p>
        </div>
      </div>
    );
  }

  if (!fontLoaded) {
    return (
      <div className="h-screen flex items-center justify-center">
        <div className="text-center bg-red-50 border border-red-200 rounded-lg p-8">
          <p className="text-red-700 font-medium mb-2">フォントの読み込みに失敗しました</p>
          <p className="text-red-600 text-sm">
            フォントファイルが正しく配置されているか確認してください
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* コントロールパネル */}
      <div className="bg-white border-b p-4 space-y-4">
        {/* 複数選択モード */}
        <div className="flex items-center justify-between flex-wrap gap-4">
          <button
            onClick={() => {
              setIsMultiSelectMode(!isMultiSelectMode);
              if (isMultiSelectMode) {
                clearSelection();
              }
            }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              isMultiSelectMode
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {isMultiSelectMode ? '✓ 複数選択中' : '複数選択モード'}
          </button>
          
          {isMultiSelectMode && selectedCharacters.size > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600">
                {selectedCharacters.size}件選択中
              </span>
              <button
                onClick={() => applyBulkStatus('needs-fix')}
                className="px-3 py-1 bg-red-100 text-red-800 rounded text-sm hover:bg-red-200"
              >
                要修正
              </button>
              <button
                onClick={() => applyBulkStatus('ok')}
                className="px-3 py-1 bg-green-100 text-green-800 rounded text-sm hover:bg-green-200"
              >
                OK
              </button>
              <button
                onClick={() => applyBulkStatus('unchecked')}
                className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded text-sm hover:bg-yellow-200"
              >
                未確認
              </button>
              <button
                onClick={clearSelection}
                className="px-3 py-1 bg-gray-100 text-gray-700 rounded text-sm hover:bg-gray-200"
              >
                クリア
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-4">
          {/* グリッドサイズ */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">サイズ:</label>
            <div className="flex gap-1">
              {(['small', 'medium', 'large'] as const).map((size) => (
                <button
                  key={size}
                  onClick={() => setGridSize(size)}
                  className={`px-3 py-1 rounded text-sm ${
                    gridSize === size
                      ? 'bg-blue-600 text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {size === 'small' ? '小' : size === 'medium' ? '中' : '大'}
                </button>
              ))}
            </div>
          </div>

          {/* カテゴリフィルター */}
          <div className="flex items-center gap-2">
            <label className="text-sm font-medium text-gray-700">カテゴリ:</label>
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className="px-3 py-1 border border-gray-300 rounded text-sm focus:ring-2 focus:ring-blue-500"
            >
              <option value="all">すべて ({characters.length})</option>
              {categories.filter(c => c !== 'all').map((category) => {
                const count = characters.filter(ch => ch.category === category).length;
                return (
                  <option key={category} value={category}>
                    {category} ({count})
                  </option>
                );
              })}
            </select>
          </div>

          {/* 文字数表示 */}
          <div className="ml-auto text-sm text-gray-600">
            表示中: {filteredCharacters.length} 文字
          </div>
        </div>
      </div>

      {/* 文字グリッド */}
      <div className="flex-1 overflow-hidden">
        <CharacterGrid
          characters={filteredCharacters}
          fontFamily={fontFamily}
          onCharacterClick={(char) => {
            if (isMultiSelectMode) {
              toggleCharacterSelection(char.code);
            } else {
              handleCharacterClick(char);
            }
          }}
          gridSize={gridSize}
          selectedCharacters={selectedCharacters}
          isMultiSelectMode={isMultiSelectMode}
        />
      </div>

      {/* 文字詳細モーダル */}
      {selectedCharacter && !isMultiSelectMode && (
        <CharacterModal
          character={selectedCharacter}
          fontFamily={fontFamily}
          onClose={() => setSelectedCharacter(null)}
          onNext={selectedIndex < filteredCharacters.length - 1 ? handleNext : undefined}
          onPrev={selectedIndex > 0 ? handlePrev : undefined}
        />
      )}
    </div>
  );
}