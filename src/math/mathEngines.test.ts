import test from 'node:test';
import assert from 'node:assert/strict';
import {
  areExpressionsEquivalent,
  evaluateMathExpression,
  extractPolynomialCoeffs,
  getPrimeFactors,
  simplifyFraction,
} from './expressionEval';
import { diagnoseAnswer } from './mistakeDetector';
import { computeTriangleMetrics } from './geometry';

test('expressionEval evaluates arithmetic, implicit multiplication, and functions', () => {
  assert.equal(evaluateMathExpression('2 + 3 * 4'), 14);
  assert.equal(evaluateMathExpression('2(x + 3)', { x: 4 }), 14);
  assert.equal(evaluateMathExpression('3x^2 - 2x + 1', { x: 2 }), 9);
  assert.equal(evaluateMathExpression('abs(-7) + sqrt(16)'), 11);
});

test('algebraic equivalence and polynomial extraction work deterministically', () => {
  assert.equal(areExpressionsEquivalent('2x + 3x + 4', '5x + 4'), true);
  assert.equal(areExpressionsEquivalent('2(x + 3)', '2x + 6'), true);
  assert.equal(areExpressionsEquivalent('2(x + 3)', '2x + 3'), false);
  const poly = extractPolynomialCoeffs('2x + 3x + 4');
  assert.deepEqual(poly, { x2: 0, x: 5, y: 0, c: 4 });
});

test('fraction simplification and prime factorization are exact', () => {
  assert.deepEqual(simplifyFraction(12, 18), { num: 2, den: 3 });
  assert.deepEqual(getPrimeFactors(36), [2, 2, 3, 3]);
});

test('mistakeDetector catches distributive, unlike-term, sign, BODMAS, and fraction errors', () => {
  const distErr = diagnoseAnswer({
    studentInput: '2x + 3 = 14',
    expectedAnswer: '2x + 6 = 14',
    mistakeContext: { kind: 'distributive', params: { k: 2, a: 1, b: 3, rhs: 14 } },
  });
  assert.equal(distErr.isCorrect, false);
  assert.equal(distErr.errorCategory, 'distributive-property');
  assert.match(distErr.explanation, /forgot to multiply 2 by 3/i);

  const unlikeErr = diagnoseAnswer({
    studentInput: '9x',
    expectedAnswer: '5x + 4',
    mistakeContext: { kind: 'like-terms', params: { coeffSum: 5, constSum: 4 } },
  });
  assert.equal(unlikeErr.isCorrect, false);
  assert.equal(unlikeErr.errorCategory, 'unlike-terms');

  const bodmasErr = diagnoseAnswer({
    studentInput: '20',
    expectedAnswer: '14',
    mistakeContext: { kind: 'bodmas', params: { leftToRight: 20, steps: '2 + (3 × 4) = 14' } },
  });
  assert.equal(bodmasErr.isCorrect, false);
  assert.equal(bodmasErr.errorCategory, 'order-of-operations');

  const fracErr = diagnoseAnswer({
    studentInput: '2/5',
    expectedAnswer: '5/6',
    mistakeContext: { kind: 'fraction-add', params: { n1: 1, d1: 2, n2: 1, d2: 3 } },
  });
  assert.equal(fracErr.isCorrect, false);
  assert.equal(fracErr.errorCategory, 'fraction-denominator');

  const validAns = diagnoseAnswer({
    studentInput: '5x + 4',
    expectedAnswer: '4 + 5x',
  });
  assert.equal(validAns.isCorrect, true);
});

test('mistakeDetector asks for working when numeric error is ambiguous', () => {
  const ambig = diagnoseAnswer({
    studentInput: '99',
    expectedAnswer: '4',
  });
  assert.equal(ambig.isCorrect, false);
  assert.equal(ambig.ambiguousWorkingNeeded, true);
});

test('geometry engine computes exact 3-4-5 right triangle metrics and 180 degree sum', () => {
  const scale = 40;
  const A = { x: 0, y: 0 };
  const B = { x: 3 * scale, y: 0 };
  const C = { x: 0, y: 4 * scale };
  const m = computeTriangleMetrics(A, B, C, scale);

  assert.ok(Math.abs(m.sideC - 3) < 1e-6);
  assert.ok(Math.abs(m.sideB - 4) < 1e-6);
  assert.ok(Math.abs(m.sideA - 5) < 1e-6);
  assert.ok(Math.abs(m.angleA + m.angleB + m.angleC - 180) < 1e-6);
  assert.equal(m.angleType, 'Right-angled');
  assert.equal(m.sideType, 'Scalene');
  assert.ok(Math.abs(m.area - 6) < 1e-6);
  assert.ok(Math.abs(m.perimeter - 12) < 1e-6);
});
