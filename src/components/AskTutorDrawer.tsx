import React, { useEffect, useState } from 'react';
import {
  HelpCircle,
  MessageSquare,
  RotateCcw,
  Send,
  Sparkles,
  X,
} from 'lucide-react';
import {
  SolutionStepDetail,
  TextbookExerciseQuestion,
  TutorMessage,
  TutorModeId,
} from '../math/types';
import { buildDeterministicStepTutor } from '../math/solutionVerifier';

interface AskTutorDrawerProps {
  isOpen: boolean;
  question: TextbookExerciseQuestion;
  focusedStep: SolutionStepDetail | null;
  activeMode: TutorModeId;
  onChangeMode: (mode: TutorModeId) => void;
  onSelectStep: (step: SolutionStepDetail | null) => void;
  thread: TutorMessage[];
  onAppendMessage: (msg: TutorMessage) => void;
  onClearThread: () => void;
  onClose: () => void;
}

const TUTOR_MODE_TABS: Array<{ id: TutorModeId; label: string }> = [
  { id: 'simple', label: 'Simple' },
  { id: 'visual', label: 'Visual' },
  { id: 'deep', label: 'Deep' },
  { id: 'examination', label: 'Exam' },
  { id: 'alternative', label: 'Alternative' },
  { id: 'example', label: 'Example' },
];

const QUICK_STEP_QUESTIONS = [
  'Where did this number come from?',
  'Why did the sign change?',
  'Why did we divide or multiply here?',
  'How should I write this step in an exam?',
];

const StepVisualDiagram: React.FC<{ step: SolutionStepDetail | null }> = ({ step }) => {
  if (!step || !step.visualKind) return null;
  const p = step.visualParams ?? {};

  if (step.visualKind === 'balance-scale') {
    const leftX = Number(p.leftX ?? 2);
    const leftConst = Number(p.leftConst ?? 6);
    const rightConst = Number(p.rightConst ?? 14);
    const xVal = Number(p.xVal ?? 4);
    const lhsWeight = leftX * xVal + leftConst;
    const isBalanced = Math.abs(lhsWeight - rightConst) < 0.01;
    const tiltDeg = isBalanced ? 0 : lhsWeight > rightConst ? -6 : 6;

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5">
        <div className="flex items-center justify-between text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-2">
          <span>Interactive Balance Scale · Step {step.stepNumber}</span>
          <span className="font-mono text-emerald-600 dark:text-emerald-400">
            {isBalanced ? 'Balanced (LHS = RHS)' : 'Balancing...'}
          </span>
        </div>
        <svg viewBox="0 0 320 120" className="w-full h-28" aria-label="Balance scale visual">
          {/* Stand */}
          <line x1="160" y1="108" x2="160" y2="34" stroke="currentColor" className="text-slate-400" strokeWidth="3" />
          <polygon points="145,108 175,108 160,96" fill="currentColor" className="text-slate-500" />
          {/* Tilting beam */}
          <g transform={`rotate(${tiltDeg} 160 34)`}>
            <line x1="55" y1="34" x2="265" y2="34" stroke="#3B82F6" strokeWidth="3" strokeLinecap="round" />
            {/* Left Pan */}
            <line x1="55" y1="34" x2="40" y2="68" stroke="#64748B" strokeWidth="1.5" />
            <line x1="55" y1="34" x2="70" y2="68" stroke="#64748B" strokeWidth="1.5" />
            <rect x="20" y="68" width="90" height="8" rx="3" fill="#2563EB" />
            <text x="65" y="62" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold">
              {leftX}x{leftConst > 0 ? ` + ${leftConst}` : leftConst < 0 ? ` − ${Math.abs(leftConst)}` : ''}
            </text>
            {/* Right Pan */}
            <line x1="265" y1="34" x2="250" y2="68" stroke="#64748B" strokeWidth="1.5" />
            <line x1="265" y1="34" x2="280" y2="68" stroke="#64748B" strokeWidth="1.5" />
            <rect x="210" y="68" width="90" height="8" rx="3" fill="#7C3AED" />
            <text x="255" y="62" textAnchor="middle" className="fill-slate-800 dark:fill-slate-100 text-[11px] font-mono font-bold">
              {rightConst}
            </text>
          </g>
          <circle cx="160" cy="34" r="5" fill="#06B6D4" />
        </svg>
      </div>
    );
  }

  if (step.visualKind === 'fraction-bar') {
    const n1 = Number(p.n1 ?? 3);
    const d1 = Math.max(1, Number(p.d1 ?? 6));
    const n2 = Number(p.n2 ?? 2);
    const d2 = Math.max(1, Number(p.d2 ?? 6));
    const commonDen = Math.max(1, Number(p.commonDen ?? 6));
    const pct1 = Math.min(100, (n1 / d1) * 100);
    const pct2 = Math.min(100, (n2 / d2) * 100);

    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5 space-y-2.5">
        <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
          Fraction Strip Visual · Common Unit = 1/{commonDen}
        </div>
        <div className="space-y-2">
          <div className="flex items-center gap-2 text-xs font-mono">
            <span className="w-10 text-slate-700 dark:text-slate-300">{n1}/{d1}</span>
            <div className="flex-1 h-5 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden relative">
              <div className="h-full bg-blue-500 transition-all" style={{ width: `${pct1}%` }} />
            </div>
          </div>
          {n2 > 0 && (
            <div className="flex items-center gap-2 text-xs font-mono">
              <span className="w-10 text-slate-700 dark:text-slate-300">{n2}/{d2}</span>
              <div className="flex-1 h-5 rounded bg-slate-200 dark:bg-slate-800 overflow-hidden relative">
                <div className="h-full bg-cyan-500 transition-all" style={{ width: `${pct2}%` }} />
              </div>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (step.visualKind === 'triangle-proof') {
    const a = Number(p.a ?? 55);
    const b = Number(p.b ?? 65);
    const c = Number(p.c ?? 60);
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5">
        <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
          Interior Angles Visual ({a}° + {b}° + {c}° = 180°)
        </div>
        <svg viewBox="0 0 280 110" className="w-full h-24">
          <polygon points="45,92 235,92 145,22" fill="rgba(59,130,246,0.14)" stroke="#3B82F6" strokeWidth="2" />
          <text x="64" y="85" className="fill-blue-600 dark:fill-cyan-300 text-[11px] font-mono font-bold">{a}°</text>
          <text x="195" y="85" className="fill-blue-600 dark:fill-cyan-300 text-[11px] font-mono font-bold">{b}°</text>
          <text x="136" y="42" className="fill-violet-600 dark:fill-violet-300 text-[11px] font-mono font-bold">{c}°</text>
        </svg>
      </div>
    );
  }

  if (step.visualKind === 'area-grid') {
    const h = Number(p.height ?? 2);
    const wA = Number(p.widthA ?? 4);
    const wB = Number(p.widthB ?? 3);
    const totalW = Math.max(1, wA + wB);
    const splitPct = Math.round((wA / totalW) * 100);
    return (
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5 space-y-2">
        <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400">
          Split Area Model · Height {h} × ({wA} + {wB})
        </div>
        <div className="h-12 flex rounded-lg overflow-hidden border border-slate-300 dark:border-slate-700 font-mono text-xs text-white font-semibold">
          <div
            className="bg-blue-600 flex items-center justify-center"
            style={{ width: `${splitPct}%` }}
          >
            {h} × {wA}
          </div>
          {wB > 0 && (
            <div
              className="bg-violet-600 flex items-center justify-center border-l border-white/40"
              style={{ width: `${100 - splitPct}%` }}
            >
              {h} × {wB}
            </div>
          )}
        </div>
      </div>
    );
  }

  // number-line
  const start = Number(p.start ?? 0);
  const jump = Number(p.jump ?? 5);
  const end = Number(p.end ?? start + jump);
  return (
    <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5">
      <div className="text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-2">
        Number Line Jump: {start} {jump >= 0 ? `+ ${jump}` : `− ${Math.abs(jump)}`} = {end}
      </div>
      <div className="flex items-center justify-between px-4 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 font-mono text-xs">
        <span className="text-slate-600 dark:text-slate-300">Start: {start}</span>
        <span className="text-blue-600 dark:text-cyan-300 font-bold">
          {jump >= 0 ? `→ +${jump}` : `← ${jump}`}
        </span>
        <span className="text-emerald-600 dark:text-emerald-400 font-bold">Lands at: {end}</span>
      </div>
    </div>
  );
};

export const AskTutorDrawer: React.FC<AskTutorDrawerProps> = ({
  isOpen,
  question,
  focusedStep,
  activeMode,
  onChangeMode,
  onSelectStep,
  thread,
  onAppendMessage,
  onClearThread,
  onClose,
}) => {
  const [customPrompt, setCustomPrompt] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  // Compute instant deterministic grounded explanation for current step + mode
  const instantBreakdown = buildDeterministicStepTutor({
    question,
    step: focusedStep,
    mode: activeMode,
  });

  useEffect(() => {
    setCustomPrompt('');
  }, [question.id]);

  if (!isOpen) return null;

  const handleAskFollowUp = async (promptText: string, useLiveAi: boolean) => {
    const clean = promptText.trim();
    if (!clean) return;

    const studentMsg: TutorMessage = {
      id: `st-${Date.now()}`,
      role: 'student',
      mode: activeMode,
      stepNumber: focusedStep?.stepNumber,
      text: clean,
      source: 'deterministic-engine',
      timestamp: Date.now(),
    };
    onAppendMessage(studentMsg);
    setCustomPrompt('');

    if (!useLiveAi) {
      const detReply = buildDeterministicStepTutor({
        question,
        step: focusedStep,
        mode: activeMode,
        userPrompt: clean,
      });
      onAppendMessage({
        id: `tut-${Date.now() + 1}`,
        role: 'tutor',
        mode: activeMode,
        stepNumber: focusedStep?.stepNumber,
        text: detReply,
        source: 'deterministic-engine',
        timestamp: Date.now() + 1,
      });
      return;
    }

    setLoadingAi(true);
    try {
      const res = await fetch('/api/tutor/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          questionText: question.originalQuestion,
          concept: question.relevantConcept,
          formula: question.requiredFormula,
          stepNumber: focusedStep?.stepNumber,
          stepExpression: focusedStep?.expression,
          stepOperation: focusedStep?.operationSummary,
          stepRule: focusedStep?.ruleUsed,
          finalAnswer: `${question.finalAnswer}${question.units ? ` ${question.units}` : ''}`,
          mode: activeMode,
          userPrompt: clean,
          history: thread.slice(-6).map((m) => ({ role: m.role, text: m.text })),
        }),
      });

      const payload = (await res.json()) as { answer?: string; error?: string };
      if (!res.ok || !payload.answer) {
        const detFallback = buildDeterministicStepTutor({
          question,
          step: focusedStep,
          mode: activeMode,
          userPrompt: clean,
        });
        onAppendMessage({
          id: `err-${Date.now() + 1}`,
          role: 'tutor',
          mode: activeMode,
          stepNumber: focusedStep?.stepNumber,
          text: `${payload.error || 'Live Gemini AI tutor is currently unavailable.'}\n\nVerified Step-Engine Reference:\n${detFallback}`,
          source: 'error',
          timestamp: Date.now() + 1,
        });
      } else {
        onAppendMessage({
          id: `ai-${Date.now() + 1}`,
          role: 'tutor',
          mode: activeMode,
          stepNumber: focusedStep?.stepNumber,
          text: payload.answer,
          source: 'gemini-ai',
          timestamp: Date.now() + 1,
        });
      }
    } catch {
      const detFallback = buildDeterministicStepTutor({
        question,
        step: focusedStep,
        mode: activeMode,
        userPrompt: clean,
      });
      onAppendMessage({
        id: `neterr-${Date.now() + 1}`,
        role: 'tutor',
        mode: activeMode,
        stepNumber: focusedStep?.stepNumber,
        text: `Could not reach /api/tutor/ask (static preview or offline mode).\n\nVerified Step-Engine Reference:\n${detFallback}`,
        source: 'error',
        timestamp: Date.now() + 1,
      });
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <aside
      aria-label="ASK Tutor Panel"
      className="rounded-xl border border-blue-500/40 bg-white dark:bg-[#0D1424] flex flex-col overflow-hidden"
    >
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50 dark:bg-[#0A0F1C]">
        <div className="flex items-center gap-2 min-w-0">
          <HelpCircle className="w-4 h-4 text-blue-600 dark:text-cyan-300 shrink-0" />
          <div className="min-w-0">
            <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              ASK Tutor · Understand Any Step
            </div>
            <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
              {focusedStep
                ? `Focused on Step ${focusedStep.stepNumber}: ${focusedStep.expression}`
                : 'Focused on Full Question'}
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close ASK tutor"
          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Step Selector Bar */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
        <button
          type="button"
          onClick={() => onSelectStep(null)}
          className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors ${
            focusedStep === null
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
          }`}
        >
          Whole Question
        </button>
        {question.steps.map((s) => (
          <button
            key={s.stepNumber}
            type="button"
            onClick={() => onSelectStep(s)}
            className={`px-2.5 py-1 rounded-md text-[11px] font-mono font-medium whitespace-nowrap shrink-0 transition-colors ${
              focusedStep?.stepNumber === s.stepNumber
                ? 'bg-blue-600 text-white'
                : 'bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
            }`}
          >
            Step {s.stepNumber}
          </button>
        ))}
      </div>

      {/* 6 Explanation Modes */}
      <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800">
        <div className="text-[11px] text-slate-500 dark:text-slate-400 mb-1.5">
          Explanation Mode (6 Ways to Understand)
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {TUTOR_MODE_TABS.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => onChangeMode(tab.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                activeMode === tab.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500/40'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Body */}
      <div className="p-4 space-y-4 overflow-y-auto max-h-[540px]">
        {/* Interactive Visual Diagram for the Step */}
        <StepVisualDiagram step={focusedStep ?? question.steps[0] ?? null} />

        {/* Instant Verified Breakdown */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5 space-y-1.5">
          <div className="space-y-0.5">
            <div className="text-[11px] font-medium text-blue-600 dark:text-cyan-300">
              Instant Verified Breakdown · {activeMode.toUpperCase()}
            </div>
            {focusedStep && (
              <div className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                Rule: {focusedStep.ruleUsed}
              </div>
            )}
          </div>
          <p className="text-xs leading-relaxed text-slate-800 dark:text-slate-200 whitespace-pre-line">
            {instantBreakdown}
          </p>
        </div>

        {/* Quick Questions */}
        <div className="space-y-1.5">
          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Quick Step Questions
          </div>
          <div className="flex flex-wrap gap-1.5">
            {QUICK_STEP_QUESTIONS.map((qp) => (
              <button
                key={qp}
                type="button"
                disabled={loadingAi}
                onClick={() => handleAskFollowUp(qp, false)}
                className="text-left px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#070B14] hover:border-blue-500 text-[11px] text-slate-700 dark:text-slate-300 transition-colors"
              >
                {qp}
              </button>
            ))}
          </div>
        </div>

        {/* Saved Follow-Up Conversation */}
        {thread.length > 0 && (
          <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-slate-500 dark:text-slate-400 flex items-center gap-1">
                <MessageSquare className="w-3.5 h-3.5" /> Saved Tutor Thread ({thread.length})
              </span>
              <button
                type="button"
                onClick={onClearThread}
                className="inline-flex items-center gap-1 text-[11px] text-slate-500 hover:text-rose-500"
              >
                <RotateCcw className="w-3 h-3" /> Clear
              </button>
            </div>
            <div className="space-y-2">
              {thread.map((msg) => (
                <div
                  key={msg.id}
                  className={`rounded-lg p-3 text-xs leading-relaxed whitespace-pre-line ${
                    msg.role === 'student'
                      ? 'bg-blue-50 dark:bg-blue-950/30 border border-blue-500/30 text-slate-900 dark:text-slate-100 ml-4'
                      : msg.source === 'error'
                        ? 'bg-amber-50 dark:bg-amber-950/25 border border-amber-500/35 text-slate-800 dark:text-slate-200'
                        : 'bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200'
                  }`}
                >
                  <div className="text-[10px] font-medium text-slate-500 dark:text-slate-400 mb-1">
                    {msg.role === 'student'
                      ? `You${msg.stepNumber ? ` · Step ${msg.stepNumber}` : ''}`
                      : msg.source === 'gemini-ai'
                        ? `Gemini Math Tutor · ${msg.mode}`
                        : msg.source === 'error'
                          ? 'Tutor Fallback Notice'
                          : `Step Engine · ${msg.mode}`}
                  </div>
                  {msg.text}
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Custom Prompt Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handleAskFollowUp(customPrompt, true);
        }}
        className="p-3 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A0F1C] space-y-2"
      >
        <div className="flex gap-2">
          <input
            type="text"
            value={customPrompt}
            onChange={(e) => setCustomPrompt(e.target.value)}
            placeholder={
              focusedStep
                ? `Ask anything about Step ${focusedStep.stepNumber}...`
                : 'Ask a follow-up question...'
            }
            className="flex-1 min-w-0 px-3 py-2 rounded-lg bg-white dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={loadingAi || !customPrompt.trim()}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {loadingAi ? 'Asking...' : 'Ask AI'}
          </button>
        </div>
        <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
          <span>Offline / instant step check also works anytime</span>
          <button
            type="button"
            disabled={!customPrompt.trim()}
            onClick={() => handleAskFollowUp(customPrompt, false)}
            className="inline-flex items-center gap-1 text-blue-600 dark:text-cyan-300 hover:underline disabled:opacity-40"
          >
            <Send className="w-3 h-3" /> Instant Step Answer
          </button>
        </div>
      </form>
    </aside>
  );
};
