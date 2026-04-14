import { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ReadingItem, QuestionResult, ReadingResult } from '../types/reading';
import { validateReadingItem, assertReadingItem } from '../utils/validation';
import { saveResult, loadCustomItems } from '../utils/storage';
import { createTimer } from '../utils/timer';
import Timer from '../components/Timer';
import VocabPreview from '../components/VocabPreview';
import PassageView from '../components/PassageView';
import QuestionCard from '../components/QuestionCard';

type Phase = 'loading' | 'error' | 'vocab' | 'reading' | 'done';

export default function PracticePage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [item, setItem] = useState<ReadingItem | null>(null);
  const [phase, setPhase] = useState<Phase>('loading');
  const [loadError, setLoadError] = useState<string>('');

  // Reading phase state
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [locked, setLocked] = useState(false);
  const [remainingSec, setRemainingSec] = useState(0);
  const [startTime, setStartTime] = useState<number>(0);

  // Modal state
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showTimeoutToast, setShowTimeoutToast] = useState(false);

  const timerCleanupRef = useRef<(() => void) | null>(null);

  // Load the reading item
  useEffect(() => {
    if (!id) {
      setLoadError('Không tìm thấy đề bài.');
      setPhase('error');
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
          if (!res.ok) {
            throw new Error(`Không tải được đề bài (${res.status})`);
          }
          raw = await res.json();
        }

        const { valid, errors } = validateReadingItem(raw);
        if (!valid) {
          throw new Error(`Dữ liệu không hợp lệ: ${errors.join('; ')}`);
        }
        if (!cancelled) {
          const loaded = assertReadingItem(raw);
          setItem(loaded);
          setAnswers(new Array(loaded.questions.length).fill(null));
          setRemainingSec(loaded.recommendedTimeSec);
          setPhase('vocab');
        }
      } catch (err) {
        if (!cancelled) {
          setLoadError(err instanceof Error ? err.message : 'Lỗi không xác định');
          setPhase('error');
        }
      }
    }

    load();
    return () => {
      cancelled = true;
    };
  }, [id]);

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (timerCleanupRef.current) {
        timerCleanupRef.current();
      }
    };
  }, []);

  const submitAnswers = useCallback(
    (currentAnswers: (number | null)[], auto: boolean, usedSec: number) => {
      if (!item) return;

      // Stop timer
      if (timerCleanupRef.current) {
        timerCleanupRef.current();
        timerCleanupRef.current = null;
      }

      setLocked(true);

      const results: QuestionResult[] = item.questions.map((q, i) => {
        const selected = currentAnswers[i] ?? null;
        const unanswered = selected === null;
        const correct = !unanswered && selected === q.answerIndex;
        return { questionId: q.id, selectedIndex: selected, correct, unanswered };
      });

      const readingResult: ReadingResult = {
        readingItemId: item.id,
        results,
        timeUsedSec: usedSec,
        autoSubmitted: auto,
        timestamp: Date.now(),
      };

      saveResult(readingResult);
      navigate(`/result/${item.id}`, { state: { result: readingResult } });
    },
    [item, navigate],
  );

  const handleVocabStart = useCallback(() => {
    if (!item) return;

    const now = Date.now();
    setStartTime(now);
    setPhase('reading');

    const cleanup = createTimer(
      item.recommendedTimeSec,
      (remaining) => {
        setRemainingSec(remaining);
      },
      () => {
        // Auto-submit on expire
        setLocked(true);
        setShowTimeoutToast(true);

        const usedSec = item.recommendedTimeSec;

        setTimeout(() => {
          setShowTimeoutToast(false);
          setAnswers((currentAnswers) => {
            submitAnswers(currentAnswers, true, usedSec);
            return currentAnswers;
          });
        }, 1500);
      },
    );

    timerCleanupRef.current = cleanup;
  }, [item, submitAnswers]);

  function handleSelect(questionIndex: number, optionIndex: number) {
    if (locked) return;
    setAnswers((prev) => {
      const next = [...prev];
      next[questionIndex] = optionIndex;
      return next;
    });
  }

  function handleManualSubmitClick() {
    if (locked) return;
    setShowConfirmModal(true);
  }

  function handleConfirmSubmit() {
    setShowConfirmModal(false);
    if (!item) return;
    const usedSec = Math.round((Date.now() - startTime) / 1000);
    submitAnswers(answers, false, usedSec);
  }

  if (phase === 'loading') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-12 h-12 border-4 border-indigo-500 border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-600">Đang tải đề bài...</p>
        </div>
      </div>
    );
  }

  if (phase === 'error') {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-sm w-full text-center">
          <div className="text-4xl mb-4">⚠️</div>
          <h2 className="text-lg font-bold text-gray-800 mb-2">Không thể tải đề bài</h2>
          <p className="text-sm text-gray-600 mb-6">{loadError}</p>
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

  if (!item) return null;

  if (phase === 'vocab') {
    return <VocabPreview items={item.vocabPreview} onStart={handleVocabStart} />;
  }

  // Reading phase
  const answeredCount = answers.filter((a) => a !== null).length;
  const totalQuestions = item.questions.length;

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Sticky timer */}
      <Timer remainingSec={remainingSec} totalSec={item.recommendedTimeSec} />

      {/* Timeout toast */}
      {showTimeoutToast && (
        <div className="fixed top-16 left-1/2 -translate-x-1/2 z-50 bg-gray-900 text-white text-sm font-medium px-5 py-3 rounded-xl shadow-lg fade-in">
          ⏰ Hết thời gian. Bài đã được nộp tự động.
        </div>
      )}

      {/* Confirm modal */}
      {showConfirmModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 px-4">
          <div className="bg-white rounded-2xl shadow-xl max-w-sm w-full p-6 fade-in">
            <h3 className="text-lg font-bold text-gray-900 mb-2">Nộp bài?</h3>
            <p className="text-sm text-gray-600 mb-1">
              Bạn đã trả lời {answeredCount}/{totalQuestions} câu hỏi.
            </p>
            {answeredCount < totalQuestions && (
              <p className="text-sm text-amber-600 mb-4">
                {totalQuestions - answeredCount} câu chưa trả lời sẽ bị tính là sai.
              </p>
            )}
            <div className="flex gap-3 mt-4">
              <button
                onClick={() => setShowConfirmModal(false)}
                className="flex-1 py-2.5 border border-gray-300 rounded-lg text-gray-700 font-medium hover:bg-gray-50 transition-colors text-sm"
              >
                Tiếp tục làm
              </button>
              <button
                onClick={handleConfirmSubmit}
                className="flex-1 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-medium transition-colors text-sm"
              >
                Nộp bài
              </button>
            </div>
          </div>
        </div>
      )}

      <div className="max-w-2xl mx-auto px-4 py-4 pb-28">
        {/* Back link */}
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-1 text-sm text-gray-500 hover:text-gray-700 mb-4 transition-colors"
        >
          ← Trang chủ
        </button>

        {/* Passage */}
        <PassageView paragraphs={item.passage} title={item.title} type={item.type} />

        {/* Questions */}
        <div className="mt-2">
          <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">
            Câu hỏi ({answeredCount}/{totalQuestions} đã trả lời)
          </p>
          {item.questions.map((q, i) => (
            <QuestionCard
              key={q.id}
              question={q}
              selectedIndex={answers[i] ?? null}
              onSelect={(idx) => handleSelect(i, idx)}
              locked={locked}
              questionNumber={i + 1}
            />
          ))}
        </div>
      </div>

      {/* Sticky submit button */}
      {!locked && (
        <div className="fixed bottom-0 left-0 right-0 z-40 bg-white/95 backdrop-blur border-t border-gray-200 px-4 py-3 safe-area-inset-bottom">
          <div className="max-w-2xl mx-auto">
            <button
              onClick={handleManualSubmitClick}
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold py-3.5 px-4 rounded-xl transition-colors text-sm shadow-lg"
            >
              Nộp bài ({answeredCount}/{totalQuestions} câu đã trả lời)
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
