import {useEffect, useMemo, useRef, useState} from 'react';
import {createPortal} from 'react-dom';
import {CheckCircle2, Download, Loader2, Printer, X} from 'lucide-react';
import type {ChapterDerivationItem, ChapterStudyBundle} from '../data/v3Types';
import type {ChapterItem, SubjectConfig} from '../data/pcmbData';
import {getDiagramMetadata} from '../data/v3Diagrams';
import {ExamDiagram} from './ExamDiagrams';
import {exportElementToA4Pdf} from '../utils/pdfExporter';
import {APP_VERSION} from '../constants/version';

export type A4SheetMode = 'formula' | 'derivation';

interface A4StudySheetModalProps {
  isOpen: boolean;
  subject: SubjectConfig;
  /** Single chapter mode when provided; otherwise prints all provided entries. */
  entries: {chapter: ChapterItem; bundle: ChapterStudyBundle}[];
  initialMode: A4SheetMode;
  onClose: () => void;
}

interface StepMarkRow {
  label: string;
  marks: number;
}

function formatHalfMarks(val: number): string {
  if (Number.isInteger(val)) return `${val}m`;
  const whole = Math.floor(val);
  return whole > 0 ? `${whole}½m` : '½m';
}

function parseTargetBoardMarks(raw: string): number {
  const matches = raw.match(/(\d+)\s*M/gi);
  if (!matches || matches.length === 0) return 3;
  // Take highest canonical tier (e.g. "3M / 5M" -> 5M, "3M" -> 3M, "2M" -> 2M)
  const nums = matches
    .map((m) => parseInt(m, 10))
    .filter((n) => n === 2 || n === 3 || n === 5);
  if (nums.length === 0) return 3;
  return Math.max(...nums);
}

/**
 * Generates an accurate CBSE step-marking breakdown whose entries sum strictly
 * to the target board mark count (2M, 3M, or 5M).
 */
function buildStepMarkingForDerivation(
  deriv: ChapterDerivationItem,
): {totalMarks: number; rows: StepMarkRow[]} {
  const totalMarks = parseTargetBoardMarks(deriv.typicalBoardMarks || '3M');
  const hasDiagram = Boolean(deriv.diagramRefId);

  if (totalMarks === 2) {
    return {
      totalMarks: 2,
      rows: [
        {
          label: hasDiagram
            ? 'Labelled setup diagram / principle statement'
            : 'Given setup, assumptions & governing principle',
          marks: 0.5,
        },
        {label: 'Core substitution & intermediate step', marks: 1},
        {label: 'Boxed final result with proper SI units', marks: 0.5},
      ],
    };
  }

  if (totalMarks === 5) {
    return {
      totalMarks: 5,
      rows: [
        {
          label: hasDiagram
            ? 'Neat labelled diagram / geometry setup'
            : 'Aim, given configuration & assumptions',
          marks: 1,
        },
        {label: 'Governing law / principle & initial equation', marks: 1},
        {label: 'Complete intermediate derivation steps', marks: 1.5},
        {label: 'Final boxed formula with units / vector form', marks: 1},
        {label: 'Special case / graph interpretation / significance', marks: 0.5},
      ],
    };
  }

  // Standard 3M CBSE derivation rubric
  return {
    totalMarks: 3,
    rows: [
      {
        label: hasDiagram
          ? 'Labelled diagram & governing principle'
          : 'Given setup & governing principle',
        marks: 0.5,
      },
      {label: 'Key mathematical setup & intermediate algebra', marks: 1.5},
      {label: 'Final boxed result with proper units / sign convention', marks: 1},
    ],
  };
}

function getBundleDerivations(bundle: ChapterStudyBundle): ChapterDerivationItem[] {
  return [
    ...(bundle.physicsDerivations ?? []),
    ...(bundle.chemistryDerivations ?? []),
    ...(bundle.mathsDerivations ?? []),
  ];
}

export function A4StudySheetModal({
  isOpen,
  subject,
  entries,
  initialMode,
  onClose,
}: A4StudySheetModalProps) {
  const [sheetMode, setSheetMode] = useState<A4SheetMode>(initialMode);
  const [isExporting, setIsExporting] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const docRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSheetMode(initialMode);
  }, [initialMode, isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isOpen, onClose]);

  const singleChapter = entries.length === 1 ? entries[0].chapter : null;

  const sheetTitle = useMemo(() => {
    const label = sheetMode === 'formula' ? 'Formula Sheet' : 'Derivation Sheet';
    if (singleChapter) {
      return `${subject.name} · Ch ${singleChapter.number} — ${label}`;
    }
    return `${subject.name} (Code ${subject.code}) — Complete ${label}`;
  }, [sheetMode, singleChapter, subject]);

  const handleDownloadPdf = async () => {
    if (!docRef.current || isExporting) return;
    setIsExporting(true);
    setFeedback(null);
    const safeSubject = subject.name.replace(/[^A-Za-z0-9]+/g, '-');
    const chapterToken = singleChapter ? `Ch${singleChapter.number}-` : 'Full-';
    const modeToken = sheetMode === 'formula' ? 'Formula-Sheet' : 'Derivation-Sheet';
    const filename = `Quadra12-${safeSubject}-${chapterToken}${modeToken}-A4.pdf`;
    try {
      const res = await exportElementToA4Pdf(docRef.current, {
        filename,
        documentTitle: `Quadra 12 v${APP_VERSION} · ${sheetTitle}`,
      });
      setFeedback(`Saved to ${res.savedTo} (${res.pageCount} A4 page${res.pageCount === 1 ? '' : 's'})`);
      window.setTimeout(() => setFeedback(null), 6000);
    } catch (err) {
      if (window.QuadraAndroid?.saveBase64File) {
        setFeedback(
          err instanceof Error
            ? err.message
            : 'Could not save PDF. Please allow storage permission and try again.',
        );
      } else {
        window.print();
      }
    } finally {
      setIsExporting(false);
    }
  };

  if (!isOpen || typeof document === 'undefined') return null;

  const modal = (
    <div
      id="a4-study-sheet-portal"
      className="fixed inset-0 z-[90] overflow-y-auto bg-q12-overlay q12-modal-backdrop flex flex-col items-center justify-start p-3 sm:p-6 print:p-0 print:bg-white print:static print:inset-auto print:backdrop-blur-none"
      role="dialog"
      aria-modal="true"
      aria-labelledby="a4-sheet-modal-title"
      onClick={onClose}
    >
      {/* Floating Control Toolbar (Hidden on print) */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-[820px] bg-q12-surface border border-q12-border q12-card-radius px-4 sm:px-5 py-3 mb-4 shadow-xl flex flex-wrap items-center justify-between gap-3 sticky top-2 z-10 print:hidden"
      >
        <div className="min-w-0">
          <h2
            id="a4-sheet-modal-title"
            className="text-sm sm:text-base font-semibold text-q12-ink truncate"
            style={{fontFamily: 'var(--font-display)'}}
          >
            {sheetTitle}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex q12-control-radius p-0.5 bg-q12-subtle border border-q12-border text-xs">
            <button
              type="button"
              onClick={() => setSheetMode('formula')}
              className={`px-2.5 py-1 q12-control-radius font-semibold transition-colors ${
                sheetMode === 'formula'
                  ? 'bg-q12-accent text-q12-accent-ink shadow-xs'
                  : 'text-q12-secondary hover:text-q12-ink'
              }`}
            >
              Formulas
            </button>
            <button
              type="button"
              onClick={() => setSheetMode('derivation')}
              className={`px-2.5 py-1 q12-control-radius font-semibold transition-colors ${
                sheetMode === 'derivation'
                  ? 'bg-q12-accent text-q12-accent-ink shadow-xs'
                  : 'text-q12-secondary hover:text-q12-ink'
              }`}
            >
              Derivations
            </button>
          </div>

          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent transition-colors"
          >
            <Printer className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Print</span>
          </button>

          <button
            type="button"
            disabled={isExporting}
            onClick={handleDownloadPdf}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold q12-control-radius bg-q12-success hover:opacity-90 disabled:opacity-60 text-white shadow-xs transition-all"
          >
            {isExporting ? (
              <>
                <Loader2 className="w-3.5 h-3.5 animate-spin" aria-hidden="true" />
                <span>Saving...</span>
              </>
            ) : (
              <>
                <Download className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Download PDF</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close A4 Study Sheet"
            className="p-1.5 text-q12-muted hover:text-q12-ink q12-control-radius hover:bg-q12-elevated transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {feedback && (
          <div className="w-full pt-2 border-t border-q12-border text-[11px] font-semibold text-q12-success flex items-center gap-1.5">
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>{feedback}</span>
          </div>
        )}
      </div>

      {/* Printable A4 Handwritten Notebook Paper (Always light paper + dark ink) */}
      <div
        ref={docRef}
        id="printable-a4-study-sheet"
        className="w-full max-w-[794px] bg-[#FFFEFA] text-[#1B1F2A] shadow-2xl rounded-xl border border-[#D8D0C0] px-6 sm:px-10 py-8 print:shadow-none print:border-none print:rounded-none print:p-0 print:max-w-none font-serif"
        style={{
          backgroundImage:
            'linear-gradient(to right, transparent 42px, rgba(166, 75, 51, 0.24) 42px, rgba(166, 75, 51, 0.24) 43.5px, transparent 43.5px)',
        }}
      >
        <div className="pl-7 space-y-6">
          {/* Running Notebook Header */}
          <div
            data-pdf-block
            className="border-b-2 border-[#1B1F2A] pb-3 flex flex-wrap items-end justify-between gap-2"
          >
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#8D4F40]">
                Quadra 12 v{APP_VERSION}
              </p>
              <h1
                className="mt-1 text-xl sm:text-2xl font-bold text-[#1B1F2A] tracking-tight"
                style={{fontFamily: '"Playfair Display", Georgia, serif'}}
              >
                {sheetMode === 'formula' ? 'Formulas' : 'Derivations'}
              </h1>
              <p className="text-xs italic text-[#3F4554]">
                {subject.name} ({subject.code})
                {singleChapter
                  ? ` · Ch ${singleChapter.number}: ${singleChapter.title}`
                  : ` · ${entries.length} Chapters`}
              </p>
            </div>
            <div className="text-right font-mono text-[10px] text-[#4B5563]">
              <p className="font-semibold text-[#1B1F2A]">
                {sheetMode === 'formula' ? 'A4 Revision' : 'CBSE Step Marking'}
              </p>
              <p>Class XII · 2026–27</p>
            </div>
          </div>

          {/* Chapter Sections */}
          {entries.map(({chapter, bundle}, entryIdx) => {
            const derivations = getBundleDerivations(bundle);
            const hasFormulas =
              (bundle.physicsFormulas?.length ?? 0) > 0 ||
              (bundle.chemistryItems?.length ?? 0) > 0 ||
              (bundle.biologyItems?.length ?? 0) > 0 ||
              (bundle.mathsFormulas?.length ?? 0) > 0 ||
              (bundle.mathsMethods?.length ?? 0) > 0;

            return (
              <div
                key={chapter.id}
                className={entryIdx > 0 ? 'pt-4 border-t border-dashed border-[#C7BEAC] space-y-4' : 'space-y-4'}
              >
                <div
                  data-pdf-block
                  data-pdf-page-break={entryIdx > 0 ? 'true' : undefined}
                  className="border-b border-[#8D4F40]/60 pb-1.5 flex flex-wrap items-baseline justify-between gap-2"
                >
                  <h2
                    className="text-base sm:text-lg font-bold text-[#1B1F2A] underline decoration-[#A64B33]/50 decoration-2 underline-offset-4"
                    style={{fontFamily: '"Playfair Display", Georgia, serif'}}
                  >
                    Ch {chapter.number}. {chapter.title}
                  </h2>
                  <span className="font-mono text-[10px] text-[#525A6B]">
                    {chapter.unit}
                  </span>
                </div>

                {sheetMode === 'formula' ? (
                  /* ==================== FORMULA SHEET (COMPACT 1–2 A4 PAGES) ==================== */
                  <div className="space-y-3">
                    <p
                      data-pdf-block
                      className="text-[11.5px] italic text-[#374151] leading-relaxed"
                    >
                      {bundle.summary}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {bundle.physicsFormulas?.map((pf, idx) => (
                        <div
                          key={pf.id}
                          data-pdf-block
                          className="print-avoid-break border border-[#CBD5E1] bg-white rounded-md p-2.5 space-y-1.5"
                        >
                          <p className="text-[11.5px] font-bold text-[#1B1F2A] border-b border-[#E5E7EB] pb-0.5">
                            {idx + 1}. {pf.title}
                          </p>
                          <div className="px-2 py-1.5 border border-[#1B1F2A] bg-[#F8F6F0] font-mono text-[11px] font-semibold text-[#111827]">
                            {pf.equation}
                          </div>
                          {pf.symbols.length > 0 && (
                            <p className="text-[9.5px] font-mono text-[#374151] leading-snug">
                              {pf.symbols
                                .map((s) => `${s.symbol}: ${s.meaning} [${s.siUnit}]`)
                                .join(' · ')}
                            </p>
                          )}
                          <p className="text-[10px] italic text-[#4B5563]">
                            Note: {pf.applicability}
                          </p>
                          {pf.diagramRefId && (
                            <div className="pt-1 bg-white">
                              <ExamDiagram diagramId={pf.diagramRefId} />
                            </div>
                          )}
                        </div>
                      ))}

                      {bundle.mathsFormulas?.map((mf, idx) => (
                        <div
                          key={mf.id}
                          data-pdf-block
                          className="print-avoid-break border border-[#CBD5E1] bg-white rounded-md p-2.5 space-y-1.5"
                        >
                          <p className="text-[11.5px] font-bold text-[#1B1F2A] border-b border-[#E5E7EB] pb-0.5">
                            {idx + 1}. {mf.title}
                          </p>
                          <div className="px-2 py-1.5 border border-[#1B1F2A] bg-[#F8F6F0] font-mono text-[11px] font-semibold text-[#111827]">
                            {mf.expression}
                          </div>
                          <p className="text-[10px] italic text-[#374151]">
                            Domain: {mf.domainAndConditions}
                          </p>
                          <p className="text-[9.5px] text-[#4B5563]">
                            Ex: {mf.workedExample}
                          </p>
                        </div>
                      ))}

                      {bundle.mathsMethods?.map((mm, idx) => (
                        <div
                          key={mm.id}
                          data-pdf-block
                          className="print-avoid-break border border-[#CBD5E1] bg-white rounded-md p-2.5 space-y-1.5"
                        >
                          <p className="text-[11.5px] font-bold text-[#1B1F2A] border-b border-[#E5E7EB] pb-0.5">
                            Method {idx + 1}: {mm.questionTypeTitle}
                          </p>
                          <div className="px-2 py-1.5 border border-[#1B1F2A] bg-[#F8F6F0] font-mono text-[10.5px] font-semibold text-[#111827]">
                            {mm.standardForm}
                          </div>
                          <ol className="list-decimal list-inside text-[10px] text-[#1F2937] space-y-0.5">
                            {mm.stepByStepMethod.slice(0, 4).map((st, sIdx) => (
                              <li key={sIdx}>{st}</li>
                            ))}
                          </ol>
                        </div>
                      ))}

                      {bundle.chemistryItems?.map((ci, idx) => (
                        <div
                          key={ci.id}
                          data-pdf-block
                          className="print-avoid-break border border-[#CBD5E1] bg-white rounded-md p-2.5 space-y-1.5"
                        >
                          <p className="text-[11.5px] font-bold text-[#1B1F2A] border-b border-[#E5E7EB] pb-0.5">
                            {idx + 1}. {ci.title}
                          </p>
                          <div className="px-2 py-1.5 border border-[#1B1F2A] bg-[#F8F6F0] font-mono text-[10.5px] font-semibold text-[#111827]">
                            {ci.equationOrReaction}
                          </div>
                          <p className="text-[10px] italic text-[#374151]">
                            Conditions: {ci.conditionsOrUnits} · {ci.reagentsOrSymbols.join(', ')}
                          </p>
                          <p className="text-[9.5px] text-[#4B5563]">
                            Outcome: {ci.productOrOutcome}
                          </p>
                          {ci.diagramRefId && (
                            <div className="pt-1 bg-white">
                              <ExamDiagram diagramId={ci.diagramRefId} />
                            </div>
                          )}
                        </div>
                      ))}

                      {bundle.biologyItems?.map((bi, idx) => (
                        <div
                          key={bi.id}
                          data-pdf-block
                          className="print-avoid-break border border-[#CBD5E1] bg-white rounded-md p-2.5 space-y-1.5"
                        >
                          <p className="text-[11.5px] font-bold text-[#1B1F2A] border-b border-[#E5E7EB] pb-0.5">
                            {idx + 1}. {bi.title}
                          </p>
                          <p className="text-[10.5px] italic text-[#1F2937]">
                            {bi.coreStatementOrLaw}
                          </p>
                          {bi.quantitativeFormulaOrCross && (
                            <div className="px-2 py-1 border border-[#1B1F2A] bg-[#F8F6F0] font-mono text-[10.5px] font-semibold text-[#111827]">
                              {bi.quantitativeFormulaOrCross}
                            </div>
                          )}
                          <ul className="list-disc list-inside text-[9.5px] text-[#374151] space-y-0.5">
                            {bi.structuredStepsOrLabels.slice(0, 4).map((st, sIdx) => (
                              <li key={sIdx}>{st}</li>
                            ))}
                          </ul>
                          {bi.diagramRefId && (
                            <div className="pt-1 bg-white">
                              <ExamDiagram diagramId={bi.diagramRefId} />
                            </div>
                          )}
                        </div>
                      ))}
                    </div>

                    {!hasFormulas && (
                      <p className="text-xs italic text-[#4B5563]">
                        Refer to the Study Library diagrams for this chapter.
                      </p>
                    )}

                    {/* Mini key diagram strip when single chapter has diagrams */}
                    {singleChapter && bundle.diagramIds.length > 0 && (
                      <div
                        data-pdf-block
                        className="print-avoid-break pt-2 border-t border-[#CBD5E1] space-y-2"
                      >
                        <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#8D4F40]">
                          Key Chapter Diagram Reference
                        </p>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                          {bundle.diagramIds.slice(0, 2).map((dId) => {
                            const meta = getDiagramMetadata(dId);
                            return (
                              <div
                                key={dId}
                                className="border border-[#CBD5E1] rounded p-2 bg-white space-y-1"
                              >
                                {meta && (
                                  <p className="text-[10px] font-semibold text-[#1B1F2A]">
                                    {meta.title}
                                  </p>
                                )}
                                <ExamDiagram diagramId={dId} />
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  /* ==================== DERIVATION SHEET (ELABORATE + CBSE STEP-MARKING) ==================== */
                  <div className="space-y-5">
                    {derivations.length > 0 ? (
                      derivations.map((deriv, dIdx) => {
                        const rubric = buildStepMarkingForDerivation(deriv);
                        return (
                          <article
                            key={deriv.id}
                            data-pdf-block
                            className="print-avoid-break border border-[#1B1F2A]/70 bg-white rounded-md p-4 space-y-3"
                          >
                            <div className="flex flex-wrap items-start justify-between gap-2 border-b-2 border-[#1B1F2A] pb-1.5">
                              <h3
                                className="text-sm sm:text-base font-bold text-[#1B1F2A]"
                                style={{fontFamily: '"Playfair Display", Georgia, serif'}}
                              >
                                Derivation {dIdx + 1}: {deriv.title}
                              </h3>
                              <span className="font-mono text-[10.5px] font-bold px-2 py-0.5 border border-[#8D4F40] text-[#8D4F40] bg-[#FDF8F6]">
                                [{rubric.totalMarks} Marks · CBSE Pattern]
                              </span>
                            </div>

                            <div className="text-[11.5px] space-y-1 text-[#1F2937]">
                              <p>
                                <strong className="uppercase font-mono text-[10px] text-[#8D4F40] mr-1">
                                  Aim:
                                </strong>
                                <span className="italic">{deriv.conceptObjective}</span>
                              </p>
                              <p>
                                <strong className="uppercase font-mono text-[10px] text-[#8D4F40] mr-1">
                                  Given / Setup:
                                </strong>
                                {deriv.givenSetup}
                              </p>
                              {deriv.assumptionsAndConditions.length > 0 && (
                                <p className="text-[10.5px] text-[#374151]">
                                  <strong>Assumptions:</strong>{' '}
                                  {deriv.assumptionsAndConditions.join(' · ')}
                                </p>
                              )}
                              {deriv.physicalPrinciplesUsed.length > 0 && (
                                <p className="text-[10.5px] text-[#374151]">
                                  <strong>Principles Used:</strong>{' '}
                                  {deriv.physicalPrinciplesUsed.join(' · ')}
                                </p>
                              )}
                            </div>

                            {deriv.diagramRefId && (
                              <div className="border border-[#CBD5E1] rounded p-2 bg-white max-w-md mx-auto">
                                <ExamDiagram diagramId={deriv.diagramRefId} />
                                {deriv.diagramDescription && (
                                  <p className="mt-1 text-center text-[9.5px] italic text-[#4B5563]">
                                    Fig: {deriv.diagramDescription}
                                  </p>
                                )}
                              </div>
                            )}

                            <div className="space-y-1">
                              <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#1B1F2A] underline underline-offset-2">
                                Step-by-Step Derivation
                              </p>
                              <ol className="list-decimal list-inside space-y-1 text-[11.5px] italic text-[#1B1F2A] leading-relaxed">
                                {deriv.stepByStepSteps.map((st, sIdx) => (
                                  <li key={sIdx}>{st}</li>
                                ))}
                              </ol>
                            </div>

                            {deriv.intermediateResults.length > 0 && (
                              <p className="text-[10.5px] font-mono text-[#374151] bg-[#F8F6F0] px-2.5 py-1.5 border border-[#DDD6C7]">
                                <strong>Key Intermediate Steps:</strong>{' '}
                                {deriv.intermediateResults.join('  |  ')}
                              </p>
                            )}

                            {/* Double-bordered Boxed Final Result */}
                            <div className="border-2 border-double border-[#1B1F2A] bg-[#F8F6F0] px-3 py-2 text-center">
                              <p className="font-mono text-[9.5px] uppercase tracking-[0.15em] text-[#8D4F40] font-bold">
                                Final Result (With Units)
                              </p>
                              <p className="mt-0.5 font-mono text-xs sm:text-sm font-bold text-[#111827]">
                                {deriv.finalFormulaWithUnits}
                              </p>
                            </div>

                            {/* Explicit CBSE Step-Marking Breakdown Table */}
                            <div className="border border-[#CBD5E1] rounded overflow-hidden">
                              <div className="px-2.5 py-1 bg-[#F3EFE6] border-b border-[#CBD5E1] flex items-center justify-between font-mono text-[10px] font-bold text-[#1B1F2A]">
                                <span>CBSE Step-Marking Breakdown</span>
                                <span>Total: {rubric.totalMarks} Marks</span>
                              </div>
                              <div className="divide-y divide-[#E5E7EB]">
                                {rubric.rows.map((row, rIdx) => (
                                  <div
                                    key={rIdx}
                                    className="px-2.5 py-1 flex items-center justify-between gap-2 text-[10.5px]"
                                  >
                                    <span className="text-[#1F2937]">
                                      {rIdx + 1}. {row.label}
                                    </span>
                                    <span className="font-mono font-bold text-[#8D4F40] shrink-0">
                                      [{formatHalfMarks(row.marks)}]
                                    </span>
                                  </div>
                                ))}
                              </div>
                            </div>

                            {(deriv.specialCases.length > 0 || deriv.commonMistakes.length > 0) && (
                              <div className="text-[10px] text-[#374151] space-y-0.5 pt-1 border-t border-dotted border-[#CBD5E1]">
                                {deriv.specialCases.length > 0 && (
                                  <p>
                                    <strong>Special Cases:</strong> {deriv.specialCases.join(' · ')}
                                  </p>
                                )}
                                {deriv.physicalMeaningAndGraph && (
                                  <p>
                                    <strong>Graph / Significance:</strong>{' '}
                                    {deriv.physicalMeaningAndGraph}
                                  </p>
                                )}
                                {deriv.commonMistakes.length > 0 && (
                                  <p className="text-[#8D4F40]">
                                    <strong>Examiner Tip (Avoid):</strong>{' '}
                                    {deriv.commonMistakes.join(' · ')}
                                  </p>
                                )}
                              </div>
                            )}
                          </article>
                        );
                      })
                    ) : (
                      /* Conceptual / Pathway Chapter Fallback (Biology / Inorganic / Applied) */
                      <div className="space-y-3">
                        <p
                          data-pdf-block
                          className="text-[11px] italic text-[#374151] bg-[#F8F6F0] border border-[#DDD6C7] p-2.5 rounded"
                        >
                          This NCERT chapter focuses on labelled pathways, mechanisms, and key structured notes rather than algebraic derivations. Printable structured sheets are shown below:
                        </p>
                        {(bundle.biologyItems ?? []).map((bi, idx) => (
                          <div
                            key={bi.id}
                            data-pdf-block
                            className="print-avoid-break border border-[#1B1F2A]/60 bg-white rounded-md p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-1">
                              <h3 className="text-xs font-bold text-[#1B1F2A]">
                                {idx + 1}. {bi.title}
                              </h3>
                              <span className="font-mono text-[10px] text-[#8D4F40]">
                                [3 Marks · Structured]
                              </span>
                            </div>
                            <p className="text-[11px] italic text-[#1F2937]">
                              {bi.coreStatementOrLaw}
                            </p>
                            <ol className="list-decimal list-inside text-[10.5px] text-[#1F2937] space-y-0.5">
                              {bi.structuredStepsOrLabels.map((st, sIdx) => (
                                <li key={sIdx}>{st}</li>
                              ))}
                            </ol>
                            {bi.diagramRefId && (
                              <div className="max-w-sm mx-auto pt-1">
                                <ExamDiagram diagramId={bi.diagramRefId} />
                              </div>
                            )}
                          </div>
                        ))}
                        {(bundle.chemistryItems ?? []).map((ci, idx) => (
                          <div
                            key={ci.id}
                            data-pdf-block
                            className="print-avoid-break border border-[#1B1F2A]/60 bg-white rounded-md p-3 space-y-1.5"
                          >
                            <div className="flex items-center justify-between border-b border-[#E5E7EB] pb-1">
                              <h3 className="text-xs font-bold text-[#1B1F2A]">
                                {idx + 1}. {ci.title}
                              </h3>
                              <span className="font-mono text-[10px] text-[#8D4F40]">
                                [2–3 Marks · Mechanism]
                              </span>
                            </div>
                            <p className="font-mono text-[10.5px] font-semibold bg-[#F8F6F0] border border-[#1B1F2A] px-2 py-1">
                              {ci.equationOrReaction}
                            </p>
                            <ol className="list-decimal list-inside text-[10.5px] text-[#1F2937] space-y-0.5">
                              {ci.mechanismOrSteps.map((st, sIdx) => (
                                <li key={sIdx}>{st}</li>
                              ))}
                            </ol>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}

          {/* Print Running Footer */}
          <div
            data-pdf-block
            className="pt-3 border-t border-[#1B1F2A]/40 flex flex-wrap items-center justify-between gap-2 font-mono text-[9.5px] text-[#4B5563]"
          >
            <span>
              Quadra 12 v{APP_VERSION} · {subject.name} ({subject.code})
            </span>
            <span>AriYan Pal (Keśava Dāsa)</span>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modal, document.body);
}
