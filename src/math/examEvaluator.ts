import { diagnoseAnswer } from './mistakeDetector';
import {
  ExamConfig,
  ExamEvaluationReport,
  ExamQuestion,
  ExamQuestionAttempt,
  ExamQuestionResult,
  ExamWeaknessInsight,
  CurriculumCategoryId,
  NavPageId,
} from './types';

function mapCategoryToLab(cat: CurriculumCategoryId): NavPageId {
  switch (cat) {
    case 'algebra':
      return 'algebra-lab';
    case 'geometry':
      return 'geometry-lab';
    case 'triangles':
      return 'triangle-explorer';
    case 'mensuration':
      return 'mensuration-lab';
    case 'data-probability':
      return 'graphing-lab';
    default:
      return 'explore';
  }
}

export function evaluateExamPaper(params: {
  config: ExamConfig;
  questions: ExamQuestion[];
  attempts: Record<string, ExamQuestionAttempt>;
  timeTakenSeconds: number;
}): ExamEvaluationReport {
  const results: ExamQuestionResult[] = [];
  let marksObtained = 0;
  let totalMarks = 0;
  let correctCount = 0;
  let incorrectCount = 0;
  let unattemptedCount = 0;
  let manualReviewCount = 0;

  let conceptualMistakes = 0;
  let calculationMistakes = 0;
  const repeatedPatterns: Record<string, number> = {};
  const chapterStats: Record<string, { obtained: number; max: number }> = {};
  const catMistakes: Record<string, Record<string, number>> = {};

  for (const q of params.questions) {
    totalMarks += q.marks;
    const att = params.attempts[q.id];
    const studentAnswer = att?.savedAnswer?.trim() ?? '';
    const studentWorking = att?.working?.trim() ?? '';

    if (!chapterStats[q.chapter]) {
      chapterStats[q.chapter] = { obtained: 0, max: 0 };
    }
    chapterStats[q.chapter].max += q.marks;

    if (!studentAnswer && !studentWorking) {
      unattemptedCount++;
      results.push({
        question: q,
        studentAnswer: '',
        studentWorking: '',
        marksAwarded: 0,
        maxMarks: q.marks,
        status: 'unattempted',
        evaluationNote: 'Question left unattempted.',
      });
      continue;
    }

    // Descriptive / rubric-based check
    if (q.requiresManualReview && q.rubricKeywords && q.rubricKeywords.length > 0) {
      const combined = `${studentAnswer} ${studentWorking}`.toLowerCase();
      const hits = q.rubricKeywords.filter((kw) => combined.includes(kw.toLowerCase())).length;
      const ratio = hits / q.rubricKeywords.length;
      const autoMarks = Math.round(ratio * q.marks * 2) / 2;
      marksObtained += autoMarks;
      chapterStats[q.chapter].obtained += autoMarks;
      manualReviewCount++;
      if (autoMarks >= q.marks) correctCount++;
      else incorrectCount++;

      results.push({
        question: q,
        studentAnswer,
        studentWorking,
        marksAwarded: autoMarks,
        maxMarks: q.marks,
        status: 'manual-review',
        evaluationNote: `Automated rubric matched ${hits}/${q.rubricKeywords.length} key steps (${autoMarks}/${q.marks}). Teacher/self-review against marking scheme recommended.`,
      });
      continue;
    }

    // Deterministic math & mistake diagnosis
    const diag = diagnoseAnswer({
      studentInput: studentAnswer || studentWorking,
      expectedAnswer: q.correctAnswer,
      acceptableAnswers: q.acceptableAnswers,
      mistakeContext: q.mistakeContext,
      studentWorking,
    });

    if (diag.isCorrect) {
      marksObtained += q.marks;
      chapterStats[q.chapter].obtained += q.marks;
      correctCount++;
      results.push({
        question: q,
        studentAnswer,
        studentWorking,
        marksAwarded: q.marks,
        maxMarks: q.marks,
        status: 'correct',
        evaluationNote: 'Exact mathematical match verified.',
      });
    } else {
      // Partial step credit if working shows valid intermediate steps
      let partial = 0;
      if (studentWorking && q.marks >= 2) {
        const keyFragments = q.steps[0]?.match(/\d+x|\d+/g) ?? [];
        const matchedStep = keyFragments.some((frag) => studentWorking.includes(frag));
        if (matchedStep) partial = Math.min(q.marks - 0.5, Math.floor(q.marks / 2));
      }

      marksObtained += partial;
      chapterStats[q.chapter].obtained += partial;
      incorrectCount++;

      const rawErrCat = diag.errorCategory ?? 'conceptual-error';
      const errCat = rawErrCat === 'ambiguous' ? 'incomplete-working' : rawErrCat;
      if (errCat === 'calculation-error') calculationMistakes++;
      else conceptualMistakes++;

      repeatedPatterns[errCat] = (repeatedPatterns[errCat] ?? 0) + 1;
      if (!catMistakes[q.category]) catMistakes[q.category] = {};
      catMistakes[q.category][errCat] = (catMistakes[q.category][errCat] ?? 0) + 1;

      results.push({
        question: q,
        studentAnswer,
        studentWorking,
        marksAwarded: partial,
        maxMarks: q.marks,
        status: partial > 0 ? 'partial' : 'incorrect',
        evaluationNote: `${diag.headline}: ${diag.explanation}`,
        mistakeCategory: errCat,
      });
    }
  }

  const chapterAccuracy = Object.entries(chapterStats).map(([chapter, st]) => ({
    chapter,
    accuracy: st.max > 0 ? Math.round((st.obtained / st.max) * 100) : 0,
    obtained: st.obtained,
    max: st.max,
  }));

  // Build targeted personalized recommendations
  const recommendations: ExamWeaknessInsight[] = [];
  for (const res of results) {
    if (res.status === 'incorrect' || res.status === 'partial' || res.status === 'unattempted') {
      const existing = recommendations.find((r) => r.category === res.question.category);
      if (existing) continue;
      const chapStat = chapterAccuracy.find((c) => c.chapter === res.question.chapter);
      const errCounts = catMistakes[res.question.category] ?? {};
      const sortedErrs = Object.entries(errCounts)
        .filter(([k]) => k !== 'incomplete-working')
        .sort((a, b) => b[1] - a[1]);
      const mainWeak = sortedErrs[0]?.[0]?.replace(/-/g, ' ') ?? res.question.topic;
      const secWeak = sortedErrs[1]?.[0]?.replace(/-/g, ' ');

      recommendations.push({
        category: res.question.category,
        chapter: res.question.chapter,
        accuracyPct: chapStat?.accuracy ?? 0,
        mainWeakness: mainWeak,
        secondaryWeakness: secWeak,
        recommendation: `Explore "${res.question.topic}" in the interactive laboratory, review the visual proof, and solve 5 targeted drills.`,
        targetLabPage: mapCategoryToLab(res.question.category),
      });
    }
  }

  const percentage = totalMarks > 0 ? Math.round((marksObtained / totalMarks) * 100) : 0;

  return {
    id: `exam-${Date.now()}`,
    timestamp: Date.now(),
    config: params.config,
    totalMarks,
    marksObtained,
    percentage,
    correctCount,
    incorrectCount,
    unattemptedCount,
    manualReviewCount,
    timeTakenSeconds: params.timeTakenSeconds,
    questionResults: results,
    chapterAccuracy,
    mistakeBreakdown: {
      conceptual: conceptualMistakes,
      calculation: calculationMistakes,
      repeatedPatterns,
    },
    recommendations,
  };
}
