import { ClassLevel, CurriculumBoard, TextbookChapter, TextbookConceptDetail } from '../math/types';

const CONCEPT_NUMBER_PLACE_VALUE: TextbookConceptDetail = {
  id: 'tb-place-value',
  title: 'Place Value, Number Sense & Addition/Subtraction',
  topicId: 'factors-hcf-lcm',
  category: 'number-system',
  intro: {
    whatIsIt: 'Every digit in a number carries two values: its face value (the digit itself) and its place value (which power of 10 position it occupies).',
    whyStudyIt: 'Understanding place value makes multi-digit addition, subtraction, estimation, and carrying/borrowing completely logical instead of mechanical.',
    whereUsed: 'Counting money, reading distances, comparing populations, and mental arithmetic.',
    problemSolved: 'Allows representing arbitrarily large numbers using just ten symbols (0–9).',
  },
  explanation: {
    definitions: [
      { term: 'Face Value', meaning: 'The digit itself regardless of its position (e.g., face value of 5 in 352 is 5).' },
      { term: 'Place Value', meaning: 'Digit × positional power of 10 (e.g., place value of 5 in 352 is 5 × 10 = 50).' },
    ],
    properties: [
      'Moving one place left multiplies value by 10.',
      'Zero acts as a placeholder showing an empty column without collapsing neighboring places.',
    ],
    formulaLatex: '352 = 3 \\times 100 + 5 \\times 10 + 2 \\times 1',
    derivation: 'Grouping objects into bundles of 10 and bundles of 100 naturally creates base-10 expanded notation.',
    classFriendlyNote: 'Imagine 3 hundred-rupee notes, 5 ten-rupee notes, and 2 one-rupee coins making ₹352.',
  },
  interactiveDemo: 'factors-primes',
  targetLabPage: 'explore',
  solvedExamples: [
    {
      level: 'Basic',
      problem: 'Write 4,609 in expanded form.',
      steps: ['4 is in thousands (4000), 6 in hundreds (600), 0 in tens (0), 9 in ones (9).'],
      answer: '4000 + 600 + 9',
    },
    {
      level: 'Intermediate',
      problem: 'Find the difference between the place value and face value of 7 in 3,742.',
      steps: ['Place value of 7 = 700.', 'Face value of 7 = 7.', 'Difference = 700 − 7 = 693.'],
      answer: '693',
    },
    {
      level: 'Challenging',
      problem: 'Form the largest and smallest 4-digit numbers using digits 3, 0, 8, 5 once.',
      steps: ['Largest: arrange descending → 8530.', 'Smallest: 0 cannot lead a 4-digit number, so 3 leads → 3058.'],
      answer: 'Largest: 8530, Smallest: 3058',
    },
  ],
  exercisePractice: [
    {
      setLabel: 'Concept Check Set',
      question: 'Compute 542 − 198 using place-value compensation.',
      conceptMapped: 'Place Value & Subtraction',
      solutionSteps: ['Subtract 200 instead of 198: 542 − 200 = 342.', 'Add back the extra 2: 342 + 2 = 344.'],
      answer: '344',
      commonMistake: 'Subtracting 2 instead of adding 2 back after subtracting 200.',
      similarQuestion: 'Compute 415 − 99 mentally.',
    },
  ],
  examPrep: {
    importantQuestions: ['Difference between place value and face value', 'Forming greatest and smallest numbers with 0'],
    frequentlyTested: ['Expanded notation', 'Comparing 4-digit and 5-digit numbers'],
    shortAnswerTip: 'Always state the place column (Tens, Hundreds, Thousands) before multiplying.',
    longAnswerTip: 'Show expanded form clearly when comparing or regrouping.',
    applicationPrompt: 'Calculate total savings across ₹100, ₹10, and ₹1 denominations.',
    hotsPrompt: 'What happens to the value of a 3-digit number if its hundreds and ones digits are swapped?',
  },
  mistakeSimulation: {
    problem: 'Find the smallest 4-digit number using digits 2, 0, 7, 4.',
    faultySteps: [
      'Arrange digits from smallest to largest: 0, 2, 4, 7.',
      'Write the number as 0247.',
    ],
    faultyStepIndex: 1,
    whyWrong: 'A leading zero drops the thousands place, turning 0247 into a 3-digit number (247).',
    correctedStep: 'Place the smallest non-zero digit (2) first, followed by 0: 2047.',
  },
  realWorldScenarios: [
    {
      title: 'Cash Denominations',
      scenario: 'Counting ₹2,450 using ₹100 and ₹10 notes uses base-10 grouping directly.',
      mathModel: '24 × 100 + 5 × 10 = 2450',
    },
  ],
  compareMethods: {
    problem: 'Compute 345 − 98',
    traditional: ['Borrow 1 from tens, borrow 1 from hundreds, subtract column by column → 247.'],
    conceptual: ['Find the gap on a number line: 98 → 100 (+2), 100 → 345 (+245), total gap = 247.'],
    shortcut: ['Subtract 100 (245), then add back 2 → 247.'],
  },
};

const CONCEPT_INTEGERS: TextbookConceptDetail = {
  id: 'tb-integers',
  title: 'Integers, Number Line & Sign Rules',
  topicId: 'integers-negatives',
  category: 'number-system',
  intro: {
    whatIsIt: 'Integers extend whole numbers below zero (..., −3, −2, −1, 0, 1, 2, 3, ...) to encode opposite directions.',
    whyStudyIt: 'Positive numbers alone cannot distinguish profit from loss, height above sea level from depth below, or temperature above/below 0°C.',
    whereUsed: 'Elevation, bank balances, thermometers, elevators, and algebraic equations.',
    problemSolved: 'Makes subtraction like 3 − 8 meaningful and invertible.',
  },
  explanation: {
    definitions: [
      { term: 'Additive Inverse', meaning: 'The opposite of a number (−a) such that a + (−a) = 0.' },
      { term: 'Absolute Value', meaning: 'Distance of an integer from 0 on the number line (always non-negative).' },
    ],
    properties: [
      'Subtracting an integer equals adding its opposite: a − (−b) = a + b.',
      'Product of two integers with the same sign is positive; with opposite signs is negative.',
    ],
    formulaLatex: '(-a) \\times (-b) = +(ab),\\quad a - (-b) = a + b',
    derivation: 'To preserve a(b + c) = ab + ac at b = 3, c = −3, (−a)(−3) must cancel −3a, forcing (−a)(−3) = +3a.',
    classFriendlyNote: 'Two minus signs in multiplication cancel like turning around twice (180° + 180° = forward).',
  },
  interactiveDemo: 'number-line-integers',
  targetLabPage: 'explore',
  solvedExamples: [
    {
      level: 'Basic',
      problem: 'Evaluate 7 − (−4).',
      steps: ['Subtracting −4 means adding +4.', '7 + 4 = 11.'],
      answer: '11',
    },
    {
      level: 'Intermediate',
      problem: 'Evaluate (−5) × (−6) + (−10).',
      steps: ['(−5) × (−6) = +30.', '30 + (−10) = 20.'],
      answer: '20',
    },
    {
      level: 'Challenging',
      problem: 'An elevator descends at 4 m/min from +12 m. Where is it after 5 minutes?',
      steps: ['Change = −4 × 5 = −20 m.', 'Final level = 12 + (−20) = −8 m (8 m below ground).'],
      answer: '−8 m',
    },
  ],
  exercisePractice: [
    {
      setLabel: 'Concept Check Set',
      question: 'Find the product (−3) × (−4) × (−2).',
      conceptMapped: 'Multi-term Integer Sign Rule',
      solutionSteps: ['(−3) × (−4) = +12.', '(+12) × (−2) = −24.'],
      answer: '−24',
      commonMistake: 'Thinking all products of negatives are positive regardless of odd/even count.',
      similarQuestion: 'Evaluate (−2) × (−2) × (−2) × (−2).',
    },
  ],
  examPrep: {
    importantQuestions: ['Distributive property over negative integers', 'Temperature/elevation word problems'],
    frequentlyTested: ['Assertion-Reason on sign rules', 'Simplifying mixed integer expressions'],
    shortAnswerTip: 'Count negative signs in products: even → +, odd → −.',
    longAnswerTip: 'State the property used (Commutative, Associative, or Distributive) for full step marks.',
    applicationPrompt: 'Compare temperature drop from +6°C to −7°C.',
    hotsPrompt: 'Find two integers whose sum is −3 and product is −10.',
  },
  mistakeSimulation: {
    problem: 'Evaluate 6 − (−4) × 2',
    faultySteps: [
      'First compute 6 − (−4) = 10.',
      'Multiply 10 × 2 = 20.',
    ],
    faultyStepIndex: 0,
    whyWrong: 'Subtraction was done before multiplication, violating BODMAS.',
    correctedStep: 'Multiply (−4) × 2 = −8 first, then 6 − (−8) = 6 + 8 = 14.',
  },
  realWorldScenarios: [
    {
      title: 'Sea Level Elevation',
      scenario: 'A submarine at −120 m rises +45 m to reach −75 m.',
      mathModel: '−120 + 45 = −75',
    },
  ],
  compareMethods: {
    problem: 'Compute (−8) × 99',
    traditional: ['Multiply 8 × 99 vertically = 792, attach minus sign → −792.'],
    conceptual: ['99 groups of −8 is 1 group short of 100 groups of −8: −800 + 8 = −792.'],
    shortcut: ['Use distributive law: −8 × (100 − 1) = −800 + 8 = −792.'],
  },
};

const CONCEPT_ALGEBRA_EQUATIONS: TextbookConceptDetail = {
  id: 'tb-algebra-equations',
  title: 'Algebraic Expressions, Like Terms & Linear Equations',
  topicId: 'linear-equations',
  category: 'algebra',
  intro: {
    whatIsIt: 'Algebra replaces specific unknown numbers with letter variables so patterns and equations can be solved generally.',
    whyStudyIt: 'Turns word problems about ages, prices, speeds, and geometry into clean balanced equations.',
    whereUsed: 'Engineering formulas, finance, physics, programming, and commercial pricing.',
    problemSolved: 'Finds exact unknown values by keeping both sides of an equation balanced.',
  },
  explanation: {
    definitions: [
      { term: 'Like Terms', meaning: 'Terms having the exact same variable factors and powers (e.g., 2x and 5x).' },
      { term: 'Linear Equation', meaning: 'An equality statement where the highest power of the variable is 1.' },
    ],
    properties: [
      'Distributive Property: k(ax + b) = kax + kb.',
      'Balance Principle: performing the same operation on both sides preserves equality.',
    ],
    formulaLatex: '2(x + 3) = 14 \\implies 2x + 6 = 14 \\implies x = 4',
    derivation: 'Undoing operations in reverse order (first subtraction/addition, then division/multiplication) isolates x.',
    classFriendlyNote: 'Treat an equation like a two-pan scale—never remove weight from only one pan!',
  },
  interactiveDemo: 'algebra-tiles',
  targetLabPage: 'algebra-lab',
  solvedExamples: [
    {
      level: 'Basic',
      problem: 'Simplify 2x + 3x + 4.',
      latex: '2x + 3x + 4 = 5x + 4',
      steps: ['Combine like x-terms: (2 + 3)x = 5x.', 'Keep constant 4 separate → 5x + 4.'],
      answer: '5x + 4',
    },
    {
      level: 'Intermediate',
      problem: 'Solve 2(x + 3) = 14.',
      steps: ['Distribute 2: 2x + 6 = 14.', 'Subtract 6: 2x = 8.', 'Divide by 2: x = 4.'],
      answer: 'x = 4',
      alternativeMethod: 'Divide both sides by 2 first: x + 3 = 7, then x = 4.',
    },
    {
      level: 'Challenging',
      problem: 'Solve with variables on both sides: 5x − 3 = 2x + 12.',
      steps: ['Subtract 2x: 3x − 3 = 12.', 'Add 3: 3x = 15.', 'Divide by 3: x = 5.'],
      answer: 'x = 5',
    },
  ],
  exercisePractice: [
    {
      setLabel: 'Concept Check Set',
      question: 'Solve 3(x − 2) = 15.',
      conceptMapped: 'Distributive Law & Balance Principle',
      solutionSteps: ['3x − 6 = 15', '3x = 21', 'x = 7'],
      answer: '7',
      commonMistake: 'Writing 3x − 2 = 15 by forgetting to multiply −2 by 3.',
      similarQuestion: 'Solve 4(x + 1) = 24.',
    },
  ],
  examPrep: {
    importantQuestions: ['Equations with brackets', 'Equations with variables on both sides', 'Age & perimeter word problems'],
    frequentlyTested: ['Distributive expansion errors', 'Checking LHS = RHS verification'],
    shortAnswerTip: 'Always plug your final x back into the original equation to verify LHS = RHS.',
    longAnswerTip: 'Define "Let the unknown number be x" clearly in word problems.',
    applicationPrompt: 'A rectangle’s length is 4 cm more than its width and perimeter is 28 cm. Find width.',
    hotsPrompt: 'For what value of k does 2(x + k) = 2x + 14 hold for every x?',
  },
  mistakeSimulation: {
    problem: 'Solve 2(x + 3) = 14',
    faultySteps: [
      'Expand bracket: 2x + 3 = 14',
      'Subtract 3: 2x = 11',
      'Divide by 2: x = 5.5',
    ],
    faultyStepIndex: 0,
    whyWrong: 'The outer factor 2 multiplied x, but forgot to multiply the second term 3.',
    correctedStep: '2(x + 3) = 2×x + 2×3 = 2x + 6 = 14 → 2x = 8 → x = 4.',
  },
  realWorldScenarios: [
    {
      title: 'Taxi Fare Formula',
      scenario: '₹30 base fee + ₹12 per km gives total fare 12x + 30.',
      mathModel: '12x + 30 = 150 ⇒ x = 10 km',
    },
  ],
  compareMethods: {
    problem: 'Solve 2(x + 3) = 14',
    traditional: ['Expand 2x + 6 = 14, transpose +6 → 2x = 8, divide by 2 → x = 4.'],
    conceptual: ['2 identical bags of (x + 3) weigh 14, so 1 bag (x + 3) weighs 7, hence x = 4.'],
    shortcut: ['Divide by outer factor 2 right away when RHS is divisible: x + 3 = 7 → x = 4.'],
  },
};

const CONCEPT_TRIANGLES_180: TextbookConceptDetail = {
  id: 'tb-triangles-180',
  title: 'Triangle Properties, 180° Angle Sum & Pythagoras',
  topicId: 'triangle-angle-sum-180',
  category: 'triangles',
  intro: {
    whatIsIt: 'A triangle is the simplest rigid polygon (3 sides, 3 vertices, 3 interior angles).',
    whyStudyIt: 'Every polygon can be sliced into triangles, making triangle angle sums and right triangles the backbone of geometry.',
    whereUsed: 'Bridge trusses, surveying, roof framing, navigation, and distance measurement.',
    problemSolved: 'Determines unknown angles and diagonal distances without direct measurement.',
  },
  explanation: {
    definitions: [
      { term: 'Triangle Inequality', meaning: 'The sum of lengths of any two sides is strictly greater than the third side.' },
      { term: 'Exterior Angle', meaning: 'Formed by extending one side; equals the sum of the two opposite interior angles.' },
    ],
    properties: [
      'Interior Angle Sum = 180° in every Euclidean triangle.',
      'In a right triangle, a² + b² = c² where c is the hypotenuse opposite the 90° angle.',
    ],
    formulaLatex: '\\angle A + \\angle B + \\angle C = 180^\\circ,\\quad a^2 + b^2 = c^2',
    derivation: 'Drawing a line through vertex A parallel to base BC creates alternate interior angles equal to ∠B and ∠C forming a 180° straight line at A.',
    classFriendlyNote: 'Tear off the 3 paper corners of any triangle and lay them side by side—they always make a flat straight edge!',
  },
  interactiveDemo: 'triangle-180-proof',
  targetLabPage: 'triangle-explorer',
  solvedExamples: [
    {
      level: 'Basic',
      problem: 'Two angles of a triangle are 55° and 65°. Find the third angle.',
      steps: ['∠C = 180° − (55° + 65°) = 180° − 120° = 60°.'],
      answer: '60°',
    },
    {
      level: 'Intermediate',
      problem: 'Can side lengths 3 cm, 4 cm, 8 cm form a triangle?',
      steps: ['Check 3 + 4 = 7 < 8.', 'Since sum of two sides is not > third side, no triangle can close.'],
      answer: 'No',
    },
    {
      level: 'Challenging',
      problem: 'A ladder 13 m long reaches a window 12 m high. How far is its foot from the wall?',
      steps: ['b² = 13² − 12² = 169 − 144 = 25.', 'b = √25 = 5 m.'],
      answer: '5 m',
    },
  ],
  exercisePractice: [
    {
      setLabel: 'Concept Check Set',
      question: 'In a right triangle, legs are 6 cm and 8 cm. Find the hypotenuse.',
      conceptMapped: 'Pythagorean Theorem',
      solutionSteps: ['c² = 6² + 8² = 36 + 64 = 100', 'c = √100 = 10 cm'],
      answer: '10 cm',
      commonMistake: 'Adding 6 + 8 = 14 instead of squaring and taking the square root.',
      similarQuestion: 'Legs 9 cm and 12 cm → hypotenuse?',
    },
  ],
  examPrep: {
    importantQuestions: ['Proof of 180° angle sum', 'Exterior angle problems', 'Ladder/pole Pythagoras word problems'],
    frequentlyTested: ['Triangle inequality validation', 'Base angles of an isosceles triangle'],
    shortAnswerTip: 'Draw a quick labelled sketch before substituting into a² + b² = c².',
    longAnswerTip: 'Cite the exact theorem ("Alternate interior angles", "Exterior angle property") for each step.',
    applicationPrompt: 'Find the diagonal shortcut across a rectangular park 30 m × 40 m.',
    hotsPrompt: 'Can a triangle ever have two obtuse angles? Prove why or why not.',
  },
  mistakeSimulation: {
    problem: 'Find the third angle of a triangle with angles 50° and 70°.',
    faultySteps: [
      'Sum of angles in a shape = 360°.',
      'Third angle = 360° − (50° + 70°) = 240°.',
    ],
    faultyStepIndex: 0,
    whyWrong: '360° is the interior angle sum of a quadrilateral, not a triangle.',
    correctedStep: 'Use 180° for triangles: 180° − 120° = 60°.',
  },
  realWorldScenarios: [
    {
      title: 'Diagonal Park Shortcut',
      scenario: 'Walking diagonally across a 30 m × 40 m field takes 50 m instead of 70 m around the edge.',
      mathModel: '√(30² + 40²) = 50 m',
    },
  ],
  compareMethods: {
    problem: 'Find hypotenuse of legs 15 cm and 20 cm.',
    traditional: ['15² + 20² = 225 + 400 = 625 → √625 = 25 cm.'],
    conceptual: ['Scale a 3-4-5 right triangle by 5× on every side.'],
    shortcut: ['Recognize 15:20 = 3:4 (×5), so hypotenuse = 5 × 5 = 25 cm.'],
  },
};

const CONCEPT_MENSURATION: TextbookConceptDetail = {
  id: 'tb-mensuration',
  title: 'Perimeter, Area, Surface Area & Volume',
  topicId: 'mensuration-area-volume',
  category: 'mensuration',
  intro: {
    whatIsIt: 'Mensuration measures 1D boundaries (perimeter), 2D flat coverage (area), 3D outer wrapping (surface area), and 3D space inside (volume).',
    whyStudyIt: 'Essential for estimating paint, flooring, fencing, packaging boxes, and water tank capacity.',
    whereUsed: 'Architecture, farming, packaging, tailoring, and civil engineering.',
    problemSolved: 'Quantifies physical space with exact unit consistency (cm, cm², cm³).',
  },
  explanation: {
    definitions: [
      { term: 'Area', meaning: 'Number of 1×1 unit squares that fit inside a closed 2D figure.' },
      { term: 'Volume', meaning: 'Number of 1×1×1 unit cubes needed to fill a 3D solid.' },
    ],
    properties: [
      'Triangle Area = ½ × base × height (half of its bounding parallelogram/rectangle).',
      'Cylinder Volume = base area × height = πr²h.',
    ],
    formulaLatex: 'A_{\\triangle} = \\frac{1}{2}bh,\\quad A_{\\bigcirc} = \\pi r^2,\\quad V_{\\text{cuboid}} = lwh',
    derivation: 'Doubling any triangle creates a parallelogram of area bh, so one triangle is ½bh. Stacking layers of l×w cubes h times creates volume lwh.',
    classFriendlyNote: 'Fencing = Perimeter (around); Grass/Paint = Area (surface); Water = Volume (inside).',
  },
  interactiveDemo: 'mensuration-area',
  targetLabPage: 'mensuration-lab',
  solvedExamples: [
    {
      level: 'Basic',
      problem: 'Find area and perimeter of a rectangle 8 cm × 5 cm.',
      steps: ['Area = 8 × 5 = 40 cm².', 'Perimeter = 2(8 + 5) = 26 cm.'],
      answer: 'Area = 40 cm², Perimeter = 26 cm',
    },
    {
      level: 'Intermediate',
      problem: 'Find the area of a circle of radius 7 cm (use π ≈ 22/7).',
      steps: ['Area = (22/7) × 7 × 7 = 22 × 7 = 154 cm².'],
      answer: '154 cm²',
    },
    {
      level: 'Challenging',
      problem: 'How many 2 cm cubes fit inside a 6 cm × 4 cm × 4 cm cuboid box?',
      steps: ['Box volume = 6 × 4 × 4 = 96 cm³.', 'Small cube volume = 2³ = 8 cm³.', 'Count = 96 ÷ 8 = 12 cubes.'],
      answer: '12 cubes',
    },
  ],
  exercisePractice: [
    {
      setLabel: 'Concept Check Set',
      question: 'Find the area of a triangle with base 14 cm and height 9 cm.',
      conceptMapped: 'Triangle Area Formula',
      solutionSteps: ['Area = ½ × 14 × 9 = 7 × 9 = 63 cm².'],
      answer: '63 cm²',
      commonMistake: 'Answering 126 cm² by forgetting ½.',
      similarQuestion: 'Find the height if area = 40 cm² and base = 10 cm.',
    },
  ],
  examPrep: {
    importantQuestions: ['Fencing vs tiling word problems', 'Circle area vs circumference', 'Cuboid/cylinder capacity'],
    frequentlyTested: ['Unit conversion (m to cm, cm³ to litres)'],
    shortAnswerTip: 'Always write units: cm for length, cm² for area, cm³ for volume.',
    longAnswerTip: 'State the formula first—CBSE/DAV rubrics award 1 mark for the formula alone!',
    applicationPrompt: 'Find the cost of painting four walls of a classroom.',
    hotsPrompt: 'If radius of a cylinder doubles and height halves, what happens to its volume?',
  },
  mistakeSimulation: {
    problem: 'Find the area of a triangle with base 10 cm and height 6 cm.',
    faultySteps: [
      'Area = base × height',
      'Area = 10 × 6 = 60 cm².',
    ],
    faultyStepIndex: 0,
    whyWrong: 'base × height gives the area of the full rectangle, not the triangle inside it.',
    correctedStep: 'Area of triangle = ½ × 10 × 6 = 30 cm².',
  },
  realWorldScenarios: [
    {
      title: 'Water Tank Capacity',
      scenario: 'A rectangular tank 2 m × 1.5 m × 1 m holds 3 m³ = 3,000 litres.',
      mathModel: 'V = 2 × 1.5 × 1 = 3 m³',
    },
  ],
  compareMethods: {
    problem: 'Find area of triangle with base 12 cm and height 7 cm.',
    traditional: ['Compute 12 × 7 = 84, then divide 84 ÷ 2 = 42 cm².'],
    conceptual: ['Reshape half the base (6 cm) into a 6 × 7 rectangle of 42 unit squares.'],
    shortcut: ['Halve the even number first: (12 ÷ 2) × 7 = 6 × 7 = 42 cm².'],
  },
};

const CONCEPT_COMMERCIAL_MATH: TextbookConceptDetail = {
  id: 'tb-commercial-math',
  title: 'Ratios, Percentages, Profit/Loss & Simple Interest',
  topicId: 'ratio-percentage-commercial',
  category: 'commercial-math',
  intro: {
    whatIsIt: 'Commercial mathematics compares quantities using ratios and base-100 percentages to evaluate prices, discounts, and interest.',
    whyStudyIt: 'Every bill, store discount, bank deposit, and speed calculation relies on proportional reasoning.',
    whereUsed: 'Shopping discounts, banking, profit analysis, recipes, and travel speeds.',
    problemSolved: 'Puts unequal quantities onto a standardized 100-part scale for fair comparison.',
  },
  explanation: {
    definitions: [
      { term: 'Cost Price (CP) & Selling Price (SP)', meaning: 'CP is the buying cost; SP is the selling amount. Profit occurs when SP > CP.' },
      { term: 'Simple Interest (SI)', meaning: 'Interest calculated uniformly on the original principal: SI = (P × R × T)/100.' },
    ],
    properties: [
      'Profit % and Loss % are always computed on Cost Price (CP).',
      'Discount % is always computed on Marked Price (MP).',
    ],
    formulaLatex: '\\text{Profit}\\% = \\frac{\\text{SP}-\\text{CP}}{\\text{CP}}\\times 100,\\quad \\text{SI} = \\frac{PRT}{100}',
    derivation: 'Percent scales a fraction a/b to ?/100 by multiplying by 100.',
    classFriendlyNote: '25% off means you pay 75% (three-quarters) of the tag price!',
  },
  interactiveDemo: 'percentage-grid',
  targetLabPage: 'explore',
  solvedExamples: [
    {
      level: 'Basic',
      problem: 'Express 3/4 as a percentage.',
      steps: ['(3/4) × 100 = 75%.'],
      answer: '75%',
    },
    {
      level: 'Intermediate',
      problem: 'An item costing ₹400 is sold for ₹460. Find Profit %.',
      steps: ['Profit = 460 − 400 = ₹60.', 'Profit % = (60 / 400) × 100 = 15%.'],
      answer: '15%',
    },
    {
      level: 'Challenging',
      problem: 'Find the Simple Interest and total Amount on ₹2,000 at 5% p.a. for 3 years.',
      steps: ['SI = (2000 × 5 × 3)/100 = ₹300.', 'Total Amount = 2000 + 300 = ₹2,300.'],
      answer: 'SI = ₹300, Amount = ₹2,300',
    },
  ],
  exercisePractice: [
    {
      setLabel: 'Concept Check Set',
      question: 'A ₹600 shirt is discounted by 20%. Find the sale price.',
      conceptMapped: 'Percentage Discount',
      solutionSteps: ['Discount = 20% of 600 = ₹120', 'Sale price = 600 − 120 = ₹480'],
      answer: '₹480',
      commonMistake: 'Reporting ₹120 (the discount) instead of ₹480 (the sale price).',
      similarQuestion: 'Find sale price of ₹1,000 shoes after 15% discount.',
    },
  ],
  examPrep: {
    importantQuestions: ['Profit/Loss % based on CP', 'Discount on Marked Price', 'Simple Interest vs Amount'],
    frequentlyTested: ['Finding CP when SP and Profit % are given'],
    shortAnswerTip: 'Check whether the question asks for Interest only or Total Amount (P + SI).',
    longAnswerTip: 'List Given (CP, MP, Discount%) clearly before computing.',
    applicationPrompt: 'Compare two store offers: flat ₹150 off vs 20% off on ₹700.',
    hotsPrompt: 'A trader marks up goods by 20% and offers a 10% discount. What is the net profit %?',
  },
  mistakeSimulation: {
    problem: 'Find Profit % if CP = ₹200 and SP = ₹250.',
    faultySteps: [
      'Profit = 250 − 200 = ₹50.',
      'Profit % = (50 / 250) × 100 = 20%.',
    ],
    faultyStepIndex: 1,
    whyWrong: 'Profit % was divided by Selling Price (250) instead of Cost Price (200).',
    correctedStep: 'Profit % = (50 / 200) × 100 = 25%.',
  },
  realWorldScenarios: [
    {
      title: 'Store Clearance Sale',
      scenario: '25% discount on ₹800 reduces the bill by ₹200 to ₹600.',
      mathModel: '800 × (1 − 0.25) = ₹600',
    },
  ],
  compareMethods: {
    problem: 'Find 18% of 50',
    traditional: ['(18 / 100) × 50 = 900 / 100 = 9.'],
    conceptual: ['50 is half of 100, so 18 per 100 means half of 18 = 9.'],
    shortcut: ['Reverse percentages: 18% of 50 = 50% of 18 = 9.'],
  },
};

function buildCurriculumChapters(curriculum: CurriculumBoard): TextbookChapter[] {
  const chapters: TextbookChapter[] = [];
  const prefix = curriculum;
  const tag = curriculum === 'DAV' ? 'DAV Concept-Aligned' : 'NCERT Concept-Aligned';

  const specs: Array<{
    classes: ClassLevel[];
    title: string;
    summary: string;
    concept: TextbookConceptDetail;
  }> = [
    {
      classes: [1, 2, 3, 4, 5],
      title: `${tag}: Number Sense, Place Value & Operations`,
      summary: 'Base-10 place value, regrouping, estimation, and mental arithmetic foundations.',
      concept: CONCEPT_NUMBER_PLACE_VALUE,
    },
    {
      classes: [5, 6, 7, 8],
      title: `${tag}: Integers & Signed Number Operations`,
      summary: 'Number line directionality, additive inverses, and integer multiplication/division.',
      concept: CONCEPT_INTEGERS,
    },
    {
      classes: [6, 7, 8],
      title: `${tag}: Algebraic Expressions & Linear Equations`,
      summary: 'Variables, like/unlike terms, distributive property, and balanced equation solving.',
      concept: CONCEPT_ALGEBRA_EQUATIONS,
    },
    {
      classes: [5, 6, 7, 8],
      title: `${tag}: Triangles, Angle Sums & Pythagoras`,
      summary: 'Triangle classification, 180° parallel proof, exterior angles, and right-triangle squares.',
      concept: CONCEPT_TRIANGLES_180,
    },
    {
      classes: [4, 5, 6, 7, 8],
      title: `${tag}: Mensuration — Area, Surface Area & Volume`,
      summary: '2D grid squares, triangle/circle areas, and 3D cube, cuboid, and cylinder volume.',
      concept: CONCEPT_MENSURATION,
    },
    {
      classes: [5, 6, 7, 8],
      title: `${tag}: Comparing Quantities & Commercial Math`,
      summary: 'Ratios, unitary method, percentages, profit/loss, discounts, and simple interest.',
      concept: CONCEPT_COMMERCIAL_MATH,
    },
  ];

  for (let cls = 1 as ClassLevel; cls <= 8; cls = (cls + 1) as ClassLevel) {
    for (const sp of specs) {
      if (sp.classes.includes(cls)) {
        chapters.push({
          id: `${prefix.toLowerCase()}-c${cls}-${sp.concept.id}`,
          curriculum,
          classLevel: cls,
          chapterTitle: sp.title,
          summary: sp.summary,
          category: sp.concept.category,
          concepts: [sp.concept],
        });
      }
    }
  }

  return chapters;
}

export const DAV_TEXTBOOK_CHAPTERS = buildCurriculumChapters('DAV');
export const NCERT_TEXTBOOK_CHAPTERS = buildCurriculumChapters('NCERT');
