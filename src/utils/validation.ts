import { ReadingItem } from '../types/reading';

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

/**
 * Validates an unknown object against the ReadingItem schema.
 */
export function validateReadingItem(item: unknown): ValidationResult {
  const errors: string[] = [];

  if (typeof item !== 'object' || item === null) {
    return { valid: false, errors: ['Dữ liệu không hợp lệ: không phải object'] };
  }

  const obj = item as Record<string, unknown>;

  // Required string fields
  const stringFields = ['id', 'level', 'title', 'type', 'intro'];
  for (const field of stringFields) {
    if (typeof obj[field] !== 'string' || (obj[field] as string).trim() === '') {
      errors.push(`Trường "${field}" bị thiếu hoặc rỗng`);
    }
  }

  // Level must be N2
  if (obj['level'] !== 'N2') {
    errors.push('Trường "level" phải là "N2"');
  }

  // Type must be valid
  const validTypes = ['short', 'medium', 'long', 'integrated', 'info-search'];
  if (!validTypes.includes(obj['type'] as string)) {
    errors.push(`Trường "type" phải là một trong: ${validTypes.join(', ')}`);
  }

  // recommendedTimeSec
  if (typeof obj['recommendedTimeSec'] !== 'number' || (obj['recommendedTimeSec'] as number) <= 0) {
    errors.push('Trường "recommendedTimeSec" phải là số dương');
  }

  // passage: non-empty array
  if (!Array.isArray(obj['passage']) || (obj['passage'] as unknown[]).length === 0) {
    errors.push('Trường "passage" phải là mảng không rỗng');
  } else {
    (obj['passage'] as unknown[]).forEach((p, i) => {
      if (typeof p !== 'object' || p === null) {
        errors.push(`passage[${i}] không phải object`);
      } else {
        const para = p as Record<string, unknown>;
        if (typeof para['id'] !== 'string' || para['id'] === '') {
          errors.push(`passage[${i}].id bị thiếu hoặc rỗng`);
        }
        if (typeof para['text'] !== 'string' || (para['text'] as string).trim() === '') {
          errors.push(`passage[${i}].text bị thiếu hoặc rỗng`);
        }
      }
    });
  }

  // questions: non-empty array
  if (!Array.isArray(obj['questions']) || (obj['questions'] as unknown[]).length === 0) {
    errors.push('Trường "questions" phải là mảng không rỗng');
  } else {
    (obj['questions'] as unknown[]).forEach((q, i) => {
      if (typeof q !== 'object' || q === null) {
        errors.push(`questions[${i}] không phải object`);
        return;
      }
      const question = q as Record<string, unknown>;

      if (typeof question['id'] !== 'string') {
        errors.push(`questions[${i}].id bị thiếu`);
      }
      if (typeof question['text'] !== 'string' || (question['text'] as string).trim() === '') {
        errors.push(`questions[${i}].text bị thiếu hoặc rỗng`);
      }

      if (!Array.isArray(question['options']) || (question['options'] as unknown[]).length !== 4) {
        errors.push(`questions[${i}].options phải có đúng 4 lựa chọn`);
      }

      const answerIndex = question['answerIndex'];
      if (typeof answerIndex !== 'number' || answerIndex < 0 || answerIndex > 3) {
        errors.push(`questions[${i}].answerIndex phải là số từ 0 đến 3`);
      }
    });
  }

  // fullTranslationVi: array
  if (!Array.isArray(obj['fullTranslationVi'])) {
    errors.push('Trường "fullTranslationVi" phải là mảng');
  }

  // tipsVi: array
  if (!Array.isArray(obj['tipsVi'])) {
    errors.push('Trường "tipsVi" phải là mảng');
  }

  // explanations: must match questions length
  if (!Array.isArray(obj['explanations'])) {
    errors.push('Trường "explanations" phải là mảng');
  } else if (
    Array.isArray(obj['questions']) &&
    (obj['explanations'] as unknown[]).length !== (obj['questions'] as unknown[]).length
  ) {
    errors.push(
      `"explanations" phải có cùng số lượng với "questions" (${(obj['questions'] as unknown[]).length} câu hỏi)`,
    );
  }

  // vocabPreview: array
  if (!Array.isArray(obj['vocabPreview'])) {
    errors.push('Trường "vocabPreview" phải là mảng');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Type guard after validation passes.
 */
export function assertReadingItem(item: unknown): ReadingItem {
  return item as ReadingItem;
}
