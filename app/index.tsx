import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ProgressRing } from '../src/ui/ProgressRing';
import { getStats } from '../src/store/stats';
import { getAllProgress } from '../src/store/progress';
import { loadWords } from '../src/store/wordlist';

export default function Home() {
  const router = useRouter();
  const [vocab, setVocab] = useState(0);
  const [dueCount, setDueCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    (async () => {
      const stats = await getStats();
      setVocab(stats.estimatedVocab);
      const progressMap = await getAllProgress();
      const now = Date.now();
      let due = 0;
      for (const p of progressMap.values()) {
        if (p.status === 'mastered') continue;
        if (new Date(p.dueDate).getTime() <= now) due += 1;
      }
      setDueCount(due);
      await loadWords();
      setLoading(false);
    })();
  }, []);

  if (loading) {
    return (
      <View style={styles.center}><Text>加载中…</Text></View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>英语词汇</Text>
      <ProgressRing value={vocab} max={10000} label="预估词汇量" />
      <Card style={styles.card}>
        <Card.Content>
          <Text style={styles.cardTitle}>今日待办</Text>
          <Text style={styles.cardText}>到期复习：{dueCount} 个词</Text>
        </Card.Content>
      </Card>
      <View style={styles.buttons}>
        <Button mode="contained" onPress={() => router.push('/test')} style={styles.btn}>开始测试</Button>
        <Button mode="outlined" onPress={() => router.push('/learn')} style={styles.btn}>进入学习</Button>
        <Button mode="text" onPress={() => router.push('/stats')} style={styles.btn}>查看统计</Button>
        <Button mode="text" onPress={() => router.push('/settings')} style={styles.btn}>设置</Button>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 20, alignItems: 'center' },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 20 },
  card: { width: '100%', marginVertical: 12 },
  cardTitle: { fontSize: 16, fontWeight: 'bold', marginBottom: 4 },
  cardText: { fontSize: 14, color: '#555' },
  buttons: { width: '100%', marginTop: 12 },
  btn: { marginVertical: 6 },
});
