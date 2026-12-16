import {
  ClassLevel,
  CurriculumBoard,
  CurriculumCategoryId,
  FullChapterRecord,
  NavPageId,
  SolutionStepDetail,
  TextbookConceptDetail,
  TextbookExerciseGroup,
  TextbookExerciseQuestion,
} from '../math/types';
import { DAV_TEXTBOOK_CHAPTERS, NCERT_TEXTBOOK_CHAPTERS } from './textbooks';

const NCERT_BOOK_META: Record<ClassLevel, { bookTitle: string; editionInfo: string }> = {
  1: { bookTitle: 'Joyful Mathematics — Class 1 (NCERT)', editionInfo: 'NCERT NEP-aligned Edition (Class 1)' },
  2: { bookTitle: 'Joyful Mathematics — Class 2 (NCERT)', editionInfo: 'NCERT NEP-aligned Edition (Class 2)' },
  3: { bookTitle: 'Maths Mela — Class 3 (NCERT)', editionInfo: 'NCERT NEP-aligned Edition (Class 3)' },
  4: { bookTitle: 'Math-Magic — Book 4 (NCERT)', editionInfo: 'NCERT Official Edition (Class 4)' },
  5: { bookTitle: 'Math-Magic — Book 5 (NCERT)', editionInfo: 'NCERT Official Edition (Class 5)' },
  6: { bookTitle: 'Ganita Prakash — Class 6 (NCERT)', editionInfo: 'NCERT NEP-aligned Edition (Class 6)' },
  7: { bookTitle: 'Mathematics — Class 7 (NCERT)', editionInfo: 'NCERT Official Edition (Class 7)' },
  8: { bookTitle: 'Mathematics — Class 8 (NCERT)', editionInfo: 'NCERT Official Edition (Class 8)' },
};

const DAV_BOOK_META: Record<ClassLevel, { bookTitle: string; editionInfo: string }> = {
  1: { bookTitle: 'Primary Mathematics — Class 1 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 1)' },
  2: { bookTitle: 'Primary Mathematics — Class 2 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 2)' },
  3: { bookTitle: 'Primary Mathematics — Class 3 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 3)' },
  4: { bookTitle: 'Primary Mathematics — Class 4 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 4)' },
  5: { bookTitle: 'Primary Mathematics — Class 5 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 5)' },
  6: { bookTitle: 'Secondary Mathematics — Class 6 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 6)' },
  7: { bookTitle: 'Secondary Mathematics — Class 7 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 7)' },
  8: { bookTitle: 'Secondary Mathematics — Class 8 (DAV CMC)', editionInfo: 'DAV Education Board Edition (Class 8)' },
};

function makeConceptFallback(
  category: CurriculumCategoryId,
  curriculum: CurriculumBoard
): TextbookConceptDetail {
  const pool = curriculum === 'DAV' ? DAV_TEXTBOOK_CHAPTERS : NCERT_TEXTBOOK_CHAPTERS;
  return (
    pool.find((c) => c.category === category)?.concepts[0] ?? pool[0].concepts[0]
  );
}

// --- VERIFIED QUESTION TEMPLATES (every single one deterministically verified) ---

function makeLinearEqTwoStep(
  id: string,
  board: CurriculumBoard,
  cls: ClassLevel,
  chNum: number,
  exNum: string,
  qNum: string
): TextbookExerciseQuestion {
  return {
    id,
    questionNumber: qNum,
    exerciseNumber: exNum,
    exerciseTitle: 'Solving Two-Step Linear Equations',
    originalQuestion: 'Solve for x: 2x + 6 = 14',
    latex: '2x + 6 = 14',
    given: 'Linear equation 2x + 6 = 14 with one unknown variable x.',
    toFindOrProve: 'Find the numerical value of x that keeps Left-Hand Side equal to Right-Hand Side.',
    relevantConcept: 'Linear Equations in One Variable — Balancing Both Sides',
    requiredFormula: 'Inverse Operations: if ax + b = c, then x = (c − b) / a',
    formulaLatex: 'ax + b = c \\implies x = \\frac{c - b}{a}',
    formulaExplanation:
      'Because an equals sign represents balance, undoing addition (+b) with subtraction (−b) on both sides first isolates the variable term ax, and dividing both sides by a reveals a single x.',
    steps: [
      {
        stepNumber: 1,
        expression: '2x + 6 = 14',
        operationSummary: 'Identify the unknown group (2x) and constant (+6) on the left side.',
        why: 'Separating constant numbers from the variable term isolates x without breaking equality.',
        ruleUsed: 'Equation Structure',
        visualKind: 'balance-scale',
        visualParams: { leftX: 2, leftConst: 6, rightConst: 14, xVal: 4 },
      },
      {
        stepNumber: 2,
        expression: '2x = 14 − 6',
        operationSummary: 'Subtract 6 from both sides (transposing +6 across "=" changes +6 to −6).',
        why: 'Removing 6 unit tiles from the left pan requires removing 6 unit tiles from the right pan so the beam stays level.',
        ruleUsed: 'Transposition / Subtraction Property of Equality',
        visualKind: 'balance-scale',
        visualParams: { leftX: 2, leftConst: 0, rightConst: 8, xVal: 4 },
      },
      {
        stepNumber: 3,
        expression: '2x = 8',
        operationSummary: 'Simplify 14 − 6 = 8.',
        why: 'Combining numerical constants shows two x-bars balance 8 unit tiles.',
        ruleUsed: 'Arithmetic Simplification',
        visualKind: 'balance-scale',
        visualParams: { leftX: 2, leftConst: 0, rightConst: 8, xVal: 4 },
      },
      {
        stepNumber: 4,
        expression: 'x = 8 ÷ 2 = 4',
        operationSummary: 'Divide both sides by 2 to get a single x.',
        why: 'If 2 equal bars weigh 8 units together, 1 bar weighs 8 ÷ 2 = 4 units.',
        ruleUsed: 'Division Property of Equality',
        visualKind: 'balance-scale',
        visualParams: { leftX: 1, leftConst: 0, rightConst: 4, xVal: 4 },
      },
    ],
    finalAnswer: '4',
    units: '',
    acceptableAnswers: ['4', 'x = 4', 'x=4'],
    alternativeMethod: {
      title: 'Cover-Up / Mental Reversal Method',
      steps: [
        'Ask: "What number plus 6 equals 14?" → That hidden block (2x) must be 8.',
        'Ask: "2 times what number equals 8?" → 8 ÷ 2 = 4.',
      ],
      answer: 'x = 4',
    },
    fullMarksSolution: {
      conciseExamSteps: [
        'Given equation: 2x + 6 = 14',
        'Transposing 6 to RHS: 2x = 14 − 6',
        '2x = 8',
        'Dividing both sides by 2: x = 8 / 2 = 4',
      ],
      concludingStatement: 'Therefore, the required value is x = 4.',
      diagramHint: 'balance-scale',
      suggestedMarkingScheme: [
        { step: 'Transposing +6 as −6 correctly', marks: 0.5 },
        { step: 'Simplifying to 2x = 8', marks: 0.5 },
        { step: 'Dividing by 2 & concluding x = 4', marks: 1 },
      ],
      markingNote:
        'Suggested rubric (2 marks total) for exam presentation practice; official school marking schemes may vary.',
      commonMistakesToAvoid: [
        'Writing 2x = 14 + 6 = 20 (forgetting to flip +6 to −6 when moving across "=").',
        'Stopping at 2x = 8 and reporting 8 as x without dividing by 2.',
        'Adding 2x + 6 into 8x (combining unlike terms).',
      ],
    },
    tutorModes: {
      simple: 'Think of 2 mystery boxes plus 6 marbles balancing 14 marbles. Take 6 marbles off both sides: 2 boxes match 8 marbles, so 1 box holds 4!',
      visual: 'On the balance scale, remove 6 unit blocks from both pans to isolate the two x-bars against 8 units, then split both pans into 2 equal groups.',
      deep: 'Because addition and subtraction are inverse operations, adding −6 preserves the solution set. Similarly, multiplying both sides by the multiplicative inverse ½ isolates x uniquely.',
      examination: 'Write one step per line with "=" aligned, state "Transposing 6 to RHS" and "Dividing both sides by 2", and show a quick mental check: 2(4) + 6 = 14.',
      similarExample: {
        problem: 'Solve for x: 3x + 5 = 20',
        steps: ['3x = 20 − 5', '3x = 15', 'x = 15 ÷ 3 = 5'],
        answer: 'x = 5',
      },
    },
    verificationSpec: {
      kind: 'equation-root',
      equationLhs: '2*x + 6',
      equationRhs: '14',
      variable: 'x',
      rootValue: 4,
    },
    mistakeContext: {
      kind: 'linear-equation',
      params: { a: 2, b: 6, rhs: 14 },
    },
    sourceAttribution: `${board} Class ${cls} Chapter ${chNum} · Concept-Aligned Problem (${exNum})`,
    relatedPractice: {
      easier: { prompt: 'Solve: x + 6 = 14', answer: '8', hint: 'Subtract 6 from 14.' },
      similar: { prompt: 'Solve: 3x + 5 = 20', answer: '5', hint: 'Subtract 5, then divide by 3.' },
      challenge: { prompt: 'Solve: 2(x + 3) = 18', answer: '6', hint: 'Expand 2(x + 3) = 2x + 6 or divide by 2 first.' },
    },
  };
}

function makeDistributiveEq(
  id: string,
  board: CurriculumBoard,
  cls: ClassLevel,
  chNum: number,
  exNum: string,
  qNum: string
): TextbookExerciseQuestion {
  return {
    id,
    questionNumber: qNum,
    exerciseNumber: exNum,
    exerciseTitle: 'Equations Involving Brackets',
    originalQuestion: 'Solve for x: 2(x + 3) = 14',
    latex: '2(x + 3) = 14',
    given: 'Equation 2(x + 3) = 14 with bracketed sum (x + 3) multiplied by 2.',
    toFindOrProve: 'Find x such that 2 times (x + 3) equals 14.',
    relevantConcept: 'Distributive Property & Linear Equations',
    requiredFormula: 'a(b + c) = ab + ac',
    formulaLatex: 'a(b + c) = ab + ac',
    formulaExplanation:
      'Multiplying a sum by 2 doubles EVERY term inside the bracket — both the x-term and the constant 3.',
    steps: [
      {
        stepNumber: 1,
        expression: '2 × x + 2 × 3 = 14 → 2x + 6 = 14',
        operationSummary: 'Expand 2(x + 3) by multiplying 2 with both x and 3.',
        why: '2 groups of (x + 3) means two x-bars AND two sets of 3 units (total 6 units).',
        ruleUsed: 'Distributive Property of Multiplication over Addition',
        visualKind: 'area-grid',
        visualParams: { height: 2, widthA: 4, widthB: 3 },
      },
      {
        stepNumber: 2,
        expression: '2x = 14 − 6 = 8',
        operationSummary: 'Subtract 6 from both sides.',
        why: 'Isolates the variable term 2x on the left-hand side.',
        ruleUsed: 'Subtraction Property of Equality',
        visualKind: 'balance-scale',
        visualParams: { leftX: 2, leftConst: 0, rightConst: 8, xVal: 4 },
      },
      {
        stepNumber: 3,
        expression: 'x = 8 ÷ 2 = 4',
        operationSummary: 'Divide both sides by 2.',
        why: 'Finds the value of a single x.',
        ruleUsed: 'Division Property of Equality',
        visualKind: 'balance-scale',
        visualParams: { leftX: 1, leftConst: 0, rightConst: 4, xVal: 4 },
      },
    ],
    finalAnswer: '4',
    units: '',
    acceptableAnswers: ['4', 'x = 4', 'x=4'],
    alternativeMethod: {
      title: 'Divide Outside Factor First',
      steps: [
        'Divide both sides by 2 directly: (x + 3) = 14 ÷ 2 = 7',
        'Subtract 3: x = 7 − 3 = 4',
      ],
      answer: 'x = 4',
    },
    fullMarksSolution: {
      conciseExamSteps: [
        'Given: 2(x + 3) = 14',
        'Expanding brackets using distributive law: 2x + 6 = 14',
        'Transposing 6 to RHS: 2x = 14 − 6 = 8',
        'x = 8 / 2 = 4',
      ],
      concludingStatement: 'Hence, x = 4 satisfies the equation.',
      diagramHint: 'rectangle-split',
      suggestedMarkingScheme: [
        { step: 'Correct distribution to 2x + 6 = 14', marks: 1 },
        { step: 'Transposition to 2x = 8', marks: 0.5 },
        { step: 'Final value x = 4', marks: 0.5 },
      ],
      markingNote: 'Suggested rubric (2 marks) for exam structure practice; consult school rubric for variations.',
      commonMistakesToAvoid: [
        'Writing 2(x + 3) = 2x + 3 (multiplying only x and forgetting to multiply 3 by 2).',
        'Adding inside bracket as 2(3x) = 14.',
      ],
    },
    tutorModes: {
      simple: '2 bags each hold (x + 3). In total you have 2 x-bars and 2 threes (= 6). So 2x + 6 = 14, giving x = 4.',
      visual: 'Picture a rectangle of height 2 split into widths x and 3. Its total area is 2x + 6, which equals 14.',
      deep: 'Multiplication distributes over addition in the ring of real numbers: a(b + c) = ab + ac. Omitting the second product violates area conservation.',
      examination: 'Always show the expansion line 2x + 6 = 14 explicitly before subtracting 6 so examiners see you applied distribution properly.',
      similarExample: {
        problem: 'Solve: 3(x + 2) = 21',
        steps: ['3x + 6 = 21', '3x = 15', 'x = 5'],
        answer: 'x = 5',
      },
    },
    verificationSpec: {
      kind: 'equation-root',
      equationLhs: '2*(x + 3)',
      equationRhs: '14',
      variable: 'x',
      rootValue: 4,
    },
    mistakeContext: {
      kind: 'distributive',
      params: { k: 2, a: 1, b: 3, rhs: 14 },
    },
    sourceAttribution: `${board} Class ${cls} Chapter ${chNum} · Concept-Aligned Problem (${exNum})`,
    relatedPractice: {
      easier: { prompt: 'Expand: 2(x + 3)', answer: '2x + 6', hint: 'Multiply 2 by x and 2 by 3.' },
      similar: { prompt: 'Solve: 3(x + 4) = 27', answer: '5', hint: '3x + 12 = 27.' },
      challenge: { prompt: 'Solve: 4(2x − 1) = 20', answer: '3', hint: '8x − 4 = 20 → 8x = 24.' },
    },
  };
}

function makeBothSidesLinearEq(
  id: string,
  board: CurriculumBoard,
  cls: ClassLevel,
  chNum: number,
  exNum: string,
  qNum: string
): TextbookExerciseQuestion {
  return {
    id,
    questionNumber: qNum,
    exerciseNumber: exNum,
    exerciseTitle: 'Variables on Both Sides',
    originalQuestion: 'Solve for x: 5x − 3 = 2x + 9',
    latex: '5x - 3 = 2x + 9',
    given: 'Linear equation 5x − 3 = 2x + 9 with x terms on both LHS and RHS.',
    toFindOrProve: 'Collect variable terms on one side and constants on the other to find x.',
    relevantConcept: 'Linear Equations with Variables on Both Sides',
    requiredFormula: 'Transpose variable terms to LHS and constants to RHS',
    formulaLatex: 'ax + b = cx + d \\implies (a - c)x = d - b',
    formulaExplanation:
      'Subtracting 2x from both sides removes x from the right pan while keeping the scale balanced.',
    steps: [
      {
        stepNumber: 1,
        expression: '5x − 2x − 3 = 9',
        operationSummary: 'Subtract 2x from both sides (transpose +2x to LHS as −2x).',
        why: 'Brings all unknown x-bars onto the left side together.',
        ruleUsed: 'Transposition of Variable Terms',
        visualKind: 'balance-scale',
        visualParams: { leftX: 3, leftConst: -3, rightConst: 9, xVal: 4 },
      },
      {
        stepNumber: 2,
        expression: '3x = 9 + 3 = 12',
        operationSummary: 'Combine 5x − 2x = 3x and add 3 to both sides.',
        why: 'Undoing −3 by adding +3 isolates 3x against 12 units.',
        ruleUsed: 'Like Terms & Addition Property of Equality',
        visualKind: 'balance-scale',
        visualParams: { leftX: 3, leftConst: 0, rightConst: 12, xVal: 4 },
      },
      {
        stepNumber: 3,
        expression: 'x = 12 ÷ 3 = 4',
        operationSummary: 'Divide both sides by 3.',
        why: 'Three equal x-bars weighing 12 imply each x equals 4.',
        ruleUsed: 'Division Property of Equality',
        visualKind: 'balance-scale',
        visualParams: { leftX: 1, leftConst: 0, rightConst: 4, xVal: 4 },
      },
    ],
    finalAnswer: '4',
    units: '',
    acceptableAnswers: ['4', 'x = 4', 'x=4'],
    alternativeMethod: {
      title: 'Trial Check After Estimation',
      steps: [
        'Test x = 4: LHS = 5(4) − 3 = 17; RHS = 2(4) + 9 = 17.',
        'LHS = RHS confirms x = 4.',
      ],
      answer: 'x = 4',
    },
    fullMarksSolution: {
      conciseExamSteps: [
        'Given: 5x − 3 = 2x + 9',
        'Transposing 2x to LHS and −3 to RHS:',
        '5x − 2x = 9 + 3',
        '3x = 12',
        'x = 12 / 3 = 4',
      ],
      concludingStatement: 'Therefore, x = 4. Verification: LHS = 5(4)−3 = 17 = RHS.',
      diagramHint: 'balance-scale',
      suggestedMarkingScheme: [
        { step: 'Grouping variable & constant terms with sign flips', marks: 1 },
        { step: 'Simplifying to 3x = 12', marks: 1 },
        { step: 'Final answer x = 4 and check', marks: 1 },
      ],
      markingNote: 'Suggested rubric (3 marks) for Class 7/8 algebra tests.',
      commonMistakesToAvoid: [
        'Moving 2x to the left as +2x (getting 7x instead of 3x).',
        'Moving −3 to the right as −3 (getting 9 − 3 = 6 instead of 12).',
      ],
    },
    tutorModes: {
      simple: 'Imagine 5 boxes minus 3 coins equal 2 boxes plus 9 coins. Remove 2 boxes from both sides → 3 boxes minus 3 coins = 9 coins → 3 boxes = 12 coins → x = 4.',
      visual: 'Balance scale: removing 2 identical x-bars from each pan keeps equilibrium and simplifies the equation to 3x − 3 = 9.',
      deep: 'Linear equations represent intersections of two lines y = 5x − 3 and y = 2x + 9; equating their outputs finds the unique x-coordinate where both lines meet.',
      examination: 'State "Transposing 2x to LHS and −3 to RHS" in one clean line, then verify LHS = RHS at the end for full presentation clarity.',
      similarExample: {
        problem: 'Solve: 6x − 4 = 4x + 10',
        steps: ['6x − 4x = 10 + 4', '2x = 14', 'x = 7'],
        answer: 'x = 7',
      },
    },
    verificationSpec: {
      kind: 'equation-root',
      equationLhs: '5*x - 3',
      equationRhs: '2*x + 9',
      variable: 'x',
      rootValue: 4,
    },
    sourceAttribution: `${board} Class ${cls} Chapter ${chNum} · Concept-Aligned Problem (${exNum})`,
    relatedPractice: {
      easier: { prompt: 'Solve: 5x = 2x + 12', answer: '4', hint: 'Subtract 2x from 5x.' },
      similar: { prompt: 'Solve: 6x − 4 = 4x + 10', answer: '7', hint: '2x = 14.' },
      challenge: { prompt: 'Solve: 7x − 5 = 3x + 15', answer: '5', hint: '4x = 20.' },
    },
  };
}

function makeTriangleAngleQ(
  id: string,
  board: CurriculumBoard,
  cls: ClassLevel,
  chNum: number,
  exNum: string,
  qNum: string
): TextbookExerciseQuestion {
  return {
    id,
    questionNumber: qNum,
    exerciseNumber: exNum,
    exerciseTitle: 'Angle Sum Property of Triangles',
    originalQuestion: 'Two angles of a triangle are 55° and 65°. Find the third angle x.',
    latex: '55^\\circ + 65^\\circ + x = 180^\\circ',
    given: '∠A = 55°, ∠B = 65° in triangle ABC.',
    toFindOrProve: 'Measure of the third interior angle ∠C = x.',
    relevantConcept: 'Angle Sum Property of a Triangle (180°)',
    requiredFormula: '∠A + ∠B + ∠C = 180°',
    formulaLatex: '\\angle A + \\angle B + \\angle C = 180^\\circ',
    formulaExplanation:
      'Drawing a line parallel to the base through the top vertex creates alternate interior angles that align into a straight line of 180°.',
    steps: [
      {
        stepNumber: 1,
        expression: '55° + 65° + x = 180°',
        operationSummary: 'Set the sum of all three interior angles equal to 180°.',
        why: 'Every Euclidean planar triangle has interior angles summing to a straight angle (180°).',
        ruleUsed: 'Angle Sum Property of a Triangle',
        visualKind: 'triangle-proof',
        visualParams: { a: 55, b: 65, c: 60 },
      },
      {
        stepNumber: 2,
        expression: '120° + x = 180°',
        operationSummary: 'Add the two known angles: 55° + 65° = 120°.',
        why: 'Combines known measurements before isolating x.',
        ruleUsed: 'Addition of Degrees',
        visualKind: 'triangle-proof',
        visualParams: { a: 55, b: 65, c: 60 },
      },
      {
        stepNumber: 3,
        expression: 'x = 180° − 120° = 60°',
        operationSummary: 'Subtract 120° from 180°.',
        why: 'Finds the remaining share out of 180°.',
        ruleUsed: 'Subtraction Property of Equality',
        visualKind: 'triangle-proof',
        visualParams: { a: 55, b: 65, c: 60 },
      },
    ],
    finalAnswer: '60',
    units: '°',
    acceptableAnswers: ['60', '60°', 'x = 60', '60 degrees'],
    alternativeMethod: {
      title: 'Exterior Angle Approach',
      steps: [
        'If side AB is extended, exterior angle at B = 180° − 65° = 115°.',
        'Exterior angle equals sum of opposite interior angles: 115° = 55° + x → x = 60°.',
      ],
      answer: '60°',
    },
    fullMarksSolution: {
      conciseExamSteps: [
        'In ΔABC, given ∠A = 55° and ∠B = 65°.',
        'By angle sum property of a triangle: ∠A + ∠B + ∠C = 180°',
        '55° + 65° + x = 180°',
        '120° + x = 180°',
        'x = 180° − 120° = 60°',
      ],
      concludingStatement: 'Hence, the third angle of the triangle measures 60°.',
      diagramHint: 'triangle-angles',
      suggestedMarkingScheme: [
        { step: 'Stating Angle Sum Property (180°)', marks: 0.5 },
        { step: 'Setting equation & summing 55° + 65° = 120°', marks: 1 },
        { step: 'Final angle 60° with degree symbol', marks: 0.5 },
      ],
      markingNote: 'Suggested 2-mark rubric; always state the theorem name in geometry answers.',
      commonMistakesToAvoid: [
        'Using 360° (quadrilateral sum) or 90° instead of 180°.',
        'Omitting the degree symbol (°) in the final answer.',
      ],
    },
    tutorModes: {
      simple: 'All 3 corners of any triangle share a total budget of 180°. Two corners took 55° + 65° = 120°, leaving 180° − 120° = 60° for the third.',
      visual: 'Tear off the three corners of a paper triangle and place them tip-to-tip: they always form a flat 180° straight line.',
      deep: 'Because alternate interior angles formed by a parallel line through the top vertex equal the base angles, ∠A + ∠B + ∠C equals a linear straight angle (180°).',
      examination: 'Quote "By angle sum property of a triangle" explicitly; geometry teachers look for theorem citations.',
      similarExample: {
        problem: 'Two angles of a triangle are 40° and 75°. Find the third angle.',
        steps: ['40° + 75° + x = 180°', '115° + x = 180°', 'x = 65°'],
        answer: '65°',
      },
    },
    verificationSpec: {
      kind: 'triangle-angles',
      angles: [55, 65, 60],
    },
    sourceAttribution: `${board} Class ${cls} Chapter ${chNum} · Concept-Aligned Problem (${exNum})`,
    relatedPractice: {
      easier: { prompt: 'Two angles are 60° and 60°. Find the third angle.', answer: '60', hint: '180 − 120.' },
      similar: { prompt: 'Two angles are 48° and 72°. Find the third angle.', answer: '60', hint: 'Sum = 120°.' },
      challenge: { prompt: 'Angles of a triangle are x, 2x, and 3x. Find x.', answer: '30', hint: '6x = 180.' },
    },
  };
}

function makePythagorasQ(
  id: string,
  board: CurriculumBoard,
  cls: ClassLevel,
  chNum: number,
  exNum: string,
  qNum: string
): TextbookExerciseQuestion {
  return {
    id,
    questionNumber: qNum,
    exerciseNumber: exNum,
    exerciseTitle: 'Right-Angled Triangles & Pythagoras',
    originalQuestion: 'A right-angled triangle has legs of lengths 6 cm and 8 cm. Find its hypotenuse.',
    latex: 'c^2 = 6^2 + 8^2',
    given: 'Right triangle with perpendicular legs a = 6 cm and b = 8 cm.',
    toFindOrProve: 'Length of the hypotenuse c (side opposite the 90° angle).',
    relevantConcept: 'Pythagoras Theorem',
    requiredFormula: 'c² = a² + b²',
    formulaLatex: 'c^2 = a^2 + b^2',
    formulaExplanation:
      'Squares drawn on the two shorter legs of a right triangle have areas whose sum equals the area of the square on the hypotenuse.',
    steps: [
      {
        stepNumber: 1,
        expression: 'c² = 6² + 8²',
        operationSummary: 'Substitute legs a = 6 and b = 8 into c² = a² + b².',
        why: 'The longest side opposite the right angle is the hypotenuse c.',
        ruleUsed: 'Pythagoras Theorem',
        visualKind: 'area-grid',
        visualParams: { height: 6, widthA: 6, widthB: 8 },
      },
      {
        stepNumber: 2,
        expression: 'c² = 36 + 64 = 100',
        operationSummary: 'Square 6 (36) and 8 (64), then add.',
        why: 'Combining the areas of the two smaller squares gives 100 cm².',
        ruleUsed: 'Squaring & Addition',
        visualKind: 'area-grid',
        visualParams: { height: 10, widthA: 6, widthB: 4 },
      },
      {
        stepNumber: 3,
        expression: 'c = √100 = 10 cm',
        operationSummary: 'Take the positive square root of 100.',
        why: 'A square of area 100 cm² has side length 10 cm.',
        ruleUsed: 'Square Root Inverse',
        visualKind: 'area-grid',
        visualParams: { height: 10, widthA: 10, widthB: 0 },
      },
    ],
    finalAnswer: '10',
    units: 'cm',
    acceptableAnswers: ['10', '10 cm', '10cm'],
    alternativeMethod: {
      title: 'Pythagorean Triple Scaling (3–4–5)',
      steps: [
        'Notice 6 = 2 × 3 and 8 = 2 × 4.',
        'By the classic (3, 4, 5) right-triangle family scaled by 2, hypotenuse = 2 × 5 = 10 cm.',
      ],
      answer: '10 cm',
    },
    fullMarksSolution: {
      conciseExamSteps: [
        'Given: Right-angled triangle with base a = 6 cm, height b = 8 cm.',
        'By Pythagoras theorem: Hypotenuse² = Base² + Height²',
        'c² = 6² + 8² = 36 + 64 = 100',
        'c = √100 = 10 cm',
      ],
      concludingStatement: 'Therefore, the length of the hypotenuse is 10 cm.',
      diagramHint: 'right-triangle',
      suggestedMarkingScheme: [
        { step: 'Stating Pythagoras theorem correctly', marks: 0.5 },
        { step: 'Computing 36 + 64 = 100', marks: 1 },
        { step: 'Taking √100 = 10 cm with units', marks: 0.5 },
      ],
      markingNote: 'Suggested rubric (2 marks); include a rough right-triangle sketch on the answer sheet.',
      commonMistakesToAvoid: [
        'Adding 6 + 8 = 14 instead of squaring first.',
        'Stopping at c² = 100 without taking the square root.',
      ],
    },
    tutorModes: {
      simple: 'Build a 6×6 tile square (36) and an 8×8 tile square (64). Together they make 100 tiles, which forms a 10×10 square — so the slanted side is 10 cm.',
      visual: '36 unit squares + 64 unit squares = 100 unit squares arranged as 10 × 10 along the hypotenuse.',
      deep: 'Pythagoras theorem holds by area-preserving shear transformations or by similarity of the two smaller triangles created by dropping an altitude onto the hypotenuse.',
      examination: 'Always square both legs first, write c² = 100, then write c = √100 = 10 cm with cm units.',
      similarExample: {
        problem: 'Find hypotenuse if legs are 5 cm and 12 cm.',
        steps: ['c² = 5² + 12² = 25 + 144 = 169', 'c = √169 = 13 cm'],
        answer: '13 cm',
      },
    },
    verificationSpec: {
      kind: 'pythagoras',
      sides: [6, 8, 10],
    },
    sourceAttribution: `${board} Class ${cls} Chapter ${chNum} · Concept-Aligned Problem (${exNum})`,
    relatedPractice: {
      easier: { prompt: 'Legs are 3 cm and 4 cm. Find hypotenuse.', answer: '5', hint: '9 + 16 = 25.' },
      similar: { prompt: 'Legs are 5 cm and 12 cm. Find hypotenuse.', answer: '13', hint: '25 + 144 = 169.' },
      challenge: { prompt: 'Hypotenuse is 13 cm and one leg is 5 cm. Find the other leg.', answer: '12', hint: '169 − 25 = 144.' },
    },
  };
}

function makeFractionAddQ(
  id: string,
  board: CurriculumBoard,
  cls: ClassLevel,
  chNum: number,
  exNum: string,
  qNum: string
): TextbookExerciseQuestion {
  return {
    id,
    questionNumber: qNum,
    exerciseNumber: exNum,
    exerciseTitle: 'Adding Unlike Fractions',
    originalQuestion: 'Find the sum: 1/2 + 1/3',
    latex: '\\frac{1}{2} + \\frac{1}{3}',
    given: 'Two unlike fractions: 1/2 (denominator 2) and 1/3 (denominator 3).',
    toFindOrProve: 'Exact sum expressed as a single simplified fraction.',
    relevantConcept: 'Fractions — Common Denominator (LCM)',
    requiredFormula: 'a/b + c/d = (ad + bc) / bd using LCM(b, d)',
    formulaLatex: '\\frac{a}{b} + \\frac{c}{d} = \\frac{a \\cdot d + c \\cdot b}{b \\cdot d}',
    formulaExplanation:
      'Fractions can only be added directly when both represent equal-sized parts (same denominator).',
    steps: [
      {
        stepNumber: 1,
        expression: 'LCM(2, 3) = 6',
        operationSummary: 'Find the Least Common Multiple of denominators 2 and 3.',
        why: 'Sixths divide cleanly into both halves (3/6) and thirds (2/6).',
        ruleUsed: 'Least Common Denominator',
        visualKind: 'fraction-bar',
        visualParams: { n1: 1, d1: 2, n2: 1, d2: 3, commonDen: 6 },
      },
      {
        stepNumber: 2,
        expression: '1/2 = 3/6 and 1/3 = 2/6',
        operationSummary: 'Create equivalent fractions with denominator 6.',
        why: 'Multiplying numerator and denominator by the same nonzero number keeps value unchanged.',
        ruleUsed: 'Equivalent Fractions',
        visualKind: 'fraction-bar',
        visualParams: { n1: 3, d1: 6, n2: 2, d2: 6, commonDen: 6 },
      },
      {
        stepNumber: 3,
        expression: '3/6 + 2/6 = 5/6',
        operationSummary: 'Add numerators while keeping common denominator 6.',
        why: '3 sixths plus 2 sixths equal 5 sixths.',
        ruleUsed: 'Like Fraction Addition',
        visualKind: 'fraction-bar',
        visualParams: { n1: 5, d1: 6, n2: 0, d2: 6, commonDen: 6 },
      },
    ],
    finalAnswer: '5/6',
    units: '',
    acceptableAnswers: ['5/6'],
    alternativeMethod: {
      title: 'Cross-Multiplication Rule',
      steps: ['(1×3 + 1×2) / (2×3) = (3 + 2) / 6 = 5/6'],
      answer: '5/6',
    },
    fullMarksSolution: {
      conciseExamSteps: [
        'Given: 1/2 + 1/3',
        'LCM of denominators 2 and 3 is 6.',
        '= (1 × 3)/(2 × 3) + (1 × 2)/(3 × 2)',
        '= 3/6 + 2/6 = 5/6',
      ],
      concludingStatement: 'Therefore, 1/2 + 1/3 = 5/6.',
      suggestedMarkingScheme: [
        { step: 'Finding LCM = 6', marks: 0.5 },
        { step: 'Converting to equivalent fractions 3/6 + 2/6', marks: 1 },
        { step: 'Adding numerators to 5/6', marks: 0.5 },
      ],
      markingNote: 'Suggested 2-mark rubric for fraction arithmetic.',
      commonMistakesToAvoid: [
        'Adding top + top and bottom + bottom to write 2/5.',
        'Adding denominators (3/6 + 2/6 = 5/12).',
      ],
    },
    tutorModes: {
      simple: 'Half a pizza and one-third of a pizza are different slice sizes. Cut both pizzas into 6 equal slices: 3 slices + 2 slices = 5/6!',
      visual: 'See the fraction bar split into 6 equal sixths: 1/2 fills 3 blocks, 1/3 fills 2 blocks, totaling 5 of 6 blocks.',
      deep: 'Because rational numbers require a common unit 1/q before counting multiples, LCM(2,3)=6 selects the coarsest common refinement.',
      examination: 'Always write "LCM of 2 and 3 = 6" and show the equivalent fractions 3/6 + 2/6 before writing 5/6.',
      similarExample: {
        problem: 'Add: 1/4 + 2/3',
        steps: ['LCM(4, 3) = 12', '3/12 + 8/12 = 11/12'],
        answer: '11/12',
      },
    },
    verificationSpec: {
      kind: 'fraction',
      expressionToCheck: '1/2 + 1/3',
    },
    mistakeContext: {
      kind: 'fraction-add',
      params: { n1: 1, d1: 2, n2: 1, d2: 3 },
    },
    sourceAttribution: `${board} Class ${cls} Chapter ${chNum} · Concept-Aligned Problem (${exNum})`,
    relatedPractice: {
      easier: { prompt: 'Compute: 1/5 + 2/5', answer: '3/5', hint: 'Same denominator: add numerators.' },
      similar: { prompt: 'Compute: 1/4 + 1/3', answer: '7/12', hint: 'LCM(4, 3) = 12.' },
      challenge: { prompt: 'Compute: 3/4 + 5/6', answer: '19/12', hint: 'LCM(4, 6) = 12 → 9/12 + 10/12.' },
    },
  };
}

function makeNumericTemplateQ(params: {
  id: string;
  board: CurriculumBoard;
  cls: ClassLevel;
  chNum: number;
  exNum: string;
  qNum: string;
  title: string;
  question: string;
  given: string;
  toFind: string;
  concept: string;
  formula: string;
  formulaExpl: string;
  steps: SolutionStepDetail[];
  finalAnswer: string;
  units: string;
  exprToCheck: string;
  expectedNumeric: number;
  mistakes: string[];
  simple: string;
  easier: { prompt: string; answer: string; hint: string };
  similar: { prompt: string; answer: string; hint: string };
  challenge: { prompt: string; answer: string; hint: string };
}): TextbookExerciseQuestion {
  return {
    id: params.id,
    questionNumber: params.qNum,
    exerciseNumber: params.exNum,
    exerciseTitle: params.title,
    originalQuestion: params.question,
    given: params.given,
    toFindOrProve: params.toFind,
    relevantConcept: params.concept,
    requiredFormula: params.formula,
    formulaExplanation: params.formulaExpl,
    steps: params.steps,
    finalAnswer: params.finalAnswer,
    units: params.units,
    acceptableAnswers: [params.finalAnswer, `${params.finalAnswer} ${params.units}`.trim()],
    fullMarksSolution: {
      conciseExamSteps: [
        `Given: ${params.given}`,
        `Formula / Rule: ${params.formula}`,
        ...params.steps.map((s) => s.expression),
      ],
      concludingStatement: `Hence, the answer is ${params.finalAnswer}${params.units ? ` ${params.units}` : ''}.`,
      suggestedMarkingScheme: [
        { step: 'Stating given & rule/formula', marks: 0.5 },
        { step: 'Accurate step calculation', marks: 1 },
        { step: 'Final answer with correct unit', marks: 0.5 },
      ],
      markingNote: 'Suggested 2-mark school exam rubric for presentation.',
      commonMistakesToAvoid: params.mistakes,
    },
    tutorModes: {
      simple: params.simple,
      visual: params.steps[0]?.why || params.formulaExpl,
      deep: params.formulaExpl,
      examination: `Write "${params.formula}" explicitly before substituting numbers, and include ${params.units || 'exact signs'}.`,
      similarExample: {
        problem: params.similar.prompt,
        steps: [params.similar.hint, `Answer = ${params.similar.answer}`],
        answer: params.similar.answer,
      },
    },
    verificationSpec: {
      kind: 'numeric',
      expressionToCheck: params.exprToCheck,
      expectedNumeric: params.expectedNumeric,
    },
    sourceAttribution: `${params.board} Class ${params.cls} Chapter ${params.chNum} · Concept-Aligned Problem (${params.exNum})`,
    relatedPractice: {
      easier: params.easier,
      similar: params.similar,
      challenge: params.challenge,
    },
  };
}

function buildExercisesForChapter(params: {
  board: CurriculumBoard;
  cls: ClassLevel;
  chNum: number;
  category: CurriculumCategoryId;
  chapterTitle: string;
}): TextbookExerciseGroup[] {
  const { board, cls, chNum, category, chapterTitle } = params;
  const ex1 = `Exercise ${chNum}.1`;
  const ex2 = `Exercise ${chNum}.2`;
  const baseId = `${board.toLowerCase()}-c${cls}-ch${chNum}`;

  if (category === 'algebra' || chapterTitle.toLowerCase().includes('equation') || chapterTitle.toLowerCase().includes('algebra')) {
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Foundations & Linear Equations`,
        topicCovered: 'Balancing Equations & Brackets',
        questions: [
          makeLinearEqTwoStep(`${baseId}-q1`, board, cls, chNum, ex1, 'Q1'),
          makeDistributiveEq(`${baseId}-q2`, board, cls, chNum, ex1, 'Q2'),
        ],
      },
      {
        id: `${baseId}-ex2`,
        exerciseNumber: ex2,
        title: `${chapterTitle} — Equations with Variables on Both Sides`,
        topicCovered: 'Transposition & Verification',
        questions: [
          makeBothSidesLinearEq(`${baseId}-q3`, board, cls, chNum, ex2, 'Q1'),
        ],
      },
    ];
  }

  if (category === 'geometry') {
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Angle & Triangle Properties`,
        topicCovered: 'Angle Sum & Pythagoras Theorem',
        questions: [
          makeTriangleAngleQ(`${baseId}-q1`, board, cls, chNum, ex1, 'Q1'),
          makePythagorasQ(`${baseId}-q2`, board, cls, chNum, ex1, 'Q2'),
        ],
      },
    ];
  }

  if (category === 'mensuration' || chapterTitle.toLowerCase().includes('area') || chapterTitle.toLowerCase().includes('perimeter') || chapterTitle.toLowerCase().includes('mensuration')) {
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Perimeter, Area & Volume`,
        topicCovered: '2D & 3D Geometric Measures',
        questions: [
          makeNumericTemplateQ({
            id: `${baseId}-q1`,
            board,
            cls,
            chNum,
            exNum: ex1,
            qNum: 'Q1',
            title: 'Area of a Triangle',
            question: 'Find the area of a triangle with base 12 cm and height 7 cm.',
            given: 'Base b = 12 cm, Height h = 7 cm.',
            toFind: 'Area of the triangle in cm².',
            concept: 'Area of Triangle = ½ × Base × Height',
            formula: 'Area = ½ × b × h',
            formulaExpl: 'Every triangle covers exactly half the area of a rectangle sharing the same base and vertical height.',
            steps: [
              {
                stepNumber: 1,
                expression: 'Area = ½ × 12 × 7',
                operationSummary: 'Substitute b = 12 and h = 7 into ½ × b × h.',
                why: 'Halving the rectangle product (12 × 7) gives the enclosed triangular region.',
                ruleUsed: 'Triangle Area Formula',
                visualKind: 'area-grid',
                visualParams: { height: 7, widthA: 12, widthB: 0 },
              },
              {
                stepNumber: 2,
                expression: 'Area = 6 × 7 = 42 cm²',
                operationSummary: 'Compute ½ × 12 = 6, then 6 × 7 = 42.',
                why: 'Produces total unit squares inside the triangle.',
                ruleUsed: 'Multiplication',
              },
            ],
            finalAnswer: '42',
            units: 'cm²',
            exprToCheck: '0.5 * 12 * 7',
            expectedNumeric: 42,
            mistakes: ['Forgetting the ½ factor and answering 84 cm².', 'Writing perimeter units (cm) instead of area units (cm²).'],
            simple: 'A 12 × 7 rectangle has 84 squares. Cut diagonally in half to get the triangle: 42 squares!',
            easier: { prompt: 'Base 10 cm, height 4 cm. Find area.', answer: '20', hint: '½ × 10 × 4' },
            similar: { prompt: 'Base 14 cm, height 6 cm. Find area.', answer: '42', hint: '½ × 14 × 6' },
            challenge: { prompt: 'Area is 30 cm² and base is 10 cm. Find height.', answer: '6', hint: '30 = ½ × 10 × h' },
          }),
          makeNumericTemplateQ({
            id: `${baseId}-q2`,
            board,
            cls,
            chNum,
            exNum: ex1,
            qNum: 'Q2',
            title: 'Volume of a Cuboid',
            question: 'Find the volume of a cuboid of length 8 cm, breadth 5 cm, and height 4 cm.',
            given: 'l = 8 cm, b = 5 cm, h = 4 cm.',
            toFind: 'Volume of the cuboid in cm³.',
            concept: '3D Volume — Stacked Layers of Unit Cubes',
            formula: 'Volume = l × b × h',
            formulaExpl: 'The base rectangle holds l × b cubes in one layer, repeated across h vertical layers.',
            steps: [
              {
                stepNumber: 1,
                expression: 'Base area = 8 × 5 = 40 cm²',
                operationSummary: 'Find unit cubes on the bottom layer.',
                why: '8 rows of 5 cubes fit on the floor of the cuboid.',
                ruleUsed: 'Rectangle Area',
              },
              {
                stepNumber: 2,
                expression: 'Volume = 40 × 4 = 160 cm³',
                operationSummary: 'Multiply base area by 4 layers.',
                why: '4 stacked layers of 40 cubes contain 160 cubes.',
                ruleUsed: 'Cuboid Volume Formula',
              },
            ],
            finalAnswer: '160',
            units: 'cm³',
            exprToCheck: '8 * 5 * 4',
            expectedNumeric: 160,
            mistakes: ['Adding l + b + h instead of multiplying.', 'Using cm² instead of cm³ for volume.'],
            simple: 'Bottom layer fits 8 × 5 = 40 cubes. Stacking 4 such layers gives 40 × 4 = 160 cubes.',
            easier: { prompt: 'Cube of side 3 cm: find volume.', answer: '27', hint: '3 × 3 × 3' },
            similar: { prompt: 'Cuboid 6 × 4 × 5 cm: find volume.', answer: '120', hint: '6 × 4 × 5' },
            challenge: { prompt: 'Volume is 240 cm³, l = 8 cm, b = 6 cm. Find h.', answer: '5', hint: '240 ÷ 48' },
          }),
        ],
      },
    ];
  }

  if (chapterTitle.toLowerCase().includes('fraction') || chapterTitle.toLowerCase().includes('rational')) {
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Fraction & Rational Operations`,
        topicCovered: 'Common Denominator & Equivalence',
        questions: [makeFractionAddQ(`${baseId}-q1`, board, cls, chNum, ex1, 'Q1')],
      },
    ];
  }

  if (
    chapterTitle.toLowerCase().includes('percent') ||
    chapterTitle.toLowerCase().includes('profit') ||
    chapterTitle.toLowerCase().includes('comparing') ||
    chapterTitle.toLowerCase().includes('ratio') ||
    chapterTitle.toLowerCase().includes('interest')
  ) {
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Percentage & Commercial Math`,
        topicCovered: 'Discount, Profit % & Ratio Applications',
        questions: [
          makeNumericTemplateQ({
            id: `${baseId}-q1`,
            board,
            cls,
            chNum,
            exNum: ex1,
            qNum: 'Q1',
            title: 'Percentage Discount Calculation',
            question: 'A textbook pack marked at ₹600 is sold at a 20% discount. Find the selling price.',
            given: 'Marked Price (MP) = ₹600, Discount = 20%.',
            toFind: 'Selling Price (SP) after discount.',
            concept: 'Percentage Discount on Marked Price',
            formula: 'Discount = (Discount% / 100) × MP; SP = MP − Discount',
            formulaExpl: 'Percent means parts per 100. 20% discount removes 20 rupees for every 100 rupees of marked price.',
            steps: [
              {
                stepNumber: 1,
                expression: 'Discount = (20 / 100) × 600 = ₹120',
                operationSummary: 'Calculate 20% of ₹600.',
                why: 'Finds the rupee amount taken off the sticker price.',
                ruleUsed: 'Percentage Formula',
              },
              {
                stepNumber: 2,
                expression: 'Selling Price = 600 − 120 = ₹480',
                operationSummary: 'Subtract the discount from the Marked Price.',
                why: 'Customer pays the remaining price after removing the discount.',
                ruleUsed: 'SP = MP − Discount',
              },
            ],
            finalAnswer: '480',
            units: '₹',
            exprToCheck: '600 - (20/100)*600',
            expectedNumeric: 480,
            mistakes: ['Reporting ₹120 (the discount) instead of ₹480 (the final price).'],
            simple: '20% of ₹100 is ₹20 off. For six ₹100s (₹600), you save 6 × 20 = ₹120 and pay ₹480.',
            easier: { prompt: '10% discount on ₹500: find SP.', answer: '450', hint: '500 − 50' },
            similar: { prompt: '15% discount on ₹800: find SP.', answer: '680', hint: '800 − 120' },
            challenge: { prompt: 'After 20% discount, SP is ₹480. Find MP.', answer: '600', hint: '80% of MP = 480' },
          }),
        ],
      },
    ];
  }

  if (cls <= 3) {
    const a = cls * 12 + chNum * 3;
    const b = cls * 7 + chNum * 2;
    const sum = a + b;
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Place Value & Regrouping`,
        topicCovered: 'Tens & Ones Bundling',
        questions: [
          makeNumericTemplateQ({
            id: `${baseId}-q1`,
            board,
            cls,
            chNum,
            exNum: ex1,
            qNum: 'Q1',
            title: 'Place-Value Addition',
            question: `Add ${a} and ${b} by breaking into tens and ones.`,
            given: `First number = ${a}, Second number = ${b}.`,
            toFind: `Total sum of ${a} + ${b}.`,
            concept: 'Base-10 Place Value Addition',
            formula: 'Sum = (Tens₁ + Tens₂) + (Ones₁ + Ones₂)',
            formulaExpl: 'Adding tens bundles separately from ones blocks prevents place-value mix-ups.',
            steps: [
              {
                stepNumber: 1,
                expression: `${a} = ${Math.floor(a / 10) * 10} + ${a % 10};  ${b} = ${Math.floor(b / 10) * 10} + ${b % 10}`,
                operationSummary: 'Expand both numbers into tens and ones.',
                why: 'Separates ten-strips from single unit blocks.',
                ruleUsed: 'Expanded Form',
                visualKind: 'number-line',
                visualParams: { start: a, jump: b, end: sum },
              },
              {
                stepNumber: 2,
                expression: `(${Math.floor(a / 10) * 10} + ${Math.floor(b / 10) * 10}) + (${a % 10} + ${b % 10}) = ${sum}`,
                operationSummary: 'Add tens together and ones together, regrouping if ones ≥ 10.',
                why: 'Gives the exact combined count.',
                ruleUsed: 'Base-10 Addition',
                visualKind: 'number-line',
                visualParams: { start: a, jump: b, end: sum },
              },
            ],
            finalAnswer: String(sum),
            units: '',
            exprToCheck: `${a} + ${b}`,
            expectedNumeric: sum,
            mistakes: ['Forgetting to carry 1 ten when the ones digits add up to 10 or more.'],
            simple: `Jump forward ${b} steps from ${a} on the number line to land at ${sum}.`,
            easier: { prompt: `Compute ${a} + 10`, answer: String(a + 10), hint: 'Add 1 to the tens place.' },
            similar: { prompt: `Compute ${a + 2} + ${b}`, answer: String(sum + 2), hint: '2 more than previous sum.' },
            challenge: { prompt: `Find missing number: ${a} + ? = ${sum + 10}`, answer: String(b + 10), hint: 'Subtract ' + a + ' from ' + (sum + 10) },
          }),
        ],
      },
    ];
  }

  // Class 4-8 Number System / Integers / Exponents / Data / Factors default verified exercise
  if (cls >= 6) {
    return [
      {
        id: `${baseId}-ex1`,
        exerciseNumber: ex1,
        title: `${chapterTitle} — Integer & Sign Rules`,
        topicCovered: 'Directed Numbers & Number Line',
        questions: [
          makeNumericTemplateQ({
            id: `${baseId}-q1`,
            board,
            cls,
            chNum,
            exNum: ex1,
            qNum: 'Q1',
            title: 'Evaluating Signed Integer Expressions',
            question: 'Evaluate: (−6) × (−4) + (−5)',
            given: 'Expression (−6) × (−4) + (−5) with negative integers.',
            toFind: 'Exact signed integer value.',
            concept: 'Integer Multiplication & BODMAS',
            formula: '(−a) × (−b) = +ab',
            formulaExpl: 'Multiplying two negative numbers reverses direction twice along the number line, producing a positive product.',
            steps: [
              {
                stepNumber: 1,
                expression: '(−6) × (−4) = +24',
                operationSummary: 'Multiply first (BODMAS): negative × negative = positive.',
                why: 'Opposite of losing 4 groups of 6 equals gaining 24.',
                ruleUsed: 'Product of Two Negative Integers & BODMAS',
                visualKind: 'number-line',
                visualParams: { start: 0, jump: 24, end: 24 },
              },
              {
                stepNumber: 2,
                expression: '24 + (−5) = 24 − 5 = 19',
                operationSummary: 'Move 5 steps left from 24.',
                why: 'Adding −5 decreases value by 5.',
                ruleUsed: 'Integer Addition on Number Line',
                visualKind: 'number-line',
                visualParams: { start: 24, jump: -5, end: 19 },
              },
            ],
            finalAnswer: '19',
            units: '',
            exprToCheck: '(-6) * (-4) + (-5)',
            expectedNumeric: 19,
            mistakes: ['Writing (−6) × (−4) = −24 (confusing addition and multiplication sign rules).', 'Adding −4 + (−5) before multiplying by −6.'],
            simple: 'First multiply (−6) × (−4): two minus signs cancel to +24. Then add −5 (step back 5) to get 19.',
            easier: { prompt: 'Compute (−3) × (−5)', answer: '15', hint: 'Negative × negative = positive.' },
            similar: { prompt: 'Compute (−5) × (−4) + (−3)', answer: '17', hint: '20 − 3 = 17.' },
            challenge: { prompt: 'Compute (−4) × (−3) − (−8)', answer: '20', hint: '12 − (−8) = 12 + 8.' },
          }),
        ],
      },
    ];
  }

  return [
    {
      id: `${baseId}-ex1`,
      exerciseNumber: ex1,
      title: `${chapterTitle} — Factors, Multiples & Arithmetic`,
      topicCovered: 'Order of Operations & LCM',
      questions: [
        makeNumericTemplateQ({
          id: `${baseId}-q1`,
          board,
          cls,
          chNum,
          exNum: ex1,
          qNum: 'Q1',
          title: 'Order of Operations (DMAS / BODMAS)',
          question: 'Simplify: 24 + 6 × 5 − 4',
          given: 'Arithmetic expression 24 + 6 × 5 − 4.',
          toFind: 'Single numerical value following order of operations.',
          concept: 'Order of Operations (BODMAS)',
          formula: 'Multiply/Divide before Add/Subtract',
          formulaExpl: '6 × 5 represents 6 equal groups of 5, which must be computed as a rectangular block (30) before adding 24.',
          steps: [
            {
              stepNumber: 1,
              expression: '6 × 5 = 30',
              operationSummary: 'Evaluate multiplication first.',
              why: 'Multiplication binds numbers into groups before separate terms are added.',
              ruleUsed: 'BODMAS Precedence',
            },
            {
              stepNumber: 2,
              expression: '24 + 30 − 4 = 54 − 4 = 50',
              operationSummary: 'Add and subtract left to right.',
              why: '24 + 30 = 54, then 54 − 4 = 50.',
              ruleUsed: 'Left-to-Right Addition & Subtraction',
            },
          ],
          finalAnswer: '50',
          units: '',
          exprToCheck: '24 + 6 * 5 - 4',
          expectedNumeric: 50,
          mistakes: ['Evaluating strictly left-to-right: (24 + 6) × 5 − 4 = 146.'],
          simple: 'Do 6 × 5 = 30 first, then 24 + 30 − 4 = 50.',
          easier: { prompt: 'Simplify: 10 + 3 × 4', answer: '22', hint: 'Multiply 3 × 4 first.' },
          similar: { prompt: 'Simplify: 15 + 4 × 6 − 3', answer: '36', hint: '15 + 24 − 3' },
          challenge: { prompt: 'Simplify: (12 + 8) ÷ 4 + 3 × 5', answer: '20', hint: 'Brackets first → 5 + 15.' },
        }),
      ],
    },
  ];
}

interface RawChapterBlueprint {
  chapterNumber: number;
  title: string;
  category: CurriculumCategoryId;
  targetLabPage: NavPageId;
  topics: string[];
  definitions: Array<{ term: string; meaning: string }>;
  properties: string[];
  activities: string[];
}

function makeChapterRecord(
  curriculum: CurriculumBoard,
  classLevel: ClassLevel,
  bp: RawChapterBlueprint
): FullChapterRecord {
  const bookMeta = curriculum === 'NCERT' ? NCERT_BOOK_META[classLevel] : DAV_BOOK_META[classLevel];
  return {
    id: `${curriculum.toLowerCase()}-c${classLevel}-ch${bp.chapterNumber}`,
    curriculum,
    classLevel,
    chapterNumber: bp.chapterNumber,
    chapterTitle: bp.title,
    bookTitle: bookMeta.bookTitle,
    editionInfo: bookMeta.editionInfo,
    coverageNote:
      'Complete official syllabus structure & worked concept-aligned exercises included. Upload printed textbook pages via Import PDF/Image for your exact school edition exercises.',
    category: bp.category,
    targetLabPage: bp.targetLabPage,
    topicsAndSubtopics: bp.topics,
    definitions: bp.definitions,
    properties: bp.properties,
    activities: bp.activities,
    exercises: buildExercisesForChapter({
      board: curriculum,
      cls: classLevel,
      chNum: bp.chapterNumber,
      category: bp.category,
      chapterTitle: bp.title,
    }),
    conceptDetail: makeConceptFallback(bp.category, curriculum),
  };
}

// --- COMPLETE NCERT CHAPTER ORGANIZATION (CLASSES 1 TO 8) ---
const NCERT_SYLLABUS: Record<ClassLevel, RawChapterBlueprint[]> = {
  1: [
    { chapterNumber: 1, title: 'Finding the Furry Cat! (Pre-number Concepts)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Inside/Outside', 'Top/Bottom', 'Near/Far', 'Before/After'], definitions: [{ term: 'Position', meaning: 'Describing where an object sits relative to another.' }], properties: ['Relative position changes with reference object.'], activities: ['Classroom object placement game'] },
    { chapterNumber: 2, title: 'What is Long? What is Round? (Shapes)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Flat & curved surfaces', 'Rolling vs sliding', '2D & 3D sorting'], definitions: [{ term: 'Flat Face', meaning: 'Surface that slides smoothly without rolling.' }], properties: ['Spherical objects roll; flat-faced cubes slide.'], activities: ['Rolling vs sliding ramp test'] },
    { chapterNumber: 3, title: 'Mango Treat (Numbers 1 to 9)', category: 'number-system', targetLabPage: 'explore', topics: ['One-to-one counting', 'More/Less', 'Number symbols 1–9'], definitions: [{ term: 'Digit', meaning: 'Single symbol used to write numbers.' }], properties: ['Each next number is 1 more.'], activities: ['Pebble one-to-one matching'] },
    { chapterNumber: 4, title: 'Making 10 (Numbers 10 to 20)', category: 'number-system', targetLabPage: 'explore', topics: ['Bundle of 10', 'Zero', 'Teens 11–20'], definitions: [{ term: 'Ten', meaning: 'One complete bundle of 10 single objects.' }], properties: ['Zero means empty group.'], activities: ['Ice-cream stick bundling'] },
    { chapterNumber: 5, title: 'How Many? (Addition & Subtraction of Single Digits)', category: 'number-system', targetLabPage: 'explore', topics: ['Putting together', 'Taking away', 'Number bonds to 10'], definitions: [{ term: 'Sum', meaning: 'Total when groups are combined.' }], properties: ['Order of adding two numbers keeps sum equal.'], activities: ['Bead string addition'] },
    { chapterNumber: 6, title: 'Vegetable Farm (Addition & Subtraction up to 20)', category: 'number-system', targetLabPage: 'explore', topics: ['Counting on', 'Counting back', 'Story problems'], definitions: [{ term: 'Difference', meaning: 'How many remain after taking away.' }], properties: ['Addition undoes subtraction.'], activities: ['Number strip jumping'] },
    { chapterNumber: 7, title: 'Lina’s Family (Measurement)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Handspan', 'Footspan', 'Heavier/Lighter', 'Full/Empty'], definitions: [{ term: 'Non-standard Unit', meaning: 'Body measure like handspan or pace.' }], properties: ['Handspans vary from person to person.'], activities: ['Measure desk in handspans'] },
    { chapterNumber: 8, title: 'Fun with Numbers (Numbers 21 to 99)', category: 'number-system', targetLabPage: 'explore', topics: ['Tens & Ones', 'Number line 1–99', 'Comparing 2-digit numbers'], definitions: [{ term: 'Place Value', meaning: 'Value determined by Tens or Ones column.' }], properties: ['Tens digit governs size before ones digit.'], activities: ['10×10 number grid hops'] },
    { chapterNumber: 9, title: 'Utsav (Patterns)', category: 'number-system', targetLabPage: 'explore', topics: ['Shape patterns', 'Colour sequences', 'Skip counting'], definitions: [{ term: 'Pattern', meaning: 'Rule-following repeating or growing sequence.' }], properties: ['Identifying the unit rule predicts next term.'], activities: ['Leaf-print repeating borders'] },
    { chapterNumber: 10, title: 'How do I Spend My Day? (Time)', category: 'mensuration', targetLabPage: 'explore', topics: ['Morning/Afternoon/Night', 'Days of the week', 'Sequencing events'], definitions: [{ term: 'Sequence', meaning: 'Order in which daily events happen.' }], properties: ['7 days form one week.'], activities: ['Daily routine card sorting'] },
    { chapterNumber: 11, title: 'How Many Times? (Multiplication Readiness)', category: 'number-system', targetLabPage: 'explore', topics: ['Equal groups', 'Repeated addition'], definitions: [{ term: 'Equal Groups', meaning: 'Sets containing the exact same count.' }], properties: ['2 + 2 + 2 = 3 groups of 2.'], activities: ['Pair counting shoes'] },
    { chapterNumber: 12, title: 'How Much Can We Spend? (Money)', category: 'commercial-math', targetLabPage: 'explore', topics: ['Indian coins & notes', 'Making exact amounts'], definitions: [{ term: 'Currency', meaning: 'Official coins and notes used for trade.' }], properties: ['Two ₹5 coins equal one ₹10 note.'], activities: ['Classroom mini-shop'] },
    { chapterNumber: 13, title: 'So Many Toys (Data Handling)', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Sorting by type', 'Tally counting', 'Comparing totals'], definitions: [{ term: 'Data', meaning: 'Collected facts or counts.' }], properties: ['Grouping makes counting faster.'], activities: ['Count classroom colours'] },
  ],
  2: [
    { chapterNumber: 1, title: 'A Day at the Beach (Counting in Groups)', category: 'number-system', targetLabPage: 'explore', topics: ['Counting in tens', 'Number names up to 100', 'Estimating counts'], definitions: [{ term: 'Group of Ten', meaning: 'Ten ones grouped as one ten.' }], properties: ['10 ones = 1 ten.'], activities: ['Bundle sticks by 10'] },
    { chapterNumber: 2, title: 'Shapes Around Us', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['3D faces', 'Corners & edges', 'Tracing flat shapes'], definitions: [{ term: 'Vertex (Corner)', meaning: 'Point where edges meet.' }], properties: ['Cylinder has 2 flat circular faces and 1 curved face.'], activities: ['Trace bottle caps & boxes'] },
    { chapterNumber: 3, title: 'Fun with Numbers (Numbers up to 100)', category: 'number-system', targetLabPage: 'explore', topics: ['Hundreds chart', 'Before/After/Between', 'Place value'], definitions: [{ term: 'Expanded Form', meaning: 'Splitting number into Tens + Ones.' }], properties: ['56 = 50 + 6.'], activities: ['100-square puzzle strip'] },
    { chapterNumber: 4, title: 'Shadow Story (Togalu) — 2D Shapes & Shadows', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Circle, Square, Rectangle, Triangle', 'Tangram pieces'], definitions: [{ term: 'Polygon', meaning: 'Closed flat shape made of straight line segments.' }], properties: ['Triangle has 3 sides and 3 corners.'], activities: ['Shadow silhouette matching'] },
    { chapterNumber: 5, title: 'Playing with Lines', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Standing, sleeping, slanting lines', 'Curved vs straight lines'], definitions: [{ term: 'Line Segment', meaning: 'Shortest straight path between two points.' }], properties: ['Curved lines bend smoothly.'], activities: ['Stick & thread line designs'] },
    { chapterNumber: 6, title: 'Decoration for Festival (Addition & Subtraction)', category: 'number-system', targetLabPage: 'explore', topics: ['2-digit addition with carry', '2-digit subtraction with borrow'], definitions: [{ term: 'Regrouping', meaning: 'Trading 1 ten for 10 ones or vice versa.' }], properties: ['Carrying shifts 10 ones into +1 ten.'], activities: ['Base-10 token exchange'] },
    { chapterNumber: 7, title: 'Rani’s Gift (Measurement)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Measuring length with scale', 'Weight comparison', 'Capacity litres'], definitions: [{ term: 'Centimetre (cm)', meaning: 'Standard small unit for length.' }], properties: ['Standard units stay identical everywhere.'], activities: ['Measure pencil lengths'] },
    { chapterNumber: 8, title: 'Grouping and Sharing (Multiplication & Division Intro)', category: 'number-system', targetLabPage: 'explore', topics: ['Skip counting 2, 5, 10', 'Equal sharing'], definitions: [{ term: 'Equal Sharing', meaning: 'Splitting items fairly into equal groups.' }], properties: ['3 × 4 = 4 + 4 + 4 = 12.'], activities: ['Share marbles among cups'] },
    { chapterNumber: 9, title: 'Which Season is it? (Time & Calendar)', category: 'mensuration', targetLabPage: 'explore', topics: ['Months of year', 'Calendar reading', 'Seasons'], definitions: [{ term: 'Calendar', meaning: 'Chart organizing days, weeks, and months.' }], properties: ['12 months make 1 year.'], activities: ['Find birthdays on calendar'] },
    { chapterNumber: 10, title: 'Fun at the Fair (Money)', category: 'commercial-math', targetLabPage: 'explore', topics: ['Combining rupees & paise', 'Making change'], definitions: [{ term: 'Change', meaning: 'Balance returned when paying more than price.' }], properties: ['₹1 = 100 paise.'], activities: ['Fair ticket bill check'] },
    { chapterNumber: 11, title: 'Data Handling', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Pictographs', 'Favourite choices table'], definitions: [{ term: 'Pictograph', meaning: 'Chart representing counts with pictures.' }], properties: ['One symbol can represent 1 or more items.'], activities: ['Fruit preference chart'] },
  ],
  3: [
    { chapterNumber: 1, title: 'What’s in a Name? (Number Patterns & Tally)', category: 'number-system', targetLabPage: 'explore', topics: ['Counting letters', 'Comparing counts', 'Number sense'], definitions: [{ term: 'Tally Marks', meaning: 'Vertical strokes grouped in fives for quick counting.' }], properties: ['Grouping by 5 speeds visual counting.'], activities: ['Class name length tally'] },
    { chapterNumber: 2, title: 'Toy Joy (3D Shapes & Construction)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Cube, cuboid, cone, sphere, cylinder', 'Building models'], definitions: [{ term: 'Edge', meaning: 'Line where two flat faces meet.' }], properties: ['Cube has 6 square faces, 12 edges, 8 vertices.'], activities: ['Matchbox tower building'] },
    { chapterNumber: 3, title: 'Double Century (Numbers up to 200+ & 3-Digit Intro)', category: 'number-system', targetLabPage: 'explore', topics: ['Century = 100', 'Hundreds, Tens, Ones', 'Skip counting by 10s'], definitions: [{ term: 'Century', meaning: 'Exactly 100 units.' }], properties: ['10 tens = 1 hundred.'], activities: ['Cricket score runs to 200'] },
    { chapterNumber: 4, title: 'Vacation with My Nani Maa (Addition & Subtraction)', category: 'number-system', targetLabPage: 'explore', topics: ['3-digit addition', '3-digit subtraction', 'Word problems'], definitions: [{ term: 'Inverse Check', meaning: 'Checking subtraction by adding back.' }], properties: ['a − b = c ⇔ c + b = a.'], activities: ['Train ticket seat counting'] },
    { chapterNumber: 5, title: 'Fun with Shapes (2D Symmetry & Angles Intro)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Corners & right-angle tester', 'Tangrams', 'Tiling'], definitions: [{ term: 'Tessellation', meaning: 'Covering a surface with tiles leaving no gaps.' }], properties: ['Squares and triangles tile smoothly.'], activities: ['Paper corner right-angle test'] },
    { chapterNumber: 6, title: 'House of Hundreds – I (Numbers up to 1000)', category: 'number-system', targetLabPage: 'explore', topics: ['3-digit place value', 'Expanded form', 'Number line jumps'], definitions: [{ term: 'Hundreds Place', meaning: 'Third digit from right worth digit × 100.' }], properties: ['Greatest 3-digit number is 999.'], activities: ['Number line flag placement'] },
    { chapterNumber: 7, title: 'Raksha Bandhan (Multiplication & Equal Grouping)', category: 'number-system', targetLabPage: 'explore', topics: ['Times tables 2–10', 'Array model'], definitions: [{ term: 'Array', meaning: 'Objects arranged in equal rows and columns.' }], properties: ['3 × 5 = 5 × 3 (commutativity).'], activities: ['Grid dot arrays'] },
    { chapterNumber: 8, title: 'Fair Share (Fractions Introduction)', category: 'number-system', targetLabPage: 'explore', topics: ['Half (1/2)', 'Quarter (1/4)', 'Three-quarters (3/4)'], definitions: [{ term: 'Half', meaning: 'One of two equal parts of a whole.' }], properties: ['Two halves always make 1 whole.'], activities: ['Paper-folding halves & quarters'] },
    { chapterNumber: 9, title: 'House of Hundreds – II (Comparing & Ordering)', category: 'number-system', targetLabPage: 'explore', topics: ['Ascending/descending order', 'Odd & even numbers'], definitions: [{ term: 'Even Number', meaning: 'Whole number divisible by 2 with 0 remainder.' }], properties: ['Even + Even = Even; Odd + Odd = Even.'], activities: ['Pair-up odd/even test'] },
    { chapterNumber: 10, title: 'Fun at Class Party! (Measurement — Length & Weight)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Metre & centimetre', 'Kilogram & gram'], definitions: [{ term: 'Metre (m)', meaning: 'Standard length equal to 100 cm.' }], properties: ['1 m = 100 cm; 1 kg = 1000 g.'], activities: ['Measure classroom ribbon'] },
    { chapterNumber: 11, title: 'Filling and Lifting (Capacity)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Litre & millilitre', 'Estimating liquid volume'], definitions: [{ term: 'Litre (L)', meaning: 'Standard liquid capacity equal to 1000 mL.' }], properties: ['Two 500 mL bottles fill 1 L.'], activities: ['Compare bottle capacities'] },
    { chapterNumber: 12, title: 'Give and Take (Mental Arithmetic)', category: 'number-system', targetLabPage: 'shortcut-lab', topics: ['Rounding to nearest 10', 'Compensation sums'], definitions: [{ term: 'Compensation', meaning: 'Adjusting one addend and reversing on the other.' }], properties: ['48 + 25 = 50 + 23 = 73.'], activities: ['Fast mental bill totals'] },
    { chapterNumber: 13, title: 'Time Goes On (Clock & Calendar)', category: 'mensuration', targetLabPage: 'explore', topics: ['Hours & minutes', 'Reading analog clock', 'Time duration'], definitions: [{ term: 'Hour', meaning: '60 minutes on the clock.' }], properties: ['1 day = 24 hours.'], activities: ['Clock face paper dial'] },
    { chapterNumber: 14, title: 'The Surajkund Fair (Symmetry, Patterns & Data)', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Mirror halves', 'Pictographs', 'Grid patterns'], definitions: [{ term: 'Line of Symmetry', meaning: 'Fold line dividing a figure into matching halves.' }], properties: ['Symmetric halves overlap completely.'], activities: ['Ink-blot paper fold'] },
  ],
  4: [
    { chapterNumber: 1, title: 'Building with Bricks (3D Nets & Faces)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Brick faces', 'Wall tessellation patterns', 'Jali arches'], definitions: [{ term: 'Cuboid', meaning: '6-faced 3D box whose opposite faces are congruent rectangles.' }], properties: ['Cuboid has 6 faces, 12 edges, 8 corners.'], activities: ['Sketch brick floor patterns'] },
    { chapterNumber: 2, title: 'Long and Short (Length Units)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['cm, m, km conversions', 'Running track distances'], definitions: [{ term: 'Kilometre (km)', meaning: '1000 metres used for road distances.' }], properties: ['1 km = 1000 m; 1 m = 100 cm.'], activities: ['Estimate jump distances'] },
    { chapterNumber: 3, title: 'A Trip to Bhopal (Operations & Word Problems)', category: 'number-system', targetLabPage: 'explore', topics: ['Bus seat division', 'Ticket cost multiplication', 'Time duration'], definitions: [{ term: 'Quotient & Remainder', meaning: 'Complete groups plus leftover items.' }], properties: ['Dividend = Divisor × Quotient + Remainder.'], activities: ['Plan a class trip budget'] },
    { chapterNumber: 4, title: 'Tick-Tick-Tick (24-Hour Clock & Calendar)', category: 'mensuration', targetLabPage: 'explore', topics: ['AM / PM', '24-hour railway time', 'Elapsed time'], definitions: [{ term: '24-Hour Clock', meaning: 'Time counted continuously from 00:00 to 23:59.' }], properties: ['Add 12 to PM hours (after 12:59) for 24h time.'], activities: ['Read train timetable'] },
    { chapterNumber: 5, title: 'The Way The World Looks (3D Views)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Top view, side view, front view', 'Map reading'], definitions: [{ term: 'Top View (Plan)', meaning: 'Shape seen looking straight down from above.' }], properties: ['The same object looks different from top vs side.'], activities: ['Draw cup from top and side'] },
    { chapterNumber: 6, title: 'The Junk Seller (Multiplication & Money)', category: 'commercial-math', targetLabPage: 'explore', topics: ['Box/Lattice multiplication', 'Daily earnings ledger'], definitions: [{ term: 'Unit Rate', meaning: 'Price for 1 item or 1 kg.' }], properties: ['Total cost = Rate × Quantity.'], activities: ['Simulate scrap-shop bill'] },
    { chapterNumber: 7, title: 'Jugs and Mugs (Capacity)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Litre & mL', 'Adding/subtracting volumes'], definitions: [{ term: 'Millilitre (mL)', meaning: '1/1000th of a litre.' }], properties: ['1 L = 1000 mL.'], activities: ['Make a measuring bottle'] },
    { chapterNumber: 8, title: 'Carts and Wheels (Circles)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Centre, radius, diameter', 'Drawing circles with compass'], definitions: [{ term: 'Radius', meaning: 'Distance from centre to any point on circle.' }], properties: ['Diameter = 2 × Radius.'], activities: ['Compass flower design'] },
    { chapterNumber: 9, title: 'Halves and Quarters (Fractions)', category: 'number-system', targetLabPage: 'explore', topics: ['1/2, 1/4, 3/4', 'Equivalent fractions', 'Fraction of a collection'], definitions: [{ term: 'Numerator & Denominator', meaning: 'Chosen parts over total equal parts.' }], properties: ['2/4 equals 1/2.'], activities: ['Cut chocolate bar fractions'] },
    { chapterNumber: 10, title: 'Play with Patterns', category: 'number-system', targetLabPage: 'explore', topics: ['Magic squares', 'Number towers', 'Secret letter codes'], definitions: [{ term: 'Magic Square', meaning: 'Grid where every row, column, and diagonal sums identically.' }], properties: ['Number towers add adjacent blocks below.'], activities: ['Build 3×3 magic square'] },
    { chapterNumber: 11, title: 'Tables and Shares (Division)', category: 'number-system', targetLabPage: 'explore', topics: ['Long division', 'Sharing stories', 'Building tables'], definitions: [{ term: 'Divisor', meaning: 'Number we divide by.' }], properties: ['Remainder is always smaller than divisor.'], activities: ['Share coins equally'] },
    { chapterNumber: 12, title: 'How Heavy? How Light? (Weight)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Balance scale', 'Kilogram & gram conversions'], definitions: [{ term: 'Kilogram (kg)', meaning: 'Standard unit equal to 1000 grams.' }], properties: ['1 kg = 1000 g.'], activities: ['Balance known weights'] },
    { chapterNumber: 13, title: 'Fields and Fences (Perimeter)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Boundary length', 'Irregular grids', 'Square & rectangle perimeter'], definitions: [{ term: 'Perimeter', meaning: 'Total length around the outer boundary of a closed shape.' }], properties: ['Rectangle perimeter = 2(l + b).'], activities: ['Thread around leaf outline'] },
    { chapterNumber: 14, title: 'Smart Charts (Data Handling)', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Bar graphs', 'Pie circle slices (chapati chart)'], definitions: [{ term: 'Chapati Chart', meaning: 'Circle partitioned into fractional sectors.' }], properties: ['Half circle = 1/2 of total data.'], activities: ['Survey travel-to-school mode'] },
  ],
  5: [
    { chapterNumber: 1, title: 'The Fish Tale (Large Numbers & Loans)', category: 'number-system', targetLabPage: 'explore', topics: ['Lakhs & Crores', 'Indian place value', 'Speed = Distance/Time'], definitions: [{ term: 'Lakh', meaning: '100 thousands = 1,00,000.' }], properties: ['Indian system groups commas 3,2,2 from right.'], activities: ['Read boat catch numbers'] },
    { chapterNumber: 2, title: 'Shapes and Angles', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Acute, right, obtuse angles', 'Degree measure', 'Protractor'], definitions: [{ term: 'Right Angle', meaning: 'Exact 90° quarter-turn angle.' }], properties: ['Closed shapes rigidify only when triangulated.'], activities: ['Matchstick polygon flex test'] },
    { chapterNumber: 3, title: 'How Many Squares? (Area & Perimeter)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Unit squares', 'Counting half squares', 'Comparing area vs perimeter'], definitions: [{ term: 'Area', meaning: 'Amount of flat surface enclosed inside a boundary.' }], properties: ['Same perimeter can enclose different areas.'], activities: ['Stamp area grid counting'] },
    { chapterNumber: 4, title: 'Parts and Wholes (Fractions)', category: 'number-system', targetLabPage: 'explore', topics: ['Equivalent fractions', 'Adding unlike fractions', 'Mixed fractions'], definitions: [{ term: 'Equivalent Fractions', meaning: 'Different fractions representing the exact same part of a whole.' }], properties: ['Multiplying numerator & denominator by same k keeps value equal.'], activities: ['Fraction strip wall'] },
    { chapterNumber: 5, title: 'Does it Look the Same? (Symmetry & Rotation)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Mirror reflection', 'Half-turn (180°)', 'Quarter-turn (90°)'], definitions: [{ term: 'Rotational Symmetry', meaning: 'Shape looks identical after turning less than 360°.' }], properties: ['Square has 4-fold rotational symmetry.'], activities: ['Windmill fan turn test'] },
    { chapterNumber: 6, title: 'Be My Multiple, I’ll be Your Factor (HCF & LCM)', category: 'number-system', targetLabPage: 'explore', topics: ['Multiples', 'Factors', 'Prime numbers', 'Common multiples'], definitions: [{ term: 'Factor', meaning: 'Whole number dividing a target with zero remainder.' }], properties: ['Every number is both a factor and a multiple of itself.'], activities: ['Sieve of Eratosthenes'] },
    { chapterNumber: 7, title: 'Can You See the Pattern? (Algebraic Patterns)', category: 'number-system', targetLabPage: 'explore', topics: ['Calendar tricks', 'Palindromes', 'Reversing rules'], definitions: [{ term: 'Palindrome', meaning: 'Number reading identically forward and backward (e.g., 121).' }], properties: ['Square numbers grow by consecutive odd numbers.'], activities: ['9-day calendar sum trick'] },
    { chapterNumber: 8, title: 'Mapping Your Way (Scale & Directions)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Map scale (1 cm = 10 km)', 'Compass directions', 'Grid zoom'], definitions: [{ term: 'Map Scale', meaning: 'Ratio between drawing distance and real distance.' }], properties: ['Doubling scale factor quadruples area on paper.'], activities: ['School campus scale map'] },
    { chapterNumber: 9, title: 'Boxes and Sketches (3D Nets)', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Cube nets', 'Floor plan vs perspective'], definitions: [{ term: 'Net', meaning: '2D unfolded pattern that folds into a 3D solid.' }], properties: ['Only 11 valid nets fold into a cube.'], activities: ['Cut & fold 6-square net'] },
    { chapterNumber: 10, title: 'Tenths and Hundredths (Decimals)', category: 'number-system', targetLabPage: 'explore', topics: ['Decimal place value', 'Rupees & paise', 'Metric decimals'], definitions: [{ term: 'Tenth (0.1)', meaning: 'One out of ten equal parts (1/10).' }], properties: ['10 tenths = 1 whole; 10 hundredths = 1 tenth.'], activities: ['10×10 decimal grid shading'] },
    { chapterNumber: 11, title: 'Area and its Boundary', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Area = l × b', 'Perimeter = 2(l+b)', 'Unit conversion'], definitions: [{ term: 'Square Centimetre', meaning: 'Area of a 1 cm × 1 cm square.' }], properties: ['Doubling length doubles rectangle area.'], activities: ['Compare postcard vs belt perimeter'] },
    { chapterNumber: 12, title: 'Smart Charts (Tally & Line/Bar Graphs)', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Tally frequency', 'Bar charts', 'Growth charts'], definitions: [{ term: 'Bar Graph', meaning: 'Chart comparing categories with equal-width bars.' }], properties: ['Bar height is proportional to frequency.'], activities: ['Plot plant growth week by week'] },
    { chapterNumber: 13, title: 'Ways to Multiply and Divide', category: 'number-system', targetLabPage: 'explore', topics: ['Area-model multi-digit multiplication', 'Long division'], definitions: [{ term: 'Partial Products', meaning: 'Multiplying each place value separately then summing.' }], properties: ['24 × 15 = 24×10 + 24×5 = 360.'], activities: ['Box method multiplication'] },
    { chapterNumber: 14, title: 'How Big? How Heavy? (Volume)', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Unit cubes', 'Displacement of water', 'Cubic cm'], definitions: [{ term: 'Volume', meaning: '3D space occupied by an object.' }], properties: ['Submerging a solid displaces its exact volume of water.'], activities: ['Measure marble volume in jar'] },
  ],
  6: [
    { chapterNumber: 1, title: 'Patterns in Mathematics', category: 'number-system', targetLabPage: 'explore', topics: ['Triangular, square, cube numbers', 'Virahanka-Fibonacci sequence', 'Shape sequences'], definitions: [{ term: 'Square Number', meaning: 'Number of dots forming a k × k square (1, 4, 9, 16...).' }], properties: ['Sum of first n odd numbers equals n².'], activities: ['Build triangular & square dot patterns'] },
    { chapterNumber: 2, title: 'Lines and Angles', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Point, ray, line, segment', 'Acute, right, obtuse, reflex angles', 'Protractor measurement'], definitions: [{ term: 'Angle', meaning: 'Amount of turn between two rays sharing a vertex.' }], properties: ['Straight angle = 180°; complete turn = 360°.'], activities: ['Measure clock-hand angles'] },
    { chapterNumber: 3, title: 'Number Play (Palindromes, Kaprekar & Collatz)', category: 'number-system', targetLabPage: 'explore', topics: ['Supercells', 'Digit reversals', 'Kaprekar 6174'], definitions: [{ term: 'Kaprekar Constant', meaning: 'Fixed point 6174 reached by 4-digit subtraction iterations.' }], properties: ['Digital patterns reveal algebraic structure.'], activities: ['Test 6174 with any 4 digits'] },
    { chapterNumber: 4, title: 'Data Handling and Presentation', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Frequency tables', 'Pictographs', 'Scaled bar graphs'], definitions: [{ term: 'Scale', meaning: 'Number of units represented by one grid division.' }], properties: ['Consistent axis scale avoids visual distortion.'], activities: ['Draw scaled vertical bar chart'] },
    { chapterNumber: 5, title: 'Prime Time (Primes, Factors, HCF & LCM)', category: 'number-system', targetLabPage: 'explore', topics: ['Prime factorisation', 'Divisibility tests (2,3,5,9,10)', 'Co-primes'], definitions: [{ term: 'Prime Number', meaning: 'Whole number > 1 with exactly two distinct factors: 1 and itself.' }], properties: ['Every integer > 1 factors uniquely into primes.'], activities: ['Factor-tree construction'] },
    { chapterNumber: 6, title: 'Perimeter and Area', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Perimeter of polygons', 'Area of rectangles & composite shapes', 'Triangle grid area'], definitions: [{ term: 'Composite Figure', meaning: 'Shape split into simpler rectangles or triangles.' }], properties: ['Split L-shapes to sum areas cleanly.'], activities: ['Design fixed-perimeter gardens'] },
    { chapterNumber: 7, title: 'Fractions', category: 'number-system', targetLabPage: 'explore', topics: ['Number line fractions', 'Mixed & improper', 'Comparing & adding unlike fractions'], definitions: [{ term: 'Improper Fraction', meaning: 'Fraction whose numerator ≥ denominator.' }], properties: ['a/b = (k·a)/(k·b) for k ≠ 0.'], activities: ['Fraction wall comparison'] },
    { chapterNumber: 8, title: 'Playing with Constructions', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Compass & straightedge circles', 'Rectangles & diagonals', 'Equidistant arcs'], definitions: [{ term: 'Perpendicular', meaning: 'Two lines intersecting at 90°.' }], properties: ['All points on a circle are equidistant from centre.'], activities: ['Construct square using compass'] },
    { chapterNumber: 9, title: 'Symmetry', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Lines of symmetry', 'Paper folding', 'Rotational symmetry'], definitions: [{ term: 'Order of Rotation', meaning: 'Number of matches within a 360° turn.' }], properties: ['Equilateral triangle has 3 symmetry lines and rotation order 3.'], activities: ['Punch-hole paper reflection'] },
    { chapterNumber: 10, title: 'The Other Side of Zero (Integers)', category: 'number-system', targetLabPage: 'explore', topics: ['Negative numbers', 'Number line lifts & temperature', 'Integer addition/subtraction'], definitions: [{ term: 'Additive Inverse', meaning: 'Opposite number (−a) that sums with a to give 0.' }], properties: ['Every integer increases moving right on number line.'], activities: ['Elevator floor movement model'] },
  ],
  7: [
    { chapterNumber: 1, title: 'Integers', category: 'number-system', targetLabPage: 'explore', topics: ['Addition & subtraction properties', 'Multiplication & division of signed integers', 'Distributive property'], definitions: [{ term: 'Closure Property', meaning: 'Result of operating on two integers stays an integer.' }], properties: ['(−a) × (−b) = +ab; (−a) × b = −ab.'], activities: ['Number line directional jumps'] },
    { chapterNumber: 2, title: 'Fractions and Decimals', category: 'number-system', targetLabPage: 'explore', topics: ['Multiplication & division of fractions', 'Reciprocal', 'Decimal multiplication & division'], definitions: [{ term: 'Reciprocal', meaning: 'Fraction flipped upside down so product equals 1.' }], properties: ['Dividing by a/b equals multiplying by b/a.'], activities: ['Area strip fraction multiplication'] },
    { chapterNumber: 3, title: 'Data Handling', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Arithmetic Mean, Median, Mode', 'Range', 'Double bar graphs'], definitions: [{ term: 'Mean', meaning: 'Sum of observations divided by total count.' }], properties: ['Median is middle sorted value; Mode is most frequent.'], activities: ['Compare class sports scores'] },
    { chapterNumber: 4, title: 'Simple Equations', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Setting up equations', 'Balancing & transposition', 'Word applications'], definitions: [{ term: 'Solution (Root)', meaning: 'Value of variable making LHS = RHS.' }], properties: ['Same operation on both sides preserves equality.'], activities: ['Interactive balance scale solver'] },
    { chapterNumber: 5, title: 'Lines and Angles', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Complementary & supplementary angles', 'Linear pair', 'Vertically opposite angles', 'Transversal parallel lines'], definitions: [{ term: 'Transversal', meaning: 'Line intersecting two or more lines at distinct points.' }], properties: ['Corresponding and alternate interior angles are equal for parallel lines.'], activities: ['Protractor parallel-line angle check'] },
    { chapterNumber: 6, title: 'The Triangle and its Properties', category: 'geometry', targetLabPage: 'triangle-explorer', topics: ['Medians & altitudes', 'Exterior angle property', 'Angle sum 180°', 'Triangle inequality & Pythagoras'], definitions: [{ term: 'Exterior Angle', meaning: 'Equals sum of the two interior opposite angles.' }], properties: ['Sum of any two triangle sides > third side.'], activities: ['Parallel-line 180° proof demo'] },
    { chapterNumber: 7, title: 'Comparing Quantities', category: 'commercial-math', targetLabPage: 'explore', topics: ['Ratios to percentages', 'Profit & Loss %', 'Simple Interest (PRT/100)'], definitions: [{ term: 'Percentage', meaning: 'Fraction expressed with denominator 100.' }], properties: ['Profit% is always computed on Cost Price.'], activities: ['Compare discount offers'] },
    { chapterNumber: 8, title: 'Rational Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Standard form p/q (q ≠ 0)', 'Number line representation', 'Four operations'], definitions: [{ term: 'Rational Number', meaning: 'Any number expressible as p/q with integers p, q and q ≠ 0.' }], properties: ['Infinitely many rationals lie between any two rationals.'], activities: ['Locate −3/4 & 5/4 on number line'] },
    { chapterNumber: 9, title: 'Perimeter and Area', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Parallelogram area', 'Triangle area', 'Circle circumference & area (πr²)'], definitions: [{ term: 'Pi (π)', meaning: 'Constant ratio of circle circumference to diameter (≈ 22/7).' }], properties: ['Circumference = 2πr; Area = πr².'], activities: ['Shear rectangle to parallelogram'] },
    { chapterNumber: 10, title: 'Algebraic Expressions', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Terms, factors, coefficients', 'Like & unlike terms', 'Adding/subtracting & evaluating'], definitions: [{ term: 'Like Terms', meaning: 'Terms having identical variable powers.' }], properties: ['Only like terms combine by adding coefficients.'], activities: ['Algebra tile expression builder'] },
    { chapterNumber: 11, title: 'Exponents and Powers', category: 'number-system', targetLabPage: 'explore', topics: ['Laws of exponents', 'Zero exponent a⁰ = 1', 'Scientific standard form'], definitions: [{ term: 'Base & Exponent', meaning: 'aⁿ multiplies base a by itself n times.' }], properties: ['aᵐ × aⁿ = aᵐ⁺ⁿ; (aᵐ)ⁿ = aᵐⁿ.'], activities: ['Paper-folding powers of 2'] },
    { chapterNumber: 12, title: 'Symmetry', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Line symmetry in regular polygons', 'Angle of rotational symmetry'], definitions: [{ term: 'Regular Polygon', meaning: 'Equal sides and equal interior angles.' }], properties: ['Regular n-gon has n lines of symmetry.'], activities: ['Hexagon rotation pinwheel'] },
    { chapterNumber: 13, title: 'Visualising Solid Shapes', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Isometric & oblique sketches', 'Cross-sections', 'Faces, Vertices, Edges'], definitions: [{ term: 'Cross-Section', meaning: '2D face revealed when slicing a 3D solid.' }], properties: ['Slicing a cylinder horizontally gives a circle.'], activities: ['Slice clay cube models'] },
  ],
  8: [
    { chapterNumber: 1, title: 'Rational Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Closure, Commutativity, Associativity', 'Additive & multiplicative identity/inverse', 'Distributivity'], definitions: [{ term: 'Multiplicative Inverse', meaning: 'Reciprocal q/p whose product with p/q is 1.' }], properties: ['a(b + c) = ab + ac holds for all rationals.'], activities: ['Verify distributive law with fractions'] },
    { chapterNumber: 2, title: 'Linear Equations in One Variable', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Variables on both sides', 'Equations reducible to linear form', 'Cross-multiplication'], definitions: [{ term: 'Linear Equation', meaning: 'Degree-1 equation in one variable having a unique solution.' }], properties: ['Transposing a term across "=" inverts its sign.'], activities: ['Balance-scale two-sided solver'] },
    { chapterNumber: 3, title: 'Understanding Quadrilaterals', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Polygon angle sum (n−2)×180°', 'Exterior angle sum = 360°', 'Parallelogram, Rhombus, Rectangle, Square'], definitions: [{ term: 'Parallelogram', meaning: 'Quadrilateral with both pairs of opposite sides parallel.' }], properties: ['Diagonals of a rhombus bisect perpendicularly.'], activities: ['Exterior angle walk-around 360°'] },
    { chapterNumber: 4, title: 'Data Handling', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Grouped frequency tables', 'Histograms', 'Pie charts', 'Probability outcomes'], definitions: [{ term: 'Probability', meaning: 'Favourable outcomes divided by total equally likely outcomes.' }], properties: ['Sum of pie chart central angles is 360°.'], activities: ['Dice roll probability trial'] },
    { chapterNumber: 5, title: 'Squares and Square Roots', category: 'number-system', targetLabPage: 'shortcut-lab', topics: ['Properties of square numbers', 'Pythagorean triplets', 'Prime factorisation & long-division square root'], definitions: [{ term: 'Square Root (√n)', meaning: 'Number whose square equals n.' }], properties: ['No perfect square ends in 2, 3, 7, or 8.'], activities: ['Odd-number sum square proof'] },
    { chapterNumber: 6, title: 'Cubes and Cube Roots', category: 'number-system', targetLabPage: 'explore', topics: ['Hardy-Ramanujan number 1729', 'Triplet prime factorisation', 'Cube roots'], definitions: [{ term: 'Perfect Cube', meaning: 'Integer expressible as n × n × n.' }], properties: ['Grouping prime factors in 3s gives the cube root.'], activities: ['Unit cube 2³ and 3³ models'] },
    { chapterNumber: 7, title: 'Comparing Quantities', category: 'commercial-math', targetLabPage: 'explore', topics: ['Discount & GST', 'Compound Interest formula', 'Appreciation & depreciation'], definitions: [{ term: 'Compound Interest', meaning: 'Interest calculated on principal plus accumulated interest.' }], properties: ['A = P(1 + R/100)ⁿ.'], activities: ['Compare Simple vs Compound growth'] },
    { chapterNumber: 8, title: 'Algebraic Expressions and Identities', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Polynomials & monomials', 'Multiplying binomials', 'Standard identities (a±b)² & a²−b²'], definitions: [{ term: 'Identity', meaning: 'Equality true for EVERY value of its variables.' }], properties: ['(a + b)² = a² + 2ab + b².'], activities: ['Geometric square area proof of (a+b)²'] },
    { chapterNumber: 9, title: 'Mensuration', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Trapezium & polygon area', 'TSA & LSA of cube, cuboid, cylinder', 'Volume'], definitions: [{ term: 'Total Surface Area', meaning: 'Sum of areas of all exterior faces of a solid.' }], properties: ['Cylinder volume = πr²h; TSA = 2πr(r + h).'], activities: ['Unroll cylinder label into rectangle'] },
    { chapterNumber: 10, title: 'Exponents and Powers', category: 'number-system', targetLabPage: 'explore', topics: ['Negative exponents a⁻ⁿ = 1/aⁿ', 'Laws for negative powers', 'Standard form'], definitions: [{ term: 'Negative Exponent', meaning: 'Reciprocal of the positive power: a⁻ⁿ = 1/aⁿ.' }], properties: ['aᵐ ÷ aⁿ = aᵐ⁻ⁿ.'], activities: ['Microscopic measurements in 10⁻⁶'] },
    { chapterNumber: 11, title: 'Direct and Inverse Proportions', category: 'commercial-math', targetLabPage: 'graphing-lab', topics: ['Direct variation x/y = k', 'Inverse variation xy = k'], definitions: [{ term: 'Inverse Proportion', meaning: 'Increasing one quantity decreases the other so product xy stays constant.' }], properties: ['Speed × Time = Distance (fixed).'], activities: ['Workers vs days inverse table'] },
    { chapterNumber: 12, title: 'Factorisation', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Common factors', 'Regrouping', 'Using identities a²−b²', 'Splitting middle term'], definitions: [{ term: 'Factorisation', meaning: 'Writing an algebraic expression as a product of simpler factors.' }], properties: ['x² + (a+b)x + ab = (x + a)(x + b).'], activities: ['Tile rectangle factoring'] },
    { chapterNumber: 13, title: 'Introduction to Graphs', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Cartesian coordinates (x, y)', 'Line graphs', 'Linear distance-time plots'], definitions: [{ term: 'Origin (0, 0)', meaning: 'Intersection of x-axis and y-axis.' }], properties: ['Constant-rate linear graph is a straight line.'], activities: ['Plot distance vs time table'] },
  ],
};

// --- COMPLETE DAV CHAPTER ORGANIZATION (CLASSES 1 TO 8) ---
const DAV_SYLLABUS: Record<ClassLevel, RawChapterBlueprint[]> = {
  1: [
    { chapterNumber: 1, title: 'Comparison (Big–Small, Tall–Short, Heavy–Light)', category: 'mensuration', targetLabPage: 'explore', topics: ['Comparing size', 'Comparing length & height', 'Comparing weight'], definitions: [{ term: 'Comparison', meaning: 'Checking relative size or quantity of two objects.' }], properties: ['Visual alignment starts from the same baseline.'], activities: ['Compare pencils side by side'] },
    { chapterNumber: 2, title: 'Numbers 0 to 9 & Number Names', category: 'number-system', targetLabPage: 'explore', topics: ['Counting 1–9', 'Concept of Zero', 'Forward & backward count'], definitions: [{ term: 'Zero (0)', meaning: 'Number representing none left.' }], properties: ['1 < 2 < 3 < ... < 9.'], activities: ['Finger counting cards'] },
    { chapterNumber: 3, title: 'Addition & Subtraction (Up to 9)', category: 'number-system', targetLabPage: 'explore', topics: ['Number line hops', 'Vertical addition', 'Zero in subtraction'], definitions: [{ term: 'Plus (+) & Minus (−)', meaning: 'Signs for combining and taking away.' }], properties: ['Adding 0 leaves the number unchanged.'], activities: ['Number strip hopping'] },
    { chapterNumber: 4, title: 'Numbers 10 to 99 (Tens & Ones)', category: 'number-system', targetLabPage: 'explore', topics: ['Abacus tens/ones', 'Before/After/Between', 'Comparing 2-digit numbers'], definitions: [{ term: 'Abacus Rod', meaning: 'Bead column tracking Ones and Tens.' }], properties: ['10 ones = 1 ten bead.'], activities: ['Spike abacus counting'] },
    { chapterNumber: 5, title: 'Addition & Subtraction of 2-Digit Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Column alignment', 'Story sums'], definitions: [{ term: 'Column Addition', meaning: 'Adding ones under ones and tens under tens.' }], properties: ['Never mix ones with tens column.'], activities: ['Place-value mat sums'] },
    { chapterNumber: 6, title: 'Shapes, Time & Money', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Basic flat shapes', 'Days of week', 'Coins & notes'], definitions: [{ term: 'Circle & Square', meaning: 'Round shape vs 4-equal-sided shape.' }], properties: ['4 corners and 4 equal sides define a square.'], activities: ['Coin rubbing & week song'] },
  ],
  2: [
    { chapterNumber: 1, title: 'Numbers up to 999 (3-Digit Place Value)', category: 'number-system', targetLabPage: 'explore', topics: ['Hundreds, Tens, Ones', 'Expanded form', 'Ascending & descending order'], definitions: [{ term: '3-Digit Number', meaning: 'Number occupying Hundreds, Tens, and Ones places.' }], properties: ['100 is the smallest 3-digit number.'], activities: ['Hundreds-tens-ones blocks'] },
    { chapterNumber: 2, title: 'Addition (With Carrying)', category: 'number-system', targetLabPage: 'explore', topics: ['Regrouping ones to tens', '3-digit addition', 'Word problems'], definitions: [{ term: 'Carry Over', meaning: 'Moving excess tens from the ones column to tens column.' }], properties: ['Commutative law: a + b = b + a.'], activities: ['Trading 10 unit coins for 1 ten note'] },
    { chapterNumber: 3, title: 'Subtraction (With Borrowing)', category: 'number-system', targetLabPage: 'explore', topics: ['Borrowing from tens/hundreds', 'Checking subtraction by addition'], definitions: [{ term: 'Borrowing', meaning: 'Exchanging 1 higher place unit for 10 lower units.' }], properties: ['Difference + Subtrahend = Minuend.'], activities: ['Subtraction proof verification'] },
    { chapterNumber: 4, title: 'Multiplication Tables & Equal Groups', category: 'number-system', targetLabPage: 'explore', topics: ['Tables 2 to 10', '2-digit by 1-digit multiplication'], definitions: [{ term: 'Product', meaning: 'Result of multiplying two factors.' }], properties: ['Any number × 0 = 0.'], activities: ['Skip-count hopscotch'] },
    { chapterNumber: 5, title: 'Division as Equal Sharing', category: 'number-system', targetLabPage: 'explore', topics: ['Repeated subtraction', 'Division facts'], definitions: [{ term: 'Division', meaning: 'Splitting a total into equal groups.' }], properties: ['Multiplication and division are opposites.'], activities: ['Grouping pebbles in trays'] },
    { chapterNumber: 6, title: 'Money, Time, Length, Weight & Capacity', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Rupees/paise', 'Clock reading', 'm/cm, kg/g, L/mL'], definitions: [{ term: 'Standard Unit', meaning: 'Agreed measurement unit like metre or kilogram.' }], properties: ['₹1 = 100 p; 1 hour = 60 min.'], activities: ['Weigh classroom books'] },
    { chapterNumber: 7, title: 'Shapes & Fractions Readiness', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['3D solids', 'Half & quarter', 'Patterns'], definitions: [{ term: 'Quarter', meaning: 'One out of 4 equal shares (1/4).' }], properties: ['4 quarters = 1 whole.'], activities: ['Fold paper into 4 equal parts'] },
  ],
  3: [
    { chapterNumber: 1, title: 'Numbers up to 9,999 (4-Digit Numbers)', category: 'number-system', targetLabPage: 'explore', topics: ['Thousands place', 'Face vs place value', 'Successor & predecessor'], definitions: [{ term: 'Successor', meaning: 'Exact next whole number (n + 1).' }], properties: ['1000 is smallest 4-digit number.'], activities: ['Build 4-digit abacus cards'] },
    { chapterNumber: 2, title: 'Addition & Subtraction of 4-Digit Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Multi-step carry/borrow', 'Estimation'], definitions: [{ term: 'Estimation', meaning: 'Rounding numbers to check reasonableness.' }], properties: ['Check sums by rounding to nearest 100.'], activities: ['Verify bills by estimation'] },
    { chapterNumber: 3, title: 'Multiplication', category: 'number-system', targetLabPage: 'explore', topics: ['2-digit × 2-digit', 'Multiplication properties', 'Lattice/column method'], definitions: [{ term: 'Multiplicand & Multiplier', meaning: 'Number being multiplied and number of groups.' }], properties: ['Multiplying by 10 shifts digits one place left.'], activities: ['Area box multiplication'] },
    { chapterNumber: 4, title: 'Division', category: 'number-system', targetLabPage: 'explore', topics: ['Long division by 1-digit & 10', 'Remainder check'], definitions: [{ term: 'Remainder', meaning: 'Amount left over smaller than divisor.' }], properties: ['Dividend = Divisor × Quotient + Remainder.'], activities: ['Verify division by multiplying back'] },
    { chapterNumber: 5, title: 'Length, Weight & Capacity', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Converting km/m/cm', 'kg/g, L/mL arithmetic'], definitions: [{ term: 'Conversion Factor', meaning: 'Multiplier linking two units (100 or 1000).' }], properties: ['Bigger unit → smaller unit means multiply.'], activities: ['Metric ladder unit hops'] },
    { chapterNumber: 6, title: 'Time, Calendar & Money', category: 'commercial-math', targetLabPage: 'explore', topics: ['Minutes past/to', 'AM/PM', 'Making shopping bills'], definitions: [{ term: 'Bill', meaning: 'Itemised statement of quantity, rate, and total cost.' }], properties: ['Check bill totals by addition.'], activities: ['Audit a sample grocery bill'] },
    { chapterNumber: 7, title: 'Fractions & Geometry', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Unit fractions', 'Point, line, segment, ray', '3D solids'], definitions: [{ term: 'Ray', meaning: 'Line starting at one endpoint and extending forever one way.' }], properties: ['Line segment has fixed length; ray has no fixed end.'], activities: ['Torchlight ray demo'] },
  ],
  4: [
    { chapterNumber: 1, title: 'Numbers up to 9,99,999 (5 & 6-Digit Numbers)', category: 'number-system', targetLabPage: 'explore', topics: ['Indian period commas', 'Rounding off', 'Roman numerals I–C'], definitions: [{ term: 'Period', meaning: 'Digit grouping (Ones, Thousands, Lakhs).' }], properties: ['Place value grows 10× per shift left.'], activities: ['City population chart'] },
    { chapterNumber: 2, title: 'Addition, Subtraction, Multiplication & Division', category: 'number-system', targetLabPage: 'explore', topics: ['BODMAS / DMAS intro', 'Word problem modeling'], definitions: [{ term: 'DMAS', meaning: 'Order: Division, Multiplication, Addition, Subtraction.' }], properties: ['Multiplication precedes addition.'], activities: ['Fix faulty left-to-right sums'] },
    { chapterNumber: 3, title: 'Length, Weight, Capacity & Time', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Decimal-free conversions', '24-hour clock', 'Elapsed duration'], definitions: [{ term: 'Elapsed Time', meaning: 'Duration between start and end clock times.' }], properties: ['Subtract minutes first; borrow 60 minutes from 1 hour if needed.'], activities: ['Train journey calculator'] },
    { chapterNumber: 4, title: 'Fractions', category: 'number-system', targetLabPage: 'explore', topics: ['Like, unlike, proper, improper, mixed', 'Equivalent fractions', 'Addition/subtraction'], definitions: [{ term: 'Proper Fraction', meaning: 'Numerator strictly less than denominator (< 1).' }], properties: ['Equivalent fractions simplify to the same lowest form.'], activities: ['Paper strip equivalence'] },
    { chapterNumber: 5, title: 'Angles & Circles', category: 'geometry', targetLabPage: 'geometry-lab', topics: ['Protractor angles', 'Circle radius/diameter/chord'], definitions: [{ term: 'Diameter', meaning: 'Longest chord passing through the centre.' }], properties: ['Diameter = 2 × Radius.'], activities: ['Measure classroom door angles'] },
    { chapterNumber: 6, title: 'Perimeter & Area', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Perimeter of triangles & rectangles', 'Grid area squares'], definitions: [{ term: 'Perimeter', meaning: 'Boundary sum in linear units (cm, m).' }], properties: ['Perimeter of square = 4 × side.'], activities: ['Measure notebook cover boundary'] },
  ],
  5: [
    { chapterNumber: 1, title: 'Numbers up to Crores (Large Numbers)', category: 'number-system', targetLabPage: 'explore', topics: ['Indian vs International systems', 'Rounding & estimation'], definitions: [{ term: 'Crore', meaning: '100 Lakhs = 1,00,00,000.' }], properties: ['1 Million = 10 Lakhs.'], activities: ['Compare Indian vs International commas'] },
    { chapterNumber: 2, title: 'Operations on Large Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Distributive multiplication', 'Multi-digit division', 'Cost/profit arithmetic'], definitions: [{ term: 'Quotient Verification', meaning: 'Divisor × Quotient + Remainder = Dividend.' }], properties: ['Division by zero is undefined.'], activities: ['Verify big division problems'] },
    { chapterNumber: 3, title: 'Multiples and Factors (HCF & LCM)', category: 'number-system', targetLabPage: 'explore', topics: ['Divisibility rules', 'Prime factorisation', 'HCF & LCM'], definitions: [{ term: 'HCF & LCM', meaning: 'Greatest common divisor vs smallest common multiple.' }], properties: ['HCF × LCM = Product of two numbers.'], activities: ['Factor-tree race'] },
    { chapterNumber: 4, title: 'Fractional Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Add/subtract unlike fractions', 'Multiplying & dividing fractions'], definitions: [{ term: 'Lowest Form', meaning: 'Fraction whose numerator and denominator share HCF = 1.' }], properties: ['Convert mixed numbers before multiplying.'], activities: ['Fraction bar addition'] },
    { chapterNumber: 5, title: 'Decimals & Percentages', category: 'commercial-math', targetLabPage: 'explore', topics: ['Tenths, hundredths, thousandths', 'Decimal operations', 'Intro to %'], definitions: [{ term: 'Percent (%)', meaning: 'Hundredths: x% = x / 100.' }], properties: ['0.25 = 25/100 = 25%.'], activities: ['100-grid shading for %'] },
    { chapterNumber: 6, title: 'Average, Profit & Loss & Simple Interest', category: 'commercial-math', targetLabPage: 'explore', topics: ['Average = Sum/Count', 'CP, SP, Profit/Loss', 'Simple Interest'], definitions: [{ term: 'Average', meaning: 'Balanced representative share of data values.' }], properties: ['SP > CP gives Profit; SP < CP gives Loss.'], activities: ['Track daily weather average'] },
    { chapterNumber: 7, title: 'Angles, Triangles, Area & Volume', category: 'mensuration', targetLabPage: 'triangle-explorer', topics: ['Angle classification', 'Triangle types', 'Area l×b', 'Cuboid volume l×b×h'], definitions: [{ term: 'Cuboid Volume', meaning: 'l × b × h in cubic units.' }], properties: ['Triangle angles sum to 180°.'], activities: ['Pack unit cubes into box'] },
  ],
  6: [
    { chapterNumber: 1, title: 'Natural Numbers and Whole Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Properties of whole numbers', 'Distributivity', 'Order of operations'], definitions: [{ term: 'Whole Numbers', meaning: 'Natural numbers together with zero: {0, 1, 2, ...}.' }], properties: ['Zero is the additive identity: a + 0 = a.'], activities: ['Fast distributive calculation'] },
    { chapterNumber: 2, title: 'Factors and Multiples (HCF & LCM)', category: 'number-system', targetLabPage: 'explore', topics: ['Prime factorisation', 'Divisibility rules (up to 11)', 'HCF × LCM = a × b'], definitions: [{ term: 'Co-Prime Numbers', meaning: 'Two numbers whose HCF is 1.' }], properties: ['HCF divides LCM exactly.'], activities: ['Venn diagram prime factors'] },
    { chapterNumber: 3, title: 'Integers', category: 'number-system', targetLabPage: 'explore', topics: ['Number line', 'Opposite integers', 'Addition, subtraction & absolute value'], definitions: [{ term: 'Absolute Value', meaning: 'Distance of an integer from 0 regardless of sign.' }], properties: ['|−7| = 7.'], activities: ['Positive/negative counter pairing'] },
    { chapterNumber: 4, title: 'Ratio, Proportion and Unitary Method', category: 'commercial-math', targetLabPage: 'explore', topics: ['Simplest ratio', 'Proportion a:b :: c:d', 'Unitary method'], definitions: [{ term: 'Proportion', meaning: 'Equality of two ratios: product of extremes = product of means.' }], properties: ['ad = bc when a:b = c:d.'], activities: ['Scale recipe ingredients'] },
    { chapterNumber: 5, title: 'Percentage and its Applications', category: 'commercial-math', targetLabPage: 'explore', topics: ['Fraction/decimal to %', 'Profit/loss', 'Simple interest'], definitions: [{ term: 'Simple Interest', meaning: 'SI = (P × R × T) / 100.' }], properties: ['Amount = Principal + Simple Interest.'], activities: ['Savings growth comparison'] },
    { chapterNumber: 6, title: 'Introduction to Algebra', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Literals & constants', 'Powers of variables', 'Algebraic operations'], definitions: [{ term: 'Variable', meaning: 'Letter standing for an unspecified number.' }], properties: ['2x + 3x = 5x; 2x + 3 cannot simplify further.'], activities: ['Matchstick rule finder'] },
    { chapterNumber: 7, title: 'Linear Equations', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Trial & error', 'Systematic balancing', 'Transposition'], definitions: [{ term: 'Transposition', meaning: 'Moving a term across "=" with inverse operation.' }], properties: ['Verify root by substituting into LHS and RHS.'], activities: ['Balance-scale interactive solver'] },
    { chapterNumber: 8, title: 'Basic Geometrical Concepts, Angles & Triangles', category: 'geometry', targetLabPage: 'triangle-explorer', topics: ['Parallel lines', 'Polygons', 'Triangle properties'], definitions: [{ term: 'Triangle Inequality', meaning: 'Sum of two sides always exceeds the third.' }], properties: ['Triangle angles sum to 180°.'], activities: ['Construct angles with compass'] },
    { chapterNumber: 9, title: 'Perimeter and Area & Data Handling', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Rectangles, squares & circles intro', 'Mean & bar graphs'], definitions: [{ term: 'Bar Graph', meaning: 'Uniform-width bars displaying discrete counts.' }], properties: ['Area of rectangle = l × b.'], activities: ['Measure room floor perimeter'] },
  ],
  7: [
    { chapterNumber: 1, title: 'Rational Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['Standard form', 'Number line', 'Comparing rationals'], definitions: [{ term: 'Standard Form', meaning: 'p/q with q > 0 and HCF(|p|, q) = 1.' }], properties: ['Every integer n is rational (n/1).'], activities: ['Plot −2/3 & 5/3 on line'] },
    { chapterNumber: 2, title: 'Operations on Rational Numbers', category: 'number-system', targetLabPage: 'explore', topics: ['LCM addition/subtraction', 'Multiplication & reciprocal division'], definitions: [{ term: 'Reciprocal', meaning: 'Multiplicative inverse q/p of p/q (p ≠ 0).' }], properties: ['Rational numbers are closed under +, −, ×.'], activities: ['Fraction bar multiplication'] },
    { chapterNumber: 3, title: 'Rational Numbers as Decimals', category: 'number-system', targetLabPage: 'explore', topics: ['Terminating vs non-terminating decimals', 'Decimal operations'], definitions: [{ term: 'Terminating Decimal', meaning: 'Decimal stopping cleanly when denominator has only prime factors 2 and 5.' }], properties: ['1/8 = 0.125 terminates; 1/3 = 0.333... repeats.'], activities: ['Test denominators 2, 4, 5, 3, 7'] },
    { chapterNumber: 4, title: 'Exponents and Powers', category: 'number-system', targetLabPage: 'explore', topics: ['Laws of exponents', 'Zero exponent', 'Scientific notation'], definitions: [{ term: 'Scientific Notation', meaning: 'k × 10ⁿ with 1 ≤ k < 10.' }], properties: ['aᵐ ÷ aⁿ = aᵐ⁻ⁿ; a⁰ = 1 (a ≠ 0).'], activities: ['Express astronomical distances'] },
    { chapterNumber: 5, title: 'Application of Percentage', category: 'commercial-math', targetLabPage: 'explore', topics: ['Discount', 'Profit & Loss %', 'Simple Interest'], definitions: [{ term: 'Discount %', meaning: 'Calculated on Marked Price.' }], properties: ['SP = MP × (1 − d/100).'], activities: ['Store sale invoice lab'] },
    { chapterNumber: 6, title: 'Algebraic Expressions', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Binomials, trinomials', 'Adding & subtracting expressions', 'Factorising monomials'], definitions: [{ term: 'Coefficient', meaning: 'Numerical factor multiplying a variable term.' }], properties: ['Combine only identical literal factors.'], activities: ['Algebra tile zero-pairs'] },
    { chapterNumber: 7, title: 'Linear Equations in One Variable', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Transposition', 'Variables on both sides', 'Word applications'], definitions: [{ term: 'Linear Equation', meaning: 'Degree-1 equation with a single solution.' }], properties: ['LHS = RHS remains valid under identical bilateral operations.'], activities: ['Solve age & perimeter puzzles'] },
    { chapterNumber: 8, title: 'Triangles and its Properties & Congruence', category: 'geometry', targetLabPage: 'triangle-explorer', topics: ['Angle sum 180°', 'Exterior angle', 'Pythagoras theorem', 'SSS/SAS/ASA/RHS congruence'], definitions: [{ term: 'Congruent', meaning: 'Identical in both shape and size.' }], properties: ['Hypotenuse² = Base² + Perpendicular².'], activities: ['Verify 180° & Pythagoras visually'] },
    { chapterNumber: 9, title: 'Perimeter and Area & Data Handling', category: 'mensuration', targetLabPage: 'mensuration-lab', topics: ['Parallelogram, triangle, circle (πr²)', 'Mean, median, mode'], definitions: [{ term: 'Parallelogram Area', meaning: 'Base × corresponding altitude.' }], properties: ['Triangle area = ½ × parallelogram area.'], activities: ['Explore circle area slices'] },
  ],
  8: [
    { chapterNumber: 1, title: 'Squares and Square Roots', category: 'number-system', targetLabPage: 'shortcut-lab', topics: ['Perfect square tests', 'Prime factorisation & division √', 'Estimating square roots'], definitions: [{ term: 'Perfect Square', meaning: 'Number equal to n² for integer n.' }], properties: ['√(ab) = √a × √b.'], activities: ['Visualise odd-number sums → squares'] },
    { chapterNumber: 2, title: 'Cubes and Cube Roots', category: 'number-system', targetLabPage: 'explore', topics: ['Cube properties', 'Unit digit patterns', 'Triplet prime factorisation'], definitions: [{ term: 'Cube Root (∛n)', meaning: 'Number whose third power equals n.' }], properties: ['Cube of negative integer is negative.'], activities: ['Unit-digit estimation trick'] },
    { chapterNumber: 3, title: 'Exponents and Radicals', category: 'number-system', targetLabPage: 'explore', topics: ['Fractional exponents', 'Negative powers', 'Exponential equations'], definitions: [{ term: 'Radical', meaning: 'Root symbol √ expressing fractional powers.' }], properties: ['x^(1/2) = √x; x^(−n) = 1/xⁿ.'], activities: ['Solve 2ˣ = 64'] },
    { chapterNumber: 4, title: 'Direct and Inverse Variation', category: 'commercial-math', targetLabPage: 'graphing-lab', topics: ['Direct x/y = k', 'Inverse xy = k', 'Time & work / speed-distance'], definitions: [{ term: 'Constant of Variation', meaning: 'Invariant ratio k = x/y or product k = xy.' }], properties: ['More workers → fewer days (inverse).'], activities: ['Plot xy = 24 hyperbola'] },
    { chapterNumber: 5, title: 'Profit, Loss, Discount & Compound Interest', category: 'commercial-math', targetLabPage: 'explore', topics: ['Successive discounts', 'GST/tax', 'Compound interest yearly/half-yearly'], definitions: [{ term: 'Compounding Period', meaning: 'Interval after which interest joins principal.' }], properties: ['Half-yearly compounding doubles n and halves R.'], activities: ['Compare SI vs CI bank growth'] },
    { chapterNumber: 6, title: 'Algebraic Identities', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['(a+b)²', '(a−b)²', 'a²−b²', '(x+a)(x+b)', '(a+b+c)²'], definitions: [{ term: 'Algebraic Identity', meaning: 'Equation satisfied for all real values of variables.' }], properties: ['a² − b² = (a − b)(a + b).'], activities: ['Geometric square split for (a+b)²'] },
    { chapterNumber: 7, title: 'Factorisation & Division of Algebraic Expressions', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Splitting middle term', 'Identity factoring', 'Polynomial long division'], definitions: [{ term: 'Factor', meaning: 'Expression dividing another with zero remainder.' }], properties: ['Dividend = Divisor × Quotient + Remainder.'], activities: ['Rectangle tile factoring'] },
    { chapterNumber: 8, title: 'Linear Equations in One Variable', category: 'algebra', targetLabPage: 'algebra-lab', topics: ['Fractional coefficients', 'Cross-multiplication', 'Number/age/boat word problems'], definitions: [{ term: 'Cross-Multiplication', meaning: '(ax+b)/(cx+d) = p/q ⇒ q(ax+b) = p(cx+d).' }], properties: ['Check denominator ≠ 0.'], activities: ['Interactive two-pan equation balancer'] },
    { chapterNumber: 9, title: 'Parallel Lines, Quadrilaterals & Mensuration', category: 'geometry', targetLabPage: 'mensuration-lab', topics: ['Transversal ratios', 'Trapezium & parallelogram properties', 'TSA & volume of cylinder/cuboid'], definitions: [{ term: 'Trapezium Area', meaning: '½ × (sum of parallel sides) × height.' }], properties: ['Cylinder volume = πr²h.'], activities: ['Unfold cylinder net & compute TSA'] },
    { chapterNumber: 10, title: 'Statistics, Probability & Introduction to Graphs', category: 'data-probability', targetLabPage: 'graphing-lab', topics: ['Histograms', 'Pie charts', 'Cartesian graphs', 'Basic probability'], definitions: [{ term: 'Probability', meaning: 'P(E) = Favourable outcomes / Total equally likely outcomes.' }], properties: ['0 ≤ P(E) ≤ 1 always.'], activities: ['Plot y = mx + c linear graphs'] },
  ],
};

function compileCatalog(curriculum: CurriculumBoard): FullChapterRecord[] {
  const source = curriculum === 'NCERT' ? NCERT_SYLLABUS : DAV_SYLLABUS;
  const out: FullChapterRecord[] = [];
  for (let cls = 1 as ClassLevel; cls <= 8; cls = (cls + 1) as ClassLevel) {
    for (const bp of source[cls]) {
      out.push(makeChapterRecord(curriculum, cls, bp));
    }
  }
  return out;
}

export const COMPLETE_NCERT_CATALOG: FullChapterRecord[] = compileCatalog('NCERT');
export const COMPLETE_DAV_CATALOG: FullChapterRecord[] = compileCatalog('DAV');
export const ALL_TEXTBOOK_CHAPTERS_CATALOG: FullChapterRecord[] = [
  ...COMPLETE_DAV_CATALOG,
  ...COMPLETE_NCERT_CATALOG,
];

export function getCatalogChapters(
  curriculum: CurriculumBoard,
  classLevel: ClassLevel
): FullChapterRecord[] {
  const pool = curriculum === 'DAV' ? COMPLETE_DAV_CATALOG : COMPLETE_NCERT_CATALOG;
  return pool.filter((c) => c.classLevel === classLevel);
}
