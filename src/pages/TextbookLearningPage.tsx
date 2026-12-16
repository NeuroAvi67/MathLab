import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  Bookmark,
  BookOpen,
  CheckCircle2,
  FileText,
  Flag,
  Image as ImageIcon,
  Layers,
  ListChecks,
  Plus,
  Search,
  Trash2,
  Upload,
} from 'lucide-react';
import { getCatalogChapters } from '../data/completeCurriculumCatalog';
import { searchTextbookEcosystem } from '../math/searchEngine';
import {
  ClassLevel,
  CurriculumBoard,
  NavPageId,
  SolutionStepDetail,
  StudentTextbookProgress,
  TutorMessage,
  TutorModeId,
  UserImportedMaterial,
} from '../math/types';
import { MathTex } from '../components/MathTex';
import { ConceptMiniLab } from '../components/ConceptMiniLab';
import { QuestionSolutionView } from '../components/QuestionSolutionView';
import { AskTutorDrawer } from '../components/AskTutorDrawer';
import {
  extractPdfTextLocally,
  loadImportedMaterials,
  saveImportedMaterials,
} from '../state/importStore';
import {
  appendTutorMessage,
  clearTutorThread,
  incrementRepeatedIncorrect,
  loadTextbookProgress,
  saveTextbookProgress,
  setPersonalQuestionNote,
  toggleBookmarkedQuestion,
  toggleCompletedChapter,
  toggleCompletedQuestion,
  toggleRevisionMarkedQuestion,
  toggleUnderstoodConcept,
} from '../state/textbookProgressStore';

interface TextbookLearningPageProps {
  curriculum: CurriculumBoard;
  selectedClass: ClassLevel;
  onSelectClass: (cls: ClassLevel) => void;
  onNavigate: (page: NavPageId) => void;
  initialChapterId?: string;
  initialQuestionId?: string;
  onOpenTextbookMatch?: (
    board: CurriculumBoard,
    cls: ClassLevel,
    chapterId: string,
    questionId?: string
  ) => void;
  onAddImportedExamQuestions?: (items: UserImportedMaterial[]) => void;
}

export const TextbookLearningPage: React.FC<TextbookLearningPageProps> = ({
  curriculum,
  selectedClass,
  onSelectClass,
  onNavigate,
  initialChapterId,
  initialQuestionId,
  onOpenTextbookMatch,
  onAddImportedExamQuestions,
}) => {
  const [viewMode, setViewMode] = useState<'solutions' | 'syllabus' | 'import'>('solutions');
  const [activeSection, setActiveSection] = useState<'A' | 'B' | 'C' | 'D' | 'E' | 'F'>('A');
  const [revealedExSetIdx, setRevealedExSetIdx] = useState<number | null>(null);
  const [chapterListFilter, setChapterListFilter] = useState<'all' | 'bookmarked' | 'revision'>('all');
  const [textbookSearchQuery, setTextbookSearchQuery] = useState('');

  const [tbProgress, setTbProgress] = useState<StudentTextbookProgress>(() =>
    loadTextbookProgress()
  );

  useEffect(() => {
    saveTextbookProgress(tbProgress);
  }, [tbProgress]);

  const chaptersForClass = useMemo(
    () => getCatalogChapters(curriculum, selectedClass),
    [curriculum, selectedClass]
  );

  const [selectedChapterId, setSelectedChapterId] = useState<string>(
    initialChapterId || (chaptersForClass[0]?.id ?? '')
  );

  useEffect(() => {
    if (initialChapterId && chaptersForClass.some((c) => c.id === initialChapterId)) {
      setSelectedChapterId(initialChapterId);
    } else if (!chaptersForClass.some((c) => c.id === selectedChapterId)) {
      setSelectedChapterId(chaptersForClass[0]?.id ?? '');
    }
  }, [chaptersForClass, selectedChapterId, initialChapterId]);

  const activeChapter =
    chaptersForClass.find((c) => c.id === selectedChapterId) ?? chaptersForClass[0];
  const activeConcept = activeChapter?.conceptDetail;

  const [selectedExerciseId, setSelectedExerciseId] = useState<string>(
    activeChapter?.exercises[0]?.id ?? ''
  );
  useEffect(() => {
    if (activeChapter && !activeChapter.exercises.some((e) => e.id === selectedExerciseId)) {
      setSelectedExerciseId(activeChapter.exercises[0]?.id ?? '');
    }
  }, [activeChapter, selectedExerciseId]);

  const activeExercise =
    activeChapter?.exercises.find((e) => e.id === selectedExerciseId) ??
    activeChapter?.exercises[0];

  const [selectedQuestionId, setSelectedQuestionId] = useState<string>(
    initialQuestionId || (activeExercise?.questions[0]?.id ?? '')
  );
  useEffect(() => {
    if (
      initialQuestionId &&
      activeChapter?.exercises.some((e) => e.questions.some((q) => q.id === initialQuestionId))
    ) {
      const ownerEx = activeChapter.exercises.find((e) =>
        e.questions.some((q) => q.id === initialQuestionId)
      );
      if (ownerEx) setSelectedExerciseId(ownerEx.id);
      setSelectedQuestionId(initialQuestionId);
    } else if (
      activeExercise &&
      !activeExercise.questions.some((q) => q.id === selectedQuestionId)
    ) {
      setSelectedQuestionId(activeExercise.questions[0]?.id ?? '');
    }
  }, [activeChapter, activeExercise, selectedQuestionId, initialQuestionId]);

  const activeQuestion =
    activeExercise?.questions.find((q) => q.id === selectedQuestionId) ??
    activeExercise?.questions[0];

  // --- ASK Tutor State ---
  const [tutorOpen, setTutorOpen] = useState(false);
  const [focusedStep, setFocusedStep] = useState<SolutionStepDetail | null>(null);
  const [tutorMode, setTutorMode] = useState<TutorModeId>('simple');

  useEffect(() => {
    setFocusedStep(null);
  }, [activeQuestion?.id]);

  // --- Search Across Complete Catalog ---
  const searchMatches = useMemo(() => {
    if (!textbookSearchQuery.trim()) return [];
    return searchTextbookEcosystem(textbookSearchQuery);
  }, [textbookSearchQuery]);

  // --- Textbook Import System State (Preserved) ---
  const [imports, setImports] = useState<UserImportedMaterial[]>(() => loadImportedMaterials());
  const [importTitle, setImportTitle] = useState('');
  const [importChapter, setImportChapter] = useState('Chapter 1');
  const [importExercise, setImportExercise] = useState('Exercise 1.1');
  const [importText, setImportText] = useState('');
  const [importImageUrl, setImportImageUrl] = useState<string | undefined>(undefined);
  const [importFileType, setImportFileType] = useState<'pdf' | 'image' | 'manual'>('manual');
  const [importStatus, setImportStatus] = useState<string>('');
  const [verifiedChecked, setVerifiedChecked] = useState(false);
  const [qPromptInput, setQPromptInput] = useState('');
  const [qAnsInput, setQAnsInput] = useState('');
  const [qMarksInput, setQMarksInput] = useState(2);

  useEffect(() => {
    saveImportedMaterials(imports);
    onAddImportedExamQuestions?.(imports);
  }, [imports]);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportTitle(file.name.replace(/\.[^/.]+$/, ''));
    setVerifiedChecked(false);

    if (file.type === 'application/pdf' || file.name.toLowerCase().endsWith('.pdf')) {
      setImportFileType('pdf');
      setImportImageUrl(undefined);
      setImportStatus('Extracting PDF text locally in your browser...');
      try {
        const extracted = await extractPdfTextLocally(file);
        setImportText(extracted);
        setImportStatus(
          'PDF text extracted locally. Verify mathematical symbols & fractions below before saving.'
        );
      } catch {
        setImportText('');
        setImportStatus(
          'Could not extract selectable text from this PDF. Type or paste the verified problem text below.'
        );
      }
    } else if (file.type.startsWith('image/')) {
      setImportFileType('image');
      const reader = new FileReader();
      reader.onload = () => {
        setImportImageUrl(typeof reader.result === 'string' ? reader.result : undefined);
      };
      reader.readAsDataURL(file);
      setImportText('');
      setImportStatus(
        'Image loaded locally. Transcribe or verify any math notation manually below (OCR is never assumed accurate).'
      );
    }
  };

  const handleSaveImportedModule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!importTitle.trim() && !importText.trim()) {
      setImportStatus('Provide a title or verified content before saving.');
      return;
    }
    const newItem: UserImportedMaterial = {
      id: `imp-${Date.now()}`,
      title: importTitle.trim() || `${curriculum} Class ${selectedClass} Notes`,
      curriculum,
      classLevel: selectedClass,
      chapter: importChapter.trim() || 'Uploaded Chapter',
      exercise: importExercise.trim() || 'Uploaded Exercise',
      fileType: importFileType,
      extractedText: importText,
      verifiedText: importText,
      verifiedByStudent: verifiedChecked,
      imageDataUrl: importImageUrl,
      createdAt: Date.now(),
      convertedQuestions: qPromptInput.trim()
        ? [
            {
              statement: qPromptInput.trim(),
              answer: qAnsInput.trim() || 'Verify with teacher rubric',
              marks: qMarksInput,
            },
          ]
        : [],
    };
    setImports((prev) => [newItem, ...prev]);
    setImportTitle('');
    setImportText('');
    setImportImageUrl(undefined);
    setQPromptInput('');
    setQAnsInput('');
    setVerifiedChecked(false);
    setImportStatus('Saved locally into your chapter library and Examination Question Bank.');
  };

  const curriculumImports = imports.filter((i) => i.curriculum === curriculum);

  const visibleChapters = useMemo(() => {
    if (chapterListFilter === 'all') return chaptersForClass;
    return chaptersForClass.filter((ch) =>
      ch.exercises.some((ex) =>
        ex.questions.some((q) =>
          chapterListFilter === 'bookmarked'
            ? tbProgress.bookmarkedQuestionIds.includes(q.id)
            : tbProgress.revisionMarkedQuestionIds.includes(q.id)
        )
      )
    );
  }, [chaptersForClass, chapterListFilter, tbProgress]);

  const handleJumpToSearchMatch = (
    targetBoard: CurriculumBoard,
    targetCls: ClassLevel,
    chId: string,
    qId?: string
  ) => {
    if (onOpenTextbookMatch) {
      onOpenTextbookMatch(targetBoard, targetCls, chId, qId);
    } else {
      if (targetBoard !== curriculum) {
        onNavigate(targetBoard === 'DAV' ? 'dav-textbooks' : 'ncert-textbooks');
      }
      onSelectClass(targetCls);
      setSelectedChapterId(chId);
      if (qId) setSelectedQuestionId(qId);
    }
    setTextbookSearchQuery('');
    setViewMode('solutions');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
            {activeChapter?.bookTitle || `${curriculum} Mathematics · Class ${selectedClass}`} · {activeChapter?.editionInfo}
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            {curriculum} Textbooks &amp; Step-by-Step Solutions
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Complete Class 1–8 chapter organization · 10-part solutions · Full-Marks mode · ASK any step · Persistent bookmarks &amp; notes
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 max-w-full">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 max-w-full">
            <button
              type="button"
              onClick={() => setViewMode('solutions')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'solutions'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <ListChecks className="w-3.5 h-3.5" /> Exercises &amp; ASK Tutor
            </button>
            <button
              type="button"
              onClick={() => setViewMode('syllabus')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'syllabus'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <BookOpen className="w-3.5 h-3.5" /> Chapter Notes &amp; Lab
            </button>
            <button
              type="button"
              onClick={() => setViewMode('import')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                viewMode === 'import'
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <Upload className="w-3.5 h-3.5" /> Import PDF/Img ({curriculumImports.length})
            </button>
          </div>
        </div>
      </div>

      {/* Class Selector + Textbook Search + Progress Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center">
        <div className="lg:col-span-7 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">Class:</span>
          {([1, 2, 3, 4, 5, 6, 7, 8] as ClassLevel[]).map((cls) => (
            <button
              key={cls}
              type="button"
              onClick={() => onSelectClass(cls)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono font-semibold transition-colors whitespace-nowrap shrink-0 ${
                selectedClass === cls
                  ? 'bg-blue-600 text-white'
                  : 'bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
              }`}
            >
              Class {cls}
            </button>
          ))}
        </div>

        <div className="lg:col-span-5 relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            aria-label="Search textbook chapters, exercises, and problems"
            value={textbookSearchQuery}
            onChange={(e) => setTextbookSearchQuery(e.target.value)}
            placeholder='Search e.g. "Class 8 DAV Chapter 3", "NCERT Class 7 fractions", "2x+6=14"'
            className="w-full pl-9 pr-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-xs text-slate-900 dark:text-slate-100 placeholder:text-slate-500 focus:outline-none focus:border-blue-500"
          />
          {textbookSearchQuery.trim() && (
            <div className="absolute left-0 right-0 top-full mt-1 z-20 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0D1424] shadow-xl max-h-72 overflow-y-auto p-2 space-y-1">
              {searchMatches.length === 0 ? (
                <div className="p-3 text-xs text-slate-500 dark:text-slate-400">
                  No matching textbook chapters or exercises found for &ldquo;{textbookSearchQuery}&rdquo;.
                </div>
              ) : (
                searchMatches.map((m) => (
                  <button
                    key={m.chapter.id}
                    type="button"
                    onClick={() =>
                      handleJumpToSearchMatch(
                        m.chapter.curriculum,
                        m.chapter.classLevel,
                        m.chapter.id,
                        m.matchedQuestion?.id
                      )
                    }
                    className="w-full text-left rounded-lg p-2.5 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors"
                  >
                    <div className="text-[11px] font-medium text-blue-600 dark:text-cyan-300">
                      {m.chapter.curriculum} · Class {m.chapter.classLevel} · Chapter {m.chapter.chapterNumber}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                      {m.chapter.chapterTitle}
                    </div>
                    {m.matchedQuestion && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
                        {m.matchedQuestion.exerciseNumber} {m.matchedQuestion.questionNumber}:{' '}
                        {m.matchedQuestion.originalQuestion}
                      </div>
                    )}
                  </button>
                ))
              )}
            </div>
          )}
        </div>
      </div>

      {/* Persistent Study Tracker Strip */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] px-4 py-2.5 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-4 text-slate-600 dark:text-slate-300 tabular-nums">
          <span>
            Completed Questions: <strong>{tbProgress.completedQuestionIds.length}</strong>
          </span>
          <span>
            Completed Chapters: <strong>{tbProgress.completedChapterIds.length}</strong>
          </span>
          <span>
            Bookmarked: <strong>{tbProgress.bookmarkedQuestionIds.length}</strong>
          </span>
          <span>
            Revision Flags: <strong>{tbProgress.revisionMarkedQuestionIds.length}</strong>
          </span>
          <span>
            Concepts Understood: <strong>{tbProgress.understoodConceptIds.length}</strong>
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          {(
            [
              { id: 'all', label: 'All Chapters' },
              { id: 'bookmarked', label: 'Bookmarked' },
              { id: 'revision', label: 'For Revision' },
            ] as const
          ).map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setChapterListFilter(f.id)}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium whitespace-nowrap shrink-0 ${
                chapterListFilter === f.id
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-100 dark:bg-[#070B14] text-slate-600 dark:text-slate-400'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {viewMode !== 'import' && activeChapter && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Chapter Sidebar */}
          <div className="lg:col-span-3 space-y-2.5">
            <div className="text-xs font-medium text-slate-500 dark:text-slate-400">
              {curriculum} Class {selectedClass} Chapters ({visibleChapters.length})
            </div>

            <div className="space-y-2 max-h-[680px] overflow-y-auto pr-1">
              {visibleChapters.length === 0 ? (
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 text-xs text-slate-500 dark:text-slate-400">
                  No chapters in this class match the current bookmark/revision filter.
                </div>
              ) : (
                visibleChapters.map((ch) => {
                  const chDone = tbProgress.completedChapterIds.includes(ch.id);
                  const hasBookmark = ch.exercises.some((e) =>
                    e.questions.some((q) => tbProgress.bookmarkedQuestionIds.includes(q.id))
                  );
                  const hasRev = ch.exercises.some((e) =>
                    e.questions.some((q) => tbProgress.revisionMarkedQuestionIds.includes(q.id))
                  );
                  return (
                    <button
                      key={ch.id}
                      type="button"
                      onClick={() => {
                        setSelectedChapterId(ch.id);
                        setActiveSection('A');
                        setRevealedExSetIdx(null);
                      }}
                      className={`w-full text-left rounded-xl border p-3 transition-colors ${
                        ch.id === activeChapter.id
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/25'
                          : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] hover:border-slate-300 dark:hover:border-slate-700'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                        <span>
                          Ch {ch.chapterNumber} · {ch.exercises.length} Ex
                        </span>
                        <span className="flex items-center gap-1">
                          {hasBookmark && <Bookmark className="w-3 h-3 text-amber-500" />}
                          {hasRev && <Flag className="w-3 h-3 text-violet-500" />}
                          {chDone && <CheckCircle2 className="w-3 h-3 text-emerald-500" />}
                        </span>
                      </div>
                      <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-1">
                        {ch.chapterTitle}
                      </div>
                    </button>
                  );
                })
              )}
            </div>

            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0A0F1C] p-3 text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeChapter.coverageNote}
            </div>
          </div>

          {/* Main Chapter Workspace */}
          <div className="lg:col-span-9 space-y-5">
            {/* Chapter Banner */}
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 flex flex-wrap items-start justify-between gap-3">
              <div className="space-y-1">
                <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
                  {activeChapter.bookTitle} · Chapter {activeChapter.chapterNumber}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
                  {activeChapter.chapterTitle}
                </h2>
                <div className="text-xs text-slate-600 dark:text-slate-400">
                  Topics: {activeChapter.topicsAndSubtopics.join(' · ')}
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() =>
                    setTbProgress((prev) => toggleCompletedChapter(prev, activeChapter.id))
                  }
                  className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border text-xs font-medium whitespace-nowrap ${
                    tbProgress.completedChapterIds.includes(activeChapter.id)
                      ? 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/30 text-emerald-700 dark:text-emerald-300'
                      : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                  }`}
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  {tbProgress.completedChapterIds.includes(activeChapter.id)
                    ? 'Chapter Completed'
                    : 'Mark Chapter Done'}
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate(activeChapter.targetLabPage)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap"
                >
                  <span>Open Interactive Lab</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {viewMode === 'solutions' && activeExercise && activeQuestion && (
              <div className="space-y-5">
                {/* Exercise & Question Selector Bar */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Exercises:
                    </span>
                    {activeChapter.exercises.map((ex) => (
                      <button
                        key={ex.id}
                        type="button"
                        onClick={() => setSelectedExerciseId(ex.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap shrink-0 ${
                          ex.id === activeExercise.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {ex.exerciseNumber} · {ex.topicCovered}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                      Questions:
                    </span>
                    {activeExercise.questions.map((q) => {
                      const done = tbProgress.completedQuestionIds.includes(q.id);
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => setSelectedQuestionId(q.id)}
                          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                            q.id === activeQuestion.id
                              ? 'bg-blue-600 text-white'
                              : 'bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          <span className="font-mono font-bold">{q.questionNumber}</span>
                          <span className="max-w-[220px] truncate">{q.originalQuestion}</span>
                          {done && <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Split Workspace: 10-Part Question Solution + Live ASK Tutor Drawer */}
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
                  <div className={tutorOpen ? 'xl:col-span-7' : 'xl:col-span-12'}>
                    <QuestionSolutionView
                      question={activeQuestion}
                      progress={tbProgress}
                      activeStepNumber={tutorOpen ? focusedStep?.stepNumber ?? null : null}
                      compactSplitLayout={tutorOpen}
                      onAskStep={(step) => {
                        setFocusedStep(step);
                        setTutorOpen(true);
                      }}
                      onToggleBookmark={(qId) =>
                        setTbProgress((prev) => toggleBookmarkedQuestion(prev, qId))
                      }
                      onToggleRevision={(qId) =>
                        setTbProgress((prev) => toggleRevisionMarkedQuestion(prev, qId))
                      }
                      onToggleCompleted={(qId) =>
                        setTbProgress((prev) => toggleCompletedQuestion(prev, qId))
                      }
                      onToggleConceptUnderstood={(cId) =>
                        setTbProgress((prev) => toggleUnderstoodConcept(prev, cId))
                      }
                      onSaveNote={(qId, note) =>
                        setTbProgress((prev) => setPersonalQuestionNote(prev, qId, note))
                      }
                      onRecordMistake={(qId) =>
                        setTbProgress((prev) => incrementRepeatedIncorrect(prev, qId))
                      }
                    />
                  </div>

                  {tutorOpen && (
                    <div className="xl:col-span-5 xl:sticky xl:top-20">
                      <AskTutorDrawer
                        isOpen={tutorOpen}
                        question={activeQuestion}
                        focusedStep={focusedStep}
                        activeMode={tutorMode}
                        onChangeMode={setTutorMode}
                        onSelectStep={setFocusedStep}
                        thread={tbProgress.tutorThreads[activeQuestion.id] ?? []}
                        onAppendMessage={(msg: TutorMessage) =>
                          setTbProgress((prev) =>
                            appendTutorMessage(prev, activeQuestion.id, msg)
                          )
                        }
                        onClearThread={() =>
                          setTbProgress((prev) => clearTutorThread(prev, activeQuestion.id))
                        }
                        onClose={() => setTutorOpen(false)}
                      />
                    </div>
                  )}
                </div>
              </div>
            )}

            {viewMode === 'syllabus' && activeConcept && (
              <div className="space-y-5">
                {/* Chapter Definitions, Properties & Activities */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
                  <div className="space-y-2">
                    <div className="font-semibold text-blue-600 dark:text-cyan-300">
                      Key Chapter Definitions
                    </div>
                    {activeChapter.definitions.map((d) => (
                      <div
                        key={d.term}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3"
                      >
                        <div className="font-semibold text-slate-900 dark:text-slate-100">
                          {d.term}
                        </div>
                        <p className="text-slate-600 dark:text-slate-400 mt-0.5">{d.meaning}</p>
                      </div>
                    ))}
                  </div>
                  <div className="space-y-2">
                    <div className="font-semibold text-blue-600 dark:text-cyan-300">
                      Mathematical Properties
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-slate-700 dark:text-slate-300">
                      {activeChapter.properties.map((p, i) => (
                        <li key={i}>{p}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <div className="font-semibold text-blue-600 dark:text-cyan-300">
                      Textbook Hands-On Activities
                    </div>
                    <ul className="list-disc list-inside space-y-1.5 text-slate-700 dark:text-slate-300">
                      {activeChapter.activities.map((a, i) => (
                        <li key={i}>{a}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Structured A–F Study Canvas (Preserved) */}
                <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-5">
                  <div className="flex flex-wrap gap-1.5">
                    {(
                      [
                        { id: 'A', label: 'A. Concept Intro' },
                        { id: 'B', label: 'B. Detailed Explanation' },
                        { id: 'C', label: 'C. Interactive Demo' },
                        { id: 'D', label: 'D. Solved Examples' },
                        { id: 'E', label: 'E. Exercise Practice' },
                        { id: 'F', label: 'F. Exam Prep' },
                      ] as const
                    ).map((sec) => (
                      <button
                        key={sec.id}
                        type="button"
                        onClick={() => setActiveSection(sec.id)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                          activeSection === sec.id
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {sec.label}
                      </button>
                    ))}
                  </div>

                  {activeSection === 'A' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-1">
                        <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">What is this concept?</div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeConcept.intro.whatIsIt}</p>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-1">
                        <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">Why do we study it?</div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeConcept.intro.whyStudyIt}</p>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-1">
                        <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">Where is it used?</div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeConcept.intro.whereUsed}</p>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-1">
                        <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">What problem does it solve?</div>
                        <p className="text-slate-700 dark:text-slate-200 leading-relaxed">{activeConcept.intro.problemSolved}</p>
                      </div>
                    </div>
                  )}

                  {activeSection === 'B' && (
                    <div className="space-y-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        {activeConcept.explanation.definitions.map((d) => (
                          <div key={d.term} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4">
                            <div className="text-xs font-semibold text-blue-600 dark:text-cyan-300">{d.term}</div>
                            <p className="text-xs text-slate-700 dark:text-slate-200 mt-1 leading-relaxed">{d.meaning}</p>
                          </div>
                        ))}
                      </div>
                      {activeConcept.explanation.formulaLatex && (
                        <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 text-blue-700 dark:text-cyan-200 overflow-x-auto">
                          <MathTex display latex={activeConcept.explanation.formulaLatex} />
                        </div>
                      )}
                      <div className="rounded-lg border border-blue-500/20 bg-blue-50/60 dark:bg-blue-950/20 p-4 space-y-2 text-xs text-slate-700 dark:text-slate-200">
                        <div className="font-semibold text-blue-700 dark:text-cyan-300">Derivation &amp; Mathematical Logic</div>
                        <p className="leading-relaxed">{activeConcept.explanation.derivation}</p>
                        <ul className="list-disc list-inside space-y-1 pt-1">
                          {activeConcept.explanation.properties.map((prop, i) => (
                            <li key={i}>{prop}</li>
                          ))}
                        </ul>
                        <div className="pt-2 text-slate-600 dark:text-slate-300">
                          Intuition for Class {selectedClass}: {activeConcept.explanation.classFriendlyNote}
                        </div>
                      </div>
                    </div>
                  )}

                  {activeSection === 'C' && (
                    <div className="space-y-4">
                      <ConceptMiniLab demoType={activeConcept.interactiveDemo} />
                    </div>
                  )}

                  {activeSection === 'D' && (
                    <div className="space-y-3">
                      {activeConcept.solvedExamples.map((ex, idx) => (
                        <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2">
                          <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
                            {ex.level} Example
                          </div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{ex.problem}</div>
                          <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700 dark:text-slate-300 font-mono">
                            {ex.steps.map((s, i) => (
                              <li key={i}>{s}</li>
                            ))}
                          </ol>
                          <div className="text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                            Answer: {ex.answer}
                          </div>
                          {ex.alternativeMethod && (
                            <div className="text-xs text-violet-700 dark:text-violet-300 pt-1 border-t border-slate-200 dark:border-slate-800">
                              Alternative Method: {ex.alternativeMethod}
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeSection === 'E' && (
                    <div className="space-y-3">
                      {activeConcept.exercisePractice.map((item, idx) => (
                        <div key={idx} className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2.5">
                          <div className="text-xs text-slate-500 dark:text-slate-400">
                            {item.setLabel} · Concept: {item.conceptMapped}
                          </div>
                          <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">{item.question}</div>
                          <button
                            type="button"
                            onClick={() => setRevealedExSetIdx(revealedExSetIdx === idx ? null : idx)}
                            className="px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-xs font-medium text-blue-600 dark:text-cyan-300"
                          >
                            {revealedExSetIdx === idx ? 'Hide Step Solution' : 'Show Solution & Common Mistake'}
                          </button>
                          {revealedExSetIdx === idx && (
                            <div className="space-y-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                              <div className="font-mono text-slate-700 dark:text-slate-200 space-y-1">
                                {item.solutionSteps.map((s, i) => (
                                  <div key={i}>• {s}</div>
                                ))}
                              </div>
                              <div className="text-amber-700 dark:text-amber-300">
                                Common Mistake: {item.commonMistake}
                              </div>
                              <div className="text-slate-600 dark:text-slate-400">
                                Try Similar: {item.similarQuestion}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {activeSection === 'F' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2">
                        <div className="font-semibold text-blue-600 dark:text-cyan-300">Important &amp; Frequently Tested</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-700 dark:text-slate-300">
                          {activeConcept.examPrep.importantQuestions.map((q, i) => (
                            <li key={i}>{q}</li>
                          ))}
                          {activeConcept.examPrep.frequentlyTested.map((q, i) => (
                            <li key={`ft-${i}`}>{q}</li>
                          ))}
                        </ul>
                      </div>
                      <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2 text-slate-700 dark:text-slate-300">
                        <div className="font-semibold text-violet-700 dark:text-violet-300">Exam Answer &amp; HOTS Prompts</div>
                        <p><strong>Short-Answer Tip:</strong> {activeConcept.examPrep.shortAnswerTip}</p>
                        <p><strong>Long-Answer Tip:</strong> {activeConcept.examPrep.longAnswerTip}</p>
                        <p><strong>Application:</strong> {activeConcept.examPrep.applicationPrompt}</p>
                        <p><strong>HOTS:</strong> {activeConcept.examPrep.hotsPrompt}</p>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {viewMode === 'import' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <form
            onSubmit={handleSaveImportedModule}
            className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4"
          >
            <div className="flex items-center gap-2">
              <Layers className="w-4 h-4 text-blue-500 dark:text-cyan-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Upload Textbook PDF, Image, or Enter Questions
              </h2>
            </div>

            <p className="text-xs text-slate-600 dark:text-slate-400">
              All uploaded files stay strictly inside your browser (localStorage). PDF text is extracted locally; always verify mathematical notation before saving.
            </p>

            <label className="block rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-[#070B14] p-4 text-center cursor-pointer hover:border-blue-500">
              <Upload className="w-5 h-5 mx-auto text-blue-500 mb-1.5" />
              <span className="text-xs font-medium text-slate-700 dark:text-slate-200 block">
                Select Textbook PDF or Photo (.pdf, .png, .jpg)
              </span>
              <input
                type="file"
                accept=".pdf,image/*"
                onChange={handleFileUpload}
                className="sr-only"
              />
            </label>

            {importStatus && (
              <div className="rounded-lg border border-blue-500/30 bg-blue-50 dark:bg-blue-950/25 p-3 text-xs text-blue-800 dark:text-cyan-200">
                {importStatus}
              </div>
            )}

            {importImageUrl && (
              <div className="rounded-lg border border-slate-200 dark:border-slate-800 p-2 bg-slate-50 dark:bg-[#070B14]">
                <img
                  src={importImageUrl}
                  alt="Uploaded textbook page preview"
                  className="max-h-44 mx-auto rounded object-contain"
                />
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">Title</span>
                <input
                  type="text"
                  value={importTitle}
                  onChange={(e) => setImportTitle(e.target.value)}
                  placeholder="e.g. Ex 4.2 Practice"
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">Chapter</span>
                <input
                  type="text"
                  value={importChapter}
                  onChange={(e) => setImportChapter(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </label>
              <label className="space-y-1">
                <span className="text-slate-600 dark:text-slate-400">Exercise Ref</span>
                <input
                  type="text"
                  value={importExercise}
                  onChange={(e) => setImportExercise(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
                />
              </label>
            </div>

            <label className="block space-y-1 text-xs">
              <span className="text-slate-600 dark:text-slate-400">
                Extracted / Transcribed Content (Verify Mathematical Notation)
              </span>
              <textarea
                rows={4}
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                placeholder="Extracted PDF text appears here, or type notes/problems directly..."
                className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 font-mono text-xs text-slate-900 dark:text-slate-100"
              />
            </label>

            <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 space-y-2 text-xs">
              <div className="font-medium text-slate-800 dark:text-slate-200">
                Optional: Convert a Question to Practice/Exam Bank
              </div>
              <input
                type="text"
                value={qPromptInput}
                onChange={(e) => setQPromptInput(e.target.value)}
                placeholder="Question statement (e.g., Solve 3x + 7 = 22)"
                className="w-full px-2.5 py-1.5 rounded bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
              />
              <div className="flex gap-2">
                <input
                  type="text"
                  value={qAnsInput}
                  onChange={(e) => setQAnsInput(e.target.value)}
                  placeholder="Verified answer (e.g., 5)"
                  className="flex-1 px-2.5 py-1.5 rounded bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                />
                <input
                  type="number"
                  min={1}
                  max={6}
                  value={qMarksInput}
                  onChange={(e) => setQMarksInput(Number(e.target.value))}
                  aria-label="Question marks"
                  className="w-20 px-2.5 py-1.5 rounded bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <label className="flex items-center gap-2 text-xs text-slate-700 dark:text-slate-300">
              <input
                type="checkbox"
                checked={verifiedChecked}
                onChange={(e) => setVerifiedChecked(e.target.checked)}
              />
              <span>I have verified the mathematical expressions and fractions above</span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white"
            >
              <Plus className="w-3.5 h-3.5" /> Save to {curriculum} Library
            </button>
          </form>

          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Your Saved {curriculum} Chapters &amp; Notes ({curriculumImports.length})
            </h2>
            {curriculumImports.length === 0 ? (
              <p className="text-xs text-slate-500 dark:text-slate-400">
                No uploaded PDFs, images, or manual textbook notes yet. Use the importer on the left to add your school chapter sheets.
              </p>
            ) : (
              <div className="space-y-3 max-h-[540px] overflow-y-auto pr-1">
                {curriculumImports.map((item) => (
                  <div
                    key={item.id}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
                          {item.fileType === 'image' ? (
                            <ImageIcon className="w-3.5 h-3.5" />
                          ) : (
                            <FileText className="w-3.5 h-3.5" />
                          )}
                          <span>
                            {item.curriculum} Class {item.classLevel} · {item.chapter} · {item.exercise}
                          </span>
                          {item.verifiedByStudent && (
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                          )}
                        </div>
                        <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                          {item.title}
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={`Delete ${item.title}`}
                        onClick={() =>
                          setImports((prev) => prev.filter((x) => x.id !== item.id))
                        }
                        className="p-1.5 text-slate-400 hover:text-rose-500"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    {item.verifiedText && (
                      <p className="text-xs font-mono text-slate-700 dark:text-slate-300 line-clamp-4 whitespace-pre-wrap">
                        {item.verifiedText}
                      </p>
                    )}
                    {item.convertedQuestions.length > 0 && (
                      <div className="text-xs text-emerald-700 dark:text-emerald-300">
                        Converted Question: {item.convertedQuestions[0].statement} (Ans: {item.convertedQuestions[0].answer})
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
