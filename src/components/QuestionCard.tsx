import { Question } from '../types/reading';

interface QuestionCardProps {
  question: Question;
  selectedIndex: number | null;
  onSelect: (idx: number) => void;
  locked: boolean;
  questionNumber: number;
}

export default function QuestionCard({
  question,
  selectedIndex,
  onSelect,
  locked,
  questionNumber,
}: QuestionCardProps) {
  return (
    <div className="card mb-4">
      {/* Question header */}
      <div className="flex items-start gap-2 mb-4">
        <span className="flex-shrink-0 w-7 h-7 rounded-full bg-indigo-100 text-indigo-700 text-sm font-bold flex items-center justify-center">
          {questionNumber}
        </span>
        <p className="text-gray-900 font-medium leading-relaxed text-sm">{question.text}</p>
      </div>

      {/* Options */}
      <div className="space-y-2">
        {question.options.map((option) => {
          const isSelected = selectedIndex === option.index;

          let btnClass = 'option-btn ';
          if (locked) {
            btnClass += 'option-btn-disabled ';
          }
          if (isSelected) {
            btnClass += 'option-btn-selected';
          } else {
            btnClass += locked ? 'border-gray-200 bg-white' : 'option-btn-default';
          }

          return (
            <button
              key={option.index}
              onClick={() => !locked && onSelect(option.index)}
              disabled={locked}
              className={btnClass}
              aria-pressed={isSelected}
            >
              <span
                className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold mt-0.5
                  ${isSelected ? 'border-indigo-500 bg-indigo-500 text-white' : 'border-gray-300 text-gray-500'}`}
              >
                {option.index + 1}
              </span>
              <span className="flex-1">{option.text}</span>
            </button>
          );
        })}
      </div>

      {/* Unanswered indicator */}
      {selectedIndex === null && !locked && (
        <p className="mt-2 text-xs text-amber-500">※ Chưa chọn đáp án</p>
      )}
    </div>
  );
}
