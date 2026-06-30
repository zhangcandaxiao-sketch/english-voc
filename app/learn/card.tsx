import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { loadWords } from '../../src/store/wordlist';
import { getProgress, saveProgress } from '../../src/store/progress';
import { newWordProgress, Word, WordProgress } from '../../src/store/schema';
import { applySm2, qualityFromAnswer } from '../../src/core/sm2';

export default function LearnCard() {
  const router = useRouter();
  const params = useLocalSearchParams<{ ids: string }>();
  const ids = (params.ids?.split(',') ?? []).filter(Boolean);

  const [words, setWords] = useState<Word[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [progress, setProgress] = useState<WordProgress | null>(null);
  const submitting = useRef(false);

  useEffect(() => {
    (async () => {
      const all = await loadWords();
      const subset = all.filter(w => ids.includes(w.id));
      setWords(subset);
      if (subset[0]) {
        const p = (await getProgress(subset[0].id)) ?? newWordProgress(subset[0].id);
        setProgress(p);
      }
    })();
  }, []);

  if (words.length === 0 || !progress) {
    return <View style={styles.center}><Text>加载中…</Text></View>;
  }

  if (idx >= words.length) {
    return (
      <View style={styles.center}>
        <Text style={styles.done}>学习完成！</Text>
        <Button mode="contained" onPress={() => router.replace('/')} style={styles.btn}>返回首页</Button>
      </View>
    );
  }

  const word = words[idx];

  const answer = async (correct: boolean, fast: boolean) => {
    if (submitting.current) return;
    submitting.current = true;
    try {
      const current = words[idx];
      const currentProgress = progress;
      const q = qualityFromAnswer({ correct, fast });
      const next = applySm2(currentProgress, q);
      await saveProgress(next);
      setIdx(i => i + 1);
      setFlipped(false);
      const w = words[idx + 1];
      if (w) {
        const np = (await getProgress(w.id)) ?? newWordProgress(w.id);
        setProgress(np);
      }
    } finally {
      submitting.current = false;
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.counter}>{idx + 1} / {words.length}</Text>
      <View style={styles.cardBox}>
        <Text style={styles.word}>{word.word}</Text>
        {word.phoneticUS && <Text style={styles.phonetic}>{word.phoneticUS}</Text>}
        {flipped ? (
          <View style={styles.defBox}>
            <Text style={styles.def}>{word.definitionCN}</Text>
            {word.examples.map((ex, i) => <Text key={i} style={styles.example}>• {ex}</Text>)}
          </View>
        ) : (
          <Button mode="outlined" onPress={() => setFlipped(true)} style={styles.flip}>显示释义</Button>
        )}
      </View>
      {flipped && (
        <View>
          <Button mode="contained" disabled={submitting.current} onPress={() => answer(true, true)} style={[styles.btn, { backgroundColor: '#4caf50' }]}>认识（快速）</Button>
          <Button mode="contained" disabled={submitting.current} onPress={() => answer(true, false)} style={[styles.btn, { backgroundColor: '#8bc34a' }]}>认识（慢）</Button>
          <Button mode="contained" disabled={submitting.current} onPress={() => answer(false, false)} style={[styles.btn, { backgroundColor: '#ff9800' }]}>模糊</Button>
          <Button mode="contained" disabled={submitting.current} onPress={() => answer(false, true)} style={[styles.btn, { backgroundColor: '#f44336' }]}>不认识</Button>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  counter: { textAlign: 'center', color: '#666', marginBottom: 16 },
  cardBox: { backgroundColor: '#fafafa', borderRadius: 12, padding: 24, alignItems: 'center', marginVertical: 16, minHeight: 240, justifyContent: 'center' },
  word: { fontSize: 40, fontWeight: 'bold' },
  phonetic: { color: '#888', marginTop: 4 },
  defBox: { marginTop: 16, alignItems: 'center' },
  def: { fontSize: 18, color: '#222', textAlign: 'center', marginBottom: 12 },
  example: { color: '#555', marginVertical: 2 },
  flip: { marginTop: 16 },
  btn: { marginVertical: 4 },
  done: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
});
