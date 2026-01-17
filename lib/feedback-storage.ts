import { Feedback } from '@/types';

const STORAGE_KEY = 'font-checker-feedback';
const SETTINGS_KEY = 'font-checker-settings';

// フィードバックの保存
export const saveFeedback = (feedback: Feedback): void => {
  const feedbacks = getAllFeedback();
  const index = feedbacks.findIndex(f => f.charCode === feedback.charCode);
  
  if (index >= 0) {
    feedbacks[index] = feedback;
  } else {
    feedbacks.push(feedback);
  }
  
  localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbacks));
};

// 全フィードバックの取得
export const getAllFeedback = (): Feedback[] => {
  if (typeof window === 'undefined') return [];
  
  const data = localStorage.getItem(STORAGE_KEY);
  if (!data) return [];
  
  try {
    return JSON.parse(data);
  } catch {
    return [];
  }
};

// 特定文字のフィードバック取得
export const getFeedbackByChar = (charCode: string): Feedback | undefined => {
  const feedbacks = getAllFeedback();
  return feedbacks.find(f => f.charCode === charCode);
};

// ステータスでフィルタリング
export const getFeedbackByStatus = (status: Feedback['status']): Feedback[] => {
  return getAllFeedback().filter(f => f.status === status);
};

// フィードバックの削除
export const deleteFeedback = (charCode: string): void => {
  const feedbacks = getAllFeedback().filter(f => f.charCode !== charCode);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(feedbacks));
};

// 全フィードバックのクリア
export const clearAllFeedback = (): void => {
  localStorage.removeItem(STORAGE_KEY);
};

// CSV出力用のデータ生成
export const exportFeedbackAsCSV = (): string => {
  const feedbacks = getAllFeedback();
  const headers = ['文字コード', '文字', 'ステータス', 'コメント', '日時'];
  
  const rows = feedbacks.map(f => [
    f.charCode,
    f.char,
    f.status === 'unchecked' ? '未確認' : f.status === 'needs-fix' ? '要修正' : 'OK',
    f.comment,
    new Date(f.timestamp).toLocaleString('ja-JP')
  ]);
  
  const csv = [headers, ...rows]
    .map(row => row.map(cell => `"${cell}"`).join(','))
    .join('\n');
  
  return '\uFEFF' + csv; // BOM付きでExcelで正しく開ける
};

// CSVダウンロード
export const downloadFeedbackCSV = (): void => {
  const csv = exportFeedbackAsCSV();
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', `font-feedback-${Date.now()}.csv`);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// 設定の保存
export const saveSettings = (settings: any): void => {
  localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
};

// 設定の取得
export const getSettings = (): any => {
  if (typeof window === 'undefined') return null;
  
  const data = localStorage.getItem(SETTINGS_KEY);
  if (!data) return null;
  
  try {
    return JSON.parse(data);
  } catch {
    return null;
  }
};

// 統計情報の取得
export const getFeedbackStats = () => {
  const feedbacks = getAllFeedback();
  return {
    total: feedbacks.length,
    unchecked: feedbacks.filter(f => f.status === 'unchecked').length,
    needsFix: feedbacks.filter(f => f.status === 'needs-fix').length,
    ok: feedbacks.filter(f => f.status === 'ok').length
  };
};