import React from 'react';
import { Check, Palette, RotateCcw, Sliders } from 'lucide-react';
import { ClassLevel, ExamQuestionFormat } from '../math/types';
import {
  AccentColorId,
  createDefaultSettings,
  LearningStyleId,
  UserCustomizationSettings,
} from '../state/settingsStore';

interface CustomizationSettingsPageProps {
  settings: UserCustomizationSettings;
  onUpdateSettings: (next: UserCustomizationSettings) => void;
}

const ACCENT_OPTIONS: Array<{ id: AccentColorId; label: string; swatchClass: string }> = [
  { id: 'blue', label: 'Electric Blue', swatchClass: 'bg-blue-600' },
  { id: 'cyan', label: 'Lab Cyan', swatchClass: 'bg-cyan-600' },
  { id: 'violet', label: 'Prism Violet', swatchClass: 'bg-violet-600' },
  { id: 'emerald', label: 'Proof Emerald', swatchClass: 'bg-emerald-600' },
];

const LEARNING_STYLES: Array<{
  id: LearningStyleId;
  title: string;
  desc: string;
}> = [
  {
    id: 'visual',
    title: 'Visual Learner',
    desc: 'Prioritizes dynamic diagrams, algebra tiles, geometric proofs, and visual explanations first.',
  },
  {
    id: 'step-by-step',
    title: 'Step-by-Step Learner',
    desc: 'Focuses on structured derivations, line-by-line reasoning, and explicit marking-scheme habits.',
  },
  {
    id: 'challenge',
    title: 'Challenge Learner',
    desc: 'Surfaces harder HOTS problems, multi-step proofs, and timed exam mode right away.',
  },
];

const FORMAT_OPTIONS: Array<{ id: ExamQuestionFormat; label: string }> = [
  { id: 'mcq', label: 'MCQ' },
  { id: 'very-short', label: 'Very Short (1m)' },
  { id: 'short-answer', label: 'Short Answer (2–3m)' },
  { id: 'long-answer', label: 'Long Answer (4m)' },
  { id: 'assertion-reason', label: 'Assertion & Reason' },
  { id: 'case-based', label: 'Case-Based' },
  { id: 'word-problem', label: 'Word Problems' },
  { id: 'diagram-based', label: 'Diagram-Based' },
  { id: 'hots', label: 'HOTS' },
];

export const CustomizationSettingsPage: React.FC<CustomizationSettingsPageProps> = ({
  settings,
  onUpdateSettings,
}) => {
  const update = <K extends keyof UserCustomizationSettings>(
    key: K,
    value: UserCustomizationSettings[K]
  ) => {
    onUpdateSettings({ ...settings, [key]: value });
  };

  const applyLearningStyle = (style: LearningStyleId) => {
    const explanationDepth =
      style === 'visual' ? 'visual' : style === 'step-by-step' ? 'simple' : 'deep';
    const learningDifficulty =
      style === 'challenge' ? 'challenge' : settings.learningDifficulty;
    onUpdateSettings({
      ...settings,
      learningStyle: style,
      explanationDepth,
      learningDifficulty,
    });
  };

  const toggleFormat = (fmt: ExamQuestionFormat) => {
    const exists = settings.preferredQuestionFormats.includes(fmt);
    const next = exists
      ? settings.preferredQuestionFormats.filter((f) => f !== fmt)
      : [...settings.preferredQuestionFormats, fmt];
    if (next.length > 0) update('preferredQuestionFormats', next);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Customization & Study Preferences
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Tailor theme, visual contrast, learning style, exam timer defaults, and daily goals—saved automatically in your browser
          </p>
        </div>
        <button
          type="button"
          onClick={() => onUpdateSettings(createDefaultSettings())}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1424] text-xs font-medium text-slate-700 dark:text-slate-300 hover:border-blue-500"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Restore Defaults
        </button>
      </div>

      {/* Theme & Visual Contrast */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-5">
        <div className="flex items-center gap-2">
          <Palette className="w-4 h-4 text-blue-500 dark:text-cyan-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Appearance & Theme Mode
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
          <div className="space-y-2">
            <div className="font-medium text-slate-700 dark:text-slate-300">Theme Surface</div>
            <div className="grid grid-cols-2 gap-2">
              {(['dark', 'light'] as const).map((mode) => (
                <button
                  key={mode}
                  type="button"
                  onClick={() => update('theme', mode)}
                  className={`py-2.5 px-3 rounded-lg border text-left font-medium transition-colors ${
                    settings.theme === mode
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {mode === 'dark' ? 'Dark Laboratory' : 'Light Study Paper'}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-2">
            <div className="font-medium text-slate-700 dark:text-slate-300">Accent Palette</div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {ACCENT_OPTIONS.map((acc) => (
                <button
                  key={acc.id}
                  type="button"
                  onClick={() => update('accentColor', acc.id)}
                  className={`flex items-center gap-2 px-2.5 py-2 rounded-lg border transition-colors ${
                    settings.accentColor === acc.id
                      ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30 text-slate-900 dark:text-slate-100 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] text-slate-600 dark:text-slate-400'
                  }`}
                >
                  <span className={`w-3 h-3 rounded-full shrink-0 ${acc.swatchClass}`} />
                  <span className="truncate">{acc.label.split(' ')[1]}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2 border-t border-slate-200 dark:border-slate-800">
          <div className="space-y-1.5">
            <div className="font-medium text-slate-700 dark:text-slate-300">Dashboard Layout</div>
            <div className="flex gap-2">
              {(['standard', 'compact'] as const).map((layout) => (
                <button
                  key={layout}
                  type="button"
                  onClick={() => update('dashboardLayout', layout)}
                  className={`flex-1 py-2 rounded-lg border capitalize ${
                    settings.dashboardLayout === layout
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                      : 'bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {layout}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-medium text-slate-700 dark:text-slate-300">Animation Intensity</div>
            <div className="flex gap-2">
              {(['full', 'reduced'] as const).map((anim) => (
                <button
                  key={anim}
                  type="button"
                  onClick={() => update('animationIntensity', anim)}
                  className={`flex-1 py-2 rounded-lg border capitalize ${
                    settings.animationIntensity === anim
                      ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                      : 'bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {anim}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-medium text-slate-700 dark:text-slate-300">Language Support</div>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => update('language', 'english')}
                className={`flex-1 py-2 rounded-lg border ${
                  settings.language === 'english'
                    ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => update('language', 'bilingual-hinglish')}
                className={`flex-1 py-2 rounded-lg border ${
                  settings.language === 'bilingual-hinglish'
                    ? 'bg-blue-600 border-blue-600 text-white font-semibold'
                    : 'bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                }`}
              >
                English + Hinglish
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Learning Style Mode Selector */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Sliders className="w-4 h-4 text-blue-500 dark:text-cyan-400" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Learning Style Profile & Difficulty
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {LEARNING_STYLES.map((st) => {
            const active = settings.learningStyle === st.id;
            return (
              <button
                key={st.id}
                type="button"
                onClick={() => applyLearningStyle(st.id)}
                className={`text-left rounded-xl border p-4 space-y-1.5 transition-colors ${
                  active
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/30'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {st.title}
                  </span>
                  {active && <Check className="w-4 h-4 text-blue-600 dark:text-cyan-300" />}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">{st.desc}</p>
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs pt-2">
          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">Default Explanation Depth</span>
            <select
              value={settings.explanationDepth}
              onChange={(e) =>
                update('explanationDepth', e.target.value as 'simple' | 'visual' | 'deep')
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="simple">Simple Step-by-Step</option>
              <option value="visual">Visual Diagram Focus</option>
              <option value="deep">Deep Mathematical Proof</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">Default Practice Difficulty</span>
            <select
              value={settings.learningDifficulty}
              onChange={(e) =>
                update(
                  'learningDifficulty',
                  e.target.value as 'foundation' | 'intermediate' | 'challenge'
                )
              }
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="foundation">Foundation</option>
              <option value="intermediate">Intermediate</option>
              <option value="challenge">Challenge / HOTS</option>
            </select>
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">Default Class Level</span>
            <select
              value={settings.defaultClass}
              onChange={(e) => update('defaultClass', Number(e.target.value) as ClassLevel)}
              className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {/* Exam & Daily Goal Preferences */}
      <section className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4 text-xs">
        <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
          Examination Defaults & Daily Study Goals
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">
              Default Exam Timer (Minutes): <strong className="font-mono">{settings.defaultExamDurationMinutes}m</strong>
            </span>
            <input
              type="range"
              min={10}
              max={120}
              step={5}
              value={settings.defaultExamDurationMinutes}
              onChange={(e) => update('defaultExamDurationMinutes', Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">
              Daily XP Target: <strong className="font-mono">{settings.dailyXpGoal} XP</strong>
            </span>
            <input
              type="range"
              min={50}
              max={300}
              step={25}
              value={settings.dailyXpGoal}
              onChange={(e) => update('dailyXpGoal', Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>

          <label className="space-y-1">
            <span className="text-slate-600 dark:text-slate-400">
              Daily Questions Target: <strong className="font-mono">{settings.dailyQuestionGoal} Qs</strong>
            </span>
            <input
              type="range"
              min={3}
              max={25}
              step={1}
              value={settings.dailyQuestionGoal}
              onChange={(e) => update('dailyQuestionGoal', Number(e.target.value))}
              className="w-full lab-slider"
            />
          </label>
        </div>

        <div className="space-y-2 pt-2">
          <div className="font-medium text-slate-700 dark:text-slate-300">
            Preferred Examination Formats
          </div>
          <div className="flex flex-wrap gap-2">
            {FORMAT_OPTIONS.map((opt) => {
              const active = settings.preferredQuestionFormats.includes(opt.id);
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => toggleFormat(opt.id)}
                  className={`px-3 py-1.5 rounded-lg border transition-colors ${
                    active
                      ? 'bg-blue-600 border-blue-600 text-white font-medium'
                      : 'bg-slate-50 dark:bg-[#070B14] border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex flex-wrap gap-6 pt-2">
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={settings.soundEffects}
              onChange={(e) => update('soundEffects', e.target.checked)}
            />
            <span>Subtle audio feedback cues</span>
          </label>
          <label className="flex items-center gap-2 text-slate-700 dark:text-slate-300">
            <input
              type="checkbox"
              checked={settings.questionDisplayCompact}
              onChange={(e) => update('questionDisplayCompact', e.target.checked)}
            />
            <span>Compact question card spacing</span>
          </label>
        </div>
      </section>
    </div>
  );
};
