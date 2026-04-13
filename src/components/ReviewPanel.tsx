import { useState } from 'react';
import { ReadingResult, ReadingItem } from '../types/reading';

interface ReviewPanelProps {
  result: ReadingResult;
  item: ReadingItem;
}

function SectionHeader({ title, emoji }: { title: string; emoji: string }) {
  return (
    <div className="flex items-center gap-2 mb-4">
      <span className="text-lg">{emoji}</span>
      <h3 className="text-base font-bold text-gray-800">{title}</h3>
    </div>
  );
}

export default function ReviewPanel({ result, item }: ReviewPanelProps) {
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({
    answers: true,
    translation: false,
    tips: false,
    vocab: false,
  });

  function toggleSection(key: string) {
    setOpenSections((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  function SectionToggle({ sectionKey, title, emoji }: { sectionKey: string; title: string; emoji: string }) {
    const isOpen = openSections[sectionKey];
    return (
      <button
        onClick={() => toggleSection(sectionKey)}
        className="w-full flex items-center justify-between px-5 py-3.5 bg-gray-50 hover:bg-gray-100 transition-colors border-b border-gray-100 text-left"
      >
        <div className="flex items-center gap-2">
          <span>{emoji}</span>
          <span className="font-semibold text-gray-800">{title}</span>
        </div>
        <span className="text-gray-400 text-sm">{isOpen ? '▲' : '▼'}</span>
      </button>
    );
  }

  return (
    <div className="space-y-4">
      {/* Section 1: Detailed answers */}
      <div className="card p-0 overflow-hidden">
        <SectionToggle sectionKey="answers" title="Đáp án chi tiết" emoji="✅" />
        {openSections.answers && (
          <div className="p-5 space-y-6">
            {item.questions.map((question, qi) => {
              const qResult = result.results[qi];
              const explanation = item.explanations[qi];
              const userIndex = qResult?.selectedIndex ?? null;
              const correctIndex = question.answerIndex;

              return (
                <div key={question.id} className="border border-gray-100 rounded-lg overflow-hidden">
                  {/* Question header */}
                  <div className="bg-gray-50 px-4 py-3 border-b border-gray-100">
                    <div className="flex items-start gap-2">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center mt-0.5">
                        {qi + 1}
                      </span>
                      <p className="text-sm font-medium text-gray-800 leading-relaxed">{question.text}</p>
                    </div>
                  </div>

                  {/* Options */}
                  <div className="p-4 space-y-2">
                    {question.options.map((option) => {
                      const isCorrect = option.index === correctIndex;
                      const isUserChoice = option.index === userIndex;
                      const isWrongChoice = isUserChoice && !isCorrect;

                      let cls = 'option-btn ';
                      if (isCorrect) {
                        cls += 'option-btn-correct';
                      } else if (isWrongChoice) {
                        cls += 'option-btn-wrong';
                      } else {
                        cls += 'border-gray-200 bg-white';
                      }

                      return (
                        <div key={option.index} className={cls}>
                          <span
                            className={`flex-shrink-0 w-6 h-6 rounded-full border-2 flex items-center justify-center text-xs font-bold mt-0.5
                              ${isCorrect ? 'border-green-500 bg-green-500 text-white' : isWrongChoice ? 'border-red-400 bg-red-400 text-white' : 'border-gray-300 text-gray-500'}`}
                          >
                            {option.index + 1}
                          </span>
                          <span className="flex-1">{option.text}</span>
                          <span className="flex-shrink-0 ml-1">
                            {isCorrect && <span className="text-green-600 font-bold text-xs">✓ Đúng</span>}
                            {isWrongChoice && <span className="text-red-500 font-bold text-xs">✗ Sai</span>}
                            {isUserChoice && !isCorrect && isWrongChoice && null}
                          </span>
                        </div>
                      );
                    })}

                    {userIndex === null && (
                      <p className="text-xs text-gray-400 italic mt-1">— Bạn đã bỏ qua câu này</p>
                    )}
                  </div>

                  {/* Explanation */}
                  {explanation && (
                    <div className="px-4 pb-4 space-y-2">
                      {explanation.evidenceSentence && (
                        <div className="bg-yellow-50 border-l-4 border-yellow-400 px-3 py-2 rounded-r-lg">
                          <p className="text-xs text-yellow-700 font-semibold mb-1">Câu chứng cứ trong bài:</p>
                          <p className="text-sm text-yellow-800 font-medium leading-relaxed">
                            {explanation.evidenceSentence}
                          </p>
                        </div>
                      )}
                      <div className="bg-blue-50 border-l-4 border-blue-400 px-3 py-2 rounded-r-lg">
                        <p className="text-xs text-blue-700 font-semibold mb-1">Giải thích đáp án đúng:</p>
                        <p className="text-sm text-blue-800 leading-relaxed">{explanation.correctReasonVi}</p>
                      </div>
                      {explanation.distractorReasonsVi.length > 0 && (
                        <div className="bg-gray-50 border-l-4 border-gray-300 px-3 py-2 rounded-r-lg">
                          <p className="text-xs text-gray-600 font-semibold mb-2">Tại sao các đáp án khác sai:</p>
                          <ul className="space-y-1">
                            {explanation.distractorReasonsVi.map((reason, di) => {
                              // Calculate which option index this distractor corresponds to
                              const distractorOptions = question.options
                                .map((o) => o.index)
                                .filter((idx) => idx !== correctIndex);
                              const optionNum = distractorOptions[di] !== undefined ? distractorOptions[di] + 1 : di + 1;
                              return (
                                <li key={di} className="text-xs text-gray-600 leading-relaxed">
                                  <span className="font-semibold">Đáp án {optionNum}:</span> {reason}
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Section 2: Vietnamese Translation */}
      <div className="card p-0 overflow-hidden">
        <SectionToggle sectionKey="translation" title="Bản dịch tiếng Việt" emoji="🇻🇳" />
        {openSections.translation && (
          <div className="p-5">
            <SectionHeader title="" emoji="" />
            <div className="space-y-4">
              {item.fullTranslationVi.map((para, i) => (
                <p key={i} className="text-sm text-gray-700 leading-relaxed">
                  {para}
                </p>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Section 3: Tips */}
      <div className="card p-0 overflow-hidden">
        <SectionToggle sectionKey="tips" title="Mẹo làm bài" emoji="💡" />
        {openSections.tips && (
          <div className="p-5">
            <ul className="space-y-3">
              {item.tipsVi.map((tip, i) => (
                <li key={i} className="flex items-start gap-2">
                  <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-100 text-indigo-700 text-xs font-bold flex items-center justify-center mt-0.5">
                    {i + 1}
                  </span>
                  <p className="text-sm text-gray-700 leading-relaxed">{tip}</p>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Section 4: Vocab review */}
      <div className="card p-0 overflow-hidden">
        <SectionToggle sectionKey="vocab" title="Ôn tập từ vựng" emoji="📝" />
        {openSections.vocab && (
          <div className="p-5">
            <div className="space-y-3">
              {item.vocabPreview.map((v, i) => (
                <div key={i} className="flex items-start gap-3 py-2.5 border-b border-gray-100 last:border-0">
                  <div className="flex-1">
                    <div className="flex items-baseline gap-2 flex-wrap">
                      <span className="font-semibold text-gray-900">{v.word}</span>
                      <span className="text-sm text-gray-500">【{v.reading}】</span>
                    </div>
                    <p className="text-sm text-indigo-700 font-medium mt-0.5">{v.meaningVi}</p>
                    {v.hint && <p className="text-xs text-gray-400 mt-0.5 italic">💡 {v.hint}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
