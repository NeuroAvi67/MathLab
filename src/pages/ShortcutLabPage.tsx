import React, { useState } from 'react';
import { Zap, CheckCircle2, AlertTriangle, HelpCircle } from 'lucide-react';
import { SHORTCUT_LAB_ITEMS } from '../data/shortcuts';
import { MathTex } from '../components/MathTex';
import { ShortcutItem } from '../math/types';

interface ShortcutLabPageProps {
  completedShortcutIds: string[];
  onCompleteShortcut: (shortcutId: string) => void;
}

export const ShortcutLabPage: React.FC<ShortcutLabPageProps> = ({
  completedShortcutIds,
  onCompleteShortcut,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [activeId, setActiveId] = useState<string>(SHORTCUT_LAB_ITEMS[0].id);
  const [answerInput, setAnswerInput] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; msg: string } | null>(null);
  const [showHint, setShowHint] = useState(false);

  const filtered =
    selectedCategory === 'all'
      ? SHORTCUT_LAB_ITEMS
      : SHORTCUT_LAB_ITEMS.filter((s) => s.category === selectedCategory);

  const activeShortcut: ShortcutItem =
    filtered.find((s) => s.id === activeId) ?? filtered[0] ?? SHORTCUT_LAB_ITEMS[0];

  const handleSelect = (id: string) => {
    setActiveId(id);
    setAnswerInput('');
    setFeedback(null);
    setShowHint(false);
  };

  const checkChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = answerInput.trim().toLowerCase().replace(/\s+/g, '');
    const expected = activeShortcut.challenge.expectedAnswer.toLowerCase().replace(/\s+/g, '');
    if (!cleaned) {
      setFeedback({ ok: false, msg: 'Enter your answer before checking.' });
      return;
    }
    if (cleaned === expected) {
      setFeedback({
        ok: true,
        msg: 'Exact! You applied the mental method and earned +20 XP.',
      });
      onCompleteShortcut(activeShortcut.id);
    } else {
      setFeedback({
        ok: false,
        msg: `Not quite (${answerInput}). Review the algebraic proof above or reveal the hint to check each step.`,
      });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-100">Shortcut Laboratory</h1>
          <p className="text-sm text-slate-400 mt-1">
            Fast mental techniques paired with their algebraic foundations and exact boundaries
          </p>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {[
            { id: 'all', label: 'All' },
            { id: 'multiplication', label: 'Multiplication' },
            { id: 'mental-arithmetic', label: 'Mental ±' },
            { id: 'percentage', label: 'Percentages' },
            { id: 'fractions', label: 'Fractions' },
            { id: 'divisibility', label: 'Divisibility' },
            { id: 'squares', label: 'Squares' },
            { id: 'algebra', label: 'Algebra' },
            { id: 'geometry', label: 'Geometry' },
          ].map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-2.5 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                selectedCategory === cat.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-[#0D1424] border border-slate-800 text-slate-400 hover:text-slate-100'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Shortcut List */}
        <div className="space-y-2.5">
          {filtered.map((item) => {
            const done = completedShortcutIds.includes(item.id);
            const active = activeShortcut.id === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleSelect(item.id)}
                className={`w-full text-left rounded-xl border p-4 transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-950/25'
                    : 'border-slate-800 bg-[#0D1424] hover:border-slate-700'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">
                    {item.classRange} · {item.category}
                  </span>
                  {done && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                </div>
                <div className="text-sm font-semibold text-slate-100 mt-1">{item.title}</div>
              </button>
            );
          })}
        </div>

        {/* Active Shortcut Deep Dive */}
        <div className="lg:col-span-2 rounded-xl border border-slate-800 bg-[#0D1424] p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-4">
            <div>
              <div className="text-xs text-cyan-300">
                {activeShortcut.classRange} · Foundation-Backed Method
              </div>
              <h2 className="text-xl font-bold text-slate-100 mt-1">{activeShortcut.title}</h2>
            </div>
            <Zap className="w-5 h-5 text-violet-400" />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2">
              <div className="text-xs font-medium text-cyan-300">1. The Shortcut</div>
              <p className="text-sm text-slate-200 leading-relaxed">{activeShortcut.theTrick}</p>
            </div>
            <div className="rounded-lg border border-blue-500/25 bg-blue-950/20 p-4 space-y-2">
              <div className="text-xs font-medium text-blue-300">2. Why It Works Mathematically</div>
              <p className="text-sm text-slate-200 leading-relaxed">{activeShortcut.whyItWorks}</p>
              <div className="pt-1 overflow-x-auto text-cyan-200">
                <MathTex latex={activeShortcut.formulaLatex} />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div className="rounded-lg border border-emerald-500/25 bg-emerald-950/15 p-4 space-y-1.5">
              <div className="font-medium text-emerald-300">3. When to Use It</div>
              <p className="text-slate-300 leading-relaxed">{activeShortcut.whenToUse}</p>
            </div>
            <div className="rounded-lg border border-amber-500/25 bg-amber-950/15 p-4 space-y-1.5">
              <div className="flex items-center gap-1.5 font-medium text-amber-300">
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>4. When NOT to Use It (Limitations)</span>
              </div>
              <p className="text-slate-300 leading-relaxed">{activeShortcut.whenNotToUse}</p>
            </div>
          </div>

          {/* Worked Example */}
          <div className="rounded-lg border border-slate-800 bg-[#070B14] p-4 space-y-2">
            <div className="text-xs font-medium text-slate-400">
              5. Worked Example: <span className="font-mono text-slate-100">{activeShortcut.workedExample.problem}</span>
            </div>
            <ul className="space-y-1 text-xs font-mono text-cyan-200">
              {activeShortcut.workedExample.steps.map((st, idx) => (
                <li key={idx}>• {st}</li>
              ))}
            </ul>
          </div>

          {/* Interactive Practice Challenge */}
          <form onSubmit={checkChallenge} className="rounded-xl border border-violet-500/30 bg-violet-950/15 p-4 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="text-sm font-semibold text-slate-100">
                6. Practice Challenge: {activeShortcut.challenge.prompt}
              </div>
              <button
                type="button"
                onClick={() => setShowHint((h) => !h)}
                className="inline-flex items-center gap-1 text-xs text-violet-300 hover:text-violet-200"
              >
                <HelpCircle className="w-3.5 h-3.5" /> {showHint ? 'Hide Hint' : 'Hint'}
              </button>
            </div>

            {showHint && (
              <div className="text-xs text-violet-200 bg-[#070B14]/70 rounded p-2.5">
                {activeShortcut.challenge.hint}
              </div>
            )}

            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                aria-label="Shortcut challenge answer"
                placeholder="Type your mental result..."
                value={answerInput}
                onChange={(e) => setAnswerInput(e.target.value)}
                className="flex-1 min-w-[180px] px-3 py-2 rounded-lg bg-[#070B14] border border-slate-700 font-mono text-sm text-slate-100 focus:outline-none focus:border-violet-400"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors"
              >
                Check Answer
              </button>
            </div>

            {feedback && (
              <div
                className={`text-xs rounded-lg p-3 border ${
                  feedback.ok
                    ? 'bg-emerald-950/30 border-emerald-500/40 text-emerald-200'
                    : 'bg-amber-950/30 border-amber-500/40 text-amber-200'
                }`}
              >
                {feedback.msg}
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
};
