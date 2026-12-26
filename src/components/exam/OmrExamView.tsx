import {useState} from 'react';
import {createPortal} from 'react-dom';
import {
  AlertTriangle,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eraser,
  Flag,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import type {
  ActiveExamQuestionView,
  VerifiedExamPaper,
} from '../../data/v3Types';
import {ExamDiagram} from '../ExamDiagrams';
import {playOmrBubbleSound} from '../../utils/soundEffects';
import {useBodyScrollLock} from '../../utils/scrollLock';

interface OmrExamViewProps {
  paper: VerifiedExamPaper;
  questions: ActiveExamQuestionView[];
  studentName: string;
  answers: Record<string, number>;
  markedForReview: Record<string, boolean>;
  visitedIds: Record<string, boolean>;
  currentIndex: number;
  secondsLeft: number;
  onSelectAnswer: (questionId: string, optionIndex: number) => void;
  onClearAnswer: (questionId: string) => void;
  onToggleMarkForReview: (questionId: string) => void;
  onNavigateIndex: (index: number) => void;
  onSubmitExam: () => void;
  onExitExam: () => void;
}

function formatTimerClock(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hrs = Math.floor(safe / 3600);
  const mins = Math.floor((safe % 3600) / 60);
  const secs = safe % 60;
  return [hrs, mins, secs].map((v) => String(v).padStart(2, '0')).join(':');
}

export function OmrExamView({
  paper,
  questions,
  studentName,
  answers,
  markedForReview,
  visitedIds,
  currentIndex,
  secondsLeft,
  onSelectAnswer,
  onClearAnswer,
  onToggleMarkForReview,
  onNavigateIndex,
  onSubmitExam,
  onExitExam,
}: OmrExamViewProps) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  useBodyScrollLock(confirmOpen);

  const currentQuestion = questions[currentIndex] ?? questions[0];
  if (!currentQuestion) {
    return null;
  }

  const answeredCount = questions.filter((q) => typeof answers[q.id] === 'number').length;
  const markedCount = questions.filter((q) => Boolean(markedForReview[q.id])).length;
  const visitedCount = questions.filter((q) => Boolean(visitedIds[q.id])).length;
  const notVisitedCount = Math.max(0, questions.length - visitedCount);
  const unansweredCount = questions.length - answeredCount;

  const selectedOption =
    typeof answers[currentQuestion.id] === 'number'
      ? answers[currentQuestion.id]
      : null;
  const isMarked = Boolean(markedForReview[currentQuestion.id]);
  const isLowTime = secondsLeft <= 300;

  return (
    <div className="space-y-6">
      {/* Top Examination Status & Countdown Bar */}
      <div className="bg-q12-banner-bg text-q12-banner-ink border border-q12-banner-border q12-card-radius p-5 sm:p-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-q12-banner-muted font-mono">
              <span className="inline-flex items-center gap-1.5 text-q12-success font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-q12-success animate-pulse" aria-hidden="true" />
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Main Sheet · v{paper.paperVersion}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>{studentName}</span>
              <span aria-hidden="true">·</span>
              <span>
                +{paper.positiveMarks} /{' '}
                {paper.negativeMarks > 0 ? `-${paper.negativeMarks}` : '0'}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-q12-banner-ink">
              {paper.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className={`px-3.5 py-2 q12-control-radius border font-mono tabular-nums text-base sm:text-lg font-bold flex items-center gap-2 ${
                isLowTime
                  ? 'border-q12-error bg-q12-error/15 text-q12-error'
                  : 'border-q12-banner-border bg-black/25 text-q12-banner-ink'
              }`}
              aria-label={`Time remaining ${formatTimerClock(secondsLeft)}`}
            >
              <Clock className="w-4 h-4 text-q12-banner-accent" strokeWidth={1.5} aria-hidden="true" />
              <span>{formatTimerClock(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Submit</span>
            </button>

            <button
              type="button"
              onClick={onExitExam}
              className="px-3 py-2 text-xs font-medium q12-control-radius border border-white/15 text-q12-banner-muted hover:text-q12-banner-ink hover:border-white/30 transition-colors"
            >
              Exit
            </button>
          </div>
        </div>

        {/* Security Notice Banner */}
        <div className="mt-4 pt-3 border-t border-q12-banner-border flex flex-wrap items-center justify-between gap-2 text-xs text-q12-banner-muted">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-q12-banner-accent" strokeWidth={1.5} aria-hidden="true" />
            <span>
              Answer key &amp; Marking Scheme unlock after submit. Blank answers score 0.
            </span>
          </span>
          <span className="font-mono tabular-nums text-q12-banner-ink">
            Answered {answeredCount}/{questions.length}
          </span>
        </div>
      </div>

      {/* Two-Zone OMR Simulation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Active Question & OMR Bubbles */}
        <div className="lg:col-span-8 bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-7 space-y-6 apple-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-q12-border">
            <div>
              <p className="text-xs font-mono text-q12-muted tabular-nums">
                Question {currentIndex + 1} of {questions.length} · {currentQuestion.chapterTitle}
              </p>
              <p className="mt-0.5 text-xs text-q12-accent font-medium">
                Topic: {currentQuestion.topic} · {currentQuestion.difficulty} ·{' '}
                {currentQuestion.questionType}
              </p>
            </div>

            <span className="font-mono text-xs font-semibold text-q12-ink tabular-nums">
              +{paper.positiveMarks} /{' '}
              {paper.negativeMarks > 0 ? `-${paper.negativeMarks}` : '0'} Marks
            </span>
          </div>

          <div className="space-y-4">
            <p className="text-base sm:text-[17px] leading-relaxed font-medium text-q12-ink whitespace-pre-line">
              {currentQuestion.prompt}
            </p>

            {currentQuestion.diagramRefId && (
              <div className="p-3 q12-card-radius border exam-diagram-plate">
                <ExamDiagram
                  diagramId={currentQuestion.diagramRefId}
                  caption={`Figure for Question ${currentIndex + 1}`}
                />
              </div>
            )}

            {/* OMR Options A, B, C, D */}
            <div className="space-y-2.5 pt-2" role="radiogroup" aria-label={`OMR options for Question ${currentIndex + 1}`}>
              {currentQuestion.options.map((optText, optIdx) => {
                const letter = String.fromCharCode(65 + optIdx);
                const isSelected = selectedOption === optIdx;
                return (
                  <button
                    key={letter}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    onClick={() => {
                      playOmrBubbleSound();
                      onSelectAnswer(currentQuestion.id, optIdx);
                    }}
                    className={`w-full flex items-start gap-3.5 p-3.5 q12-card-radius border text-left transition-all active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent ${
                      isSelected
                        ? 'bg-q12-accent-soft border-q12-accent text-q12-ink'
                        : 'bg-q12-subtle border-q12-border text-q12-ink hover:border-q12-accent/50'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full border font-mono text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-q12-accent border-q12-accent text-q12-accent-ink'
                          : 'bg-q12-surface border-q12-border-strong text-q12-secondary'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="text-sm sm:text-[15px] leading-snug pt-0.5">
                      {optText}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Question Footer Action Controls */}
          <div className="pt-5 border-t border-q12-border flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={() => onClearAnswer(currentQuestion.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-ink disabled:opacity-45 transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Clear Bubble</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleMarkForReview(currentQuestion.id)}
                aria-pressed={isMarked}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium q12-control-radius border transition-colors ${
                  isMarked
                    ? 'bg-q12-amber-soft border-q12-amber-border text-q12-amber'
                    : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-amber-border'
                }`}
              >
                <Bookmark className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>{isMarked ? 'Marked for Review' : 'Mark for Review'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentIndex === 0}
                onClick={() => onNavigateIndex(currentIndex - 1)}
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={currentIndex >= questions.length - 1}
                onClick={() => onNavigateIndex(currentIndex + 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink disabled:opacity-40 transition-colors"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Question Palette & Live Status Counts */}
        <aside className="lg:col-span-4 bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-5 lg:sticky lg:top-20 apple-surface">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-q12-ink">
              Palette
            </h3>
            <span className="text-xs font-mono tabular-nums text-q12-muted">
              {questions.length} Items
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 q12-control-radius border border-q12-success/40 bg-q12-success-soft flex items-center justify-between">
              <span className="text-q12-success font-medium">Answered</span>
              <span className="font-mono font-semibold tabular-nums text-q12-success">
                {answeredCount}
              </span>
            </div>
            <div className="p-2.5 q12-control-radius border border-q12-border bg-q12-subtle flex items-center justify-between">
              <span className="text-q12-secondary font-medium">Unanswered</span>
              <span className="font-mono font-semibold tabular-nums text-q12-ink">
                {unansweredCount}
              </span>
            </div>
            <div className="p-2.5 q12-control-radius border border-q12-amber-border/45 bg-q12-amber-soft flex items-center justify-between">
              <span className="text-q12-amber font-medium">Marked</span>
              <span className="font-mono font-semibold tabular-nums text-q12-amber">
                {markedCount}
              </span>
            </div>
            <div className="p-2.5 q12-control-radius border border-q12-border bg-q12-elevated/60 flex items-center justify-between">
              <span className="text-q12-muted font-medium">Not Visited</span>
              <span className="font-mono font-semibold tabular-nums text-q12-muted">
                {notVisitedCount}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-5 gap-2" role="navigation" aria-label="Question numbers">
            {questions.map((q, idx) => {
              const hasAnswer = typeof answers[q.id] === 'number';
              const isRev = Boolean(markedForReview[q.id]);
              const isCurr = idx === currentIndex;
              return (
                <button
                  key={q.id}
                  type="button"
                  onClick={() => onNavigateIndex(idx)}
                  aria-label={`Question ${idx + 1}${hasAnswer ? ', answered' : ''}${isRev ? ', marked for review' : ''}`}
                  className={`relative h-9 q12-control-radius border font-mono text-xs font-semibold tabular-nums transition-colors ${
                    isCurr
                      ? 'ring-2 ring-q12-accent border-q12-accent bg-q12-accent-soft text-q12-ink'
                      : isRev
                        ? 'bg-q12-amber-soft border-q12-amber-border text-q12-amber'
                        : hasAnswer
                          ? 'bg-q12-success-soft border-q12-success text-q12-success'
                          : 'bg-q12-subtle border-q12-border text-q12-secondary'
                  }`}
                >
                  {idx + 1}
                  {hasAnswer && isRev && (
                    <Flag
                      className="w-2.5 h-2.5 absolute top-0.5 right-0.5 text-q12-success"
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setConfirmOpen(true)}
            className="w-full py-2.5 px-4 q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink text-xs font-semibold transition-colors"
          >
            Submit
          </button>
        </aside>
      </div>

      {/* Submission Review Confirmation Modal */}
      {confirmOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            className="fixed inset-0 z-[75] flex items-center justify-center bg-q12-overlay q12-modal-backdrop p-4"
            role="dialog"
            aria-modal="true"
            aria-labelledby="submit-omr-title"
            onClick={() => setConfirmOpen(false)}
          >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md q12-card-radius border border-q12-border bg-q12-surface p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-q12-accent shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3
                  id="submit-omr-title"
                  className="text-base font-bold text-q12-ink"
                >
                  Submit OMR Sheet?
                </h3>
                <p className="mt-1 text-xs text-q12-secondary leading-relaxed">
                  Locks this attempt for {studentName} and unlocks solutions with the teacher-verified Marking Scheme.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono tabular-nums">
              <div className="p-2.5 q12-control-radius bg-q12-success-soft text-q12-success">
                <span className="block text-base font-bold">{answeredCount}</span>
                <span>Answered</span>
              </div>
              <div className="p-2.5 q12-control-radius bg-q12-subtle text-q12-secondary">
                <span className="block text-base font-bold">{unansweredCount}</span>
                <span>Unanswered</span>
              </div>
              <div className="p-2.5 q12-control-radius bg-q12-amber-soft text-q12-amber">
                <span className="block text-base font-bold">{markedCount}</span>
                <span>Marked</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-xs font-medium q12-control-radius border border-q12-border text-q12-secondary hover:text-q12-ink"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onSubmitExam();
                }}
                className="px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink"
              >
                Submit &amp; View Results
              </button>
            </div>
          </div>
        </div>,
          document.body,
        )}
    </div>
  );
}
