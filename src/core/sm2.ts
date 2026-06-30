import { supermemo, SuperMemoGrade } from 'supermemo';
import { WordProgress, newWordProgress } from '../store/schema';

export interface AnswerSignal {
  correct: boolean;
  fast: boolean;
}

// SM-2 quality scale: 5=perfect, 4=correct w/ hesitation, 2=familiar but wrong,
// 0=total blackout. We don't currently surface 1 or 3 in the UI.
export function qualityFromAnswer(signal: AnswerSignal): number {
  if (signal.correct && signal.fast) return 5;
  if (signal.correct && !signal.fast) return 4;
  if (!signal.correct && !signal.fast) return 2;
  return 0;
}

export interface Sm2Input {
  quality: number;
}

export function applySm2(progress: WordProgress, quality: number, now: Date = new Date()): WordProgress {
  const smResult = supermemo(
    { interval: progress.interval, repetition: progress.repetitions, efactor: progress.easeFactor },
    quality as SuperMemoGrade
  );

  // Use setDate to add interval days; avoids DST drift that 24h*interval ms adds.
  const dueDate = new Date(now);
  dueDate.setDate(dueDate.getDate() + smResult.interval);

  let status: WordProgress['status'] = progress.status;
  if (progress.status === 'new') status = 'learning';
  if (smResult.repetition >= 5 && quality >= 4) status = 'mastered';
  if (quality < 4 && progress.status === 'mastered') status = 'review';

  return {
    ...progress,
    status,
    easeFactor: smResult.efactor,
    interval: smResult.interval,
    repetitions: smResult.repetition,
    dueDate: dueDate.toISOString(),
    lastReviewed: now.toISOString(),
    totalReviews: progress.totalReviews + 1,
    correctCount: progress.correctCount + (quality >= 4 ? 1 : 0),
  };
}
