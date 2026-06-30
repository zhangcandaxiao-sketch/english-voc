import AsyncStorage from '@react-native-async-storage/async-storage';
import { WordProgress, newWordProgress } from './schema';

export { newWordProgress };

const KEY_PREFIX = '@progress/v1/';
const key = (wordId: string) => `${KEY_PREFIX}${wordId}`;

export async function getProgress(wordId: string): Promise<WordProgress | null> {
  const raw = await AsyncStorage.getItem(key(wordId));
  if (!raw) return null;
  return JSON.parse(raw) as WordProgress;
}

export async function saveProgress(p: WordProgress): Promise<void> {
  await AsyncStorage.setItem(key(p.wordId), JSON.stringify(p));
}

export async function deleteProgress(wordId: string): Promise<void> {
  await AsyncStorage.removeItem(key(wordId));
}

export async function getAllProgress(): Promise<Map<string, WordProgress>> {
  const allKeys = await AsyncStorage.getAllKeys();
  const pairs = await AsyncStorage.multiGet(allKeys);
  const map = new Map<string, WordProgress>();
  for (const [k, v] of pairs) {
    if (!k.startsWith(KEY_PREFIX) || !v) continue;
    const wordId = k.slice(KEY_PREFIX.length);
    map.set(wordId, JSON.parse(v) as WordProgress);
  }
  return map;
}