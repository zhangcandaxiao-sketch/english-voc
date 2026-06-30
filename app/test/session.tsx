import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, ProgressBar } from 'react-native-paper';
import { useRouter, useLocalSearchParams } from 'expo-router';
import { Choice } from '../../src/ui/Choice';
import { loadWords } from '../../src/store/wordlist';
import { generateQuestions } from '../../src/core/question-generator';
import { estimateVocab } from '../../src/core/vocab-estimator';
import { recordVocabEstimate } from '../../src/store/stats';
import { Word, BookId, TestQuestion, TestAnswer } from '../../src/store/schema';

export default function TestSession() {
  const router = useRouter();
  const params = useLocalSearchParams<{ books: string; count: string }>();
  const bookIds = (params.books?.split(',') ?? []) as BookId[];
  const total = Number(params.count ?? 50);

  const [words, setWords] = useState<Word[]>([]);
  const [questions, setQuestions] = useState<TestQuestion[]>([]);
  const [answers, setAnswers] = useState<TestAnswer[]>([]);
  const [idx, setIdx] = useState(0);
  const [showResult, setShowResult] = useState<string | null>(null);
  const questionStart = useRef<number>(Date.now());

  useEffect(() => {
    (async () => {
      const w = await loadWords();
      setWords(w);
      const qs = generateQuestions(w, bookIds, Math.min(total, w.filter(x => bookIds.includes(x.bookId)).length));
      setQuestions(qs);
      questionStart.current = Date.now();
    })();
  }, []);

  if (questions.length === 0) {
    return <View style={styles.center}><Text>准备题目中…</Text></View>;
  }

  if (idx >= questions.length) {
    return <ResultPage words={words} questions={questions} answers={answers} />;
  }

  const q = questions[idx];
  const word = words.find(w => w.id === q.wordId)!;
  const progress = idx / questions.length;

  const select = (optionId: string) => {
    if (showResult) return;
    const isCorrect = optionId === q.correctId;
    const now = Date.now();
    const ans: TestAnswer = {
      wordId: q.wordId,
      selectedId: optionId,
      correct: isCorrect,
      answeredAt: new Date(now).toISOString(),
      responseTimeMs: now - questionStart.current,
    };
    setAnswers(a => [...a, ans]);
    setShowResult(optionId);
    setTimeout(() => {
      setShowResult(null);
      questionStart.current = Date.now();
      setIdx(i => i + 1);
    }, 800);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <ProgressBar progress={progress} />
      <Text style={styles.counter}>{idx + 1} / {questions.length}</Text>
      <Text style={styles.word}>{word.word}</Text>
      {word.phoneticUS && <Text style={styles.phonetic}>{word.phoneticUS}</Text>}
      {q.options.map(opt => {
        const w = words.find(x => x.id === opt.wordId);
        const isCorrectChoice = showResult && opt.wordId === q.correctId;
        const isWrongChoice = showResult && opt.wordId === showResult && opt.wordId !== q.correctId;
        return (
          <Choice
            key={opt.wordId}
            label={w?.definitionCN ?? ''}
            selected={showResult === opt.wordId}
            correct={isCorrectChoice ? true : isWrongChoice ? false : null}
            onPress={() => select(opt.wordId)}
            disabled={!!showResult}
          />
        );
      })}
    </ScrollView>
  );
}

function ResultPage({ words, questions, answers }: { words: Word[]; questions: TestQuestion[]; answers: TestAnswer[] }) {
  const router = useRouter();
  const [estimate, setEstimate] = useState<number | null>(null);

  useEffect(() => {
    (async () => {
      const session = {
        id: 'live', startedAt: new Date().toISOString(),
        bookIds: [] as BookId[], totalQuestions: questions.length, questions, answers,
      };
      const est = estimateVocab(session, words);
      setEstimate(est);
      await recordVocabEstimate(est);
    })();
  }, []);

  const correctCount = answers.filter(a => a.correct).length;
  const accuracy = answers.length > 0 ? Math.round((correctCount / answers.length) * 100) : 0;
  const avgTime = answers.length > 0
    ? Math.round(answers.reduce((s, a) => s + a.responseTimeMs, 0) / answers.length / 100) / 10
    : 0;

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>测试结果</Text>
      <Text style={styles.bigNumber}>{estimate ?? '—'}</Text>
      <Text style={styles.label}>预估词汇量</Text>
      <Text style={styles.subText}>答对 {correctCount} / {answers.length}（{accuracy}%）</Text>
      <Text style={styles.subText}>平均每题 {avgTime}s</Text>
      <Button mode="contained" onPress={() => router.replace('/')} style={styles.btn}>返回首页</Button>
      <Button mode="outlined" onPress={() => router.replace('/review')} style={styles.btn}>查看错题</Button>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  counter: { textAlign: 'center', marginVertical: 8, color: '#666' },
  word: { fontSize: 36, fontWeight: 'bold', textAlign: 'center', marginVertical: 12 },
  phonetic: { textAlign: 'center', color: '#888', marginBottom: 12 },
  title: { fontSize: 24, fontWeight: 'bold', textAlign: 'center', marginVertical: 16 },
  bigNumber: { fontSize: 64, fontWeight: 'bold', textAlign: 'center', color: '#4caf50' },
  label: { textAlign: 'center', fontSize: 16, color: '#666', marginBottom: 12 },
  subText: { textAlign: 'center', fontSize: 14, color: '#888', marginBottom: 4 },
  btn: { marginVertical: 6 },
});
