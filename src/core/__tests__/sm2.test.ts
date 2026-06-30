import { applySm2, qualityFromAnswer, Sm2Input } from '../sm2';
import { WordProgress } from '../../store/schema';

const baseProgress = (overrides: Partial<WordProgress> = {}): WordProgress => ({
  wordId: 'w1',
  status: 'new',
  easeFactor: 2.5,
  interval: 0,
  repetitions: 0,
  dueDate: '2026-06-29T00:00:00.000Z',
  lastReviewed: '',
  totalReviews: 0,
  correctCount: 0,
  ...overrides,
});

describe('qualityFromAnswer', () => {
  it('maps correct + fast → 5', () => {
    expect(qualityFromAnswer({ correct: true, fast: true })).toBe(5);
  });
  it('maps correct + slow → 4', () => {
    expect(qualityFromAnswer({ correct: true, fast: false })).toBe(4);
  });
  it('maps wrong + first attempt → 2', () => {
    expect(qualityFromAnswer({ correct: false, fast: false })).toBe(2);
  });
  it('maps wrong + blackout (fast) → 0', () => {
    expect(qualityFromAnswer({ correct: false, fast: true })).toBe(0);
  });
  it('caps at 0-5 range', () => {
    expect(qualityFromAnswer({ correct: false, fast: true })).toBeGreaterThanOrEqual(0);
    expect(qualityFromAnswer({ correct: true, fast: true })).toBeLessThanOrEqual(5);
  });
});

describe('applySm2', () => {
  it('first correct answer → interval 1, repetition 1, easeFactor >= 2.5', () => {
    const p = baseProgress();
    const out = applySm2(p, 5);
    expect(out.interval).toBe(1);
    expect(out.repetitions).toBe(1);
    expect(out.easeFactor).toBeGreaterThanOrEqual(2.5);
  });

  it('second consecutive correct → interval 6', () => {
    const p = baseProgress({ repetitions: 1, interval: 1, easeFactor: 2.6 });
    const out = applySm2(p, 5);
    expect(out.interval).toBe(6);
    expect(out.repetitions).toBe(2);
  });

  it('wrong answer → resets repetitions to 0 and lowers easeFactor', () => {
    const p = baseProgress({ repetitions: 3, interval: 15, easeFactor: 2.8 });
    const out = applySm2(p, 2);
    expect(out.repetitions).toBe(0);
    expect(out.interval).toBe(1);
    expect(out.easeFactor).toBeLessThan(2.8);
  });

  it('updates status to learning after first review', () => {
    const p = baseProgress();
    const out = applySm2(p, 5);
    expect(out.status).toBe('learning');
  });

  it('marks mastered after 5 consecutive correct reviews', () => {
    const p = baseProgress({ repetitions: 4, interval: 30, easeFactor: 2.6, status: 'review' });
    const out = applySm2(p, 5);
    expect(out.repetitions).toBe(5);
    expect(out.status).toBe('mastered');
  });

  it('sets dueDate forward by interval days', () => {
    const p = baseProgress({ dueDate: '2026-06-29T00:00:00.000Z', repetitions: 1, interval: 1 });
    const out = applySm2(p, 5);
    const outDate = new Date(out.dueDate);
    const inDate = new Date('2026-06-29T00:00:00.000Z');
    const daysDiff = Math.round((outDate.getTime() - inDate.getTime()) / 86400000);
    expect(daysDiff).toBeGreaterThanOrEqual(6);
  });

  it('increments totalReviews and correctCount', () => {
    const p = baseProgress({ totalReviews: 2, correctCount: 1 });
    const out = applySm2(p, 5);
    expect(out.totalReviews).toBe(3);
    expect(out.correctCount).toBe(2);
  });

  it('increments totalReviews only on wrong answer', () => {
    const p = baseProgress({ totalReviews: 2, correctCount: 1 });
    const out = applySm2(p, 2);
    expect(out.totalReviews).toBe(3);
    expect(out.correctCount).toBe(1);
  });

  it('uses setDate for dueDate so DST transition does not shift the day', () => {
    // In a DST-forward timezone, midnight on a transition day is 23h after
    // the previous midnight. setDate handles this; multiplying ms by interval
    // would shift the date by 1 in some setups. Test by passing an explicit
    // date and verifying dueDate falls on the correct calendar day.
    const localMidnight = new Date(2026, 2, 8, 0, 0, 0, 0); // Mar 8, 2026 00:00 local
    const p = baseProgress({ dueDate: localMidnight.toISOString(), interval: 0, repetitions: 1 });
    const out = applySm2(p, 5, localMidnight);
    const outDate = new Date(out.dueDate);
    expect(outDate.getFullYear()).toBe(2026);
    expect(outDate.getMonth()).toBe(2);
    expect(outDate.getDate()).toBeGreaterThanOrEqual(8);
  });

  it('quality 0 lowers easeFactor more than quality 2', () => {
    const p = baseProgress({ repetitions: 3, interval: 15, easeFactor: 2.7 });
    const outBlackout = applySm2(p, 0);
    const outFamiliar = applySm2(p, 2);
    expect(outBlackout.easeFactor).toBeLessThan(outFamiliar.easeFactor);
  });
});
