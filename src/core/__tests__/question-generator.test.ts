import { generateQuestions } from '../question-generator';
import { Word } from '../../store/schema';

const makeWord = (id: string, word: string, freqRank: number, bookId: Word['bookId'], def: string): Word => ({
  id,
  word,
  freqRank,
  bookId,
  definitionCN: def,
  examples: [],
});

const sampleWords: Word[] = [
  makeWord('cet4-a', 'apple', 100, 'cet4', '苹果'),
  makeWord('cet4-b', 'banana', 300, 'cet4', '香蕉'),
  makeWord('cet4-c', 'cherry', 500, 'cet4', '樱桃'),
  makeWord('cet4-d', 'date', 700, 'cet4', '枣'),
  makeWord('cet4-e', 'elderberry', 200, 'cet4', '接骨木果'),
  makeWord('cet4-f', 'fig', 400, 'cet4', '无花果'),
  makeWord('cet4-g', 'grape', 600, 'cet4', '葡萄'),
  makeWord('cet4-h', 'honeydew', 800, 'cet4', '哈密瓜'),
  makeWord('cet6-x', 'abandon', 100, 'cet6', '抛弃'),
];

describe('generateQuestions', () => {
  it('produces requested number of questions', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 4);
    expect(qs).toHaveLength(4);
  });

  it('each question has exactly 4 unique options', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 4);
    for (const q of qs) {
      expect(q.options).toHaveLength(4);
      const ids = q.options.map(o => o.wordId);
      expect(new Set(ids).size).toBe(4);
    }
  });

  it('correctId is one of the option wordIds', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 4);
    for (const q of qs) {
      const optionIds = q.options.map(o => o.wordId);
      expect(optionIds).toContain(q.correctId);
    }
  });

  it('distractors come from same bookId', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 8);
    for (const q of qs) {
      const correct = sampleWords.find(w => w.id === q.correctId)!;
      for (const opt of q.options) {
        if (opt.wordId === q.correctId) continue;
        const w = sampleWords.find(x => x.id === opt.wordId)!;
        expect(w.bookId).toBe(correct.bookId);
      }
    }
  });

  it('does not repeat correctId within a session', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 8);
    const correctIds = qs.map(q => q.correctId);
    expect(new Set(correctIds).size).toBe(correctIds.length);
  });

  it('throws if there are fewer than 4 words in the requested books', () => {
    expect(() => generateQuestions(sampleWords, ['cet6'], 10)).toThrow();
  });
});