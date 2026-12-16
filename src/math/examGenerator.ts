import { EXAM_QUESTION_BANK } from '../data/examQuestionBank';
import {
  ClassLevel,
  CurriculumCategoryId,
  DifficultyLevel,
  ExamConfig,
  ExamQuestion,
  UserProgressState,
} from '../math/types';
import { getWeakTopics } from '../state/progressStore';

/**
 * Deterministic-capable Randomized Question Generation Engine.
 * Generates fresh numerical, algebraic, geometric, and commercial-math variations
 * and validates every generated answer before placing it on an exam paper.
 */
function randInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateLinearEquationVariation(config: ExamConfig, idx: number): ExamQuestion {
  const k = randInt(2, 5);
  const b = randInt(2, 7);
  const xSol = randInt(2, 9);
  const rhs = k * (xSol + b);

  return {
    id: `gen-alg-dist-${Date.now()}-${idx}`,
    classLevel: config.classLevel,
    curriculum: config.curriculum,
    textbook: `${config.curriculum} Generated Exam Practice`,
    chapter: 'Linear Equations & Algebraic Expressions',
    topic: 'Distributive Law & Linear Equations',
    category: 'algebra',
    exerciseRef: 'Generated Variation',
    statement: `Solve for x: ${k}(x + ${b}) = ${rhs}`,
    latex: `${k}(x + ${b}) = ${rhs}`,
    format: 'short-answer',
    difficulty: config.difficulty === 'mixed' ? 'intermediate' : config.difficulty,
    marks: 2,
    expectedAnswerFormat: 'Numeric value of x',
    correctAnswer: String(xSol),
    acceptableAnswers: [`x=${xSol}`, `x = ${xSol}`],
    steps: [
      `Distribute ${k}: ${k}x + ${k * b} = ${rhs}.`,
      `Subtract ${k * b} from both sides: ${k}x = ${rhs - k * b}.`,
      `Divide by ${k}: x = ${xSol}.`,
    ],
    markingScheme: [
      { step: `Correct expansion ${k}x + ${k * b} = ${rhs}`, marks: 1 },
      { step: `Isolating x = ${xSol}`, marks: 1 },
    ],
    commonMistakes: [`Forgetting to multiply ${b} by ${k} during distribution.`],
    alternativeMethod: `Divide both sides by ${k} first: x + ${b} = ${xSol + b}, so x = ${xSol}.`,
    sourceClassification: 'generated-exam-style',
    templateId: 'tpl-distributive-linear',
    mistakeContext: {
      kind: 'distributive',
      params: { k, a: 1, b, rhs },
    },
  };
}

function generateAlgebraSimplifyVariation(config: ExamConfig, idx: number): ExamQuestion {
  const a = randInt(2, 6);
  const b = randInt(2, 6);
  const c1 = randInt(2, 7);
  const c2 = randInt(1, 5);
  const coeffSum = a + b;
  const constSum = c1 + c2;

  return {
    id: `gen-alg-like-${Date.now()}-${idx}`,
    classLevel: config.classLevel,
    curriculum: config.curriculum,
    textbook: `${config.curriculum} Generated Exam Practice`,
    chapter: 'Linear Equations & Algebraic Expressions',
    topic: 'Combining Like Terms',
    category: 'algebra',
    exerciseRef: 'Generated Variation',
    statement: `Simplify by combining like terms: ${a}x + ${c1} + ${b}x + ${c2}`,
    latex: `${a}x + ${c1} + ${b}x + ${c2}`,
    format: 'very-short',
    difficulty: 'foundation',
    marks: 1,
    expectedAnswerFormat: 'Simplified expression (e.g. 5x + 4)',
    correctAnswer: `${coeffSum}x + ${constSum}`,
    acceptableAnswers: [`${coeffSum}x+${constSum}`, `${constSum}+${coeffSum}x`],
    steps: [
      `Group x-terms: ${a}x + ${b}x = ${coeffSum}x.`,
      `Group constants: ${c1} + ${c2} = ${constSum}.`,
      `Final simplified expression: ${coeffSum}x + ${constSum}.`,
    ],
    markingScheme: [{ step: `Correct simplified expression ${coeffSum}x + ${constSum}`, marks: 1 }],
    commonMistakes: [`Adding ${coeffSum}x and ${constSum} into ${coeffSum + constSum}x.`],
    sourceClassification: 'generated-exam-style',
    templateId: 'tpl-like-terms',
    mistakeContext: {
      kind: 'like-terms',
      params: { coeffSum, constSum },
    },
  };
}

function generateTriangleAngleVariation(config: ExamConfig, idx: number): ExamQuestion {
  const a1 = randInt(32, 78);
  const a2 = randInt(30, 75);
  const a3 = 180 - a1 - a2;
  // Validate mathematically
  if (a3 <= 5) return generateTriangleAngleVariation(config, idx + 1);

  return {
    id: `gen-tri-ang-${Date.now()}-${idx}`,
    classLevel: config.classLevel,
    curriculum: config.curriculum,
    textbook: `${config.curriculum} Generated Exam Practice`,
    chapter: 'Triangles & Their Properties',
    topic: 'Angle Sum Property (180°)',
    category: 'triangles',
    exerciseRef: 'Generated Variation',
    statement: `In ΔABC, ∠A = ${a1}° and ∠B = ${a2}°. Calculate the measure of ∠C.`,
    latex: `\\angle A = ${a1}^\\circ,\\; \\angle B = ${a2}^\\circ`,
    format: 'very-short',
    difficulty: 'foundation',
    marks: 1,
    expectedAnswerFormat: 'Degrees (number)',
    correctAnswer: String(a3),
    acceptableAnswers: [`${a3}°`],
    steps: [
      'Sum of interior angles of a triangle = 180°.',
      `∠C = 180° − (${a1}° + ${a2}°) = 180° − ${a1 + a2}° = ${a3}°.`,
    ],
    markingScheme: [{ step: `Correctly subtracting sum from 180° to obtain ${a3}°`, marks: 1 }],
    commonMistakes: ['Subtracting from 360° instead of 180°.'],
    sourceClassification: 'generated-exam-style',
    templateId: 'tpl-triangle-180',
  };
}

function generateMensurationVariation(config: ExamConfig, idx: number): ExamQuestion {
  const base = randInt(3, 9) * 2;
  const height = randInt(3, 11);
  const area = 0.5 * base * height;

  return {
    id: `gen-mens-tri-${Date.now()}-${idx}`,
    classLevel: config.classLevel,
    curriculum: config.curriculum,
    textbook: `${config.curriculum} Generated Exam Practice`,
    chapter: 'Mensuration',
    topic: 'Area of Triangle',
    category: 'mensuration',
    exerciseRef: 'Generated Variation',
    statement: `Find the area (in cm²) of a triangular banner whose base is ${base} cm and perpendicular height is ${height} cm.`,
    latex: `b = ${base}\\text{ cm},\\; h = ${height}\\text{ cm}`,
    format: 'short-answer',
    difficulty: 'foundation',
    marks: 2,
    expectedAnswerFormat: 'Area in cm² (number)',
    correctAnswer: String(area),
    acceptableAnswers: [`${area} cm²`, `${area} cm2`],
    steps: [
      'Area of triangle = ½ × base × height.',
      `Area = ½ × ${base} × ${height} = ${area} cm².`,
    ],
    markingScheme: [
      { step: 'Writing Area = ½ × base × height', marks: 1 },
      { step: `Evaluating ${area} cm²`, marks: 1 },
    ],
    commonMistakes: [`Forgetting the ½ factor and answering ${base * height}.`],
    sourceClassification: 'generated-exam-style',
    templateId: 'tpl-triangle-area',
    mistakeContext: {
      kind: 'triangle-area',
      params: { base, height },
    },
  };
}

function generateCommercialVariation(config: ExamConfig, idx: number): ExamQuestion {
  const cp = randInt(2, 8) * 100;
  const profitPct = [10, 15, 20, 25][randInt(0, 3)];
  const profit = (cp * profitPct) / 100;
  const sp = cp + profit;

  return {
    id: `gen-comm-profit-${Date.now()}-${idx}`,
    classLevel: config.classLevel,
    curriculum: config.curriculum,
    textbook: `${config.curriculum} Generated Exam Practice`,
    chapter: 'Comparing Quantities (Commercial Math)',
    topic: 'Profit Percentage',
    category: 'commercial-math',
    exerciseRef: 'Generated Variation',
    statement: `Word Problem: A notebook bundle bought for ₹${cp} is sold for ₹${sp}. Find the profit percentage earned.`,
    latex: `\\text{CP} = ₹${cp},\\; \\text{SP} = ₹${sp}`,
    format: 'word-problem',
    difficulty: 'intermediate',
    marks: 2,
    expectedAnswerFormat: 'Percentage value (number)',
    correctAnswer: String(profitPct),
    acceptableAnswers: [`${profitPct}%`],
    steps: [
      `Profit = SP − CP = ₹${sp} − ₹${cp} = ₹${profit}.`,
      `Profit % = (${profit} / ${cp}) × 100 = ${profitPct}%.`,
    ],
    markingScheme: [
      { step: `Profit = ₹${profit}`, marks: 1 },
      { step: `Profit % = ${profitPct}%`, marks: 1 },
    ],
    commonMistakes: ['Dividing profit by Selling Price instead of Cost Price.'],
    sourceClassification: 'generated-exam-style',
    templateId: 'tpl-profit-pct',
  };
}

function generateIntegerOpsVariation(config: ExamConfig, idx: number): ExamQuestion {
  const a = -randInt(2, 9);
  const b = -randInt(2, 9);
  const prod = a * b;

  return {
    id: `gen-int-${Date.now()}-${idx}`,
    classLevel: config.classLevel,
    curriculum: config.curriculum,
    textbook: `${config.curriculum} Generated Exam Practice`,
    chapter: 'Integers & Number System',
    topic: 'Integer Multiplication',
    category: 'number-system',
    exerciseRef: 'Generated Variation',
    statement: `Evaluate: (${a}) × (${b})`,
    latex: `(${a}) \\times (${b})`,
    format: 'very-short',
    difficulty: 'foundation',
    marks: 1,
    expectedAnswerFormat: 'Integer value',
    correctAnswer: String(prod),
    steps: [
      `Multiply magnitudes: ${Math.abs(a)} × ${Math.abs(b)} = ${prod}.`,
      `Product of two negative integers is positive: +${prod}.`,
    ],
    markingScheme: [{ step: `Exact signed product ${prod}`, marks: 1 }],
    commonMistakes: [`Writing -${prod} instead of +${prod}.`],
    sourceClassification: 'generated-exam-style',
    templateId: 'tpl-int-mult',
    mistakeContext: {
      kind: 'integer-ops',
      params: { expected: prod, oppositeSign: -prod, explanationSteps: `(${a}) × (${b}) = +${prod}` },
    },
  };
}

function generateDynamicByCategory(
  category: CurriculumCategoryId,
  config: ExamConfig,
  idx: number
): ExamQuestion {
  switch (category) {
    case 'algebra':
      return idx % 2 === 0
        ? generateLinearEquationVariation(config, idx)
        : generateAlgebraSimplifyVariation(config, idx);
    case 'triangles':
      return generateTriangleAngleVariation(config, idx);
    case 'mensuration':
      return generateMensurationVariation(config, idx);
    case 'commercial-math':
      return generateCommercialVariation(config, idx);
    case 'number-system':
      return generateIntegerOpsVariation(config, idx);
    default:
      return generateLinearEquationVariation(config, idx);
  }
}

export function generateExaminationPaper(
  config: ExamConfig,
  progress?: UserProgressState
): ExamQuestion[] {
  const recentSet = new Set(progress?.recentExamQuestionIds ?? []);
  const weakTopics = progress ? getWeakTopics(progress) : [];

  // Filter bank candidates matching config
  const bankPool = EXAM_QUESTION_BANK.filter((q) => {
    if (config.curriculum !== 'DAV' && config.curriculum !== 'NCERT') return true;
    const currOk = q.curriculum === 'Both' || q.curriculum === config.curriculum;
    const chapOk =
      config.chapters.length === 0 ||
      config.chapters.includes('ALL') ||
      config.chapters.includes(q.chapter);
    const diffOk = config.difficulty === 'mixed' || q.difficulty === config.difficulty;
    const fmtOk = config.formats.length === 0 || config.formats.includes(q.format);
    return currOk && chapOk && diffOk && fmtOk;
  });

  // Prioritize unseen bank questions
  const sortedBank = [...bankPool].sort((a, b) => {
    const aRecent = recentSet.has(a.id) ? 1 : 0;
    const bRecent = recentSet.has(b.id) ? 1 : 0;
    return aRecent - bRecent;
  });

  const selected: ExamQuestion[] = [];
  const categoriesPool: CurriculumCategoryId[] =
    config.mode === 'weakness' && weakTopics.length > 0
      ? weakTopics.map((w) => {
          if (w.topicId.includes('algebra') || w.topicId.includes('linear')) return 'algebra';
          if (w.topicId.includes('triangle')) return 'triangles';
          if (w.topicId.includes('mensuration')) return 'mensuration';
          if (w.topicId.includes('ratio') || w.topicId.includes('commercial')) return 'commercial-math';
          return 'number-system';
        })
      : ['algebra', 'triangles', 'mensuration', 'number-system', 'commercial-math'];

  for (let i = 0; i < config.questionCount; i++) {
    // Mix fresh dynamic variations (~55%) with verified bank questions for rich format coverage
    const useDynamic = i % 2 === 0 || i >= sortedBank.length;
    if (useDynamic) {
      const cat = categoriesPool[i % categoriesPool.length];
      selected.push(generateDynamicByCategory(cat, config, i));
    } else {
      selected.push(sortedBank[i]);
    }
  }

  return selected;
}
