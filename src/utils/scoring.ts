import { QuestionResult } from '../types/reading';

export interface ScoreResult {
  correct: number;
  total: number;
  percentage: number;
}

/**
 * Calculates score from an array of question results.
 */
export function calculateScore(results: QuestionResult[]): ScoreResult {
  const total = results.length;
  const correct = results.filter((r) => r.correct).length;
  const percentage = total > 0 ? Math.round((correct / total) * 100) : 0;
  return { correct, total, percentage };
}
