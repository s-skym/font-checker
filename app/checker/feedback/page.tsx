'use client';

import { useState, useEffect } from 'react';
import { Feedback } from '@/types';
import { loadFont } from '@/lib/font-loader';
import { 
  getAllFeedback, 
  getFeedbackByStatus, 
  deleteFeedback,
  downloadFeedbackCSV,
  getFeedbackStats,
  clearAllFeedback
} from '@/lib/feedback-storage';

export default function FeedbackPage() {
  const [feedbacks, setFeedbacks] = useState<Feedback[]>([]);
  const [filterStatus, setFilterStatus] = useState<'all' | Feedback['status']>('all');
  const [stats, setStats] = useState({ total: 0, unchecked: 0, needsFix: 0, ok: 0 });
  const [fontLoaded, setFontLoaded] = useState(false);

  const fontFamily = 'KazuhataiFont';
  const fontPath = '/fonts/TAw-kazuhataiJ3v02-Regular.otf';

  // フィードバックを読み込む
  const loadFeedbacks = () => {
    const allFeedbacks = getAllFeedback();
    setFeedbacks(allFeedbacks);
    setStats(getFeedbackStats());
  };

  useEffect(() => {
  loadFeedbacks();
  
  // フォント読み込み
  loadFont(fontPath, fontFamily).then((success) => {
    setFontLoaded(success);
  });
}, []);

  // フィルタリングされたフィードバック
  const filteredFeedbacks = filterStatus === 'all'
    ? feedbacks
    : getFeedbackByStatus(filterStatus);

  // フィードバック削除
  const handleDelete = (charCode: string) => {
    if (confirm('このフィードバックを削除しますか？')) {
      deleteFeedback(charCode);
      loadFeedbacks();
    }
  };

  // 全クリア
  const handleClearAll = () => {
    if (confirm('すべてのフィードバックを削除しますか？この操作は取り消せません。')) {
      clearAllFeedback();
      loadFeedbacks();
    }
  };

  // ステータス表示
  const getStatusBadge = (status: Feedback['status']) => {
    const badges = {
      'unchecked': { bg: 'bg-yellow-100', text: 'text-yellow-800', label: '未確認' },
      'needs-fix': { bg: 'bg-red-100', text: 'text-red-800', label: '要修正' },
      'ok': { bg: 'bg-green-100', text: 'text-green-800', label: 'OK' }
    };
    const badge = badges[status];
    return (
      <span className={`${badge.bg} ${badge.text} px-3 py-1 rounded-full text-sm font-medium`}>
        {badge.label}
      </span>
    );
  };

  return (
    <div className="h-[calc(100vh-4rem)] flex flex-col">
      {/* ヘッダー */}
      <div className="bg-white border-b p-4">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-xl font-bold text-gray-800">フィードバック一覧</h2>
            <p className="text-sm text-gray-600 mt-1">
              合計 {stats.total} 件のフィードバック
            </p>
          </div>
          
          <div className="flex gap-2">
            <button
              onClick={downloadFeedbackCSV}
              disabled={feedbacks.length === 0}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium transition-colors"
            >
              📥 CSV出力
            </button>
            <button
              onClick={handleClearAll}
              disabled={feedbacks.length === 0}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 disabled:bg-gray-300 text-white rounded-lg text-sm font-medium transition-colors"
            >
              🗑️ 全削除
            </button>
          </div>
        </div>

        {/* 統計情報 */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mt-4">
          <div className="bg-gray-50 rounded-lg p-3">
            <p className="text-xs text-gray-600">合計</p>
            <p className="text-2xl font-bold text-gray-800">{stats.total}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-3">
            <p className="text-xs text-yellow-700">未確認</p>
            <p className="text-2xl font-bold text-yellow-800">{stats.unchecked}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-3">
            <p className="text-xs text-red-700">要修正</p>
            <p className="text-2xl font-bold text-red-800">{stats.needsFix}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-3">
            <p className="text-xs text-green-700">OK</p>
            <p className="text-2xl font-bold text-green-800">{stats.ok}</p>
          </div>
        </div>

        {/* フィルター */}
        <div className="flex gap-2 mt-4">
          <button
            onClick={() => setFilterStatus('all')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'all'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            すべて ({stats.total})
          </button>
          <button
            onClick={() => setFilterStatus('unchecked')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'unchecked'
                ? 'bg-yellow-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            未確認 ({stats.unchecked})
          </button>
          <button
            onClick={() => setFilterStatus('needs-fix')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'needs-fix'
                ? 'bg-red-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            要修正 ({stats.needsFix})
          </button>
          <button
            onClick={() => setFilterStatus('ok')}
            className={`px-4 py-2 rounded-lg text-sm font-medium ${
              filterStatus === 'ok'
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            OK ({stats.ok})
          </button>
        </div>
      </div>

      {/* フィードバックリスト */}
      <div className="flex-1 overflow-auto p-4">
        {filteredFeedbacks.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-500">フィードバックがありません</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredFeedbacks.map((feedback) => (
              <div
                key={feedback.charCode}
                className="bg-white border rounded-lg p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  {/* 文字表示 */}
<div 
  className="text-5xl font-bold text-gray-800 w-20 h-20 flex items-center justify-center bg-gray-50 rounded-lg"
  style={{ fontFamily: fontLoaded ? fontFamily : 'sans-serif' }}
>
  {feedback.char}
</div>

                  {/* 詳細 */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-mono text-sm text-gray-500">
                        {feedback.charCode}
                      </span>
                      {getStatusBadge(feedback.status)}
                      <span className="text-xs text-gray-400 ml-auto">
                        {new Date(feedback.timestamp).toLocaleString('ja-JP')}
                      </span>
                    </div>
                    
                    {feedback.comment && (
                      <p className="text-gray-700 bg-gray-50 p-3 rounded mt-2">
                        {feedback.comment}
                      </p>
                    )}
                  </div>

                  {/* 削除ボタン */}
                  <button
                    onClick={() => handleDelete(feedback.charCode)}
                    className="text-gray-400 hover:text-red-600 transition-colors"
                    title="削除"
                  >
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}