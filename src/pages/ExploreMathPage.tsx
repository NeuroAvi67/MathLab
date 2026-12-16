import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  GitCompare,
  Globe2,
  Lightbulb,
  Search,
  Sliders,
  Target,
} from 'lucide-react';
import { CURRICULUM_CATEGORIES, CURRICULUM_CONCEPTS } from '../data/curriculum';
import { DAV_TEXTBOOK_CHAPTERS } from '../data/textbooks';
import { searchMathematics, searchTextbookEcosystem } from '../math/searchEngine';
import { diagnoseAnswer } from '../math/mistakeDetector';
import {
  ClassLevel,
  CurriculumBoard,
  CurriculumCategoryId,
  LearningMode7,
  NavPageId,
} from '../math/types';
import { MathTex } from '../components/MathTex';
import { ConceptMiniLab } from '../components/ConceptMiniLab';
import { SolutionExplainer } from '../components/SolutionExplainer';

interface ExploreMathPageProps {
  selectedClass: ClassLevel;
  initialConceptId?: string;
  searchQuery?: string;
  onSearchChange: (q: string) => void;
  onExploreConcept: (conceptId: string) => void;
  onNavigate: (page: NavPageId) => void;
  onOpenTextbookMatch?: (
    board: CurriculumBoard,
    cls: ClassLevel,
    chapterId: string,
    questionId?: string
  ) => void;
}

const LEARNING_MODES: Array<{
  id: LearningMode7;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}> = [
  { id: 'manipulation', label: 'A. Manipulation', icon: Sliders },
  { id: 'what-if', label: 'B. What-If Lab', icon: FlaskConical },
  { id: 'visual-proof', label: 'C. Visual Proof', icon: Lightbulb },
  { id: 'challenge', label: 'D. Challenge', icon: Target },
  { id: 'mistake-sim', label: 'E. Mistake Simulation', icon: AlertTriangle },
  { id: 'real-world', label: 'F. Real-World', icon: Globe2 },
  { id: 'compare-methods', label: 'G. Compare Methods', icon: GitCompare },
];

export const ExploreMathPage: React.FC<ExploreMathPageProps> = ({
  selectedClass,
  initialConceptId,
  searchQuery = '',
  onSearchChange,
  onExploreConcept,
  onNavigate,
  onOpenTextbookMatch,
}) => {
  const [activeCategory, setActiveCategory] = useState<CurriculumCategoryId | 'all'>('all');
  const [filterByClass, setFilterByClass] = useState(false);
  const [activeConceptId, setActiveConceptId] = useState<string>(
    initialConceptId ?? CURRICULUM_CONCEPTS[0].id
  );
  const [learningMode, setLearningMode] = useState<LearningMode7>('manipulation');

  // What-If parameter state
  const [whatIfA, setWhatIfA] = useState(4);
  const [whatIfB, setWhatIfB] = useState(6);

  // Challenge state
  const [challengeInput, setChallengeInput] = useState('');
  const [challengeFeedback, setChallengeFeedback] = useState<{
    ok: boolean;
    msg: string;
  } | null>(null);

  // Mistake simulation state
  const [selectedFaultStep, setSelectedFaultStep] = useState<number | null>(null);

  React.useEffect(() => {
    if (initialConceptId) {
      setActiveConceptId(initialConceptId);
      onExploreConcept(initialConceptId);
    }
  }, [initialConceptId]);

  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return null;
    return searchMathematics(searchQuery);
  }, [searchQuery]);

  const textbookMatches = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return searchTextbookEcosystem(searchQuery).slice(0, 6);
  }, [searchQuery]);

  const visibleConcepts = useMemo(() => {
    let list = searchResults ? searchResults.concepts : CURRICULUM_CONCEPTS;
    if (activeCategory !== 'all') {
      list = list.filter((c) => c.category === activeCategory);
    }
    if (filterByClass) {
      list = list.filter((c) => c.classes.includes(selectedClass));
    }
    return list;
  }, [searchResults, activeCategory, filterByClass, selectedClass]);

  React.useEffect(() => {
    if (searchQuery.trim() && visibleConcepts.length > 0) {
      setActiveConceptId(visibleConcepts[0].id);
      onExploreConcept(visibleConcepts[0].id);
    }
  }, [searchQuery, visibleConcepts]);

  const activeConcept =
    CURRICULUM_CONCEPTS.find((c) => c.id === activeConceptId) ??
    visibleConcepts[0] ??
    CURRICULUM_CONCEPTS[0];

  const enrichedDetails = useMemo(() => {
    const byTopic = DAV_TEXTBOOK_CHAPTERS.find(
      (ch) => ch.concepts[0]?.topicId === activeConcept.id
    )?.concepts[0];
    if (byTopic) return byTopic;
    const byCat = DAV_TEXTBOOK_CHAPTERS.find(
      (ch) => ch.category === activeConcept.category
    )?.concepts[0];
    return byCat ?? DAV_TEXTBOOK_CHAPTERS[0].concepts[0];
  }, [activeConcept]);

  const handleSelectConcept = (id: string) => {
    setActiveConceptId(id);
    setChallengeInput('');
    setChallengeFeedback(null);
    setSelectedFaultStep(null);
    onExploreConcept(id);
  };

  const handleVerifyChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!challengeInput.trim()) return;
    const diag = diagnoseAnswer({
      studentInput: challengeInput,
      expectedAnswer: activeConcept.explainer.similarQuestion.answer,
    });
    setChallengeFeedback({
      ok: diag.isCorrect,
      msg: diag.isCorrect
        ? 'Verified correct! Your mathematical reasoning checks out.'
        : `${diag.headline}: ${diag.explanation}`,
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 dark:border-slate-800 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-slate-100">
            Learn Mathematics (Class 1–8)
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400 mt-1">
            7 Interactive Learning Modes: manipulate parameters, test What-Ifs, spot faulty steps, and compare solving strategies
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              aria-label="Filter or search mathematical concepts"
              placeholder="Search concept or ask why..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 text-xs text-slate-900 dark:text-slate-100 w-64 focus:outline-none focus:border-blue-500"
            />
          </div>
          <button
            type="button"
            onClick={() => setFilterByClass((v) => !v)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors ${
              filterByClass
                ? 'bg-blue-600 border-blue-500 text-white'
                : 'bg-white dark:bg-[#0D1424] border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300'
            }`}
          >
            {filterByClass ? `Class ${selectedClass} Only` : 'All Classes (1–8)'}
          </button>
        </div>
      </div>

      {/* Category Filter Strip */}
      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setActiveCategory('all')}
          className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
            activeCategory === 'all'
              ? 'bg-blue-600 text-white'
              : 'bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
          }`}
        >
          All Categories
        </button>
        {CURRICULUM_CATEGORIES.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              activeCategory === cat.id
                ? 'bg-blue-600 text-white'
                : 'bg-white dark:bg-[#0D1424] border border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100'
            }`}
          >
            {cat.title}
          </button>
        ))}
      </div>

      {searchResults && (
        <div className="space-y-3">
          <div className="rounded-xl border border-cyan-500/30 bg-cyan-50 dark:bg-cyan-950/15 p-4 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div>
              <span className="text-cyan-700 dark:text-cyan-300 font-semibold">Search Results for:</span>{' '}
              <span className="text-slate-900 dark:text-slate-100">"{searchResults.query}"</span> — Found{' '}
              {textbookMatches.length} textbook chapters/exercises, {searchResults.concepts.length} concept guides, and{' '}
              {searchResults.practiceQuestions.length} practice problems.
            </div>
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white underline"
            >
              Clear Search
            </button>
          </div>

          {textbookMatches.length > 0 && (
            <div className="rounded-xl border border-blue-500/30 bg-white dark:bg-[#0D1424] p-4 space-y-2.5">
              <div className="text-xs font-semibold text-blue-600 dark:text-cyan-300">
                Matching DAV &amp; NCERT Textbook Chapters &amp; Exercises
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-2.5">
                {textbookMatches.map((m) => (
                  <button
                    key={m.chapter.id}
                    type="button"
                    onClick={() =>
                      onOpenTextbookMatch?.(
                        m.chapter.curriculum,
                        m.chapter.classLevel,
                        m.chapter.id,
                        m.matchedQuestion?.id
                      )
                    }
                    className="text-left rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] hover:border-blue-500 p-3 transition-colors"
                  >
                    <div className="text-[11px] font-medium text-blue-600 dark:text-cyan-300">
                      {m.chapter.curriculum} · Class {m.chapter.classLevel} · Ch {m.chapter.chapterNumber}
                    </div>
                    <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 mt-0.5">
                      {m.chapter.chapterTitle}
                    </div>
                    {m.matchedQuestion && (
                      <div className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-1">
                        {m.matchedQuestion.exerciseNumber}: {m.matchedQuestion.originalQuestion}
                      </div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Topic Index */}
        <div className="space-y-2.5">
          {visibleConcepts.map((c) => {
            const isSelected = activeConcept.id === c.id;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => handleSelectConcept(c.id)}
                className={`w-full text-left rounded-xl border p-4 transition-colors ${
                  isSelected
                    ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/25'
                    : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  Class {c.classes.join(', ')} · {c.category}
                </div>
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100 mt-1">
                  {c.title}
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2">{c.summary}</p>
              </button>
            );
          })}
        </div>

        {/* Concept Deep Dive + 7 Interactive Learning Modes */}
        <div className="lg:col-span-2 space-y-5">
          <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-6 space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 dark:border-slate-800 pb-4">
              <div>
                <div className="text-xs text-blue-600 dark:text-cyan-300">
                  Class {activeConcept.classes.join(', ')} · {activeConcept.category}
                </div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100 mt-1">
                  {activeConcept.title}
                </h2>
              </div>
              {activeConcept.targetLabPage !== 'explore' && (
                <button
                  type="button"
                  onClick={() => onNavigate(activeConcept.targetLabPage)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-xs font-semibold text-white transition-colors whitespace-nowrap shrink-0"
                >
                  <span>Open Full Interactive Lab</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            {/* 7 Interactive Learning Mode Tabs */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Interactive Learning Modes">
              {LEARNING_MODES.map(({ id, label, icon: Icon }) => {
                const active = learningMode === id;
                return (
                  <button
                    key={id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setLearningMode(id)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                      active
                        ? 'bg-blue-600 text-white'
                        : 'bg-slate-100 dark:bg-[#070B14] border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </div>

            {/* MODE A: Manipulation */}
            {learningMode === 'manipulation' && (
              <div className="space-y-4">
                <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">
                  {activeConcept.intuition}
                </p>
                {activeConcept.formulaLatex && (
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 overflow-x-auto text-blue-700 dark:text-cyan-200">
                    <MathTex display latex={activeConcept.formulaLatex} />
                  </div>
                )}
                <ConceptMiniLab demoType={activeConcept.interactiveDemo} />
              </div>
            )}

            {/* MODE B: What-If Lab */}
            {learningMode === 'what-if' && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-5 space-y-4">
                <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                  What-If Sensitivity Experiment
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Change parameters <span className="font-mono">a</span> and <span className="font-mono">b</span> to inspect how scaling, distributive multiplication, and triangle/area ratios respond instantly.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <label className="space-y-1">
                    <span className="text-slate-700 dark:text-slate-300">
                      Parameter a = <strong className="font-mono">{whatIfA}</strong>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={whatIfA}
                      onChange={(e) => setWhatIfA(Number(e.target.value))}
                      className="w-full lab-slider"
                    />
                  </label>
                  <label className="space-y-1">
                    <span className="text-slate-700 dark:text-slate-300">
                      Parameter b = <strong className="font-mono">{whatIfB}</strong>
                    </span>
                    <input
                      type="range"
                      min={1}
                      max={12}
                      value={whatIfB}
                      onChange={(e) => setWhatIfB(Number(e.target.value))}
                      className="w-full lab-slider"
                    />
                  </label>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs font-mono">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Rectangle Area (a × b)</div>
                    <div className="text-base font-bold text-blue-600 dark:text-cyan-300 mt-1 tabular-nums">
                      {whatIfA * whatIfB} sq units
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Triangle Area (½ab)</div>
                    <div className="text-base font-bold text-violet-600 dark:text-violet-300 mt-1 tabular-nums">
                      {0.5 * whatIfA * whatIfB} sq units
                    </div>
                  </div>
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] p-3">
                    <div className="text-slate-500 dark:text-slate-400">Doubling a → Area</div>
                    <div className="text-base font-bold text-emerald-600 dark:text-emerald-300 mt-1 tabular-nums">
                      {2 * whatIfA * whatIfB} (2× increase)
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* MODE C: Visual Proof */}
            {learningMode === 'visual-proof' && (
              <div className="space-y-4">
                <div className="rounded-lg border border-blue-500/20 bg-blue-50 dark:bg-blue-950/20 p-4 text-xs text-slate-800 dark:text-slate-200 leading-relaxed">
                  <strong className="text-blue-700 dark:text-cyan-300 block mb-1">
                    Why This Principle Works:
                  </strong>
                  {activeConcept.whyItWorks}
                </div>
                <ConceptMiniLab demoType={activeConcept.interactiveDemo} />
              </div>
            )}

            {/* MODE D: Challenge Mode */}
            {learningMode === 'challenge' && (
              <form
                onSubmit={handleVerifyChallenge}
                className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-5 space-y-3 text-xs"
              >
                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                  Concept Verification Challenge
                </div>
                <p className="text-slate-700 dark:text-slate-200 text-sm">
                  {activeConcept.explainer.similarQuestion.prompt}
                </p>
                <div className="flex flex-wrap gap-2">
                  <input
                    type="text"
                    value={challengeInput}
                    onChange={(e) => setChallengeInput(e.target.value)}
                    placeholder="Enter your answer..."
                    className="flex-1 min-w-[200px] px-3 py-2 rounded-lg bg-white dark:bg-[#0D1424] border border-slate-300 dark:border-slate-700 font-mono text-slate-900 dark:text-slate-100"
                  />
                  <button
                    type="submit"
                    className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-semibold"
                  >
                    Verify Reasoning
                  </button>
                </div>
                {challengeFeedback && (
                  <div
                    className={`rounded-lg border p-3 ${
                      challengeFeedback.ok
                        ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300'
                        : 'border-amber-500/40 bg-amber-500/10 text-amber-800 dark:text-amber-300'
                    }`}
                  >
                    {challengeFeedback.msg}
                  </div>
                )}
              </form>
            )}

            {/* MODE E: Mistake Simulation */}
            {learningMode === 'mistake-sim' && (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-5 space-y-3 text-xs">
                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                  Spot the Faulty Step: {enrichedDetails.mistakeSimulation.problem}
                </div>
                <p className="text-slate-600 dark:text-slate-400">
                  Click the step below where a hidden misconception broke the solution:
                </p>
                <div className="space-y-2">
                  {enrichedDetails.mistakeSimulation.faultySteps.map((step, idx) => {
                    const picked = selectedFaultStep === idx;
                    const isActualFault = idx === enrichedDetails.mistakeSimulation.faultyStepIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setSelectedFaultStep(idx)}
                        className={`w-full text-left px-3.5 py-2.5 rounded-lg border font-mono transition-colors ${
                          picked && isActualFault
                            ? 'border-emerald-500 bg-emerald-500/15 text-emerald-800 dark:text-emerald-200'
                            : picked && !isActualFault
                            ? 'border-rose-500 bg-rose-500/15 text-rose-800 dark:text-rose-200'
                            : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0D1424] text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        Step {idx + 1}: {step}
                      </button>
                    );
                  })}
                </div>
                {selectedFaultStep !== null && (
                  <div className="rounded-lg border border-amber-500/35 bg-amber-500/10 p-3.5 space-y-1">
                    <div className="font-semibold text-amber-800 dark:text-amber-200">
                      {selectedFaultStep === enrichedDetails.mistakeSimulation.faultyStepIndex
                        ? 'Correct! You caught the misconception.'
                        : 'Look closer—the bug happened at Step ' +
                          (enrichedDetails.mistakeSimulation.faultyStepIndex + 1) +
                          '.'}
                    </div>
                    <div className="text-slate-700 dark:text-slate-300">
                      Why it fails: {enrichedDetails.mistakeSimulation.whyWrong}
                    </div>
                    <div className="font-mono text-emerald-700 dark:text-emerald-300">
                      Corrected Step: {enrichedDetails.mistakeSimulation.correctedStep}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* MODE F: Real-World Simulation */}
            {learningMode === 'real-world' && (
              <div className="space-y-3 text-xs">
                {enrichedDetails.realWorldScenarios.map((rw, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-4 space-y-1.5"
                  >
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      {rw.title}
                    </div>
                    <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{rw.scenario}</p>
                    <div className="font-mono text-blue-600 dark:text-cyan-300 pt-1">
                      Mathematical Model: {rw.mathModel}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* MODE G: Compare Methods */}
            {learningMode === 'compare-methods' && (
              <div className="space-y-3 text-xs">
                <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                  Compare 3 Ways to Solve: {enrichedDetails.compareMethods.problem}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3.5 space-y-1.5">
                    <div className="font-semibold text-slate-800 dark:text-slate-200">
                      1. Traditional Textbook Method
                    </div>
                    {enrichedDetails.compareMethods.traditional.map((s, i) => (
                      <p key={i} className="text-slate-600 dark:text-slate-300 leading-relaxed">{s}</p>
                    ))}
                  </div>
                  <div className="rounded-lg border border-blue-500/30 bg-blue-50 dark:bg-blue-950/20 p-3.5 space-y-1.5">
                    <div className="font-semibold text-blue-700 dark:text-cyan-300">
                      2. Conceptual / Visual Method
                    </div>
                    {enrichedDetails.compareMethods.conceptual.map((s, i) => (
                      <p key={i} className="text-slate-700 dark:text-slate-200 leading-relaxed">{s}</p>
                    ))}
                  </div>
                  <div className="rounded-lg border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 p-3.5 space-y-1.5">
                    <div className="font-semibold text-emerald-700 dark:text-emerald-300">
                      3. Mental Shortcut (Logic-Backed)
                    </div>
                    {enrichedDetails.compareMethods.shortcut.map((s, i) => (
                      <p key={i} className="text-slate-700 dark:text-slate-200 leading-relaxed">{s}</p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Worked Examples */}
            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
                <BookOpen className="w-3.5 h-3.5 text-violet-500" />
                <span>Worked Examples</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {activeConcept.examples.map((ex, i) => (
                  <div
                    key={i}
                    className="rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#070B14] p-3 text-xs space-y-1"
                  >
                    <div className="text-slate-700 dark:text-slate-300">{ex.problem}</div>
                    {ex.latex ? (
                      <div className="text-blue-700 dark:text-cyan-300 overflow-x-auto">
                        <MathTex latex={ex.latex} />
                      </div>
                    ) : (
                      <div className="font-mono text-blue-700 dark:text-cyan-300">{ex.solution}</div>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>

          <SolutionExplainer explainer={activeConcept.explainer} title="Step-by-Step Mathematical Proof" />
        </div>
      </div>
    </div>
  );
};
