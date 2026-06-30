import { TestSession, Word, BookId } from '../store/schema';

export interface FreqBand {
  min: number;
  max: number;
}

// Buckets of COCA 20000 (top 20k most common English words).
// A word's `freqRank` is per-book (rank within that book), so the estimator
// normalizes it to a global COCA rank by percent-of-book * 20000.
export const FREQ_BANDS: FreqBand[] = [
  { min: 1, max: 1000 },
  { min: 1001, max: 3000 },
  { min: 3001, max: 5000 },
  { min: 5001, max: 10000 },
  { min: 10001, max: 20000 },
];

export const BAND_TOTAL_WORDS: Record<number, number> = {
  1: 1000,
  1001: 2000,
  3001: 2000,
  5001: 5000,
  10001: 10000,
};

const COCA_TOTAL = 20000;

// Known book sizes from kajweb/dict source data (used for percentile
// normalization). Override via the second arg if you need different sizes.
export const KNOWN_BOOK_SIZES: Record<BookId, number> = {
  cet4: 1162,
  cet6: 1228,
  kaoyan: 1341,
  ielts: 3427,
  toefl: 9213,
};

function bandFor(rank: number): FreqBand {
  for (const b of FREQ_BANDS) {
    if (rank >= b.min && rank <= b.max) return b;
  }
  return FREQ_BANDS[FREQ_BANDS.length - 1];
}

// Convert per-book rank (1..bookSize) to a global COCA rank (1..20000) via
// percentile. This lets the same band definitions work across books of
// different sizes — e.g. toefl rank 1000 ≈ COCA rank 2170, while cet4 rank
// 1000 ≈ COCA rank 17210.
function normalizeRank(rank: number, bookSize: number): number {
  if (bookSize <= 0) return COCA_TOTAL;
  const pct = (rank - 1) / bookSize;
  return Math.max(1, Math.min(COCA_TOTAL, Math.round(pct * COCA_TOTAL) + 1));
}

export function estimateVocab(
  session: TestSession,
  allWords: Word[],
  bookSizeOverride: Partial<Record<BookId, number>> = {}
): number {
  const wordById = new Map<string, Word>();
  for (const w of allWords) wordById.set(w.id, w);

  const bookSize: Record<BookId, number> = { ...KNOWN_BOOK_SIZES, ...bookSizeOverride };
  const bandStats: Record<number, { correct: number; total: number }> = {};
  for (const b of FREQ_BANDS) bandStats[b.min] = { correct: 0, total: 0 };

  for (const ans of session.answers) {
    const word = wordById.get(ans.wordId);
    if (!word) continue;
    const size = bookSize[word.bookId] ?? 0;
    const globalRank = normalizeRank(word.freqRank, size);
    const band = bandFor(globalRank);
    bandStats[band.min].total += 1;
    if (ans.correct) bandStats[band.min].correct += 1;
  }

  let total = 0;
  for (const b of FREQ_BANDS) {
    const stat = bandStats[b.min];
    const bandTotal = BAND_TOTAL_WORDS[b.min];
    if (stat.total === 0) continue;
    const hitRate = stat.correct / stat.total;
    total += Math.round(bandTotal * hitRate);
  }
  return total;
}
