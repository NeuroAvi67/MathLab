import {
  Achievement,
  ClassLevel,
  CurriculumCategoryId,
  MistakeLogEntry,
  UserProgressState,
} from '../math/types';

const STORAGE_KEY = 'mathematics_lab_progress_v1';

export const ACHIEVEMENTS_CATALOG: Achievement[] = [
  {
    id: 'first-discovery',
    title: 'First Principle Explorer',
    description: 'Explore your first mathematical concept in depth.',
    xpBonus: 25,
  },
  {
    id: 'mistake-detective',
    title: 'Mistake Detective',
    description: 'Correct an identified misconception and solve it accurately.',
    xpBonus: 40,
  },
  {
    id: 'five-streak-answers',
    title: 'Sharp Intuition',
    description: 'Answer 5 practice challenges accurately.',
    xpBonus: 50,
  },
  {
    id: 'shortcut-scholar',
    title: 'Foundation Before Speed',
    description: 'Complete 3 Shortcut Lab challenges with mathematical proof.',
    xpBonus: 45,
  },
  {
    id: 'geometry-architect',
    title: 'Euclidean Architect',
    description: 'Explore 5 concepts across Geometry, Triangles, and Mensuration.',
    xpBonus: 50,
  },
  {
    id: 'daily-champion',
    title: 'Daily Thinker',
    description: 'Complete the Daily Mathematical Challenge.',
    xpBonus: 60,
  },
];

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function createInitialProgress(): UserProgressState {
  return {
    selectedClass: 7,
    xp: 0,
    streakDays: 1,
    lastActiveDate: getTodayKey(),
    dailyChallengeCompletedDate: null,
    exploredConceptIds: [],
    topicStats: {},
    mistakeLog: [],
    mistakeCounts: {},
    achievements: {},
    completedShortcutIds: [],
    totalQuestionsAnswered: 0,
    totalCorrect: 0,
    examHistory: [],
    recentExamQuestionIds: [],
  };
}

export function loadProgress(): UserProgressState {
  try {
    if (typeof window === 'undefined' || !window.localStorage) {
      return createInitialProgress();
    }
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialProgress();
    const parsed = JSON.parse(raw) as Partial<UserProgressState>;
    const today = getTodayKey();
    let streakDays = parsed.streakDays ?? 1;
    if (parsed.lastActiveDate && parsed.lastActiveDate !== today) {
      const prev = new Date(parsed.lastActiveDate).getTime();
      const now = new Date(today).getTime();
      const diffDays = Math.round((now - prev) / (1000 * 60 * 60 * 24));
      if (diffDays === 1) streakDays += 1;
      else if (diffDays > 1) streakDays = 1;
    }
    return {
      ...createInitialProgress(),
      ...parsed,
      streakDays,
      lastActiveDate: today,
    };
  } catch {
    return createInitialProgress();
  }
}

export function saveProgress(state: UserProgressState): void {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    }
  } catch {
    // Ignore quota errors cleanly
  }
}

export function getLevelFromXp(xp: number): {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
} {
  const thresholds = [
    { xp: 0, title: 'Curious Observer' },
    { xp: 100, title: 'Pattern Finder' },
    { xp: 250, title: 'Logic Builder' },
    { xp: 450, title: 'Proof Explorer' },
    { xp: 750, title: 'Geometric Architect' },
    { xp: 1100, title: 'Algebraic Thinker' },
    { xp: 1600, title: 'Master Mathematician' },
  ];
  let idx = 0;
  for (let i = 0; i < thresholds.length; i++) {
    if (xp >= thresholds[i].xp) idx = i;
  }
  const cur = thresholds[idx];
  const next = thresholds[Math.min(idx + 1, thresholds.length - 1)];
  return {
    level: idx + 1,
    title: cur.title,
    currentLevelXp: cur.xp,
    nextLevelXp: next.xp === cur.xp ? cur.xp + 500 : next.xp,
  };
}

export function getWeakTopics(
  state: UserProgressState
): Array<{ topicId: string; accuracy: number; attempted: number }> {
  return Object.entries(state.topicStats)
    .filter(([, stat]) => stat.attempted >= 1)
    .map(([topicId, stat]) => ({
      topicId,
      accuracy: Math.round((stat.correct / stat.attempted) * 100),
      attempted: stat.attempted,
    }))
    .filter((item) => item.accuracy < 75)
    .sort((a, b) => a.accuracy - b.accuracy);
}

export function recordPracticeAttempt(
  state: UserProgressState,
  params: {
    topicId: string;
    category: CurriculumCategoryId;
    isCorrect: boolean;
    xpEarned: number;
    isDailyChallenge?: boolean;
    mistake?: Omit<MistakeLogEntry, 'id' | 'timestamp'>;
  }
): UserProgressState {
  const prevTopic = state.topicStats[params.topicId] ?? {
    attempted: 0,
    correct: 0,
    lastPracticedAt: Date.now(),
  };

  const nextTopicStats = {
    ...state.topicStats,
    [params.topicId]: {
      attempted: prevTopic.attempted + 1,
      correct: prevTopic.correct + (params.isCorrect ? 1 : 0),
      lastPracticedAt: Date.now(),
    },
  };

  let nextMistakeLog = state.mistakeLog;
  const nextMistakeCounts = { ...state.mistakeCounts };

  if (!params.isCorrect && params.mistake) {
    nextMistakeLog = [
      {
        ...params.mistake,
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        timestamp: Date.now(),
      },
      ...state.mistakeLog,
    ].slice(0, 40);

    const key = params.mistake.errorCategory;
    nextMistakeCounts[key] = (nextMistakeCounts[key] ?? 0) + 1;
  }

  let nextXp = state.xp + (params.isCorrect ? params.xpEarned : 5);
  const nextTotalCorrect = state.totalCorrect + (params.isCorrect ? 1 : 0);
  const nextAchievements = { ...state.achievements };

  const unlock = (id: string) => {
    if (!nextAchievements[id]) {
      const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === id);
      nextAchievements[id] = Date.now();
      if (ach) nextXp += ach.xpBonus;
    }
  };

  if (nextTotalCorrect >= 5) unlock('five-streak-answers');
  if (params.isCorrect && state.mistakeLog.length > 0) unlock('mistake-detective');
  if (params.isDailyChallenge && params.isCorrect) unlock('daily-champion');

  return {
    ...state,
    xp: nextXp,
    lastActiveDate: getTodayKey(),
    dailyChallengeCompletedDate:
      params.isDailyChallenge && params.isCorrect
        ? getTodayKey()
        : state.dailyChallengeCompletedDate,
    topicStats: nextTopicStats,
    mistakeLog: nextMistakeLog,
    mistakeCounts: nextMistakeCounts,
    achievements: nextAchievements,
    totalQuestionsAnswered: state.totalQuestionsAnswered + 1,
    totalCorrect: nextTotalCorrect,
  };
}

export function setSelectedClassLevel(
  state: UserProgressState,
  classLevel: ClassLevel
): UserProgressState {
  return { ...state, selectedClass: classLevel };
}

export function recordExamCompletion(
  state: UserProgressState,
  params: {
    summary: import('../math/types').ExamAttemptSummary;
    usedQuestionIds: string[];
    topicUpdates: Array<{
      topicId: string;
      category: CurriculumCategoryId;
      isCorrect: boolean;
      mistake?: Omit<MistakeLogEntry, 'id' | 'timestamp'>;
    }>;
  }
): UserProgressState {
  let nextState = { ...state };
  for (const upd of params.topicUpdates) {
    nextState = recordPracticeAttempt(nextState, {
      topicId: upd.topicId,
      category: upd.category,
      isCorrect: upd.isCorrect,
      xpEarned: upd.isCorrect ? 15 : 3,
      mistake: upd.mistake,
    });
  }
  const nextHistory = [params.summary, ...(nextState.examHistory ?? [])].slice(0, 20);
  const nextRecentIds = [
    ...params.usedQuestionIds,
    ...(nextState.recentExamQuestionIds ?? []),
  ].slice(0, 60);
  return {
    ...nextState,
    examHistory: nextHistory,
    recentExamQuestionIds: nextRecentIds,
  };
}
