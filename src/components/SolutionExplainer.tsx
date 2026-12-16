import React, { useState } from 'react';
import { Eye, Lightbulb, Layers, CheckCircle2, AlertTriangle, Zap } from 'lucide-react';
import { ExplanationLevel, SolutionExplainerData } from '../math/types';
import { MathTex } from './MathTex';

interface SolutionExplainerProps {
  explainer: SolutionExplainerData;
  title?: string;
}

export const SolutionExplainer: React.FC<SolutionExplainerProps> = ({ explainer, title }) => {
  const [level, setLevel] = useState<ExplanationLevel>('simple');
  const [revealSimilar, setRevealSimilar] = useState(false);

  return (
    <div className="rounded-xl border border-slate-800 bg-[#0D1424] p-5 space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div>
          <h3 className="text-base font-semibold text-slate-100">
            {title ?? 'Complete 9-Step Mathematical Explainer'}
          </h3>
          <p className="text-xs text-slate-400 mt-0.5">
            Switch between Simple, Visual, and Deep mathematical reasoning
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#070B14] border border-slate-800">
          {(
            [
              { id: 'simple', label: 'Simple', icon: Lightbulb },
              { id: 'visual', label: 'Visual', icon: Eye },
              { id: 'deep', label: 'Deep', icon: Layers },
            ] as const
          ).map(({ id, label, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setLevel(id)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                level === id
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-400 hover:text-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Level-adaptive intuition banner */}
      <div className="rounded-lg border border-blue-500/25 bg-blue-950/20 p-4">
        <div className="text-xs font-medium text-cyan-300 mb-1.5">
          {level === 'simple'
            ? 'Simple Intuition'
            : level === 'visual'
            ? 'Visual Mental Model'
            : 'Deep Mathematical Principle'}
        </div>
        <p className="text-sm text-slate-200 leading-relaxed">{explainer.levels[level]}</p>
      </div>

      {/* 1. Given / 2. Finding / 3. Concept */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div className="rounded-lg border border-slate-800 bg-[#0A101D] p-3.5">
          <div className="text-xs text-slate-400 mb-1">1. What is Given</div>
          <div className="text-sm text-slate-100">{explainer.given}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0A101D] p-3.5">
          <div className="text-xs text-slate-400 mb-1">2. What We Are Finding</div>
          <div className="text-sm text-slate-100">{explainer.finding}</div>
        </div>
        <div className="rounded-lg border border-slate-800 bg-[#0A101D] p-3.5">
          <div className="text-xs text-slate-400 mb-1">3. Concept Applied</div>
          <div className="text-sm text-cyan-300 font-medium">{explainer.concept}</div>
        </div>
      </div>

      {/* 4 & 5. Step-by-step solution + WHY each step works */}
      <div className="space-y-2.5">
        <div className="text-xs font-medium text-slate-300">
          4 & 5. Step-by-Step Solution & Why Each Step Works
        </div>
        <div className="space-y-2">
          {explainer.steps.map((step, idx) => (
            <div
              key={idx}
              className="rounded-lg border border-slate-800/90 bg-[#090E1A] p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div className="flex items-center gap-3">
                <span className="w-6 h-6 rounded-md bg-blue-500/15 text-blue-300 font-mono text-xs flex items-center justify-center shrink-0">
                  {idx + 1}
                </span>
                <div className="text-sm text-slate-100 overflow-x-auto">
                  <MathTex latex={step.expression} />
                </div>
              </div>
              <div className="text-xs text-slate-300 sm:text-right sm:max-w-md">
                {step.why}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 6. Common Mistakes & 7. Visual Summary & 8. Faster Method */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="rounded-lg border border-amber-500/25 bg-amber-950/15 p-3.5 space-y-2">
          <div className="flex items-center gap-1.5 text-xs font-medium text-amber-300">
            <AlertTriangle className="w-3.5 h-3.5" />
            <span>6. Common Mistakes to Watch For</span>
          </div>
          <ul className="space-y-1.5 text-xs text-slate-300 list-disc list-inside">
            {explainer.commonMistakes.map((m, i) => (
              <li key={i}>{m}</li>
            ))}
          </ul>
        </div>

        <div className="rounded-lg border border-slate-800 bg-[#0A101D] p-3.5 space-y-2.5">
          <div>
            <div className="text-xs font-medium text-cyan-300 mb-1">7. Visual Explanation</div>
            <p className="text-xs text-slate-300 leading-relaxed">{explainer.visualSummary}</p>
          </div>
          {explainer.fasterMethod && (
            <div className="pt-2 border-t border-slate-800/80">
              <div className="flex items-center gap-1.5 text-xs font-medium text-violet-300 mb-1">
                <Zap className="w-3.5 h-3.5" />
                <span>8. Faster Solving Method</span>
              </div>
              <p className="text-xs text-slate-300 leading-relaxed">{explainer.fasterMethod}</p>
            </div>
          )}
        </div>
      </div>

      {/* 9. Similar Practice Question */}
      <div className="rounded-lg border border-slate-800 bg-[#0A101D] p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div className="text-xs text-slate-400">9. Try a Similar Question</div>
          <div className="text-sm text-slate-100 mt-0.5">{explainer.similarQuestion.prompt}</div>
        </div>
        <button
          type="button"
          onClick={() => setRevealSimilar((v) => !v)}
          className="px-3 py-1.5 rounded-lg border border-slate-700 bg-slate-900 hover:bg-slate-800 text-xs font-medium text-cyan-300 transition-colors whitespace-nowrap shrink-0"
        >
          {revealSimilar ? (
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              Answer: {explainer.similarQuestion.answer}
            </span>
          ) : (
            'Reveal Check Answer'
          )}
        </button>
      </div>
    </div>
  );
};
