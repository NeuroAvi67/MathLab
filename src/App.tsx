import React, { useEffect, useState } from 'react';
import {
  Activity,
  BarChart3,
  BookOpen,
  ClipboardCheck,
  FlaskConical,
  GraduationCap,
  LayoutDashboard,
  Library,
  Menu,
  Search,
  Settings,
  Target,
  X,
  Zap,
} from 'lucide-react';
import {
  ClassLevel,
  CurriculumBoard,
  ExamEvaluationReport,
  NavPageId,
  UserProgressState,
} from './math/types';
import {
  ACHIEVEMENTS_CATALOG,
  createInitialProgress,
  getLevelFromXp,
  loadProgress,
  recordExamCompletion,
  recordPracticeAttempt,
  saveProgress,
  setSelectedClassLevel,
} from './state/progressStore';
import {
  applyThemeToDocument,
  loadSettings,
  saveSettings,
  UserCustomizationSettings,
} from './state/settingsStore';
import { DashboardPage } from './pages/DashboardPage';
import { ExploreMathPage } from './pages/ExploreMathPage';
import { InteractiveLabsHubPage } from './pages/InteractiveLabsHubPage';
import { TextbookLearningPage } from './pages/TextbookLearningPage';
import { ExamQuestionBankPage } from './pages/ExamQuestionBankPage';
import { ExamCentrePage } from './pages/ExamCentrePage';
import { AlgebraLabPage } from './pages/AlgebraLabPage';
import { GeometryLabPage } from './pages/GeometryLabPage';
import { TriangleExplorerPage } from './pages/TriangleExplorerPage';
import { GraphingLabPage } from './pages/GraphingLabPage';
import { MensurationLabPage } from './pages/MensurationLabPage';
import { ShortcutLabPage } from './pages/ShortcutLabPage';
import { PracticeArenaPage } from './pages/PracticeArenaPage';
import { ProgressDashboardPage } from './pages/ProgressDashboardPage';
import { CustomizationSettingsPage } from './pages/CustomizationSettingsPage';

const NAV_ITEMS: Array<{
  id: NavPageId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'explore', label: 'Learn Mathematics', icon: BookOpen },
  { id: 'interactive-labs', label: 'Interactive Labs', icon: FlaskConical },
  { id: 'dav-textbooks', label: 'DAV Textbooks', icon: Library },
  { id: 'ncert-textbooks', label: 'NCERT Textbooks', icon: BookOpen },
  { id: 'exam-questions', label: 'Examination Questions', icon: ClipboardCheck },
  { id: 'exam-centre', label: 'Examination Centre', icon: GraduationCap },
  { id: 'practice-arena', label: 'Practice Arena', icon: Target },
  { id: 'shortcut-lab', label: 'Shortcut Laboratory', icon: Zap },
  { id: 'progress', label: 'My Performance', icon: BarChart3 },
  { id: 'settings', label: 'Customization Settings', icon: Settings },
];

const DIRECT_LAB_PAGES: NavPageId[] = [
  'algebra-lab',
  'geometry-lab',
  'triangle-explorer',
  'graphing-lab',
  'mensuration-lab',
];

function parseHashPage(): NavPageId {
  const hash = window.location.hash.replace(/^#\/?/, '') as NavPageId;
  if (NAV_ITEMS.some((n) => n.id === hash) || DIRECT_LAB_PAGES.includes(hash)) {
    return hash;
  }
  return 'dashboard';
}

export default function App() {
  const [activePage, setActivePage] = useState<NavPageId>(() =>
    typeof window !== 'undefined' ? parseHashPage() : 'dashboard'
  );
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [progress, setProgress] = useState<UserProgressState>(() => loadProgress());
  const [settings, setSettings] = useState<UserCustomizationSettings>(() => loadSettings());
  const [headerSearch, setHeaderSearch] = useState('');
  const [exploreSearchQuery, setExploreSearchQuery] = useState('');
  const [exploreConceptId, setExploreConceptId] = useState<string | undefined>(undefined);
  const [dailyFlag, setDailyFlag] = useState(false);
  const [textbookTarget, setTextbookTarget] = useState<{
    chapterId?: string;
    questionId?: string;
  }>({});

  // Sync theme & CSS accent variables immediately
  useEffect(() => {
    applyThemeToDocument(settings);
    saveSettings(settings);
  }, [settings]);

  // Sync hash routing for GitHub Pages static deployment
  useEffect(() => {
    const onHashChange = () => setActivePage(parseHashPage());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    saveProgress(progress);
  }, [progress]);

  const navigate = (page: NavPageId, conceptId?: string) => {
    setActivePage(page);
    setMobileNavOpen(false);
    setDailyFlag(false);
    if (conceptId) setExploreConceptId(conceptId);
    if (typeof window !== 'undefined') {
      window.location.hash = `#/${page}`;
      window.scrollTo({ top: 0, behavior: settings.animationIntensity === 'reduced' ? 'auto' : 'smooth' });
    }
  };

  const handleRunSearch = (query: string) => {
    setExploreSearchQuery(query);
    setExploreConceptId(undefined);
    navigate('explore');
  };

  const handleHeaderSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!headerSearch.trim()) return;
    handleRunSearch(headerSearch.trim());
  };

  const handleSelectClass = (cls: ClassLevel) => {
    setProgress((prev) => setSelectedClassLevel(prev, cls));
  };

  const handleOpenTextbookMatch = (
    board: CurriculumBoard,
    cls: ClassLevel,
    chapterId: string,
    questionId?: string
  ) => {
    handleSelectClass(cls);
    setTextbookTarget({ chapterId, questionId });
    navigate(board === 'DAV' ? 'dav-textbooks' : 'ncert-textbooks');
  };

  const handleExploreConcept = (conceptId: string) => {
    setProgress((prev) => {
      const already = prev.exploredConceptIds.includes(conceptId);
      const nextExplored = [
        conceptId,
        ...prev.exploredConceptIds.filter((id) => id !== conceptId),
      ];
      const nextAchievements = { ...prev.achievements };
      let nextXp = prev.xp + (already ? 0 : 10);

      if (!nextAchievements['first-discovery']) {
        nextAchievements['first-discovery'] = Date.now();
        const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === 'first-discovery');
        if (ach) nextXp += ach.xpBonus;
      }

      if (nextExplored.length >= 5 && !nextAchievements['geometry-architect']) {
        nextAchievements['geometry-architect'] = Date.now();
        const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === 'geometry-architect');
        if (ach) nextXp += ach.xpBonus;
      }

      return {
        ...prev,
        xp: nextXp,
        exploredConceptIds: nextExplored,
        achievements: nextAchievements,
      };
    });
  };

  const handleCompleteShortcut = (shortcutId: string) => {
    setProgress((prev) => {
      if (prev.completedShortcutIds.includes(shortcutId)) return prev;
      const nextCompleted = [...prev.completedShortcutIds, shortcutId];
      const nextAchievements = { ...prev.achievements };
      let nextXp = prev.xp + 20;
      if (nextCompleted.length >= 3 && !nextAchievements['shortcut-scholar']) {
        nextAchievements['shortcut-scholar'] = Date.now();
        const ach = ACHIEVEMENTS_CATALOG.find((a) => a.id === 'shortcut-scholar');
        if (ach) nextXp += ach.xpBonus;
      }
      return {
        ...prev,
        xp: nextXp,
        completedShortcutIds: nextCompleted,
        achievements: nextAchievements,
      };
    });
  };

  const handleExamCompleted = (report: ExamEvaluationReport) => {
    const qCount = Math.max(1, report.questionResults.length);
    setProgress((prev) =>
      recordExamCompletion(prev, {
        summary: {
          id: report.id,
          timestamp: report.timestamp,
          curriculum: report.config.curriculum,
          classLevel: report.config.classLevel,
          mode: report.config.mode,
          marksObtained: report.marksObtained,
          totalMarks: report.totalMarks,
          percentage: report.percentage,
          timeTakenSeconds: report.timeTakenSeconds,
          avgSecondsPerQuestion: Math.max(1, Math.round(report.timeTakenSeconds / qCount)),
        },
        usedQuestionIds: report.questionResults.map((r) => r.question.id),
        topicUpdates: report.questionResults.map((r) => ({
          topicId: r.question.topic,
          category: r.question.category,
          isCorrect: r.status === 'correct',
          mistake:
            r.mistakeCategory && r.studentAnswer
              ? {
                  topicId: r.question.topic,
                  category: r.question.category,
                  errorCategory: r.mistakeCategory,
                  questionPrompt: r.question.statement,
                  studentAnswer: r.studentAnswer,
                  diagnosis: r.evaluationNote,
                }
              : undefined,
        })),
      })
    );
  };

  const levelInfo = getLevelFromXp(progress.xp);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-[#070B14] text-slate-900 dark:text-slate-100 flex flex-col">
      {/* Top Bar: 3 clean zones */}
      <header className="sticky top-0 z-30 h-16 border-b border-slate-200 dark:border-slate-800/90 bg-white/95 dark:bg-[#070B14]/95 backdrop-blur px-4 lg:px-6 flex items-center justify-between gap-6">
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            aria-label="Open navigation menu"
            onClick={() => setMobileNavOpen((v) => !v)}
            className="lg:hidden p-2 rounded-lg border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white"
          >
            {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <a
            href="#/dashboard"
            onClick={(e) => {
              e.preventDefault();
              navigate('dashboard');
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 whitespace-nowrap shrink-0"
          >
            Mathematics Lab 2.0
          </a>
        </div>

        <form onSubmit={handleHeaderSearchSubmit} className="hidden md:flex flex-1 max-w-md relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search mathematics concepts"
            placeholder="Search DAV/NCERT concepts, formulas, or why questions..."
            value={headerSearch}
            onChange={(e) => setHeaderSearch(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-slate-100 dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
        </form>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => navigate('exam-centre')}
            className="hidden sm:inline-flex px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1424] hover:border-blue-500 text-xs font-semibold text-slate-800 dark:text-slate-200 transition-colors whitespace-nowrap shrink-0"
          >
            Exam Centre
          </button>
          <button
            type="button"
            onClick={() => navigate('practice-arena')}
            className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
          >
            Practice Arena
          </button>
        </div>
      </header>

      <div className="flex flex-1 min-h-0">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 shrink-0 flex-col justify-between border-r border-slate-200 dark:border-slate-800/80 bg-white dark:bg-[#0A0F1C] p-4">
          <nav aria-label="Laboratory Modules" className="space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
              const active =
                activePage === id ||
                (id === 'interactive-labs' && DIRECT_LAB_PAGES.includes(activePage));
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => navigate(id)}
                  className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap ${
                    active
                      ? 'bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-cyan-200 border border-blue-500/35'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-900/70'
                  }`}
                >
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      active ? 'text-blue-600 dark:text-cyan-300' : 'text-slate-400'
                    }`}
                  />
                  <span className="truncate">{label}</span>
                </button>
              );
            })}
          </nav>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0D1424] p-3.5 space-y-2 text-xs mt-4">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400">
              <span>Class {progress.selectedClass}</span>
              <span className="font-mono text-blue-600 dark:text-cyan-300 tabular-nums">
                {progress.xp} XP
              </span>
            </div>
            <div className="font-medium text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-500" />
              <span>
                Level {levelInfo.level} · {levelInfo.title}
              </span>
            </div>
          </div>
        </aside>

        {/* Mobile Navigation Drawer */}
        {mobileNavOpen && (
          <div className="fixed inset-0 z-40 lg:hidden flex">
            <div
              className="fixed inset-0 bg-black/65"
              onClick={() => setMobileNavOpen(false)}
            />
            <aside className="relative z-50 w-72 max-w-[85vw] bg-white dark:bg-[#0A0F1C] border-r border-slate-200 dark:border-slate-800 p-4 flex flex-col justify-between overflow-y-auto">
              <nav aria-label="Mobile Laboratory Modules" className="space-y-1">
                {NAV_ITEMS.map(({ id, label, icon: Icon }) => {
                  const active =
                    activePage === id ||
                    (id === 'interactive-labs' && DIRECT_LAB_PAGES.includes(activePage));
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => navigate(id)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                        active
                          ? 'bg-blue-50 dark:bg-blue-600/20 text-blue-700 dark:text-cyan-200 border border-blue-500/35'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                      }`}
                    >
                      <Icon className="w-4 h-4 shrink-0" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Laboratory Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto w-full">
          {activePage === 'dashboard' && (
            <DashboardPage
              progress={progress}
              settings={settings}
              onSelectClass={handleSelectClass}
              onNavigate={navigate}
              onRunSearch={handleRunSearch}
              onStartDailyChallenge={() => {
                setDailyFlag(true);
                setActivePage('practice-arena');
                if (typeof window !== 'undefined') window.location.hash = '#/practice-arena';
              }}
            />
          )}

          {activePage === 'explore' && (
            <ExploreMathPage
              selectedClass={progress.selectedClass}
              initialConceptId={exploreConceptId}
              searchQuery={exploreSearchQuery}
              onSearchChange={setExploreSearchQuery}
              onExploreConcept={handleExploreConcept}
              onNavigate={navigate}
              onOpenTextbookMatch={handleOpenTextbookMatch}
            />
          )}

          {activePage === 'interactive-labs' && (
            <InteractiveLabsHubPage onNavigate={navigate} />
          )}

          {activePage === 'dav-textbooks' && (
            <TextbookLearningPage
              curriculum="DAV"
              selectedClass={progress.selectedClass}
              onSelectClass={handleSelectClass}
              onNavigate={navigate}
              initialChapterId={textbookTarget.chapterId}
              initialQuestionId={textbookTarget.questionId}
              onOpenTextbookMatch={handleOpenTextbookMatch}
            />
          )}

          {activePage === 'ncert-textbooks' && (
            <TextbookLearningPage
              curriculum="NCERT"
              selectedClass={progress.selectedClass}
              onSelectClass={handleSelectClass}
              onNavigate={navigate}
              initialChapterId={textbookTarget.chapterId}
              initialQuestionId={textbookTarget.questionId}
              onOpenTextbookMatch={handleOpenTextbookMatch}
            />
          )}

          {activePage === 'exam-questions' && (
            <ExamQuestionBankPage
              selectedClass={progress.selectedClass}
              onNavigate={navigate}
            />
          )}

          {activePage === 'exam-centre' && (
            <ExamCentrePage
              progress={progress}
              settings={settings}
              onExamCompleted={handleExamCompleted}
              onNavigate={navigate}
            />
          )}

          {activePage === 'algebra-lab' && <AlgebraLabPage />}
          {activePage === 'geometry-lab' && <GeometryLabPage />}
          {activePage === 'triangle-explorer' && <TriangleExplorerPage />}
          {activePage === 'graphing-lab' && <GraphingLabPage />}
          {activePage === 'mensuration-lab' && <MensurationLabPage />}

          {activePage === 'shortcut-lab' && (
            <ShortcutLabPage
              completedShortcutIds={progress.completedShortcutIds}
              onCompleteShortcut={handleCompleteShortcut}
            />
          )}

          {activePage === 'practice-arena' && (
            <PracticeArenaPage
              startDailyFlag={dailyFlag}
              onRecordAttempt={(params) =>
                setProgress((prev) => recordPracticeAttempt(prev, params))
              }
            />
          )}

          {activePage === 'progress' && (
            <ProgressDashboardPage
              progress={progress}
              onResetProgress={() => setProgress(createInitialProgress())}
              onNavigate={navigate}
            />
          )}

          {activePage === 'settings' && (
            <CustomizationSettingsPage
              settings={settings}
              onUpdateSettings={setSettings}
            />
          )}
        </main>
      </div>
    </div>
  );
}
