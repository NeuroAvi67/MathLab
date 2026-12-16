export type ClassLevel = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8;

export type CurriculumCategoryId =
  | 'number-system'
  | 'algebra'
  | 'geometry'
  | 'triangles'
  | 'mensuration'
  | 'data-probability'
  | 'commercial-math';

export type CurriculumBoard = 'DAV' | 'NCERT';

export type NavPageId =
  | 'dashboard'
  | 'explore'
  | 'interactive-labs'
  | 'dav-textbooks'
  | 'ncert-textbooks'
  | 'exam-questions'
  | 'exam-centre'
  | 'algebra-lab'
  | 'geometry-lab'
  | 'triangle-explorer'
  | 'graphing-lab'
  | 'mensuration-lab'
  | 'shortcut-lab'
  | 'practice-arena'
  | 'progress'
  | 'settings';

export type ExplanationLevel = 'simple' | 'visual' | 'deep';

export type LearningMode7 =
  | 'manipulation'
  | 'what-if'
  | 'visual-proof'
  | 'challenge'
  | 'mistake-sim'
  | 'real-world'
  | 'compare-methods';

export interface SolutionExplainerData {
  given: string;
  finding: string;
  concept: string;
  steps: Array<{
    expression: string;
    why: string;
  }>;
  commonMistakes: string[];
  visualSummary: string;
  fasterMethod?: string;
  similarQuestion: {
    prompt: string;
    answer: string;
  };
  levels: {
    simple: string;
    visual: string;
    deep: string;
  };
}

export type InteractiveDemoType =
  | 'number-line-integers'
  | 'fraction-slicer'
  | 'factors-primes'
  | 'algebra-tiles'
  | 'balance-equation'
  | 'angle-protractor'
  | 'triangle-180-proof'
  | 'mensuration-area'
  | 'data-mean-balance'
  | 'ratio-mixer'
  | 'percentage-grid';

export interface CurriculumConcept {
  id: string;
  title: string;
  category: CurriculumCategoryId;
  classes: ClassLevel[];
  summary: string;
  intuition: string;
  formulaLatex?: string;
  whyItWorks: string;
  interactiveDemo: InteractiveDemoType;
  targetLabPage: NavPageId;
  searchKeywords: string[];
  examples: Array<{
    problem: string;
    solution: string;
    latex?: string;
  }>;
  explainer: SolutionExplainerData;
}

export type QuestionType =
  | 'numerical'
  | 'algebraic'
  | 'multiple-choice'
  | 'fill-blank'
  | 'match-concepts'
  | 'drag-order'
  | 'geometry-construct';

export type DifficultyLevel = 'foundation' | 'intermediate' | 'challenge';

export interface MistakeRuleContext {
  kind:
    | 'distributive'
    | 'like-terms'
    | 'linear-equation'
    | 'integer-ops'
    | 'bodmas'
    | 'fraction-add'
    | 'triangle-area'
    | 'triangle-angles'
    | 'circle-measure'
    | 'unit-conversion'
    | 'percentage'
    | 'ratio'
    | 'exponent';
  params: Record<string, number | string>;
}

export interface PracticeQuestion {
  id: string;
  topicId: string;
  category: CurriculumCategoryId;
  classLevel: ClassLevel;
  difficulty: DifficultyLevel;
  type: QuestionType;
  prompt: string;
  latex?: string;
  expectedAnswer: string;
  acceptableAnswers?: string[];
  options?: string[];
  matchPairs?: Array<{ left: string; right: string }>;
  dragItems?: string[];
  geometryTarget?: {
    targetType: 'right-triangle' | 'equilateral-triangle' | 'obtuse-triangle' | 'isosceles-triangle';
    minArea?: number;
  };
  hints: string[];
  mistakeContext?: MistakeRuleContext;
  explainer: SolutionExplainerData;
}

export interface MistakeDiagnosis {
  isCorrect: boolean;
  ambiguousWorkingNeeded?: boolean;
  errorCategory?:
    | 'distributive-property'
    | 'unlike-terms'
    | 'sign-error'
    | 'order-of-operations'
    | 'fraction-denominator'
    | 'geometry-formula'
    | 'unit-conversion'
    | 'calculation-error'
    | 'conceptual-error'
    | 'ambiguous';
  headline: string;
  explanation: string;
  correctTransformation?: string[];
  visualTip?: string;
}

export interface ShortcutItem {
  id: string;
  title: string;
  category: 'multiplication' | 'mental-arithmetic' | 'percentage' | 'fractions' | 'divisibility' | 'squares' | 'algebra' | 'estimation' | 'geometry';
  classRange: string;
  theTrick: string;
  whyItWorks: string;
  formulaLatex: string;
  whenToUse: string;
  whenNotToUse: string;
  workedExample: {
    problem: string;
    steps: string[];
    answer: string;
  };
  challenge: {
    prompt: string;
    expectedAnswer: string;
    hint: string;
  };
}

export interface TopicStat {
  attempted: number;
  correct: number;
  lastPracticedAt: number;
}

export interface MistakeLogEntry {
  id: string;
  timestamp: number;
  topicId: string;
  category: CurriculumCategoryId;
  errorCategory: string;
  questionPrompt: string;
  studentAnswer: string;
  diagnosis: string;
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
  xpBonus: number;
  unlockedAt?: number;
}

export type ExamQuestionFormat =
  | 'very-short'
  | 'short-answer'
  | 'long-answer'
  | 'mcq'
  | 'fill-blank'
  | 'true-false'
  | 'assertion-reason'
  | 'case-based'
  | 'competency-based'
  | 'application-based'
  | 'hots'
  | 'diagram-based'
  | 'word-problem'
  | 'formula-based';

export type QuestionSourceType =
  | 'generated-exam-style'
  | 'frequently-practiced'
  | 'user-supplied-paper'
  | 'user-supplied-textbook';

export interface MarkingStep {
  step: string;
  marks: number;
}

export interface ExamQuestion {
  id: string;
  classLevel: ClassLevel;
  curriculum: CurriculumBoard | 'Both';
  textbook: string;
  chapter: string;
  topic: string;
  category: CurriculumCategoryId;
  exerciseRef: string;
  statement: string;
  latex?: string;
  format: ExamQuestionFormat;
  difficulty: DifficultyLevel;
  marks: number;
  expectedAnswerFormat: string;
  correctAnswer: string;
  acceptableAnswers?: string[];
  options?: string[];
  steps: string[];
  markingScheme: MarkingStep[];
  rubricKeywords?: string[];
  commonMistakes: string[];
  alternativeMethod?: string;
  sourceClassification: QuestionSourceType;
  templateId?: string;
  mistakeContext?: MistakeRuleContext;
  requiresManualReview?: boolean;
  diagramSvg?: 'right-triangle' | 'parallel-transversal' | 'circle-sector' | 'rectangle-split';
}

export type ExamPresetMode =
  | 'chapter-test'
  | 'unit-test'
  | 'half-yearly'
  | 'annual'
  | 'custom'
  | 'weakness'
  | 'surprise';

export interface ExamConfig {
  mode: ExamPresetMode;
  classLevel: ClassLevel;
  curriculum: CurriculumBoard;
  chapters: string[];
  totalMarksTarget: number;
  durationMinutes: number;
  difficulty: DifficultyLevel | 'mixed';
  questionCount: number;
  formats: ExamQuestionFormat[];
}

export interface ExamQuestionAttempt {
  questionId: string;
  visited: boolean;
  markedForReview: boolean;
  savedAnswer: string;
  working: string;
}

export interface ExamQuestionResult {
  question: ExamQuestion;
  studentAnswer: string;
  studentWorking: string;
  marksAwarded: number;
  maxMarks: number;
  status: 'correct' | 'partial' | 'incorrect' | 'unattempted' | 'manual-review';
  evaluationNote: string;
  mistakeCategory?: string;
  manualOverrideMarks?: number;
}

export interface ExamWeaknessInsight {
  category: CurriculumCategoryId;
  chapter: string;
  accuracyPct: number;
  mainWeakness: string;
  secondaryWeakness?: string;
  recommendation: string;
  targetLabPage: NavPageId;
}

export interface ExamEvaluationReport {
  id: string;
  timestamp: number;
  config: ExamConfig;
  totalMarks: number;
  marksObtained: number;
  percentage: number;
  correctCount: number;
  incorrectCount: number;
  unattemptedCount: number;
  manualReviewCount: number;
  timeTakenSeconds: number;
  questionResults: ExamQuestionResult[];
  chapterAccuracy: Array<{ chapter: string; accuracy: number; obtained: number; max: number }>;
  mistakeBreakdown: {
    conceptual: number;
    calculation: number;
    repeatedPatterns: Record<string, number>;
  };
  recommendations: ExamWeaknessInsight[];
}

export interface TextbookConceptDetail {
  id: string;
  title: string;
  topicId: string;
  category: CurriculumCategoryId;
  intro: {
    whatIsIt: string;
    whyStudyIt: string;
    whereUsed: string;
    problemSolved: string;
  };
  explanation: {
    definitions: Array<{ term: string; meaning: string }>;
    properties: string[];
    formulaLatex?: string;
    derivation: string;
    classFriendlyNote: string;
  };
  interactiveDemo: InteractiveDemoType;
  targetLabPage: NavPageId;
  solvedExamples: Array<{
    level: 'Basic' | 'Intermediate' | 'Challenging';
    problem: string;
    latex?: string;
    steps: string[];
    answer: string;
    alternativeMethod?: string;
  }>;
  exercisePractice: Array<{
    setLabel: string;
    question: string;
    conceptMapped: string;
    solutionSteps: string[];
    answer: string;
    commonMistake: string;
    similarQuestion: string;
  }>;
  examPrep: {
    importantQuestions: string[];
    frequentlyTested: string[];
    shortAnswerTip: string;
    longAnswerTip: string;
    applicationPrompt: string;
    hotsPrompt: string;
  };
  mistakeSimulation: {
    problem: string;
    faultySteps: string[];
    faultyStepIndex: number;
    whyWrong: string;
    correctedStep: string;
  };
  realWorldScenarios: Array<{
    title: string;
    scenario: string;
    mathModel: string;
  }>;
  compareMethods: {
    problem: string;
    traditional: string[];
    conceptual: string[];
    shortcut: string[];
  };
}

export interface TextbookChapter {
  id: string;
  curriculum: CurriculumBoard;
  classLevel: ClassLevel;
  chapterTitle: string;
  summary: string;
  category: CurriculumCategoryId;
  concepts: TextbookConceptDetail[];
}

export interface UserImportedMaterial {
  id: string;
  title: string;
  curriculum: CurriculumBoard;
  classLevel: ClassLevel;
  chapter: string;
  exercise: string;
  fileType: 'pdf' | 'image' | 'manual';
  extractedText: string;
  verifiedText: string;
  verifiedByStudent: boolean;
  imageDataUrl?: string;
  createdAt: number;
  convertedQuestions: Array<{
    statement: string;
    answer: string;
    marks: number;
  }>;
}

export interface ExamAttemptSummary {
  id: string;
  timestamp: number;
  curriculum: CurriculumBoard;
  classLevel: ClassLevel;
  mode: ExamPresetMode;
  marksObtained: number;
  totalMarks: number;
  percentage: number;
  timeTakenSeconds: number;
  avgSecondsPerQuestion: number;
}

export interface UserProgressState {
  selectedClass: ClassLevel;
  xp: number;
  streakDays: number;
  lastActiveDate: string;
  dailyChallengeCompletedDate: string | null;
  exploredConceptIds: string[];
  topicStats: Record<string, TopicStat>;
  mistakeLog: MistakeLogEntry[];
  mistakeCounts: Record<string, number>;
  achievements: Record<string, number>;
  completedShortcutIds: string[];
  totalQuestionsAnswered: number;
  totalCorrect: number;
  examHistory: ExamAttemptSummary[];
  recentExamQuestionIds: string[];
}

// --- COMPLETE DAV + NCERT TEXTBOOK & SOLUTION SYSTEM TYPES ---

export type TutorModeId =
  | 'simple'
  | 'visual'
  | 'deep'
  | 'examination'
  | 'alternative'
  | 'example';

export type StepVisualKind =
  | 'balance-scale'
  | 'number-line'
  | 'area-grid'
  | 'triangle-proof'
  | 'fraction-bar';

export interface SolutionStepDetail {
  stepNumber: number;
  expression: string;
  operationSummary: string;
  why: string;
  ruleUsed: string;
  visualKind?: StepVisualKind;
  visualParams?: Record<string, number | string>;
}

export interface SolutionVerificationSpec {
  kind:
    | 'equation-root'
    | 'expression-equiv'
    | 'numeric'
    | 'triangle-angles'
    | 'fraction'
    | 'pythagoras';
  expressionToCheck?: string;
  expectedNumeric?: number;
  equationLhs?: string;
  equationRhs?: string;
  variable?: string;
  rootValue?: number;
  angles?: number[];
  sides?: [number, number, number];
}

export interface TextbookExerciseQuestion {
  id: string;
  questionNumber: string;
  exerciseNumber: string;
  exerciseTitle: string;
  originalQuestion: string;
  latex?: string;
  given: string;
  toFindOrProve: string;
  relevantConcept: string;
  requiredFormula: string;
  formulaLatex?: string;
  formulaExplanation: string;
  steps: SolutionStepDetail[];
  finalAnswer: string;
  units: string;
  acceptableAnswers?: string[];
  alternativeMethod?: {
    title: string;
    steps: string[];
    answer: string;
  };
  fullMarksSolution: {
    conciseExamSteps: string[];
    concludingStatement: string;
    diagramHint?: 'right-triangle' | 'balance-scale' | 'triangle-angles' | 'rectangle-split';
    suggestedMarkingScheme: MarkingStep[];
    markingNote: string;
    commonMistakesToAvoid: string[];
  };
  tutorModes: {
    simple: string;
    visual: string;
    deep: string;
    examination: string;
    similarExample: {
      problem: string;
      steps: string[];
      answer: string;
    };
  };
  verificationSpec: SolutionVerificationSpec;
  mistakeContext?: MistakeRuleContext;
  sourceAttribution: string;
  relatedPractice: {
    easier: { prompt: string; answer: string; hint: string };
    similar: { prompt: string; answer: string; hint: string };
    challenge: { prompt: string; answer: string; hint: string };
  };
}

export interface TextbookExerciseGroup {
  id: string;
  exerciseNumber: string;
  title: string;
  topicCovered: string;
  questions: TextbookExerciseQuestion[];
}

export interface FullChapterRecord {
  id: string;
  curriculum: CurriculumBoard;
  classLevel: ClassLevel;
  chapterNumber: number;
  chapterTitle: string;
  bookTitle: string;
  editionInfo: string;
  coverageNote: string;
  category: CurriculumCategoryId;
  targetLabPage: NavPageId;
  topicsAndSubtopics: string[];
  definitions: Array<{ term: string; meaning: string }>;
  properties: string[];
  activities: string[];
  exercises: TextbookExerciseGroup[];
  conceptDetail: TextbookConceptDetail;
}

export interface TutorMessage {
  id: string;
  role: 'student' | 'tutor';
  mode: TutorModeId;
  stepNumber?: number;
  text: string;
  source: 'gemini-ai' | 'deterministic-engine' | 'error';
  timestamp: number;
}

export interface StudentTextbookProgress {
  completedQuestionIds: string[];
  completedChapterIds: string[];
  bookmarkedQuestionIds: string[];
  revisionMarkedQuestionIds: string[];
  understoodConceptIds: string[];
  repeatedIncorrectCounts: Record<string, number>;
  personalNotes: Record<string, string>;
  tutorThreads: Record<string, TutorMessage[]>;
}

