export type BookId = 'cet4' | 'cet6' | 'kaoyan' | 'ielts' | 'toefl';

export const ALL_BOOKS: BookId[] = ['cet4', 'cet6', 'kaoyan', 'ielts', 'toefl'];

export const BOOK_LABEL: Record<BookId, string> = {
  cet4: 'CET-4',
  cet6: 'CET-6',
  kaoyan: '考研',
  ielts: '雅思',
  toefl: '托福',
};

export interface Word {
  id: string;
  word: string;
  phoneticUS?: string;
  phoneticUK?: string;
  definitionCN: string;
  definitionEN?: string;
  examples: string[];
  freqRank: number;
  bookId: BookId;
}

export type WordStatus = 'new' | 'learning' | 'review' | 'mastered';

export interface WordProgress {
  wordId: string;
  status: WordStatus;
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: string;
  lastReviewed: string;
  totalReviews: number;
  correctCount: number;
}

export interface TestQuestion {
  wordId: string;
  options: { wordId: string; definitionCN: string }[];
  correctId: string;
}

export interface TestAnswer {
  wordId: string;
  selectedId: string;
  correct: boolean;
  answeredAt: string;
  responseTimeMs: number;
}

export interface TestSession {
  id: string;
  startedAt: string;
  bookIds: BookId[];
  totalQuestions: number;
  questions: TestQuestion[];
  answers: TestAnswer[];
  estimatedVocab?: number;
}

export interface VocabHistoryPoint {
  date: string;
  estimatedVocab: number;
}

export interface UserStats {
  estimatedVocab: number;
  estimatedByBook: Record<BookId, number>;
  totalTests: number;
  streakDays: number;
  lastActiveDate: string;
  history: VocabHistoryPoint[];
}

export interface UserSettings {
  dailyNewWords: number;
  dailyReviewLimit: number;
  selectedBooks: BookId[];
}

export const DEFAULT_SETTINGS: UserSettings = {
  dailyNewWords: 20,
  dailyReviewLimit: 100,
  selectedBooks: ['cet4', 'cet6'],
};

export const DEFAULT_STATS: UserStats = {
  estimatedVocab: 0,
  estimatedByBook: { cet4: 0, cet6: 0, kaoyan: 0, ielts: 0, toefl: 0 },
  totalTests: 0,
  streakDays: 0,
  lastActiveDate: '',
  history: [],
};

export function newWordProgress(wordId: string, now: string = new Date().toISOString()): WordProgress {
  return {
    wordId,
    status: 'new',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: now,
    lastReviewed: '',
    totalReviews: 0,
    correctCount: 0,
  };
}
