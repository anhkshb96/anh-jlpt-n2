import { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { ReadingItem, ReadingResult } from '../types/reading';
import { validateReadingItem, assertReadingItem } from '../utils/validation';
import { loadResultForItem, loadCustomItems } from '../utils/storage';
import ResultSummary from '../components/ResultSummary';
import ReviewPanel from '../components/ReviewPanel';

export default function ResultPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const location = useLocation();

  const [item, setItem] = useState<ReadingItem | null>(null);
  const [result, setResult] = useState<ReadingResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  useEffect(() => {
    if (!id) {
      setError('Không tìm thấy đề bài.');
      setLoading(false);
      return;
    }

    let cancelled = false;

    async function load() {
      try {
        // Kiểm tra localStorage trước (custom items)
        const customItems = loadCustomItems();
        const customItem = customItems.find((c) => c.id === id);

        let raw: unknown;
        if (customItem) {
          raw = customItem;
        } else {
          const res = await fetch(`/data/${encodeURIComponent(id!)}.json`);
          if (!res.ok) throw new Error(`Không tải được đề bài (${res.status})`);
          raw = await res.json();
        }

        const { valid, errors } = validateReadingItem(raw);
        if (!valid) throw new Error(`Dữ liệu không hợp lệ: ${errors.join('; ')}`);

        if (!cancelled) {
          setItem(assertReadingItem(raw));

          // Get result from location state (passed during navigation) or from localStorage
          const stateResult = (location.state as { result?: ReadingResult } | null)?.result;
          const storedResult = id ? loadResultForItem(id) : null;
          const finalResult = stateResult ?? storedResult;

          if (!finalResult) {
            setError('Không tìm thấy kết quả bài làm. Vui lòng làm lại bài này.');
          } else {
            setResult(finalResult);
          }
          setLoading(false);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : 'Lỗi không xác định');
          setLoading(false);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id, location.state]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Đang tải kết quả...</p>
        </div>
      </div>
    );
  }

  if (error || !item || !result) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">Không thể hiển thị kết quả</h2>
          <p className="text-sm text-gray-600 mb-6">{error}</p>
          <button
            onClick={() => navigate('/')}
            className="bg-indigo-600 text-white px-6 py-2.5 rounded-lg font-medium hover:bg-indigo-700 transition-colors"
          >
            Quay về trang chủ
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-2xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between">
            <button
              onClick={() => navigate('/')}
              className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 transition-colors"
            >
              ← Trang chủ
            </button>
            <h1 className="text-sm font-semibold text-gray-700">Kết quả & Đáp án</h1>
            <button
              onClick={() => navigate(`/practice/${id}`)}
              className="text-sm text-indigo-600 hover:text-indigo-800 font-medium transition-colors"
            >
              Làm lại
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6 space-y-4">
        <ResultSummary result={result} item={item} />
        <ReviewPanel result={result} item={item} />

        {/* Bottom navigation */}
        <div className="flex gap-3 pt-2 pb-8">
          <button
            onClick={() => navigate(`/practice/${id}`)}
            className="flex-1 py-3 border border-indigo-300 text-indigo-700 rounded-xl font-semibold hover:bg-indigo-50 transition-colors text-sm"
          >
            Làm lại bài này
          </button>
          <button
            onClick={() => navigate('/')}
            className="flex-1 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl font-semibold transition-colors text-sm"
          >
            Bài tiếp theo
          </button>
        </div>
      </main>
    </div>
  );
}
