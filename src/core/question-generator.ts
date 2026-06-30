import { Word, TestQuestion, BookId } from '../store/schema';

const RANK_WINDOW = 200;

function shuffle<T>(arr: T[]): T[] {
  const out = [...arr];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

function pickN<T>(arr: T[], n: number): T[] {
  return shuffle(arr).slice(0, n);
}

export function generateQuestions(
  allWords: Word[],
  bookIds: BookId[],
  totalQuestions: number
): TestQuestion[] {
  const pool = allWords.filter(w => bookIds.includes(w.bookId));
  if (pool.length < 4) {
    throw new Error(`Need at least 4 words across selected books, got ${pool.length}`);
  }

  const byBook: Record<string, Word[]> = {};
  for (const w of pool) {
    if (!byBook[w.bookId]) byBook[w.bookId] = [];
    byBook[w.bookId].push(w);
  }
  for (const k of Object.keys(byBook)) {
    byBook[k].sort((a, b) => a.freqRank - b.freqRank);
  }

  const picks = shuffle(pool).slice(0, totalQuestions);

  const questions: TestQuestion[] = [];
  for (const correct of picks) {
    const sameBook = byBook[correct.bookId];
    const candidates = sameBook.filter(w => w.id !== correct.id);
    const nearRank = candidates.filter(
      w => Math.abs(w.freqRank - correct.freqRank) <= RANK_WINDOW
    );
    const distractorPool = nearRank.length >= 3 ? nearRank : candidates;
    const distractors = pickN(distractorPool, 3);

    const options = [correct, ...distractors]
      .map(w => ({ wordId: w.id, definitionCN: w.definitionCN }));
    const shuffledOptions = shuffle(options);

    questions.push({
      wordId: correct.id,
      options: shuffledOptions,
      correctId: correct.id,
    });
  }

  return questions;
}
