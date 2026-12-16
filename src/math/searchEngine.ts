import { CURRICULUM_CONCEPTS } from '../data/curriculum';
import { SHORTCUT_LAB_ITEMS } from '../data/shortcuts';
import { PRACTICE_BANK } from '../data/practiceBank';
import { ALL_TEXTBOOK_CHAPTERS_CATALOG } from '../data/completeCurriculumCatalog';
import {
  CurriculumBoard,
  CurriculumConcept,
  FullChapterRecord,
  PracticeQuestion,
  ShortcutItem,
  TextbookExerciseQuestion,
} from './types';

export interface SearchResultBundle {
  query: string;
  concepts: CurriculumConcept[];
  shortcuts: ShortcutItem[];
  practiceQuestions: PracticeQuestion[];
}

export interface TextbookChapterMatch {
  chapter: FullChapterRecord;
  score: number;
  matchedQuestion?: TextbookExerciseQuestion;
}

const STOP_WORDS = new Set([
  'what',
  'is',
  'an',
  'a',
  'the',
  'why',
  'how',
  'do',
  'does',
  'are',
  'explain',
  'to',
  'of',
  'in',
  'work',
  'works',
  'sum',
]);

export function searchMathematics(rawQuery: string): SearchResultBundle {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return {
      query: rawQuery,
      concepts: CURRICULUM_CONCEPTS.slice(0, 4),
      shortcuts: [],
      practiceQuestions: [],
    };
  }

  const tokens = q
    .replace(/[?.,!]/g, ' ')
    .split(/\s+/)
    .filter((t) => t.length > 1 && !STOP_WORDS.has(t));

  const scoreText = (haystack: string, keywords: string[] = []): number => {
    const h = haystack.toLowerCase();
    let score = 0;
    if (h.includes(q)) score += 20;
    for (const kw of keywords) {
      const k = kw.toLowerCase();
      if (q.includes(k) || k.includes(q)) score += 15;
    }
    for (const tok of tokens) {
      if (h.includes(tok)) score += 4;
      for (const kw of keywords) {
        if (kw.toLowerCase().includes(tok)) score += 5;
      }
    }
    return score;
  };

  const concepts = CURRICULUM_CONCEPTS.map((c) => ({
    item: c,
    score: scoreText(
      `${c.title} ${c.summary} ${c.intuition} ${c.whyItWorks} ${c.category}`,
      c.searchKeywords
    ),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const shortcuts = SHORTCUT_LAB_ITEMS.map((s) => ({
    item: s,
    score: scoreText(`${s.title} ${s.theTrick} ${s.whyItWorks} ${s.category}`),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  const practiceQuestions = PRACTICE_BANK.map((p) => ({
    item: p,
    score: scoreText(`${p.prompt} ${p.explainer.concept} ${p.category}`),
  }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((x) => x.item);

  return {
    query: rawQuery,
    concepts: concepts.length > 0 ? concepts : CURRICULUM_CONCEPTS.slice(0, 2),
    shortcuts,
    practiceQuestions,
  };
}

/**
 * Searches across every NCERT & DAV Class 1–8 chapter, book edition, topic,
 * exercise number, question text, and mathematical expression.
 */
export function searchTextbookEcosystem(
  rawQuery: string,
  boardFilter?: CurriculumBoard
): TextbookChapterMatch[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) return [];

  const classMatch = q.match(/class\s*([1-8])\b/);
  const targetClass = classMatch ? Number(classMatch[1]) : null;
  const chapterMatch = q.match(/(?:chapter|ch)\s*([0-9]+)\b/);
  const targetChapterNum = chapterMatch ? Number(chapterMatch[1]) : null;
  const mentionsDav = /\bdav\b/.test(q);
  const mentionsNcert = /\bncert\b/.test(q);

  const normalizedExpr = q.replace(/\s+/g, '');
  const tokens = q
    .replace(/[?.,!]/g, ' ')
    .split(/\s+/)
    .filter(
      (t) =>
        t.length > 1 &&
        !STOP_WORDS.has(t) &&
        t !== 'class' &&
        t !== 'chapter' &&
        t !== 'dav' &&
        t !== 'ncert'
    );

  const results: TextbookChapterMatch[] = [];

  for (const ch of ALL_TEXTBOOK_CHAPTERS_CATALOG) {
    if (boardFilter && ch.curriculum !== boardFilter) continue;
    if (mentionsDav && !mentionsNcert && ch.curriculum !== 'DAV') continue;
    if (mentionsNcert && !mentionsDav && ch.curriculum !== 'NCERT') continue;
    if (targetClass !== null && ch.classLevel !== targetClass) continue;
    if (targetChapterNum !== null && ch.chapterNumber !== targetChapterNum) continue;

    let score = 0;
    if (targetClass !== null && ch.classLevel === targetClass) score += 15;
    if (targetChapterNum !== null && ch.chapterNumber === targetChapterNum) score += 20;
    if (mentionsDav && ch.curriculum === 'DAV') score += 10;
    if (mentionsNcert && ch.curriculum === 'NCERT') score += 10;

    const chHaystack = `${ch.curriculum} Class ${ch.classLevel} Chapter ${ch.chapterNumber} ${ch.chapterTitle} ${ch.bookTitle} ${ch.topicsAndSubtopics.join(' ')} ${ch.definitions.map((d) => `${d.term} ${d.meaning}`).join(' ')} ${ch.properties.join(' ')}`.toLowerCase();

    if (chHaystack.includes(q)) score += 25;
    for (const tok of tokens) {
      if (chHaystack.includes(tok)) score += 6;
    }

    let bestQuestion: TextbookExerciseQuestion | undefined;
    let bestQScore = 0;

    for (const ex of ch.exercises) {
      for (const ques of ex.questions) {
        const qHaystack = `${ques.exerciseNumber} ${ques.questionNumber} ${ques.originalQuestion} ${ques.relevantConcept} ${ques.requiredFormula} ${ques.finalAnswer}`.toLowerCase();
        let qScore = 0;
        if (qHaystack.replace(/\s+/g, '').includes(normalizedExpr)) qScore += 45;
        if (qHaystack.includes(q)) qScore += 30;
        for (const tok of tokens) {
          if (qHaystack.includes(tok)) qScore += 6;
        }
        if (qScore > bestQScore) {
          bestQScore = qScore;
          bestQuestion = ques;
        }
      }
    }

    score += bestQScore;

    // Require either a structural filter match (when tokens are empty) or token/expression hit
    const hasTopicHit =
      tokens.length === 0
        ? targetClass !== null || targetChapterNum !== null || mentionsDav || mentionsNcert
        : score > (targetClass ? 15 : 0) + (targetChapterNum ? 20 : 0) + (mentionsDav || mentionsNcert ? 10 : 0);

    if (score > 0 && hasTopicHit) {
      results.push({
        chapter: ch,
        score,
        matchedQuestion: bestQuestion,
      });
    }
  }

  return results.sort((a, b) => b.score - a.score).slice(0, 12);
}
