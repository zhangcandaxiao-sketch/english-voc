import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserSettings, DEFAULT_SETTINGS } from './schema';

const KEY = '@settings/v1';

export async function getSettings(): Promise<UserSettings> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return DEFAULT_SETTINGS;
  return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
}

export async function saveSettings(s: UserSettings): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}