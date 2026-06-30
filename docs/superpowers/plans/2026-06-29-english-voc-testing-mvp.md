# English Voc Testing App — Phase 1 MVP Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Ship a local-only React Native + Expo app on phone (via Expo Go) that lets the user test vocabulary size across CET-4/6/考研/雅思/托福 and do daily SM-2 spaced repetition review. All data stored locally. No accounts, no cloud.

**Architecture:** Expo SDK 51 + TypeScript + expo-router for navigation. `supermemo` npm package wraps SM-2. Vocab size estimator uses classical frequency-band sampling (testyourvocab.com method). Word lists fetched from `kajweb/dict` GitHub repo by a build script and merged into `src/data/words.json` (gitignored). AsyncStorage stores user progress, settings, and history.

**Tech Stack:** Expo SDK 51, TypeScript, expo-router, react-native-paper, @react-native-async-storage/async-storage, supermemo, jest + ts-jest, Node.js (for build script).

**Reference Design:** `C:\Users\16008\.claude\plans\e-desktop-me-os-context-projects-englis-rosy-shannon.md`

---

## File Structure

Project files to create:

```
english-voc-testing/
├── package.json                          # deps + scripts
├── tsconfig.json                         # TS config (extends expo/tsconfig.base)
├── app.json                              # Expo app config (name, slug, scheme)
├── babel.config.js                       # for expo-router
├── jest.config.js                        # ts-jest preset
├── jest.setup.js                         # AsyncStorage mock
├── .gitignore                            # node_modules, .expo, words.json, ios/android
├── app/                                  # expo-router file routes
│   ├── _layout.tsx                       # Root layout + PaperProvider
│   ├── index.tsx                         # Home page
│   ├── test/
│   │   ├── index.tsx                     # Test config (pick books, qty)
│   │   └── session.tsx                   # Test in progress
│   ├── learn/
│   │   ├── index.tsx                     # Today's learn queue
│   │   └── card.tsx                      # Single card flip interaction
│   ├── review/index.tsx                  # Due + wrong words
│   ├── stats.tsx                         # Vocab history, coverage
│   └── settings.tsx                      # Daily limits, import/export
├── src/
│   ├── core/
│   │   ├── sm2.ts                        # SM-2 wrapper using supermemo
│   │   ├── vocab-estimator.ts            # Frequency-band extrapolation
│   │   ├── question-generator.ts         # 4-choice distractor algorithm
│   │   └── __tests__/
│   │       ├── sm2.test.ts
│   │       ├── vocab-estimator.test.ts
│   │       └── question-generator.test.ts
│   ├── store/
│   │   ├── schema.ts                     # All TS types
│   │   ├── progress.ts                   # WordProgress CRUD
│   │   ├── settings.ts                   # UserSettings CRUD
│   │   ├── stats.ts                      # UserStats CRUD
│   │   ├── backup.ts                     # JSON export/import
│   │   └── __tests__/
│   │       └── progress.test.ts
│   ├── data/
│   │   └── words.json                    # build script output, gitignored
│   └── ui/
│       ├── WordCard.tsx
│       ├── Choice.tsx
│       └── ProgressRing.tsx
└── scripts/
    └── build-wordlist.ts                 # fetches kajweb/dict, writes words.json
```

---

## Task 1: Scaffold Expo Project with TypeScript

**Files:**
- Create: `english-voc-testing/` (entire directory)

- [ ] **Step 1: Create Expo TypeScript starter project**

Run from `E:\Desktop\me-os\context\projects\`:
```bash
cd "E:/Desktop/me-os/context/projects/"
npx create-expo-app@latest "english voc testing" --template blank-typescript
```
Expected: directory `english voc testing/` created with package.json, App.tsx, tsconfig.json, app.json, node_modules/.

- [ ] **Step 2: Verify dev server can boot**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo --version
```
Expected: prints version like `0.x.x` (no errors).

- [ ] **Step 3: Init git and commit baseline**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git init
git add .
git commit -m "feat: scaffold Expo TypeScript starter"
```
Expected: commit created. Note: existing me-os parent git may shadow; if so, run `git init` inside the project subdir only.

- [ ] **Step 4: Add Expo Router (replaces App.tsx with file-based routing)**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo install expo-router react-native-safe-area-context react-native-screens expo-linking expo-constants expo-status-bar
```

- [ ] **Step 5: Configure app.json for expo-router**

Modify `app.json` (the file expo-cli generated) so it has:
```json
{
  "expo": {
    "name": "English Voc",
    "slug": "english-voc",
    "version": "1.0.0",
    "orientation": "portrait",
    "scheme": "englishvoc",
    "userInterfaceStyle": "automatic",
    "newArchEnabled": true,
    "ios": { "supportsTablet": true, "bundleIdentifier": "com.englishvoc.app" },
    "android": { "package": "com.englishvoc.app" },
    "plugins": ["expo-router"],
    "experiments": { "typedRoutes": true }
  }
}
```

- [ ] **Step 6: Replace App.tsx with expo-router entry**

Delete `App.tsx` (if present). Create `app/_layout.tsx` with:
```tsx
import { Stack } from 'expo-router';
import { PaperProvider } from 'react-native-paper';

export default function RootLayout() {
  return (
    <PaperProvider>
      <Stack />
    </PaperProvider>
  );
}
```

- [ ] **Step 7: Create placeholder home page**

Create `app/index.tsx`:
```tsx
import { View, Text, StyleSheet } from 'react-native';

export default function Home() {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>English Voc</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 32, fontWeight: 'bold' },
});
```

- [ ] **Step 8: Install react-native-paper**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo install react-native-paper react-native-vector-icons
```

- [ ] **Step 9: Update package.json main entry for expo-router**

Modify `package.json`:
- Change `"main"` to `"expo-router/entry"`

(If `"main": "expo-router/entry"` is already set by create-expo-app, skip.)

- [ ] **Step 10: Boot Expo and verify routing works**

Run in background:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo start --tunnel
```
Expected: QR code appears. Manual check: scan with Expo Go on phone, see "English Voc" home page.

- [ ] **Step 11: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add .
git commit -m "feat: add expo-router + react-native-paper + home page placeholder"
```

---

## Task 2: Install Core Dependencies (supermemo, AsyncStorage)

**Files:**
- Modify: `english-voc-testing/package.json`

- [ ] **Step 1: Install SM-2 package**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm install supermemo
```
Expected: `package.json` adds `"supermemo": "^2.0.23"`, `node_modules/supermemo/` present.

- [ ] **Step 2: Install AsyncStorage**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo install @react-native-async-storage/async-storage
```
Expected: `package.json` adds `@react-native-async-storage/async-storage`.

- [ ] **Step 3: Verify supermemo API**

NOTE: The actual supermemo package API is `supermemo(item, grade)` (item first, grade second) and returns `{interval, repetition, efactor}` (lowercase `efactor`). Plan's expected output reflects this:

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
node -e "const sm = require('supermemo'); const r = sm.supermemo({interval: 0, repetition: 0, efactor: 2.5}, 5); console.log(JSON.stringify(r));"
```
Expected output: `{"interval":1,"repetition":1,"efactor":2.6}`

Our SM-2 wrapper (Task 5) translates between our internal `easeFactor` (camelCase) and the package's `efactor` (lowercase).

- [ ] **Step 4: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add package.json package-lock.json
git commit -m "feat: add supermemo + AsyncStorage deps"
```

---

## Task 3: Configure Jest + TypeScript Test Setup

**Files:**
- Create: `english-voc-testing/jest.config.js`
- Create: `english-voc-testing/jest.setup.js`
- Modify: `english-voc-testing/package.json` (add test script)

- [ ] **Step 1: Install jest + ts-jest dev deps**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm install --save-dev jest ts-jest @types/jest @types/react @testing-library/react-native @testing-library/jest-native
```

- [ ] **Step 2: Create jest.config.js**

Create `jest.config.js`:
```js
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleFileExtensions: ['ts', 'tsx', 'js', 'json'],
  setupFiles: ['<rootDir>/jest.setup.js'],
  transform: {
    '^.+\\.tsx?$': ['ts-jest', { tsconfig: { jsx: 'react-jsx', esModuleInterop: true, types: ['jest', 'node'] } }],
  },
};
```

NOTE: `types: ['jest', 'node']` is required because the project tsconfig (extends `expo/tsconfig.base`) doesn't include jest's globals. Without this, ts-jest reports `TS2593: Cannot find name 'describe'`.

- [ ] **Step 3: Create jest.setup.js with AsyncStorage mock**

Create `jest.setup.js`:
```js
jest.mock('@react-native-async-storage/async-storage', () => ({
  setItem: jest.fn(() => Promise.resolve()),
  getItem: jest.fn(() => Promise.resolve(null)),
  removeItem: jest.fn(() => Promise.resolve()),
  getAllKeys: jest.fn(() => Promise.resolve([])),
  multiGet: jest.fn(() => Promise.resolve([])),
  multiSet: jest.fn(() => Promise.resolve()),
  multiRemove: jest.fn(() => Promise.resolve()),
}));
```

- [ ] **Step 4: Add test script to package.json**

Modify `package.json` `"scripts"` section, add:
```json
"test": "jest",
"test:watch": "jest --watch"
```

- [ ] **Step 5: Sanity check jest runs**

Create `src/core/__tests__/sanity.test.ts`:
```ts
describe('jest sanity', () => {
  it('runs', () => {
    expect(1 + 1).toBe(2);
  });
});
```

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test
```
Expected: 1 test passes.

- [ ] **Step 6: Remove sanity test and commit**

Delete `src/core/__tests__/sanity.test.ts` and commit:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add jest.config.js jest.setup.js package.json package-lock.json
git commit -m "feat: jest + ts-jest setup with AsyncStorage mock"
```

---

## Task 4: Define TypeScript Data Model

**Files:**
- Create: `english-voc-testing/src/store/schema.ts`

- [ ] **Step 1: Create schema.ts with all type definitions**

Create `src/store/schema.ts`:
```ts
export type BookId = 'cet4' | 'cet6' | 'kaoyan' | 'ielts' | 'toefl';

export const ALL_BOOKS: BookId[] = ['cet4', 'cet6', 'kaoyan', 'ielts', 'toefl'];

export const BOOK_LABEL: Record<BookId, string> = {
  cet4: 'CET-4',
  cet6: 'CET-6',
  kaoyan: '考研',
  ielts: '雅思',
  toefl: '托福',
};

export interface Word {
  id: string;
  word: string;
  phoneticUS?: string;
  phoneticUK?: string;
  definitionCN: string;
  definitionEN?: string;
  examples: string[];
  freqRank: number;
  bookId: BookId;
}

export type WordStatus = 'new' | 'learning' | 'review' | 'mastered';

export interface WordProgress {
  wordId: string;
  status: WordStatus;
  easeFactor: number;
  interval: number;
  repetitions: number;
  dueDate: string;
  lastReviewed: string;
  totalReviews: number;
  correctCount: number;
}

export interface TestQuestion {
  wordId: string;
  options: { wordId: string; definitionCN: string }[];
  correctId: string;
}

export interface TestAnswer {
  wordId: string;
  selectedId: string;
  correct: boolean;
  answeredAt: string;
  responseTimeMs: number;
}

export interface TestSession {
  id: string;
  startedAt: string;
  bookIds: BookId[];
  totalQuestions: number;
  questions: TestQuestion[];
  answers: TestAnswer[];
  estimatedVocab?: number;
}

export interface VocabHistoryPoint {
  date: string;
  estimatedVocab: number;
}

export interface UserStats {
  estimatedVocab: number;
  estimatedByBook: Record<BookId, number>;
  totalWordsLearned: number;
  totalTests: number;
  streakDays: number;
  lastActiveDate: string;
  history: VocabHistoryPoint[];
}

export interface UserSettings {
  dailyNewWords: number;
  dailyReviewLimit: number;
  timerEnabled: boolean;
  selectedBooks: BookId[];
}

export const DEFAULT_SETTINGS: UserSettings = {
  dailyNewWords: 20,
  dailyReviewLimit: 100,
  timerEnabled: false,
  selectedBooks: ['cet4', 'cet6'],
};

export const DEFAULT_STATS: UserStats = {
  estimatedVocab: 0,
  estimatedByBook: { cet4: 0, cet6: 0, kaoyan: 0, ielts: 0, toefl: 0 },
  totalWordsLearned: 0,
  totalTests: 0,
  streakDays: 0,
  lastActiveDate: '',
  history: [],
};

export function newWordProgress(wordId: string, now: string = new Date().toISOString()): WordProgress {
  return {
    wordId,
    status: 'new',
    easeFactor: 2.5,
    interval: 0,
    repetitions: 0,
    dueDate: now,
    lastReviewed: '',
    totalReviews: 0,
    correctCount: 0,
  };
}
```

- [ ] **Step 2: Verify it compiles**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/store/schema.ts
git commit -m "feat: define core data model types"
```

---

## Task 5: SM-2 Wrapper (TDD)

**Files:**
- Create: `english-voc-testing/src/core/sm2.ts`
- Create: `english-voc-testing/src/core/__tests__/sm2.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/core/__tests__/sm2.test.ts`:
```ts
import { applySm2, qualityFromAnswer, Sm2Input } from '../sm2';
import { WordProgress } from '../../store/schema';

const baseProgress = (overrides: Partial<WordProgress> = {}): WordProgress => ({
  wordId: 'w1',
  status: 'new',
  easeFactor: 2.5,
  interval: 0,
  repetitions: 0,
  dueDate: '2026-06-29T00:00:00.000Z',
  lastReviewed: '',
  totalReviews: 0,
  correctCount: 0,
  ...overrides,
});

describe('qualityFromAnswer', () => {
  it('maps correct + fast → 5', () => {
    expect(qualityFromAnswer({ correct: true, fast: true })).toBe(5);
  });
  it('maps correct + slow → 4', () => {
    expect(qualityFromAnswer({ correct: true, fast: false })).toBe(4);
  });
  it('maps wrong + first attempt → 2', () => {
    expect(qualityFromAnswer({ correct: false, fast: false })).toBe(2);
  });
  it('caps at 0-5 range', () => {
    expect(qualityFromAnswer({ correct: false, fast: true })).toBeGreaterThanOrEqual(0);
    expect(qualityFromAnswer({ correct: true, fast: true })).toBeLessThanOrEqual(5);
  });
});

describe('applySm2', () => {
  it('first correct answer → interval 1, repetition 1, easeFactor >= 2.5', () => {
    const p = baseProgress();
    const out = applySm2(p, 5);
    expect(out.interval).toBe(1);
    expect(out.repetitions).toBe(1);
    expect(out.easeFactor).toBeGreaterThanOrEqual(2.5);
  });

  it('second consecutive correct → interval 6', () => {
    const p = baseProgress({ repetitions: 1, interval: 1, easeFactor: 2.6 });
    const out = applySm2(p, 5);
    expect(out.interval).toBe(6);
    expect(out.repetitions).toBe(2);
  });

  it('wrong answer → resets repetitions to 0 and lowers easeFactor', () => {
    const p = baseProgress({ repetitions: 3, interval: 15, easeFactor: 2.8 });
    const out = applySm2(p, 2);
    expect(out.repetitions).toBe(0);
    expect(out.interval).toBe(1);
    expect(out.easeFactor).toBeLessThan(2.8);
  });

  it('updates status to learning after first review', () => {
    const p = baseProgress();
    const out = applySm2(p, 5);
    expect(out.status).toBe('learning');
  });

  it('marks mastered after 5 consecutive correct reviews', () => {
    const p = baseProgress({ repetitions: 4, interval: 30, easeFactor: 2.6, status: 'review' });
    const out = applySm2(p, 5);
    expect(out.repetitions).toBe(5);
    expect(out.status).toBe('mastered');
  });

  it('sets dueDate forward by interval days', () => {
    const p = baseProgress({ dueDate: '2026-06-29T00:00:00.000Z', repetitions: 1, interval: 1 });
    const out = applySm2(p, 5);
    const outDate = new Date(out.dueDate);
    const inDate = new Date('2026-06-29T00:00:00.000Z');
    const daysDiff = Math.round((outDate.getTime() - inDate.getTime()) / 86400000);
    expect(daysDiff).toBeGreaterThanOrEqual(6);
  });

  it('increments totalReviews and correctCount', () => {
    const p = baseProgress({ totalReviews: 2, correctCount: 1 });
    const out = applySm2(p, 5);
    expect(out.totalReviews).toBe(3);
    expect(out.correctCount).toBe(2);
  });

  it('increments totalReviews only on wrong answer', () => {
    const p = baseProgress({ totalReviews: 2, correctCount: 1 });
    const out = applySm2(p, 2);
    expect(out.totalReviews).toBe(3);
    expect(out.correctCount).toBe(1);
  });
});
```

- [ ] **Step 2: Run test, verify it fails**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/core/__tests__/sm2.test.ts
```
Expected: all tests fail with "Cannot find module '../sm2'".

- [ ] **Step 3: Implement sm2.ts**

NOTE: supermemo API is `supermemo(item, grade)` (arg order: item first, grade second) and returns `{interval, repetition, efactor}` (lowercase). The wrapper translates our internal `easeFactor` ↔ package's `efactor`. Also, supermemo's `grade` param is typed `SuperMemoGrade = 0|1|2|3|4|5`, so our `quality: number` must be cast.

Create `src/core/sm2.ts`:
```ts
import { supermemo, SuperMemoGrade } from 'supermemo';
import { WordProgress, newWordProgress } from '../store/schema';

export interface AnswerSignal {
  correct: boolean;
  fast: boolean;
}

export function qualityFromAnswer(signal: AnswerSignal): number {
  if (signal.correct && signal.fast) return 5;
  if (signal.correct && !signal.fast) return 4;
  return 2;
}

export interface Sm2Input {
  quality: number;
}

export function applySm2(progress: WordProgress, quality: number, now: Date = new Date()): WordProgress {
  const smResult = supermemo(
    { interval: progress.interval, repetition: progress.repetitions, efactor: progress.easeFactor },
    quality as SuperMemoGrade
  );

  const dueDate = new Date(now.getTime() + smResult.interval * 86400000).toISOString();

  let status: WordProgress['status'] = progress.status;
  if (progress.status === 'new') status = 'learning';
  if (smResult.repetition >= 5 && quality >= 4) status = 'mastered';
  if (quality < 4 && progress.status === 'mastered') status = 'review';

  return {
    ...progress,
    status,
    easeFactor: smResult.efactor,
    interval: smResult.interval,
    repetitions: smResult.repetition,
    dueDate,
    lastReviewed: now.toISOString(),
    totalReviews: progress.totalReviews + 1,
    correctCount: progress.correctCount + (quality >= 4 ? 1 : 0),
  };
}
```

- [ ] **Step 4: Run test, verify it passes**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/core/__tests__/sm2.test.ts
```
Expected: all 10 tests pass.

- [ ] **Step 5: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/core/sm2.ts src/core/__tests__/sm2.test.ts
git commit -m "feat: SM-2 wrapper with quality mapping (TDD)"
```

---

## Task 6: Question Generator (TDD)

**Files:**
- Create: `english-voc-testing/src/core/question-generator.ts`
- Create: `english-voc-testing/src/core/__tests__/question-generator.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/core/__tests__/question-generator.test.ts`:
```ts
import { generateQuestions } from '../question-generator';
import { Word } from '../../store/schema';

const makeWord = (id: string, word: string, freqRank: number, bookId: Word['bookId'], def: string): Word => ({
  id,
  word,
  freqRank,
  bookId,
  definitionCN: def,
  examples: [],
});

const sampleWords: Word[] = [
  makeWord('cet4-a', 'apple', 100, 'cet4', '苹果'),
  makeWord('cet4-b', 'banana', 300, 'cet4', '香蕉'),
  makeWord('cet4-c', 'cherry', 500, 'cet4', '樱桃'),
  makeWord('cet4-d', 'date', 700, 'cet4', '枣'),
  makeWord('cet4-e', 'elderberry', 200, 'cet4', '接骨木果'),
  makeWord('cet4-f', 'fig', 400, 'cet4', '无花果'),
  makeWord('cet4-g', 'grape', 600, 'cet4', '葡萄'),
  makeWord('cet4-h', 'honeydew', 800, 'cet4', '哈密瓜'),
  makeWord('cet6-x', 'abandon', 100, 'cet6', '抛弃'),
];

describe('generateQuestions', () => {
  it('produces requested number of questions', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 4);
    expect(qs).toHaveLength(4);
  });

  it('each question has exactly 4 unique options', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 4);
    for (const q of qs) {
      expect(q.options).toHaveLength(4);
      const ids = q.options.map(o => o.wordId);
      expect(new Set(ids).size).toBe(4);
    }
  });

  it('correctId is one of the option wordIds', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 4);
    for (const q of qs) {
      const optionIds = q.options.map(o => o.wordId);
      expect(optionIds).toContain(q.correctId);
    }
  });

  it('distractors come from same bookId', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 8);
    for (const q of qs) {
      const correct = sampleWords.find(w => w.id === q.correctId)!;
      for (const opt of q.options) {
        if (opt.wordId === q.correctId) continue;
        const w = sampleWords.find(x => x.id === opt.wordId)!;
        expect(w.bookId).toBe(correct.bookId);
      }
    }
  });

  it('does not repeat correctId within a session', () => {
    const qs = generateQuestions(sampleWords, ['cet4'], 8);
    const correctIds = qs.map(q => q.correctId);
    expect(new Set(correctIds).size).toBe(correctIds.length);
  });

  it('throws if there are fewer than 4 words in the requested books', () => {
    expect(() => generateQuestions(sampleWords, ['cet6'], 10)).toThrow();
  });
});
```

- [ ] **Step 2: Run test, verify it fails**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/core/__tests__/question-generator.test.ts
```
Expected: tests fail with "Cannot find module".

- [ ] **Step 3: Implement question-generator.ts**

Create `src/core/question-generator.ts`:
```ts
import { Word, TestQuestion, BookId } from '../store/schema';

const RANK_WINDOW = 200;

export function generateQuestions(
  allWords: Word[],
  bookIds: BookId[],
  totalQuestions: number
): TestQuestion[] {
  const pool = allWords.filter(w => bookIds.includes(w.bookId));
  if (pool.length < 4) {
    throw new Error(`Need at least 4 words across selected books, got ${pool.length}`);
  }

  const byBook: Record<string, Word[]> = {};
  for (const w of pool) {
    if (!byBook[w.bookId]) byBook[w.bookId] = [];
    byBook[w.bookId].push(w);
  }
  for (const k of Object.keys(byBook)) {
    byBook[k].sort((a, b) => a.freqRank - b.freqRank);
  }

  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picks = shuffled.slice(0, totalQuestions);

  const questions: TestQuestion[] = [];
  for (const correct of picks) {
    const sameBook = byBook[correct.bookId];
    const candidates = sameBook.filter(w => w.id !== correct.id);
    const nearRank = candidates.filter(
      w => Math.abs(w.freqRank - correct.freqRank) <= RANK_WINDOW
    );
    const distractorPool = nearRank.length >= 3 ? nearRank : candidates;
    const distractors = pickN(distractorPool, 3);

    const options = [correct, ...distractors]
      .map(w => ({ wordId: w.id, definitionCN: w.definitionCN }))
      .sort(() => Math.random() - 0.5);

    questions.push({
      wordId: correct.id,
      options,
      correctId: correct.id,
    });
  }

  return questions;
}

function pickN<T>(arr: T[], n: number): T[] {
  const copy = [...arr];
  const out: T[] = [];
  while (out.length < n && copy.length > 0) {
    const idx = Math.floor(Math.random() * copy.length);
    out.push(copy.splice(idx, 1)[0]);
  }
  return out;
}
```

- [ ] **Step 4: Run test, verify it passes**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/core/__tests__/question-generator.test.ts
```
Expected: all 6 tests pass.

- [ ] **Step 5: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/core/question-generator.ts src/core/__tests__/question-generator.test.ts
git commit -m "feat: question generator with rank-window distractors (TDD)"
```

---

## Task 7: Vocab Estimator (TDD)

**Files:**
- Create: `english-voc-testing/src/core/vocab-estimator.ts`
- Create: `english-voc-testing/src/core/__tests__/vocab-estimator.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/core/__tests__/vocab-estimator.test.ts`:
```ts
import { estimateVocab, FREQ_BANDS, BAND_TOTAL_WORDS } from '../vocab-estimator';
import { TestSession, Word } from '../../store/schema';

const makeWord = (id: string, freqRank: number, bookId: Word['bookId'] = 'cet4'): Word => ({
  id,
  word: id,
  freqRank,
  bookId,
  definitionCN: '',
  examples: [],
});

function makeSession(words: Word[], answers: { correct: boolean }[]): TestSession {
  return {
    id: 's1',
    startedAt: '2026-06-29T00:00:00.000Z',
    bookIds: ['cet4'],
    totalQuestions: words.length,
    questions: words.map(w => ({
      wordId: w.id,
      options: [],
      correctId: w.id,
    })),
    answers: words.map((w, i) => ({
      wordId: w.id,
      selectedId: w.id,
      correct: answers[i].correct,
      answeredAt: '2026-06-29T00:00:00.000Z',
      responseTimeMs: 1000,
    })),
  };
}

describe('FREQ_BANDS and BAND_TOTAL_WORDS', () => {
  it('has 5 ordered bands', () => {
    expect(FREQ_BANDS).toHaveLength(5);
    for (let i = 1; i < FREQ_BANDS.length; i++) {
      expect(FREQ_BANDS[i].min).toBe(FREQ_BANDS[i - 1].max);
    }
  });
  it('each band has a positive total', () => {
    for (const b of FREQ_BANDS) {
      expect(BAND_TOTAL_WORDS[b.min]).toBeGreaterThan(0);
    }
  });
});

describe('estimateVocab', () => {
  it('returns 0 for empty session', () => {
    const s = makeSession([], []);
    expect(estimateVocab(s)).toBe(0);
  });

  it('all correct in top 1k → vocab = 1000', () => {
    const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
    const answers = words.map(() => ({ correct: true }));
    const s = makeSession(words, answers);
    expect(estimateVocab(s)).toBe(1000);
  });

  it('all wrong → vocab = 0', () => {
    const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
    const answers = words.map(() => ({ correct: false }));
    const s = makeSession(words, answers);
    expect(estimateVocab(s)).toBe(0);
  });

  it('partial correctness scales proportionally', () => {
    const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
    const answers = words.map((_, i) => ({ correct: i < 5 }));
    const s = makeSession(words, answers);
    expect(estimateVocab(s)).toBe(500);
  });

  it('does not count beyond BAND_TOTAL_WORDS for that band', () => {
    const words = Array.from({ length: 5 }, (_, i) => makeWord(`w${i}`, 500 + i * 100));
    const answers = words.map(() => ({ correct: true }));
    const s = makeSession(words, answers);
    const out = estimateVocab(s);
    expect(out).toBeLessThanOrEqual(BAND_TOTAL_WORDS[FREQ_BANDS[1].min]);
  });

  it('aggregates across multiple bands', () => {
    const words = [
      makeWord('a', 100),
      makeWord('b', 500),
      makeWord('c', 2000),
      makeWord('d', 6000),
      makeWord('e', 12000),
    ];
    const answers = words.map(() => ({ correct: true }));
    const s = makeSession(words, answers);
    const out = estimateVocab(s);
    expect(out).toBeGreaterThan(5000);
  });
});
```

- [ ] **Step 2: Run test, verify it fails**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/core/__tests__/vocab-estimator.test.ts
```
Expected: tests fail with module not found.

- [ ] **Step 3: Implement vocab-estimator.ts**

Create `src/core/vocab-estimator.ts`:
```ts
import { TestSession, Word } from '../store/schema';

export interface FreqBand {
  min: number;
  max: number;
}

export const FREQ_BANDS: FreqBand[] = [
  { min: 1, max: 1000 },
  { min: 1001, max: 3000 },
  { min: 3001, max: 5000 },
  { min: 5001, max: 10000 },
  { min: 10001, max: 20000 },
];

export const BAND_TOTAL_WORDS: Record<number, number> = {
  1: 1000,
  1001: 2000,
  3001: 2000,
  5001: 5000,
  10001: 10000,
};

function bandFor(rank: number): FreqBand {
  for (const b of FREQ_BANDS) {
    if (rank >= b.min && rank <= b.max) return b;
  }
  return FREQ_BANDS[FREQ_BANDS.length - 1];
}

export function estimateVocab(session: TestSession): number {
  const wordById = new Map<string, Word>();
  for (const q of session.questions) {
    wordById.set(q.wordId, {
      id: q.wordId,
      word: '',
      freqRank: 0,
      bookId: 'cet4',
      definitionCN: '',
      examples: [],
    });
  }

  const bandStats: Record<number, { correct: number; total: number }> = {};
  for (const b of FREQ_BANDS) bandStats[b.min] = { correct: 0, total: 0 };

  for (const ans of session.answers) {
    const q = session.questions.find(q => q.wordId === ans.wordId);
    if (!q) continue;
    const word: Word = {
      ...wordById.get(ans.wordId)!,
      freqRank: wordById.get(ans.wordId)!.freqRank,
    };
    const band = bandFor(word.freqRank);
    bandStats[band.min].total += 1;
    if (ans.correct) bandStats[band.min].correct += 1;
  }

  let total = 0;
  for (const b of FREQ_BANDS) {
    const stat = bandStats[b.min];
    const bandTotal = BAND_TOTAL_WORDS[b.min];
    if (stat.total === 0) continue;
    const hitRate = stat.correct / stat.total;
    total += Math.round(bandTotal * hitRate);
  }
  return total;
}
```

Note: the implementation reads `freqRank` from a passed-in word list. The test above injects `freqRank` directly into the session via the test helper. To make this self-contained, the production code will need a `Word[]` argument.

- [ ] **Step 4: Refactor: pass Word[] explicitly into estimateVocab**

Update `src/core/vocab-estimator.ts`:
```ts
import { TestSession, Word } from '../store/schema';

export interface FreqBand {
  min: number;
  max: number;
}

export const FREQ_BANDS: FreqBand[] = [
  { min: 1, max: 1000 },
  { min: 1001, max: 3000 },
  { min: 3001, max: 5000 },
  { min: 5001, max: 10000 },
  { min: 10001, max: 20000 },
];

export const BAND_TOTAL_WORDS: Record<number, number> = {
  1: 1000,
  1001: 2000,
  3001: 2000,
  5001: 5000,
  10001: 10000,
};

function bandFor(rank: number): FreqBand {
  for (const b of FREQ_BANDS) {
    if (rank >= b.min && rank <= b.max) return b;
  }
  return FREQ_BANDS[FREQ_BANDS.length - 1];
}

export function estimateVocab(session: TestSession, allWords: Word[]): number {
  const wordById = new Map<string, Word>();
  for (const w of allWords) wordById.set(w.id, w);

  const bandStats: Record<number, { correct: number; total: number }> = {};
  for (const b of FREQ_BANDS) bandStats[b.min] = { correct: 0, total: 0 };

  for (const ans of session.answers) {
    const word = wordById.get(ans.wordId);
    if (!word) continue;
    const band = bandFor(word.freqRank);
    bandStats[band.min].total += 1;
    if (ans.correct) bandStats[band.min].correct += 1;
  }

  let total = 0;
  for (const b of FREQ_BANDS) {
    const stat = bandStats[b.min];
    const bandTotal = BAND_TOTAL_WORDS[b.min];
    if (stat.total === 0) continue;
    const hitRate = stat.correct / stat.total;
    total += Math.round(bandTotal * hitRate);
  }
  return total;
}
```

- [ ] **Step 5: Update test helper and tests**

Update `src/core/__tests__/vocab-estimator.test.ts`, replace the helper:
```ts
function makeSessionWithWords(words: Word[], answers: { correct: boolean }[]): { session: TestSession; allWords: Word[] } {
  return {
    allWords: words,
    session: {
      id: 's1',
      startedAt: '2026-06-29T00:00:00.000Z',
      bookIds: ['cet4'],
      totalQuestions: words.length,
      questions: words.map(w => ({ wordId: w.id, options: [], correctId: w.id })),
      answers: words.map((w, i) => ({
        wordId: w.id,
        selectedId: w.id,
        correct: answers[i].correct,
        answeredAt: '2026-06-29T00:00:00.000Z',
        responseTimeMs: 1000,
      })),
    },
  };
}
```

Update each `it(...)` block's body to use the new helper. Replace e.g.:
```ts
it('returns 0 for empty session', () => {
  const { session, allWords } = makeSessionWithWords([], []);
  expect(estimateVocab(session, allWords)).toBe(0);
});

it('all correct in top 1k → vocab = 1000', () => {
  const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
  const answers = words.map(() => ({ correct: true }));
  const { session, allWords } = makeSessionWithWords(words, answers);
  expect(estimateVocab(session, allWords)).toBe(1000);
});

it('all wrong → vocab = 0', () => {
  const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
  const answers = words.map(() => ({ correct: false }));
  const { session, allWords } = makeSessionWithWords(words, answers);
  expect(estimateVocab(session, allWords)).toBe(0);
});

it('partial correctness scales proportionally', () => {
  const words = Array.from({ length: 10 }, (_, i) => makeWord(`w${i}`, i + 1));
  const answers = words.map((_, i) => ({ correct: i < 5 }));
  const { session, allWords } = makeSessionWithWords(words, answers);
  expect(estimateVocab(session, allWords)).toBe(500);
});

it('does not count beyond BAND_TOTAL_WORDS for that band', () => {
  const words = Array.from({ length: 5 }, (_, i) => makeWord(`w${i}`, 500 + i * 100));
  const answers = words.map(() => ({ correct: true }));
  const { session, allWords } = makeSessionWithWords(words, answers);
  const out = estimateVocab(session, allWords);
  expect(out).toBeLessThanOrEqual(BAND_TOTAL_WORDS[FREQ_BANDS[1].min]);
});

it('aggregates across multiple bands', () => {
  const words = [
    makeWord('a', 100),
    makeWord('b', 500),
    makeWord('c', 2000),
    makeWord('d', 6000),
    makeWord('e', 12000),
  ];
  const answers = words.map(() => ({ correct: true }));
  const { session, allWords } = makeSessionWithWords(words, answers);
  const out = estimateVocab(session, allWords);
  expect(out).toBeGreaterThan(5000);
});
```

- [ ] **Step 6: Run test, verify it passes**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/core/__tests__/vocab-estimator.test.ts
```
Expected: all tests pass.

- [ ] **Step 7: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/core/vocab-estimator.ts src/core/__tests__/vocab-estimator.test.ts
git commit -m "feat: vocab estimator with frequency-band extrapolation (TDD)"
```

---

## Task 8: AsyncStorage Progress Wrapper (TDD)

**Files:**
- Create: `english-voc-testing/src/store/progress.ts`
- Create: `english-voc-testing/src/store/__tests__/progress.test.ts`

- [ ] **Step 1: Write the failing test**

Create `src/store/__tests__/progress.test.ts`:
```ts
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
```

- [ ] **Step 2: Run test, verify it fails**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/store/__tests__/progress.test.ts
```
Expected: tests fail with module not found.

- [ ] **Step 3: Implement progress.ts**

Create `src/store/progress.ts`:
```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WordProgress } from './schema';

const KEY_PREFIX = '@progress/v1/';
const key = (wordId: string) => `${KEY_PREFIX}${wordId}`;

export async function getProgress(wordId: string): Promise<WordProgress | null> {
  const raw = await AsyncStorage.getItem(key(wordId));
  if (!raw) return null;
  return JSON.parse(raw) as WordProgress;
}

export async function saveProgress(p: WordProgress): Promise<void> {
  await AsyncStorage.setItem(key(p.wordId), JSON.stringify(p));
}

export async function deleteProgress(wordId: string): Promise<void> {
  await AsyncStorage.removeItem(key(wordId));
}

export async function getAllProgress(): Promise<Map<string, WordProgress>> {
  const allKeys = await AsyncStorage.getAllKeys();
  const progressKeys = allKeys.filter(k => k.startsWith(KEY_PREFIX));
  const pairs = await AsyncStorage.multiGet(progressKeys);
  const map = new Map<string, WordProgress>();
  for (const [k, v] of pairs) {
    if (!v) continue;
    const wordId = k.slice(KEY_PREFIX.length);
    map.set(wordId, JSON.parse(v) as WordProgress);
  }
  return map;
}
```

- [ ] **Step 4: Run test, verify it passes**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test -- src/store/__tests__/progress.test.ts
```
Expected: all 5 tests pass.

- [ ] **Step 5: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/store/progress.ts src/store/__tests__/progress.test.ts
git commit -m "feat: AsyncStorage progress wrapper (TDD)"
```

---

## Task 9: Settings and Stats Storage

**Files:**
- Create: `english-voc-testing/src/store/settings.ts`
- Create: `english-voc-testing/src/store/stats.ts`

- [ ] **Step 1: Create settings.ts**

Create `src/store/settings.ts`:
```ts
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
```

- [ ] **Step 2: Create stats.ts**

Create `src/store/stats.ts`:
```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { UserStats, VocabHistoryPoint, DEFAULT_STATS } from './schema';

const KEY = '@stats/v1';

export async function getStats(): Promise<UserStats> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return DEFAULT_STATS;
  return { ...DEFAULT_STATS, ...JSON.parse(raw) };
}

export async function saveStats(s: UserStats): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(s));
}

export async function recordVocabEstimate(estimate: number, now: Date = new Date()): Promise<UserStats> {
  const stats = await getStats();
  const today = now.toISOString().slice(0, 10);
  const last = stats.lastActiveDate;
  const yesterday = new Date(now.getTime() - 86400000).toISOString().slice(0, 10);

  let streak = stats.streakDays;
  if (last === today) {
    // already counted today
  } else if (last === yesterday) {
    streak += 1;
  } else {
    streak = 1;
  }

  const history = [...stats.history, { date: today, estimatedVocab: estimate }];
  if (history.length > 365) history.splice(0, history.length - 365);

  const next: UserStats = {
    ...stats,
    estimatedVocab: estimate,
    totalTests: stats.totalTests + 1,
    streakDays: streak,
    lastActiveDate: today,
    history,
  };
  await saveStats(next);
  return next;
}
```

- [ ] **Step 3: Verify TS compiles**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/store/settings.ts src/store/stats.ts
git commit -m "feat: settings + stats storage with streak tracking"
```

---

## Task 10: JSON Backup Export/Import

**Files:**
- Create: `english-voc-testing/src/store/backup.ts`

- [ ] **Step 1: Create backup.ts**

Create `src/store/backup.ts`:
```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { WordProgress } from './schema';

const BACKUP_VERSION = 1;

export interface BackupFile {
  version: number;
  exportedAt: string;
  progress: WordProgress[];
  settings: unknown;
  stats: unknown;
}

export async function exportBackup(): Promise<string> {
  const allKeys = await AsyncStorage.getAllKeys();
  const progressKeys = allKeys.filter(k => k.startsWith('@progress/v1/'));
  const pairs = await AsyncStorage.multiGet(progressKeys);
  const progress: WordProgress[] = [];
  for (const [, v] of pairs) {
    if (v) progress.push(JSON.parse(v));
  }
  const settings = await AsyncStorage.getItem('@settings/v1');
  const stats = await AsyncStorage.getItem('@stats/v1');

  const backup: BackupFile = {
    version: BACKUP_VERSION,
    exportedAt: new Date().toISOString(),
    progress,
    settings: settings ? JSON.parse(settings) : null,
    stats: stats ? JSON.parse(stats) : null,
  };
  return JSON.stringify(backup, null, 2);
}

export async function importBackup(json: string): Promise<{ progressCount: number }> {
  const backup = JSON.parse(json) as BackupFile;
  if (backup.version !== BACKUP_VERSION) {
    throw new Error(`Unsupported backup version ${backup.version}, expected ${BACKUP_VERSION}`);
  }
  const allKeys = await AsyncStorage.getAllKeys();
  const oldKeys = allKeys.filter(k => k.startsWith('@progress/v1/'));
  await AsyncStorage.multiRemove(oldKeys);

  for (const p of backup.progress) {
    await AsyncStorage.setItem(`@progress/v1/${p.wordId}`, JSON.stringify(p));
  }
  if (backup.settings) {
    await AsyncStorage.setItem('@settings/v1', JSON.stringify(backup.settings));
  }
  if (backup.stats) {
    await AsyncStorage.setItem('@stats/v1', JSON.stringify(backup.stats));
  }
  return { progressCount: backup.progress.length };
}
```

- [ ] **Step 2: Verify TS compiles**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/store/backup.ts
git commit -m "feat: JSON backup export/import"
```

---

## Task 11: Word List Build Script

**Files:**
- Create: `english-voc-testing/scripts/build-wordlist.ts`
- Create: `english-voc-testing/src/data/words.json` (gitignored, generated)
- Modify: `english-voc-testing/.gitignore`

- [ ] **Step 1: Inspect kajweb/dict repo structure**

Run:
```bash
curl -s "https://api.github.com/repos/kajweb/dict/contents" | head -100
```
Expected: JSON listing of files/folders in the repo. Look for JSON files for CET-4, CET-6, 考研, 雅思, 托福.

- [ ] **Step 2: Add .gitignore entries**

Modify `.gitignore`:
```
node_modules/
.expo/
dist/
web-build/

ios/
android/

# Generated word list (rebuild via scripts/build-wordlist.ts)
src/data/words.json
```

- [ ] **Step 3: Create build-wordlist.ts**

Create `scripts/build-wordlist.ts`:
```ts
/**
 * One-shot script: pulls word lists from kajweb/dict GitHub repo,
 * filters to CET-4/CET-6/考研/雅思/托福, merges into src/data/words.json.
 *
 * Run with: npx ts-node scripts/build-wordlist.ts
 * Or:       npx tsx scripts/build-wordlist.ts
 */

import * as fs from 'fs';
import * as path from 'path';

const REPO_RAW_BASE = 'https://raw.githubusercontent.com/kajweb/dict/master/';

interface RawKajWord {
  wordRank?: number;
  headWord?: string;
  content?: {
    word?: { content?: { pronounce?: { usphone?: string; ukphone?: string } } };
    trans?: { content?: { mean?: { cn?: string; en?: string }[] }[] };
    sentence?: { content?: { sentence?: string; sentenceTrans?: string }[] };
    syno?: { content?: { pos?: string; tran?: string }[] };
  };
}

interface MergedWord {
  id: string;
  word: string;
  phoneticUS?: string;
  phoneticUK?: string;
  definitionCN: string;
  definitionEN?: string;
  examples: string[];
  freqRank: number;
  bookId: string;
}

const BOOKS: { id: string; fileHint: string }[] = [
  { id: 'cet4', fileHint: 'CET4_T' },
  { id: 'cet6', fileHint: 'CET6_T' },
  { id: 'kaoyan', fileHint: 'KY_T' },
  { id: 'ielts', fileHint: 'IELTS_T' },
  { id: 'toefl', fileHint: 'TOEFL_T' },
];

async function fetchFile(filePath: string): Promise<RawKajWord[]> {
  const url = REPO_RAW_BASE + filePath;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch ${url} → ${res.status}`);
  return res.json();
}

async function findFileForBook(bookId: string, hint: string): Promise<string | null> {
  const res = await fetch(`https://api.github.com/repos/kajweb/dict/contents/`);
  const list: { name: string; path: string }[] = await res.json();
  const match = list.find(f => f.name.toUpperCase().startsWith(hint.toUpperCase()));
  return match ? match.path : null;
}

function normalize(raw: RawKajWord, bookId: string): MergedWord | null {
  const word = raw.headWord;
  const defs = raw.content?.trans?.[0]?.content?.mean?.[0];
  if (!word || !defs?.cn) return null;

  const examples: string[] = [];
  for (const s of raw.content?.sentence?.content?.slice(0, 2) ?? []) {
    if (s.sentence) examples.push(s.sentence);
  }

  return {
    id: `${bookId}-${word.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    word,
    phoneticUS: raw.content?.word?.content?.pronounce?.usphone,
    phoneticUK: raw.content?.word?.content?.pronounce?.ukphone,
    definitionCN: defs.cn,
    definitionEN: defs.en,
    examples,
    freqRank: raw.wordRank ?? 99999,
    bookId,
  };
}

async function main() {
  const merged: MergedWord[] = [];
  for (const book of BOOKS) {
    console.log(`[build-wordlist] Looking for ${book.id} (${book.fileHint})...`);
    const filePath = await findFileForBook(book.id, book.fileHint);
    if (!filePath) {
      console.warn(`[build-wordlist] No file found for ${book.id}, skipping.`);
      continue;
    }
    console.log(`[build-wordlist] Fetching ${filePath}...`);
    const raw = await fetchFile(filePath);
    let count = 0;
    for (const r of raw) {
      const w = normalize(r, book.id);
      if (w) {
        merged.push(w);
        count += 1;
      }
    }
    console.log(`[build-wordlist] ${book.id}: ${count} words merged.`);
  }

  merged.sort((a, b) => a.freqRank - b.freqRank);

  const outDir = path.join(__dirname, '..', 'src', 'data');
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, 'words.json');
  fs.writeFileSync(outFile, JSON.stringify(merged, null, 2), 'utf8');
  console.log(`[build-wordlist] Wrote ${merged.length} words to ${outFile}`);
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
```

- [ ] **Step 4: Install tsx to run the script**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm install --save-dev tsx
```

- [ ] **Step 5: Add build:words script to package.json**

Modify `package.json` `"scripts"`:
```json
"build:words": "tsx scripts/build-wordlist.ts"
```

- [ ] **Step 6: Run the script and verify output**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm run build:words
```
Expected: prints counts per book, then `Wrote N words to .../src/data/words.json`. Total N should be > 5000.

- [ ] **Step 7: Spot-check generated JSON**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
node -e "const w = require('./src/data/words.json'); console.log('total:', w.length); console.log('sample:', JSON.stringify(w[0], null, 2)); console.log('bookIds:', [...new Set(w.map(x => x.bookId))]);"
```
Expected: total > 5000, sample word has word/definitionCN/freqRank/bookId filled, bookIds includes all 5 books (or however many were available).

- [ ] **Step 8: Commit (without words.json)**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add scripts/build-wordlist.ts package.json package-lock.json .gitignore
git commit -m "feat: wordlist build script pulling from kajweb/dict"
```

---

## Task 12: Word Loader (loads words.json into AsyncStorage on first run)

**Files:**
- Create: `english-voc-testing/src/store/wordlist.ts`

- [ ] **Step 1: Create wordlist.ts**

Create `src/store/wordlist.ts`:
```ts
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Word } from './schema';
import bundledWords from '../data/words.json';

const KEY = '@words/v1';

export async function loadWords(): Promise<Word[]> {
  const cached = await AsyncStorage.getItem(KEY);
  if (cached) return JSON.parse(cached) as Word[];
  const words = bundledWords as Word[];
  await AsyncStorage.setItem(KEY, JSON.stringify(words));
  return words;
}

export async function refreshWords(): Promise<Word[]> {
  const words = bundledWords as Word[];
  await AsyncStorage.setItem(KEY, JSON.stringify(words));
  return words;
}
```

- [ ] **Step 2: Verify TS compiles**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors. (TypeScript will validate `words.json` against the `Word[]` type.)

- [ ] **Step 3: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add src/store/wordlist.ts
git commit -m "feat: word loader with AsyncStorage cache"
```

---

## Task 13: UI — Home Page

**Files:**
- Create: `english-voc-testing/app/index.tsx` (replace placeholder)
- Create: `english-voc-testing/src/ui/ProgressRing.tsx`

- [ ] **Step 1: Create ProgressRing.tsx**

Create `src/ui/ProgressRing.tsx`:
```tsx
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import Svg, { Circle } from 'react-native-svg';

interface Props {
  value: number;
  max: number;
  size?: number;
  label?: string;
}

export function ProgressRing({ value, max, size = 160, label }: Props) {
  const strokeWidth = 12;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const pct = Math.min(value / max, 1);
  const offset = circumference * (1 - pct);

  return (
    <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
      <Svg width={size} height={size}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#e0e0e0" strokeWidth={strokeWidth} fill="none" />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#4caf50"
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.center]}>
        <Text style={styles.value}>{value}</Text>
        {label && <Text style={styles.label}>{label}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  center: { alignItems: 'center', justifyContent: 'center' },
  value: { fontSize: 32, fontWeight: 'bold', color: '#333' },
  label: { fontSize: 14, color: '#666', marginTop: 4 },
});
```

- [ ] **Step 2: Install react-native-svg**

Run:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo install react-native-svg
```

- [ ] **Step 3: Replace app/index.tsx with real home page**

Replace `app/index.tsx`:
```tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ProgressRing } from '../src/ui/ProgressRing';
import { getStats } from '../src/store/stats';
import { getAllProgress } from '../src/store/progress';
import { loadWords } from '../src/store/wordlist';
import { WordProgress } from '../src/store/schema';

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
```

- [ ] **Step 4: Run TS check**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 5: Boot Expo and verify home page renders**

Run in background:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo start --tunnel
```
Expected: QR code. Manual check: phone shows title, ring (with 0 initially), card, 4 buttons.

- [ ] **Step 6: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add app/index.tsx src/ui/ProgressRing.tsx package.json package-lock.json
git commit -m "feat: home page with vocab ring + due count + nav buttons"
```

---

## Task 14: UI — Test Config and Session

**Files:**
- Create: `english-voc-testing/app/test/index.tsx`
- Create: `english-voc-testing/app/test/session.tsx`
- Create: `english-voc-testing/src/ui/Choice.tsx`

- [ ] **Step 1: Create Choice.tsx**

Create `src/ui/Choice.tsx`:
```tsx
import React from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';

interface Props {
  label: string;
  selected: boolean;
  correct?: boolean | null;
  onPress: () => void;
  disabled?: boolean;
}

export function Choice({ label, selected, correct, onPress, disabled }: Props) {
  let bg = '#f5f5f5';
  if (correct === true) bg = '#c8e6c9';
  else if (correct === false) bg = '#ffcdd2';
  else if (selected) bg = '#bbdefb';

  return (
    <TouchableOpacity onPress={onPress} disabled={disabled} style={[styles.choice, { backgroundColor: bg }]}>
      <Text style={styles.label}>{label}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  choice: { padding: 16, borderRadius: 8, marginVertical: 6 },
  label: { fontSize: 16, color: '#222' },
});
```

- [ ] **Step 2: Create test config page**

Create `app/test/index.tsx`:
```tsx
import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button, Checkbox, RadioButton, Card } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { ALL_BOOKS, BOOK_LABEL, BookId } from '../../src/store/schema';

const QUESTION_COUNTS = [30, 50, 100];

export default function TestConfig() {
  const router = useRouter();
  const [selected, setSelected] = useState<Record<BookId, boolean>>({
    cet4: true, cet6: true, kaoyan: false, ielts: false, toefl: false,
  });
  const [count, setCount] = useState(50);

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
```

- [ ] **Step 3: Create test session page**

Create `app/test/session.tsx`:
```tsx
import React, { useEffect, useState } from 'react';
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
  const [startedAt] = useState(Date.now());
  const [showResult, setShowResult] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      const w = await loadWords();
      setWords(w);
      const qs = generateQuestions(w, bookIds, Math.min(total, w.filter(x => bookIds.includes(x.bookId)).length));
      setQuestions(qs);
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
    const ans: TestAnswer = {
      wordId: q.wordId,
      selectedId: optionId,
      correct: isCorrect,
      answeredAt: new Date().toISOString(),
      responseTimeMs: Date.now() - startedAt,
    };
    setAnswers(a => [...a, ans]);
    setShowResult(optionId);
    setTimeout(() => {
      setShowResult(null);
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
        bookIds: [], totalQuestions: questions.length, questions, answers,
      };
      const est = estimateVocab(session, words);
      setEstimate(est);
      await recordVocabEstimate(est);
    })();
  }, []);

  const correctCount = answers.filter(a => a.correct).length;
  const accuracy = Math.round((correctCount / answers.length) * 100);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>测试结果</Text>
      <Text style={styles.bigNumber}>{estimate ?? '—'}</Text>
      <Text style={styles.label}>预估词汇量</Text>
      <Text style={styles.subText}>答对 {correctCount} / {answers.length}（{accuracy}%）</Text>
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
  subText: { textAlign: 'center', fontSize: 14, color: '#888', marginBottom: 24 },
  btn: { marginVertical: 6 },
});
```

- [ ] **Step 4: Run TS check**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 5: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add app/test/index.tsx app/test/session.tsx src/ui/Choice.tsx
git commit -m "feat: test config + session pages with 4-choice quiz"
```

---

## Task 15: UI — Learn Page with SM-2 Card Flip

**Files:**
- Create: `english-voc-testing/app/learn/index.tsx`
- Create: `english-voc-testing/app/learn/card.tsx`

- [ ] **Step 1: Create learn list page**

Create `app/learn/index.tsx`:
```tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { loadWords } from '../../src/store/wordlist';
import { getAllProgress, saveProgress } from '../../src/store/progress';
import { newWordProgress, WordProgress, Word, BookId } from '../../src/store/schema';
import { getSettings } from '../../src/store/settings';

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
      {queue.slice(0, 5).map(({ word }) => (
        <Text key={word.id} style={styles.preview}>{word.word}</Text>
      ))}
      {queue.length > 5 && <Text style={styles.more}>… 还有 {queue.length - 5} 个</Text>}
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
```

- [ ] **Step 2: Create learn card page**

Create `app/learn/card.tsx`:
```tsx
import React, { useEffect, useState } from 'react';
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
    const q = qualityFromAnswer({ correct, fast });
    const next = applySm2(progress, q);
    await saveProgress(next);
    setIdx(i => i + 1);
    setFlipped(false);
    const w = words[idx + 1];
    if (w) {
      const np = (await getProgress(w.id)) ?? newWordProgress(w.id);
      setProgress(np);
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
          <Button mode="contained" onPress={() => answer(true, true)} style={[styles.btn, { backgroundColor: '#4caf50' }]}>认识（快速）</Button>
          <Button mode="contained" onPress={() => answer(true, false)} style={[styles.btn, { backgroundColor: '#8bc34a' }]}>认识（慢）</Button>
          <Button mode="contained" onPress={() => answer(false, false)} style={[styles.btn, { backgroundColor: '#ff9800' }]}>模糊</Button>
          <Button mode="contained" onPress={() => answer(false, true)} style={[styles.btn, { backgroundColor: '#f44336' }]}>不认识</Button>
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
```

- [ ] **Step 3: Run TS check**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 4: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add app/learn/index.tsx app/learn/card.tsx
git commit -m "feat: learn list + card flip with SM-2 quality mapping"
```

---

## Task 16: UI — Review Page (Due + Wrong Words)

**Files:**
- Create: `english-voc-testing/app/review/index.tsx`

- [ ] **Step 1: Create review page**

Create `app/review/index.tsx`:
```tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { Button } from 'react-native-paper';
import { useRouter } from 'expo-router';
import { loadWords } from '../../src/store/wordlist';
import { getAllProgress, saveProgress } from '../../src/store/progress';
import { Word, WordProgress } from '../../src/store/schema';
import { applySm2, qualityFromAnswer } from '../../src/core/sm2';

export default function Review() {
  const router = useRouter();
  const [words, setWords] = useState<Word[]>([]);
  const [dueWords, setDueWords] = useState<Word[]>([]);
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState<WordProgress | null>(null);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    (async () => {
      const all = await loadWords();
      setWords(all);
      const progressMap = await getAllProgress();
      const now = Date.now();
      const due = all
        .filter(w => {
          const p = progressMap.get(w.id);
          if (!p) return false;
          return new Date(p.dueDate).getTime() <= now && p.status !== 'mastered';
        })
        .slice(0, 50);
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
        <Button mode="contained" onPress={() => router.replace('/')} style={styles.btn}>返回首页</Button>
      </View>
    );
  }

  const word = dueWords[idx];

  const answer = async (correct: boolean) => {
    if (!progress) return;
    const q = qualityFromAnswer({ correct, fast: true });
    const next = applySm2(progress, q);
    await saveProgress(next);
    setIdx(i => i + 1);
    setFlipped(false);
    const w = dueWords[idx + 1];
    if (w) {
      const all = await loadWords();
      const p = (await getAllProgress()).get(w.id) ?? null;
      setProgress(p);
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
          <Button mode="contained" onPress={() => answer(true)} style={[styles.btn, { backgroundColor: '#4caf50' }]}>认识</Button>
          <Button mode="contained" onPress={() => answer(false)} style={[styles.btn, { backgroundColor: '#f44336' }]}>不认识</Button>
        </View>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { padding: 16 },
  center: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 16 },
  empty: { fontSize: 18, marginBottom: 16 },
  done: { fontSize: 22, fontWeight: 'bold', marginBottom: 16 },
  counter: { textAlign: 'center', color: '#666', marginBottom: 16 },
  cardBox: { backgroundColor: '#fafafa', borderRadius: 12, padding: 24, alignItems: 'center', marginVertical: 16, minHeight: 220, justifyContent: 'center' },
  word: { fontSize: 36, fontWeight: 'bold' },
  phonetic: { color: '#888', marginTop: 4 },
  def: { fontSize: 18, color: '#222', marginTop: 16, textAlign: 'center' },
  flip: { marginTop: 16 },
  btn: { marginVertical: 6 },
});
```

- [ ] **Step 2: Run TS check**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add app/review/index.tsx
git commit -m "feat: review page for due words"
```

---

## Task 17: UI — Stats Page

**Files:**
- Create: `english-voc-testing/app/stats.tsx`

- [ ] **Step 1: Create stats page**

Create `app/stats.tsx`:
```tsx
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
          <Text>累计学习：{stats.totalWordsLearned} 个词</Text>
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
```

- [ ] **Step 2: Run TS check**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add app/stats.tsx
git commit -m "feat: stats page with per-book breakdown"
```

---

## Task 18: UI — Settings Page with Import/Export

**Files:**
- Create: `english-voc-testing/app/settings.tsx`

- [ ] **Step 1: Create settings page**

Create `app/settings.tsx`:
```tsx
import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, Share, Alert } from 'react-native';
import { Button, Card, Checkbox, TextInput } from 'react-native-paper';
import { ALL_BOOKS, BOOK_LABEL, BookId, UserSettings, DEFAULT_SETTINGS } from '../src/store/schema';
import { getSettings, saveSettings } from '../src/store/settings';
import { exportBackup, importBackup } from '../src/store/backup';

export default function Settings() {
  const [s, setS] = useState<UserSettings>(DEFAULT_SETTINGS);
  const [importText, setImportText] = useState('');
  const [exportedJson, setExportedJson] = useState<string>('');

  useEffect(() => {
    (async () => {
      setS(await getSettings());
    })();
  }, []);

  const update = async (patch: Partial<UserSettings>) => {
    const next = { ...s, ...patch };
    setS(next);
    await saveSettings(next);
  };

  const toggleBook = (b: BookId) => {
    const has = s.selectedBooks.includes(b);
    const next = has ? s.selectedBooks.filter(x => x !== b) : [...s.selectedBooks, b];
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
            onChangeText={t => update({ dailyNewWords: Number(t) || 0 })}
            style={styles.input}
          />
          <TextInput
            label="每日复习上限"
            value={String(s.dailyReviewLimit)}
            keyboardType="numeric"
            onChangeText={t => update({ dailyReviewLimit: Number(t) || 0 })}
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
```

- [ ] **Step 2: Run TS check**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Commit**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add app/settings.tsx
git commit -m "feat: settings page with daily limits, books, import/export"
```

---

## Task 19: Final Manual Verification

**Files:** none (verification only)

- [ ] **Step 1: Run all jest tests**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npm test
```
Expected: all tests pass (sm2, vocab-estimator, question-generator, progress).

- [ ] **Step 2: TypeScript clean**

```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx tsc --noEmit
```
Expected: no errors.

- [ ] **Step 3: Boot Expo and verify all 5 screens**

Run in background:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
npx expo start --tunnel
```

Manual checks (scan QR with Expo Go):
- [ ] Home page loads with vocab ring, due count, 4 buttons
- [ ] Tap "开始测试" → config page → select CET-4, 30 questions → tap "开始测试" → see word + 4 choices → tap an option → see green/red feedback → next question → ... → after 30 questions, see result page with vocab estimate
- [ ] Return home → tap "进入学习" → see "今日学习已全部完成" (because no words due yet) → tap "查看统计" → see stats page with all zeros
- [ ] Tap "设置" → change daily new words → tap "导出 JSON 备份" → see share sheet → close
- [ ] Kill app, reopen, verify settings persisted (daily new words value retained)
- [ ] Toggle airplane mode → reopen app → all pages still work (offline-only)

- [ ] **Step 4: Commit any final fixes (if needed)**

If manual checks revealed bugs, fix them and commit:
```bash
cd "E:/Desktop/me-os/context/projects/english voc testing/"
git add -A
git commit -m "fix: address bugs from manual QA"
```

---

## Self-Review

**Spec coverage:**
- ✅ Platform (Expo + RN) — Task 1, 2, 3
- ✅ Word lists (kajweb/dict via build script) — Task 11
- ✅ SM-2 wrapper — Task 5
- ✅ Vocab estimator (frequency-band) — Task 7
- ✅ Question generator (4-choice with rank-window distractors) — Task 6
- ✅ AsyncStorage progress storage — Task 8
- ✅ Settings + stats — Task 9
- ✅ JSON backup — Task 10
- ✅ Home page — Task 13
- ✅ Test config + session + result — Task 14
- ✅ Learn list + card with SM-2 — Task 15
- ✅ Review due words — Task 16
- ✅ Stats page — Task 17
- ✅ Settings with import/export — Task 18
- ✅ Jest unit tests for core — Tasks 5, 6, 7, 8
- ✅ Manual verification — Task 19

**Placeholder scan:** No TBD/TODO. Each step has concrete commands and code.

**Type consistency:** All types defined in Task 4 (`src/store/schema.ts`). `WordProgress`, `Word`, `BookId`, `TestSession`, `TestQuestion`, `TestAnswer`, `UserStats`, `UserSettings` referenced consistently throughout.

**Known limitations / out of scope for MVP (Phase 1):**
- No animations on card flip (Phase 2)
- No charts (just text stats in MVP)
- No image/audio questions
- No offline-pre-bundled wordlist (relies on build script generating words.json before runtime; first boot in app calls `loadWords()` which copies from bundle into AsyncStorage)
- No password/lock screen

---

## End of Plan

After Task 19 passes, Phase 1 MVP is done. Ready for Phase 2 (visualization, sharing) when you give the go-ahead.