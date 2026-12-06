import {useEffect, useMemo, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Box,
  Check,
  CheckCircle2,
  Circle,
  FileText,
  FlaskConical,
  Layers,
  Maximize2,
  Printer,
  RotateCcw,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ChapterItem,
  ChapterTaskState,
  STUDY_STAGES,
  SUBJECTS,
  StudyStageKey,
  SubjectId,
} from '../data/pcmbData';
import type {
  ChapterDerivationItem,
  ChapterStudyBundle,
  ChapterStudyStatus,
} from '../data/v3Types';
import {getChapterStudyBundle} from '../data/studySheets';
import {getDiagramMetadata} from '../data/v3Diagrams';
import {getQuestionsForChapter} from '../data/questionBank';
import {
  getActiveStudentProfileId,
  loadChapterStudyStatusMap,
  loadExamAttemptsForStudent,
  setChapterStudyStatus,
} from '../utils/v3Storage';
import {HardwareArtwork} from './HardwareArtworks';
import {ChapterIllustration} from './ChapterIllustrations';
import {ExamDiagram} from './ExamDiagrams';
import {
  APPLE_EASE,
  APPLE_SPRING,
  AnimatedNumber,
  KineticScrambleText,
} from './FluidPrimitives';
import {useRegisterBackLayer} from '../hooks/useNavigationHistory';
import {triggerDustDisintegration} from './DustDisintegration';

interface SubjectTrackerSectionProps {
  selectedSubjectId?: SubjectId;
  initialChapterId?: string | null;
  onSelectSubject?: (subjectId: SubjectId) => void;
  completedChapters: Record<string, boolean>;
  chapterTasks: Record<string, ChapterTaskState>;
  onToggleChapter: (chapterId: string) => void;
  onToggleChapterTask: (chapterId: string, stage: StudyStageKey) => void;
  onToggleSubjectStage: (subjectId: SubjectId, stage: StudyStageKey) => void;
  onMarkSubjectComplete: (subjectId: SubjectId) => void;
  onResetSubject: (subjectId: SubjectId) => void;
  onEnterExamHallForSubject: (subjectId: SubjectId) => void;
  onOpenThreeLab?: (sceneId: SubjectId) => void;
  onOpenInteractiveLab?: (chapterId: string) => void;
  onOpenSubjectLab?: (subjectId: SubjectId) => void;
}

const CHAPTER_STUDY_STATUS_OPTIONS: ChapterStudyStatus[] = [
  'Not Started',
  'In Progress',
  'Reviewed',
  'Completed',
];

function getBundleDerivations(bundle?: ChapterStudyBundle): ChapterDerivationItem[] {
  if (!bundle) return [];
  return [
    ...(bundle.physicsDerivations ?? []),
    ...(bundle.mathsDerivations ?? []),
    ...(bundle.chemistryDerivations ?? []),
  ];
}

function getBundleFormulaCount(bundle?: ChapterStudyBundle): number {
  if (!bundle) return 0;
  return (
    (bundle.physicsFormulas?.length ?? 0) +
    (bundle.mathsFormulas?.length ?? 0) +
    (bundle.mathsMethods?.length ?? 0) +
    (bundle.chemistryItems?.length ?? 0) +
    (bundle.biologyItems?.length ?? 0)
  );
}

export function SubjectTrackerSection({
  selectedSubjectId,
  initialChapterId = null,
  onSelectSubject,
  completedChapters,
  chapterTasks,
  onToggleChapter,
  onToggleChapterTask,
  onToggleSubjectStage,
  onMarkSubjectComplete,
  onResetSubject,
  onEnterExamHallForSubject,
  onOpenThreeLab,
  onOpenInteractiveLab,
  onOpenSubjectLab,
}: SubjectTrackerSectionProps) {
  const [activeSubjectId, setActiveSubjectId] = useState<SubjectId>(
    selectedSubjectId ?? 'physics',
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [previewChapter, setPreviewChapter] = useState<ChapterItem | null>(null);
  const [studyDrawerChapter, setStudyDrawerChapter] = useState<ChapterItem | null>(null);
  const [drawerTab, setDrawerTab] = useState<
    'formulas' | 'derivations' | 'diagrams' | 'questions'
  >('formulas');
  const [showSubjectSheetModal, setShowSubjectSheetModal] = useState(false);
  const [sheetChapterFilter, setSheetChapterFilter] = useState<string>('all');
  const [sheetFocusSection, setSheetFocusSection] = useState<
    'all' | 'formulas' | 'derivations' | 'diagrams'
  >('all');
  const [showSolutionMap, setShowSolutionMap] = useState<Record<string, boolean>>({});
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    getActiveStudentProfileId(),
  );
  const [studyStatusMap, setStudyStatusMap] = useState<Record<string, ChapterStudyStatus>>(
    () => loadChapterStudyStatusMap(getActiveStudentProfileId()),
  );
  const [isDustResetting, setIsDustResetting] = useState(false);
  const checklistCardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const syncProfile = () => {
      const nextId = getActiveStudentProfileId();
      setActiveProfileId(nextId);
      setStudyStatusMap(loadChapterStudyStatusMap(nextId));
    };
    window.addEventListener('quadra12-profile-updated', syncProfile);
    return () => window.removeEventListener('quadra12-profile-updated', syncProfile);
  }, []);

  useEffect(() => {
    if (selectedSubjectId) {
      setActiveSubjectId(selectedSubjectId);
      setSheetChapterFilter('all');
    }
  }, [selectedSubjectId]);

  useEffect(() => {
    if (!initialChapterId) return;
    const ownerSubject = SUBJECTS.find((s) =>
      s.chapters.some((c) => c.id === initialChapterId),
    );
    const ch = ownerSubject?.chapters.find((c) => c.id === initialChapterId);
    if (ownerSubject && ch) {
      setActiveSubjectId(ownerSubject.id);
      setStudyDrawerChapter(ch);
      setDrawerTab('formulas');
    }
  }, [initialChapterId]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setPreviewChapter(null);
        setStudyDrawerChapter(null);
        setShowSubjectSheetModal(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  useRegisterBackLayer(
    'tracker-subject-sheet',
    showSubjectSheetModal,
    `#tracker/${activeSubjectId}/sheet`,
    () => setShowSubjectSheetModal(false),
  );
  useRegisterBackLayer(
    'tracker-study-drawer',
    Boolean(studyDrawerChapter),
    studyDrawerChapter ? `#tracker/${activeSubjectId}/${studyDrawerChapter.id}` : null,
    () => setStudyDrawerChapter(null),
  );
  useRegisterBackLayer(
    'tracker-preview-diagram',
    Boolean(previewChapter),
    previewChapter ? `#tracker/${activeSubjectId}/diagram-${previewChapter.id}` : null,
    () => setPreviewChapter(null),
  );

  const activeSubject =
    SUBJECTS.find((s) => s.id === activeSubjectId) ?? SUBJECTS[0];

  const getSubjectStats = (subjectId: SubjectId) => {
    const subject = SUBJECTS.find((s) => s.id === subjectId)!;
    const total = subject.chapters.length;
    const done = subject.chapters.filter((ch) => completedChapters[ch.id]).length;
    const percent = total === 0 ? 0 : Math.round((done / total) * 100);
    const isCompleted = total > 0 && done === total;
    const totalMarksCovered = subject.chapters
      .filter((ch) => completedChapters[ch.id])
      .reduce((acc, ch) => acc + ch.marksWeightage, 0);
    const totalMarks = subject.chapters.reduce(
      (acc, ch) => acc + ch.marksWeightage,
      0,
    );
    return {total, done, percent, isCompleted, totalMarksCovered, totalMarks};
  };

  const activeStats = getSubjectStats(activeSubject.id);

  const filteredChapters = activeSubject.chapters.filter((ch) => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      ch.title.toLowerCase().includes(q) ||
      ch.unit.toLowerCase().includes(q) ||
      ch.number.includes(q)
    );
  });

  const totalAllChapters = SUBJECTS.reduce((sum, s) => sum + s.chapters.length, 0);
  const doneAllChapters = SUBJECTS.reduce(
    (sum, s) => sum + s.chapters.filter((ch) => completedChapters[ch.id]).length,
    0,
  );
  const overallPercent = Math.round((doneAllChapters / totalAllChapters) * 100);
  const completedSubjectsCount = SUBJECTS.filter(
    (s) => getSubjectStats(s.id).isCompleted,
  ).length;

  const activeStudyBundle = useMemo(
    () => (studyDrawerChapter ? getChapterStudyBundle(studyDrawerChapter.id) : undefined),
    [studyDrawerChapter],
  );

  const activeBundleDerivations = useMemo(
    () => getBundleDerivations(activeStudyBundle),
    [activeStudyBundle],
  );

  const activeBundleFormulaCount = useMemo(
    () => getBundleFormulaCount(activeStudyBundle),
    [activeStudyBundle],
  );

  const subjectSheetEntries = useMemo(
    () =>
      activeSubject.chapters
        .filter((ch) => sheetChapterFilter === 'all' || ch.id === sheetChapterFilter)
        .map((chapter) => ({
          chapter,
          bundle: getChapterStudyBundle(chapter.id),
        })),
    [activeSubject, sheetChapterFilter],
  );

  const activeChapterQuestions = useMemo(
    () =>
      studyDrawerChapter
        ? getQuestionsForChapter(activeSubject.id, studyDrawerChapter.id)
        : [],
    [activeSubject.id, studyDrawerChapter],
  );

  const pastAttemptsForSubject = useMemo(
    () =>
      loadExamAttemptsForStudent(activeProfileId).filter(
        (att) => att.subjectId === activeSubject.id,
      ),
    [activeProfileId, activeSubject.id],
  );

  const handleExplicitStudyStatusChange = (
    chapterId: string,
    status: ChapterStudyStatus,
  ) => {
    const updated = setChapterStudyStatus(activeProfileId, chapterId, status);
    setStudyStatusMap(updated);
  };

  return (
    <section aria-labelledby="tracker-heading" className="space-y-8">
      {/* Header & Overall PCMB Progress Summary */}
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-8 apple-surface">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 text-xs font-mono font-medium tracking-[0.12em] uppercase text-q12-accent">
              <span className="w-5 h-px bg-q12-accent shrink-0" aria-hidden="true" />
              <span>CBSE Class 12 Syllabus · Study Library, Diagrams &amp; Chapter Matrix</span>
            </div>
            <h1
              id="tracker-heading"
              className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink"
              style={{fontFamily: 'var(--font-display)'}}
            >
              <KineticScrambleText text="PCMB Subject" accentTail="Tracker." intervalMs={11000} />
            </h1>
            <p className="mt-2 text-sm sm:text-base text-q12-secondary max-w-[65ch]">
              Check off completed chapters, inspect dedicated NCERT Formula, Derivation,
              Reaction, Genetics &amp; Method sheets anytime (without auto-completing
              chapters), and review past attempts directly per chapter.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 sm:gap-8 pt-4 lg:pt-0 border-t lg:border-t-0 border-q12-border">
            <div>
              <p className="text-xs text-q12-muted">Overall PCMB</p>
              <p className="mt-1 text-2xl font-semibold text-q12-accent font-mono tabular-nums">
                <AnimatedNumber value={overallPercent} suffix="%" />
              </p>
            </div>
            <div>
              <p className="text-xs text-q12-muted">Chapters Done</p>
              <p className="mt-1 text-2xl font-semibold text-q12-ink font-mono tabular-nums">
                <AnimatedNumber value={doneAllChapters} />/{totalAllChapters}
              </p>
            </div>
            <div>
              <p className="text-xs text-q12-muted">Subjects Completed</p>
              <p className="mt-1 text-2xl font-semibold text-q12-ink font-mono tabular-nums">
                <AnimatedNumber value={completedSubjectsCount} />/4
              </p>
            </div>
          </div>
        </div>

        {/* 4 Subject Progress Cards */}
        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {SUBJECTS.map((subject, idx) => {
            const stats = getSubjectStats(subject.id);
            const isSelected = subject.id === activeSubjectId;
            return (
              <motion.button
                key={subject.id}
                type="button"
                initial={{opacity: 0, y: 16}}
                whileInView={{opacity: 1, y: 0}}
                viewport={{once: true, amount: 0.08}}
                whileHover={{y: -3}}
                whileTap={{scale: 0.98}}
                transition={{
                  duration: 0.38,
                  delay: idx * 0.05,
                  ease: APPLE_EASE,
                  y: APPLE_SPRING,
                }}
                onClick={() => {
                  setActiveSubjectId(subject.id);
                  setSearchQuery('');
                  onSelectSubject?.(subject.id);
                }}
                aria-pressed={isSelected}
                className={`relative text-left p-4 q12-card-radius border transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent ${
                  isSelected
                    ? 'bg-q12-accent-soft border-q12-accent '
                    : 'bg-q12-subtle border-q12-border hover:border-q12-accent/50'
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="tracker-active-subject-accent"
                    transition={APPLE_SPRING}
                    className="absolute inset-x-4 top-0 h-[2.5px] rounded-b-full bg-q12-accent"
                  />
                )}
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="text-base font-semibold text-q12-ink"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    {subject.name}
                  </span>
                  <AnimatePresence mode="popLayout" initial={false}>
                    {stats.isCompleted ? (
                      <motion.span
                        key={`${subject.id}-completed`}
                        initial={{opacity: 0, scale: 0.85, y: 4, filter: 'blur(2px)'}}
                        animate={{opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}}
                        exit={{opacity: 0, scale: 0.85, y: -4, filter: 'blur(2px)'}}
                        transition={{duration: 0.26, ease: APPLE_EASE}}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-q12-success"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>Completed</span>
                      </motion.span>
                    ) : (
                      <motion.span
                        key={`${subject.id}-progress`}
                        initial={{opacity: 0, scale: 0.85, y: 4, filter: 'blur(2px)'}}
                        animate={{opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}}
                        exit={{opacity: 0, scale: 0.85, y: -4, filter: 'blur(2px)'}}
                        transition={{duration: 0.26, ease: APPLE_EASE}}
                        className="text-xs font-mono text-q12-muted tabular-nums"
                      >
                        {stats.done}/{stats.total}
                      </motion.span>
                    )}
                  </AnimatePresence>
                </div>

                <p className="mt-1 text-xs text-q12-muted font-mono tabular-nums">
                  Code {subject.code} · {stats.percent}%
                </p>

                <div
                  className="mt-3 h-1.5 w-full bg-q12-border rounded-full overflow-hidden"
                  role="progressbar"
                  aria-valuenow={stats.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                  aria-label={`${subject.name} completion progress`}
                >
                  <motion.div
                    initial={false}
                    animate={{scaleX: stats.percent / 100}}
                    transition={{type: 'spring', stiffness: 125, damping: 21}}
                    className={`h-full w-full origin-left rounded-full ${
                      stats.isCompleted
                        ? 'bg-q12-success progress-shimmer'
                        : 'bg-q12-accent'
                    }`}
                  />
                </div>
              </motion.button>
            );
          })}
        </div>
      </div>

      {/* Subject Overview Plate & Progress Banner */}
      <div className="bg-q12-surface border border-q12-border q12-card-radius overflow-hidden apple-surface">
        <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch">
          <div className="lg:col-span-5 border-b lg:border-b-0 lg:border-r border-q12-border bg-q12-banner-bg">
            <HardwareArtwork
              subjectId={activeSubject.id}
              className="w-full aspect-[16/9] lg:h-full min-h-[220px]"
            />
          </div>

          <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-5">
            <div>
              <div className="flex flex-wrap items-center gap-2 text-xs text-q12-muted">
                <span>Subject Code {activeSubject.code}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {activeSubject.chapters.length} Chapters &amp; Study Libraries
                </span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  Theory {activeSubject.boardTheoryMarks}M + Practical{' '}
                  {activeSubject.practicalMarks}M
                </span>
                <span aria-hidden="true">·</span>
                <AnimatePresence mode="popLayout" initial={false}>
                  {activeStats.isCompleted ? (
                    <motion.span
                      key="section-completed"
                      initial={{opacity: 0, y: 3, filter: 'blur(2px)'}}
                      animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
                      exit={{opacity: 0, y: -3, filter: 'blur(2px)'}}
                      transition={{duration: 0.24, ease: APPLE_EASE}}
                      className="inline-flex items-center gap-1 font-semibold text-q12-success"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Section Completed</span>
                    </motion.span>
                  ) : (
                    <motion.span
                      key="section-in-progress"
                      initial={{opacity: 0, y: 3, filter: 'blur(2px)'}}
                      animate={{opacity: 1, y: 0, filter: 'blur(0px)'}}
                      exit={{opacity: 0, y: -3, filter: 'blur(2px)'}}
                      transition={{duration: 0.24, ease: APPLE_EASE}}
                    >
                      In Progress
                    </motion.span>
                  )}
                </AnimatePresence>
              </div>

              <h2
                className="mt-2.5 text-2xl font-semibold tracking-tight text-q12-ink"
                style={{fontFamily: 'var(--font-display)'}}
              >
                {activeSubject.name} Overview &amp; Study Library
              </h2>

              <div className="mt-4 max-w-xl">
                <div className="flex items-center justify-between text-xs font-medium mb-1.5">
                  <span className="text-q12-secondary">
                    {activeStats.isCompleted
                      ? `All ${activeStats.total} chapters completed`
                      : `${activeStats.done} of ${activeStats.total} chapters completed`}
                  </span>
                  <span
                    className={`font-mono tabular-nums font-semibold ${
                      activeStats.isCompleted
                        ? 'text-q12-success'
                        : 'text-q12-accent'
                    }`}
                  >
                    <AnimatedNumber value={activeStats.percent} suffix="%" />
                  </span>
                </div>
                <div className="h-2 w-full bg-q12-border rounded-full overflow-hidden">
                  <motion.div
                    initial={false}
                    animate={{scaleX: activeStats.percent / 100}}
                    transition={{type: 'spring', stiffness: 125, damping: 21}}
                    className={`h-full w-full origin-left rounded-full ${
                      activeStats.isCompleted
                        ? 'bg-q12-success progress-shimmer'
                        : 'bg-q12-accent'
                    }`}
                  />
                </div>
                <p className="mt-2 text-xs text-q12-muted font-mono tabular-nums">
                  Board Weightage Covered: {activeStats.totalMarksCovered} /{' '}
                  {activeStats.totalMarks} Marks · Past Subject Attempts:{' '}
                  {pastAttemptsForSubject.length}
                </p>
              </div>

              {/* Subject-Level 4 Done Boxes */}
              <div className="mt-5 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                {STUDY_STAGES.map((stage) => {
                  const stageDoneCount = activeSubject.chapters.filter((ch) =>
                    Boolean(chapterTasks[ch.id]?.[stage.key]),
                  ).length;
                  const allStageDone =
                    activeStats.total > 0 && stageDoneCount === activeStats.total;
                  const partialStageDone =
                    stageDoneCount > 0 && stageDoneCount < activeStats.total;

                  return (
                    <motion.button
                      key={stage.key}
                      type="button"
                      role="checkbox"
                      aria-checked={allStageDone}
                      whileTap={{scale: 0.96}}
                      transition={APPLE_SPRING}
                      onClick={() =>
                        onToggleSubjectStage(activeSubject.id, stage.key)
                      }
                      className={`flex flex-col justify-between gap-1.5 p-3 q12-card-radius border text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent ${
                        allStageDone
                          ? 'bg-q12-success-soft border-q12-success text-q12-success'
                          : 'bg-q12-subtle border-q12-border text-q12-ink hover:border-q12-accent/50'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2 w-full">
                        <span
                          aria-hidden="true"
                          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-all duration-300 ${
                            allStageDone
                              ? 'bg-q12-success border-q12-success text-q12-accent-ink'
                              : partialStageDone
                                ? 'border-q12-accent bg-q12-accent-soft'
                                : 'border-q12-border-strong bg-q12-surface'
                          }`}
                        >
                          <AnimatePresence mode="popLayout" initial={false}>
                            {allStageDone ? (
                              <motion.span
                                key="checked"
                                initial={{scale: 0.35, opacity: 0, rotate: -18}}
                                animate={{scale: 1, opacity: 1, rotate: 0}}
                                exit={{scale: 0.35, opacity: 0}}
                                transition={{duration: 0.22, ease: APPLE_EASE}}
                                className="inline-flex items-center justify-center"
                              >
                                <Check className="w-3 h-3 stroke-[2.5]" />
                              </motion.span>
                            ) : partialStageDone ? (
                              <motion.span
                                key="partial"
                                initial={{scaleX: 0.2, opacity: 0}}
                                animate={{scaleX: 1, opacity: 1}}
                                exit={{scaleX: 0.2, opacity: 0}}
                                transition={{duration: 0.18, ease: APPLE_EASE}}
                                className="w-2 h-0.5 bg-q12-accent rounded-xs"
                              />
                            ) : null}
                          </AnimatePresence>
                        </span>
                        <span className="text-[11px] font-mono tabular-nums text-q12-muted">
                          {stageDoneCount}/{activeStats.total}
                        </span>
                      </div>
                      <span className="text-xs font-medium">{stage.doneLabel}</span>
                    </motion.button>
                  );
                })}
              </div>
            </div>

            <AnimatePresence initial={false}>
              {activeStats.isCompleted && (
                <motion.div
                  key={`completed-banner-${activeSubject.id}`}
                  initial={{opacity: 0, height: 0, y: -6, filter: 'blur(4px)'}}
                  animate={{opacity: 1, height: 'auto', y: 0, filter: 'blur(0px)'}}
                  exit={{opacity: 0, height: 0, y: -6, filter: 'blur(4px)'}}
                  transition={{duration: 0.36, ease: APPLE_EASE}}
                  className="overflow-hidden"
                >
                  <div className="p-4 q12-card-radius bg-q12-success-soft border border-q12-success/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="w-5 h-5 text-q12-success shrink-0 mt-0.5"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-semibold text-q12-success">
                          {activeSubject.name} Progress Completed (100%)
                        </p>
                        <p className="text-xs text-q12-success/90 mt-0.5">
                          All {activeStats.total} chapters finished. Launch a timed OMR mock paper in Examination Hall.
                        </p>
                      </div>
                    </div>
                    <motion.button
                      type="button"
                      whileTap={{scale: 0.97}}
                      onClick={() => onEnterExamHallForSubject(activeSubject.id)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-q12-accent-ink bg-q12-success hover:opacity-90 q12-control-radius transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Attempt OMR Paper</span>
                      <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </motion.button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <p className="text-xs text-q12-muted">
                Click Study Library on any chapter for formula sheets, derivations, diagrams &amp; practice solutions
              </p>

              <div className="flex flex-wrap items-center gap-2">
                <motion.button
                  type="button"
                  whileTap={{scale: 0.97}}
                  onClick={() => {
                    setSheetChapterFilter('all');
                    setSheetFocusSection('all');
                    setShowSubjectSheetModal(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-success/45 bg-q12-success-soft text-q12-success hover:bg-q12-success hover:text-white transition-colors whitespace-nowrap"
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Formula, Derivation &amp; Diagram Sheet</span>
                </motion.button>
                {onOpenSubjectLab && (
                  <motion.button
                    type="button"
                    whileTap={{scale: 0.97}}
                    onClick={() => onOpenSubjectLab(activeSubject.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold q12-control-radius border border-q12-accent bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors whitespace-nowrap"
                  >
                    <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Interactive Lab ({activeSubject.chapters.length})</span>
                  </motion.button>
                )}
                {onOpenThreeLab && (
                  <motion.button
                    type="button"
                    whileTap={{scale: 0.97}}
                    onClick={() => onOpenThreeLab(activeSubject.id)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink transition-colors whitespace-nowrap"
                  >
                    <Box className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>3D Lab Model</span>
                  </motion.button>
                )}
                <motion.button
                  type="button"
                  whileTap={{scale: 0.97}}
                  onClick={() => onEnterExamHallForSubject(activeSubject.id)}
                  className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent/50 whitespace-nowrap"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Examination Hall</span>
                </motion.button>
                <AnimatePresence mode="popLayout" initial={false}>
                  {!activeStats.isCompleted ? (
                    <motion.button
                      key="mark-all-complete"
                      type="button"
                      layout
                      initial={{opacity: 0, scale: 0.82, y: 6, filter: 'blur(3px)'}}
                      animate={{opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}}
                      exit={{opacity: 0, scale: 0.82, y: -6, filter: 'blur(3px)'}}
                      whileTap={{scale: 0.97}}
                      transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
                      onClick={() => onMarkSubjectComplete(activeSubject.id)}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-q12-accent-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap shrink-0"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Mark All Complete</span>
                    </motion.button>
                  ) : (
                    <motion.button
                      key="reset-subject"
                      type="button"
                      layout
                      initial={{opacity: 0, scale: 0.82, y: 6, filter: 'blur(3px)'}}
                      animate={{opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}}
                      exit={{opacity: 0, scale: 0.82, y: -6, filter: 'blur(3px)'}}
                      whileTap={{scale: 0.97}}
                      transition={{duration: 0.3, ease: [0.22, 1, 0.36, 1]}}
                      disabled={isDustResetting}
                      onClick={async () => {
                        if (isDustResetting) return;
                        await triggerDustDisintegration(checklistCardRef.current, {
                          durationMs: 740,
                          direction: 'left-to-right',
                          targetCells: 1350,
                          onCaptured: () => {
                            setIsDustResetting(true);
                            onResetSubject(activeSubject.id);
                          },
                        });
                        setIsDustResetting(false);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-q12-secondary bg-q12-subtle border border-q12-border hover:text-q12-ink disabled:opacity-60 q12-control-radius transition-colors whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Reset Subject</span>
                    </motion.button>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter Checklist Card */}
      <motion.div
        ref={checklistCardRef}
        initial={false}
        animate={
          isDustResetting
            ? {opacity: 0, scale: 0.985, y: 10, filter: 'blur(4px)'}
            : {opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}
        }
        transition={
          isDustResetting
            ? {duration: 0.01}
            : {duration: 0.42, ease: [0.22, 1, 0.36, 1]}
        }
        style={{visibility: isDustResetting ? 'hidden' : 'visible'}}
        className={`bg-q12-surface border border-q12-border q12-card-radius overflow-hidden apple-surface ${
          isDustResetting ? 'pointer-events-none' : ''
        }`}
      >
        <div className="px-6 py-5 border-b border-q12-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h2
              className="text-xl sm:text-2xl font-semibold tracking-tight text-q12-ink"
              style={{fontFamily: 'var(--font-display)'}}
            >
              {activeSubject.name} Chapter Checklist &amp; Study Sheets
            </h2>
            <p className="mt-1 text-xs text-q12-muted">
              {activeSubject.chapters.length} NCERT chapters · Opening study sheets never marks a chapter complete automatically
            </p>
          </div>

          <div className="relative w-full sm:w-72">
            <Search
              className="w-4 h-4 text-q12-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={`Search ${activeSubject.name} chapters or units...`}
              aria-label={`Search ${activeSubject.name} chapters`}
              className="w-full pl-9 pr-3.5 py-2 text-sm bg-q12-subtle border border-q12-border q12-control-radius text-q12-ink placeholder:text-q12-muted focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-q12-accent"
            />
          </div>
        </div>

        {filteredChapters.length === 0 ? (
          <div className="p-10 text-center">
            <p className="text-sm font-medium text-q12-ink">
              No chapters match &ldquo;{searchQuery}&rdquo;
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="mt-3 px-4 py-2 text-xs font-medium text-q12-accent hover:underline"
            >
              Clear Search
            </button>
          </div>
        ) : (
          <div className="divide-y divide-q12-border">
            {filteredChapters.map((chapter) => {
              const isDone = Boolean(completedChapters[chapter.id]);
              const explicitStudyStatus: ChapterStudyStatus =
                studyStatusMap[chapter.id] ?? (isDone ? 'Completed' : 'Not Started');
              const bundle = getChapterStudyBundle(chapter.id);
              const chapterQCount = getQuestionsForChapter(
                activeSubject.id,
                chapter.id,
              ).length;

              return (
                <motion.div
                  key={chapter.id}
                  initial={{opacity: 0, y: 12}}
                  whileInView={{opacity: 1, y: 0}}
                  viewport={{once: true, amount: 0.04}}
                  transition={{duration: 0.28, ease: APPLE_EASE}}
                  className={`flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 sm:px-6 py-4 transition-colors duration-300 ${
                    isDone
                      ? 'bg-q12-subtle/75'
                      : 'bg-q12-surface hover:bg-q12-subtle/60'
                  }`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-4 flex-1 min-w-0">
                    <button
                      type="button"
                      onClick={() => setPreviewChapter(chapter)}
                      aria-label={`Inspect illustration for Chapter ${chapter.number}: ${chapter.title}`}
                      className="group relative w-full sm:w-44 aspect-[16/9] q12-card-radius overflow-hidden border border-q12-border bg-q12-subtle shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
                    >
                      <ChapterIllustration chapterId={chapter.id} />
                      <span
                        aria-hidden="true"
                        className="absolute bottom-1.5 right-1.5 inline-flex items-center justify-center w-6 h-6 q12-control-radius bg-q12-surface/90 border border-q12-border text-q12-secondary opacity-75 group-hover:opacity-100 transition-opacity"
                      >
                        <Maximize2 className="w-3 h-3" />
                      </span>
                    </button>

                    <div className="flex-1 min-w-0">
                      <button
                        type="button"
                        onClick={() => onToggleChapter(chapter.id)}
                        aria-pressed={isDone}
                        className="flex items-start sm:items-center gap-3.5 text-left w-full min-w-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
                      >
                        <span className="mt-0.5 sm:mt-0 shrink-0 inline-flex items-center justify-center w-5 h-5">
                          <AnimatePresence mode="popLayout" initial={false}>
                            {isDone ? (
                              <motion.span
                                key="ch-done"
                                initial={{scale: 0.45, opacity: 0, rotate: -15}}
                                animate={{scale: 1, opacity: 1, rotate: 0}}
                                exit={{scale: 0.45, opacity: 0}}
                                transition={{duration: 0.24, ease: APPLE_EASE}}
                                className="inline-flex"
                              >
                                <CheckCircle2
                                  className="w-5 h-5 text-q12-success"
                                  aria-hidden="true"
                                />
                              </motion.span>
                            ) : (
                              <motion.span
                                key="ch-open"
                                initial={{scale: 0.65, opacity: 0}}
                                animate={{scale: 1, opacity: 1}}
                                exit={{scale: 0.65, opacity: 0}}
                                transition={{duration: 0.2, ease: APPLE_EASE}}
                                className="inline-flex"
                              >
                                <Circle
                                  className="w-5 h-5 text-q12-muted"
                                  aria-hidden="true"
                                />
                              </motion.span>
                            )}
                          </AnimatePresence>
                        </span>

                        <div className="min-w-0">
                          <p
                            className={`text-sm sm:text-base font-medium transition-colors duration-300 ${
                              isDone
                                ? 'text-q12-muted line-through'
                                : 'text-q12-ink'
                            }`}
                          >
                            <span className="font-mono text-xs text-q12-accent mr-2.5 tabular-nums">
                              Ch {chapter.number}
                            </span>
                            {chapter.title}
                          </p>
                          <p className="mt-0.5 text-xs text-q12-muted">
                            {chapter.unit}
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono tabular-nums">
                              ~{chapter.marksWeightage} Marks
                            </span>
                            <span aria-hidden="true"> · </span>
                            <span className="font-mono tabular-nums">
                              {chapterQCount} Verified Qs
                            </span>
                          </p>
                        </div>
                      </button>

                      {/* 4 Stage Checkboxes */}
                      <div className="mt-3 sm:pl-8.5 grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                        {STUDY_STAGES.map((stage) => {
                          const stageDone = Boolean(chapterTasks[chapter.id]?.[stage.key]);
                          return (
                            <motion.button
                              key={stage.key}
                              type="button"
                              role="checkbox"
                              aria-checked={stageDone}
                              whileTap={{scale: 0.94}}
                              transition={APPLE_SPRING}
                              onClick={() => onToggleChapterTask(chapter.id, stage.key)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 q12-control-radius border text-xs font-medium transition-all duration-300 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent ${
                                stageDone
                                  ? 'bg-q12-success-soft border-q12-success text-q12-success'
                                  : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-accent/50'
                              }`}
                            >
                              <span
                                aria-hidden="true"
                                className={`w-3.5 h-3.5 rounded-[3px] border flex items-center justify-center shrink-0 transition-all duration-300 ${
                                  stageDone
                                    ? 'bg-q12-success border-q12-success text-q12-accent-ink'
                                    : 'border-q12-border-strong bg-q12-surface'
                                }`}
                              >
                                <AnimatePresence initial={false}>
                                  {stageDone && (
                                    <motion.span
                                      key="stage-check"
                                      initial={{scale: 0.3, opacity: 0}}
                                      animate={{scale: 1, opacity: 1}}
                                      exit={{scale: 0.3, opacity: 0}}
                                      transition={{duration: 0.2, ease: APPLE_EASE}}
                                      className="inline-flex items-center justify-center"
                                    >
                                      <Check className="w-2.5 h-2.5 stroke-[2.75]" />
                                    </motion.span>
                                  )}
                                </AnimatePresence>
                              </span>
                              <span>{stage.doneLabel}</span>
                            </motion.button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* Right Actions: Interactive Lab + Study Library Drawer + Explicit Study Status + Done Toggle */}
                  <div className="flex flex-wrap items-center justify-between lg:justify-end gap-2.5 shrink-0">
                    {onOpenInteractiveLab && (
                      <button
                        type="button"
                        onClick={() => onOpenInteractiveLab(chapter.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-success/45 bg-q12-success-soft text-q12-success hover:bg-q12-success hover:text-white transition-colors whitespace-nowrap"
                      >
                        <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Interactive Lab</span>
                      </button>
                    )}
                    {bundle && (
                      <button
                        type="button"
                        onClick={() => {
                          setStudyDrawerChapter(chapter);
                          setDrawerTab('formulas');
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink transition-colors whitespace-nowrap"
                      >
                        <BookOpen className="w-3.5 h-3.5" />
                        <span>Study Sheets &amp; Diagrams</span>
                      </button>
                    )}

                    <select
                      value={explicitStudyStatus}
                      aria-label={`Study status for ${chapter.title}`}
                      onChange={(e) =>
                        handleExplicitStudyStatusChange(
                          chapter.id,
                          e.target.value as ChapterStudyStatus,
                        )
                      }
                      className="px-2.5 py-1.5 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
                    >
                      {CHAPTER_STUDY_STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt}>
                          {opt}
                        </option>
                      ))}
                    </select>

                    <motion.button
                      type="button"
                      whileTap={{scale: 0.95}}
                      onClick={() => onToggleChapter(chapter.id)}
                      className={`px-3 py-1.5 text-xs font-semibold q12-control-radius border transition-all duration-300 whitespace-nowrap shrink-0 ${
                        isDone
                          ? 'bg-q12-surface border-q12-border text-q12-secondary hover:text-q12-ink'
                          : 'bg-q12-btn border-q12-btn text-q12-btn-ink hover:bg-q12-btn-hover'
                      }`}
                    >
                      {isDone ? 'Undo' : 'Mark Done'}
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </motion.div>

      {/* Chapter Study Sheets, Derivations, Diagrams & Practice Drawer Modal */}
      <AnimatePresence>
        {studyDrawerChapter && activeStudyBundle && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-q12-overlay backdrop-blur-xs p-3 sm:p-6 overflow-y-auto"
            onClick={() => setStudyDrawerChapter(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="study-drawer-title"
          >
            <motion.div
              initial={{opacity: 0, y: 14, scale: 0.98}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 10, scale: 0.98}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[90vh] flex flex-col bg-q12-surface border border-q12-border q12-card-radius shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4 border-b border-q12-border bg-q12-subtle flex items-start justify-between gap-4 shrink-0">
                <div>
                  <p className="text-xs font-mono text-q12-accent">
                    {activeSubject.name} · Ch {studyDrawerChapter.number} · {studyDrawerChapter.unit}
                  </p>
                  <h2
                    id="study-drawer-title"
                    className="mt-0.5 text-lg font-semibold text-q12-ink"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    {studyDrawerChapter.title} — Study Reference Sheets
                  </h2>
                  <p className="mt-1 text-xs text-q12-secondary">
                    Dedicated formula sheets, complete derivations, and diagrams (Study Notes, not a question paper · Status: {studyStatusMap[studyDrawerChapter.id] ?? (completedChapters[studyDrawerChapter.id] ? 'Completed' : 'Not Started')}).
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {onOpenInteractiveLab && (
                    <button
                      type="button"
                      onClick={() => {
                        const chId = studyDrawerChapter.id;
                        setStudyDrawerChapter(null);
                        onOpenInteractiveLab(chId);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold q12-control-radius bg-q12-success hover:opacity-90 text-q12-accent-ink transition-colors whitespace-nowrap"
                    >
                      <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Launch Interactive Lab</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setStudyDrawerChapter(null)}
                    aria-label="Close Study Library"
                    className="p-2 q12-control-radius text-q12-secondary hover:text-q12-ink hover:bg-q12-elevated"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              <div className="px-6 py-3 border-b border-q12-border flex flex-wrap gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setDrawerTab('formulas')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border whitespace-nowrap ${
                    drawerTab === 'formulas'
                      ? 'bg-q12-accent text-q12-accent-ink border-q12-accent'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary'
                  }`}
                >
                  <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Formula Sheet ({activeBundleFormulaCount})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('derivations')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border whitespace-nowrap ${
                    drawerTab === 'derivations'
                      ? 'bg-q12-accent text-q12-accent-ink border-q12-accent'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary'
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Derivation Sheet ({activeBundleDerivations.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('diagrams')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border whitespace-nowrap ${
                    drawerTab === 'diagrams'
                      ? 'bg-q12-accent text-q12-accent-ink border-q12-accent'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary'
                  }`}
                >
                  <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Diagrams &amp; Graphs ({activeStudyBundle.diagramIds.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDrawerTab('questions')}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border whitespace-nowrap ${
                    drawerTab === 'questions'
                      ? 'bg-q12-accent text-q12-accent-ink border-q12-accent'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Practice Qs ({activeChapterQuestions.length})</span>
                </button>
              </div>

              <div className="p-6 overflow-y-auto space-y-5 text-xs sm:text-sm">
                {drawerTab === 'formulas' && (
                  <div className="space-y-4">
                    <div className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-q12-success">
                        Formula &amp; Concept Reference Sheet · Study Revision
                      </p>
                      <p className="mt-1 text-xs sm:text-sm text-q12-secondary leading-relaxed">
                        {activeStudyBundle.summary}
                      </p>
                    </div>

                    {activeStudyBundle.physicsFormulas?.map((pf) => (
                      <div
                        key={pf.id}
                        className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5"
                      >
                        <h3 className="font-semibold text-q12-ink">
                          {pf.title}
                        </h3>
                        <p className="font-mono text-xs p-2.5 q12-control-radius bg-q12-surface border border-q12-border text-q12-accent">
                          {pf.equation}
                        </p>
                        {pf.symbols.length > 0 && (
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-q12-secondary">
                            {pf.symbols.map((su, idx) => (
                              <div key={idx} className="font-mono">
                                <span className="font-semibold text-q12-ink">
                                  {su.symbol}:
                                </span>{' '}
                                {su.meaning} ({su.siUnit})
                              </div>
                            ))}
                          </div>
                        )}
                        <p className="text-xs text-q12-secondary">
                          <strong>Applicability:</strong> {pf.applicability} ·{' '}
                          {pf.shortExplanation}
                        </p>
                        {pf.diagramRefId && <ExamDiagram diagramId={pf.diagramRefId} />}
                        <p className="text-xs text-q12-ink">
                          <strong>Worked Example:</strong> {pf.workedExample}
                        </p>
                        <p className="text-xs text-q12-amber">
                          <strong>Common Mistakes:</strong> {pf.commonMistakes.join(' · ')}
                        </p>
                      </div>
                    ))}

                    {activeStudyBundle.chemistryItems?.map((ci) => (
                      <div
                        key={ci.id}
                        className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h3 className="font-semibold text-q12-ink">
                            {ci.title}
                          </h3>
                          <span className="text-[11px] font-mono text-q12-muted">
                            {ci.kind.replace(/-/g, ' ')}
                          </span>
                        </div>
                        <p className="font-mono text-xs p-2.5 q12-control-radius bg-q12-surface border border-q12-border text-q12-accent">
                          {ci.equationOrReaction}
                        </p>
                        <p className="text-xs text-q12-secondary">
                          <strong>Conditions / Reagents:</strong> {ci.conditionsOrUnits} ·{' '}
                          {ci.reagentsOrSymbols.join(', ')}
                        </p>
                        {ci.mechanismOrSteps.length > 0 && (
                          <ol className="list-decimal list-inside space-y-1 text-xs text-q12-secondary">
                            {ci.mechanismOrSteps.map((step, idx) => (
                              <li key={idx}>{step}</li>
                            ))}
                          </ol>
                        )}
                        <p className="text-xs text-q12-ink">
                          <strong>Outcome &amp; Example:</strong> {ci.productOrOutcome} —{' '}
                          {ci.workedExample}
                        </p>
                        {ci.exceptionsOrTrends.length > 0 && (
                          <p className="text-xs text-q12-success">
                            <strong>Trends &amp; Exceptions:</strong>{' '}
                            {ci.exceptionsOrTrends.join(' · ')}
                          </p>
                        )}
                        {ci.diagramRefId && <ExamDiagram diagramId={ci.diagramRefId} />}
                        <p className="text-xs text-q12-amber">
                          <strong>Mistakes to Avoid:</strong> {ci.commonMistakes.join(' · ')}
                        </p>
                      </div>
                    ))}

                    {activeStudyBundle.biologyItems?.map((bi) => (
                      <div
                        key={bi.id}
                        className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5"
                      >
                        <h3 className="font-semibold text-q12-ink">
                          {bi.title}
                        </h3>
                        <p className="text-xs text-q12-ink">
                          {bi.coreStatementOrLaw}
                        </p>
                        <ol className="list-decimal list-inside space-y-1 text-xs text-q12-secondary">
                          {bi.structuredStepsOrLabels.map((st, idx) => (
                            <li key={idx}>{st}</li>
                          ))}
                        </ol>
                        {bi.quantitativeFormulaOrCross && (
                          <p className="font-mono text-xs p-2.5 q12-control-radius bg-q12-surface border border-q12-border text-q12-accent">
                            {bi.quantitativeFormulaOrCross}
                          </p>
                        )}
                        {bi.importantComparisonsOrExceptions.length > 0 && (
                          <p className="text-xs text-q12-success">
                            <strong>NCERT Key Comparisons:</strong>{' '}
                            {bi.importantComparisonsOrExceptions.join(' · ')}
                          </p>
                        )}
                        {bi.workedExample && (
                          <p className="text-xs text-q12-ink">
                            <strong>Worked Illustration:</strong> {bi.workedExample}
                          </p>
                        )}
                        {bi.diagramRefId && <ExamDiagram diagramId={bi.diagramRefId} />}
                        <p className="text-xs text-q12-amber">
                          <strong>Common Mistakes:</strong> {bi.commonMistakes.join(' · ')}
                        </p>
                      </div>
                    ))}

                    {activeStudyBundle.mathsFormulas?.map((mf) => (
                      <div
                        key={mf.id}
                        className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5"
                      >
                        <h3 className="font-semibold text-q12-ink">
                          {mf.title}
                        </h3>
                        <p className="font-mono text-xs p-2.5 q12-control-radius bg-q12-surface border border-q12-border text-q12-accent">
                          {mf.expression}
                        </p>
                        <p className="text-xs text-q12-secondary">
                          <strong>Domain &amp; Conditions:</strong> {mf.domainAndConditions} ·{' '}
                          {mf.workedExample}
                        </p>
                        {mf.commonMistakes.length > 0 && (
                          <p className="text-xs text-q12-amber">
                            <strong>Common Mistakes:</strong> {mf.commonMistakes.join(' · ')}
                          </p>
                        )}
                      </div>
                    ))}

                    {activeStudyBundle.mathsMethods?.map((mm) => (
                      <div
                        key={mm.id}
                        className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5"
                      >
                        <h3 className="font-semibold text-q12-ink">
                          Standard Method: {mm.questionTypeTitle}
                        </h3>
                        <p className="font-mono text-xs p-2.5 q12-control-radius bg-q12-surface border border-q12-border text-q12-accent">
                          Standard Form: {mm.standardForm}
                        </p>
                        <ol className="list-decimal list-inside space-y-1 text-xs text-q12-ink">
                          {mm.stepByStepMethod.map((st, idx) => (
                            <li key={idx}>{st}</li>
                          ))}
                        </ol>
                        {mm.diagramRefId && <ExamDiagram diagramId={mm.diagramRefId} />}
                        <p className="text-xs text-q12-success">
                          <strong>Solved Illustration:</strong> {mm.solvedExample}
                        </p>
                        {mm.commonMistakes.length > 0 && (
                          <p className="text-xs text-q12-amber">
                            <strong>Common Mistakes:</strong> {mm.commonMistakes.join(' · ')}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {drawerTab === 'derivations' && (
                  <div className="space-y-4">
                    <div className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle">
                      <p className="text-[11px] font-mono uppercase tracking-wider text-q12-accent">
                        Step-by-Step Derivation Sheet · Not a Question Paper
                      </p>
                      <p className="mt-1 text-xs text-q12-secondary">
                        Complete worked textbook derivations with given geometry/setup, physical/mathematical principles, intermediate steps, boxed final result, special cases, and graph interpretation.
                      </p>
                    </div>

                    {activeBundleDerivations.length > 0 ? (
                      activeBundleDerivations.map((deriv, dIdx) => (
                        <article
                          key={deriv.id}
                          className="p-4 sm:p-5 q12-card-radius border border-q12-border bg-q12-subtle space-y-3"
                        >
                          <div className="flex flex-wrap items-start justify-between gap-2">
                            <h3 className="text-sm sm:text-base font-semibold text-q12-ink">
                              {dIdx + 1}. {deriv.title}
                            </h3>
                            <span className="px-2 py-0.5 text-[11px] font-mono q12-control-radius border border-q12-accent/35 bg-q12-accent-soft text-q12-accent tabular-nums whitespace-nowrap">
                              {deriv.typicalBoardMarks}
                            </span>
                          </div>

                          <p className="text-xs text-q12-secondary">
                            <strong className="text-q12-ink">
                              Objective:
                            </strong>{' '}
                            {deriv.conceptObjective}
                          </p>

                          <div className="p-3 q12-control-radius bg-q12-surface border border-q12-border space-y-1.5 text-xs">
                            <p className="text-q12-ink">
                              <strong>Setup &amp; Configuration:</strong> {deriv.givenSetup}
                            </p>
                            {deriv.assumptionsAndConditions.length > 0 && (
                              <p className="text-q12-secondary">
                                <strong>Assumptions &amp; Conditions:</strong>{' '}
                                {deriv.assumptionsAndConditions.join(' · ')}
                              </p>
                            )}
                            {deriv.physicalPrinciplesUsed.length > 0 && (
                              <p className="text-q12-secondary">
                                <strong>Principles Used:</strong>{' '}
                                {deriv.physicalPrinciplesUsed.join(' · ')}
                              </p>
                            )}
                          </div>

                          {deriv.diagramRefId && (
                            <div>
                              <ExamDiagram diagramId={deriv.diagramRefId} />
                            </div>
                          )}

                          <div>
                            <p className="text-xs font-semibold text-q12-ink mb-1.5">
                              Complete Derivation Steps:
                            </p>
                            <ol className="list-decimal list-inside space-y-1.5 text-xs text-q12-ink leading-relaxed">
                              {deriv.stepByStepSteps.map((st, idx) => (
                                <li key={idx}>{st}</li>
                              ))}
                            </ol>
                          </div>

                          {deriv.intermediateResults.length > 0 && (
                            <p className="text-xs text-q12-secondary">
                              <strong>Key Intermediate Results:</strong>{' '}
                              {deriv.intermediateResults.join(' | ')}
                            </p>
                          )}

                          <div className="p-3 q12-control-radius bg-q12-success-soft border border-q12-success/40">
                            <p className="text-[11px] font-mono uppercase tracking-wider text-q12-success">
                              Final Boxed Result
                            </p>
                            <p className="mt-1 font-mono text-xs sm:text-sm font-semibold text-q12-success">
                              {deriv.finalFormulaWithUnits}
                            </p>
                          </div>

                          {deriv.specialCases.length > 0 && (
                            <p className="text-xs text-q12-secondary">
                              <strong>Special Cases:</strong> {deriv.specialCases.join(' · ')}
                            </p>
                          )}

                          {deriv.physicalMeaningAndGraph && (
                            <p className="text-xs text-q12-ink">
                              <strong>Graph &amp; Physical Meaning:</strong>{' '}
                              {deriv.physicalMeaningAndGraph}
                            </p>
                          )}

                          {deriv.commonMistakes.length > 0 && (
                            <p className="text-xs text-q12-amber">
                              <strong>Common Pitfalls:</strong> {deriv.commonMistakes.join(' · ')}
                            </p>
                          )}
                        </article>
                      ))
                    ) : (
                      <div className="p-5 q12-card-radius border border-q12-border bg-q12-subtle space-y-3">
                        <p className="text-sm font-semibold text-q12-ink">
                          Conceptual, Diagrammatic &amp; Reaction-Focused Chapter
                        </p>
                        <p className="text-xs text-q12-secondary leading-relaxed">
                          In NCERT Class 12 {activeSubject.name}, this chapter emphasises pathways, labelled biological/chemical structures, reaction mechanisms, and graphical interpretation rather than algebraic derivations. Use the Formula Sheet and Diagrams &amp; Graphs tabs above for complete revision.
                        </p>
                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={() => setDrawerTab('formulas')}
                            className="px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent"
                          >
                            Open Formula &amp; Pathway Sheet
                          </button>
                          <button
                            type="button"
                            onClick={() => setDrawerTab('diagrams')}
                            className="px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-success/40 bg-q12-success-soft text-q12-success"
                          >
                            Open Diagrams &amp; Graphs ({activeStudyBundle.diagramIds.length})
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {drawerTab === 'diagrams' && (
                  <div className="space-y-4">
                    <div className="p-3 q12-card-radius border border-q12-border bg-q12-subtle aspect-[16/9]">
                      <ChapterIllustration chapterId={studyDrawerChapter.id} className="p-4" />
                    </div>
                    {activeStudyBundle.diagramIds.map((dId) => {
                      const diagMeta = getDiagramMetadata(dId);
                      return (
                        <div
                          key={dId}
                          className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2"
                        >
                          {diagMeta && (
                            <h3 className="text-xs sm:text-sm font-semibold text-q12-ink">
                              {diagMeta.title}
                            </h3>
                          )}
                          <ExamDiagram diagramId={dId} />
                        </div>
                      );
                    })}
                  </div>
                )}

                {drawerTab === 'questions' && (
                  <div className="space-y-3">
                    {activeChapterQuestions.map((q, idx) => {
                      const revealed = Boolean(showSolutionMap[q.id]);
                      return (
                        <div
                          key={q.id}
                          className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2"
                        >
                          <div className="flex items-center justify-between gap-2 text-xs font-mono text-q12-muted">
                            <span>
                              Q{idx + 1} · {q.topic} · {q.difficulty} · {q.questionType}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                setShowSolutionMap((prev) => ({
                                  ...prev,
                                  [q.id]: !prev[q.id],
                                }))
                              }
                              className="text-xs font-semibold text-q12-accent hover:underline"
                            >
                              {revealed ? 'Hide Marking Solution' : 'View Marking Solution'}
                            </button>
                          </div>
                          <p className="font-medium text-q12-ink">
                            {q.prompt}
                          </p>
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-q12-secondary">
                            {q.options.map((opt, oIdx) => (
                              <div key={oIdx}>
                                <strong>({String.fromCharCode(65 + oIdx)})</strong> {opt}
                              </div>
                            ))}
                          </div>
                          {revealed && (
                            <div className="p-3 q12-control-radius bg-q12-success-soft border border-q12-success/40 text-xs space-y-1">
                              <p className="font-semibold text-q12-success">
                                Key: ({String.fromCharCode(65 + q.correctIndex)}) ·{' '}
                                {q.subjectiveSolution.finalResult}
                              </p>
                              <p className="text-q12-ink">
                                {q.subjectiveSolution.formulaOrPrinciple} —{' '}
                                {q.subjectiveSolution.keyReason}
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Complete Subject Formula, Derivation & Diagram Reference Sheet Modal */}
      <AnimatePresence>
        {showSubjectSheetModal && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-q12-overlay backdrop-blur-xs p-2 sm:p-6 overflow-y-auto"
            onClick={() => setShowSubjectSheetModal(false)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="subject-sheet-modal-title"
          >
            <motion.div
              initial={{opacity: 0, y: 14, scale: 0.98}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 10, scale: 0.98}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-5xl max-h-[92vh] flex flex-col bg-q12-surface border border-q12-border q12-card-radius shadow-2xl overflow-hidden"
            >
              <div className="px-6 py-4.5 border-b border-q12-border bg-q12-subtle flex flex-wrap items-start justify-between gap-4 shrink-0">
                <div>
                  <p className="text-xs font-mono text-q12-success">
                    {activeSubject.name} (Code {activeSubject.code}) · Study Reference Sheet (Not a Question Paper)
                  </p>
                  <h2
                    id="subject-sheet-modal-title"
                    className="mt-0.5 text-lg sm:text-xl font-bold text-q12-ink"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    {activeSubject.name} Complete Formula, Derivation &amp; Diagram Sheet
                  </h2>
                  <p className="mt-1 text-xs text-q12-secondary">
                    All {activeSubject.chapters.length} NCERT chapters organised by formulas, step-by-step derivations, and labelled diagrams &amp; graphs.
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => window.print()}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:border-q12-accent whitespace-nowrap transition-colors"
                  >
                    <Printer className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Print / Save PDF</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowSubjectSheetModal(false)}
                    aria-label="Close Full Subject Formula and Derivation Sheet"
                    className="p-2 q12-control-radius text-q12-muted hover:text-q12-ink hover:bg-q12-elevated transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Filter Toolbar */}
              <div className="px-6 py-3 border-b border-q12-border bg-q12-surface flex flex-wrap items-center justify-between gap-3 shrink-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  {(
                    [
                      {id: 'all', label: 'All Sections'},
                      {id: 'formulas', label: 'Formulas & Laws'},
                      {id: 'derivations', label: 'Derivations'},
                      {id: 'diagrams', label: 'Diagrams & Graphs'},
                    ] as const
                  ).map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setSheetFocusSection(item.id)}
                      className={`px-3 py-1.5 text-xs font-semibold q12-control-radius border whitespace-nowrap transition-colors ${
                        sheetFocusSection === item.id
                          ? 'bg-q12-accent text-q12-accent-ink border-q12-accent shadow-xs'
                          : 'bg-q12-subtle border-q12-border text-q12-secondary hover:text-q12-ink'
                      }`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>

                <select
                  value={sheetChapterFilter}
                  aria-label="Filter sheet by chapter"
                  onChange={(e) => setSheetChapterFilter(e.target.value)}
                  className="px-3 py-1.5 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink max-w-full sm:max-w-xs focus:outline-none focus:border-q12-accent"
                >
                  <option value="all">
                    All {activeSubject.chapters.length} Chapters
                  </option>
                  {activeSubject.chapters.map((ch) => (
                    <option key={ch.id} value={ch.id}>
                      Ch {ch.number}: {ch.title}
                    </option>
                  ))}
                </select>
              </div>

              <div className="p-6 overflow-y-auto space-y-8 text-xs sm:text-sm">
                {subjectSheetEntries.map(({chapter, bundle}) => {
                  if (!bundle) return null;
                  const chDerivations = getBundleDerivations(bundle);
                  const showFormulas =
                    sheetFocusSection === 'all' || sheetFocusSection === 'formulas';
                  const showDerivations =
                    sheetFocusSection === 'all' || sheetFocusSection === 'derivations';
                  const showDiagrams =
                    sheetFocusSection === 'all' || sheetFocusSection === 'diagrams';

                  return (
                    <section
                      key={chapter.id}
                      className="pb-6 border-b border-q12-border last:border-b-0 space-y-4"
                    >
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <h3 className="text-base sm:text-lg font-bold text-q12-ink">
                          <span className="font-mono text-xs text-q12-accent mr-2 tabular-nums">
                            Ch {chapter.number}
                          </span>
                          {chapter.title}
                        </h3>
                        <span className="text-xs font-mono text-q12-muted tabular-nums">
                          {chapter.unit} · {getBundleFormulaCount(bundle)} formulas ·{' '}
                          {chDerivations.length} derivations · {bundle.diagramIds.length} diagrams
                        </span>
                      </div>

                      <p className="text-xs text-q12-secondary">
                        {bundle.summary}
                      </p>

                      {showFormulas && (
                        <div className="space-y-2.5">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-q12-success">
                            Formula &amp; Core Reference Sheet
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {bundle.physicsFormulas?.map((pf) => (
                              <div
                                key={pf.id}
                                className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle space-y-1.5"
                              >
                                <p className="font-semibold text-xs text-q12-ink">
                                  {pf.title}
                                </p>
                                <p className="font-mono text-xs text-q12-accent font-semibold">
                                  {pf.equation}
                                </p>
                                <p className="text-[11px] text-q12-secondary">
                                  {pf.applicability} · {pf.workedExample}
                                </p>
                              </div>
                            ))}
                            {bundle.mathsFormulas?.map((mf) => (
                              <div
                                key={mf.id}
                                className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle space-y-1.5"
                              >
                                <p className="font-semibold text-xs text-q12-ink">
                                  {mf.title}
                                </p>
                                <p className="font-mono text-xs text-q12-accent font-semibold">
                                  {mf.expression}
                                </p>
                                <p className="text-[11px] text-q12-secondary">
                                  {mf.domainAndConditions} · {mf.workedExample}
                                </p>
                              </div>
                            ))}
                            {bundle.mathsMethods?.map((mm) => (
                              <div
                                key={mm.id}
                                className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle space-y-1.5"
                              >
                                <p className="font-semibold text-xs text-q12-ink">
                                  Method: {mm.questionTypeTitle}
                                </p>
                                <p className="font-mono text-xs text-q12-accent font-semibold">
                                  {mm.standardForm}
                                </p>
                                <p className="text-[11px] text-q12-secondary">
                                  {mm.solvedExample}
                                </p>
                              </div>
                            ))}
                            {bundle.chemistryItems?.map((ci) => (
                              <div
                                key={ci.id}
                                className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle space-y-1.5"
                              >
                                <p className="font-semibold text-xs text-q12-ink">
                                  {ci.title}
                                </p>
                                <p className="font-mono text-xs text-q12-accent font-semibold">
                                  {ci.equationOrReaction}
                                </p>
                                <p className="text-[11px] text-q12-secondary">
                                  {ci.conditionsOrUnits} · {ci.productOrOutcome}
                                </p>
                              </div>
                            ))}
                            {bundle.biologyItems?.map((bi) => (
                              <div
                                key={bi.id}
                                className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle space-y-1.5"
                              >
                                <p className="font-semibold text-xs text-q12-ink">
                                  {bi.title}
                                </p>
                                <p className="text-[11px] text-q12-ink">
                                  {bi.coreStatementOrLaw}
                                </p>
                                {bi.quantitativeFormulaOrCross && (
                                  <p className="font-mono text-xs text-q12-accent font-semibold">
                                    {bi.quantitativeFormulaOrCross}
                                  </p>
                                )}
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {showDerivations && chDerivations.length > 0 && (
                        <div className="space-y-3">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-q12-accent">
                            Step-by-Step Derivations ({chDerivations.length})
                          </h4>
                          {chDerivations.map((deriv) => (
                            <div
                              key={deriv.id}
                              className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <p className="font-semibold text-xs sm:text-sm text-q12-ink">
                                  {deriv.title}
                                </p>
                                <span className="text-[11px] font-mono text-q12-muted">
                                  {deriv.typicalBoardMarks}
                                </span>
                              </div>
                              <p className="text-xs text-q12-secondary">
                                <strong>Setup:</strong> {deriv.givenSetup}
                              </p>
                              <ol className="list-decimal list-inside space-y-1 text-xs text-q12-ink">
                                {deriv.stepByStepSteps.map((st, idx) => (
                                  <li key={idx}>{st}</li>
                                ))}
                              </ol>
                              <p className="font-mono text-xs font-semibold text-q12-success">
                                Final Result: {deriv.finalFormulaWithUnits}
                              </p>
                            </div>
                          ))}
                        </div>
                      )}

                      {showDiagrams && bundle.diagramIds.length > 0 && (
                        <div className="space-y-2.5">
                          <h4 className="text-xs font-mono uppercase tracking-wider text-q12-secondary">
                            Diagrams &amp; Graphs ({bundle.diagramIds.length})
                          </h4>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            {bundle.diagramIds.map((dId) => {
                              const diagMeta = getDiagramMetadata(dId);
                              return (
                                <div
                                  key={dId}
                                  className="p-3 q12-card-radius border exam-diagram-plate space-y-1"
                                >
                                  {diagMeta && (
                                    <p className="text-xs font-semibold text-q12-ink">
                                      {diagMeta.title}
                                    </p>
                                  )}
                                  <ExamDiagram diagramId={dId} />
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </section>
                  );
                })}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Chapter Scientific Illustration Lightbox Modal */}
      <AnimatePresence>
        {previewChapter && (
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.18}}
            className="fixed inset-0 z-50 flex items-center justify-center bg-q12-overlay backdrop-blur-xs p-4 sm:p-6"
            onClick={() => setPreviewChapter(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="chapter-plate-modal-title"
          >
            <motion.div
              initial={{opacity: 0, y: 14, scale: 0.98}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 10, scale: 0.98}}
              transition={{duration: 0.2, ease: [0.16, 1, 0.3, 1]}}
              className="relative w-full max-w-2xl bg-q12-surface border border-q12-border q12-card-radius shadow-2xl overflow-hidden"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-q12-border">
                <div>
                  <p className="text-xs text-q12-muted font-mono tabular-nums">
                    {activeSubject.name} · Ch {previewChapter.number} · {previewChapter.unit}
                  </p>
                  <h2
                    id="chapter-plate-modal-title"
                    className="mt-0.5 text-lg font-bold text-q12-ink"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    {previewChapter.title}
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={() => setPreviewChapter(null)}
                  aria-label="Close chapter illustration"
                  className="inline-flex items-center justify-center w-9 h-9 q12-control-radius text-q12-muted hover:text-q12-ink hover:bg-q12-elevated transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="aspect-[16/9] w-full bg-q12-subtle border-b border-q12-border">
                <ChapterIllustration chapterId={previewChapter.id} className="p-4 sm:p-6" />
              </div>

              <div className="px-6 py-4 space-y-3 bg-q12-subtle">
                <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                  <span className="text-xs font-mono tabular-nums text-q12-muted">
                    Weightage ~{previewChapter.marksWeightage} Marks ·{' '}
                    {previewChapter.estimatedHours}h study
                  </span>
                  <div className="flex flex-wrap items-center gap-2">
                    {onOpenInteractiveLab && (
                      <button
                        type="button"
                        onClick={() => {
                          const chId = previewChapter.id;
                          setPreviewChapter(null);
                          onOpenInteractiveLab(chId);
                        }}
                        className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold q12-control-radius border border-q12-success/40 bg-q12-success-soft text-q12-success"
                      >
                        <FlaskConical className="w-3.5 h-3.5" />
                        <span>Interactive Lab</span>
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const ch = previewChapter;
                        setPreviewChapter(null);
                        setStudyDrawerChapter(ch);
                        setDrawerTab('formulas');
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent"
                    >
                      <BookOpen className="w-3.5 h-3.5" />
                      <span>Open Study Sheets</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onToggleChapter(previewChapter.id)}
                      className={`px-3.5 py-2 text-xs font-semibold q12-control-radius border transition-colors whitespace-nowrap ${
                        completedChapters[previewChapter.id]
                          ? 'bg-q12-success-soft border-q12-success text-q12-success'
                          : 'bg-q12-accent border-q12-accent text-q12-accent-ink hover:bg-q12-accent-hover'
                      }`}
                    >
                      {completedChapters[previewChapter.id]
                        ? 'Completed (Click to Undo)'
                        : 'Mark Chapter Completed'}
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
