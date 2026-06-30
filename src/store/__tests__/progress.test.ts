import AsyncStorage from '@react-native-async-storage/async-storage';
import { getProgress, getAllProgress, saveProgress, deleteProgress, newWordProgress } from '../progress';
import { WordProgress } from '../schema';

beforeEach(() => {
  jest.clearAllMocks();
});

describe('progress storage', () => {
  it('getProgress returns null when nothing stored', async () => {
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(null);
    const result = await getProgress('w1');
    expect(result).toBeNull();
    expect(AsyncStorage.getItem).toHaveBeenCalledWith('@progress/v1/w1');
  });

  it('saveProgress writes JSON to AsyncStorage', async () => {
    const p: WordProgress = newWordProgress('w1');
    await saveProgress(p);
    expect(AsyncStorage.setItem).toHaveBeenCalledWith('@progress/v1/w1', JSON.stringify(p));
  });

  it('getProgress parses JSON', async () => {
    const p: WordProgress = newWordProgress('w2');
    (AsyncStorage.getItem as jest.Mock).mockResolvedValue(JSON.stringify(p));
    const result = await getProgress('w2');
    expect(result).toEqual(p);
  });

  it('getAllProgress reads all progress keys and parses', async () => {
    const p1 = newWordProgress('w1');
    const p2 = newWordProgress('w2');
    (AsyncStorage.getAllKeys as jest.Mock).mockResolvedValue(['@progress/v1/w1', '@progress/v1/w2', '@settings/v1']);
    (AsyncStorage.multiGet as jest.Mock).mockResolvedValue([
      ['@progress/v1/w1', JSON.stringify(p1)],
      ['@progress/v1/w2', JSON.stringify(p2)],
      ['@settings/v1', '{}'],
    ]);
    const result = await getAllProgress();
    expect(result.size).toBe(2);
    expect(result.get('w1')).toEqual(p1);
    expect(result.get('w2')).toEqual(p2);
  });

  it('deleteProgress removes the key', async () => {
    await deleteProgress('w1');
    expect(AsyncStorage.removeItem).toHaveBeenCalledWith('@progress/v1/w1');
  });
});