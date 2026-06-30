/**
 * One-shot script: pulls word lists from kajweb/dict GitHub repo,
 * filters to CET-4/CET-6/考研/雅思/托福, merges into src/data/words.json.
 *
 * Run with: npx tsx scripts/build-wordlist.ts
 *           or:  npm run build:words
 */

import * as fs from 'fs';
import * as path from 'path';
import JSZip from 'jszip';

const REPO_API_CONTENTS = 'https://api.github.com/repos/kajweb/dict/contents/book';
const REPO_RAW_ZIP = (filename: string) =>
  `https://raw.githubusercontent.com/kajweb/dict/master/book/${filename}`;

interface RawKajWord {
  wordRank?: number;
  headWord?: string;
  bookId?: string;
  content?: {
    word?: {
      wordHead?: string;
      wordId?: string;
      content?: {
        usphone?: string;
        ukphone?: string;
        trans?: { tranCn?: string; tranOther?: string; pos?: string }[];
        sentence?: {
          sentences?: { sContent?: string; sCn?: string; sContent_eng?: string }[];
        };
      };
    };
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

// (bookId, filename, label) — filenames verified by inspecting
// https://api.github.com/repos/kajweb/dict/contents/book
// We pick the "luan_*" (高频核心词) variant for CET4/CET6/KaoYan — they're
// smaller (~1000-1300 core words) and higher quality than the full lists.
// For IELTS/TOEFL we use the official book (_1) variant which is the most
// common one available.
const BOOKS: { id: string; filename: string; label: string }[] = [
  { id: 'cet4', filename: '1523620217431_CET4luan_1.zip', label: 'CET4luan_1' },
  { id: 'cet6', filename: '1521164660466_CET6luan_1.zip', label: 'CET6luan_1' },
  { id: 'kaoyan', filename: '1521164661106_KaoYanluan_1.zip', label: 'KaoYanluan_1' },
  { id: 'ielts', filename: '1521164657744_IELTS_2.zip', label: 'IELTS_2' },
  { id: 'toefl', filename: '1521164640451_TOEFL_2.zip', label: 'TOEFL_2' },
];

async function fetchAndUnzip(filename: string): Promise<RawKajWord[]> {
  const url = REPO_RAW_ZIP(filename);
  console.log(`[build-wordlist]   downloading ${url}`);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Fetch ${url} -> ${res.status}`);
  const buf = Buffer.from(await res.arrayBuffer());

  const zip = await JSZip.loadAsync(buf);
  // Each book zip contains a single JSON file with the same basename, e.g.
  // CET4luan_1.zip -> CET4luan_1.json
  const innerName = Object.keys(zip.files).find(n => n.endsWith('.json'));
  if (!innerName) throw new Error(`No JSON inside ${filename}`);
  const text = await zip.files[innerName].async('string');

  // The data is line-delimited JSON (NDJSON), one word per line.
  const words: RawKajWord[] = [];
  for (const line of text.split('\n')) {
    const trimmed = line.trim();
    if (!trimmed) continue;
    try {
      words.push(JSON.parse(trimmed));
    } catch (e) {
      // skip malformed lines silently
    }
  }
  return words;
}

function normalize(raw: RawKajWord, bookId: string): MergedWord | null {
  const word = raw.headWord;
  const wc = raw.content?.word?.content;
  const firstTrans = wc?.trans?.[0];
  const defCN = firstTrans?.tranCn;
  if (!word || !defCN) return null;

  const examples: string[] = [];
  const sentences = wc?.sentence?.sentences ?? [];
  for (const s of sentences.slice(0, 2)) {
    if (s.sContent) examples.push(s.sContent);
  }

  return {
    id: `${bookId}-${word.toLowerCase().replace(/[^a-z0-9]/g, '')}`,
    word,
    phoneticUS: wc?.usphone,
    phoneticUK: wc?.ukphone,
    definitionCN: defCN,
    definitionEN: firstTrans?.tranOther,
    examples,
    freqRank: raw.wordRank ?? 99999,
    bookId,
  };
}

async function main() {
  const merged: MergedWord[] = [];

  for (const book of BOOKS) {
    console.log(`[build-wordlist] Book ${book.id} (${book.label})...`);
    try {
      const raw = await fetchAndUnzip(book.filename);
      let count = 0;
      for (const r of raw) {
        const w = normalize(r, book.id);
        if (w) {
          merged.push(w);
          count += 1;
        }
      }
      console.log(`[build-wordlist]   ${book.id}: ${count} words merged (${raw.length} raw).`);
    } catch (e) {
      console.warn(`[build-wordlist]   ${book.id} failed:`, (e as Error).message);
    }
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
