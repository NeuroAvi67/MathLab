import React from 'react';
import {
  ArrowRight,
  Award,
  BookOpen,
  Compass,
  Flame,
  GraduationCap,
  Library,
  Search,
  Sparkles,
  Target,
  TrendingUp,
} from 'lucide-react';
import { CURRICULUM_CATEGORIES, CURRICULUM_CONCEPTS } from '../data/curriculum';
import { PRACTICE_BANK } from '../data/practiceBank';
import { ACHIEVEMENTS_CATALOG, getLevelFromXp, getTodayKey, getWeakTopics } from '../state/progressStore';
import { ClassLevel, NavPageId, UserProgressState } from '../math/types';
import { UserCustomizationSettings } from '../state/settingsStore';

interface DashboardPageProps {
  progress: UserProgressState;
  settings?: UserCustomizationSettings;
  onSelectClass: (cls: ClassLevel) => void;
  onNavigate: (page: NavPageId, conceptId?: string) => void;
  onRunSearch: (query: string) => void;
  onStartDailyChallenge: () => void;
}

const QUICK_SEARCH_PROMPTS = [
  'Why is the sum of triangle angles 180?',
  'What is an algebraic expression?',
  'How do fractions work?',
  'Why do negative numbers multiply to positive numbers?',
];

export const DashboardPage: React.FC<DashboardPageProps> = ({
  progress,
  settings,
  onSelectClass,
  onNavigate,
  onRunSearch,
  onStartDailyChallenge,
}) => {
  const [heroSearch, setHeroSearch] = React.useState('');
  const levelInfo = getLevelFromXp(progress.xp);
  const weakTopics = getWeakTopics(progress);
  const accuracy =
    progress.totalQuestionsAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalQuestionsAnswered) * 100)
      : 100;

  const dailyDone = progress.dailyChallengeCompletedDate === getTodayKey();
  const dailyQuestion = PRACTICE_BANK[0];

  const recentConcepts = progress.exploredConceptIds
    .slice(0, 3)
    .map((id) => CURRICULUM_CONCEPTS.find((c) => c.id === id))
    .filter((c): c is NonNullable<typeof c> => Boolean(c));

  const levelSpan = levelInfo.nextLevelXp - levelInfo.currentLevelXp;
  const levelPct = Math.min(
    100,
    Math.round(((progress.xp - levelInfo.currentLevelXp) / (levelSpan || 1)) * 100)
  );

  const isCompact = settings?.dashboardLayout === 'compact';

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroSearch.trim()) return;
    onRunSearch(heroSearch.trim());
  };

  return (
    <div className={isCompact ? 'space-y-5' : 'space-y-8'}>
      {/* Hero Laboratory Banner + Class Selector + Search */}
      <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 lg:p-8 space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
          <div className="lg:col-span-2 space-y-4">
            <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
              DAV & NCERT Aligned · Class {progress.selectedClass} Focus · Interactive Visual & Examination Ecosystem
            </div>
            <h1 className="text-3xl lg:text-4xl font-bold text-slate-900 dark:text-slate-100 leading-tight text-balance">
              Understand Why Every Mathematical Idea Works
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-300 max-w-2xl leading-relaxed">
              Study DAV and NCERT chapters step by step, manipulate algebra tiles and triangles live, test yourself in timed school-style exams, and fix exact misconceptions.
            </p>

            {/* Mathematical Search Bar */}
            <form onSubmit={handleSearchSubmit} className="flex flex-wrap gap-2 pt-1 max-w-2xl">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  aria-label="Search any mathematical concept"
                  placeholder="Ask: Why is the sum of triangle angles 180?"
                  value={heroSearch}
                  onChange={(e) => setHeroSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
                />
              </div>
              <button
                type="submit"
                className="px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-sm font-semibold text-white transition-colors whitespace-nowrap shrink-0"
              >
                Explore Concept
              </button>
            </form>

            <div className="flex flex-wrap items-center gap-2 text-xs">
              <span className="text-slate-500 dark:text-slate-400">Try asking:</span>
              {QUICK_SEARCH_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => onRunSearch(q)}
                  className="text-blue-600 dark:text-cyan-300 hover:underline underline-offset-4 transition-colors text-left"
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          {/* Class Selector & Daily Challenge Card */}
          <div className="space-y-4">
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2.5">
              <div className="text-xs font-medium text-slate-600 dark:text-slate-400">
                Select Class Level (DAV & NCERT 1–8)
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {([1, 2, 3, 4, 5, 6, 7, 8] as ClassLevel[]).map((cls) => (
                  <button
                    key={cls}
                    type="button"
                    onClick={() => onSelectClass(cls)}
                    className={`py-2 rounded-lg text-xs font-mono font-semibold transition-colors ${
                      progress.selectedClass === cls
                        ? 'bg-blue-600 text-white'
                        : 'bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:border-blue-500'
                    }`}
                  >
                    Cl {cls}
                  </button>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-violet-500/30 bg-violet-50 dark:bg-violet-950/20 p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-violet-700 dark:text-violet-300">
                  Daily Mathematical Challenge
                </span>
                <Sparkles className="w-4 h-4 text-violet-600 dark:text-violet-300" />
              </div>
              <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                {dailyQuestion.prompt}
              </p>
              <button
                type="button"
                onClick={onStartDailyChallenge}
                className="w-full py-2 rounded-lg bg-violet-600 hover:bg-violet-500 text-xs font-semibold text-white transition-colors"
              >
                {dailyDone ? 'Completed Today (+60 XP) · Review' : 'Solve Daily Challenge'}
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Quick Launch Strip: DAV / NCERT / Exam Bank / Exam Centre */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => onNavigate('dav-textbooks')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 hover:border-blue-500 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between text-blue-600 dark:text-cyan-300">
            <Library className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            DAV Textbooks (Cl {progress.selectedClass})
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Concept intro, proofs, examples & PDF upload
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('ncert-textbooks')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 hover:border-blue-500 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between text-blue-600 dark:text-cyan-300">
            <BookOpen className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            NCERT Textbooks (Cl {progress.selectedClass})
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            Structured A–F chapter & exercise guide
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exam-questions')}
          className="text-left rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 hover:border-blue-500 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between text-violet-600 dark:text-violet-300">
            <Target className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Examination Questions
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            14 formats with step-wise marking schemes
          </div>
        </button>

        <button
          type="button"
          onClick={() => onNavigate('exam-centre')}
          className="text-left rounded-xl border border-blue-500/40 bg-blue-50 dark:bg-blue-950/25 p-4 hover:border-blue-500 transition-colors space-y-1.5"
        >
          <div className="flex items-center justify-between text-blue-600 dark:text-cyan-300">
            <GraduationCap className="w-4 h-4" />
            <ArrowRight className="w-3.5 h-3.5" />
          </div>
          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Examination Centre
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300">
            Timed Unit, Half-Yearly & Weakness mock exams
          </div>
        </button>
      </section>

      {/* 4-column KPI Strip */}
      <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Level {levelInfo.level} · {levelInfo.title}</span>
            <TrendingUp className="w-4 h-4 text-blue-500 dark:text-cyan-400" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {progress.xp} XP
          </div>
          <div className="h-1.5 rounded-full bg-slate-200 dark:bg-slate-800 overflow-hidden">
            <div className="h-full bg-cyan-500" style={{ width: `${levelPct}%` }} />
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Reasoning Accuracy</span>
            <Target className="w-4 h-4 text-blue-500" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {progress.totalQuestionsAnswered > 0 ? `${accuracy}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            {progress.totalCorrect} / {progress.totalQuestionsAnswered} verified
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Learning Streak</span>
            <Flame className="w-4 h-4 text-amber-500" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {progress.streakDays} {progress.streakDays === 1 ? 'Day' : 'Days'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400">
            {progress.exploredConceptIds.length} concepts explored
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-1.5">
          <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>Achievements</span>
            <Award className="w-4 h-4 text-violet-500" />
          </div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums">
            {Object.keys(progress.achievements).length} / {ACHIEVEMENTS_CATALOG.length}
          </div>
          <button
            type="button"
            onClick={() => onNavigate('progress')}
            className="text-xs text-blue-600 dark:text-cyan-300 hover:underline"
          >
            View Performance Report →
          </button>
        </div>
      </section>

      {/* Interactive Laboratories Spotlight */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-100">
            Interactive Mathematical Laboratories
          </h2>
          <button
            type="button"
            onClick={() => onNavigate('explore')}
            className="text-xs text-blue-600 dark:text-cyan-300 hover:underline"
          >
            Browse Full Class 1–8 Curriculum →
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {CURRICULUM_CATEGORIES.map((cat) => (
            <div
              key={cat.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 flex flex-col justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
            >
              <div className="space-y-2">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {cat.topicsList.length} Topics · DAV & NCERT Class 1–8
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {cat.title}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  {cat.subtitle}
                </p>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-slate-200 dark:border-slate-800/70">
                <button
                  type="button"
                  onClick={() => onNavigate(cat.targetLabPage)}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 dark:text-cyan-300 hover:underline"
                >
                  <span>Open Lab</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('practice-arena')}
                  className="text-xs text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200"
                >
                  Practice
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Weak Concept Identification & Recently Explored */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <Compass className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Weak Concept Identification
            </h2>
          </div>
          {weakTopics.length === 0 ? (
            <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
              No weak concepts flagged yet. Solve problems in the Practice Arena or Examination Centre—our Mistake Detection Engine automatically spots recurring error patterns and builds a custom revision plan here.
            </p>
          ) : (
            <div className="space-y-2">
              {weakTopics.slice(0, 3).map((wt) => {
                const concept = CURRICULUM_CONCEPTS.find((c) => c.id === wt.topicId);
                return (
                  <div
                    key={wt.topicId}
                    className="rounded-lg border border-amber-500/25 bg-amber-50 dark:bg-amber-950/15 p-3 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                        {concept?.title ?? wt.topicId}
                      </div>
                      <div className="text-[11px] text-amber-700 dark:text-amber-300 font-mono tabular-nums">
                        Accuracy: {wt.accuracy}% ({wt.attempted} attempts)
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onNavigate('explore', concept?.id)}
                      className="px-3 py-1.5 rounded-lg bg-amber-600/20 border border-amber-500/40 text-xs font-medium text-amber-800 dark:text-amber-200"
                    >
                      Revise Concept
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-blue-500 dark:text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recently Explored Concepts
            </h2>
          </div>
          {recentConcepts.length === 0 ? (
            <div className="space-y-2">
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Start by inspecting a visual proof—every explored concept adds to your laboratory logbook.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('explore', 'triangle-angle-sum-180')}
                className="px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-medium text-white"
              >
                Explore: Why Triangle Angles Sum to 180°
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {recentConcepts.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => onNavigate('explore', c.id)}
                  className="w-full text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 hover:border-slate-300 dark:hover:border-slate-700 transition-colors flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {c.title}
                    </div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Class {c.classes.join(', ')} · {c.category}
                    </div>
                  </div>
                  <ArrowRight className="w-3.5 h-3.5 text-blue-500 dark:text-cyan-400 shrink-0" />
                </button>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
