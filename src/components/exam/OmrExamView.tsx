import {useState} from 'react';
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
      {/* Top Examination Status & Countdown Bar (Espresso Hardware Stage) */}
      <div className="bg-[#181613] text-[#F5F2EB] border border-[#332E28] rounded-3xl p-5 sm:p-6 shadow-xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs text-[#CBC3B6] font-mono">
              <span className="inline-flex items-center gap-1.5 text-[#7AB88F] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-[#7AB88F] animate-pulse" aria-hidden="true" />
                <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Approved Main Sheet · v{paper.paperVersion}</span>
              </span>
              <span aria-hidden="true">·</span>
              <span>Candidate: {studentName}</span>
              <span aria-hidden="true">·</span>
              <span>
                Rule: +{paper.positiveMarks} Correct /{' '}
                {paper.negativeMarks > 0 ? `-${paper.negativeMarks}` : '0'} Wrong
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-bold text-[#F5F2EB]">
              {paper.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <div
              className={`px-3.5 py-2 rounded-xl border font-mono tabular-nums text-base sm:text-lg font-bold flex items-center gap-2 ${
                isLowTime
                  ? 'border-[#D4785E] bg-[#D4785E]/15 text-[#E8A08B]'
                  : 'border-[#332E28] bg-[#12100E] text-[#F5F2EB]'
              }`}
              aria-label={`Time remaining ${formatTimerClock(secondsLeft)}`}
            >
              <Clock className="w-4 h-4 text-[#D4785E]" strokeWidth={1.5} aria-hidden="true" />
              <span>{formatTimerClock(secondsLeft)}</span>
            </div>

            <button
              type="button"
              onClick={() => setConfirmOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] text-[#FAF8F3] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] dark:text-[#161412] transition-all active:scale-[0.98] whitespace-nowrap"
            >
              <CheckCircle2 className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
              <span>Review &amp; Submit</span>
            </button>

            <button
              type="button"
              onClick={onExitExam}
              className="px-3 py-2 text-xs font-medium rounded-xl border border-[#3D372F] text-[#CBC3B6] hover:text-[#F5F2EB] hover:border-[#787066] transition-colors"
            >
              Pause &amp; Exit
            </button>
          </div>
        </div>

        {/* Security Notice Banner */}
        <div className="mt-4 pt-3 border-t border-[#332E28] flex flex-wrap items-center justify-between gap-2 text-xs text-[#CBC3B6]">
          <span className="inline-flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 text-[#D4785E]" strokeWidth={1.5} aria-hidden="true" />
            <span>
              Answer key &amp; Marking Scheme stay locked until submission. Unanswered items score 0 (even on empty submit, all solutions &amp; PDFs unlock afterwards).
            </span>
          </span>
          <span className="font-mono tabular-nums text-[#F5F2EB]">
            Answered {answeredCount}/{questions.length}
          </span>
        </div>
      </div>

      {/* Two-Zone OMR Simulation Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Main Active Question & OMR Bubbles */}
        <div className="lg:col-span-8 bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-6 sm:p-7 space-y-6 shadow-[0_8px_30px_rgba(30,27,24,0.04)] dark:shadow-none">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#DDD6C7] dark:border-[#332E28]">
            <div>
              <p className="text-xs font-mono text-[#787066] dark:text-[#9C9387] tabular-nums">
                Question {currentIndex + 1} of {questions.length} · {currentQuestion.chapterTitle}
              </p>
              <p className="mt-0.5 text-xs text-[#A64B33] dark:text-[#D4785E] font-medium">
                Topic: {currentQuestion.topic} · {currentQuestion.difficulty} ·{' '}
                {currentQuestion.questionType}
              </p>
            </div>

            <span className="font-mono text-xs font-semibold text-[#1E1B18] dark:text-[#F5F2EB] tabular-nums">
              +{paper.positiveMarks} /{' '}
              {paper.negativeMarks > 0 ? `-${paper.negativeMarks}` : '0'} Marks
            </span>
          </div>

          <div className="space-y-4">
            <p className="text-base sm:text-[17px] leading-relaxed font-medium text-[#1E1B18] dark:text-[#F5F2EB] whitespace-pre-line">
              {currentQuestion.prompt}
            </p>

            {currentQuestion.diagramRefId && (
              <div className="p-3 rounded-2xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3]">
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
                    className={`w-full flex items-start gap-3.5 p-3.5 rounded-2xl border text-left transition-all active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33] dark:focus-visible:outline-[#D4785E] ${
                      isSelected
                        ? 'bg-[#F9ECE8] dark:bg-[#D4785E]/15 border-[#A64B33] dark:border-[#D4785E] text-[#1E1B18] dark:text-[#F5F2EB] shadow-sm'
                        : 'bg-[#F2EDE2] dark:bg-[#24201C] border-[#DDD6C7] dark:border-[#332E28] text-[#1E1B18] dark:text-[#F5F2EB] hover:border-[#A64B33]/50 dark:hover:border-[#D4785E]/50'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full border font-mono text-xs font-semibold flex items-center justify-center shrink-0 transition-colors ${
                        isSelected
                          ? 'bg-[#A64B33] dark:bg-[#D4785E] border-[#A64B33] dark:border-[#D4785E] text-[#FAF8F3] dark:text-[#161412]'
                          : 'bg-[#FAF8F3] dark:bg-[#1E1B18] border-[#C9C0AE] dark:border-[#3D372F] text-[#575048] dark:text-[#CBC3B6]'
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
          <div className="pt-5 border-t border-[#DDD6C7] dark:border-[#332E28] flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                disabled={selectedOption === null}
                onClick={() => onClearAnswer(currentQuestion.id)}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] text-[#575048] dark:text-[#CBC3B6] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] disabled:opacity-45 transition-colors"
              >
                <Eraser className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Clear Bubble</span>
              </button>

              <button
                type="button"
                onClick={() => onToggleMarkForReview(currentQuestion.id)}
                aria-pressed={isMarked}
                className={`inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium rounded-xl border transition-colors ${
                  isMarked
                    ? 'bg-[#FAF0D7] dark:bg-[#2D2312] border-[#C78D20] text-[#8B5D11] dark:text-[#E8BA62]'
                    : 'bg-[#F2EDE2] dark:bg-[#24201C] border-[#DDD6C7] dark:border-[#332E28] text-[#575048] dark:text-[#CBC3B6] hover:border-[#C78D20]'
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
                className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] disabled:opacity-40 transition-colors"
              >
                <ChevronLeft className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Previous</span>
              </button>
              <button
                type="button"
                disabled={currentIndex >= questions.length - 1}
                onClick={() => onNavigateIndex(currentIndex + 1)}
                className="inline-flex items-center gap-1 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#FAF8F3] dark:text-[#1E1B18] disabled:opacity-40 transition-opacity"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Side Question Palette & Live Status Counts */}
        <aside className="lg:col-span-4 bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-5 space-y-5 lg:sticky lg:top-20 shadow-[0_8px_30px_rgba(30,27,24,0.04)] dark:shadow-none">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
              OMR Question Palette
            </h3>
            <span className="text-xs font-mono tabular-nums text-[#787066] dark:text-[#9C9387]">
              {questions.length} Items
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            <div className="p-2.5 rounded-xl border border-[#3D6B4F]/40 dark:border-[#6BA37F]/40 bg-[#EBF3EE] dark:bg-[#182920] flex items-center justify-between">
              <span className="text-[#2E543D] dark:text-[#7AB88F] font-medium">Answered</span>
              <span className="font-mono font-semibold tabular-nums text-[#2E543D] dark:text-[#7AB88F]">
                {answeredCount}
              </span>
            </div>
            <div className="p-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] flex items-center justify-between">
              <span className="text-[#575048] dark:text-[#CBC3B6] font-medium">Unanswered</span>
              <span className="font-mono font-semibold tabular-nums text-[#1E1B18] dark:text-[#F5F2EB]">
                {unansweredCount}
              </span>
            </div>
            <div className="p-2.5 rounded-xl border border-[#C78D20]/40 bg-[#FAF0D7] dark:bg-[#2D2312] flex items-center justify-between">
              <span className="text-[#8B5D11] dark:text-[#E8BA62] font-medium">Marked</span>
              <span className="font-mono font-semibold tabular-nums text-[#8B5D11] dark:text-[#E8BA62]">
                {markedCount}
              </span>
            </div>
            <div className="p-2.5 rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#2A2520] flex items-center justify-between">
              <span className="text-[#787066] dark:text-[#9C9387] font-medium">Not Visited</span>
              <span className="font-mono font-semibold tabular-nums text-[#787066] dark:text-[#9C9387]">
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
                  className={`relative h-9 rounded-xl border font-mono text-xs font-semibold tabular-nums transition-colors ${
                    isCurr
                      ? 'ring-2 ring-[#A64B33] dark:ring-[#D4785E] border-[#A64B33] dark:border-[#D4785E] bg-[#F9ECE8] dark:bg-[#D4785E]/20 text-[#1E1B18] dark:text-[#F5F2EB]'
                      : isRev
                        ? 'bg-[#FAF0D7] dark:bg-[#2D2312] border-[#C78D20] text-[#8B5D11] dark:text-[#E8BA62]'
                        : hasAnswer
                          ? 'bg-[#EBF3EE] dark:bg-[#182920] border-[#3D6B4F] dark:border-[#6BA37F] text-[#2E543D] dark:text-[#7AB88F]'
                          : 'bg-[#F2EDE2] dark:bg-[#24201C] border-[#DDD6C7] dark:border-[#332E28] text-[#575048] dark:text-[#CBC3B6]'
                  }`}
                >
                  {idx + 1}
                  {hasAnswer && isRev && (
                    <Flag
                      className="w-2.5 h-2.5 absolute top-0.5 right-0.5 text-[#3D6B4F] dark:text-[#7AB88F]"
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
            className="w-full py-2.5 px-4 rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] text-[#FAF8F3] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] dark:text-[#161412] text-xs font-semibold transition-colors"
          >
            Submit OMR Sheet
          </button>
        </aside>
      </div>

      {/* Submission Review Confirmation Modal */}
      {confirmOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="submit-omr-title"
          onClick={() => setConfirmOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-3xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] p-6 shadow-2xl space-y-5"
          >
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#A64B33] dark:text-[#D4785E] shrink-0 mt-0.5" strokeWidth={1.5} />
              <div>
                <h3
                  id="submit-omr-title"
                  className="text-base font-bold text-[#1E1B18] dark:text-[#F5F2EB]"
                >
                  Confirm Final OMR Submission
                </h3>
                <p className="mt-1 text-xs text-[#575048] dark:text-[#CBC3B6] leading-relaxed">
                  Submitting locks this attempt for {studentName} and creates an immutable Practice Sheet snapshot alongside the human Marking Scheme.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono tabular-nums">
              <div className="p-2.5 rounded-xl bg-[#EBF3EE] dark:bg-[#182920] text-[#2E543D] dark:text-[#7AB88F]">
                <span className="block text-base font-bold">{answeredCount}</span>
                <span>Answered</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#F2EDE2] dark:bg-[#24201C] text-[#575048] dark:text-[#CBC3B6]">
                <span className="block text-base font-bold">{unansweredCount}</span>
                <span>Unanswered</span>
              </div>
              <div className="p-2.5 rounded-xl bg-[#FAF0D7] dark:bg-[#2D2312] text-[#8B5D11] dark:text-[#E8BA62]">
                <span className="block text-base font-bold">{markedCount}</span>
                <span>Marked</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setConfirmOpen(false)}
                className="px-4 py-2 text-xs font-medium rounded-xl border border-[#DDD6C7] dark:border-[#332E28] text-[#575048] dark:text-[#CBC3B6]"
              >
                Continue Test
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmOpen(false);
                  onSubmitExam();
                }}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] text-[#FAF8F3] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] dark:text-[#161412]"
              >
                Lock &amp; View Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
