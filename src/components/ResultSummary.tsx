import { ReadingResult, ReadingItem } from '../types/reading';
import { calculateScore } from '../utils/scoring';
import { formatTime } from '../utils/timer';

interface ResultSummaryProps {
  result: ReadingResult;
  item: ReadingItem;
}

export default function ResultSummary({ result, item }: ResultSummaryProps) {
  const { correct, total, percentage } = calculateScore(result.results);

  // Determine ring color
  const ringColor =
    percentage >= 80 ? '#22c55e' : percentage >= 50 ? '#f59e0b' : '#ef4444';

  const circumference = 2 * Math.PI * 40;
  const dashOffset = circumference - (percentage / 100) * circumference;

  return (
    <div className="card mb-4 fade-in">
      <h2 className="text-lg font-bold text-gray-800 mb-4">Kết quả</h2>

      {/* Auto-submit warning */}
      {result.autoSubmitted && (
        <div className="mb-4 px-4 py-2.5 bg-amber-50 border border-amber-200 rounded-lg flex items-center gap-2">
          <span className="text-amber-600 text-base">⏰</span>
          <p className="text-sm text-amber-700 font-medium">Bài đã được nộp tự động do hết thời gian</p>
        </div>
      )}

      {/* Score ring + stats */}
      <div className="flex items-center gap-6 mb-6">
        {/* SVG Ring */}
        <div className="flex-shrink-0">
          <svg width="100" height="100" viewBox="0 0 100 100">
            <circle cx="50" cy="50" r="40" fill="none" stroke="#e5e7eb" strokeWidth="10" />
            <circle
              cx="50"
              cy="50"
              r="40"
              fill="none"
              stroke={ringColor}
              strokeWidth="10"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              strokeLinecap="round"
              transform="rotate(-90 50 50)"
              style={{ transition: 'stroke-dashoffset 0.8s ease' }}
            />
            <text x="50" y="46" textAnchor="middle" fontSize="16" fontWeight="bold" fill={ringColor}>
              {percentage}%
            </text>
            <text x="50" y="62" textAnchor="middle" fontSize="9" fill="#6b7280">
              {correct}/{total}
            </text>
          </svg>
        </div>

        {/* Stats */}
        <div className="space-y-2">
          <div>
            <p className="text-xs text-gray-500">Số câu đúng</p>
            <p className="text-2xl font-bold text-gray-800">
              {correct} <span className="text-sm font-normal text-gray-500">/ {total} câu</span>
            </p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Thời gian làm bài</p>
            <p className="text-base font-semibold text-gray-700">{formatTime(result.timeUsedSec)}</p>
          </div>
          <div>
            <p className="text-xs text-gray-500">Đề bài</p>
            <p className="text-sm font-medium text-gray-700 max-w-[200px] leading-snug">{item.title}</p>
          </div>
        </div>
      </div>

      {/* Per-question badges */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          Chi tiết từng câu
        </p>
        <div className="flex flex-wrap gap-2">
          {result.results.map((r, i) => {
            const label = r.unanswered ? 'Bỏ qua' : r.correct ? 'Đúng' : 'Sai';
            const cls = r.unanswered
              ? 'bg-gray-100 text-gray-600'
              : r.correct
                ? 'bg-green-100 text-green-700'
                : 'bg-red-100 text-red-700';
            return (
              <span key={r.questionId} className={`badge ${cls}`}>
                Câu {i + 1}: {label}
              </span>
            );
          })}
        </div>
      </div>
    </div>
  );
}
