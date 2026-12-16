import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Clock,
  HelpCircle,
  RefreshCw,
  Shuffle,
} from 'lucide-react';
import { PRACTICE_BANK, generateDynamicQuestion } from '../data/practiceBank';
import { diagnoseAnswer } from '../math/mistakeDetector';
import { clamp, computeTriangleMetrics, Point2D } from '../math/geometry';
import {
  CurriculumCategoryId,
  DifficultyLevel,
  MistakeDiagnosis,
  PracticeQuestion,
} from '../math/types';
import { MathTex } from '../components/MathTex';
import { SolutionExplainer } from '../components/SolutionExplainer';

interface PracticeArenaPageProps {
  onRecordAttempt: (params: {
    topicId: string;
    category: CurriculumCategoryId;
    isCorrect: boolean;
    xpEarned: number;
    isDailyChallenge?: boolean;
    mistake?: {
      topicId: string;
      category: CurriculumCategoryId;
      errorCategory: string;
      questionPrompt: string;
      studentAnswer: string;
      diagnosis: string;
    };
  }) => void;
  startDailyFlag?: boolean;
}

export const PracticeArenaPage: React.FC<PracticeArenaPageProps> = ({
  onRecordAttempt,
  startDailyFlag,
}) => {
  const [categoryFilter, setCategoryFilter] = useState<CurriculumCategoryId | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [timedMode, setTimedMode] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(90);

  const [dynamicCounter, setDynamicCounter] = useState(1);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [customDynamicQ, setCustomDynamicQ] = useState<PracticeQuestion | null>(null);
  const [retryQueue, setRetryQueue] = useState<PracticeQuestion[]>([]);

  // Student interaction states
  const [textAnswer, setTextAnswer] = useState('');
  const [workingInput, setWorkingInput] = useState('');
  const [selectedOption, setSelectedOption] = useState('');
  const [matchSelections, setMatchSelections] = useState<Record<string, string>>({});
  const [dragOrderList, setDragOrderList] = useState<string[]>([]);

  // Geometry construction mini-canvas state
  const geomSvgRef = useRef<SVGSVGElement | null>(null);
  const [triA, setTriA] = useState<Point2D>({ x: 160, y: 70 });
  const [triB, setTriB] = useState<Point2D>({ x: 110, y: 210 });
  const [triC, setTriC] = useState<Point2D>({ x: 290, y: 210 });
  const [draggingV, setDraggingV] = useState<'A' | 'B' | 'C' | null>(null);

  const [hintIndex, setHintIndex] = useState(0);
  const [diagnosis, setDiagnosis] = useState<MistakeDiagnosis | null>(null);
  const [showExplainer, setShowExplainer] = useState(false);

  const filteredQuestions = useMemo(() => {
    return PRACTICE_BANK.filter((q) => {
      if (categoryFilter !== 'all' && q.category !== categoryFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      return true;
    });
  }, [categoryFilter, difficultyFilter]);

  const activeQuestion: PracticeQuestion = useMemo(() => {
    if (customDynamicQ) return customDynamicQ;
    const pool = filteredQuestions.length > 0 ? filteredQuestions : PRACTICE_BANK;
    return pool[questionIndex % pool.length];
  }, [customDynamicQ, filteredQuestions, questionIndex]);

  useEffect(() => {
    if (startDailyFlag) {
      setCustomDynamicQ(null);
      setCategoryFilter('all');
      setDifficultyFilter('all');
      setQuestionIndex(0);
    }
  }, [startDailyFlag]);

  // Reset per-question inputs when question changes
  useEffect(() => {
    setTextAnswer('');
    setWorkingInput('');
    setSelectedOption('');
    setMatchSelections({});
    setDragOrderList(activeQuestion.dragItems ? [...activeQuestion.dragItems] : []);
    setHintIndex(0);
    setDiagnosis(null);
    setShowExplainer(false);
    setTriA({ x: 160, y: 70 });
    setTriB({ x: 110, y: 210 });
    setTriC({ x: 290, y: 210 });
  }, [activeQuestion.id]);

  // Timed challenge countdown
  useEffect(() => {
    if (!timedMode) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timedMode]);

  const triMetrics = useMemo(() => computeTriangleMetrics(triA, triB, triC, 40), [triA, triB, triC]);

  const moveDragItem = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= dragOrderList.length) return;
    setDragOrderList((prev) => {
      const next = [...prev];
      const temp = next[idx];
      next[idx] = next[target];
      next[target] = temp;
      return next;
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    let result: MistakeDiagnosis;
    let submittedStr = textAnswer;

    if (activeQuestion.type === 'multiple-choice') {
      submittedStr = selectedOption;
      if (!selectedOption) {
        setDiagnosis({
          isCorrect: false,
          errorCategory: 'ambiguous',
          headline: 'Select an Option First',
          explanation: 'Pick one of the multiple-choice answers before checking.',
        });
        return;
      }
      const ok = selectedOption === activeQuestion.expectedAnswer;
      result = ok
        ? {
            isCorrect: true,
            headline: 'Mathematically Verified',
            explanation: 'Your choice matches the exact mathematical definition.',
          }
        : {
            isCorrect: false,
            errorCategory: 'conceptual-error',
            headline: 'Conceptual Mismatch',
            explanation: `You chose ${selectedOption}. Check the definition and divisors in the explainer below.`,
          };
    } else if (activeQuestion.type === 'match-concepts' && activeQuestion.matchPairs) {
      const allMatched = activeQuestion.matchPairs.every(
        (pair) => matchSelections[pair.left] === pair.right
      );
      submittedStr = JSON.stringify(matchSelections);
      result = allMatched
        ? {
            isCorrect: true,
            headline: 'All Pairs Matched Correctly',
            explanation: 'Every geometric concept matches its exact angle property.',
          }
        : {
            isCorrect: false,
            errorCategory: 'conceptual-error',
            headline: 'Check One or More Matched Pairs',
            explanation: 'At least one angle benchmark is paired with the wrong value. Compare 90°, 180°, 60°, and 360°.',
          };
    } else if (activeQuestion.type === 'drag-order') {
      const joined = dragOrderList.join('|');
      submittedStr = joined;
      const ok = joined === activeQuestion.expectedAnswer;
      result = ok
        ? {
            isCorrect: true,
            headline: 'Exact Transformation Sequence',
            explanation: 'Your steps expand, isolate, and solve the equation in valid logical order.',
          }
        : {
            isCorrect: false,
            errorCategory: 'order-of-operations',
            headline: 'Out-of-Order Algebraic Step',
            explanation: 'Remember: distribute brackets first, then isolate the variable term, then divide by the coefficient.',
          };
    } else if (activeQuestion.type === 'geometry-construct') {
      const maxAng = Math.max(triMetrics.angleA, triMetrics.angleB, triMetrics.angleC);
      const isRight = Math.abs(maxAng - 90) <= 2.2 && !triMetrics.isDegenerate;
      submittedStr = `Angles ${triMetrics.angleA.toFixed(1)}, ${triMetrics.angleB.toFixed(1)}, ${triMetrics.angleC.toFixed(1)}`;
      result = isRight
        ? {
            isCorrect: true,
            headline: 'Right-Angled Triangle Constructed',
            explanation: `Great geometric construction! Your largest angle is ${maxAng.toFixed(1)}° (within 90° ± 2°).`,
          }
        : {
            isCorrect: false,
            errorCategory: 'geometry-formula',
            headline: 'Not a Right Angle Yet',
            explanation: `Your current largest angle is ${maxAng.toFixed(1)}°. Drag vertex A directly above B (on the same vertical grid line) so two sides meet at 90°.`,
          };
    } else {
      result = diagnoseAnswer({
        studentInput: textAnswer,
        expectedAnswer: activeQuestion.expectedAnswer,
        acceptableAnswers: activeQuestion.acceptableAnswers,
        mistakeContext: activeQuestion.mistakeContext,
        studentWorking: workingInput,
      });
    }

    setDiagnosis(result);
    setShowExplainer(true);

    if (!result.isCorrect) {
      setRetryQueue((prev) =>
        prev.some((q) => q.id === activeQuestion.id) ? prev : [...prev, activeQuestion]
      );
    } else {
      setRetryQueue((prev) => prev.filter((q) => q.id !== activeQuestion.id));
    }

    onRecordAttempt({
      topicId: activeQuestion.topicId,
      category: activeQuestion.category,
      isCorrect: result.isCorrect,
      xpEarned: activeQuestion.difficulty === 'challenge' ? 35 : activeQuestion.difficulty === 'intermediate' ? 25 : 20,
      isDailyChallenge: startDailyFlag && activeQuestion.id === PRACTICE_BANK[0].id,
      mistake: !result.isCorrect
        ? {
            topicId: activeQuestion.topicId,
            category: activeQuestion.category,
            errorCategory: result.errorCategory ?? 'conceptual-error',
            questionPrompt: activeQuestion.prompt,
            studentAnswer: submittedStr || '(blank)',
            diagnosis: result.headline,
          }
        : undefined,
    });
  };

  const handleNextQuestion = () => {
    setCustomDynamicQ(null);
    setQuestionIndex((i) => i + 1);
  };

  const handleGenerateDrill = () => {
    const q = generateDynamicQuestion(dynamicCounter);
    setDynamicCounter((c) => c + 1);
    setCustomDynamicQ(q);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Practice Arena & Mistake Engine</h1>
          <p className="text-sm text-slate-400 mt-1">
            Step-by-step mistake diagnosis, hints, retry queue, and 3-level mathematical explanations
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              setTimedMode((v) => !v);
              setSecondsLeft(90);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              timedMode
                ? 'bg-amber-500/20 border-amber-400 text-amber-200'
                : 'bg-[#0D1424] border-slate-700 text-slate-300 hover:text-white'
            }`}
          >
            <Clock className="w-3.5 h-3.5" />
            <span>{timedMode ? `Timed: ${secondsLeft}s` : 'Untimed Learning Mode'}</span>
          </button>

          <button
            type="button"
            onClick={handleGenerateDrill}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors"
          >
            <Shuffle className="w-3.5 h-3.5" /> Generate New Drill
          </button>
        </div>
      </div>

      {/* Filters & Retry Queue */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2 text-xs">
          <select
            aria-label="Filter by topic category"
            value={categoryFilter}
            onChange={(e) => {
              setCustomDynamicQ(null);
              setCategoryFilter(e.target.value as CurriculumCategoryId | 'all');
              setQuestionIndex(0);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#0D1424] border border-slate-700 text-slate-200"
          >
            <option value="all">Mixed Topics (All)</option>
            <option value="algebra">Algebra</option>
            <option value="number-system">Number System</option>
            <option value="triangles">Triangles</option>
            <option value="geometry">Geometry</option>
            <option value="mensuration">Mensuration</option>
            <option value="data-probability">Data & Probability</option>
            <option value="commercial-math">Commercial Math</option>
          </select>

          <select
            aria-label="Filter by difficulty"
            value={difficultyFilter}
            onChange={(e) => {
              setCustomDynamicQ(null);
              setDifficultyFilter(e.target.value as DifficultyLevel | 'all');
              setQuestionIndex(0);
            }}
            className="px-3 py-1.5 rounded-lg bg-[#0D1424] border border-slate-700 text-slate-200"
          >
            <option value="all">All Difficulty Levels</option>
            <option value="foundation">Foundation</option>
            <option value="intermediate">Intermediate</option>
            <option value="challenge">Challenge</option>
          </select>
        </div>

        {retryQueue.length > 0 && (
          <button
            type="button"
            onClick={() => setCustomDynamicQ(retryQueue[0])}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-amber-500/40 bg-amber-950/20 text-xs font-medium text-amber-200 hover:bg-amber-950/35"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Retry Incorrect ({retryQueue.length})
          </button>
        )}
      </div>

      {/* Main Question Card */}
      <form onSubmit={handleSubmit} className="rounded-xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400">
          <span>
            Class {activeQuestion.classLevel} · {activeQuestion.category} · {activeQuestion.difficulty} · {activeQuestion.type}
          </span>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setHintIndex((h) => Math.min(h + 1, activeQuestion.hints.length))
              }
              className="inline-flex items-center gap-1 text-cyan-300 hover:text-cyan-200"
            >
              <HelpCircle className="w-3.5 h-3.5" />
              <span>Hint ({hintIndex}/{activeQuestion.hints.length})</span>
            </button>
            <button
              type="button"
              onClick={handleNextQuestion}
              className="text-slate-300 hover:text-white"
            >
              Next Question →
            </button>
          </div>
        </div>

        <div className="space-y-3">
          <h2 className="text-lg font-semibold text-slate-100">{activeQuestion.prompt}</h2>
          {activeQuestion.latex && (
            <div className="rounded-lg border border-slate-800 bg-[#070B14] px-4 py-3 text-cyan-200 overflow-x-auto">
              <MathTex display latex={activeQuestion.latex} />
            </div>
          )}
        </div>

        {hintIndex > 0 && (
          <div className="rounded-lg border border-blue-500/25 bg-blue-950/20 p-3.5 space-y-1">
            {activeQuestion.hints.slice(0, hintIndex).map((hint, idx) => (
              <div key={idx} className="text-xs text-blue-200">
                Hint {idx + 1}: {hint}
              </div>
            ))}
          </div>
        )}

        {/* Question Type Specific Input UI */}
        {(activeQuestion.type === 'numerical' ||
          activeQuestion.type === 'algebraic' ||
          activeQuestion.type === 'fill-blank') && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-300">Your Answer</span>
              <input
                type="text"
                aria-label="Your mathematical answer"
                placeholder={
                  activeQuestion.type === 'algebraic'
                    ? 'e.g., 2x + 6 = 14 or 5x + 4'
                    : 'Enter numeric or fraction answer'
                }
                value={textAnswer}
                onChange={(e) => setTextAnswer(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 font-mono text-sm text-slate-100 focus:outline-none focus:border-blue-500"
              />
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-medium text-slate-400">
                Show Your Working (Optional — helps diagnose subtle steps)
              </span>
              <input
                type="text"
                aria-label="Show your working"
                placeholder="e.g., 2x + 3 = 14"
                value={workingInput}
                onChange={(e) => setWorkingInput(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg bg-[#070B14] border border-slate-700 font-mono text-sm text-slate-200 focus:outline-none focus:border-cyan-500"
              />
            </label>
          </div>
        )}

        {activeQuestion.type === 'multiple-choice' && activeQuestion.options && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {activeQuestion.options.map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setSelectedOption(opt)}
                className={`py-3 px-4 rounded-xl border font-mono text-sm transition-colors ${
                  selectedOption === opt
                    ? 'border-blue-500 bg-blue-600/25 text-white'
                    : 'border-slate-700 bg-[#070B14] text-slate-300 hover:border-slate-500'
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        )}

        {activeQuestion.type === 'match-concepts' && activeQuestion.matchPairs && (
          <div className="space-y-2.5">
            {activeQuestion.matchPairs.map((pair) => (
              <div
                key={pair.left}
                className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] p-3"
              >
                <span className="text-sm font-medium text-slate-200">{pair.left}</span>
                <select
                  aria-label={`Match for ${pair.left}`}
                  value={matchSelections[pair.left] ?? ''}
                  onChange={(e) =>
                    setMatchSelections((prev) => ({ ...prev, [pair.left]: e.target.value }))
                  }
                  className="px-3 py-1.5 rounded-lg bg-[#0D1424] border border-slate-700 text-xs text-cyan-200"
                >
                  <option value="">Select matching property...</option>
                  {activeQuestion.matchPairs!.map((p) => (
                    <option key={p.right} value={p.right}>
                      {p.right}
                    </option>
                  ))}
                </select>
              </div>
            ))}
          </div>
        )}

        {activeQuestion.type === 'drag-order' && (
          <div className="space-y-2">
            {dragOrderList.map((step, idx) => (
              <div
                key={step}
                className="flex items-center justify-between gap-3 rounded-lg border border-slate-800 bg-[#070B14] px-4 py-2.5"
              >
                <span className="font-mono text-sm text-cyan-200">
                  {idx + 1}. {step}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label={`Move step ${idx + 1} up`}
                    onClick={() => moveDragItem(idx, -1)}
                    disabled={idx === 0}
                    className="p-1.5 rounded border border-slate-700 text-slate-300 disabled:opacity-30 hover:bg-slate-800"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label={`Move step ${idx + 1} down`}
                    onClick={() => moveDragItem(idx, 1)}
                    disabled={idx === dragOrderList.length - 1}
                    className="p-1.5 rounded border border-slate-700 text-slate-300 disabled:opacity-30 hover:bg-slate-800"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {activeQuestion.type === 'geometry-construct' && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center">
            <svg
              ref={geomSvgRef}
              viewBox="0 0 400 260"
              className="w-full h-auto rounded-xl border border-slate-800 bg-[#070B14] touch-none select-none cursor-crosshair"
              onPointerMove={(e) => {
                if (!draggingV || !geomSvgRef.current) return;
                const rect = geomSvgRef.current.getBoundingClientRect();
                const x = clamp(Math.round((((e.clientX - rect.left) / rect.width) * 400) / 10) * 10, 30, 370);
                const y = clamp(Math.round((((e.clientY - rect.top) / rect.height) * 260) / 10) * 10, 30, 230);
                if (draggingV === 'A') setTriA({ x, y });
                if (draggingV === 'B') setTriB({ x, y });
                if (draggingV === 'C') setTriC({ x, y });
              }}
              onPointerUp={() => setDraggingV(null)}
            >
              <defs>
                <pattern id="pracGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(148,163,184,0.12)" strokeWidth="1" />
                </pattern>
              </defs>
              <rect width="400" height="260" fill="url(#pracGrid)" />
              <polygon
                points={`${triA.x},${triA.y} ${triB.x},${triB.y} ${triC.x},${triC.y}`}
                fill="rgba(59,130,246,0.22)"
                stroke="#38BDF8"
                strokeWidth="2.5"
              />
              {(
                [
                  { id: 'A', pt: triA, ang: triMetrics.angleA },
                  { id: 'B', pt: triB, ang: triMetrics.angleB },
                  { id: 'C', pt: triC, ang: triMetrics.angleC },
                ] as const
              ).map(({ id, pt, ang }) => (
                <g key={id} onPointerDown={() => setDraggingV(id)} className="cursor-grab">
                  <circle cx={pt.x} cy={pt.y} r={9} fill="#0B1120" stroke="#38BDF8" strokeWidth="2.5" />
                  <text x={pt.x + 12} y={pt.y - 6} fill="#E2E8F0" fontSize="11">
                    {id} ({ang.toFixed(1)}°)
                  </text>
                </g>
              ))}
            </svg>
            <div className="space-y-2 text-xs text-slate-300">
              <div>
                Current Classification:{' '}
                <span className="font-semibold text-cyan-300">{triMetrics.angleType}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setTriB({ x: 120, y: 210 });
                  setTriC({ x: 280, y: 210 });
                  setTriA({ x: 120, y: 90 });
                }}
                className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 text-xs text-slate-200 hover:bg-slate-800"
              >
                Align A Directly Above B
              </button>
            </div>
          </div>
        )}

        <div className="flex flex-wrap items-center gap-3 pt-1">
          <button
            type="submit"
            className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors"
          >
            Check & Analyze Reasoning
          </button>
          <button
            type="button"
            onClick={() => setShowExplainer((v) => !v)}
            className="px-4 py-2.5 rounded-xl border border-slate-700 bg-[#070B14] hover:bg-slate-900 text-xs font-medium text-slate-200 transition-colors"
          >
            {showExplainer ? 'Hide Explainer' : 'View 9-Step Solution Explainer'}
          </button>
        </div>

        {/* Mistake Detection Diagnosis Card */}
        {diagnosis && (
          <div
            data-testid="mistake-diagnosis-card"
            className={`rounded-xl border p-5 space-y-3 ${
              diagnosis.isCorrect
                ? 'border-emerald-500/40 bg-emerald-950/25'
                : 'border-amber-500/40 bg-amber-950/20'
            }`}
          >
            <div className="flex items-center gap-2">
              {diagnosis.isCorrect ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
              )}
              <h3 className="text-base font-semibold text-slate-100">{diagnosis.headline}</h3>
            </div>
            <p className="text-sm text-slate-200 leading-relaxed">{diagnosis.explanation}</p>

            {diagnosis.correctTransformation && (
              <div className="rounded-lg border border-slate-800 bg-[#070B14] p-3.5 space-y-1 font-mono text-xs text-cyan-200">
                {diagnosis.correctTransformation.map((line, i) => (
                  <div key={i}>{line}</div>
                ))}
              </div>
            )}

            {diagnosis.visualTip && (
              <div className="text-xs text-cyan-200/90">
                Visual Intuition: {diagnosis.visualTip}
              </div>
            )}
          </div>
        )}
      </form>

      {showExplainer && <SolutionExplainer explainer={activeQuestion.explainer} />}
    </div>
  );
};
