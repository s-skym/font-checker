'use client';

import { Character, Feedback } from '@/types';
import { useState, useEffect } from 'react';
import { saveFeedback, getFeedbackByChar } from '@/lib/feedback-storage';

interface CharacterModalProps {
  character: Character | null;
  fontFamily: string;
  onClose: () => void;
  onNext?: () => void;
  onPrev?: () => void;
}

export default function CharacterModal({
  character,
  fontFamily,
  onClose,
  onNext,
  onPrev
}: CharacterModalProps) {
  const [status, setStatus] = useState<Feedback['status']>('unchecked');
  const [comment, setComment] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  // 文字が変わったらフィードバックを読み込む
  useEffect(() => {
    if (!character) return;
    
    const feedback = getFeedbackByChar(character.code);
    if (feedback) {
      setStatus(feedback.status);
      setComment(feedback.comment);
    } else {
      setStatus('unchecked');
      setComment('');
    }
    setIsSaved(false);
  }, [character]);

  // キーボードショートカット
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && onPrev) onPrev();
      if (e.key === 'ArrowRight' && onNext) onNext();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose, onNext, onPrev]);

  if (!character) return null;

  const handleSave = () => {
    const feedback: Feedback = {
      charCode: character.code,
      char: character.char,
      status,
      comment,
      timestamp: Date.now()
    };
    
    saveFeedback(feedback);
    setIsSaved(true);
    
    setTimeout(() => {
      setIsSaved(false);
    }, 2000);
  };

  const statusOptions: Array<{ value: Feedback['status']; label: string; color: string }> = [
    { value: 'unchecked', label: '未確認', color: 'bg-yellow-100 text-yellow-800' },
    { value: 'needs-fix', label: '要修正', color: 'bg-red-100 text-red-800' },
    { value: 'ok', label: 'OK', color: 'bg-green-100 text-green-800' }
  ];

  return (
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div 
        className="bg-white rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* ヘッダー */}
        <div className="flex items-center justify-between p-6 border-b sticky top-0 bg-white">
          <h2 className="text-xl font-bold">文字詳細</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 text-2xl"
          >
            ×
          </button>
        </div>

        {/* 文字表示 */}
        <div className="p-8 flex flex-col items-center">
          <div 
            className="text-9xl mb-4 p-8 border-2 border-gray-200 rounded-lg bg-gray-50"
            style={{ fontFamily }}
          >
            {character.char}
          </div>
          <div className="text-sm text-gray-500 space-y-1 text-center">
            <p>Unicode: {character.code}</p>
            <p>カテゴリ: {character.category}</p>
          </div>
        </div>

        {/* ナビゲーション */}
        <div className="flex items-center justify-center gap-4 px-8 pb-6">
          <button
            onClick={onPrev}
            disabled={!onPrev}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg"
          >
            ← 前の文字
          </button>
          <button
            onClick={onNext}
            disabled={!onNext}
            className="px-4 py-2 bg-gray-100 hover:bg-gray-200 disabled:opacity-30 disabled:cursor-not-allowed rounded-lg"
          >
            次の文字 →
          </button>
        </div>

        {/* フィードバックフォーム */}
        <div className="px-8 pb-8 space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              ステータス
            </label>
            <div className="flex gap-2 flex-wrap">
              {statusOptions.map((option) => (
                <button
                  key={option.value}
                  onClick={() => setStatus(option.value)}
                  className={`
                    px-4 py-2 rounded-lg font-medium transition-all
                    ${status === option.value 
                      ? `${option.color} ring-2 ring-offset-2 ring-blue-500` 
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }
                  `}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              コメント
            </label>
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="修正内容や気になる点を記入してください"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              rows={4}
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={handleSave}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 rounded-lg transition-colors"
            >
              {isSaved ? '✓ 保存しました' : '保存'}
            </button>
            <button
              onClick={() => {
                handleSave();
                onNext?.();
              }}
              disabled={!onNext}
              className="flex-1 bg-green-600 hover:bg-green-700 text-white font-medium py-3 rounded-lg transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
            >
              保存して次へ →
            </button>
          </div>
        </div>

        {/* キーボードショートカット表示 */}
        <div className="px-8 pb-6 text-xs text-gray-400 text-center">
          <p>← → : 前後の文字へ移動 | Esc : 閉じる</p>
        </div>
      </div>
    </div>
  );
}