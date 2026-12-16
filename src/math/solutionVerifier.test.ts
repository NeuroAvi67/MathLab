import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ALL_TEXTBOOK_CHAPTERS_CATALOG,
  COMPLETE_DAV_CATALOG,
  COMPLETE_NCERT_CATALOG,
} from '../data/completeCurriculumCatalog';
import {
  analyzeStudentWorkingSteps,
  buildDeterministicStepTutor,
  verifyTextbookSolution,
} from './solutionVerifier';

test('Every NCERT & DAV Class 1-8 textbook chapter and question passes deterministic solution verification', () => {
  for (let cls = 1; cls <= 8; cls++) {
    const ncertChapters = COMPLETE_NCERT_CATALOG.filter((c) => c.classLevel === cls);
    const davChapters = COMPLETE_DAV_CATALOG.filter((c) => c.classLevel === cls);
    assert.ok(ncertChapters.length >= 10, `NCERT Class ${cls} should have full chapter list`);
    assert.ok(davChapters.length >= 6, `DAV Class ${cls} should have full chapter list`);
  }

  let verifiedCount = 0;
  for (const ch of ALL_TEXTBOOK_CHAPTERS_CATALOG) {
    for (const ex of ch.exercises) {
      for (const q of ex.questions) {
        const res = verifyTextbookSolution(q);
        assert.equal(
          res.verified,
          true,
          `Failed verification for ${ch.id} / ${q.id}: ${res.verificationProof}`
        );
        verifiedCount++;
      }
    }
  }
  assert.ok(verifiedCount > 100, `Expected >100 verified textbook questions, got ${verifiedCount}`);
});

test('analyzeStudentWorkingSteps pinpoints exact first incorrect step on linear equations', () => {
  const sampleChapter = COMPLETE_NCERT_CATALOG.find(
    (c) => c.classLevel === 7 && c.category === 'algebra'
  );
  assert.ok(sampleChapter, 'Expected NCERT Class 7 algebra chapter');
  const eqQuestion = sampleChapter.exercises[0].questions[0];
  assert.equal(eqQuestion.finalAnswer, '4');

  const wrongWorking = analyzeStudentWorkingSteps({
    workingText: '2x + 6 = 14\n2x = 14 + 6\n2x = 20\nx = 10',
    finalAnswer: '10',
    question: eqQuestion,
  });
  assert.equal(wrongWorking.status, 'mistake-found');
  assert.equal(wrongWorking.firstIncorrectLineIndex, 1);
  assert.match(wrongWorking.firstIncorrectLineText ?? '', /14 \+ 6/);

  const missingWorking = analyzeStudentWorkingSteps({
    workingText: '',
    finalAnswer: '10',
    question: eqQuestion,
  });
  assert.equal(missingWorking.status, 'needs-working');

  const correctWorking = analyzeStudentWorkingSteps({
    workingText: '2x + 6 = 14\n2x = 14 - 6\n2x = 8\nx = 4',
    finalAnswer: '4',
    question: eqQuestion,
  });
  assert.equal(correctWorking.status, 'correct');
});

test('buildDeterministicStepTutor produces step-specific answers across all 6 modes', () => {
  const ch = COMPLETE_DAV_CATALOG.find((c) => c.classLevel === 8 && c.category === 'algebra');
  assert.ok(ch);
  const q = ch.exercises[0].questions[0];
  const step2 = q.steps[1];

  const modes = ['simple', 'visual', 'deep', 'examination', 'alternative', 'example'] as const;
  for (const mode of modes) {
    const out = buildDeterministicStepTutor({
      question: q,
      step: step2,
      mode,
      userPrompt: 'Why did the sign change?',
    });
    assert.ok(out.length > 30, `Mode ${mode} returned empty response`);
  }
});
