import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Share, Alert } from 'react-native';
import { Button, Card, Checkbox, TextInput } from 'react-native-paper';
import { ALL_BOOKS, BOOK_LABEL, BookId, UserSettings, DEFAULT_SETTINGS } from '../src/store/schema';
import { getSettings, saveSettings } from '../src/store/settings';
import { exportBackup, importBackup } from '../src/store/backup';

export default function Settings() {
  const [s, setS] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [importText, setImportText] = useState('');
  const [exportedJson, setExportedJson] = useState<string>('');
  // Serializes concurrent updates so a fast toggle spam doesn't lose writes
  // (each write reads the latest persisted settings before merging).
  const writeQueue = useRef<Promise<void>>(Promise.resolve());

  useEffect(() => {
    (async () => {
      setS(await getSettings());
    })();
  }, []);

  const update = (patch: Partial<UserSettings>) => {
    const next = { ...s, ...patch };
    setS(next);
    writeQueue.current = writeQueue.current
      .then(() => saveSettings(next))
      .catch(err => {
        Alert.alert('保存失败', String(err));
      });
  };

  const toggleBook = (b: BookId) => {
    const has = s.selectedBooks.includes(b);
    const next = has ? s.selectedBooks.filter(x => x !== b) : Array.from(new Set([...s.selectedBooks, b]));
    update({ selectedBooks: next });
  };

  const handleExport = async () => {
    const json = await exportBackup();
    setExportedJson(json);
    try {
      await Share.share({ message: json });
    } catch {}
  };

  const handleImport = async () => {
    if (!importText.trim()) return;
    try {
      const result = await importBackup(importText.trim());
      Alert.alert('导入成功', `恢复 ${result.progressCount} 条进度记录`);
      setImportText('');
      setS(await getSettings());
    } catch (e) {
      Alert.alert('导入失败', String(e));
    }
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>设置</Text>

      <Card style={styles.card}>
        <Card.Title title="每日新词 / 复习上限" />
        <Card.Content>
          <TextInput
            label="每日新词数"
            value={String(s.dailyNewWords)}
            keyboardType="numeric"
            onChangeText={t => update({ dailyNewWords: Math.max(0, Number(t) || 0) })}
            style={styles.input}
          />
          <TextInput
            label="每日复习上限"
            value={String(s.dailyReviewLimit)}
            keyboardType="numeric"
            onChangeText={t => update({ dailyReviewLimit: Math.max(0, Number(t) || 0) })}
            style={styles.input}
          />
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="启用词库" />
        <Card.Content>
          {ALL_BOOKS.map(b => (
            <Checkbox.Item
              key={b}
              label={BOOK_LABEL[b]}
              status={s.selectedBooks.includes(b) ? 'checked' : 'unchecked'}
              onPress={() => toggleBook(b)}
            />
          ))}
        </Card.Content>
      </Card>

      <Card style={styles.card}>
        <Card.Title title="备份" />
        <Card.Content>
          <Button mode="contained" onPress={handleExport} style={styles.btn}>导出 JSON 备份</Button>
          <TextInput
            label="粘贴 JSON 以导入"
            value={importText}
            onChangeText={setImportText}
            multiline
            numberOfLines={6}
            style={styles.input}
          />
          <Button mode="outlined" onPress={handleImport} style={styles.btn}>导入</Button>
          {exportedJson && (
            <Text style={styles.preview} numberOfLines={3}>{exportedJson}</Text>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 12 },
  card: { marginVertical: 6 },
  input: { marginVertical: 6, backgroundColor: '#fff' },
  btn: { marginVertical: 6 },
  preview: { color: '#888', fontSize: 12, marginTop: 6 },
});
