import {
  areExpressionsEquivalent,
  evaluateMathExpression,
  extractPolynomialCoeffs,
  parseFractionString,
  simplifyFraction,
} from './expressionEval';
import { MistakeDiagnosis, MistakeRuleContext } from './types';

/**
 * Deterministic Mistake Detection Engine.
 * Identifies exact conceptual or procedural mistakes rather than merely reporting RIGHT or WRONG.
 */
export function diagnoseAnswer(params: {
  studentInput: string;
  expectedAnswer: string;
  acceptableAnswers?: string[];
  mistakeContext?: MistakeRuleContext;
  studentWorking?: string;
}): MistakeDiagnosis {
  const rawInput = params.studentInput.trim();
  if (!rawInput) {
    return {
      isCorrect: false,
      errorCategory: 'ambiguous',
      headline: 'No answer entered yet',
      explanation: 'Type your mathematical answer or step first so the laboratory can inspect your reasoning.',
    };
  }

  const normalizedExpected = params.expectedAnswer.trim();
  const candidates = [normalizedExpected, ...(params.acceptableAnswers ?? [])];

  // 1. Direct or algebraic equivalence match
  for (const candidate of candidates) {
    if (
      rawInput.toLowerCase().replace(/\s+/g, '') ===
      candidate.toLowerCase().replace(/\s+/g, '')
    ) {
      return {
        isCorrect: true,
        headline: 'Mathematically Verified',
        explanation: 'Your reasoning and final result match the exact mathematical equivalence.',
      };
    }

    // Numeric check
    const numIn = evaluateMathExpression(rawInput);
    const numExp = evaluateMathExpression(candidate);
    if (numIn !== null && numExp !== null && Math.abs(numIn - numExp) < 1e-4) {
      return {
        isCorrect: true,
        headline: 'Mathematically Verified',
        explanation: 'Your numeric result is exact.',
      };
    }

    // Algebraic equivalence check
    if (
      (rawInput.includes('x') || rawInput.includes('y') || rawInput.includes('=')) &&
      (candidate.includes('x') || candidate.includes('y') || candidate.includes('='))
    ) {
      if (areExpressionsEquivalent(rawInput, candidate)) {
        return {
          isCorrect: true,
          headline: 'Mathematically Verified',
          explanation: 'Your algebraic expression is mathematically equivalent to the target form.',
        };
      }
    }
  }

  // 2. Context-specific intelligent mistake diagnostics
  const ctx = params.mistakeContext;
  if (ctx) {
    if (ctx.kind === 'distributive') {
      const k = Number(ctx.params.k ?? 2);
      const a = Number(ctx.params.a ?? 1);
      const b = Number(ctx.params.b ?? 3);
      const rhs = ctx.params.rhs !== undefined ? Number(ctx.params.rhs) : null;

      // e.g., 2(x + 3) = 14 -> student writes 2x + 3 = 14 or 2x + 3
      const expectedForgotSecond = rhs !== null ? `${k * a}x+${b}=${rhs}` : `${k * a}x+${b}`;
      if (areExpressionsEquivalent(rawInput, expectedForgotSecond)) {
        return {
          isCorrect: false,
          errorCategory: 'distributive-property',
          headline: 'Incomplete Distribution Detected',
          explanation: `You multiplied ${k} by ${a === 1 ? 'x' : `${a}x`} to get ${k * a}x, but forgot to multiply ${k} by ${b}. The factor outside the bracket applies to every term inside.`,
          correctTransformation: [
            `${k}(${a === 1 ? '' : a}x + ${b})${rhs !== null ? ` = ${rhs}` : ''}`,
            `= ${k} × ${a === 1 ? 'x' : `${a}x`} + ${k} × ${b}${rhs !== null ? ` = ${rhs}` : ''}`,
            `= ${k * a}x + ${k * b}${rhs !== null ? ` = ${rhs}` : ''}`,
          ],
          visualTip: `Imagine ${k} identical trays, each holding ${a === 1 ? '1 x-bar' : `${a} x-bars`} and ${b} unit tiles. Together you have ${k * a} x-bars AND ${k * b} unit tiles.`,
        };
      }

      // If it's an equation 2(x + 3) = 14 and student solved x after forgetting to distribute: 2x + 3 = 14 -> x = 5.5
      if (rhs !== null) {
        const forgotDistRoot = (rhs - b) / (k * a);
        const numVal = evaluateMathExpression(rawInput.replace(/^x=/i, ''));
        if (numVal !== null && Math.abs(numVal - forgotDistRoot) < 1e-4) {
          return {
            isCorrect: false,
            errorCategory: 'distributive-property',
            headline: 'Distributive Error Earlier in Your Steps',
            explanation: `Your answer ${rawInput} matches solving ${k * a}x + ${b} = ${rhs}, which happens when ${k} is multiplied by ${a === 1 ? 'x' : `${a}x`} but not by ${b}.`,
            correctTransformation: [
              `${k}(${a === 1 ? '' : a}x + ${b}) = ${rhs}`,
              `${k * a}x + ${k * b} = ${rhs}`,
              `${k * a}x = ${rhs - k * b}`,
              `x = ${(rhs - k * b) / (k * a)}`,
            ],
            visualTip: 'Always expand every term inside brackets before transposing constants.',
          };
        }
      }
    }

    if (ctx.kind === 'like-terms') {
      const coeffSum = Number(ctx.params.coeffSum ?? 5);
      const constSum = Number(ctx.params.constSum ?? 4);
      const poly = extractPolynomialCoeffs(rawInput);

      // Student combined constant into x term: 5x + 4 -> 9x
      if (poly && poly.c === 0 && Math.abs(poly.x - (coeffSum + constSum)) < 1e-4) {
        return {
          isCorrect: false,
          errorCategory: 'unlike-terms',
          headline: 'Combined Unlike Terms',
          explanation: `You added the variable coefficient (${coeffSum}x) and the constant (${constSum}) together to get ${coeffSum + constSum}x. Only terms with the exact same variable part can be combined.`,
          correctTransformation: [
            `Variable terms: ${coeffSum}x`,
            `Constant terms: ${constSum}`,
            `Simplified expression: ${coeffSum}x + ${constSum}`,
          ],
          visualTip: 'Think of x as a bar of unknown length and constants as 1×1 unit squares. You cannot glue unit squares to become another x-bar.',
        };
      }

      // Student dropped x completely or forgot constant
      if (poly && Math.abs(poly.x - coeffSum) < 1e-4 && poly.c === 0 && constSum !== 0) {
        return {
          isCorrect: false,
          errorCategory: 'calculation-error',
          headline: 'Missing Constant Term',
          explanation: `You combined the x-terms accurately to get ${coeffSum}x, but left out the constant term (${constSum}).`,
          correctTransformation: [`${coeffSum}x + ${constSum}`],
        };
      }
    }

    if (ctx.kind === 'linear-equation') {
      const a = Number(ctx.params.a ?? 2);
      const b = Number(ctx.params.b ?? 3); // ax + b = c
      const rhs = Number(ctx.params.rhs ?? 11);
      const cleaned = rawInput.replace(/^x\s*=\s*/i, '');
      const numVal = evaluateMathExpression(cleaned);

      if (numVal !== null) {
        // Sign flip when transposing b: ax = rhs + b instead of rhs - b
        const signFlipVal = (rhs + b) / a;
        if (Math.abs(numVal - signFlipVal) < 1e-4) {
          return {
            isCorrect: false,
            errorCategory: 'sign-error',
            headline: 'Sign Flip During Transposition',
            explanation: `It looks like you added ${Math.abs(b)} to ${rhs} instead of subtracting ${Math.abs(b)} (or vice versa) when moving it to the other side of the equation.`,
            correctTransformation: [
              `${a}x ${b >= 0 ? `+ ${b}` : `- ${Math.abs(b)}`} = ${rhs}`,
              `Apply the inverse operation to both sides:`,
              `${a}x = ${rhs} ${b >= 0 ? `- ${b}` : `+ ${Math.abs(b)}`} = ${rhs - b}`,
              `x = ${(rhs - b) / a}`,
            ],
            visualTip: 'An equation is a balance scale: whatever operation undoes a term on the left must be applied identically to the right.',
          };
        }

        // Forgot to divide by coefficient a: answered rhs - b
        if (Math.abs(numVal - (rhs - b)) < 1e-4 && a !== 1) {
          return {
            isCorrect: false,
            errorCategory: 'conceptual-error',
            headline: 'Stopped Before Isolating x',
            explanation: `You found ${a}x = ${rhs - b}, which is a great intermediate step! You still need to divide both sides by ${a} to find the value of a single x.`,
            correctTransformation: [
              `${a}x = ${rhs - b}`,
              `x = (${rhs - b}) ÷ ${a} = ${(rhs - b) / a}`,
            ],
          };
        }
      }
    }

    if (ctx.kind === 'integer-ops') {
      const expected = Number(ctx.params.expected);
      const opposite = Number(ctx.params.oppositeSign);
      const wrongSub = ctx.params.wrongSub !== undefined ? Number(ctx.params.wrongSub) : null;
      const numVal = evaluateMathExpression(rawInput);

      if (numVal !== null) {
        if (!Number.isNaN(opposite) && Math.abs(numVal - opposite) < 1e-4) {
          return {
            isCorrect: false,
            errorCategory: 'sign-error',
            headline: 'Integer Sign Rule Misapplied',
            explanation: `Your magnitude (${Math.abs(expected)}) is exact, but the sign is reversed. Remember: multiplying two negatives reverses direction twice (resulting in a positive), and subtracting a negative moves right on the number line.`,
            correctTransformation: [String(ctx.params.explanationSteps ?? `Result = ${expected}`)],
            visualTip: 'Picture facing left (negative) and walking backward (negative): you move forward into the positive direction.',
          };
        }
        if (wrongSub !== null && Math.abs(numVal - wrongSub) < 1e-4) {
          return {
            isCorrect: false,
            errorCategory: 'sign-error',
            headline: 'Subtracted Instead of Adding the Opposite',
            explanation: `You treated subtracting a negative like ordinary subtraction. Subtracting (−b) is equivalent to adding (+b).`,
            correctTransformation: [String(ctx.params.explanationSteps ?? `Result = ${expected}`)],
          };
        }
      }
    }

    if (ctx.kind === 'bodmas') {
      const wrongLeftToRight = Number(ctx.params.leftToRight);
      const numVal = evaluateMathExpression(rawInput);
      if (numVal !== null && Math.abs(numVal - wrongLeftToRight) < 1e-4) {
        return {
          isCorrect: false,
          errorCategory: 'order-of-operations',
          headline: 'Order of Operations (BODMAS) Error',
          explanation: `You evaluated strictly from left to right instead of performing multiplication/division (or brackets/orders) before addition and subtraction.`,
          correctTransformation: [String(ctx.params.steps ?? `Correct value = ${normalizedExpected}`)],
          visualTip: 'Multiplication groups items into rectangular blocks first; addition combines separate groups afterwards.',
        };
      }
    }

    if (ctx.kind === 'fraction-add') {
      const n1 = Number(ctx.params.n1);
      const d1 = Number(ctx.params.d1);
      const n2 = Number(ctx.params.n2);
      const d2 = Number(ctx.params.d2);
      const parsed = parseFractionString(rawInput);
      if (parsed) {
        const naiveNum = n1 + n2;
        const naiveDen = d1 + d2;
        const simpNaive = simplifyFraction(naiveNum, naiveDen);
        const simpStudent = simplifyFraction(parsed.num, parsed.den);
        if (simpStudent.num === simpNaive.num && simpStudent.den === simpNaive.den) {
          return {
            isCorrect: false,
            errorCategory: 'fraction-denominator',
            headline: 'Added Denominators Directly',
            explanation: `You added numerators (${n1}+${n2}=${naiveNum}) and denominators (${d1}+${d2}=${naiveDen}). You cannot add pieces of different sizes until both fractions share a common denominator.`,
            correctTransformation: [
              `Find a common denominator for ${d1} and ${d2}.`,
              `Convert both fractions to equal-sized slices before adding only the numerators.`,
            ],
            visualTip: 'Adding 1/2 of a pizza and 1/3 of a pizza does not make 2/5 — cut both into sixths first (3/6 + 2/6 = 5/6).',
          };
        }
      }
    }

    if (ctx.kind === 'triangle-area') {
      const b = Number(ctx.params.base);
      const h = Number(ctx.params.height);
      const numVal = evaluateMathExpression(rawInput);
      if (numVal !== null) {
        if (Math.abs(numVal - b * h) < 1e-4) {
          return {
            isCorrect: false,
            errorCategory: 'geometry-formula',
            headline: 'Forgot the ½ Factor for Triangle Area',
            explanation: `You calculated base × height (${b} × ${h} = ${b * h}), which is the area of the surrounding rectangle/parallelogram. A triangle occupies exactly half of that rectangle.`,
            correctTransformation: [
              `Area of rectangle = ${b} × ${h} = ${b * h}`,
              `Area of triangle = ½ × ${b} × ${h} = ${0.5 * b * h}`,
            ],
          };
        }
      }
    }

    if (ctx.kind === 'circle-measure') {
      const r = Number(ctx.params.r);
      const asking = String(ctx.params.asking ?? 'area');
      const numVal = evaluateMathExpression(rawInput);
      if (numVal !== null && asking === 'area') {
        const circumApprox = (2 * 22 * r) / 7;
        const circumPi = 2 * Math.PI * r;
        if (Math.abs(numVal - circumApprox) < 0.6 || Math.abs(numVal - circumPi) < 0.6) {
          return {
            isCorrect: false,
            errorCategory: 'geometry-formula',
            headline: 'Used Circumference Formula Instead of Area',
            explanation: `Your answer matches 2πr (the boundary length around the circle), whereas the question asks for Area (πr², the space enclosed inside).`,
            correctTransformation: [
              `Area = π × r² = π × ${r}²`,
            ],
          };
        }
      }
    }

    if (ctx.kind === 'unit-conversion') {
      const wrongRawAdd = Number(ctx.params.wrongRawAdd);
      const numVal = evaluateMathExpression(rawInput);
      if (numVal !== null && Math.abs(numVal - wrongRawAdd) < 1e-4) {
        return {
          isCorrect: false,
          errorCategory: 'unit-conversion',
          headline: 'Mixed Incompatible Units',
          explanation: `You added the raw numbers without converting both quantities into the same unit first (for example, converting metres to centimetres: 1 m = 100 cm).`,
          correctTransformation: [String(ctx.params.steps ?? `Convert to common units before operating.`)],
        };
      }
    }
  }

  // 3. If student provided working, inspect working for known patterns
  if (params.studentWorking && params.studentWorking.trim().length > 0) {
    const working = params.studentWorking.trim();
    if (/\d+\s*\([^)]+\)/.test(working) && !working.includes('×') && working.includes('=')) {
      return {
        isCorrect: false,
        errorCategory: 'calculation-error',
        headline: 'Check Your Step Transformation',
        explanation: `We checked your working ("${working}"), and the numerical evaluation diverges from ${normalizedExpected}. Compare each line in the step-by-step explainer below to spot where the arithmetic shifted.`,
      };
    }
  }

  // 4. Generic close arithmetic check vs ambiguous prompt
  const numIn = evaluateMathExpression(rawInput);
  const numExp = evaluateMathExpression(normalizedExpected);
  if (numIn !== null && numExp !== null) {
    if (!params.studentWorking) {
      return {
        isCorrect: false,
        ambiguousWorkingNeeded: true,
        errorCategory: 'ambiguous',
        headline: 'Show Your Working to Pinpoint the Step',
        explanation: `Your answer (${rawInput}) does not match ${normalizedExpected}, and more than one mistake path could produce it. Enter one intermediate step in the "Show your working" box below so we can diagnose the exact reasoning step.`,
      };
    }
    return {
      isCorrect: false,
      errorCategory: 'calculation-error',
      headline: 'Arithmetic Value Mismatch',
      explanation: `Your result is ${rawInput}, while the exact mathematical value is ${normalizedExpected}. Check your arithmetic operations and signs in each step.`,
    };
  }

  return {
    isCorrect: false,
    ambiguousWorkingNeeded: !params.studentWorking,
    errorCategory: params.studentWorking ? 'conceptual-error' : 'ambiguous',
    headline: params.studentWorking
      ? 'Expression Structure Differs'
      : 'Show Your Working to Diagnose',
    explanation: params.studentWorking
      ? `Your answer "${rawInput}" is not equivalent to "${normalizedExpected}". Review the mathematical concept and step-by-step transformation below.`
      : `Your answer "${rawInput}" differs from "${normalizedExpected}". Share your intermediate step so the engine can distinguish between a calculation slip and a concept gap.`,
  };
}
