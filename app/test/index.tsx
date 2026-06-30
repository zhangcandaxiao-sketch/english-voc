import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Checkbox, RadioButton, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ALL_BOOKS, BOOK_LABEL, BookId } from '../../src/store/schema';
import { getSettings } from '../../src/store/settings';

const QUESTION_COUNTS = [30, 50, 100];

export default function TestConfig() {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<BookId, boolean>>({
    cet4: true, cet6: true, kaoyan: false, ielts: false, toefl: false,
  });
  const [count, setCount] = useState(50);

  useEffect(() => {
    (async () => {
      const settings = await getSettings();
      const next: Record<BookId, boolean> = { cet4: false, cet6: false, kaoyan: false, ielts: false, toefl: false };
      for (const b of settings.selectedBooks) next[b] = true;
      setSelected(next);
    })();
  }, []);

  const toggle = (id: BookId) => setSelected(s => ({ ...s, [id]: !s[id] }));
  const bookIds = ALL_BOOKS.filter(b => selected[b]);

  const start = () => {
    if (bookIds.length === 0) return;
    router.push({ pathname: '/test/session', params: { books: bookIds.join(','), count: String(count) } });
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>配置测试</Text>
      <Card style={styles.card}>
        <Card.Title title="选择词库" />
        <Card.Content>
          {ALL_BOOKS.map(b => (
            <Checkbox.Item key={b} label={BOOK_LABEL[b]} status={selected[b] ? 'checked' : 'unchecked'} onPress={() => toggle(b)} />
          ))}
        </Card.Content>
      </Card>
      <Card style={styles.card}>
        <Card.Title title="题目数量" />
        <Card.Content>
          <RadioButton.Group onValueChange={v => setCount(Number(v))} value={String(count)}>
            {QUESTION_COUNTS.map(n => (
              <RadioButton.Item key={n} label={`${n} 题`} value={String(n)} />
            ))}
          </RadioButton.Group>
        </Card.Content>
      </Card>
      <Button mode="contained" onPress={start} disabled={bookIds.length === 0} style={styles.start}>
        开始测试
      </Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  card: { marginVertical: 8 },
  start: { marginTop: 16, paddingVertical: 6 },
});
