import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { loadWords } from '../../src/store/wordlist';
import { getAllProgress, saveProgress } from '../../src/store/progress';
import { getSettings } from '../../src/store/settings';
import { bumpStreak } from '../../src/store/stats';
import { Word, WordProgress } from '../../src/store/schema';
import { applySm2, qualityFromAnswer } from '../../src/core/sm2';

export default function Review() {
  const router = useRouter();
  const [words, setWords] = useState<Word[]>([]);
  const [dueWords, setDueWords] = useState<Word[]>([]);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState<WordProgress | null>(null);
  const [flipped, setFlipped] = useState(false);
  const [reviewedCount, setReviewedCount] = useState(0);
  const submitting = useRef(false);

  useEffect(() => {
    (async () => {
      const all = await loadWords();
      setWords(all);
      const [progressMap, settings] = await Promise.all([getAllProgress(), getSettings()]);
      const now = Date.now();
      const due = all
        .filter(w => {
          const p = progressMap.get(w.id);
          if (!p) return false;
          if (p.status === 'mastered') return false;
          return new Date(p.dueDate).getTime() <= now;
        })
        .slice(0, settings.dailyReviewLimit);
      setDueWords(due);
      if (due[0]) {
        setProgress(progressMap.get(due[0].id) ?? null);
      }
    })();
  }, []);

  if (dueWords.length === 0) {
    return (
      <View style={styles.center}>
        <Text style={styles.empty}>暂无到期复习 🎉</Text>
        <Button mode="contained" onPress={() => router.replace('/')} style={styles.btn}>返回首页</Button>
      </View>
    );
  }

  if (idx >= dueWords.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.done}>复习完成！</Text>
        <Text style={styles.subText}>今日已复习 {reviewedCount} 个词</Text>
        <Button mode="contained" onPress={() => router.replace('/')} style={styles.btn}>返回首页</Button>
      </View>
    );
  }

  const word = dueWords[idx];

  const answer = async (correct: boolean) => {
    if (submitting.current || !progress) return;
    submitting.current = true;
    try {
      const q = qualityFromAnswer({ correct, fast: true });
      const next = applySm2(progress, q);
      await saveProgress(next);
      setReviewedCount(c => c + 1);
      setIdx(i => i + 1);
      setFlipped(false);
      const w = dueWords[idx + 1];
      if (w) {
        const map = await getAllProgress();
        setProgress(map.get(w.id) ?? null);
      }
      void bumpStreak();
    } finally {
      submitting.current = false;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.counter}>{idx + 1} / {dueWords.length}</Text>
      <View style={styles.cardBox}>
        <Text style={styles.word}>{word.word}</Text>
        {word.phoneticUS && <Text style={styles.phonetic}>{word.phoneticUS}</Text>}
        {flipped ? (
          <Text style={styles.def}>{word.definitionCN}</Text>
        ) : (
          <Button mode="outlined" onPress={() => setFlipped(true)} style={styles.flip}>显示释义</Button>
        )}
      </View>
      {flipped && (
        <View>
          <Button mode="contained" disabled={submitting.current} onPress={() => answer(true)} style={[styles.btn, { backgroundColor: '#4caf50' }]}>认识</Button>
          <Button mode="contained" disabled={submitting.current} onPress={() => answer(false)} style={[styles.btn, { backgroundColor: '#f44336' }]}>不认识</Button>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  empty: { fontSize: 18, marginBottom: 16 },
  done: { fontSize: 22, fontWeight: 'bold', marginBottom: 8 },
  subText: { fontSize: 14, color: '#666', marginBottom: 16 },
  counter: { textAlign: 'center', color: '#666', marginBottom: 16 },
  cardBox: { backgroundColor: '#fafafa', borderRadius: 12, padding: 24, alignItems: 'center', marginVertical: 16, minHeight: 220, justifyContent: 'center' },
  word: { fontSize: 36, fontWeight: 'bold' },
  phonetic: { color: '#888', marginTop: 4 },
  def: { fontSize: 18, color: '#222', marginTop: 16, textAlign: 'center' },
  flip: { marginTop: 16 },
  btn: { marginVertical: 6 },
});
