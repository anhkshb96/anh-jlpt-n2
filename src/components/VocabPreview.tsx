import { useState } from 'react';
import { VocabItem } from '../types/reading';

interface VocabPreviewProps {
  items: VocabItem[];
  onStart: () => void;
}

interface CardState {
  revealed: boolean;
}

export default function VocabPreview({ items, onStart }: VocabPreviewProps) {
  const [cards, setCards] = useState<CardState[]>(items.map(() => ({ revealed: false })));
  const [allRevealed, setAllRevealed] = useState(false);

  function toggleCard(index: number) {
    setCards((prev) => {
      const next = [...prev];
      next[index] = { revealed: !next[index].revealed };
      return next;
    });
  }

  function toggleAll() {
    const newState = !allRevealed;
    setAllRevealed(newState);
    setCards(items.map(() => ({ revealed: newState })));
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-2xl mx-auto px-4 py-6">
        {/* Header */}
        <div className="mb-6">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-2xl">📖</span>
            <h1 className="text-xl font-bold text-gray-800">Ôn từ vựng trước khi đọc</h1>
          </div>
          <p className="text-sm text-gray-500">
            Nhấn vào thẻ để xem nghĩa tiếng Việt. Khi đã sẵn sàng, nhấn nút bắt đầu bên dưới.
          </p>
        </div>

        {/* Toggle all button */}
        <div className="flex justify-end mb-3">
          <button
            onClick={toggleAll}
            className="text-sm text-indigo-600 hover:text-indigo-800 font-medium underline underline-offset-2 transition-colors"
          >
            {allRevealed ? 'Ẩn tất cả' : 'Hiển thị tất cả'}
          </button>
        </div>

        {/* Vocab cards */}
        <div className="space-y-3 mb-8">
          {items.map((item, i) => (
            <button
              key={i}
              onClick={() => toggleCard(i)}
              className="w-full text-left card hover:shadow-md transition-shadow cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-400 focus:ring-offset-1 rounded-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-baseline gap-2 flex-wrap">
                    <span className="text-lg font-semibold text-gray-900">{item.word}</span>
                    <span className="text-sm text-gray-500">【{item.reading}】</span>
                  </div>

                  {cards[i].revealed && (
                    <div className="mt-2 slide-down">
                      <p className="text-indigo-700 font-medium">{item.meaningVi}</p>
                      {item.hint && (
                        <p className="text-xs text-gray-500 mt-1 italic">💡 {item.hint}</p>
                      )}
                    </div>
                  )}

                  {!cards[i].revealed && (
                    <p className="text-sm text-gray-400 mt-1">Nhấn để xem nghĩa</p>
                  )}
                </div>
                <span className="text-gray-300 text-lg flex-shrink-0 mt-0.5">
                  {cards[i].revealed ? '▲' : '▼'}
                </span>
              </div>
            </button>
          ))}
        </div>

        {/* Start button */}
        <div className="sticky bottom-4">
          <button
            onClick={onStart}
            className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-4 px-6 rounded-xl shadow-lg transition-colors text-base"
          >
            Bắt đầu đọc hiểu →
          </button>
          <p className="text-center text-xs text-gray-400 mt-2">
            Đồng hồ sẽ bắt đầu tính giờ khi bạn nhấn nút này
          </p>
        </div>
      </div>
    </div>
  );
}
