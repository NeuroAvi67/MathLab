import { PracticeQuestion } from '../math/types';

export const PRACTICE_BANK: PracticeQuestion[] = [
  {
    id: 'alg-dist-1',
    topicId: 'algebraic-expressions',
    category: 'algebra',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'algebraic',
    prompt: 'Expand and simplify the equation step: write the expanded form of 2(x + 3) = 14 before solving.',
    latex: '2(x + 3) = 14',
    expectedAnswer: '2x + 6 = 14',
    acceptableAnswers: ['2x+6=14', '6+2x=14'],
    hints: [
      'The 2 outside the bracket multiplies EVERY term inside.',
      'Multiply 2 × x and also 2 × 3.',
    ],
    mistakeContext: {
      kind: 'distributive',
      params: { k: 2, a: 1, b: 3, rhs: 14 },
    },
    explainer: {
      given: '2(x + 3) = 14',
      finding: 'The expanded algebraic equation after applying the distributive law.',
      concept: 'Distributive Property of Multiplication over Addition.',
      steps: [
        { expression: '2(x + 3) = 2 \\cdot x + 2 \\cdot 3', why: 'Two groups of (x + 3) means 2 copies of x AND 2 copies of 3.' },
        { expression: '2x + 6 = 14', why: 'Multiply 2 × 3 = 6 while keeping the equality.' },
      ],
      commonMistakes: ['Writing 2x + 3 = 14 by multiplying only x and forgetting 3.'],
      visualSummary: 'Visualize two rows each holding one x-bar and three unit tiles.',
      fasterMethod: 'Draw arrows from the outer 2 to both x and +3 before writing.',
      similarQuestion: { prompt: 'Expand 3(x + 4)', answer: '3x + 12' },
      levels: {
        simple: 'If you order 2 combo meals of (1 burger + 3 fries), you get 2 burgers AND 6 fries!',
        visual: 'Check the Algebra Lab tile array: doubling a width of (x + 3) doubles both regions.',
        deep: 'Multiplication distributes over addition in any ring: a(b + c) = ab + ac.',
      },
    },
  },
  {
    id: 'alg-like-1',
    topicId: 'algebraic-expressions',
    category: 'algebra',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'algebraic',
    prompt: 'Combine like terms to simplify: 2x + 3x + 4',
    latex: '2x + 3x + 4',
    expectedAnswer: '5x + 4',
    acceptableAnswers: ['4 + 5x'],
    hints: [
      'Only terms with the exact same variable part can be added.',
      'Add 2x and 3x, and keep the constant +4 separate.',
    ],
    mistakeContext: {
      kind: 'like-terms',
      params: { coeffSum: 5, constSum: 4 },
    },
    explainer: {
      given: 'Expression 2x + 3x + 4',
      finding: 'Simplified form combining like terms.',
      concept: 'Like terms vs unlike terms.',
      steps: [
        { expression: '(2 + 3)x + 4', why: 'Factor out the common variable x.' },
        { expression: '5x + 4', why: '5x and 4 are unlike terms and cannot be combined further.' },
      ],
      commonMistakes: ['Adding 5 and 4 to incorrectly write 9x.'],
      visualSummary: '5 green x-bars plus 4 blue unit squares remain 5x + 4.',
      fasterMethod: 'Underline x-terms once and constants twice before adding.',
      similarQuestion: { prompt: 'Simplify 6x + 2 + x', answer: '7x + 2' },
      levels: {
        simple: '2 x-bars + 3 x-bars makes 5 x-bars, plus 4 loose tiles left over.',
        visual: 'Test this directly in the Algebra Lab Tile Workspace.',
        deep: 'Coefficients of identical basis monomials combine linearly; constants belong to the degree-0 subspace.',
      },
    },
  },
  {
    id: 'alg-eq-1',
    topicId: 'linear-equations',
    category: 'algebra',
    classLevel: 7,
    difficulty: 'intermediate',
    type: 'numerical',
    prompt: 'Solve the linear equation for x: 3x − 5 = 16',
    latex: '3x - 5 = 16',
    expectedAnswer: '7',
    acceptableAnswers: ['x=7', 'x = 7'],
    hints: [
      'Undo −5 first by adding 5 to both sides.',
      'Then divide both sides by 3.',
    ],
    mistakeContext: {
      kind: 'linear-equation',
      params: { a: 3, b: -5, rhs: 16 },
    },
    explainer: {
      given: '3x − 5 = 16',
      finding: 'Value of x',
      concept: 'Balancing linear equations with inverse operations.',
      steps: [
        { expression: '3x - 5 + 5 = 16 + 5 \\implies 3x = 21', why: 'Adding 5 to both sides cancels −5 while keeping balance.' },
        { expression: 'x = \\frac{21}{3} = 7', why: 'Dividing both sides by 3 isolates one x.' },
      ],
      commonMistakes: ['Subtracting 5 from 16 instead of adding 5 (getting 3x = 11).'],
      visualSummary: 'Put +5 on both pans of the scale to neutralize −5.',
      fasterMethod: 'Ask: "What number minus 5 gives 16?" → 21, so 3x = 21 → x = 7.',
      similarQuestion: { prompt: 'Solve 4x − 3 = 17', answer: '5' },
      levels: {
        simple: 'Work backward: before subtracting 5 it was 21, and 21 divided into 3 equal parts is 7.',
        visual: 'Try 3x − 5 = 16 on the Balance Scale in Algebra Lab.',
        deep: 'Applying inverse affine maps preserves the solution set S = {7}.',
      },
    },
  },
  {
    id: 'num-int-1',
    topicId: 'integers-negatives',
    category: 'number-system',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: 'Evaluate: (−6) × (−4)',
    latex: '(-6) \\times (-4)',
    expectedAnswer: '24',
    hints: [
      'Multiplying by a negative flips direction on the number line.',
      'Two negative signs in multiplication reverse direction twice.',
    ],
    mistakeContext: {
      kind: 'integer-ops',
      params: { expected: 24, oppositeSign: -24, explanationSteps: '(-6) × (-4) = +24' },
    },
    explainer: {
      given: 'Two negative integers −6 and −4.',
      finding: 'Their product.',
      concept: 'Product of two negative integers is positive.',
      steps: [
        { expression: '6 \\times 4 = 24', why: 'Multiply magnitudes first.' },
        { expression: '(-1)(-1) = +1 \\implies (-6)(-4) = +24', why: 'Double directional reversal returns to positive.' },
      ],
      commonMistakes: ['Writing −24 because both inputs are negative.'],
      visualSummary: 'Facing left (−) and stepping backward (−) moves right (+).',
      similarQuestion: { prompt: 'Evaluate (−7) × (−3)', answer: '21' },
      levels: {
        simple: 'Minus times minus becomes plus! 6 × 4 = 24.',
        visual: 'Test negative multiplication on the Number Line Explorer.',
        deep: 'Preserving the distributive law forces (−a)(−b) = ab.',
      },
    },
  },
  {
    id: 'num-bodmas-1',
    topicId: 'fractions-work',
    category: 'number-system',
    classLevel: 6,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: 'Evaluate using the proper order of operations: 5 + 3 × 4',
    latex: '5 + 3 \\times 4',
    expectedAnswer: '17',
    hints: [
      'Multiplication is performed before addition (BODMAS).',
      'First compute 3 × 4.',
    ],
    mistakeContext: {
      kind: 'bodmas',
      params: { leftToRight: 32, steps: '5 + (3 × 4) = 5 + 12 = 17' },
    },
    explainer: {
      given: 'Expression 5 + 3 × 4',
      finding: 'Exact numerical value.',
      concept: 'Order of Operations (BODMAS / PEMDAS).',
      steps: [
        { expression: '3 \\times 4 = 12', why: 'Multiplication binds tighter than addition.' },
        { expression: '5 + 12 = 17', why: 'Now add the two resulting quantities.' },
      ],
      commonMistakes: ['Computing left-to-right: (5 + 3) × 4 = 32.'],
      visualSummary: '5 single tiles plus a 3×4 grid of 12 tiles equals 17 tiles.',
      similarQuestion: { prompt: 'Evaluate 8 + 2 × 5', answer: '18' },
      levels: {
        simple: 'Multiply before you add: 3 × 4 = 12, then 5 + 12 = 17.',
        visual: 'Picture 5 loose tiles beside three rows of 4 tiles.',
        deep: 'Operator precedence defines unambiguous syntax trees without excessive parentheses.',
      },
    },
  },
  {
    id: 'num-frac-1',
    topicId: 'fractions-work',
    category: 'number-system',
    classLevel: 5,
    difficulty: 'intermediate',
    type: 'numerical',
    prompt: 'Add the fractions and enter your answer in simplest form (like 5/6): 1/2 + 1/3',
    latex: '\\frac{1}{2} + \\frac{1}{3}',
    expectedAnswer: '5/6',
    hints: [
      'Make both denominators equal using LCM(2, 3) = 6.',
      'Convert 1/2 to sixths and 1/3 to sixths.',
    ],
    mistakeContext: {
      kind: 'fraction-add',
      params: { n1: 1, d1: 2, n2: 1, d2: 3 },
    },
    explainer: {
      given: 'Fractions 1/2 and 1/3',
      finding: 'Sum in simplest form',
      concept: 'Common denominator addition of fractions.',
      steps: [
        { expression: '\\frac{1}{2} = \\frac{3}{6},\\quad \\frac{1}{3} = \\frac{2}{6}', why: 'Cut both fractions into sixths so slice sizes match.' },
        { expression: '\\frac{3}{6} + \\frac{2}{6} = \\frac{5}{6}', why: 'Add the numerators of equal-sized slices.' },
      ],
      commonMistakes: ['Adding top and bottom directly to get 2/5.'],
      visualSummary: 'Half a bar (3/6) plus one third (2/6) covers 5 out of 6 equal slots.',
      similarQuestion: { prompt: 'Compute 1/4 + 1/2', answer: '3/4' },
      levels: {
        simple: 'Turn halves and thirds into sixths: 3/6 + 2/6 = 5/6.',
        visual: 'Inspect 1/2 and 1/3 in the Fraction Slicer.',
        deep: 'Addition in Q/Z requires embedding both rationals into a common cyclic subgroup Z/(6).',
      },
    },
  },
  {
    id: 'tri-angle-1',
    topicId: 'triangle-angle-sum-180',
    category: 'triangles',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: 'A triangle has interior angles 48° and 67°. Find the third interior angle (in degrees).',
    latex: '48^\\circ + 67^\\circ + x = 180^\\circ',
    expectedAnswer: '65',
    hints: [
      'All three interior angles of a triangle always sum to 180°.',
      'Add 48 + 67 first, then subtract from 180.',
    ],
    explainer: {
      given: 'Two interior angles: 48° and 67°.',
      finding: 'Third interior angle.',
      concept: 'Angle Sum Property of a Triangle (180°).',
      steps: [
        { expression: '48^\\circ + 67^\\circ = 115^\\circ', why: 'Sum of known angles.' },
        { expression: '180^\\circ - 115^\\circ = 65^\\circ', why: 'Remaining turn needed to complete 180°.' },
      ],
      commonMistakes: ['Subtracting from 360° (which is for quadrilaterals) or 90°.'],
      visualSummary: 'Verify any angle pair inside the Triangle Explorer.',
      similarQuestion: { prompt: 'If a triangle has angles 90° and 35°, find the third.', answer: '55' },
      levels: {
        simple: 'Triangle corners always add up to 180°: 180 − 48 − 67 = 65°.',
        visual: 'Move vertices in Triangle Explorer to watch the third angle adjust automatically.',
        deep: 'Follows directly from parallel-line alternate interior angles.',
      },
    },
  },
  {
    id: 'mens-tri-1',
    topicId: 'mensuration-area-volume',
    category: 'mensuration',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: 'Find the area (in cm²) of a triangle with base 10 cm and perpendicular height 6 cm.',
    latex: 'b = 10\\text{ cm},\\; h = 6\\text{ cm}',
    expectedAnswer: '30',
    hints: [
      'A triangle is half of a rectangle with the same base and height.',
      'Use Area = ½ × base × height.',
    ],
    mistakeContext: {
      kind: 'triangle-area',
      params: { base: 10, height: 6 },
    },
    explainer: {
      given: 'Base = 10 cm, Height = 6 cm.',
      finding: 'Area of triangle.',
      concept: 'Area of triangle = ½ × base × height.',
      steps: [
        { expression: '10 \\times 6 = 60\\text{ cm}^2', why: 'Area of full enclosing rectangle.' },
        { expression: '\\frac{1}{2} \\times 60 = 30\\text{ cm}^2', why: 'A triangle covers exactly half of that rectangle.' },
      ],
      commonMistakes: ['Forgetting the ½ and answering 60.'],
      visualSummary: 'View the enclosing rectangle overlay in Mensuration Lab.',
      similarQuestion: { prompt: 'Area of triangle with base 8 cm and height 7 cm?', answer: '28' },
      levels: {
        simple: 'Multiply base × height (60), then take half (30).',
        visual: 'See the half-rectangle split inside Mensuration Lab.',
        deep: 'Shearing a triangle parallel to its base preserves area by Cavalieri’s principle.',
      },
    },
  },
  {
    id: 'comm-unit-1',
    topicId: 'ratio-percentage-commercial',
    category: 'commercial-math',
    classLevel: 5,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: 'Convert and add: 2 m + 45 cm = ___ cm',
    latex: '2\\text{ m} + 45\\text{ cm} = \\text{? cm}',
    expectedAnswer: '245',
    hints: [
      '1 metre = 100 centimetres.',
      'Convert 2 m into cm before adding 45 cm.',
    ],
    mistakeContext: {
      kind: 'unit-conversion',
      params: { wrongRawAdd: 47, steps: '2 m = 200 cm → 200 + 45 = 245 cm' },
    },
    explainer: {
      given: '2 m and 45 cm.',
      finding: 'Total length in centimetres.',
      concept: 'Metric unit conversion before addition.',
      steps: [
        { expression: '2\\text{ m} = 2 \\times 100\\text{ cm} = 200\\text{ cm}', why: 'Each metre contains 100 centimetres.' },
        { expression: '200 + 45 = 245\\text{ cm}', why: 'Now both lengths share the cm unit.' },
      ],
      commonMistakes: ['Adding 2 + 45 = 47 without converting metres to centimetres.'],
      visualSummary: 'Two 100-cm meter sticks laid end-to-end plus 45 cm.',
      similarQuestion: { prompt: '3 kg + 250 g = ___ g', answer: '3250' },
      levels: {
        simple: '1 m is 100 cm, so 2 m is 200 cm. 200 + 45 = 245 cm.',
        visual: 'Imagine two 100-unit bars plus a 45-unit bar.',
        deep: 'Dimensional consistency forbids adding quantities of different scales.',
      },
    },
  },
  {
    id: 'mcq-prime-1',
    topicId: 'factors-hcf-lcm',
    category: 'number-system',
    classLevel: 6,
    difficulty: 'foundation',
    type: 'multiple-choice',
    prompt: 'Which number is the ONLY even prime number?',
    options: ['0', '1', '2', '4'],
    expectedAnswer: '2',
    hints: [
      'A prime number has exactly 2 distinct factors: 1 and itself.',
      '1 has only 1 factor, so 1 is neither prime nor composite.',
    ],
    explainer: {
      given: 'Candidate numbers 0, 1, 2, 4.',
      finding: 'The unique even prime.',
      concept: 'Definition of Prime Numbers.',
      steps: [
        { expression: '\\text{Factors of } 2 = \\{1, 2\\}', why: 'Exactly two distinct divisors.' },
        { expression: '\\text{Any larger even number } 2k \\text{ has } 1, 2, 2k', why: 'All even numbers > 2 have at least 3 factors, so they are composite.' },
      ],
      commonMistakes: ['Choosing 1 (1 only has one divisor, not two).'],
      visualSummary: '2 blocks can only form a 1×2 rectangle, never a multi-row grid.',
      similarQuestion: { prompt: 'What is the smallest composite number?', answer: '4' },
      levels: {
        simple: '2 only divides by 1 and 2, while every bigger even number also divides by 2.',
        visual: 'Test 1, 2, and 4 in the Factor Explorer.',
        deep: 'Uniqueness of prime factorization requires excluding 1 as a unit.',
      },
    },
  },
  {
    id: 'fill-pyth-1',
    topicId: 'triangle-angle-sum-180',
    category: 'triangles',
    classLevel: 8,
    difficulty: 'intermediate',
    type: 'fill-blank',
    prompt: 'In a right-angled triangle with legs 6 cm and 8 cm, the hypotenuse is ___ cm.',
    latex: '6^2 + 8^2 = c^2',
    expectedAnswer: '10',
    hints: [
      'Use the Pythagorean theorem: a² + b² = c².',
      '36 + 64 = 100, then take the square root.',
    ],
    explainer: {
      given: 'Right triangle legs a = 6 cm, b = 8 cm.',
      finding: 'Hypotenuse c.',
      concept: 'Pythagorean Theorem (a² + b² = c²).',
      steps: [
        { expression: '6^2 + 8^2 = 36 + 64 = 100', why: 'Sum of squares built on the two legs.' },
        { expression: 'c = \\sqrt{100} = 10\\text{ cm}', why: 'Side length of the square with area 100.' },
      ],
      commonMistakes: ['Adding 6 + 8 = 14 instead of squaring first.', 'Forgetting to take the square root of 100.'],
      visualSummary: 'Notice 6-8-10 is double the 3-4-5 triangle!',
      fasterMethod: '6 = 2×3, 8 = 2×4 → c = 2×5 = 10.',
      similarQuestion: { prompt: 'Legs 5 and 12 give hypotenuse ___', answer: '13' },
      levels: {
        simple: 'Square 6 (36) and 8 (64), add them (100), and √100 = 10.',
        visual: 'Test a right triangle in Triangle Explorer with Pythagoras Squares enabled.',
        deep: 'Geometric area rearrangement proves the square on the hypotenuse equals the sum of leg squares.',
      },
    },
  },
  {
    id: 'match-geom-1',
    topicId: 'angles-lines-geometry',
    category: 'geometry',
    classLevel: 6,
    difficulty: 'foundation',
    type: 'match-concepts',
    prompt: 'Match each angle or polygon property to its exact measure.',
    expectedAnswer: 'matched',
    matchPairs: [
      { left: 'Right Angle', right: 'Exactly 90°' },
      { left: 'Straight Angle', right: 'Exactly 180°' },
      { left: 'Equilateral Triangle Angle', right: '60° each' },
      { left: 'Sum of Quadrilateral Angles', right: '360°' },
    ],
    hints: [
      'A straight line is two right angles (90° + 90°).',
      'A quadrilateral splits diagonally into 2 triangles (2 × 180°).',
    ],
    explainer: {
      given: 'Four fundamental geometric angle measures.',
      finding: 'Exact degree pairs.',
      concept: 'Angle benchmarks and polygon angle sums.',
      steps: [
        { expression: '\\text{Right} = 90^\\circ,\\; \\text{Straight} = 180^\\circ', why: 'Quarter turn and half turn.' },
        { expression: '180^\\circ \\div 3 = 60^\\circ', why: 'Three equal angles in an equilateral triangle.' },
        { expression: '2 \\times 180^\\circ = 360^\\circ', why: 'Every quadrilateral splits into two triangles.' },
      ],
      commonMistakes: ['Confusing triangle sum (180°) with quadrilateral sum (360°).'],
      visualSummary: 'Construct these shapes in Geometry Lab to see their angles update live.',
      similarQuestion: { prompt: 'What is the angle sum of a pentagon (3 triangles)?', answer: '540' },
      levels: {
        simple: '90° = L-corner, 180° = flat line, 60° = equilateral corner, 360° = full circle / 4-sided shape.',
        visual: 'Explore polygons in Geometry Lab.',
        deep: 'An n-gon triangulates into (n − 2) triangles, yielding interior angle sum (n − 2) × 180°.',
      },
    },
  },
  {
    id: 'drag-order-1',
    topicId: 'linear-equations',
    category: 'algebra',
    classLevel: 7,
    difficulty: 'intermediate',
    type: 'drag-order',
    prompt: 'Arrange the steps in logical order to solve: 2(x + 3) = 14',
    expectedAnswer: '2(x + 3) = 14|2x + 6 = 14|2x = 8|x = 4',
    dragItems: ['2x = 8', 'x = 4', '2(x + 3) = 14', '2x + 6 = 14'],
    hints: [
      'Start with the given equation, then expand the bracket.',
      'Subtract 6 from both sides before dividing by 2.',
    ],
    explainer: {
      given: '2(x + 3) = 14',
      finding: 'Ordered sequence of valid algebraic transformations.',
      concept: 'Distribute → Isolate variable term → Solve for x.',
      steps: [
        { expression: '2(x + 3) = 14', why: 'Original equation.' },
        { expression: '2x + 6 = 14', why: 'Distribute 2 to both x and 3.' },
        { expression: '2x = 8', why: 'Subtract 6 from both sides.' },
        { expression: 'x = 4', why: 'Divide both sides by 2.' },
      ],
      commonMistakes: ['Dividing only one term or subtracting 3 before distributing 2.'],
      visualSummary: 'Watch each step preserve the balance beam in Algebra Lab.',
      similarQuestion: { prompt: 'Solve 5(x − 1) = 20', answer: '5' },
      levels: {
        simple: 'Open the brackets, move the plain number, then divide.',
        visual: 'Test step order in Algebra Lab.',
        deep: 'Each step applies an invertible equivalence transformation.',
      },
    },
  },
  {
    id: 'geom-const-1',
    topicId: 'triangle-angle-sum-180',
    category: 'triangles',
    classLevel: 7,
    difficulty: 'challenge',
    type: 'geometry-construct',
    prompt: 'Interactive Construction: Construct a Right-Angled Triangle in the mini-canvas below (one angle = 90° ± 2°).',
    expectedAnswer: 'right-triangle',
    geometryTarget: { targetType: 'right-triangle' },
    hints: [
      'Drag one vertex directly above or below another vertex along a grid column.',
      'Watch the largest angle readout approach 90.0°.',
    ],
    explainer: {
      given: 'Three movable triangle vertices A, B, C.',
      finding: 'A configuration where one interior angle measures 90°.',
      concept: 'Perpendicular sides create a 90° right angle.',
      steps: [
        { expression: 'AB \\perp AC \\implies \\angle A = 90^\\circ', why: 'Vertical and horizontal legs meet at a right angle.' },
        { expression: 'a^2 + b^2 = c^2', why: 'Right triangles uniquely satisfy the Pythagorean identity.' },
      ],
      commonMistakes: ['Leaving the angle at 85° or 95° instead of perpendicular 90°.'],
      visualSummary: 'Align two vertices on the same vertical grid line and two on the same horizontal grid line.',
      similarQuestion: { prompt: 'If one angle of a triangle is 90°, what is the sum of the other two?', answer: '90' },
      levels: {
        simple: 'Make an L-shape corner (90°) between two sides of the triangle.',
        visual: 'Drag the glowing vertex handles directly until the right-angle square symbol appears.',
        deep: 'Dot product of two edge vectors equals zero iff the angle between them is 90°.',
      },
    },
  },
  {
    id: 'comm-pct-1',
    topicId: 'ratio-percentage-commercial',
    category: 'commercial-math',
    classLevel: 7,
    difficulty: 'intermediate',
    type: 'numerical',
    prompt: 'A jacket marked at ₹800 is sold at a 25% discount. What is the final selling price (in ₹)?',
    latex: '\\text{SP} = 800 - 25\\% \\text{ of } 800',
    expectedAnswer: '600',
    hints: [
      '25% is 1/4 of the marked price.',
      'Subtract the discount from ₹800.',
    ],
    explainer: {
      given: 'Marked Price = ₹800, Discount = 25%.',
      finding: 'Selling Price after discount.',
      concept: 'Percentage discount calculation.',
      steps: [
        { expression: '25\\% \\text{ of } 800 = \\frac{1}{4} \\times 800 = ₹200', why: '25 out of 100 equals one-quarter.' },
        { expression: '800 - 200 = ₹600', why: 'Subtract discount from marked price.' },
      ],
      commonMistakes: ['Answering ₹200 (that is the discount amount, not the selling price).'],
      visualSummary: 'Out of 4 equal ₹200 quarters, 1 quarter is discounted and 3 quarters (₹600) are paid.',
      fasterMethod: 'Compute 75% of 800 = 3/4 × 800 = ₹600 directly.',
      similarQuestion: { prompt: 'Find price of a ₹500 book after 10% discount.', answer: '450' },
      levels: {
        simple: '25% off means take off a quarter (₹200), leaving ₹600.',
        visual: 'Check 25% on the 100-square grid in Explore Mathematics.',
        deep: 'Discount multiplier (1 − d) = 0.75 scales the marked price linearly.',
      },
    },
  },
  {
    id: 'data-mean-1',
    topicId: 'data-mean-median-mode',
    category: 'data-probability',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: 'Find the arithmetic mean of the test scores: 12, 18, 20, 14, 16',
    latex: '\\bar{x} = \\frac{12+18+20+14+16}{5}',
    expectedAnswer: '16',
    hints: [
      'Add all 5 scores together first.',
      'Divide the total sum by 5.',
    ],
    explainer: {
      given: 'Five scores: 12, 18, 20, 14, 16.',
      finding: 'Mean score.',
      concept: 'Mean = Sum of observations ÷ Number of observations.',
      steps: [
        { expression: '12 + 18 + 20 + 14 + 16 = 80', why: 'Combine all scores.' },
        { expression: '80 \\div 5 = 16', why: 'Share equally across the 5 tests.' },
      ],
      commonMistakes: ['Picking the middle number without sorting (20) instead of computing the mean.'],
      visualSummary: 'Notice 12+20=32 and 18+14=32, balancing neatly around 16.',
      similarQuestion: { prompt: 'Find the mean of 10, 20, 30.', answer: '20' },
      levels: {
        simple: 'Add them up (80) and divide by how many there are (5) to get 16.',
        visual: 'Enter these 5 numbers in the Data Lab to see the mean balance line.',
        deep: '16 is the unique number c for which ∑(x_i − c) = 0.',
      },
    },
  },
];

/**
 * Deterministic dynamic question generator for infinite Practice Arena drills.
 */
export function generateDynamicQuestion(seedIndex: number): PracticeQuestion {
  const mode = seedIndex % 4;
  if (mode === 0) {
    // Dynamic linear equation: a(x + b) = rhs
    const k = (seedIndex % 3) + 2; // 2, 3, or 4
    const b = (seedIndex % 5) + 2;
    const xSol = (seedIndex % 6) + 2;
    const rhs = k * (xSol + b);
    return {
      id: `dyn-dist-${seedIndex}`,
      topicId: 'linear-equations',
      category: 'algebra',
      classLevel: 7,
      difficulty: 'intermediate',
      type: 'numerical',
      prompt: `Generated Drill: Solve for x in ${k}(x + ${b}) = ${rhs}`,
      latex: `${k}(x + ${b}) = ${rhs}`,
      expectedAnswer: String(xSol),
      hints: [`Distribute ${k} across both x and ${b}.`, `Subtract ${k * b} from ${rhs}, then divide by ${k}.`],
      mistakeContext: {
        kind: 'distributive',
        params: { k, a: 1, b, rhs },
      },
      explainer: {
        given: `${k}(x + ${b}) = ${rhs}`,
        finding: 'Value of x',
        concept: 'Distributive law and linear balance.',
        steps: [
          { expression: `${k}x + ${k * b} = ${rhs}`, why: `Multiply ${k} by both x and ${b}.` },
          { expression: `${k}x = ${rhs - k * b}`, why: `Subtract ${k * b} from both sides.` },
          { expression: `x = ${xSol}`, why: `Divide both sides by ${k}.` },
        ],
        commonMistakes: [`Forgetting to multiply ${b} by ${k}.`],
        visualSummary: `${k} equal groups of (x + ${b}) balance ${rhs}.`,
        fasterMethod: `Divide both sides by ${k} first: x + ${b} = ${xSol + b}, so x = ${xSol}.`,
        similarQuestion: { prompt: `Solve ${k}(x + 1) = ${k * 4}`, answer: '3' },
        levels: {
          simple: `Divide ${rhs} into ${k} equal groups to find x + ${b}, then subtract ${b}.`,
          visual: 'Model this equation on the Balance Scale in Algebra Lab.',
          deep: `Inverting the linear composition x ↦ ${k}(x + ${b}) yields x = ${rhs}/${k} − ${b}.`,
        },
      },
    };
  }
  if (mode === 1) {
    // Dynamic triangle missing angle
    const a1 = 35 + ((seedIndex * 7) % 45);
    const a2 = 40 + ((seedIndex * 11) % 45);
    const a3 = 180 - a1 - a2;
    return {
      id: `dyn-tri-${seedIndex}`,
      topicId: 'triangle-angle-sum-180',
      category: 'triangles',
      classLevel: 7,
      difficulty: 'foundation',
      type: 'numerical',
      prompt: `Generated Drill: A triangle has angles ${a1}° and ${a2}°. Find the third angle (in degrees).`,
      latex: `${a1}^\\circ + ${a2}^\\circ + \\theta = 180^\\circ`,
      expectedAnswer: String(a3),
      hints: ['Triangle angles sum to 180°.', `Compute 180 − (${a1} + ${a2}).`],
      explainer: {
        given: `Angles ${a1}° and ${a2}°`,
        finding: 'Third interior angle',
        concept: 'Triangle Angle Sum Property (180°).',
        steps: [
          { expression: `${a1}^\\circ + ${a2}^\\circ = ${a1 + a2}^\\circ`, why: 'Combine known angles.' },
          { expression: `180^\\circ - ${a1 + a2}^\\circ = ${a3}^\\circ`, why: 'Subtract from straight line 180°.' },
        ],
        commonMistakes: ['Using 360° instead of 180°.'],
        visualSummary: 'Corners of any triangle align to 180°.',
        similarQuestion: { prompt: 'Two angles are 60° and 60°. Third?', answer: '60' },
        levels: {
          simple: `180 − ${a1} − ${a2} = ${a3}°`,
          visual: 'Try forming these angles in Triangle Explorer.',
          deep: 'Consequence of parallel alternate interior angles.',
        },
      },
    };
  }
  if (mode === 2) {
    // Dynamic triangle area
    const base = ((seedIndex % 7) + 4) * 2;
    const height = (seedIndex % 6) + 3;
    const area = 0.5 * base * height;
    return {
      id: `dyn-area-${seedIndex}`,
      topicId: 'mensuration-area-volume',
      category: 'mensuration',
      classLevel: 7,
      difficulty: 'foundation',
      type: 'numerical',
      prompt: `Generated Drill: Find the area (in cm²) of a triangle with base ${base} cm and height ${height} cm.`,
      latex: `A = \\frac{1}{2} \\times ${base} \\times ${height}`,
      expectedAnswer: String(area),
      hints: ['Remember Area = ½ × base × height.'],
      mistakeContext: {
        kind: 'triangle-area',
        params: { base, height },
      },
      explainer: {
        given: `base = ${base} cm, height = ${height} cm`,
        finding: 'Triangle area',
        concept: 'Half of enclosing rectangle area.',
        steps: [
          { expression: `${base} \\times ${height} = ${base * height}`, why: 'Rectangle area.' },
          { expression: `\\frac{1}{2} \\times ${base * height} = ${area}\\text{ cm}^2`, why: 'Halve for the triangle.' },
        ],
        commonMistakes: ['Forgetting the ½ factor.'],
        visualSummary: 'Triangle covers half its bounding rectangle.',
        similarQuestion: { prompt: 'Base 6, height 5 triangle area?', answer: '15' },
        levels: {
          simple: `Half of (${base} × ${height}) is ${area}.`,
          visual: 'Verify in Mensuration Lab.',
          deep: 'Integral of linear width across height h gives ½bh.',
        },
      },
    };
  }
  // Dynamic integer multiplication
  const x = -((seedIndex % 7) + 2);
  const y = -((seedIndex % 5) + 3);
  const prod = x * y;
  return {
    id: `dyn-int-${seedIndex}`,
    topicId: 'integers-negatives',
    category: 'number-system',
    classLevel: 7,
    difficulty: 'foundation',
    type: 'numerical',
    prompt: `Generated Drill: Evaluate (${x}) × (${y})`,
    latex: `(${x}) \\times (${y})`,
    expectedAnswer: String(prod),
    hints: ['Two negative signs in a product yield a positive result.'],
    mistakeContext: {
      kind: 'integer-ops',
      params: { expected: prod, oppositeSign: -prod, explanationSteps: `(${x}) × (${y}) = +${prod}` },
    },
    explainer: {
      given: `${x} and ${y}`,
      finding: 'Product',
      concept: 'Sign rules for integer multiplication.',
      steps: [
        { expression: `${Math.abs(x)} \\times ${Math.abs(y)} = ${prod}`, why: 'Multiply absolute values.' },
        { expression: `(-)\\times(-) = (+) \\implies +${prod}`, why: 'Double direction reversal.' },
      ],
      commonMistakes: [`Writing -${prod}.`],
      visualSummary: 'Reversing left twice faces right.',
      similarQuestion: { prompt: 'Evaluate (−5) × (−2)', answer: '10' },
      levels: {
        simple: `Negative times negative is positive: ${prod}.`,
        visual: 'Use Number Line Walker in Explore Mathematics.',
        deep: 'Follows from distributivity preserving 0.',
      },
    },
  };
}
