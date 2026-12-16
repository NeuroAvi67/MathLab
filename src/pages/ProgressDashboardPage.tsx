import React, { useState } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { Award, AlertTriangle, RotateCcw, CheckCircle2, FileCheck2 } from 'lucide-react';
import {
  ACHIEVEMENTS_CATALOG,
  getLevelFromXp,
  getWeakTopics,
} from '../state/progressStore';
import { CURRICULUM_CONCEPTS } from '../data/curriculum';
import { NavPageId, UserProgressState } from '../math/types';

interface ProgressDashboardPageProps {
  progress: UserProgressState;
  onResetProgress: () => void;
  onNavigate: (page: NavPageId, conceptId?: string) => void;
}

export const ProgressDashboardPage: React.FC<ProgressDashboardPageProps> = ({
  progress,
  onResetProgress,
  onNavigate,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const levelInfo = getLevelFromXp(progress.xp);
  const weakTopics = getWeakTopics(progress);
  const accuracy =
    progress.totalQuestionsAnswered > 0
      ? Math.round((progress.totalCorrect / progress.totalQuestionsAnswered) * 100)
      : 0;

  const examHistory = progress.examHistory ?? [];
  const latestExamPct = examHistory[0]?.percentage;
  const avgSecondsPerQ =
    examHistory.length > 0
      ? Math.round(
          examHistory.reduce((s, e) => s + e.avgSecondsPerQuestion, 0) / examHistory.length
        )
      : 0;

  const examTrendData = [...examHistory]
    .reverse()
    .map((e, i) => ({
      attempt: `Exam ${i + 1}`,
      score: e.percentage,
      board: `${e.curriculum} Cl ${e.classLevel}`,
    }));

  const topicChartData = Object.entries(progress.topicStats).map(([topicId, stat]) => {
    const concept = CURRICULUM_CONCEPTS.find((c) => c.id === topicId);
    const label = concept ? concept.title : topicId;
    return {
      name: label.length > 16 ? `${label.slice(0, 14)}…` : label,
      accuracy: Math.round((stat.correct / Math.max(1, stat.attempted)) * 100),
      attempts: stat.attempted,
    };
  });

  const mistakeBreakdown = Object.entries(progress.mistakeCounts).sort((a, b) => b[1] - a[1]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            My Performance & Exam Analytics
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            Examination scores, improvement over time, chapter accuracy, average response pace, and recurring mistake patterns
          </p>
        </div>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1424] text-xs text-slate-700 dark:text-slate-300 hover:border-blue-500"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset Progress
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <span className="text-xs text-amber-600 dark:text-amber-300">Clear all local progress?</span>
            <button
              type="button"
              onClick={() => {
                onResetProgress();
                setConfirmReset(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-rose-600 text-xs font-semibold text-white"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirmReset(false)}
              className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs text-slate-700 dark:text-slate-300"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Rank & Experience</div>
          <div className="text-2xl font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums mt-1">
            {progress.xp} XP
          </div>
          <div className="text-xs text-slate-600 dark:text-slate-300 mt-1">
            Level {levelInfo.level} · {levelInfo.title}
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Overall Accuracy</div>
          <div className="text-2xl font-mono font-bold text-slate-900 dark:text-slate-100 tabular-nums mt-1">
            {progress.totalQuestionsAnswered > 0 ? `${accuracy}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {progress.totalCorrect} / {progress.totalQuestionsAnswered} verified
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Latest Exam Score</div>
          <div className="text-2xl font-mono font-bold text-emerald-600 dark:text-emerald-300 tabular-nums mt-1">
            {latestExamPct !== undefined ? `${latestExamPct}%` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {examHistory.length} {examHistory.length === 1 ? 'exam' : 'exams'} completed
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Avg Time / Question</div>
          <div className="text-2xl font-mono font-bold text-violet-600 dark:text-violet-300 tabular-nums mt-1">
            {avgSecondsPerQ > 0 ? `${avgSecondsPerQ}s` : '—'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Exam response pace
          </div>
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4">
          <div className="text-xs text-slate-500 dark:text-slate-400">Active Streak</div>
          <div className="text-2xl font-mono font-bold text-amber-600 dark:text-amber-300 tabular-nums mt-1">
            {progress.streakDays} {progress.streakDays === 1 ? 'Day' : 'Days'}
          </div>
          <div className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            {progress.exploredConceptIds.length} concepts explored
          </div>
        </div>
      </div>

      {/* Exam Score Trend & Topic Accuracy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Examination Score Improvement Over Time (%)
          </h2>
          {examTrendData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
              <p>Complete a test in the Examination Centre to chart score growth.</p>
              <button
                type="button"
                onClick={() => onNavigate('exam-centre')}
                className="px-3.5 py-2 rounded-lg bg-blue-600 text-xs font-medium text-white"
              >
                Open Examination Centre
              </button>
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={examTrendData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="attempt" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip />
                  <Line type="monotone" dataKey="score" stroke="#2563EB" strokeWidth={2.5} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Accuracy by Topic (%)
          </h2>
          {topicChartData.length === 0 ? (
            <div className="h-56 flex flex-col items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400 space-y-2">
              <p>Solve questions in the Practice Arena or Exam Centre to chart topic mastery.</p>
              <button
                type="button"
                onClick={() => onNavigate('practice-arena')}
                className="px-3.5 py-2 rounded-lg bg-blue-600 text-xs font-medium text-white"
              >
                Open Practice Arena
              </button>
            </div>
          ) : (
            <div className="h-60">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={topicChartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                  <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} />
                  <YAxis domain={[0, 100]} stroke="#94A3B8" fontSize={11} />
                  <Tooltip />
                  <Bar dataKey="accuracy" fill="#06B6D4" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Recent Examinations Table & Mistake Diagnostics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <FileCheck2 className="w-4 h-4 text-blue-500 dark:text-cyan-400" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Examinations
            </h2>
          </div>
          {examHistory.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No completed examinations recorded yet.
            </p>
          ) : (
            <div className="space-y-2 text-xs">
              {examHistory.slice(0, 5).map((ex) => (
                <div
                  key={ex.id}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] px-3.5 py-2.5 flex items-center justify-between gap-2"
                >
                  <div>
                    <div className="font-semibold text-slate-900 dark:text-slate-100 capitalize">
                      {ex.curriculum} Class {ex.classLevel} · {ex.mode.replace('-', ' ')}
                    </div>
                    <div className="text-slate-500 dark:text-slate-400">
                      {new Date(ex.timestamp).toLocaleDateString()} · {ex.avgSecondsPerQuestion}s/Q
                    </div>
                  </div>
                  <div className="font-mono font-bold text-blue-600 dark:text-cyan-300 tabular-nums">
                    {ex.marksObtained}/{ex.totalMarks} ({ex.percentage}%)
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-500" />
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Detected Mistake Patterns
            </h2>
          </div>

          {mistakeBreakdown.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No recurring mistakes logged yet. Whenever the Mistake Detection Engine catches a distributive, sign, order-of-operations, or fraction error, it tracks it here so you can eliminate it permanently.
            </p>
          ) : (
            <div className="space-y-2.5">
              {mistakeBreakdown.map(([errType, count]) => (
                <div
                  key={errType}
                  className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] px-3.5 py-2.5 flex items-center justify-between text-xs"
                >
                  <span className="font-medium text-amber-700 dark:text-amber-200 capitalize">
                    {errType.replace(/-/g, ' ')}
                  </span>
                  <span className="font-mono text-slate-700 dark:text-slate-300 tabular-nums">
                    {count}× logged
                  </span>
                </div>
              ))}
            </div>
          )}

          {weakTopics.length > 0 && (
            <div className="pt-2 border-t border-slate-200 dark:border-slate-800">
              <div className="text-xs font-medium text-slate-700 dark:text-slate-300 mb-2">
                Recommended Revision
              </div>
              <div className="flex flex-wrap gap-2">
                {weakTopics.map((wt) => (
                  <button
                    key={wt.topicId}
                    type="button"
                    onClick={() => onNavigate('explore', wt.topicId)}
                    className="px-3 py-1.5 rounded-lg bg-amber-500/15 border border-amber-500/40 text-xs text-amber-800 dark:text-amber-200 hover:bg-amber-500/25"
                  >
                    Revise {wt.topicId} ({wt.accuracy}%)
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Achievements */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
        <div className="flex items-center gap-2">
          <Award className="w-4 h-4 text-violet-500" />
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Achievements</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
          {ACHIEVEMENTS_CATALOG.map((ach) => {
            const unlocked = Boolean(progress.achievements[ach.id]);
            return (
              <div
                key={ach.id}
                className={`rounded-lg border p-4 space-y-1.5 ${
                  unlocked
                    ? 'border-violet-500/40 bg-violet-50 dark:bg-violet-950/20'
                    : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {ach.title}
                  </span>
                  {unlocked ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                  ) : (
                    <span className="font-mono text-[11px] text-slate-500 dark:text-slate-400">
                      +{ach.xpBonus} XP
                    </span>
                  )}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">{ach.description}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
