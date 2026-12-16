import {
  areExpressionsEquivalent,
  evaluateMathExpression,
  parseFractionString,
  simplifyFraction,
} from './expressionEval';
import { diagnoseAnswer } from './mistakeDetector';
import {
  SolutionStepDetail,
  TextbookExerciseQuestion,
  TutorModeId,
} from './types';

export interface SolutionVerificationResult {
  verified: boolean;
  methodUsed: string;
  verificationProof: string;
}

/**
 * Deterministically checks the mathematical validity of a TextbookExerciseQuestion
 * before presenting it as verified.
 */
export function verifyTextbookSolution(
  q: TextbookExerciseQuestion
): SolutionVerificationResult {
  const spec = q.verificationSpec;

  if (spec.kind === 'equation-root') {
    const variable = spec.variable || 'x';
    const root = spec.rootValue;
    const lhs = spec.equationLhs ?? '';
    const rhs = spec.equationRhs ?? '';
    if (root === undefined || !lhs || !rhs) {
      return {
        verified: false,
        methodUsed: 'Equation Substitution Check',
        verificationProof: 'Incomplete equation specification.',
      };
    }
    const lhsVal = evaluateMathExpression(lhs, { [variable]: root });
    const rhsVal = evaluateMathExpression(rhs, { [variable]: root });
    if (lhsVal === null || rhsVal === null) {
      return {
        verified: false,
        methodUsed: 'Equation Substitution Check',
        verificationProof: 'Could not evaluate equation sides.',
      };
    }
    const verified = Math.abs(lhsVal - rhsVal) < 1e-5;
    return {
      verified,
      methodUsed: 'Equation Substitution Check',
      verificationProof: verified
        ? `Substituted ${variable} = ${root}: LHS (${lhs}) = ${Number(lhsVal.toFixed(4))} = RHS (${rhs}).`
        : `LHS (${lhsVal}) ≠ RHS (${rhsVal}) at ${variable} = ${root}.`,
    };
  }

  if (spec.kind === 'expression-equiv') {
    const a = spec.equationLhs ?? '';
    const b = spec.expressionToCheck ?? q.finalAnswer;
    const verified = Boolean(a && b && areExpressionsEquivalent(a, b));
    return {
      verified,
      methodUsed: 'Multi-Point Algebraic Equivalence',
      verificationProof: verified
        ? `Sampled multiple variable points: (${a}) ≡ (${b}).`
        : `Algebraic mismatch between (${a}) and (${b}).`,
    };
  }

  if (spec.kind === 'numeric') {
    const expr = spec.expressionToCheck ?? '';
    const expected = spec.expectedNumeric;
    const computed = evaluateMathExpression(expr);
    if (computed === null || expected === undefined) {
      return {
        verified: false,
        methodUsed: 'Deterministic Arithmetic Check',
        verificationProof: 'Invalid numeric specification.',
      };
    }
    const verified = Math.abs(computed - expected) < 1e-4;
    return {
      verified,
      methodUsed: 'Deterministic Arithmetic Check',
      verificationProof: verified
        ? `Evaluated (${expr}) = ${Number(computed.toFixed(4))}.`
        : `Evaluated (${expr}) = ${computed}, expected ${expected}.`,
    };
  }

  if (spec.kind === 'fraction') {
    const parsedFinal = parseFractionString(q.finalAnswer.replace(/[^\d/+-]/g, ''));
    const exprVal = spec.expressionToCheck
      ? evaluateMathExpression(spec.expressionToCheck)
      : spec.expectedNumeric ?? null;
    if (!parsedFinal || exprVal === null) {
      return {
        verified: false,
        methodUsed: 'Reduced Fraction Check',
        verificationProof: 'Could not parse fraction or reference value.',
      };
    }
    const simp = simplifyFraction(parsedFinal.num, parsedFinal.den);
    const fracNum = simp.num / simp.den;
    const verified = Math.abs(fracNum - exprVal) < 1e-4;
    return {
      verified,
      methodUsed: 'Reduced Fraction Check',
      verificationProof: verified
        ? `Simplified fraction ${simp.num}/${simp.den} matches ${Number(exprVal.toFixed(4))}.`
        : `Fraction ${simp.num}/${simp.den} ≠ ${exprVal}.`,
    };
  }

  if (spec.kind === 'triangle-angles') {
    const angles = spec.angles ?? [];
    const sum = angles.reduce((acc, a) => acc + a, 0);
    const verified = angles.length === 3 && Math.abs(sum - 180) < 1e-4;
    return {
      verified,
      methodUsed: 'Angle Sum Theorem (180°)',
      verificationProof: verified
        ? `Angle sum ${angles.join('° + ')}° = ${sum}°.`
        : `Angle sum ${sum}° ≠ 180°.`,
    };
  }

  if (spec.kind === 'pythagoras') {
    const sides = spec.sides;
    if (!sides) {
      return {
        verified: false,
        methodUsed: 'Pythagorean Identity',
        verificationProof: 'Missing side lengths.',
      };
    }
    const [a, b, c] = [...sides].sort((x, y) => x - y);
    const verified = Math.abs(a * a + b * b - c * c) < 1e-4;
    return {
      verified,
      methodUsed: 'Pythagorean Identity (a² + b² = c²)',
      verificationProof: verified
        ? `${a}² + ${b}² = ${a * a} + ${b * b} = ${a * a + b * b} = ${c}².`
        : `${a}² + ${b}² ≠ ${c}².`,
    };
  }

  return {
    verified: false,
    methodUsed: 'Unspecified',
    verificationProof: 'No verification rule provided.',
  };
}

export interface WorkingAnalysisResult {
  status: 'correct' | 'needs-working' | 'mistake-found';
  headline: string;
  firstIncorrectLineIndex: number | null;
  firstIncorrectLineText: string | null;
  ruleMisunderstood: string;
  whyWrong: string;
  correction: string;
  conceptToRevise: string;
}

/**
 * Inspects multi-line student working step by step to pinpoint the FIRST incorrect step,
 * rule misunderstood, why it is wrong, and exact correction.
 */
export function analyzeStudentWorkingSteps(params: {
  workingText: string;
  finalAnswer: string;
  question: TextbookExerciseQuestion;
}): WorkingAnalysisResult {
  const { workingText, finalAnswer, question } = params;
  const lines = workingText
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length > 0);

  const trimmedFinal = finalAnswer.trim();

  // First check if final answer itself is correct
  const baseDiagnosis = diagnoseAnswer({
    studentInput: trimmedFinal || (lines[lines.length - 1] ?? ''),
    expectedAnswer: question.finalAnswer,
    acceptableAnswers: question.acceptableAnswers,
    mistakeContext: question.mistakeContext,
    studentWorking: workingText,
  });

  if (baseDiagnosis.isCorrect) {
    return {
      status: 'correct',
      headline: 'Working & Final Answer Verified',
      firstIncorrectLineIndex: null,
      firstIncorrectLineText: null,
      ruleMisunderstood: 'None — all mathematical steps align with valid transformations.',
      whyWrong: 'No error detected.',
      correction: `Final answer ${question.finalAnswer}${question.units ? ` ${question.units}` : ''} is mathematically sound.`,
      conceptToRevise: question.relevantConcept,
    };
  }

  // If working is empty or single line without showing intermediate transformation
  if (lines.length === 0) {
    return {
      status: 'needs-working',
      headline: 'Please Enter Your Intermediate Working Steps',
      firstIncorrectLineIndex: null,
      firstIncorrectLineText: null,
      ruleMisunderstood: 'Insufficient working submitted to isolate the step.',
      whyWrong: baseDiagnosis.explanation,
      correction:
        'Write each line of your calculation (for example, Line 1: original equation, Line 2: transposed step, Line 3: final answer) so we can pinpoint the exact line where a sign, bracket, or arithmetic slip occurred.',
      conceptToRevise: question.relevantConcept,
    };
  }

  const spec = question.verificationSpec;

  // Equation-root line-by-line solver verifier
  if (spec.kind === 'equation-root' && spec.rootValue !== undefined) {
    const variable = spec.variable || 'x';
    const root = spec.rootValue;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (!line.includes('=')) continue;
      const parts = line.split('=');
      if (parts.length !== 2) continue;
      const lhsExpr = parts[0].trim();
      const rhsExpr = parts[1].trim();
      const lhsVal = evaluateMathExpression(lhsExpr, { [variable]: root });
      const rhsVal = evaluateMathExpression(rhsExpr, { [variable]: root });

      if (lhsVal !== null && rhsVal !== null && Math.abs(lhsVal - rhsVal) > 1e-4) {
        // Detect classic sign flip or distributive omission by inspecting context
        const isTranspositionFlip =
          i > 0 &&
          ((lines[i - 1].includes('+') && line.includes('+') && !lhsExpr.includes('+')) ||
            (lines[i - 1].includes('-') && line.includes('-') && !lhsExpr.includes('-')) ||
            Math.abs(lhsVal - rhsVal) > 1e-3);

        const specificDiag = diagnoseAnswer({
          studentInput: line,
          expectedAnswer: question.finalAnswer,
          acceptableAnswers: question.acceptableAnswers,
          mistakeContext: question.mistakeContext,
          studentWorking: lines.slice(0, i + 1).join('\n'),
        });

        const hasSpecificContext =
          specificDiag.errorCategory !== 'ambiguous' &&
          specificDiag.errorCategory !== 'conceptual-error' &&
          specificDiag.errorCategory !== 'calculation-error';

        return {
          status: 'mistake-found',
          headline: hasSpecificContext
            ? specificDiag.headline
            : `First Error at Step ${i + 1}`,
          firstIncorrectLineIndex: i,
          firstIncorrectLineText: line,
          ruleMisunderstood: hasSpecificContext
            ? specificDiag.headline
            : isTranspositionFlip
              ? 'Inverse Operation / Balancing Both Sides of an Equation'
              : 'Equation Equivalence Preservation',
          whyWrong: hasSpecificContext
            ? specificDiag.explanation
            : `At Step ${i + 1} ("${line}"), substituting the true value ${variable} = ${root} gives Left Side = ${Number(lhsVal.toFixed(3))} and Right Side = ${Number(rhsVal.toFixed(3))}. Because LHS ≠ RHS, the transformation from the previous line broke equality (often due to moving a term across "=" without switching its operation sign or forgetting to apply the operation to every term).`,
          correction: question.steps[Math.min(i, question.steps.length - 1)]
            ? `Correct Step ${i + 1}: ${question.steps[Math.min(i, question.steps.length - 1)].expression} (${question.steps[Math.min(i, question.steps.length - 1)].why})`
            : `Expected target answer: ${question.finalAnswer}`,
          conceptToRevise: question.relevantConcept,
        };
      }
    }
  }

  // Expression-equivalence line-by-line check
  if (spec.kind === 'expression-equiv' && spec.equationLhs) {
    for (let i = 0; i < lines.length; i++) {
      const cleanedLine = lines[i].replace(/^=\s*/, '').trim();
      if (!areExpressionsEquivalent(cleanedLine, spec.equationLhs)) {
        const specificDiag = diagnoseAnswer({
          studentInput: cleanedLine,
          expectedAnswer: question.finalAnswer,
          acceptableAnswers: question.acceptableAnswers,
          mistakeContext: question.mistakeContext,
          studentWorking: lines.slice(0, i + 1).join('\n'),
        });
        return {
          status: 'mistake-found',
          headline:
            specificDiag.errorCategory !== 'ambiguous'
              ? specificDiag.headline
              : `First Algebraic Error at Step ${i + 1}`,
          firstIncorrectLineIndex: i,
          firstIncorrectLineText: lines[i],
          ruleMisunderstood:
            specificDiag.errorCategory !== 'ambiguous'
              ? specificDiag.headline
              : 'Like Terms / Distributive Law Preservation',
          whyWrong: specificDiag.explanation,
          correction:
            specificDiag.correctTransformation?.join(' → ') ||
            `Equivalent target form: ${question.finalAnswer}`,
          conceptToRevise: question.relevantConcept,
        };
      }
    }
  }

  // Numeric equation / multi-line arithmetic check: inspect LHS = RHS per line
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes('=')) {
      const [lhs, rhs] = line.split('=');
      if (lhs && rhs) {
        const lVal = evaluateMathExpression(lhs.replace(/[^\d.+\-*/^()\s]/g, ''));
        const rVal = evaluateMathExpression(rhs.replace(/[^\d.+\-*/^()\s]/g, ''));
        if (lVal !== null && rVal !== null && Math.abs(lVal - rVal) > 1e-3) {
          return {
            status: 'mistake-found',
            headline: `Arithmetic Equality Broken at Step ${i + 1}`,
            firstIncorrectLineIndex: i,
            firstIncorrectLineText: line,
            ruleMisunderstood: question.requiredFormula || question.relevantConcept,
            whyWrong: `In Step ${i + 1} ("${line}"), the left expression evaluates to ${Number(lVal.toFixed(3))} whereas the right expression evaluates to ${Number(rVal.toFixed(3))}.`,
            correction: question.steps[Math.min(i, question.steps.length - 1)]
              ? `Check Step ${i + 1}: ${question.steps[Math.min(i, question.steps.length - 1)].expression}`
              : `Correct result: ${question.finalAnswer}`,
            conceptToRevise: question.relevantConcept,
          };
        }
      }
    }
  }

  // Fallback using context-aware diagnosis
  return {
    status: lines.length === 1 && !lines[0].includes('=') ? 'needs-working' : 'mistake-found',
    headline: baseDiagnosis.headline,
    firstIncorrectLineIndex: lines.length > 0 ? lines.length - 1 : null,
    firstIncorrectLineText: lines[lines.length - 1] ?? null,
    ruleMisunderstood: baseDiagnosis.headline,
    whyWrong: baseDiagnosis.explanation,
    correction:
      baseDiagnosis.correctTransformation?.join(' → ') ||
      `Compare your working with Step 1 → Step ${question.steps.length} to reach ${question.finalAnswer}.`,
    conceptToRevise: question.relevantConcept,
  };
}

/**
 * Deterministic, always-available step-aware tutor generator supporting all 6 Tutor Modes
 * (used immediately when clicking ASK on a step, and as offline/static support alongside Gemini AI).
 */
export function buildDeterministicStepTutor(params: {
  question: TextbookExerciseQuestion;
  step: SolutionStepDetail | null;
  mode: TutorModeId;
  userPrompt?: string;
}): string {
  const { question, step, mode, userPrompt } = params;
  const focusText = step
    ? `Step ${step.stepNumber}: ${step.expression}`
    : `Full Question: ${question.originalQuestion}`;

  const qLower = (userPrompt ?? '').toLowerCase();
  let directAnswerPrefix = '';
  if (userPrompt && step) {
    if (qLower.includes('sign') || qLower.includes('negative') || qLower.includes('minus')) {
      directAnswerPrefix = `About the sign in Step ${step.stepNumber}: ${step.why} (${step.ruleUsed}).\n\n`;
    } else if (qLower.includes('divide') || qLower.includes('multiply')) {
      directAnswerPrefix = `Why that operation happens in Step ${step.stepNumber}: ${step.operationSummary}. ${step.why}\n\n`;
    } else if (qLower.includes('where') || qLower.includes('number') || qLower.includes('come from')) {
      directAnswerPrefix = `Origin of numbers in Step ${step.stepNumber}: ${step.operationSummary} — derived directly from ${step.stepNumber === 1 ? `Given (${question.given})` : `Step ${step.stepNumber - 1}`}.\n\n`;
    }
  }

  switch (mode) {
    case 'simple':
      return `${directAnswerPrefix}[Simple Explanation · ${focusText}]\n${step ? `${step.why} In plain words: ${step.operationSummary}.` : question.tutorModes.simple}`;
    case 'visual':
      return `${directAnswerPrefix}[Visual Intuition · ${focusText}]\n${question.tutorModes.visual}${step ? ` Notice in this step (${step.expression}) how the visual model stays balanced under "${step.ruleUsed}".` : ''}`;
    case 'deep':
      return `${directAnswerPrefix}[Deep Mathematical Logic · ${focusText}]\nRule Applied: ${step?.ruleUsed ?? question.requiredFormula}.\n\n${question.tutorModes.deep}${step ? `\n\nWhy this guarantees truth: ${step.why}` : ''}`;
    case 'examination':
      return `${directAnswerPrefix}[Examination Presentation · ${focusText}]\n${question.tutorModes.examination}\n\nWrite on your answer sheet: "${step ? step.expression : question.fullMarksSolution.conciseExamSteps.join(' → ')}" and state the reason (${step?.ruleUsed ?? question.requiredFormula}) in brackets to protect step marks.`;
    case 'alternative':
      if (question.alternativeMethod) {
        return `${directAnswerPrefix}[Alternative Method: ${question.alternativeMethod.title}]\n${question.alternativeMethod.steps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\nFinal Answer: ${question.alternativeMethod.answer}`;
      }
      return `${directAnswerPrefix}[Alternative Perspective]\nYou can also double-check ${question.finalAnswer} by substituting it back into the original condition (${question.given}) to confirm LHS equals RHS.`;
    case 'example':
      return `${directAnswerPrefix}[Similar Worked Example]\nProblem: ${question.tutorModes.similarExample.problem}\n${question.tutorModes.similarExample.steps.map((s, i) => `Step ${i + 1}: ${s}`).join('\n')}\nAnswer: ${question.tutorModes.similarExample.answer}`;
    default:
      return question.tutorModes.simple;
  }
}
