import {Suspense, lazy, useEffect, useMemo, useState} from 'react';
import {motion} from 'motion/react';
import {
  Archive,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  FileCheck2,
  History,
  Play,
  Sparkles,
  UserPlus,
  Users,
} from 'lucide-react';
import {SUBJECTS, type SubjectId} from '../data/pcmbData';
import type {
  ActiveExamQuestionView,
  ExamAttemptRecord,
  PracticeQuestionAttempt,
  StudentProfile,
  VerifiedExamPaper,
} from '../data/v3Types';
import {
  QUESTIONS_BY_ID,
  getApprovedPapersForSubject,
  getMarkingSchemeForPaper,
  getVerifiedPaperById,
} from '../data/verifiedPapers';
import {
  canPublishExamPaper,
  evaluateOmrSubmission,
  stripAnswerKeysForActiveExam,
} from '../utils/examEvaluator';
import {
  appendExamAttemptRecord,
  clearActiveOmrDraft,
  createStudentProfile,
  getActiveStudentProfileId,
  loadActiveOmrDraft,
  loadExamAttemptsForStudent,
  loadPracticeHistory,
  loadStudentProfiles,
  recordPracticeQuestionAttempt,
  saveActiveOmrDraft,
  setActiveStudentProfileId,
} from '../utils/v3Storage';
import {playExamCompletionChime} from '../utils/soundEffects';
import {ChunkErrorBoundary} from './ChunkErrorBoundary';

const ExamPdfModal = lazy(() =>
  import('./ExamPdfModal').then((m) => ({default: m.ExamPdfModal})),
);
const OmrExamView = lazy(() =>
  import('./exam/OmrExamView').then((m) => ({default: m.OmrExamView})),
);
const PracticeModeView = lazy(() =>
  import('./exam/PracticeModeView').then((m) => ({default: m.PracticeModeView})),
);
const ExamResultView = lazy(() =>
  import('./exam/ExamResultView').then((m) => ({default: m.ExamResultView})),
);
const ArchiveExamView = lazy(() =>
  import('./exam/ArchiveExamView').then((m) => ({default: m.ArchiveExamView})),
);
import {
  APPLE_SPRING,
  KineticScrambleText,
  LiquidGlassTabs,
  ScrollFocusHeading,
  ScrollRevealBand,
  ScrollStaggerCard,
} from './FluidPrimitives';
import {useRegisterBackLayer} from '../hooks/useNavigationHistory';
import {ExamSubViewSkeleton, SkeletonReveal} from './ScreenSkeletons';

interface ExamAttemptSummary {
  score: number;
  totalMarks: number;
  accuracy: number;
  timeTakenSeconds: number;
}

interface ExamHallSectionProps {
  initialSubjectId?: SubjectId;
  bestScores: Partial<Record<SubjectId, ExamAttemptSummary>>;
  onSaveAttempt: (subjectId: SubjectId, summary: ExamAttemptSummary) => void;
  onOpenChapterInTracker?: (subjectId: SubjectId, chapterId: string) => void;
  onActiveStudentChange?: (profileId: string) => void;
}

type ExamHallMode = 'omr_hall' | 'practice' | 'archive_sqp';

export function ExamHallSection({
  initialSubjectId = 'physics',
  bestScores,
  onSaveAttempt,
  onOpenChapterInTracker,
  onActiveStudentChange,
}: ExamHallSectionProps) {
  const [hallMode, setHallMode] = useState<ExamHallMode>('omr_hall');
  const [selectedSubject, setSelectedSubject] = useState<SubjectId>(initialSubjectId);

  // Student Profiles (strict isolation of attempts, practice sheets & history)
  const [profiles, setProfiles] = useState<StudentProfile[]>(() => loadStudentProfiles());
  const [activeProfileId, setActiveProfileId] = useState<string>(() =>
    getActiveStudentProfileId(),
  );
  const [creatingProfile, setCreatingProfile] = useState(false);
  const [newProfileName, setNewProfileName] = useState('');

  // Attempt history & Practice history for active student
  const [studentAttempts, setStudentAttempts] = useState<ExamAttemptRecord[]>(() =>
    loadExamAttemptsForStudent(getActiveStudentProfileId()),
  );
  const [practiceHistory, setPracticeHistory] = useState<PracticeQuestionAttempt[]>(() =>
    loadPracticeHistory(getActiveStudentProfileId()),
  );

  // Live Active Exam State
  const [activeAttemptId, setActiveAttemptId] = useState<string | null>(null);
  const [activePaperId, setActivePaperId] = useState<string | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [markedForReview, setMarkedForReview] = useState<Record<string, boolean>>({});
  const [visitedIds, setVisitedIds] = useState<Record<string, boolean>>({});
  const [currentIndex, setCurrentIndex] = useState(0);
  const [secondsLeft, setSecondsLeft] = useState(0);

  // Completed Result State
  const [viewingResult, setViewingResult] = useState<ExamAttemptRecord | null>(null);

  // PDF Export Modal State
  const [pdfState, setPdfState] = useState<{
    open: boolean;
    mode: 'question_paper' | 'marking_scheme';
    paper: VerifiedExamPaper | null;
    attempt: ExamAttemptRecord | null;
    canViewScheme: boolean;
  }>({
    open: false,
    mode: 'question_paper',
    paper: null,
    attempt: null,
    canViewScheme: false,
  });

  useEffect(() => {
    setSelectedSubject(initialSubjectId);
  }, [initialSubjectId]);

  useRegisterBackLayer(
    'exam-active-omr',
    hallMode === 'omr_hall' && Boolean(activeAttemptId && activePaperId),
    activePaperId ? `#exam/${activePaperId}` : null,
    () => {
      setActiveAttemptId(null);
      setActivePaperId(null);
    },
  );
  useRegisterBackLayer(
    'exam-result-view',
    Boolean(viewingResult),
    viewingResult ? `#exam/result-${viewingResult.paperId}` : null,
    () => setViewingResult(null),
  );
  useRegisterBackLayer(
    'exam-pdf-modal',
    pdfState.open,
    pdfState.paper ? `#exam/pdf-${pdfState.paper.id}` : '#exam/pdf',
    () => setPdfState((prev) => ({...prev, open: false})),
  );

  const activeProfile = useMemo(
    () => profiles.find((p) => p.id === activeProfileId) ?? profiles[0],
    [profiles, activeProfileId],
  );

  // Refresh per-profile attempts & resume draft if present when profile switches
  useEffect(() => {
    setStudentAttempts(loadExamAttemptsForStudent(activeProfileId));
    setPracticeHistory(loadPracticeHistory(activeProfileId));
    setViewingResult(null);

    const draft = loadActiveOmrDraft(activeProfileId);
    if (draft && !draft.isSubmitted && getVerifiedPaperById(draft.paperId)) {
      setActiveAttemptId(draft.attemptId);
      setActivePaperId(draft.paperId);
      setAnswers(draft.answers);
      setMarkedForReview(draft.markedForReview);
      setCurrentIndex(draft.currentIndex);
      setSecondsLeft(draft.secondsLeft);
      const qIds = getVerifiedPaperById(draft.paperId)?.questionIds ?? [];
      const firstId = qIds[draft.currentIndex];
      setVisitedIds(firstId ? {[firstId]: true} : {});
    } else {
      setActiveAttemptId(null);
      setActivePaperId(null);
      setAnswers({});
      setMarkedForReview({});
      setVisitedIds({});
      setCurrentIndex(0);
      setSecondsLeft(0);
    }
  }, [activeProfileId]);

  const approvedPapers = useMemo(
    () => getApprovedPapersForSubject(selectedSubject),
    [selectedSubject],
  );

  const activePaper = useMemo(
    () => (activePaperId ? getVerifiedPaperById(activePaperId) ?? null : null),
    [activePaperId],
  );

  const strippedActiveQuestions: ActiveExamQuestionView[] = useMemo(() => {
    if (!activePaper) return [];
    return stripAnswerKeysForActiveExam(activePaper, QUESTIONS_BY_ID);
  }, [activePaper]);

  const handleCompleteExamSubmission = () => {
    if (!activePaper || !activeAttemptId) return;
    const scheme = getMarkingSchemeForPaper(activePaper);
    if (!scheme) return;

    const gate = canPublishExamPaper(activePaper, scheme, QUESTIONS_BY_ID);
    if (!gate.allowed) return;

    const timeTakenSeconds = Math.max(0, activePaper.durationSeconds - secondsLeft);
    const result = evaluateOmrSubmission({
      attemptId: activeAttemptId,
      studentProfileId: activeProfileId,
      studentName: activeProfile.name,
      paper: activePaper,
      markingScheme: scheme,
      questionsById: QUESTIONS_BY_ID,
      studentAnswers: answers,
      markedForReview,
      timeTakenSeconds,
    });

    const updated = appendExamAttemptRecord(result);
    clearActiveOmrDraft(activeProfileId);
    playExamCompletionChime();

    setStudentAttempts(updated.filter((a) => a.studentProfileId === activeProfileId));
    setViewingResult(result);
    setActiveAttemptId(null);
    setActivePaperId(null);

    const subjectMax = result.maxMarks > 0 ? result.maxMarks : 1;
    const prevBest = bestScores[result.subjectId];
    if (!prevBest || result.totalScore >= prevBest.score) {
      onSaveAttempt(result.subjectId, {
        score: result.totalScore,
        totalMarks: subjectMax,
        accuracy: result.accuracyPercent,
        timeTakenSeconds: result.timeTakenSeconds,
      });
    }
  };

  // Live exam countdown timer
  useEffect(() => {
    if (!activeAttemptId || !activePaper) return;
    const timer = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [activeAttemptId, activePaper]);

  // Auto-submit when timer expires
  useEffect(() => {
    if (activeAttemptId && activePaper && secondsLeft === 0) {
      handleCompleteExamSubmission();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [secondsLeft, activeAttemptId, activePaper]);

  // Persist active OMR draft cleanly per studentProfileId
  useEffect(() => {
    if (!activeAttemptId || !activePaper) return;
    saveActiveOmrDraft({
      attemptId: activeAttemptId,
      studentProfileId: activeProfileId,
      paperId: activePaper.id,
      paperVersion: activePaper.paperVersion,
      answers,
      markedForReview,
      currentIndex,
      secondsLeft,
      startedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isSubmitted: false,
    });
  }, [
    activeAttemptId,
    activePaper,
    activeProfileId,
    answers,
    markedForReview,
    currentIndex,
    secondsLeft,
  ]);

  const handleLaunchPaper = (paper: VerifiedExamPaper) => {
    const scheme = getMarkingSchemeForPaper(paper);
    const gate = canPublishExamPaper(paper, scheme, QUESTIONS_BY_ID);
    if (!gate.allowed) return;

    const freshId = `att-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
    const firstQId = paper.questionIds[0];

    setViewingResult(null);
    setActiveAttemptId(freshId);
    setActivePaperId(paper.id);
    setAnswers({});
    setMarkedForReview({});
    setCurrentIndex(0);
    setSecondsLeft(paper.durationSeconds);
    setVisitedIds(firstQId ? {[firstQId]: true} : {});
  };

  const handleSwitchProfile = (profileId: string) => {
    setActiveStudentProfileId(profileId);
    setActiveProfileId(profileId);
    onActiveStudentChange?.(profileId);
  };

  const handleCreateProfile = () => {
    if (!newProfileName.trim()) return;
    const created = createStudentProfile(newProfileName);
    setProfiles(loadStudentProfiles());
    setActiveProfileId(created.id);
    onActiveStudentChange?.(created.id);
    setNewProfileName('');
    setCreatingProfile(false);
  };

  const handleRecordPractice = (entry: PracticeQuestionAttempt) => {
    const next = recordPracticeQuestionAttempt(activeProfileId, entry);
    setPracticeHistory(next);
  };

  // Active Timed OMR Exam View takes precedence inside Exam Hall
  if (hallMode === 'omr_hall' && activeAttemptId && activePaper) {
    return (
      <section aria-label="Active OMR Examination">
        <ChunkErrorBoundary fallbackLabel="OMR Examination">
          <Suspense fallback={<ExamSubViewSkeleton variant="omr_hall" />}>
            <OmrExamView
              paper={activePaper}
              questions={strippedActiveQuestions}
              studentName={activeProfile.name}
              answers={answers}
              markedForReview={markedForReview}
              visitedIds={visitedIds}
              currentIndex={currentIndex}
              secondsLeft={secondsLeft}
              onSelectAnswer={(qId, optIdx) =>
                setAnswers((prev) => ({...prev, [qId]: optIdx}))
              }
              onClearAnswer={(qId) =>
                setAnswers((prev) => {
                  const next = {...prev};
                  delete next[qId];
                  return next;
                })
              }
              onToggleMarkForReview={(qId) =>
                setMarkedForReview((prev) => ({...prev, [qId]: !prev[qId]}))
              }
              onNavigateIndex={(idx) => {
                setCurrentIndex(idx);
                const targetId = strippedActiveQuestions[idx]?.id;
                if (targetId) {
                  setVisitedIds((prev) => ({...prev, [targetId]: true}));
                }
              }}
              onSubmitExam={handleCompleteExamSubmission}
              onExitExam={() => {
                setActiveAttemptId(null);
                setActivePaperId(null);
              }}
            />
          </Suspense>
        </ChunkErrorBoundary>
      </section>
    );
  }

  return (
    <section aria-labelledby="exam-hall-heading" className="space-y-8">
      {/* Top Mode & Student Profile Control Panel */}
      <ScrollRevealBand>
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-8 space-y-6 apple-surface">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <ScrollFocusHeading>
            <div className="flex items-center gap-3 text-xs font-mono uppercase tracking-[0.12em] text-q12-accent">
              <span className="w-2 h-2 rounded-full bg-q12-accent animate-pulse shrink-0" aria-hidden="true" />
              <span>OMR · 720 Qs · SQP Archive</span>
            </div>
            <h1
              id="exam-hall-heading"
              className="mt-2.5 text-2xl sm:text-3xl font-bold tracking-tight text-q12-ink"
            >
              <KineticScrambleText text="Examination" accentTail="Hall." />
            </h1>
            <p className="mt-1.5 text-sm text-q12-secondary max-w-[60ch]">
              Teacher-verified OMR papers, 720 practice MCQs, and the 2026–27 SQP Archive with A4 PDFs.
            </p>
          </ScrollFocusHeading>

          {/* Active Student Profile Selector */}
          <div className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5 shrink-0 w-full lg:w-auto lg:min-w-[260px]">
            <div className="flex items-center justify-between gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 font-medium text-q12-secondary">
                <Users className="w-3.5 h-3.5 text-q12-accent" strokeWidth={1.5} />
                <span>Profile</span>
              </span>
              <button
                type="button"
                onClick={() => setCreatingProfile((prev) => !prev)}
                className="inline-flex items-center gap-1 text-[11px] font-semibold text-q12-accent hover:underline"
              >
                <UserPlus className="w-3 h-3" strokeWidth={1.5} />
                <span>New</span>
              </button>
            </div>

            <select
              value={activeProfileId}
              aria-label="Select Student Profile"
              onChange={(e) => handleSwitchProfile(e.target.value)}
              className="w-full px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-ink"
            >
              {profiles.map((prof) => (
                <option key={prof.id} value={prof.id}>
                  {prof.name}
                </option>
              ))}
            </select>

            {creatingProfile && (
              <div className="flex items-center gap-1.5 pt-1">
                <input
                  type="text"
                  value={newProfileName}
                  onChange={(e) => setNewProfileName(e.target.value)}
                  placeholder="Student name..."
                  className="flex-1 px-2.5 py-1.5 text-xs q12-control-radius border border-q12-border bg-q12-surface text-q12-ink placeholder:text-q12-muted"
                />
                <button
                  type="button"
                  onClick={handleCreateProfile}
                  className="px-3 py-1.5 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors"
                >
                  Add
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3 Mode Switcher Tabs via Liquid Glass */}
        <div className="pt-4 border-t border-q12-border flex flex-wrap items-center justify-between gap-3">
          <LiquidGlassTabs<ExamHallMode>
            layoutId="exam-hall-mode-tabs"
            ariaLabel="Examination Hall Modes"
            activeId={hallMode}
            onSelect={setHallMode}
            items={[
              {
                id: 'omr_hall',
                label: 'Timed OMR',
                icon: <FileCheck2 className="w-4 h-4" strokeWidth={1.5} />,
              },
              {
                id: 'practice',
                label: 'Practice (720 Qs)',
                icon: <Sparkles className="w-4 h-4" strokeWidth={1.5} />,
              },
              {
                id: 'archive_sqp',
                label: '2026–27 SQP Archive',
                icon: <Archive className="w-4 h-4" strokeWidth={1.5} />,
              },
            ]}
          />
        </div>
        </div>
      </ScrollRevealBand>

      <SkeletonReveal
        triggerKey={`${hallMode}-${viewingResult ? 'result' : selectedSubject}`}
        skeleton={<ExamSubViewSkeleton variant={hallMode} />}
        delayMs={135}
        skipInitial
      >
      {/* Mode 1: Timed OMR Exam Hall (Result or Lobby) */}
      {hallMode === 'omr_hall' && (
        <>
          {viewingResult ? (
            <ChunkErrorBoundary fallbackLabel="Exam Result">
              <Suspense fallback={<ExamSubViewSkeleton variant="omr_hall" />}>
                <ExamResultView
                  attempt={viewingResult}
                  onExportPracticePdf={(att) =>
                    setPdfState({
                      open: true,
                      mode: 'question_paper',
                      paper: getVerifiedPaperById(att.paperId) ?? null,
                      attempt: att,
                      canViewScheme: true,
                    })
                  }
                  onExportMarkingSchemePdf={(att) =>
                    setPdfState({
                      open: true,
                      mode: 'marking_scheme',
                      paper: getVerifiedPaperById(att.paperId) ?? null,
                      attempt: att,
                      canViewScheme: true,
                    })
                  }
                  onOpenChapterInTracker={(subId, chId) =>
                    onOpenChapterInTracker?.(subId, chId)
                  }
                  onRetakeOrNewExam={() => setViewingResult(null)}
                />
              </Suspense>
            </ChunkErrorBoundary>
          ) : (
            <div className="space-y-6">
              {/* Subject Selector Cards */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                {SUBJECTS.map((sub) => {
                  const isActive = sub.id === selectedSubject;
                  const best = bestScores[sub.id];
                  const subCount = getApprovedPapersForSubject(sub.id).length;
                  return (
                    <ScrollStaggerCard key={sub.id} hoverLift className="h-full">
                      <button
                        type="button"
                        onClick={() => setSelectedSubject(sub.id)}
                        className={`q12-tactile relative overflow-hidden h-full w-full flex flex-col justify-center text-left p-4 q12-card-radius border transition-all active:scale-[0.98] cursor-pointer apple-surface ${
                          isActive
                            ? 'bg-q12-accent-soft border-q12-accent text-q12-ink'
                            : 'bg-q12-surface border-q12-border hover:border-q12-accent/50 text-q12-ink'
                        }`}
                      >
                      {isActive && (
                        <motion.span
                          layoutId="exam-omr-subject-pill"
                          transition={APPLE_SPRING}
                          className="absolute inset-x-4 top-0 h-[2.5px] rounded-b-full bg-q12-accent pointer-events-none"
                        />
                      )}
                      <div className="flex items-center justify-between gap-1.5 sm:gap-2 min-w-0">
                        <span className="text-[13px] sm:text-sm font-semibold whitespace-nowrap">
                          {sub.name}
                        </span>
                        <span
                          className={`text-[11px] sm:text-xs font-mono whitespace-nowrap shrink-0 tabular-nums ${
                            isActive ? 'text-q12-accent font-semibold' : 'text-q12-muted'
                          }`}
                        >
                          {subCount} Papers
                        </span>
                      </div>
                      {best && (
                        <p
                          className={`mt-1 text-xs font-mono tabular-nums ${
                            isActive ? 'text-q12-secondary' : 'text-q12-muted'
                          }`}
                        >
                          Best: {best.score}/{best.totalMarks}
                        </p>
                      )}
                      </button>
                    </ScrollStaggerCard>
                  );
                })}
              </div>

              <ScrollFocusHeading
                key={`omr-papers-head-${selectedSubject}`}
                className="flex flex-wrap items-center justify-between gap-2"
              >
                <h2 className="text-base sm:text-lg font-semibold text-q12-ink">
                  Teacher-Verified OMR Papers
                </h2>
                <span className="px-2 py-0.5 text-[11px] font-mono q12-control-radius bg-q12-elevated text-q12-secondary tabular-nums">
                  {approvedPapers.length} Sheets
                </span>
              </ScrollFocusHeading>

              {/* Approved Exam Hall Main Sheets for Active Subject */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                {approvedPapers.map((paper, idx) => (
                  <ScrollStaggerCard key={paper.id} delay={(idx % 2) * 0.06} hoverLift className="h-full">
                    <article className="h-full bg-q12-surface border border-q12-border q12-card-radius p-6 flex flex-col justify-between gap-5 apple-surface">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono">
                        <span className="inline-flex items-center gap-1 text-q12-success font-semibold">
                          <CheckCircle2 className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                          <span>{paper.publicationStatus} · Teacher-Verified</span>
                        </span>
                        <span className="text-q12-muted tabular-nums">
                          +{paper.positiveMarks} /{' '}
                          {paper.negativeMarks > 0 ? `-${paper.negativeMarks}` : '0'} ·{' '}
                          {Math.round(paper.durationSeconds / 60)} mins
                        </span>
                      </div>

                      <div>
                        <h3 className="text-lg font-bold text-q12-ink">
                          {paper.title}
                        </h3>
                        <p className="mt-1 text-xs text-q12-secondary">
                          {paper.subtitle}
                        </p>
                      </div>

                      <ul className="space-y-1 text-xs text-q12-secondary list-disc list-inside">
                        {paper.instructions.slice(0, 2).map((line, i) => (
                          <li key={i}>{line}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-4 border-t border-q12-border flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2 text-xs text-q12-muted font-mono">
                        <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>{paper.questionIds.length} OMR Questions</span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <button
                          type="button"
                          onClick={() =>
                            setPdfState({
                              open: true,
                              mode: 'question_paper',
                              paper,
                              attempt: null,
                              canViewScheme: false,
                            })
                          }
                          className="q12-tactile inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent/50 transition-colors"
                        >
                          <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleLaunchPaper(paper)}
                          className="q12-tactile inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-all active:scale-[0.98]"
                        >
                          <Play className="w-3.5 h-3.5" strokeWidth={1.5} />
                          <span>Start OMR</span>
                        </button>
                      </div>
                    </div>
                    </article>
                  </ScrollStaggerCard>
                ))}
              </div>

              {/* Isolated Student Attempt History */}
              <ScrollRevealBand>
                <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <ScrollFocusHeading className="flex items-center gap-2">
                    <History className="w-4 h-4 text-q12-accent" strokeWidth={1.5} />
                    <h3 className="text-base font-semibold text-q12-ink">
                      Attempts — {activeProfile.name}
                    </h3>
                  </ScrollFocusHeading>
                  <span className="text-xs font-mono text-q12-muted tabular-nums">
                    {studentAttempts.length} saved
                  </span>
                </div>

                {studentAttempts.length === 0 ? (
                  <p className="text-xs sm:text-sm text-q12-secondary py-2">
                    No attempts yet for {activeProfile.name}.
                  </p>
                ) : (
                  <div className="divide-y divide-q12-border">
                    {studentAttempts.map((att) => (
                      <div
                        key={att.attemptId}
                        className="py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                      >
                        <div>
                          <p className="text-sm font-medium text-q12-ink">
                            {att.paperTitle}
                          </p>
                          <p className="text-xs font-mono text-q12-muted tabular-nums">
                            {new Date(att.submittedAt).toLocaleString()} · Score:{' '}
                            {att.totalScore}/{att.maxMarks} ({att.accuracyPercent}%) ·{' '}
                            {att.practiceSheet.snapshotId}
                          </p>
                        </div>
                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                          <button
                            type="button"
                            onClick={() =>
                              setPdfState({
                                open: true,
                                mode: 'question_paper',
                                paper: getVerifiedPaperById(att.paperId) ?? null,
                                attempt: att,
                                canViewScheme: true,
                              })
                            }
                            className="px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
                          >
                            Practice PDF
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              setPdfState({
                                open: true,
                                mode: 'marking_scheme',
                                paper: getVerifiedPaperById(att.paperId) ?? null,
                                attempt: att,
                                canViewScheme: true,
                              })
                            }
                            className="px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-success/40 bg-q12-success-soft text-q12-success"
                          >
                            Marking Scheme
                          </button>
                          <button
                            type="button"
                            onClick={() => setViewingResult(att)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors"
                          >
                            <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} />
                            <span>Result</span>
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              </ScrollRevealBand>
            </div>
          )}
        </>
      )}

      {/* Mode 2: Practice Mode (All 720 Verified Questions) */}
      {hallMode === 'practice' && (
        <ChunkErrorBoundary fallbackLabel="Practice Mode">
          <Suspense fallback={<ExamSubViewSkeleton />}>
            <PracticeModeView
              subjectId={selectedSubject}
              onSelectSubject={setSelectedSubject}
              studentName={activeProfile.name}
              practiceHistory={practiceHistory}
              onRecordPracticeAttempt={handleRecordPractice}
              onOpenChapterInTracker={(subId, chId) =>
                onOpenChapterInTracker?.(subId, chId)
              }
            />
          </Suspense>
        </ChunkErrorBoundary>
      )}

      {/* Mode 3: 2026-27 SQP Archive (CBSE-Identical View-Only Reference) */}
      {hallMode === 'archive_sqp' && (
        <ChunkErrorBoundary fallbackLabel="SQP Archive">
          <Suspense fallback={<ExamSubViewSkeleton />}>
            <ArchiveExamView initialSubjectId={selectedSubject} />
          </Suspense>
        </ChunkErrorBoundary>
      )}
      </SkeletonReveal>

      {/* Unified A4 PDF Exporter Modal */}
      {pdfState.open && (
        <ChunkErrorBoundary fallbackLabel="PDF Viewer">
          <Suspense fallback={null}>
            <ExamPdfModal
              isOpen={pdfState.open}
              subjectId={pdfState.attempt?.subjectId ?? pdfState.paper?.subjectId ?? selectedSubject}
              mode={pdfState.mode}
              canViewMarkingScheme={pdfState.canViewScheme}
              v3Attempt={pdfState.attempt}
              v3Paper={pdfState.paper}
              onClose={() => setPdfState((prev) => ({...prev, open: false}))}
              onSwitchMode={(newMode) =>
                setPdfState((prev) => ({...prev, mode: newMode}))
              }
            />
          </Suspense>
        </ChunkErrorBoundary>
      )}
    </section>
  );
}
