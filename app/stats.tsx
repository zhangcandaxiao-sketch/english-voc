import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Card } from 'react-native-paper';
import { getStats } from '../src/store/stats';
import { getAllProgress } from '../src/store/progress';
import { loadWords } from '../src/store/wordlist';
import { UserStats, BookId, BOOK_LABEL, ALL_BOOKS } from '../src/store/schema';

export default function Stats() {
  const [stats, setStats] = useState<UserStats | null>(null);
  const [learnedByBook, setLearnedByBook] = useState<Record<BookId, number>>({ cet4: 0, cet6: 0, kaoyan: 0, ielts: 0, toefl: 0 });

  useEffect(() => {
    (async () => {
      const s = await getStats();
      setStats(s);
      const progress = await getAllProgress();
      const words = await loadWords();
      const wordById = new Map(words.map(w => [w.id, w]));
      const counts: Record<BookId, number> = { cet4: 0, cet6: 0, kaoyan: 0, ielts: 0, toefl: 0 };
      for (const p of progress.values()) {
        const w = wordById.get(p.wordId);
        if (!w) continue;
        // A word is "learned" once it has been reviewed at least once.
        if (p.totalReviews > 0) counts[w.bookId] += 1;
      }
      setLearnedByBook(counts);
    })();
  }, []);

  if (!stats) return <View style={styles.center}><Text>加载中…</Text></View>;

  const recent = stats.history.slice(-10);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>统计</Text>
      <Card style={styles.card}>
        <Card.Title title="总体" />
        <Card.Content>
          <Text>预估词汇量：{stats.estimatedVocab}</Text>
          <Text>测试次数：{stats.totalTests}</Text>
          <Text>连续天数：{stats.streakDays}</Text>
        </Card.Content>
      </Card>
      <Card style={styles.card}>
        <Card.Title title="各词库已学" />
        <Card.Content>
          {ALL_BOOKS.map(b => (
            <Text key={b}>{BOOK_LABEL[b]}：{learnedByBook[b]} 个</Text>
          ))}
        </Card.Content>
      </Card>
      <Card style={styles.card}>
        <Card.Title title="最近测试" />
        <Card.Content>
          {recent.length === 0 && <Text style={styles.muted}>暂无</Text>}
          {recent.map((p, i) => (
            <Text key={i}>{p.date}: {p.estimatedVocab}</Text>
          ))}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  card: { marginVertical: 6 },
  muted: { color: '#888' },
});
