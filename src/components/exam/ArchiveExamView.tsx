import {Suspense, lazy, useEffect, useMemo, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {Archive, Download, Eye, FileText, Loader2, Lock} from 'lucide-react';
import {
  EXAM_QUESTIONS,
  SUBJECTIVE_QUESTIONS,
  SUBJECTS,
  type SubjectId,
} from '../../data/pcmbData';
import {loadSubjectMarkingScheme} from '../../data/markingSchemes/loadMarkingScheme';
import type {SubjectMarkingSchemeMap} from '../../data/markingSchemes/types';
import {ExamDiagram} from '../ExamDiagrams';
import {ChunkErrorBoundary} from '../ChunkErrorBoundary';
import {APPLE_SPRING, ScrollFocusHeading, ScrollRevealBand} from '../FluidPrimitives';
import {useRegisterBackLayer} from '../../hooks/useNavigationHistory';

const ExamPdfModal = lazy(() =>
  import('../ExamPdfModal').then((m) => ({default: m.ExamPdfModal})),
);

function isGraphDiagramId(diagramId?: string): boolean {
  if (!diagramId) return false;
  return /graph|plot|curve|resonance|feasible|lpp|area|menstrual|pyramids|pka/i.test(
    diagramId,
  );
}

interface ArchiveExamViewProps {
  initialSubjectId?: SubjectId;
}

export function ArchiveExamView({initialSubjectId = 'physics'}: ArchiveExamViewProps) {
  const prefersReduced = useReducedMotion();
  const [subjectId, setSubjectId] = useState<SubjectId>(initialSubjectId);
  const [showSchemeAnswers, setShowSchemeAnswers] = useState(true);
  const [schemeMap, setSchemeMap] = useState<SubjectMarkingSchemeMap | null>(null);
  const [loadingScheme, setLoadingScheme] = useState(false);
  const [pdfModal, setPdfModal] = useState<{
    open: boolean;
    mode: 'question_paper' | 'marking_scheme';
  }>({open: false, mode: 'question_paper'});

  useRegisterBackLayer(
    'archive-pdf-modal',
    pdfModal.open,
    `#exam/archive-pdf-${subjectId}`,
    () => setPdfModal((prev) => ({...prev, open: false})),
  );

  useEffect(() => {
    let active = true;
    setLoadingScheme(true);
    loadSubjectMarkingScheme(subjectId)
      .then((res) => {
        if (active) {
          setSchemeMap(res);
          setLoadingScheme(false);
        }
      })
      .catch(() => {
        if (active) setLoadingScheme(false);
      });
    return () => {
      active = false;
    };
  }, [subjectId]);

  const subject = SUBJECTS.find((s) => s.id === subjectId) ?? SUBJECTS[0];

  const sectionA = useMemo(
    () =>
      EXAM_QUESTIONS.filter((q) => q.subjectId === subjectId).sort(
        (a, b) => a.questionNumber - b.questionNumber,
      ),
    [subjectId],
  );

  const sectionBE = useMemo(
    () =>
      SUBJECTIVE_QUESTIONS.filter((q) => q.subjectId === subjectId).sort(
        (a, b) => a.questionNumber - b.questionNumber,
      ),
    [subjectId],
  );

  const paperAudit = useMemo(() => {
    const counts = {1: sectionA.length, 2: 0, 3: 0, 4: 0, 5: 0} as Record<number, number>;
    const orCounts = {1: 0, 2: 0, 3: 0, 4: 0, 5: 0} as Record<number, number>;
    let diagramCount = 0;
    let graphCount = 0;

    const recordVisual = (id?: string, svg?: string) => {
      if (!id && !svg) return;
      if (isGraphDiagramId(id)) {
        graphCount += 1;
      } else {
        diagramCount += 1;
      }
    };

    for (const q of sectionA) {
      recordVisual(q.diagramId, q.questionDiagramSvg);
    }
    for (const q of sectionBE) {
      counts[q.marks] = (counts[q.marks] ?? 0) + 1;
      if (q.orPrompt) orCounts[q.marks] = (orCounts[q.marks] ?? 0) + 1;
      recordVisual(q.diagramId, q.questionDiagramSvg);
      recordVisual(q.orDiagramId, q.orQuestionDiagramSvg);
    }

    const totalOr = Object.values(orCounts).reduce((a, b) => a + b, 0);
    const totalQuestions = sectionA.length + sectionBE.length;
    const totalMarks =
      sectionA.length + sectionBE.reduce((sum, q) => sum + q.marks, 0);

    return {
      counts,
      orCounts,
      totalOr,
      totalQuestions,
      totalMarks,
      diagramCount,
      graphCount,
    };
  }, [sectionA, sectionBE]);

  return (
    <div className="space-y-6">
      <ScrollRevealBand>
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-4 apple-surface">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <ScrollFocusHeading key={`archive-head-${subjectId}`}>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-q12-muted">
              <Archive className="w-3.5 h-3.5 text-q12-accent" strokeWidth={1.5} />
              <span>2026–27 SQP Archive</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-q12-ink">
              {subject.name} SQP · Code {subject.code}
            </h2>
            <p className="mt-1 text-xs text-q12-secondary">
              Board-pattern paper with internal <strong>OR</strong> on 2M/3M/5M and teacher-verified solutions.
            </p>
          </ScrollFocusHeading>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            {SUBJECTS.map((s) => {
              const active = s.id === subjectId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setSubjectId(s.id)}
                  aria-pressed={active}
                  className={`relative overflow-hidden px-3 py-1.5 text-xs font-medium q12-control-radius border transition-colors active:scale-[0.97] ${
                    active
                      ? 'text-q12-accent-ink border-q12-accent'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-accent/50 hover:text-q12-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="archive-subject-pill"
                      transition={prefersReduced ? {duration: 0.01} : APPLE_SPRING}
                      className="absolute inset-0 bg-q12-accent rounded-[11px] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{s.name}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Compact Live Paper-Audit Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2">
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border">
            <p className="text-[10px] font-mono uppercase text-q12-muted">1M (Sec A)</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.counts[1]} Qs · {paperAudit.orCounts[1]} OR
            </p>
          </div>
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border">
            <p className="text-[10px] font-mono uppercase text-q12-muted">2M</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.counts[2]} Qs · {paperAudit.orCounts[2]} OR
            </p>
          </div>
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border">
            <p className="text-[10px] font-mono uppercase text-q12-muted">3M</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.counts[3]} Qs · {paperAudit.orCounts[3]} OR
            </p>
          </div>
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border">
            <p className="text-[10px] font-mono uppercase text-q12-muted">4M Case</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.counts[4]} Qs · {paperAudit.orCounts[4]} OR
            </p>
          </div>
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border">
            <p className="text-[10px] font-mono uppercase text-q12-muted">5M Long</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.counts[5]} Qs · {paperAudit.orCounts[5]} OR
            </p>
          </div>
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border">
            <p className="text-[10px] font-mono uppercase text-q12-muted">Visuals</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.diagramCount} Diag · {paperAudit.graphCount} Graph
            </p>
          </div>
          <div className="px-3 py-2 q12-control-radius bg-q12-subtle border border-q12-border col-span-2 sm:col-span-1">
            <p className="text-[10px] font-mono uppercase text-q12-muted">Total</p>
            <p className="text-xs font-semibold text-q12-ink">
              {paperAudit.totalQuestions} Qs · {paperAudit.totalMarks}M · {paperAudit.totalOr} OR
            </p>
          </div>
        </div>

        <div className="pt-3 border-t border-q12-border flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setPdfModal({open: true, mode: 'question_paper'})}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent/50 transition-colors"
            >
              <Download className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>SQP PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPdfModal({open: true, mode: 'marking_scheme'})}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent/50 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Marking Scheme</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSchemeAnswers((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius bg-q12-success-soft border border-q12-success/40 text-q12-success"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>
              {showSchemeAnswers ? 'Hide Solutions' : 'Show Solutions'}
            </span>
          </button>
        </div>
        </div>
      </ScrollRevealBand>

      {/* View-Only Section A */}
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-4 apple-surface">
        <div className="flex items-center justify-between border-b border-q12-border pb-3">
          <ScrollFocusHeading>
            <h3 className="text-base font-semibold text-q12-ink">
              Section A ({sectionA.length} · 1M)
            </h3>
          </ScrollFocusHeading>
          <span className="inline-flex items-center gap-1 text-xs font-mono text-q12-muted">
            <Lock className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>Read-Only</span>
          </span>
        </div>

        <div className="divide-y divide-q12-border">
          {sectionA.map((q) => {
            const scheme = schemeMap?.[q.id];
            return (
              <div key={q.id} className="py-4 space-y-2.5 text-sm">
                <p className="font-medium text-q12-ink whitespace-pre-line">
                  <span className="font-mono font-bold mr-2">Q{q.questionNumber}.</span>
                  {q.prompt}
                </p>

                {(q.diagramId || q.questionDiagramSvg) && (
                  <div className="max-w-lg">
                    <ExamDiagram diagramId={q.diagramId} svg={q.questionDiagramSvg} />
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-xs text-q12-secondary">
                  {q.options.map((opt, idx) => (
                    <div
                      key={idx}
                      className="px-3 py-1.5 q12-control-radius border border-q12-border bg-q12-subtle"
                    >
                      <strong className="mr-1.5">({String.fromCharCode(65 + idx)})</strong>
                      <span>{opt}</span>
                    </div>
                  ))}
                </div>

                {showSchemeAnswers && (
                  <div className="p-3 q12-control-radius bg-q12-success-soft border border-q12-success/40 text-xs space-y-1">
                    <p className="font-semibold text-q12-success">
                      Teacher-Verified Answer: ({String.fromCharCode(65 + q.correctIndex)}){' '}
                      {q.options[q.correctIndex]}
                    </p>
                    {scheme?.exactModelAnswer && (
                      <p className="text-q12-ink">{scheme.exactModelAnswer}</p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* View-Only Sections B to E */}
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-4 apple-surface">
        <div className="flex items-center justify-between border-b border-q12-border pb-3">
          <ScrollFocusHeading>
            <h3 className="text-base font-semibold text-q12-ink">
              Sections B–E ({sectionBE.length} Qs · {paperAudit.totalOr} OR)
            </h3>
          </ScrollFocusHeading>
          {loadingScheme && <Loader2 className="w-4 h-4 animate-spin text-q12-accent" />}
        </div>

        <div className="divide-y divide-q12-border">
          {sectionBE.map((q) => {
            const scheme = schemeMap?.[q.id];
            return (
              <div key={q.id} className="py-5 space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-q12-muted">
                  <span>
                    Q{q.questionNumber} · Section {q.sectionCode} · {q.chapterTag}
                  </span>
                  <span className="font-semibold text-q12-ink">
                    [{q.marks} Marks{q.orPrompt ? ' · Internal OR' : ''}]
                  </span>
                </div>

                {q.caseContext && (
                  <p className="p-3 q12-control-radius bg-q12-subtle border border-q12-border text-xs text-q12-secondary whitespace-pre-line">
                    {q.caseContext}
                  </p>
                )}

                <p className="font-medium text-q12-ink whitespace-pre-line">
                  {q.prompt}
                </p>

                {(q.diagramId || q.questionDiagramSvg) && (
                  <div className="max-w-lg">
                    <ExamDiagram diagramId={q.diagramId} svg={q.questionDiagramSvg} />
                  </div>
                )}

                {q.orPrompt && (
                  <div className="space-y-2.5 pt-1">
                    <div className="flex items-center gap-3 text-[11px] font-mono font-bold tracking-widest text-q12-accent">
                      <span className="h-px flex-1 bg-q12-border" />
                      <span>OR</span>
                      <span className="h-px flex-1 bg-q12-border" />
                    </div>
                    <p className="font-medium text-q12-ink whitespace-pre-line">
                      {q.orPrompt}
                    </p>
                    {(q.orDiagramId || q.orQuestionDiagramSvg) && (
                      <div className="max-w-lg">
                        <ExamDiagram
                          diagramId={q.orDiagramId}
                          svg={q.orQuestionDiagramSvg}
                        />
                      </div>
                    )}
                  </div>
                )}

                {showSchemeAnswers && scheme && (
                  <div className="p-3.5 q12-control-radius bg-q12-success-soft border border-q12-success/40 text-xs space-y-3">
                    <div className="space-y-1.5">
                      <p className="font-semibold text-q12-success">
                        {q.orPrompt
                          ? 'Step-Wise Marking Scheme — Option (a):'
                          : 'Step-Wise Marking Scheme:'}
                      </p>
                      <ul className="list-disc list-inside text-q12-ink space-y-0.5">
                        {scheme.stepMarks.map((st, sIdx) => (
                          <li key={sIdx}>
                            {st.label} (+{st.marks}m)
                          </li>
                        ))}
                      </ul>
                      <p className="text-q12-ink whitespace-pre-line">
                        <strong>Model Answer:</strong> {scheme.exactModelAnswer}
                      </p>
                      {scheme.finalAnswerValue && (
                        <p className="font-mono font-semibold text-q12-success">
                          Final Answer: {scheme.finalAnswerValue}
                        </p>
                      )}
                      {scheme.diagramSvg && (
                        <div className="pt-1 max-w-lg">
                          <ExamDiagram svg={scheme.diagramSvg} />
                        </div>
                      )}
                    </div>

                    {q.orPrompt && scheme.orModelAnswer && (
                      <div className="pt-3 border-t border-q12-success/30 space-y-1.5">
                        <p className="font-semibold text-q12-success">
                          Step-Wise Marking Scheme — OR Option (b):
                        </p>
                        {scheme.orStepMarks && scheme.orStepMarks.length > 0 && (
                          <ul className="list-disc list-inside text-q12-ink space-y-0.5">
                            {scheme.orStepMarks.map((st, sIdx) => (
                              <li key={sIdx}>
                                {st.label} (+{st.marks}m)
                              </li>
                            ))}
                          </ul>
                        )}
                        <p className="text-q12-ink whitespace-pre-line">
                          <strong>Model Answer (OR):</strong> {scheme.orModelAnswer}
                        </p>
                        {scheme.orFinalAnswerValue && (
                          <p className="font-mono font-semibold text-q12-success">
                            Final Answer (OR): {scheme.orFinalAnswerValue}
                          </p>
                        )}
                        {scheme.orDiagramSvg && (
                          <div className="pt-1 max-w-lg">
                            <ExamDiagram svg={scheme.orDiagramSvg} />
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {pdfModal.open && (
        <ChunkErrorBoundary fallbackLabel="PDF Export Modal">
          <Suspense
            fallback={
              <div className="fixed inset-0 z-50 bg-q12-overlay q12-modal-backdrop flex items-center justify-center">
                <Loader2 className="w-7 h-7 animate-spin text-q12-accent" />
              </div>
            }
          >
            <ExamPdfModal
              isOpen={pdfModal.open}
              subjectId={subjectId}
              mode={pdfModal.mode}
              canViewMarkingScheme
              onClose={() => setPdfModal((prev) => ({...prev, open: false}))}
              onSwitchMode={(mode) => setPdfModal({open: true, mode})}
            />
          </Suspense>
        </ChunkErrorBoundary>
      )}
    </div>
  );
}
