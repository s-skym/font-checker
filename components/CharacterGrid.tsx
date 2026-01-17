'use client';

import { Character, Feedback } from '@/types';
import { useState, useEffect, useRef } from 'react';
import { getFeedbackByChar } from '@/lib/feedback-storage';

interface CharacterGridProps {
  characters: Character[];
  fontFamily: string;
  onCharacterClick: (character: Character) => void;
  gridSize?: 'small' | 'medium' | 'large';
  selectedCharacters?: Set<string>;
  isMultiSelectMode?: boolean;
}

export default function CharacterGrid({
  characters,
  fontFamily,
  onCharacterClick,
  gridSize = 'medium',
  selectedCharacters = new Set(),
  isMultiSelectMode = false
}: CharacterGridProps) {
  const [feedbackMap, setFeedbackMap] = useState<Map<string, Feedback>>(new Map());
  const containerRef = useRef<HTMLDivElement>(null);

  // グリッドサイズに応じたスタイル
  const sizeClasses = {
    small: 'text-4xl w-14 h-14 sm:w-16 sm:h-16',
    medium: 'text-6xl w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24',
    large: 'text-8xl w-20 h-20 sm:w-24 sm:h-24 md:w-32 md:h-32'
  };

  // フィードバック情報の読み込み
  useEffect(() => {
    const map = new Map<string, Feedback>();
    characters.forEach(char => {
      const feedback = getFeedbackByChar(char.code);
      if (feedback) {
        map.set(char.code, feedback);
      }
    });
    setFeedbackMap(map);
  }, [characters]);

  // すべての文字を表示（仮想スクロール無効化）
  const visibleCharacters = characters;

  // ステータスに応じた背景色
  const getStatusColor = (feedback?: Feedback) => {
    if (!feedback) return 'bg-white hover:bg-blue-50';
    switch (feedback.status) {
      case 'needs-fix':
        return 'bg-red-100 hover:bg-red-200';
      case 'ok':
        return 'bg-green-100 hover:bg-green-200';
      default:
        return 'bg-yellow-100 hover:bg-yellow-200';
    }
  };

  // ステータスアイコン
  const getStatusIcon = (feedback?: Feedback) => {
    if (!feedback) return null;
    switch (feedback.status) {
      case 'needs-fix':
        return <span className="absolute top-0 right-0 text-red-600 text-lg">⚠️</span>;
      case 'ok':
        return <span className="absolute top-0 right-0 text-green-600 text-lg">✓</span>;
      case 'unchecked':
        return <span className="absolute top-0 right-0 text-yellow-600 text-lg">?</span>;
      default:
        return null;
    }
  };

  return (
    <div ref={containerRef} className="h-full overflow-auto">
      <div 
        className="grid gap-2 sm:gap-3 md:gap-4 p-4"
        style={{
          gridTemplateColumns: `repeat(auto-fit, minmax(${
            gridSize === 'small' ? '60px' : 
            gridSize === 'medium' ? '90px' : 
            '120px'
          }, 1fr))`,
        }}
      >
        {visibleCharacters.map((character) => {
          const feedback = feedbackMap.get(character.code);
          const isSelected = selectedCharacters.has(character.code);
          
          return (
            <button
              key={character.code}
              onClick={() => onCharacterClick(character)}
              className={`
                ${sizeClasses[gridSize]}
                ${isSelected ? 'ring-4 ring-blue-500' : ''}
                ${getStatusColor(feedback)}
                relative
                border-2 border-gray-200
                rounded-lg
                flex items-center justify-center
                transition-all duration-200
                cursor-pointer
                active:scale-95
                group
              `}
              style={{ fontFamily }}
            >
              {character.char}
              {getStatusIcon(feedback)}
              
              {/* 複数選択時のチェックマーク */}
              {isMultiSelectMode && isSelected && (
                <span className="absolute top-1 left-1 bg-blue-600 text-white rounded-full w-6 h-6 flex items-center justify-center text-sm">
                  ✓
                </span>
              )}
              
              <span className="
                absolute bottom-0 left-0 right-0
                text-xs text-gray-500 bg-white bg-opacity-90
                opacity-0 group-hover:opacity-100
                transition-opacity
                py-1
                rounded-b-lg
              ">
                {character.code}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}