import AsyncStorage from '@react-native-async-storage/async-storage';
import { Word } from './schema';
import bundledWords from '../data/words.json';

const KEY = '@words/v1';

// In-memory cache to avoid re-parsing a 6.6MB JSON on every call. Words are
// static and identical across the app's lifetime.
let cache: Word[] | null = null;

export async function loadWords(): Promise<Word[]> {
  if (cache) return cache;
  const cached = await AsyncStorage.getItem(KEY);
  if (cached) {
    cache = JSON.parse(cached) as Word[];
    return cache;
  }
  cache = bundledWords as Word[];
  await AsyncStorage.setItem(KEY, JSON.stringify(cache));
  return cache;
}

export async function refreshWords(): Promise<Word[]> {
  cache = bundledWords as Word[];
  await AsyncStorage.setItem(KEY, JSON.stringify(cache));
  return cache;
}
