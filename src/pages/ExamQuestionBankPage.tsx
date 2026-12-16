import React, { useMemo, useState } from 'react';
import {
  BookMarked,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Filter,
  Plus,
  Search,
} from 'lucide-react';
import { EXAM_QUESTION_BANK } from '../data/examQuestionBank';
import {
  ClassLevel,
  CurriculumBoard,
  DifficultyLevel,
  ExamQuestion,
  ExamQuestionFormat,
  NavPageId,
  QuestionSourceType,
  UserImportedMaterial,
} from '../math/types';
import { MathTex } from '../components/MathTex';
import { loadImportedMaterials, saveImportedMaterials } from '../state/importStore';

interface ExamQuestionBankPageProps {
  selectedClass: ClassLevel;
  onNavigate: (page: NavPageId) => void;
}

const FORMAT_LABELS: Record<ExamQuestionFormat, string> = {
  'very-short': 'Very Short Answer',
  'short-answer': 'Short Answer',
  'long-answer': 'Long Answer',
  mcq: 'Multiple Choice (MCQ)',
  'fill-blank': 'Fill in the Blanks',
  'true-false': 'True or False',
  'assertion-reason': 'Assertion & Reason',
  'case-based': 'Case-Based',
  'competency-based': 'Competency-Based',
  'application-based': 'Application-Based',
  hots: 'HOTS',
  'diagram-based': 'Diagram-Based',
  'word-problem': 'Word Problems',
  'formula-based': 'Formula-Based',
};

const SOURCE_LABELS: Record<QuestionSourceType, string> = {
  'generated-exam-style': 'Generated Exam-Style Practice',
  'frequently-practiced': 'Frequently Practiced Concept Type',
  'user-supplied-paper': 'User-Supplied Question Paper',
  'user-supplied-textbook': 'User-Supplied Textbook Note',
};

function DiagramPreview({ kind }: { kind: NonNullable<ExamQuestion['diagramSvg']> }) {
  if (kind === 'right-triangle') {
    return (
      <svg
        viewBox="0 0 220 130"
        className="w-56 h-32 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14]"
        aria-label="Right triangle ABC diagram"
      >
        <polygon points="36,104 176,104 36,24" fill="rgba(59,130,246,0.14)" stroke="#38BDF8" strokeWidth="2" />
        <rect x="36" y="92" width="12" height="12" fill="none" stroke="#94A3B8" strokeWidth="1.5" />
        <text x="24" y="24" fill="#94A3B8" fontSize="11">A</text>
        <text x="24" y="114" fill="#94A3B8" fontSize="11">B (90°)</text>
        <text x="182" y="112" fill="#94A3B8" fontSize="11">C</text>
        <text x="8" y="68" fill="#38BDF8" fontSize="10">5 cm</text>
        <text x="95" y="120" fill="#38BDF8" fontSize="10">12 cm</text>
        <text x="112" y="58" fill="#A78BFA" fontSize="10">AC = ?</text>
      </svg>
    );
  }
  return null;
}

export const ExamQuestionBankPage: React.FC<ExamQuestionBankPageProps> = ({
  selectedClass,
  onNavigate,
}) => {
  const [classFilter, setClassFilter] = useState<ClassLevel | 'all'>('all');
  const [boardFilter, setBoardFilter] = useState<CurriculumBoard | 'Both' | 'all'>('all');
  const [formatFilter, setFormatFilter] = useState<ExamQuestionFormat | 'all'>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<DifficultyLevel | 'all'>('all');
  const [marksFilter, setMarksFilter] = useState<number | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<QuestionSourceType | 'all'>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [expandedSolutions, setExpandedSolutions] = useState<Record<string, boolean>>({});

  // Custom question creator (saved as user-supplied-paper)
  const [showAddForm, setShowAddForm] = useState(false);
  const [imports, setImports] = useState<UserImportedMaterial[]>(() => loadImportedMaterials());
  const [newBoard, setNewBoard] = useState<CurriculumBoard>('DAV');
  const [newClass, setNewClass] = useState<ClassLevel>(selectedClass);
  const [newChapter, setNewChapter] = useState('Linear Equations');
  const [newStatement, setNewStatement] = useState('');
  const [newAnswer, setNewAnswer] = useState('');
  const [newMarks, setNewMarks] = useState(2);

  const importedQuestions: ExamQuestion[] = useMemo(() => {
    const out: ExamQuestion[] = [];
    for (const mat of imports) {
      mat.convertedQuestions.forEach((cq, idx) => {
        out.push({
          id: `usr-${mat.id}-${idx}`,
          classLevel: mat.classLevel,
          curriculum: mat.curriculum,
          textbook: `${mat.curriculum} User-Supplied Material`,
          chapter: mat.chapter,
          topic: mat.title,
          category: 'number-system',
          exerciseRef: mat.exercise || 'User Entry',
          statement: cq.statement,
          format: 'short-answer',
          difficulty: 'intermediate',
          marks: cq.marks,
          expectedAnswerFormat: 'Verified user solution',
          correctAnswer: cq.answer,
          steps: [`Verified solution reference: ${cq.answer}`],
          markingScheme: [{ step: 'Correct verified solution', marks: cq.marks }],
          commonMistakes: ['Verify steps carefully against your textbook notes.'],
          sourceClassification:
            mat.fileType === 'manual' ? 'user-supplied-paper' : 'user-supplied-textbook',
        });
      });
    }
    return out;
  }, [imports]);

  const allQuestions = useMemo(
    () => [...importedQuestions, ...EXAM_QUESTION_BANK],
    [importedQuestions]
  );

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (classFilter !== 'all' && q.classLevel !== classFilter) return false;
      if (boardFilter !== 'all' && q.curriculum !== boardFilter && q.curriculum !== 'Both') return false;
      if (formatFilter !== 'all' && q.format !== formatFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (marksFilter !== 'all' && q.marks !== marksFilter) return false;
      if (sourceFilter !== 'all' && q.sourceClassification !== sourceFilter) return false;
      if (searchTerm.trim()) {
        const s = searchTerm.toLowerCase();
        const blob = `${q.statement} ${q.chapter} ${q.topic} ${q.textbook}`.toLowerCase();
        if (!blob.includes(s)) return false;
      }
      return true;
    });
  }, [
    allQuestions,
    classFilter,
    boardFilter,
    formatFilter,
    difficultyFilter,
    marksFilter,
    sourceFilter,
    searchTerm,
  ]);

  const toggleSolution = (id: string) => {
    setExpandedSolutions((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleAddUserQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStatement.trim() || !newAnswer.trim()) return;
    const item: UserImportedMaterial = {
      id: `paper-${Date.now()}`,
      title: `${newBoard} Class ${newClass} Custom Question`,
      curriculum: newBoard,
      classLevel: newClass,
      chapter: newChapter.trim() || 'Custom Chapter',
      exercise: 'User-Supplied Question',
      fileType: 'manual',
      extractedText: newStatement.trim(),
      verifiedText: newStatement.trim(),
      verifiedByStudent: true,
      createdAt: Date.now(),
      convertedQuestions: [
        {
          statement: newStatement.trim(),
          answer: newAnswer.trim(),
          marks: newMarks,
        },
      ],
    };
    const next = [item, ...imports];
    setImports(next);
    saveImportedMaterials(next);
    setNewStatement('');
    setNewAnswer('');
    setShowAddForm(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <div className="text-xs font-medium text-blue-600 dark:text-cyan-300">
            DAV & NCERT Examination Preparation · All 14 Question Formats · Transparent Source Labelling
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100 mt-1">
            Examination Question Bank
          </h1>
          <p className="text-xs text-slate-600 dark:text-slate-400 mt-1">
            Filter by class, curriculum, marks, difficulty, and format—inspect step-wise marking schemes or launch a live mock exam
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#0D1424] text-xs font-medium text-slate-800 dark:text-slate-200 hover:border-blue-500 whitespace-nowrap shrink-0"
          >
            <Plus className="w-3.5 h-3.5" /> Add School Paper Question
          </button>
          <button
            type="button"
            onClick={() => onNavigate('exam-centre')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white whitespace-nowrap shrink-0"
          >
            Open Examination Centre
          </button>
        </div>
      </div>

      {showAddForm && (
        <form
          onSubmit={handleAddUserQuestion}
          className="rounded-xl border border-blue-500/35 bg-white dark:bg-[#0D1424] p-5 space-y-3 text-xs"
        >
          <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
            Add User-Supplied School / Textbook Question
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            <select
              value={newBoard}
              onChange={(e) => setNewBoard(e.target.value as CurriculumBoard)}
              aria-label="Board"
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              <option value="DAV">DAV</option>
              <option value="NCERT">NCERT</option>
            </select>
            <select
              value={newClass}
              onChange={(e) => setNewClass(Number(e.target.value) as ClassLevel)}
              aria-label="Class"
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            >
              {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
                <option key={c} value={c}>Class {c}</option>
              ))}
            </select>
            <input
              type="text"
              value={newChapter}
              onChange={(e) => setNewChapter(e.target.value)}
              placeholder="Chapter name"
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
            <input
              type="number"
              min={1}
              max={6}
              value={newMarks}
              onChange={(e) => setNewMarks(Number(e.target.value))}
              aria-label="Marks"
              className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
            />
          </div>
          <textarea
            rows={2}
            value={newStatement}
            onChange={(e) => setNewStatement(e.target.value)}
            placeholder="Type exact question statement from your school test or textbook..."
            className="w-full px-3 py-2 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          />
          <div className="flex flex-wrap gap-2">
            <input
              type="text"
              value={newAnswer}
              onChange={(e) => setNewAnswer(e.target.value)}
              placeholder="Verified final answer"
              className="flex-1 min-w-[200px] px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
            />
            <button
              type="submit"
              className="px-4 py-1.5 rounded-lg bg-blue-600 text-white font-semibold"
            >
              Save Question
            </button>
          </div>
        </form>
      )}

      {/* Filter Bar */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-4 space-y-3">
        <div className="flex items-center gap-2 text-xs font-medium text-slate-700 dark:text-slate-300">
          <Filter className="w-3.5 h-3.5 text-blue-500 dark:text-cyan-400" />
          <span>Question Filters ({filteredQuestions.length} matching questions)</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-2.5 text-xs">
          <div className="relative lg:col-span-2">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Search exam questions"
              placeholder="Search topic, chapter, keyword..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-8 pr-3 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            aria-label="Filter by Class"
            value={classFilter}
            onChange={(e) =>
              setClassFilter(e.target.value === 'all' ? 'all' : (Number(e.target.value) as ClassLevel))
            }
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Classes (1–8)</option>
            {[1, 2, 3, 4, 5, 6, 7, 8].map((c) => (
              <option key={c} value={c}>Class {c}</option>
            ))}
          </select>

          <select
            aria-label="Filter by Curriculum"
            value={boardFilter}
            onChange={(e) => setBoardFilter(e.target.value as CurriculumBoard | 'Both' | 'all')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">DAV & NCERT</option>
            <option value="DAV">DAV Aligned</option>
            <option value="NCERT">NCERT Aligned</option>
          </select>

          <select
            aria-label="Filter by Question Format"
            value={formatFilter}
            onChange={(e) => setFormatFilter(e.target.value as ExamQuestionFormat | 'all')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All 14 Formats</option>
            {Object.entries(FORMAT_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>

          <select
            aria-label="Filter by Marks"
            value={marksFilter}
            onChange={(e) =>
              setMarksFilter(e.target.value === 'all' ? 'all' : Number(e.target.value))
            }
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">Any Marks</option>
            <option value={1}>1 Mark</option>
            <option value={2}>2 Marks</option>
            <option value={3}>3 Marks</option>
            <option value={4}>4 Marks</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <select
            aria-label="Filter by Difficulty"
            value={difficultyFilter}
            onChange={(e) => setDifficultyFilter(e.target.value as DifficultyLevel | 'all')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Difficulties</option>
            <option value="foundation">Foundation</option>
            <option value="intermediate">Intermediate</option>
            <option value="challenge">Challenge / HOTS</option>
          </select>

          <select
            aria-label="Filter by Source Classification"
            value={sourceFilter}
            onChange={(e) => setSourceFilter(e.target.value as QuestionSourceType | 'all')}
            className="px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-[#070B14] border border-slate-300 dark:border-slate-700 text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Source Classifications</option>
            {Object.entries(SOURCE_LABELS).map(([k, label]) => (
              <option key={k} value={k}>{label}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Question Cards */}
      <div className="space-y-4">
        {filteredQuestions.length === 0 ? (
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-8 text-center text-sm text-slate-600 dark:text-slate-400">
            No questions match those filters. Reset one of the filters above to browse all 14 formats.
          </div>
        ) : (
          filteredQuestions.map((q) => {
            const expanded = Boolean(expandedSolutions[q.id]);
            return (
              <div
                key={q.id}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-5 space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                  <div className="text-slate-500 dark:text-slate-400">
                    Class {q.classLevel} · {q.curriculum} · {q.chapter} · {FORMAT_LABELS[q.format]} ·{' '}
                    <span className="capitalize">{q.difficulty}</span>
                  </div>
                  <div className="flex items-center gap-3 font-mono">
                    <span className="text-slate-500 dark:text-slate-400">
                      {SOURCE_LABELS[q.sourceClassification]}
                    </span>
                    <span className="font-semibold text-blue-600 dark:text-cyan-300 tabular-nums">
                      [{q.marks} {q.marks === 1 ? 'Mark' : 'Marks'}]
                    </span>
                  </div>
                </div>

                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 leading-relaxed">
                  {q.statement}
                </div>

                {q.latex && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] px-3 py-2 text-blue-700 dark:text-cyan-200 overflow-x-auto">
                    <MathTex latex={q.latex} />
                  </div>
                )}

                {q.diagramSvg && <DiagramPreview kind={q.diagramSvg} />}

                {q.options && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {q.options.map((opt, idx) => (
                      <div
                        key={idx}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] px-3 py-2 text-slate-700 dark:text-slate-300"
                      >
                        {String.fromCharCode(65 + idx)}. {opt}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-200 dark:border-slate-800 text-xs">
                  <span className="text-slate-500 dark:text-slate-400">
                    Expected Format: {q.expectedAnswerFormat} · {q.exerciseRef}
                  </span>
                  <button
                    type="button"
                    onClick={() => toggleSolution(q.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-blue-600 dark:text-cyan-300 font-medium hover:border-blue-500"
                  >
                    <BookMarked className="w-3.5 h-3.5" />
                    <span>{expanded ? 'Hide Marking Scheme & Solution' : 'View Marking Scheme & Solution'}</span>
                    {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                  </button>
                </div>

                {expanded && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-3 text-xs">
                    <div className="flex items-center gap-1.5 font-semibold text-emerald-700 dark:text-emerald-300">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Verified Answer: {q.correctAnswer}</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          Step-by-Step Solution
                        </div>
                        <ol className="list-decimal list-inside space-y-1 font-mono text-slate-700 dark:text-slate-300">
                          {q.steps.map((s, i) => (
                            <li key={i}>{s}</li>
                          ))}
                        </ol>
                      </div>

                      <div className="space-y-1.5">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">
                          Step-Wise Marking Scheme
                        </div>
                        <div className="space-y-1">
                          {q.markingScheme.map((ms, i) => (
                            <div
                              key={i}
                              className="flex items-center justify-between gap-2 text-slate-700 dark:text-slate-300 border-b border-slate-200 dark:border-slate-800 pb-1"
                            >
                              <span>{ms.step}</span>
                              <span className="font-mono text-blue-600 dark:text-cyan-300 shrink-0 tabular-nums">
                                {ms.marks}m
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>

                    {q.alternativeMethod && (
                      <div className="text-violet-700 dark:text-violet-300">
                        Alternative Method: {q.alternativeMethod}
                      </div>
                    )}

                    <div className="text-amber-700 dark:text-amber-300">
                      Common Mistakes to Avoid: {q.commonMistakes.join(' · ')}
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
