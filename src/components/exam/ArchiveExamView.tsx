import {useEffect, useMemo, useState} from 'react';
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
import {ExamPdfModal} from '../ExamPdfModal';
import {useRegisterBackLayer} from '../../hooks/useNavigationHistory';

interface ArchiveExamViewProps {
  initialSubjectId?: SubjectId;
}

export function ArchiveExamView({initialSubjectId = 'physics'}: ArchiveExamViewProps) {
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

  return (
    <div className="space-y-6">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-xs font-mono text-q12-muted">
              <Archive className="w-3.5 h-3.5 text-q12-accent" strokeWidth={1.5} />
              <span>2026–27 Legacy SQP Archive · Strictly View-Only (Non-Interactive)</span>
            </div>
            <h2 className="mt-1 text-xl font-bold text-q12-ink">
              CBSE 2026–27 SQP Archive — {subject.name} (Code {subject.code})
            </h2>
            <p className="mt-1 text-xs text-q12-secondary">
              Historical reference from Quadra 12 v2.6.2. Read the complete Section A–E questions,
              diagrams, and verified step-marking scheme below or export the printable PDFs. Live
              interactive testing runs exclusively on our live OMR &amp; Practice modes.
            </p>
          </div>

          <div className="flex flex-wrap gap-1.5 shrink-0">
            {SUBJECTS.map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setSubjectId(s.id)}
                className={`px-3 py-1.5 text-xs font-medium q12-control-radius border transition-colors ${
                  s.id === subjectId
                    ? 'bg-q12-accent text-q12-accent-ink border-q12-accent'
                    : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-accent/50'
                }`}
              >
                {s.name}
              </button>
            ))}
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
              <span>Legacy SQP Question PDF</span>
            </button>
            <button
              type="button"
              onClick={() => setPdfModal({open: true, mode: 'marking_scheme'})}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent/50 transition-colors"
            >
              <FileText className="w-3.5 h-3.5" strokeWidth={1.5} />
              <span>Legacy Marking Scheme PDF</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => setShowSchemeAnswers((prev) => !prev)}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius bg-q12-success-soft border border-q12-success/40 text-q12-success"
          >
            <Eye className="w-3.5 h-3.5" strokeWidth={1.5} />
            <span>
              {showSchemeAnswers ? 'Hide Scheme Solutions' : 'Show Scheme Solutions'}
            </span>
          </button>
        </div>
      </div>

      {/* View-Only Section A */}
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
        <div className="flex items-center justify-between border-b border-q12-border pb-3">
          <h3 className="text-base font-semibold text-q12-ink">
            Section A ({sectionA.length} Questions · View-Only Reference)
          </h3>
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
                  <div className="p-2.5 q12-card-radius border exam-diagram-plate max-w-lg">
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
                      Verified Answer: ({String.fromCharCode(65 + q.correctIndex)}){' '}
                      {q.options[q.correctIndex]}
                    </p>
                    {scheme?.exactModelAnswer && (
                      <p className="text-q12-ink">
                        {scheme.exactModelAnswer}
                      </p>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* View-Only Sections B to E */}
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
        <div className="flex items-center justify-between border-b border-q12-border pb-3">
          <h3 className="text-base font-semibold text-q12-ink">
            Sections B–E Subjective Questions ({sectionBE.length} Questions · View-Only Reference)
          </h3>
          {loadingScheme && <Loader2 className="w-4 h-4 animate-spin text-q12-accent" />}
        </div>

        <div className="divide-y divide-q12-border">
          {sectionBE.map((q) => {
            const scheme = schemeMap?.[q.id];
            return (
              <div key={q.id} className="py-4 space-y-2.5 text-sm">
                <div className="flex items-center justify-between gap-2 text-xs font-mono text-q12-muted">
                  <span>
                    Q{q.questionNumber} · Section {q.sectionCode} · {q.chapterTag}
                  </span>
                  <span className="font-semibold">[{q.marks} Marks]</span>
                </div>
                {q.caseContext && (
                  <p className="p-3 q12-control-radius bg-q12-subtle border border-q12-border text-xs text-q12-secondary">
                    {q.caseContext}
                  </p>
                )}
                <p className="font-medium text-q12-ink whitespace-pre-line">
                  {q.prompt}
                </p>
                {q.orPrompt && (
                  <p className="text-xs sm:text-sm text-q12-secondary italic whitespace-pre-line">
                    OR: {q.orPrompt}
                  </p>
                )}

                {showSchemeAnswers && scheme && (
                  <div className="p-3 q12-control-radius bg-q12-success-soft border border-q12-success/40 text-xs space-y-1.5">
                    <p className="font-semibold text-q12-success">
                      Step-Wise Marking Scheme:
                    </p>
                    <ul className="list-disc list-inside text-q12-ink">
                      {scheme.stepMarks.map((st, sIdx) => (
                        <li key={sIdx}>
                          {st.label} (+{st.marks}m)
                        </li>
                      ))}
                    </ul>
                    <p className="text-q12-ink whitespace-pre-line">
                      <strong>Model Answer:</strong> {scheme.exactModelAnswer}
                    </p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <ExamPdfModal
        isOpen={pdfModal.open}
        subjectId={subjectId}
        mode={pdfModal.mode}
        canViewMarkingScheme
        onClose={() => setPdfModal((prev) => ({...prev, open: false}))}
        onSwitchMode={(mode) => setPdfModal({open: true, mode})}
      />
    </div>
  );
}
