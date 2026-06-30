import { estimateVocab, FREQ_BANDS, BAND_TOTAL_WORDS } from '../vocab-estimator';
import { TestSession, Word } from '../../store/schema';

// Use toefl (9213 words) so per-book rank 1..N maps cleanly into the top 1k
// bucket via the percentile normalization (1/9213*20000 ≈ 2).
const makeWord = (id: string, freqRank: number, bookId: Word['bookId'] = 'toefl'): Word => ({
  id,
  word: id,
  freqRank,
  bookId,
  definitionCN: '',
  examples: [],
});

function makeSessionWithWords(words: Word[], answers: { correct: boolean }[]): { session: TestSession; allWords: Word[] } {
  return {
    allWords: words,
    session: {
      id: 's1',
      startedAt: '2026-06-29T00:00:00.000Z',
      bookIds: ['cet4'],
      totalQuestions: words.length,
      questions: words.map(w => ({ wordId: w.id, options: [], correctId: w.id })),
      answers: words.map((w, i) => ({
        wordId: w.id,
        selectedId: w.id,
        correct: answers[i].correct,
        answeredAt: '2026-06-29T00:00:00.000Z',
        responseTimeMs: 1000,
      })),
    },
  };
}

describe('FREQ_BANDS and BAND_TOTAL_WORDS', () => {
  it('has 5 ordered bands', () => {
    expect(FREQ_BANDS).toHaveLength(5);
    for (let i = 1; i < FREQ_BANDS.length; i++) {
      expect(FREQ_BANDS[i].min).toBe(FREQ_BANDS[i - 1].max + 1);
    }
  });
  it('each band has a positive total', () => {
    for (const b of FREQ_BANDS) {
      expect(BAND_TOTAL_WORDS[b.min]).toBeGreaterThan(0);
    }
  });
});

describe('estimateVocab', () => {
  it('returns 0 for empty session', () => {
    const { session, allWords } = makeSessionWithWords([], []);
    expect(estimateVocab(session, allWords)).toBe(0);
  });

  it('all correct in top 1k → vocab = 1000', () => {
    const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
    const answers = words.map(() => ({ correct: true }));
    const { session, allWords } = makeSessionWithWords(words, answers);
    expect(estimateVocab(session, allWords)).toBe(1000);
  });

  it('all wrong → vocab = 0', () => {
    const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
    const answers = words.map(() => ({ correct: false }));
    const { session, allWords } = makeSessionWithWords(words, answers);
    expect(estimateVocab(session, allWords)).toBe(0);
  });

  it('partial correctness scales proportionally', () => {
    const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
    const answers = words.map((_, i) => ({ correct: i < 5 }));
    const { session, allWords } = makeSessionWithWords(words, answers);
    expect(estimateVocab(session, allWords)).toBe(500);
  });

  it('does not count beyond BAND_TOTAL_WORDS for that band', () => {
    // toefl size 9213; per-book rank 1000-1040 → COCA rank ~2169-2255 (1k-3k band)
    const words = Array.from({ length: 5 }, (_, i) => makeWord(`w${i}`, 1000 + i * 10));
    const answers = words.map(() => ({ correct: true }));
    const { session, allWords } = makeSessionWithWords(words, answers);
    const out = estimateVocab(session, allWords);
    expect(out).toBeLessThanOrEqual(BAND_TOTAL_WORDS[FREQ_BANDS[1].min]);
  });

  it('aggregates across multiple bands', () => {
    const words = [
      makeWord('a', 100),    // 1-1k
      makeWord('b', 500),    // 1k-3k
      makeWord('c', 2000),   // 3k-5k
      makeWord('d', 6000),   // 10k-20k
      makeWord('e', 12000),  // 10k-20k
    ];
    const answers = words.map(() => ({ correct: true }));
    const { session, allWords } = makeSessionWithWords(words, answers);
    const out = estimateVocab(session, allWords);
    expect(out).toBeGreaterThan(5000);
  });

  it('normalizes per-book rank so small books contribute to small buckets', () => {
    // cet4 (1162 words) rank 1100 → COCA rank ~18930, which sits in 10k-20k band.
    // Without normalization, 1100 in cet4 would still be in the 1k-3k band.
    const words = [
      { id: 'a', freqRank: 1100, bookId: 'cet4' as const, word: 'a', definitionCN: '', examples: [] },
    ];
    const { session, allWords } = makeSessionWithWords(words, [{ correct: true }]);
    const out = estimateVocab(session, allWords);
    // Should round to 10000 (full 10k-20k bucket), not 2000 (1k-3k bucket).
    expect(out).toBe(10000);
  });
});
