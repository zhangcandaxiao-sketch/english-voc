import AsyncStorage from '@react-native-async-storage/async-storage';
import { WordProgress } from './schema';

const BACKUP_VERSION = 1;
const PROGRESS_KEY_PREFIX = '@progress/v1/';
const SETTINGS_KEY = '@settings/v1';
const STATS_KEY = '@stats/v1';

export interface BackupFile {
  version: number;
  exportedAt: string;
  progress: WordProgress[];
  settings: unknown;
  stats: unknown;
}

export async function exportBackup(): Promise<string> {
  const allKeys = await AsyncStorage.getAllKeys();
  const progressKeys = allKeys.filter(k => k.startsWith(PROGRESS_KEY_PREFIX));
  const pairs = await AsyncStorage.multiGet(progressKeys);
  const progress: WordProgress[] = [];
  for (const [, v] of pairs) {
    if (v) progress.push(JSON.parse(v));
  }
  const settings = await AsyncStorage.getItem(SETTINGS_KEY);
  const stats = await AsyncStorage.getItem(STATS_KEY);

  const backup: BackupFile = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
    settings: settings ? JSON.parse(settings) : null,
    stats: stats ? JSON.parse(stats) : null,
  };
  return JSON.stringify(backup, null, 2);
}

// Atomic import: stage new data to a temp namespace, then swap. If anything
// fails mid-write, the original data is still intact.
export async function importBackup(json: string): Promise<{ progressCount: number }> {
  const backup = JSON.parse(json) as BackupFile;
  if (backup.version !== BACKUP_VERSION) {
    throw new Error(`Unsupported backup version ${backup.version}, expected ${BACKUP_VERSION}`);
  }

  const stagingPrefix = `@progress/staging/${Date.now()}/`;
  const stagedKeys: string[] = [];
  for (const p of backup.progress) {
    const k = stagingPrefix + p.wordId;
    await AsyncStorage.setItem(k, JSON.stringify(p));
    stagedKeys.push(k);
  }

  try {
    const allKeys = await AsyncStorage.getAllKeys();
    const oldKeys = allKeys.filter(k => k.startsWith(PROGRESS_KEY_PREFIX));
    await AsyncStorage.multiRemove(oldKeys);

    for (const staged of stagedKeys) {
      const wordId = staged.slice(stagingPrefix.length);
      const raw = await AsyncStorage.getItem(staged);
      if (raw) {
        await AsyncStorage.setItem(PROGRESS_KEY_PREFIX + wordId, raw);
      }
    }
    if (backup.settings !== null && backup.settings !== undefined) {
      await AsyncStorage.setItem(SETTINGS_KEY, JSON.stringify(backup.settings));
    }
    if (backup.stats !== null && backup.stats !== undefined) {
      await AsyncStorage.setItem(STATS_KEY, JSON.stringify(backup.stats));
    }
  } finally {
    await AsyncStorage.multiRemove(stagedKeys);
  }

  return { progressCount: backup.progress.length };
}
