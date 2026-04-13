import { formatTime } from '../utils/timer';

interface TimerProps {
  remainingSec: number;
  totalSec: number;
}

export default function Timer({ remainingSec, totalSec }: TimerProps) {
  const percentage = totalSec > 0 ? (remainingSec / totalSec) * 100 : 0;

  const colorClass =
    percentage > 50
      ? 'text-green-700'
      : percentage > 25
        ? 'text-yellow-600'
        : 'text-red-600';

  const barColorClass =
    percentage > 50
      ? 'bg-green-500'
      : percentage > 25
        ? 'bg-yellow-500'
        : 'bg-red-500';

  const isPulsing = remainingSec <= 30 && remainingSec > 0;

  return (
    <div className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b border-gray-200 shadow-sm">
      <div className="max-w-2xl mx-auto px-4 py-2">
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-500 font-medium">Thời gian còn lại</span>
          <span
            className={`text-xl font-mono font-bold tabular-nums ${colorClass} ${isPulsing ? 'timer-pulse' : ''}`}
          >
            {formatTime(remainingSec)}
          </span>
        </div>
        <div className="h-1.5 bg-gray-200 rounded-full overflow-hidden">
          <div
            className={`h-full rounded-full transition-all duration-1000 ${barColorClass}`}
            style={{ width: `${percentage}%` }}
          />
        </div>
      </div>
    </div>
  );
}
