import React, { useEffect, useMemo, useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import {
  AlertCircle,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  FileCheck,
  Play,
  RotateCcw,
  ShieldCheck,
} from 'lucide-react';
import {
  ClassLevel,
  CurriculumBoard,
  DifficultyLevel,
  ExamConfig,
  ExamEvaluationReport,
  ExamPresetMode,
  ExamQuestion,
  ExamQuestionAttempt,
  ExamQuestionFormat,
  NavPageId,
  UserProgressState,
} from '../math/types';
import { generateExaminationPaper } from '../math/examGenerator';
import { evaluateExamPaper } from '../math/examEvaluator';
import { MathTex } from '../components/MathTex';
import { UserCustomizationSettings } from '../state/settingsStore';

interface ExamCentrePageProps {
  progress: UserProgressState;
  settings: UserCustomizationSettings;
  onExamCompleted: (report: ExamEvaluationReport) => void;
  onNavigate: (page: NavPageId) => void;
}

const EXAM_PRESETS: Array<{
  mode: ExamPresetMode;
  title: string;
  desc: string;
  questionCount: number;
  durationMinutes: number;
  difficulty: DifficultyLevel | 'mixed';
}> = [
  {
    mode: 'chapter-test',
    title: 'A. Chapter Test',
    desc: 'Focused 5-question check on selected chapters',
    questionCount: 5,
    durationMinutes: 15,
    difficulty: 'foundation',
  },
  {
    mode: 'unit-test',
    title: 'B. Unit Test',
    desc: '8 balanced questions mixing 1m, 2m, and 3m items',
    questionCount: 8,
    durationMinutes: 25,
    difficulty: 'mixed',
  },
  {
    mode: 'half-yearly',
    title: 'C. Half-Yearly Exam',
    desc: '12 multi-chapter exam questions with word & case problems',
    questionCount: 12,
    durationMinutes: 45,
    difficulty: 'mixed',
  },
  {
    mode: 'annual',
    title: 'D. Annual Examination',
    desc: '15 comprehensive full-syllabus questions across formats',
    questionCount: 15,
    durationMinutes: 60,
    difficulty: 'mixed',
  },
  {
    mode: 'custom',
    title: 'E. Custom Exam',
    desc: 'Set your own duration, question count & difficulty',
    questionCount: 6,
    durationMinutes: 20,
    difficulty: 'intermediate',
  },
  {
    mode: 'weakness',
    title: 'F. Weakness Examination',
    desc: 'Automatically targets your weakest topics from practice & past exams',
    questionCount: 6,
    durationMinutes: 20,
    difficulty: 'mixed',
  },
  {
    mode: 'surprise',
    title: 'G. Surprise Examination',
    desc: 'Instant randomized mixed-format challenge paper',
    questionCount: 7,
    durationMinutes: 20,
    difficulty: 'mixed',
  },
];

const CHAPTER_OPTIONS = [
  'Linear Equations & Algebraic Expressions',
  'Triangles & Their Properties',
  'Mensuration',
  'Comparing Quantities (Commercial Math)',
  'Integers & Number System',
  'Data Handling',
];

function formatClock(totalSeconds: number): string {
  const mins = Math.floor(Math.max(0, totalSeconds) / 60);
  const secs = Math.max(0, totalSeconds) % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const ExamCentrePage: React.FC<ExamCentrePageProps> = ({
  progress,
  settings,
  onExamCompleted,
  onNavigate,
}) => {
  const [phase, setPhase] = useState<'setup' | 'active' | 'review-submit' | 'report'>('setup');

  // Setup State
  const [presetMode, setPresetMode] = useState<ExamPresetMode>('unit-test');
  const [curriculum, setCurriculum] = useState<CurriculumBoard>('DAV');
  const [classLevel, setClassLevel] = useState<ClassLevel>(progress.selectedClass);
  const [selectedChapters, setSelectedChapters] = useState<string[]>(['ALL']);
  const [durationMinutes, setDurationMinutes] = useState<number>(settings.defaultExamDurationMinutes || 25);
  const [questionCount, setQuestionCount] = useState<number>(8);
  const [difficulty, setDifficulty] = useState<DifficultyLevel | 'mixed'>('mixed');
  const [allowedFormats, setAllowedFormats] = useState<ExamQuestionFormat[]>(
    settings.preferredQuestionFormats
  );

  // Active Exam State
  const [paper, setPaper] = useState<ExamQuestion[]>([]);
  const [attempts, setAttempts] = useState<Record<string, ExamQuestionAttempt>>({});
  const [currentIdx, setCurrentIdx] = useState(0);
  const [secondsRemaining, setSecondsRemaining] = useState(0);
  const [initialDurationSeconds, setInitialDurationSeconds] = useState(0);
  const [activeConfig, setActiveConfig] = useState<ExamConfig | null>(null);

  // Post-Exam Report State
  const [report, setReport] = useState<ExamEvaluationReport | null>(null);

  const applyPreset = (p: (typeof EXAM_PRESETS)[number]) => {
    setPresetMode(p.mode);
    setQuestionCount(p.questionCount);
    setDurationMinutes(p.durationMinutes);
    setDifficulty(p.difficulty);
  };

  const toggleChapter = (ch: string) => {
    if (ch === 'ALL') {
      setSelectedChapters(['ALL']);
      return;
    }
    const withoutAll = selectedChapters.filter((c) => c !== 'ALL');
    if (withoutAll.includes(ch)) {
      const next = withoutAll.filter((c) => c !== ch);
      setSelectedChapters(next.length === 0 ? ['ALL'] : next);
    } else {
      setSelectedChapters([...withoutAll, ch]);
    }
  };

  const startExamination = () => {
    const config: ExamConfig = {
      mode: presetMode,
      classLevel,
      curriculum,
      chapters: selectedChapters,
      totalMarksTarget: questionCount * 2,
      durationMinutes,
      difficulty,
      questionCount,
      formats: allowedFormats,
    };
    const generated = generateExaminationPaper(config, progress);
    const initAttempts: Record<string, ExamQuestionAttempt> = {};
    generated.forEach((q, idx) => {
      initAttempts[q.id] = {
        questionId: q.id,
        visited: idx === 0,
        markedForReview: false,
        savedAnswer: '',
        working: '',
      };
    });
    const secs = durationMinutes * 60;
    setActiveConfig(config);
    setPaper(generated);
    setAttempts(initAttempts);
    setCurrentIdx(0);
    setInitialDurationSeconds(secs);
    setSecondsRemaining(secs);
    setReport(null);
    setPhase('active');
  };

  // Countdown timer during active exam
  useEffect(() => {
    if (phase !== 'active' && phase !== 'review-submit') return;
    const id = window.setInterval(() => {
      setSecondsRemaining((prev) => {
        if (prev <= 1) {
          window.clearInterval(id);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(id);
  }, [phase]);

  // Auto-submit when timer hits zero
  useEffect(() => {
    if ((phase === 'active' || phase === 'review-submit') && secondsRemaining === 0 && paper.length > 0) {
      finalizeSubmission();
    }
  }, [secondsRemaining, phase]);

  const currentQuestion = paper[currentIdx];
  const currentAttempt = currentQuestion ? attempts[currentQuestion.id] : undefined;

  const visitQuestion = (idx: number) => {
    const q = paper[idx];
    if (!q) return;
    setAttempts((prev) => ({
      ...prev,
      [q.id]: { ...prev[q.id], visited: true },
    }));
    setCurrentIdx(idx);
  };

  const updateCurrentDraft = (field: 'savedAnswer' | 'working', val: string) => {
    if (!currentQuestion) return;
    setAttempts((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        visited: true,
        [field]: val,
      },
    }));
  };

  const toggleMarkForReview = () => {
    if (!currentQuestion) return;
    setAttempts((prev) => ({
      ...prev,
      [currentQuestion.id]: {
        ...prev[currentQuestion.id],
        visited: true,
        markedForReview: !prev[currentQuestion.id].markedForReview,
      },
    }));
  };

  const finalizeSubmission = () => {
    if (!activeConfig) return;
    const elapsed = Math.max(1, initialDurationSeconds - secondsRemaining);
    const evaluated = evaluateExamPaper({
      config: activeConfig,
      questions: paper,
      attempts,
      timeTakenSeconds: elapsed,
    });
    setReport(evaluated);
    onExamCompleted(evaluated);
    setPhase('report');
  };

  const paletteCounts = useMemo(() => {
    let answered = 0;
    let marked = 0;
    let unattemptedVisited = 0;
    let notVisited = 0;
    for (const q of paper) {
      const a = attempts[q.id];
      if (!a || !a.visited) notVisited++;
      else if (a.markedForReview) marked++;
      else if (a.savedAnswer.trim() || a.working.trim()) answered++;
      else unattemptedVisited++;
    }
    return { answered, marked, unattemptedVisited, notVisited };
  }, [paper, attempts]);

  const handleManualOverride = (qId: string, newMarks: number) => {
    if (!report) return;
    const updatedResults = report.questionResults.map((res) => {
      if (res.question.id !== qId) return res;
      const clamped = Math.max(0, Math.min(res.maxMarks, newMarks));
      return {
        ...res,
        marksAwarded: clamped,
        manualOverrideMarks: clamped,
        status: clamped >= res.maxMarks ? ('correct' as const) : ('partial' as const),
        evaluationNote: `Manually reviewed & confirmed (${clamped}/${res.maxMarks} marks).`,
      };
    });
    const marksObtained = updatedResults.reduce((s, r) => s + r.marksAwarded, 0);
    const percentage = report.totalMarks > 0 ? Math.round((marksObtained / report.totalMarks) * 100) : 0;
    setReport({
      ...report,
      marksObtained,
      percentage,
      questionResults: updatedResults,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
            Realistic Examination Simulation · Zero Hints During Test · Post-Exam Diagnostic Engine
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Examination Centre
          </h1>
        </div>
        {phase === 'active' && (
          <div className="flex items-center gap-3">
            <div
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg border font-mono text-sm font-bold tabular-nums ${
                secondsRemaining < 120
                  ? 'border-rose-500/50 bg-rose-500/15 text-rose-600 dark:text-rose-300'
                  : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1424] text-blue-600 dark:text-cyan-300'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>{formatClock(secondsRemaining)}</span>
            </div>
            <button
              type="button"
              onClick={() => setPhase('review-submit')}
              className="px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
            >
              Submit Examination
            </button>
          </div>
        )}
      </div>

      {/* PHASE 1: SETUP */}
      {phase === 'setup' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3">
            {EXAM_PRESETS.map((p) => {
              const active = presetMode === p.mode;
              return (
                <button
                  key={p.mode}
                  type="button"
                  onClick={() => applyPreset(p)}
                  className={`text-left rounded-xl border p-4 space-y-1.5 transition-colors ${
                    active
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {p.title}
                  </div>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {p.desc}
                  </p>
                  <div className="text-[11px] font-mono text-blue-600 dark:text-cyan-300 pt-1">
                    {p.questionCount} Qs · {p.durationMinutes} min
                  </div>
                </button>
              );
            })}
          </div>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">Curriculum Board</span>
                <select
                  value={curriculum}
                  onChange={(e) => setCurriculum(e.target.value as CurriculumBoard)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  <option value="DAV">DAV School Mathematics</option>
                  <option value="NCERT">NCERT / CBSE Mathematics</option>
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">Class Level</span>
                <select
                  value={classLevel}
                  onChange={(e) => setClassLevel(Number(e.target.value) as ClassLevel)}
                  className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                >
                  {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
                    <option key={c} value={c}>Class {c}</option>
                  ))}
                </select>
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">
                  Questions: <strong className="font-mono">{questionCount}</strong>
                </span>
                <input
                  type="range"
                  min={4}
                  max={20}
                  value={questionCount}
                  onChange={(e) => setQuestionCount(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>

              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">
                  Duration: <strong className="font-mono">{durationMinutes} min</strong>
                </span>
                <input
                  type="range"
                  min={5}
                  max={90}
                  step={5}
                  value={durationMinutes}
                  onChange={(e) => setDurationMinutes(Number(e.target.value))}
                  className="w-full lab-slider"
                />
              </label>
            </div>

            <div className="space-y-2">
              <div className="font-medium text-slate-700 dark:text-slate-300">
                Chapters Included
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => toggleChapter('ALL')}
                  className={`px-3 py-1.5 rounded-lg border ${
                    selectedChapters.includes('ALL')
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                      : 'bg-slate-50 dark:bg-[#070B14] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  All Syllabus Chapters
                </button>
                {CHAPTER_OPTIONS.map((ch) => {
                  const active = selectedChapters.includes(ch);
                  return (
                    <button
                      key={ch}
                      type="button"
                      onClick={() => toggleChapter(ch)}
                      className={`px-3 py-1.5 rounded-lg border ${
                        active
                          ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                          : 'bg-slate-50 dark:bg-[#070B14] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {ch}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
                <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                <span>
                  Examination mode hides all answers, hints, and solutions until final submission.
                </span>
              </div>
              <button
                type="button"
                onClick={startExamination}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors"
              >
                <Play className="w-4 h-4" /> Start Examination
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 2: ACTIVE EXAM */}
      {phase === 'active' && currentQuestion && currentAttempt && (
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          <div className="lg:col-span-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 dark:border-slate-800 pb-3 text-xs">
              <div className="font-semibold text-blue-600 dark:text-cyan-300">
                Question {currentIdx + 1} of {paper.length} · {currentQuestion.chapter}
              </div>
              <div className="font-mono text-slate-600 dark:text-slate-300 tabular-nums">
                {currentQuestion.marks} {currentQuestion.marks === 1 ? 'Mark' : 'Marks'} · {currentQuestion.format}
              </div>
            </div>

            <div className="text-base font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
              {currentQuestion.statement}
            </div>

            {currentQuestion.latex && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 text-blue-700 dark:text-cyan-200 overflow-x-auto">
                <MathTex latex={currentQuestion.latex} />
              </div>
            )}

            {currentQuestion.options ? (
              <div className="space-y-2">
                {currentQuestion.options.map((opt, idx) => {
                  const chosen = currentAttempt.savedAnswer === opt;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => updateCurrentDraft('savedAnswer', opt)}
                      className={`w-full text-left px-4 py-3 rounded-xl border text-sm transition-colors ${
                        chosen
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/35 text-blue-800 dark:text-cyan-200 font-medium'
                          : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {String.fromCharCode(65 + idx)}. {opt}
                    </button>
                  );
                })}
              </div>
            ) : (
              <label className="block space-y-1.5 text-xs">
                <span className="text-slate-600 dark:text-slate-400">
                  Final Answer ({currentQuestion.expectedAnswerFormat})
                </span>
                <input
                  type="text"
                  value={currentAttempt.savedAnswer}
                  onChange={(e) => updateCurrentDraft('savedAnswer', e.target.value)}
                  placeholder="Enter your final answer..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 font-mono text-sm text-slate-900 dark:text-slate-100"
                />
              </label>
            )}

            <label className="block space-y-1.5 text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Rough Work / Step-by-Step Working (Optional — enables step marking & partial credit)
              </span>
              <textarea
                rows={3}
                value={currentAttempt.working}
                onChange={(e) => updateCurrentDraft('working', e.target.value)}
                placeholder="Write intermediate algebraic or geometric steps here..."
                className="w-full px-3.5 py-2 rounded-xl bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-slate-100"
              />
            </label>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentIdx === 0}
                  onClick={() => visitQuestion(currentIdx - 1)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 disabled:opacity-40"
                >
                  <ChevronLeft className="w-3.5 h-3.5" /> Previous
                </button>
                <button
                  type="button"
                  onClick={toggleMarkForReview}
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium ${
                    currentAttempt.markedForReview
                      ? 'bg-violet-600 border-violet-600 text-white'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <Bookmark className="w-3.5 h-3.5" />
                  <span>{currentAttempt.markedForReview ? 'Marked for Review' : 'Mark for Review'}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                {currentIdx < paper.length - 1 ? (
                  <button
                    type="button"
                    onClick={() => visitQuestion(currentIdx + 1)}
                    className="inline-flex items-center gap-1 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
                  >
                    <span>Save & Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setPhase('review-submit')}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
                  >
                    <FileCheck className="w-3.5 h-3.5" /> Review & Submit
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Question Palette */}
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-4 h-fit">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Question Navigation Palette
            </div>

            <div className="grid grid-cols-5 gap-2">
              {paper.map((q, idx) => {
                const a = attempts[q.id];
                const isCurrent = idx === currentIdx;
                let style = 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'; // Not Visited
                if (a?.visited) {
                  if (a.markedForReview) style = 'bg-violet-600 text-white';
                  else if (a.savedAnswer.trim() || a.working.trim()) style = 'bg-emerald-600 text-white';
                  else style = 'bg-amber-500 text-slate-950 font-bold'; // Unattempted visited
                }
                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => visitQuestion(idx)}
                    className={`h-9 rounded-lg font-mono text-xs transition-all ${style} ${
                      isCurrent ? 'ring-2 ring-cyan-400 ring-offset-2 ring-offset-white dark:ring-offset-[#0D1424]' : ''
                    }`}
                  >
                    {idx + 1}
                  </button>
                );
              })}
            </div>

            <div className="space-y-1.5 text-[11px] text-slate-600 dark:text-slate-400 pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded bg-emerald-600" /> Answered</span>
                <span className="font-mono tabular-nums">{paletteCounts.answered}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded bg-violet-600" /> Marked for Review</span>
                <span className="font-mono tabular-nums">{paletteCounts.marked}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded bg-amber-500" /> Unattempted</span>
                <span className="font-mono tabular-nums">{paletteCounts.unattemptedVisited}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded bg-slate-300 dark:bg-slate-700" /> Not Visited</span>
                <span className="font-mono tabular-nums">{paletteCounts.notVisited}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PHASE 3: PRE-SUBMISSION SUMMARY */}
      {phase === 'review-submit' && (
        <div className="max-w-2xl mx-auto rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
          <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
            Pre-Submission Examination Summary
          </h2>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
              <div className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-300 tabular-nums">
                {paletteCounts.answered}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Answered</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
              <div className="text-xl font-mono font-bold text-violet-600 dark:text-violet-300 tabular-nums">
                {paletteCounts.marked}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Marked Review</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
              <div className="text-xl font-mono font-bold text-amber-600 dark:text-amber-300 tabular-nums">
                {paletteCounts.unattemptedVisited}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Unattempted</div>
            </div>
            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
              <div className="text-xl font-mono font-bold text-slate-600 dark:text-slate-300 tabular-nums">
                {paletteCounts.notVisited}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400">Not Visited</div>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={() => setPhase('active')}
              className="px-4 py-2 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300"
            >
              Return to Examination
            </button>
            <button
              type="button"
              onClick={finalizeSubmission}
              className="px-5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-xs font-semibold text-white"
            >
              Confirm & Evaluate Paper
            </button>
          </div>
        </div>
      )}

      {/* PHASE 4: POST-EXAM EVALUATION & WEAKNESS REPORT */}
      {phase === 'report' && report && (
        <div className="space-y-6">
          {/* Scoreboard KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Marks Obtained</div>
              <div className="text-2xl font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums mt-1">
                {report.marksObtained} / {report.totalMarks}
              </div>
              <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">{report.percentage}% Score</div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Accuracy Counts</div>
              <div className="text-xl font-mono font-bold text-emerald-600 dark:text-emerald-300 tabular-nums mt-1">
                {report.correctCount} Correct
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {report.incorrectCount} Wrong · {report.unattemptedCount} Skipped
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Time Taken</div>
              <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
                {formatClock(report.timeTakenSeconds)}
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {Math.max(1, Math.round(report.timeTakenSeconds / Math.max(1, report.questionResults.length)))}s avg / Q
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">Mistake Profile</div>
              <div className="text-lg font-mono font-bold text-amber-600 dark:text-amber-300 tabular-nums mt-1">
                {report.mistakeBreakdown.conceptual} Conceptual
              </div>
              <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                {report.mistakeBreakdown.calculation} Calculation
              </div>
            </div>
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 flex flex-col justify-between">
              <div className="text-xs text-slate-500 dark:text-slate-400">Next Exam</div>
              <button
                type="button"
                onClick={() => setPhase('setup')}
                className="inline-flex items-center justify-center gap-1.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Configure New Exam
              </button>
            </div>
          </div>

          {/* Chapter Accuracy + Targeted Recommendations */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Chapter-Wise Accuracy (%)
              </h2>
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={report.chapterAccuracy}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                    <XAxis
                      dataKey="chapter"
                      stroke="#94A3B8"
                      fontSize={10}
                      tickFormatter={(v: string) => {
                        const firstWord = v.split(/[&(]/)[0].trim();
                        return firstWord.length > 14 ? `${firstWord.slice(0, 12)}…` : firstWord;
                      }}
                    />
                    <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                    <Tooltip />
                    <Bar dataKey="accuracy" fill="#2563EB" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
              <div className="flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-amber-500" />
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Personalized Weakness Report & Lab Plan
                </h2>
              </div>
              {report.recommendations.length === 0 ? (
                <div className="rounded-lg border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-700 dark:text-emerald-300">
                  Excellent accuracy across all chapters in this test! Challenge yourself next with a HOTS or Annual Examination preset.
                </div>
              ) : (
                <div className="space-y-2.5">
                  {report.recommendations.map((rec, i) => (
                    <div
                      key={i}
                      className="rounded-lg border border-amber-500/30 bg-amber-500/10 p-3.5 text-xs space-y-1.5"
                    >
                      <div className="flex items-center justify-between font-semibold text-slate-900 dark:text-slate-100">
                        <span>{rec.chapter}</span>
                        <span className="font-mono text-amber-600 dark:text-amber-300 tabular-nums">
                          {rec.accuracyPct}% Accuracy
                        </span>
                      </div>
                      <div className="text-slate-700 dark:text-slate-300">
                        Weak Concept: <strong className="capitalize">{rec.mainWeakness}</strong>
                        {rec.secondaryWeakness ? ` · Secondary: ${rec.secondaryWeakness}` : ''}
                      </div>
                      <p className="text-slate-600 dark:text-slate-400">{rec.recommendation}</p>
                      <button
                        type="button"
                        onClick={() => onNavigate(rec.targetLabPage)}
                        className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-300 font-semibold"
                      >
                        <span>Open Recommended Interactive Lab</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Per-Question Detailed Evaluation & Marking Scheme */}
          <div className="space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Question-by-Question Evaluation & Step-Wise Marking Scheme
            </h2>
            {report.questionResults.map((res, idx) => (
              <div
                key={res.question.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="font-semibold text-slate-900 dark:text-slate-100">
                    Q{idx + 1}. {res.question.statement}
                  </div>
                  <span
                    className={`font-mono font-bold tabular-nums ${
                      res.status === 'correct'
                        ? 'text-emerald-600 dark:text-emerald-300'
                        : res.status === 'manual-review'
                        ? 'text-violet-600 dark:text-violet-300'
                        : 'text-amber-600 dark:text-amber-300'
                    }`}
                  >
                    {res.marksAwarded} / {res.maxMarks} Marks ({res.status})
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Your Answer:</div>
                    <div className="font-mono text-slate-900 dark:text-slate-100 mt-0.5">
                      {res.studentAnswer || '(Not answered)'}
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Verified Answer:</div>
                    <div className="font-mono text-emerald-700 dark:text-emerald-300 mt-0.5">
                      {res.question.correctAnswer}
                    </div>
                  </div>
                </div>

                <div className="text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-blue-500 shrink-0" />
                  <span>{res.evaluationNote}</span>
                </div>

                {res.question.requiresManualReview && (
                  <div className="flex flex-wrap items-center gap-2 rounded-lg border border-violet-500/30 bg-violet-500/10 p-2.5">
                    <span className="text-violet-700 dark:text-violet-300 font-medium">
                      Teacher / Self-Review Override:
                    </span>
                    {[0, res.maxMarks / 2, res.maxMarks].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => handleManualOverride(res.question.id, m)}
                        className="px-2.5 py-1 rounded bg-white dark:bg-[#0D1424] border border-violet-500/40 font-mono text-slate-800 dark:text-slate-200"
                      >
                        Award {m}m
                      </button>
                    ))}
                  </div>
                )}

                <div className="text-slate-600 dark:text-slate-400">
                  Solution Steps: {res.question.steps.join(' → ')}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
