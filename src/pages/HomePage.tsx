import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ReadingItem, PassageType } from '../types/reading';
import { validateReadingItem, assertReadingItem } from '../utils/validation';
import { loadResultForItem, loadCustomItems, deleteCustomItem } from '../utils/storage';
import { calculateScore } from '../utils/scoring';
import UploadModal from '../components/UploadModal';

// Fallback nếu manifest.json không tồn tại
const FALLBACK_FILES = [
  'n2-set-001.json',
  'n2-set-002.json',
  'n2-set-003.json',
  'n2-set-004.json',
  'n2-set-005.json',
  'n2-set-006.json',
];

const typeLabels: Record<PassageType, string> = {
  short: '短文読解',
  medium: '中文読解',
  long: '長文読解',
  integrated: '統合理解',
  'info-search': '情報検索',
};

const typeBadgeColors: Record<PassageType, string> = {
  short: 'bg-blue-100 text-blue-800',
  medium: 'bg-green-100 text-green-800',
  long: 'bg-purple-100 text-purple-800',
  integrated: 'bg-orange-100 text-orange-800',
  'info-search': 'bg-teal-100 text-teal-800',
};

function formatTimeSec(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  if (s === 0) return `${m} phút`;
  return `${m} phút ${s} giây`;
}

interface LoadedItem {
  item: ReadingItem;
  error: null;
  custom: boolean;
}

interface ErrorItem {
  id: string;
  error: string;
  item: null;
  custom: boolean;
}

type CardData = LoadedItem | ErrorItem;

export default function HomePage() {
  const navigate = useNavigate();
  const [builtinCards, setBuiltinCards] = useState<CardData[]>([]);
  const [customCards, setCustomCards] = useState<LoadedItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [deleteConfirmId, setDeleteConfirmId] = useState<string | null>(null);

  // Load built-in sets from /data/
  useEffect(() => {
    let cancelled = false;

    async function loadAll() {
      // Đọc danh sách file từ manifest.json; fallback về FALLBACK_FILES nếu lỗi
      let fileList: string[] = FALLBACK_FILES;
      try {
        const mRes = await fetch('/data/manifest.json');
        if (mRes.ok) {
          const manifest: unknown = await mRes.json();
          if (Array.isArray(manifest) && manifest.every((f) => typeof f === 'string')) {
            fileList = manifest as string[];
          }
        }
      } catch {
        // dùng FALLBACK_FILES
      }

      const results: CardData[] = [];
      for (const file of fileList) {
        try {
          const res = await fetch(`/data/${file}`);
          if (!res.ok) {
            results.push({ id: file, error: `Không tải được file: ${file} (${res.status})`, item: null, custom: false });
            continue;
          }
          const raw: unknown = await res.json();
          const { valid, errors } = validateReadingItem(raw);
          if (!valid) {
            results.push({ id: file, error: `Dữ liệu không hợp lệ: ${errors.join('; ')}`, item: null, custom: false });
            continue;
          }
          results.push({ item: assertReadingItem(raw), error: null, custom: false });
        } catch (err) {
          results.push({
            id: file,
            error: `Lỗi khi tải ${file}: ${err instanceof Error ? err.message : 'Lỗi không xác định'}`,
            item: null,
            custom: false,
          });
        }
      }
      if (!cancelled) {
        setBuiltinCards(results);
        setLoading(false);
      }
    }

    loadAll();
    return () => { cancelled = true; };
  }, []);

  // Load custom items from localStorage
  useEffect(() => {
    refreshCustomCards();
  }, []);

  function refreshCustomCards() {
    const items = loadCustomItems();
    setCustomCards(items.map((item) => ({ item, error: null, custom: true })));
  }

  function handleAdded(item: ReadingItem) {
    setCustomCards((prev) => {
      const filtered = prev.filter((c) => c.item.id !== item.id);
      return [...filtered, { item, error: null, custom: true }];
    });
  }

  function handleDeleteConfirm(id: string) {
    deleteCustomItem(id);
    setCustomCards((prev) => prev.filter((c) => c.item.id !== id));
    setDeleteConfirmId(null);
  }

  const allCards: CardData[] = [...builtinCards, ...customCards];
  const allIds = allCards.filter((c) => c.item !== null).map((c) => c.item!.id);
  const totalValid = allCards.filter((c) => c.item !== null).length;

  function renderCard(card: CardData, i: number) {
    if (card.error !== null) {
      return (
        <div key={i} className="card border-red-200 bg-red-50">
          <p className="text-sm text-red-600 font-medium">⚠ {card.error}</p>
        </div>
      );
    }

    const { item, custom } = card;
    const prevResult = loadResultForItem(item.id);
    const prevScore = prevResult ? calculateScore(prevResult.results) : null;

    return (
      <div key={item.id} className="card hover:shadow-md transition-shadow fade-in">
        {/* Top row: type badge + time + custom badge */}
        <div className="flex items-center justify-between mb-2 gap-2 flex-wrap">
          <div className="flex items-center gap-2">
            <span className={`badge ${typeBadgeColors[item.type]}`}>
              {typeLabels[item.type]}
            </span>
            {custom && (
              <span className="badge bg-amber-100 text-amber-700">
                Tùy chỉnh
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-gray-500 flex items-center gap-1">
              ⏱ {formatTimeSec(item.recommendedTimeSec)}
            </span>
            {custom && (
              <button
                onClick={() => setDeleteConfirmId(item.id)}
                className="text-gray-300 hover:text-red-500 transition-colors text-base leading-none"
                title="Xóa bài này"
              >
                🗑
              </button>
            )}
          </div>
        </div>

        {/* Confirm delete inline */}
        {deleteConfirmId === item.id && (
          <div className="mb-3 bg-red-50 border border-red-200 rounded-lg px-3 py-2 flex items-center justify-between gap-2">
            <p className="text-xs text-red-700 font-medium">Xóa bài "{item.title}"?</p>
            <div className="flex gap-2">
              <button
                onClick={() => handleDeleteConfirm(item.id)}
                className="text-xs bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded-md font-semibold transition-colors"
              >
                Xóa
              </button>
              <button
                onClick={() => setDeleteConfirmId(null)}
                className="text-xs bg-gray-100 hover:bg-gray-200 text-gray-600 px-2 py-1 rounded-md transition-colors"
              >
                Hủy
              </button>
            </div>
          </div>
        )}

        {/* Title */}
        <h2 className="text-base font-bold text-gray-900 mb-1 leading-snug">{item.title}</h2>

        {/* Intro */}
        <p className="text-sm text-gray-600 leading-relaxed mb-3">{item.intro}</p>

        {/* Stats row */}
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 text-xs text-gray-400">
            <span>📝 {item.questions.length} câu hỏi</span>
            <span>📖 {item.vocabPreview.length} từ vựng</span>
          </div>
          {prevScore && (
            <span
              className={`badge ${
                prevScore.percentage >= 80
                  ? 'bg-green-100 text-green-700'
                  : prevScore.percentage >= 50
                  ? 'bg-yellow-100 text-yellow-700'
                  : 'bg-red-100 text-red-700'
              }`}
            >
              Điểm cao nhất: {prevScore.correct}/{prevScore.total}
            </span>
          )}
        </div>

        {/* CTA button */}
        <button
          onClick={() => navigate(`/practice/${item.id}`)}
          className="mt-4 w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-3 px-4 rounded-lg transition-colors text-sm"
        >
          Bắt đầu luyện tập
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center">
              <span className="text-white font-bold text-sm">N2</span>
            </div>
            <div>
              <h1 className="text-xl font-bold text-gray-900">JLPT N2 読解練習</h1>
              <p className="text-xs text-gray-500">Luyện đọc hiểu tiếng Nhật N2</p>
            </div>
          </div>
          {/* Add button */}
          <button
            onClick={() => setShowModal(true)}
            className="flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-sm font-semibold px-4 py-2 rounded-lg transition-colors"
          >
            <span className="text-base leading-none">+</span>
            Thêm bài
          </button>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-6">
        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="card animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/4 mb-3" />
                <div className="h-5 bg-gray-200 rounded w-3/4 mb-2" />
                <div className="h-3 bg-gray-200 rounded w-full mb-1" />
                <div className="h-3 bg-gray-200 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : (
          <>
            <p className="text-sm text-gray-500 mb-4">
              {totalValid} đề luyện tập
              {customCards.length > 0 && (
                <span className="text-amber-600 font-medium"> ({customCards.length} bài tùy chỉnh)</span>
              )}
            </p>
            <div className="space-y-4">
              {allCards.map((card, i) => renderCard(card, i))}
            </div>

            {/* Empty custom state hint */}
            {totalValid === 0 && (
              <div className="text-center py-12 text-gray-400">
                <p className="text-4xl mb-3">📭</p>
                <p className="text-sm">Chưa có bài nào. Nhấn "+ Thêm bài" để tải lên.</p>
              </div>
            )}
          </>
        )}
      </main>

      {/* Upload modal */}
      {showModal && (
        <UploadModal
          onClose={() => setShowModal(false)}
          onAdded={handleAdded}
          existingIds={allIds}
        />
      )}
    </div>
  );
}
