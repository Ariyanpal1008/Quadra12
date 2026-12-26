import {useMemo, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  BookOpen,
  CheckCircle2,
  Eye,
  EyeOff,
  Filter,
  RotateCcw,
  Target,
  XCircle,
} from 'lucide-react';
import {SUBJECTS, type SubjectId} from '../../data/pcmbData';
import type {
  DifficultyLevel,
  PracticeQuestionAttempt,
  QuestionCategory,
  VerifiedQuestion,
} from '../../data/v3Types';
import {ALL_VERIFIED_QUESTIONS} from '../../data/questionBank';
import {ExamDiagram} from '../ExamDiagrams';
import {APPLE_SPRING, ScrollFocusHeading, ScrollRevealBand} from '../FluidPrimitives';
import {playOmrBubbleSound} from '../../utils/soundEffects';

type PracticeSubMode =
  | 'chapter'
  | 'topic'
  | 'mixed'
  | 'incorrect'
  | 'history';

interface PracticeModeViewProps {
  subjectId: SubjectId;
  onSelectSubject: (subjectId: SubjectId) => void;
  studentName: string;
  practiceHistory: PracticeQuestionAttempt[];
  onRecordPracticeAttempt: (entry: PracticeQuestionAttempt) => void;
  onOpenChapterInTracker: (subjectId: SubjectId, chapterId: string) => void;
}

export function PracticeModeView({
  subjectId,
  onSelectSubject,
  studentName,
  practiceHistory,
  onRecordPracticeAttempt,
  onOpenChapterInTracker,
}: PracticeModeViewProps) {
  const prefersReduced = useReducedMotion();
  const [practiceMode, setPracticeMode] = useState<PracticeSubMode>('chapter');
  const [chapterFilter, setChapterFilter] = useState<string>('all');
  const [topicFilter, setTopicFilter] = useState<string>('all');
  const [difficultyFilter, setDifficultyFilter] = useState<'all' | DifficultyLevel>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | QuestionCategory>('all');
  const [activeIndex, setActiveIndex] = useState(0);
  const [localPicks, setLocalPicks] = useState<Record<string, number>>({});
  const [revealedSolutions, setRevealedSolutions] = useState<Record<string, boolean>>({});

  const subjectQuestions = useMemo(
    () => ALL_VERIFIED_QUESTIONS.filter((q) => q.subjectId === subjectId),
    [subjectId],
  );

  const subjectChapters = useMemo(
    () => SUBJECTS.find((s) => s.id === subjectId)?.chapters ?? [],
    [subjectId],
  );

  const availableTopics = useMemo(() => {
    const base =
      chapterFilter === 'all'
        ? subjectQuestions
        : subjectQuestions.filter((q) => q.chapterId === chapterFilter);
    return Array.from(new Set(base.map((q) => q.topic))).sort();
  }, [subjectQuestions, chapterFilter]);

  const availableCategories = useMemo(
    () => Array.from(new Set(subjectQuestions.map((q) => q.questionType))).sort(),
    [subjectQuestions],
  );

  const incorrectQuestionIds = useMemo(() => {
    const latestById = new Map<string, PracticeQuestionAttempt>();
    for (const item of practiceHistory) {
      if (item.subjectId === subjectId && !latestById.has(item.questionId)) {
        latestById.set(item.questionId, item);
      }
    }
    return new Set(
      Array.from(latestById.values())
        .filter((it) => !it.isCorrect)
        .map((it) => it.questionId),
    );
  }, [practiceHistory, subjectId]);

  const filteredQuestions = useMemo<VerifiedQuestion[]>(() => {
    return subjectQuestions.filter((q) => {
      if (practiceMode === 'incorrect' && !incorrectQuestionIds.has(q.id)) {
        return false;
      }
      if (chapterFilter !== 'all' && q.chapterId !== chapterFilter) return false;
      if (topicFilter !== 'all' && q.topic !== topicFilter) return false;
      if (difficultyFilter !== 'all' && q.difficulty !== difficultyFilter) return false;
      if (categoryFilter !== 'all' && q.questionType !== categoryFilter) return false;
      return true;
    });
  }, [
    subjectQuestions,
    practiceMode,
    incorrectQuestionIds,
    chapterFilter,
    topicFilter,
    difficultyFilter,
    categoryFilter,
  ]);

  const safeIndex = Math.min(activeIndex, Math.max(0, filteredQuestions.length - 1));
  const currentQ = filteredQuestions[safeIndex];
  const currentPick = currentQ ? localPicks[currentQ.id] : undefined;
  const solutionVisible = currentQ ? Boolean(revealedSolutions[currentQ.id]) : false;

  const subjectHistory = useMemo(
    () => practiceHistory.filter((item) => item.subjectId === subjectId),
    [practiceHistory, subjectId],
  );

  const handleSubjectSwitch = (nextSub: SubjectId) => {
    onSelectSubject(nextSub);
    setChapterFilter('all');
    setTopicFilter('all');
    setDifficultyFilter('all');
    setCategoryFilter('all');
    setActiveIndex(0);
  };

  const handlePickOption = (q: VerifiedQuestion, optionIndex: number) => {
    playOmrBubbleSound();
    setLocalPicks((prev) => ({...prev, [q.id]: optionIndex}));
    setRevealedSolutions((prev) => ({...prev, [q.id]: true}));
    onRecordPracticeAttempt({
      questionId: q.id,
      subjectId: q.subjectId,
      chapterId: q.chapterId,
      selectedIndex: optionIndex,
      isCorrect: optionIndex === q.correctIndex,
      attemptedAt: new Date().toISOString(),
    });
  };

  return (
    <div className="space-y-6">
      {/* Practice Filters & Sub-Mode Header */}
      <ScrollRevealBand>
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-5 apple-surface">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <ScrollFocusHeading key={`practice-head-${subjectId}`}>
            <p className="text-xs font-mono uppercase tracking-[0.08em] text-q12-accent">
              720-Q Bank · {studentName}
            </p>
            <h2 className="mt-1 text-xl font-bold text-q12-ink">
              Practice Mode
            </h2>
          </ScrollFocusHeading>

          <div className="flex flex-wrap gap-1.5">
            {SUBJECTS.map((sub) => {
              const active = sub.id === subjectId;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => handleSubjectSwitch(sub.id)}
                  aria-pressed={active}
                  className={`relative overflow-hidden px-3 py-1.5 text-xs font-medium q12-control-radius border transition-colors active:scale-[0.97] ${
                    active
                      ? 'text-q12-accent-ink border-q12-accent'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-accent/50 hover:text-q12-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="practice-subject-pill"
                      transition={prefersReduced ? {duration: 0.01} : APPLE_SPRING}
                      className="absolute inset-0 bg-q12-accent rounded-[11px] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{sub.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Practice Mode Tabs */}
        <div className="flex flex-wrap items-center gap-2 border-t border-b border-q12-border py-3">
          {(
            [
              {id: 'chapter', label: 'Chapter'},
              {id: 'topic', label: 'Topic'},
              {id: 'mixed', label: 'Mixed'},
              {
                id: 'incorrect',
                label: `Incorrect (${incorrectQuestionIds.size})`,
              },
              {
                id: 'history',
                label: `History (${subjectHistory.length})`,
              },
            ] as {id: PracticeSubMode; label: string}[]
          ).map((tab) => {
            const active = practiceMode === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setPracticeMode(tab.id);
                  setActiveIndex(0);
                }}
                aria-pressed={active}
                className={`relative overflow-hidden px-3 py-1.5 text-xs font-medium q12-control-radius border transition-colors active:scale-[0.97] ${
                  active
                    ? 'border-q12-btn text-q12-btn-ink'
                    : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-accent/50 hover:text-q12-ink'
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="practice-submode-pill"
                    transition={prefersReduced ? {duration: 0.01} : APPLE_SPRING}
                    className="absolute inset-0 bg-q12-btn rounded-[11px] pointer-events-none"
                  />
                )}
                <span className="relative z-10">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Filter Bar */}
        {practiceMode !== 'history' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <label className="text-xs space-y-1">
              <span className="text-q12-muted font-medium block">
                Chapter
              </span>
              <select
                value={chapterFilter}
                onChange={(e) => {
                  setChapterFilter(e.target.value);
                  setTopicFilter('all');
                  setActiveIndex(0);
                }}
                className="w-full px-3 py-2 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
              >
                <option value="all">All Chapters ({subjectChapters.length})</option>
                {subjectChapters.map((ch) => (
                  <option key={ch.id} value={ch.id}>
                    Ch {ch.number}: {ch.title}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs space-y-1">
              <span className="text-q12-muted font-medium block">
                Topic
              </span>
              <select
                value={topicFilter}
                onChange={(e) => {
                  setTopicFilter(e.target.value);
                  setActiveIndex(0);
                }}
                className="w-full px-3 py-2 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
              >
                <option value="all">All Topics ({availableTopics.length})</option>
                {availableTopics.map((topic) => (
                  <option key={topic} value={topic}>
                    {topic}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-xs space-y-1">
              <span className="text-q12-muted font-medium block">
                Difficulty
              </span>
              <select
                value={difficultyFilter}
                onChange={(e) => {
                  setDifficultyFilter(e.target.value as 'all' | DifficultyLevel);
                  setActiveIndex(0);
                }}
                className="w-full px-3 py-2 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
              >
                <option value="all">All Difficulties</option>
                <option value="Easy">Easy</option>
                <option value="Medium">Medium</option>
                <option value="Hard">Hard</option>
                <option value="Difficult">Difficult</option>
                <option value="Very Difficult">Very Difficult</option>
              </select>
            </label>

            <label className="text-xs space-y-1">
              <span className="text-q12-muted font-medium block">
                Category
              </span>
              <select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value as 'all' | QuestionCategory);
                  setActiveIndex(0);
                }}
                className="w-full px-3 py-2 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
              >
                <option value="all">All Categories</option>
                {availableCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </label>
          </div>
        )}
        </div>
      </ScrollRevealBand>

      {/* Previous-Attempt Review Sub-View */}
      {practiceMode === 'history' ? (
        <ScrollRevealBand>
          <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
          <div className="flex items-center justify-between">
            <ScrollFocusHeading>
              <h3 className="text-base font-semibold text-q12-ink">
                Practice History — {studentName}
              </h3>
            </ScrollFocusHeading>
            <span className="text-xs font-mono tabular-nums text-q12-muted">
              {subjectHistory.length} Logged Responses
            </span>
          </div>

          {subjectHistory.length === 0 ? (
            <p className="text-sm text-q12-secondary py-6 text-center">
              No attempts in this subject yet for {studentName}.
            </p>
          ) : (
            <div className="divide-y divide-q12-border">
              {subjectHistory.slice(0, 40).map((entry, idx) => {
                const q = subjectQuestions.find((item) => item.id === entry.questionId);
                if (!q) return null;
                return (
                  <div
                    key={`${entry.questionId}-${entry.attemptedAt}-${idx}`}
                    className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-mono text-q12-muted">
                        {q.chapterTitle} · {q.topic} · Selected (
                        {String.fromCharCode(65 + entry.selectedIndex)})
                      </p>
                      <p className="text-sm text-q12-ink truncate">
                        {q.prompt}
                      </p>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1 text-xs font-semibold shrink-0 ${
                        entry.isCorrect ? 'text-q12-success' : 'text-q12-error'
                      }`}
                    >
                      {entry.isCorrect ? (
                        <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                      ) : (
                        <XCircle className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                      )}
                      <span>
                        {entry.isCorrect
                          ? 'Correct'
                          : `Incorrect (Key ${String.fromCharCode(65 + q.correctIndex)})`}
                      </span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
        </ScrollRevealBand>
      ) : filteredQuestions.length === 0 || !currentQ ? (
        <ScrollRevealBand>
          <div className="bg-q12-surface border border-q12-border q12-card-radius p-8 text-center space-y-3 apple-surface">
          <Filter className="w-6 h-6 text-q12-accent mx-auto" strokeWidth={1.5} />
          <p className="text-sm font-medium text-q12-ink">
            No questions match the current filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setPracticeMode('chapter');
              setChapterFilter('all');
              setTopicFilter('all');
              setDifficultyFilter('all');
              setCategoryFilter('all');
            }}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-medium q12-control-radius border border-q12-border text-q12-accent hover:border-q12-accent"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Reset Filters</span>
          </button>
          </div>
        </ScrollRevealBand>
      ) : (
        <ScrollRevealBand>
          <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-7 space-y-5 apple-surface">
          {/* Question Navigator & Metadata Header */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-q12-border">
            <div className="space-y-0.5">
              <p className="text-xs font-mono text-q12-muted tabular-nums">
                Practice Item {safeIndex + 1} of {filteredQuestions.length} ·{' '}
                {currentQ.chapterTitle}
              </p>
              <p className="text-xs text-q12-accent font-medium">
                {currentQ.topic} · {currentQ.difficulty} · {currentQ.questionType} ·{' '}
                {currentQ.highYieldTag}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setRevealedSolutions((prev) => ({
                    ...prev,
                    [currentQ.id]: !prev[currentQ.id],
                  }))
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent/50"
              >
                {solutionVisible ? (
                  <>
                    <EyeOff className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Hide Solution</span>
                  </>
                ) : (
                  <>
                    <Eye className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span>Show Solution</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onOpenChapterInTracker(currentQ.subjectId, currentQ.chapterId)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-ink"
              >
                <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Study Sheet</span>
              </button>
            </div>
          </div>

          <p className="text-base sm:text-[17px] leading-relaxed font-medium text-q12-ink whitespace-pre-line">
            {currentQ.prompt}
          </p>

          {currentQ.diagramRefId && (
            <div className="p-3 q12-card-radius border exam-diagram-plate">
              <ExamDiagram diagramId={currentQ.diagramRefId} />
            </div>
          )}

          {/* Options with Immediate Practice Verification */}
          <div className="space-y-2.5">
            {currentQ.options.map((opt, oIdx) => {
              const letter = String.fromCharCode(65 + oIdx);
              const picked = currentPick === oIdx;
              const isCorrectOption = oIdx === currentQ.correctIndex;
              const showStatus = currentPick !== undefined || solutionVisible;

              let rowClasses =
                'bg-q12-subtle border-q12-border text-q12-ink hover:border-q12-accent/50';
              if (showStatus && isCorrectOption) {
                rowClasses =
                  'bg-q12-success-soft border-q12-success text-q12-success';
              } else if (showStatus && picked && !isCorrectOption) {
                rowClasses =
                  'bg-q12-error-soft border-q12-error text-q12-error';
              }

              return (
                <button
                  key={letter}
                  type="button"
                  onClick={() => handlePickOption(currentQ, oIdx)}
                  className={`q12-tactile w-full flex items-center justify-between gap-3 p-3.5 q12-card-radius border text-left transition-colors ${rowClasses}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="font-mono text-xs font-bold shrink-0 pt-0.5">
                      ({letter})
                    </span>
                    <span className="text-sm leading-snug">{opt}</span>
                  </div>
                  {showStatus && isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>Correct</span>
                    </span>
                  )}
                  {showStatus && picked && !isCorrectOption && (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold shrink-0">
                      <XCircle className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                      <span>Your Pick</span>
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Subjective-Style Solution Reveal */}
          {solutionVisible && (
            <div className="p-4 sm:p-5 q12-card-radius border border-q12-success/40 bg-q12-success-soft space-y-2.5 text-xs sm:text-sm">
              <div className="flex items-center gap-2 font-semibold text-q12-success">
                <Target className="w-4 h-4 shrink-0" strokeWidth={1.5} aria-hidden="true" />
                <span>
                  Step-by-Step Verified Solution · Answer Key: Option{' '}
                  {String.fromCharCode(65 + currentQ.correctIndex)}
                </span>
              </div>
              <p className="text-q12-ink">
                <strong>Concept &amp; Formula:</strong> {currentQ.subjectiveSolution.concept} —{' '}
                {currentQ.subjectiveSolution.formulaOrPrinciple}
              </p>
              {currentQ.subjectiveSolution.givenData && (
                <p className="text-q12-secondary">
                  <strong>Given:</strong> {currentQ.subjectiveSolution.givenData}
                </p>
              )}
              <ol className="list-decimal list-inside space-y-1 text-q12-ink">
                {currentQ.subjectiveSolution.substitutionAndWorking.map((step, sIdx) => (
                  <li key={sIdx}>{step}</li>
                ))}
              </ol>
              <p className="font-semibold text-q12-success">
                Final Result: {currentQ.subjectiveSolution.finalResult}
                {currentQ.subjectiveSolution.finalUnits
                  ? ` (${currentQ.subjectiveSolution.finalUnits})`
                  : ''}
              </p>
              <p className="text-q12-secondary">
                <strong>Key Reason:</strong> {currentQ.subjectiveSolution.keyReason}
              </p>
              {currentQ.subjectiveSolution.commonMistakeToAvoid && (
                <p className="text-q12-amber">
                  <strong>Common Mistake to Avoid:</strong>{' '}
                  {currentQ.subjectiveSolution.commonMistakeToAvoid}
                </p>
              )}
            </div>
          )}

          {/* Question Pagination Footer */}
          <div className="pt-4 border-t border-q12-border flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs font-mono text-q12-muted tabular-nums">
              Showing {safeIndex + 1} / {filteredQuestions.length} matching questions
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setActiveIndex(Math.max(0, safeIndex - 1))}
                className="px-3.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink disabled:opacity-40"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={safeIndex >= filteredQuestions.length - 1}
                onClick={() =>
                  setActiveIndex(Math.min(filteredQuestions.length - 1, safeIndex + 1))
                }
                className="px-3.5 py-2 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink disabled:opacity-40"
              >
                Next
              </button>
            </div>
          </div>
          </div>
        </ScrollRevealBand>
      )}
    </div>
  );
}
