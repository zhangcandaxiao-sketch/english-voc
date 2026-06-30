import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserStats, VocabHistoryPoint, DEFAULT_STATS, BookId, ALL_BOOKS } from './schema';

const KEY = '@stats/v1';

function mergeStats(base: UserStats, override: Partial<UserStats>): UserStats {
  return {
    ...base,
    ...override,
    estimatedByBook: { ...base.estimatedByBook, ...(override.estimatedByBook ?? {}) },
    history: override.history ?? base.history,
  };
}

export async function getStats(): Promise<UserStats> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return DEFAULT_STATS;
  return mergeStats(DEFAULT_STATS, JSON.parse(raw) as Partial<UserStats>);
}

export async function saveStats(s: UserStats): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}

export async function recordVocabEstimate(estimate: number, now: Date = new Date()): Promise<UserStats> {
  const stats = await getStats();
  const today = now.toISOString().slice(0, 10);
  const last = stats.lastActiveDate;
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);

  let streak = stats.streakDays;
  if (last === today) {
    // already counted today
  } else if (last === yesterday) {
    streak += 1;
  } else {
    streak = 1;
  }

  const history = [...stats.history, { date: today, estimatedVocab: estimate }];
  if (history.length > 365) history.splice(0, history.length - 365);

  const next: UserStats = {
    ...stats,
    estimatedVocab: estimate,
    totalTests: stats.totalTests + 1,
    streakDays: streak,
    lastActiveDate: today,
    history,
  };
  await saveStats(next);
  return next;
}

// Streak credit for any learning/review activity (not just tests).
export async function bumpStreak(now: Date = new Date()): Promise<UserStats> {
  const stats = await getStats();
  const today = now.toISOString().slice(0, 10);
  if (stats.lastActiveDate === today) return stats;
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);
  const streak = stats.lastActiveDate === yesterday ? stats.streakDays + 1 : 1;
  const next: UserStats = { ...stats, streakDays: streak, lastActiveDate: today };
  await saveStats(next);
  return next;
}

export async function recordBookEstimate(book: BookId, estimate: number): Promise<UserStats> {
  const stats = await getStats();
  const next: UserStats = {
    ...stats,
    estimatedByBook: { ...stats.estimatedByBook, [book]: estimate },
  };
  await saveStats(next);
  return next;
}

export async function bumpTotalTests(): Promise<UserStats> {
  const stats = await getStats();
  const next: UserStats = { ...stats, totalTests: stats.totalTests + 1 };
  await saveStats(next);
  return next;
}
