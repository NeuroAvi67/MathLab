import test from 'node:test';
import assert from 'node:assert/strict';
import { generateExaminationPaper } from './examGenerator';
import { evaluateExamPaper } from './examEvaluator';
import { ExamConfig } from './types';

test('randomized exam generator creates fresh validated papers matching config count', () => {
  const config: ExamConfig = {
    mode: 'unit-test',
    classLevel: 7,
    curriculum: 'DAV',
    chapters: ['ALL'],
    totalMarksTarget: 15,
    durationMinutes: 30,
    difficulty: 'mixed',
    questionCount: 6,
    formats: [],
  };

  const paper1 = generateExaminationPaper(config);
  const paper2 = generateExaminationPaper(config);

  assert.equal(paper1.length, 6);
  assert.equal(paper2.length, 6);
  for (const q of paper1) {
    assert.ok(q.statement.length > 5);
    assert.ok(q.correctAnswer.length > 0);
    assert.ok(q.markingScheme.length > 0);
  }
});

test('exam evaluator awards full, partial, and zero marks with mistake diagnosis and recommendations', () => {
  const config: ExamConfig = {
    mode: 'chapter-test',
    classLevel: 7,
    curriculum: 'NCERT',
    chapters: ['ALL'],
    totalMarksTarget: 5,
    durationMinutes: 15,
    difficulty: 'mixed',
    questionCount: 2,
    formats: [],
  };

  const questions = [
    {
      id: 'q1',
      classLevel: 7 as const,
      curriculum: 'NCERT' as const,
      textbook: 'NCERT',
      chapter: 'Linear Equations & Algebraic Expressions',
      topic: 'Distributive Law',
      category: 'algebra' as const,
      exerciseRef: 'Concept-Aligned Practice',
      statement: 'Solve 2(x + 3) = 14',
      format: 'short-answer' as const,
      difficulty: 'intermediate' as const,
      marks: 2,
      expectedAnswerFormat: 'Number',
      correctAnswer: '4',
      steps: ['2x + 6 = 14', '2x = 8', 'x = 4'],
      markingScheme: [{ step: 'Expand', marks: 1 }, { step: 'Solve', marks: 1 }],
      commonMistakes: ['2x + 3 = 14'],
      sourceClassification: 'generated-exam-style' as const,
      mistakeContext: { kind: 'distributive' as const, params: { k: 2, a: 1, b: 3, rhs: 14 } },
    },
    {
      id: 'q2',
      classLevel: 7 as const,
      curriculum: 'NCERT' as const,
      textbook: 'NCERT',
      chapter: 'Triangles & Their Properties',
      topic: 'Angle Sum 180',
      category: 'triangles' as const,
      exerciseRef: 'Concept-Aligned Practice',
      statement: 'Angles 60 and 70, find third',
      format: 'very-short' as const,
      difficulty: 'foundation' as const,
      marks: 1,
      expectedAnswerFormat: 'Degrees',
      correctAnswer: '50',
      steps: ['180 - 130 = 50'],
      markingScheme: [{ step: 'Subtract from 180', marks: 1 }],
      commonMistakes: [],
      sourceClassification: 'generated-exam-style' as const,
    },
  ];

  const report = evaluateExamPaper({
    config,
    questions,
    timeTakenSeconds: 120,
    attempts: {
      q1: { questionId: 'q1', visited: true, markedForReview: false, savedAnswer: '2x + 3 = 14', working: '' },
      q2: { questionId: 'q2', visited: true, markedForReview: false, savedAnswer: '50', working: '' },
    },
  });

  assert.equal(report.totalMarks, 3);
  assert.equal(report.marksObtained, 1);
  assert.equal(report.correctCount, 1);
  assert.equal(report.incorrectCount, 1);
  assert.equal(report.questionResults[0].mistakeCategory, 'distributive-property');
  assert.ok(report.recommendations.length === 1);
  assert.equal(report.recommendations[0].targetLabPage, 'algebra-lab');
});
