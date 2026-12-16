import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Eye,
  Flag,
  HelpCircle,
  Lightbulb,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SolutionStepDetail,
  StudentTextbookProgress,
  TextbookExerciseQuestion,
} from '../math/types';
import {
  analyzeStudentWorkingSteps,
  verifyTextbookSolution,
  WorkingAnalysisResult,
} from '../math/solutionVerifier';
import { MathTex } from './MathTex';

interface QuestionSolutionViewProps {
  question: TextbookExerciseQuestion;
  progress: StudentTextbookProgress;
  activeStepNumber: number | null;
  compactSplitLayout?: boolean;
  onAskStep: (step: SolutionStepDetail | null) => void;
  onToggleBookmark: (qId: string) => void;
  onToggleRevision: (qId: string) => void;
  onToggleCompleted: (qId: string) => void;
  onToggleConceptUnderstood: (conceptId: string) => void;
  onSaveNote: (qId: string, note: string) => void;
  onRecordMistake: (qId: string) => void;
}

const ExamDiagramPreview: React.FC<{
  hint?: 'right-triangle' | 'balance-scale' | 'triangle-angles' | 'rectangle-split';
}> = ({ hint }) => {
  if (!hint) return null;
  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 text-xs">
      <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-1.5">
        Suggested Answer-Sheet Rough Diagram
      </div>
      {hint === 'right-triangle' && (
        <svg viewBox="0 0 220 100" className="w-44 h-20">
          <polygon points="30,85 160,85 30,20" fill="none" stroke="#3B82F6" strokeWidth="2" />
          <rect x="30" y="73" width="12" height="12" fill="none" stroke="#64748B" strokeWidth="1.5" />
          <text x="88" y="96" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">Base</text>
          <text x="6" y="55" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">h</text>
          <text x="105" y="48" className="fill-blue-600 dark:fill-cyan-300 text-[10px] font-mono">Hypotenuse (c)</text>
        </svg>
      )}
      {hint === 'triangle-angles' && (
        <svg viewBox="0 0 220 95" className="w-44 h-20">
          <polygon points="30,82 190,82 115,18" fill="none" stroke="#3B82F6" strokeWidth="2" />
          <text x="48" y="76" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">∠A</text>
          <text x="160" y="76" className="fill-slate-600 dark:fill-slate-300 text-[10px] font-mono">∠B</text>
          <text x="108" y="34" className="fill-blue-600 dark:fill-cyan-300 text-[10px] font-mono">∠C</text>
        </svg>
      )}
      {hint === 'balance-scale' && (
        <div className="font-mono text-[11px] text-slate-700 dark:text-slate-300">
          [ Left-Hand Side (LHS) ]  ===  [ Right-Hand Side (RHS) ]
        </div>
      )}
      {hint === 'rectangle-split' && (
        <svg viewBox="0 0 220 75" className="w-44 h-16">
          <rect x="20" y="15" width="110" height="45" fill="none" stroke="#3B82F6" strokeWidth="2" />
          <rect x="130" y="15" width="70" height="45" fill="none" stroke="#7C3AED" strokeWidth="2" />
          <text x="68" y="42" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono">2x</text>
          <text x="160" y="42" className="fill-slate-700 dark:fill-slate-200 text-[10px] font-mono">6</text>
        </svg>
      )}
    </div>
  );
};

export const QuestionSolutionView: React.FC<QuestionSolutionViewProps> = ({
  question,
  progress,
  activeStepNumber,
  compactSplitLayout = false,
  onAskStep,
  onToggleBookmark,
  onToggleRevision,
  onToggleCompleted,
  onToggleConceptUnderstood,
  onSaveNote,
  onRecordMistake,
}) => {
  const [solutionMode, setSolutionMode] = useState<'learning' | 'full-marks' | 'mistakes'>('learning');
  const [showSolutionBody, setShowSolutionBody] = useState(true);
  const [showFormulaWhy, setShowFormulaWhy] = useState(false);
  const [showAltMethod, setShowAltMethod] = useState(false);

  // Personalized Mistake Analysis state
  const [workingInput, setWorkingInput] = useState('');
  const [finalAnsInput, setFinalAnsInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState<WorkingAnalysisResult | null>(null);

  // Related Practice hidden-answer state
  const [relatedInputs, setRelatedInputs] = useState<Record<string, string>>({});
  const [relatedRevealed, setRelatedRevealed] = useState<Record<string, boolean>>({});
  const [relatedChecked, setRelatedChecked] = useState<Record<string, boolean | null>>({});

  // Reset per-question ephemeral inputs when changing question
  useEffect(() => {
    setWorkingInput('');
    setFinalAnsInput('');
    setAnalysisResult(null);
    setRelatedInputs({});
    setRelatedRevealed({});
    setRelatedChecked({});
    setShowFormulaWhy(false);
    setShowAltMethod(false);
  }, [question.id]);

  const verification = useMemo(() => verifyTextbookSolution(question), [question]);
  const isBookmarked = progress.bookmarkedQuestionIds.includes(question.id);
  const isRevision = progress.revisionMarkedQuestionIds.includes(question.id);
  const isCompleted = progress.completedQuestionIds.includes(question.id);
  const isConceptUnderstood = progress.understoodConceptIds.includes(question.relevantConcept);
  const incorrectCount = progress.repeatedIncorrectCounts[question.id] ?? 0;
  const noteValue = progress.personalNotes[question.id] ?? '';

  const handleAnalyzeWorking = (e: React.FormEvent) => {
    e.preventDefault();
    const res = analyzeStudentWorkingSteps({
      workingText: workingInput,
      finalAnswer: finalAnsInput,
      question,
    });
    setAnalysisResult(res);
    if (res.status === 'mistake-found') {
      onRecordMistake(question.id);
    }
  };

  const checkRelated = (key: 'easier' | 'similar' | 'challenge', expected: string) => {
    const val = (relatedInputs[key] ?? '').trim().toLowerCase().replace(/\s+/g, '');
    const exp = expected.trim().toLowerCase().replace(/\s+/g, '');
    setRelatedChecked((prev) => ({ ...prev, [key]: val === exp }));
  };

  const totalSuggestedMarks = question.fullMarksSolution.suggestedMarkingScheme.reduce(
    (s, m) => s + m.marks,
    0
  );

  return (
    <div className="space-y-5">
      {/* Original Question Header Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
              {question.sourceAttribution} · {question.questionNumber}
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 leading-snug">
              {question.originalQuestion}
            </h2>
            {question.latex && (
              <div className="pt-1 text-blue-700 dark:text-cyan-200">
                <MathTex latex={question.latex} />
              </div>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={() => onToggleBookmark(question.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isBookmarked
                  ? 'border-amber-500 bg-amber-50 dark:bg-amber-950/30 text-amber-700 dark:text-amber-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              <Bookmark className="w-3.5 h-3.5" />
              {isBookmarked ? 'Bookmarked' : 'Bookmark'}
            </button>
            <button
              type="button"
              onClick={() => onToggleRevision(question.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isRevision
                  ? 'border-violet-500 bg-violet-50 dark:bg-violet-950/30 text-violet-700 dark:text-violet-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              <Flag className="w-3.5 h-3.5" />
              {isRevision ? 'Marked for Revision' : 'Revision Flag'}
            </button>
            <button
              type="button"
              onClick={() => onToggleCompleted(question.id)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                isCompleted
                  ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                  : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:border-slate-400'
              }`}
            >
              <CheckCircle2 className="w-3.5 h-3.5" />
              {isCompleted ? 'Completed' : 'Mark Complete'}
            </button>
            <button
              type="button"
              onClick={() => onAskStep(null)}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              ASK Tutor
            </button>
          </div>
        </div>

        {/* Deterministic Verification Status Line */}
        <div
          className={`flex flex-wrap items-center justify-between gap-2 px-3 py-2 rounded-lg border text-xs ${
            verification.verified
              ? 'border-emerald-500/35 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300'
              : 'border-amber-500/35 bg-amber-50 dark:bg-amber-950/20 text-amber-800 dark:text-amber-300'
          }`}
        >
          <span className="inline-flex items-center gap-1.5 font-medium">
            <ShieldCheck className="w-4 h-4 shrink-0" />
            {verification.verified ? 'Deterministically Verified Solution' : 'Verification Review Needed'} · {verification.methodUsed}
          </span>
          <span className="font-mono text-[11px]">{verification.verificationProof}</span>
        </div>

        {/* 10-Part Metadata Grid: Given, To Find, Concept, Formula */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
            <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
              2. Given Information
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">{question.given}</p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
            <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
              3. What to Calculate / Prove
            </div>
            <p className="text-slate-600 dark:text-slate-400 leading-relaxed">
              {question.toFindOrProve}
            </p>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 flex items-start justify-between gap-2">
            <div>
              <div className="font-semibold text-slate-700 dark:text-slate-300 mb-1">
                4. Relevant Mathematical Concept
              </div>
              <p className="text-slate-700 dark:text-slate-200">{question.relevantConcept}</p>
            </div>
            <button
              type="button"
              onClick={() => onToggleConceptUnderstood(question.relevantConcept)}
              className={`px-2 py-1 rounded border text-[11px] font-medium whitespace-nowrap shrink-0 ${
                isConceptUnderstood
                  ? 'border-emerald-500 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/30'
                  : 'border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300'
              }`}
            >
              {isConceptUnderstood ? 'Understood' : 'Mark Understood'}
            </button>
          </div>
          <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <div className="font-semibold text-slate-700 dark:text-slate-300">
                5. Required Formula / Rule
              </div>
              <button
                type="button"
                onClick={() => setShowFormulaWhy((v) => !v)}
                className="text-[11px] font-medium text-blue-600 dark:text-cyan-300 hover:underline whitespace-nowrap shrink-0"
              >
                {showFormulaWhy ? 'Hide Why Formula Works' : 'Explain Formula'}
              </button>
            </div>
            <div className="font-mono text-slate-900 dark:text-slate-100">
              {question.formulaLatex ? (
                <MathTex latex={question.formulaLatex} />
              ) : (
                question.requiredFormula
              )}
            </div>
            {showFormulaWhy && (
              <p className="text-[11px] text-slate-600 dark:text-slate-300 pt-1 border-t border-slate-200 dark:border-slate-800">
                {question.formulaExplanation}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Solution Mode Switcher + Expandable Solution Body */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 p-1 rounded-lg bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800">
            <button
              type="button"
              onClick={() => setSolutionMode('learning')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                solutionMode === 'learning'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              A. Detailed Learning Solution
            </button>
            <button
              type="button"
              onClick={() => setSolutionMode('full-marks')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                solutionMode === 'full-marks'
                  ? 'bg-emerald-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              B. Full-Marks Exam Solution
            </button>
            <button
              type="button"
              onClick={() => setSolutionMode('mistakes')}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                solutionMode === 'mistakes'
                  ? 'bg-amber-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              C. Common Mistakes
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSolutionBody((v) => !v)}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 whitespace-nowrap shrink-0"
          >
            {showSolutionBody ? (
              <>
                <ChevronUp className="w-4 h-4" /> Collapse Solution
              </>
            ) : (
              <>
                <ChevronDown className="w-4 h-4" /> Expand Solution
              </>
            )}
          </button>
        </div>

        {showSolutionBody && solutionMode === 'learning' && (
          <div className="space-y-4">
            <div className="text-xs text-slate-500 dark:text-slate-400">
              6 &amp; 7. Click <strong>ASK</strong> beside any step to understand why that exact transformation works.
            </div>
            <div className="space-y-2.5">
              {question.steps.map((step) => {
                const focused = activeStepNumber === step.stepNumber;
                return (
                  <div
                    key={step.stepNumber}
                    className={`rounded-xl border p-3.5 transition-colors ${
                      focused
                        ? 'border-blue-500 bg-blue-50/70 dark:bg-blue-950/25'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14]'
                    }`}
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 text-xs">
                          <span className="font-mono font-semibold text-blue-600 dark:text-cyan-300">
                            Step {step.stepNumber}
                          </span>
                          <span className="text-[11px] text-slate-500 dark:text-slate-400">
                            · {step.ruleUsed}
                          </span>
                        </div>
                        <div className="font-mono text-sm font-bold text-slate-900 dark:text-slate-100">
                          {step.expression}
                        </div>
                        <div className="text-xs text-slate-700 dark:text-slate-300">
                          <strong>Operation:</strong> {step.operationSummary}
                        </div>
                        <div className="text-xs text-slate-600 dark:text-slate-400">
                          <strong>Why:</strong> {step.why}
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAskStep(step)}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border border-blue-500/40 bg-white dark:bg-[#0D1424] hover:bg-blue-600 hover:text-white text-xs font-semibold text-blue-700 dark:text-cyan-300 transition-colors whitespace-nowrap shrink-0"
                      >
                        <HelpCircle className="w-3.5 h-3.5" />
                        ASK Step {step.stepNumber}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* 8 & 9. Final Answer + Units */}
            <div className="rounded-xl border border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/20 p-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="text-xs font-medium text-emerald-700 dark:text-emerald-300">
                  8 &amp; 9. Final Verified Answer &amp; Units
                </div>
                <div className="text-lg font-bold font-mono text-slate-900 dark:text-slate-100 tabular-nums mt-0.5">
                  {question.finalAnswer} {question.units || '(dimensionless value)'}
                </div>
              </div>
              {question.alternativeMethod && (
                <button
                  type="button"
                  onClick={() => setShowAltMethod((v) => !v)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-emerald-500/40 bg-white dark:bg-[#0D1424] text-xs font-medium text-emerald-700 dark:text-emerald-300 whitespace-nowrap shrink-0"
                >
                  <Lightbulb className="w-3.5 h-3.5" />
                  {showAltMethod ? 'Hide Alternative Method' : '10. Alternative Method'}
                </button>
              )}
            </div>

            {showAltMethod && question.alternativeMethod && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2 text-xs">
                <div className="font-semibold text-slate-900 dark:text-slate-100">
                  Alternative Solving Method: {question.alternativeMethod.title}
                </div>
                <ol className="list-decimal list-inside space-y-1 text-slate-700 dark:text-slate-300">
                  {question.alternativeMethod.steps.map((st, idx) => (
                    <li key={idx}>{st}</li>
                  ))}
                </ol>
                <div className="font-mono font-semibold text-emerald-600 dark:text-emerald-400">
                  Result: {question.alternativeMethod.answer}
                </div>
              </div>
            )}
          </div>
        )}

        {showSolutionBody && solutionMode === 'full-marks' && (
          <div className="space-y-4">
            <div className="rounded-xl border border-emerald-500/40 bg-slate-50 dark:bg-[#070B14] p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                  Concise Examination-Ready Answer Sheet Format
                </span>
                <span className="text-[11px] font-mono text-slate-500 dark:text-slate-400">
                  Suggested Rubric Total: {totalSuggestedMarks} Marks
                </span>
              </div>

              <ExamDiagramPreview hint={question.fullMarksSolution.diagramHint} />

              <div className="font-mono text-xs sm:text-sm space-y-1.5 text-slate-900 dark:text-slate-100 bg-white dark:bg-[#0D1424] rounded-lg border border-slate-200 dark:border-slate-800 p-4">
                {question.fullMarksSolution.conciseExamSteps.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
                <div className="pt-2 font-sans font-semibold text-emerald-700 dark:text-emerald-300">
                  {question.fullMarksSolution.concludingStatement}
                </div>
              </div>
            </div>

            {/* Suggested Marking Scheme */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2.5">
              <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                Suggested Step-Wise Marking Scheme
              </div>
              <div className="divide-y divide-slate-200 dark:divide-slate-800">
                {question.fullMarksSolution.suggestedMarkingScheme.map((ms, idx) => (
                  <div key={idx} className="py-2 flex items-center justify-between text-xs">
                    <span className="text-slate-700 dark:text-slate-300">{ms.step}</span>
                    <span className="font-mono font-semibold text-blue-600 dark:text-cyan-300 tabular-nums">
                      {ms.marks} mark{ms.marks === 1 ? '' : 's'}
                    </span>
                  </div>
                ))}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Note: {question.fullMarksSolution.markingNote} Suggested marking schemes help you structure clean reasoning and complete steps; official school/board rubrics are determined by your teacher or examination board.
              </p>
            </div>
          </div>
        )}

        {showSolutionBody && solutionMode === 'mistakes' && (
          <div className="rounded-xl border border-amber-500/40 bg-amber-50/70 dark:bg-amber-950/20 p-4 space-y-2.5">
            <div className="flex items-center gap-2 text-xs font-semibold text-amber-800 dark:text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              Common Mistakes That May Lose Marks
            </div>
            <ul className="list-disc list-inside space-y-1.5 text-xs text-slate-800 dark:text-slate-200">
              {question.fullMarksSolution.commonMistakesToAvoid.map((m, i) => (
                <li key={i}>{m}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      {/* Personalized Mistake Analysis (Step-by-Step Working Checker) */}
      <form
        onSubmit={handleAnalyzeWorking}
        className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3.5"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              Personalized Working &amp; Mistake Analyzer
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Submit your intermediate steps (one per line) and final answer to locate the exact step where reasoning diverged.
            </p>
          </div>
          {incorrectCount > 0 && (
            <span className="text-[11px] font-mono text-amber-600 dark:text-amber-300">
              Past mistakes logged: {incorrectCount}
            </span>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="md:col-span-2">
            <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
              Your Step-by-Step Working (one line per step)
            </label>
            <textarea
              rows={3}
              value={workingInput}
              onChange={(e) => setWorkingInput(e.target.value)}
              placeholder={'Example:\n2x + 6 = 14\n2x = 14 + 6\n2x = 20'}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>
          <div className="flex flex-col justify-between gap-2">
            <div>
              <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                Your Final Answer
              </label>
              <input
                type="text"
                value={finalAnsInput}
                onChange={(e) => setFinalAnsInput(e.target.value)}
                placeholder={`e.g., ${question.finalAnswer}`}
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 font-mono text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </div>
            <button
              type="submit"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap"
            >
              <Sparkles className="w-3.5 h-3.5" /> Analyze My Steps
            </button>
          </div>
        </div>

        {analysisResult && (
          <div
            className={`rounded-xl border p-4 space-y-2 text-xs ${
              analysisResult.status === 'correct'
                ? 'border-emerald-500/40 bg-emerald-50 dark:bg-emerald-950/20 text-slate-900 dark:text-slate-100'
                : analysisResult.status === 'needs-working'
                  ? 'border-amber-500/40 bg-amber-50 dark:bg-amber-950/20 text-slate-900 dark:text-slate-100'
                  : 'border-rose-500/40 bg-rose-50 dark:bg-rose-950/20 text-slate-900 dark:text-slate-100'
            }`}
          >
            <div className="font-bold text-sm">{analysisResult.headline}</div>
            {analysisResult.firstIncorrectLineText && (
              <div className="font-mono bg-white/80 dark:bg-[#070B14] border border-rose-500/30 rounded px-2.5 py-1.5">
                First divergent line (Step {(analysisResult.firstIncorrectLineIndex ?? 0) + 1}):{' '}
                <strong>{analysisResult.firstIncorrectLineText}</strong>
              </div>
            )}
            <div>
              <strong>Rule Misunderstood:</strong> {analysisResult.ruleMisunderstood}
            </div>
            <div>
              <strong>Why it occurred:</strong> {analysisResult.whyWrong}
            </div>
            <div>
              <strong>Exact Correction:</strong> {analysisResult.correction}
            </div>
            <div className="text-blue-700 dark:text-cyan-300 font-medium">
              Concept to Revise: {analysisResult.conceptToRevise}
            </div>
          </div>
        )}
      </form>

      {/* Related Practice Questions (Answers hidden until checked/revealed) */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
        <div>
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Related Practice Questions (Try Yourself First)
          </h3>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Answers stay hidden until you check your attempt or click Reveal.
          </p>
        </div>

        <div
          className={`grid grid-cols-1 gap-3 ${
            compactSplitLayout ? 'sm:grid-cols-2' : 'md:grid-cols-3'
          }`}
        >
          {(['easier', 'similar', 'challenge'] as const).map((tier) => {
            const item = question.relatedPractice[tier];
            const label =
              tier === 'easier' ? 'Easier Warm-Up' : tier === 'similar' ? 'Similar Question' : 'Challenge';
            const verdict = relatedChecked[tier];
            const revealed = Boolean(relatedRevealed[tier]);
            return (
              <div
                key={tier}
                className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5 space-y-2.5 text-xs flex flex-col justify-between"
              >
                <div className="space-y-1">
                  <div className="text-[11px] font-semibold text-blue-600 dark:text-cyan-300">
                    {label}
                  </div>
                  <div className="font-medium text-slate-900 dark:text-slate-100">
                    {item.prompt}
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex gap-1.5">
                    <input
                      type="text"
                      value={relatedInputs[tier] ?? ''}
                      onChange={(e) =>
                        setRelatedInputs((prev) => ({ ...prev, [tier]: e.target.value }))
                      }
                      placeholder="Your answer"
                      className="flex-1 min-w-0 px-2.5 py-1.5 rounded border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] font-mono text-xs text-slate-900 dark:text-slate-100"
                    />
                    <button
                      type="button"
                      onClick={() => checkRelated(tier, item.answer)}
                      className="px-2.5 py-1.5 rounded bg-blue-600 hover:bg-blue-500 text-white font-semibold text-[11px] whitespace-nowrap shrink-0"
                    >
                      Check
                    </button>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-500 dark:text-slate-400">
                      {verdict === true
                        ? 'Correct!'
                        : verdict === false
                          ? `Hint: ${item.hint}`
                          : 'Try solving before revealing'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setRelatedRevealed((prev) => ({ ...prev, [tier]: !prev[tier] }))
                      }
                      className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-300 hover:underline whitespace-nowrap shrink-0"
                    >
                      <Eye className="w-3 h-3" /> {revealed ? item.answer : 'Reveal'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Personal Notes per Question */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-2">
        <label className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
          Personal Revision Notes (Saved Automatically)
        </label>
        <textarea
          rows={2}
          value={noteValue}
          onChange={(e) => onSaveNote(question.id, e.target.value)}
          placeholder="Write your own formula memory cue or reminder for this problem..."
          className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
        />
      </div>
    </div>
  );
};
