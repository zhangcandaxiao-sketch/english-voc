import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { loadWords } from '../../src/store/wordlist';
import { getAllProgress, saveProgress } from '../../src/store/progress';
import { newWordProgress, WordProgress, Word, BookId } from '../../src/store/schema';
import { getSettings } from '../../src/store/settings';

const LEARN_PREVIEW_COUNT = 5;

export default function LearnIndex() {
  const router = useRouter();
  const [queue, setQueue] = useState<{ word: Word; progress: WordProgress }[]>([]);

  useEffect(() => {
    (async () => {
      const words = await loadWords();
      const settings = await getSettings();
      const progressMap = await getAllProgress();
      const now = Date.now();

      const dueWords = words
        .filter(w => settings.selectedBooks.includes(w.bookId))
        .map(w => {
          const p = progressMap.get(w.id) ?? newWordProgress(w.id);
          return { word: w, progress: p };
        })
        .filter(({ progress }) => {
          if (progress.status === 'mastered') return false;
          const dueTime = new Date(progress.dueDate).getTime();
          return dueTime <= now;
        })
        .slice(0, settings.dailyNewWords);

      setQueue(dueWords);
    })();
  }, []);

  if (queue.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>今日学习已全部完成 🎉</Text>
        <Button mode="contained" onPress={() => router.replace('/')} style={styles.btn}>返回首页</Button>
      </View>
    );
  }

  const start = () => {
    const ids = queue.map(q => q.word.id).join(',');
    router.push({ pathname: '/learn/card', params: { ids } });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>今日学习</Text>
      <Text style={styles.subtitle}>共 {queue.length} 个词待学习</Text>
      {queue.slice(0, LEARN_PREVIEW_COUNT).map(({ word }) => (
        <Text key={word.id} style={styles.preview}>{word.word}</Text>
      ))}
      {queue.length > LEARN_PREVIEW_COUNT && <Text style={styles.more}>… 还有 {queue.length - LEARN_PREVIEW_COUNT} 个</Text>}
      <Button mode="contained" onPress={start} style={styles.btn}>开始学习</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  empty: { fontSize: 18, marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 14, color: '#666', marginBottom: 16 },
  preview: { fontSize: 18, padding: 8, color: '#333' },
  more: { color: '#888', marginBottom: 16 },
  btn: { marginTop: 16 },
});
