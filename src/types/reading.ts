export type PassageType = 'short' | 'medium' | 'long' | 'integrated' | 'info-search';

export interface VocabItem {
  word: string;
  reading: string;
  meaningVi: string;
  hint?: string;
}

export interface PassageParagraph {
  id: string;
  text: string;
}

export interface Option {
  index: number;
  text: string;
}

export interface Explanation {
  questionIndex: number;
  evidenceParagraphId?: string;
  evidenceSentence?: string;
  correctReasonVi: string;
  distractorReasonsVi: string[]; // 3 entries for options excluding correct
}

export interface Question {
  id: string;
  text: string;
  options: Option[]; // exactly 4
  answerIndex: number; // 0-3
}

export interface ReadingItem {
  id: string;
  level: 'N2';
  title: string;
  type: PassageType;
  recommendedTimeSec: number;
  intro: string;
  vocabPreview: VocabItem[];
  passage: PassageParagraph[];
  questions: Question[];
  fullTranslationVi: string[]; // paragraph array matching passage
  tipsVi: string[];
  explanations: Explanation[];
}

export interface QuestionResult {
  questionId: string;
  selectedIndex: number | null;
  correct: boolean;
  unanswered: boolean;
}

export interface ReadingResult {
  readingItemId: string;
  results: QuestionResult[];
  timeUsedSec: number;
  autoSubmitted: boolean;
  timestamp: number;
}
