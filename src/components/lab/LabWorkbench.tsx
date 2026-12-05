import {Suspense, lazy, useEffect, useMemo, useState} from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  Pause,
  Play,
  PlusCircle,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ALL_SIMULATIONS,
  LAB_HUB_PATH,
  SUBJECT_LAB_HUBS,
  SimulationSpec,
  ValidatedVarMap,
  applyVariableInput,
  buildInitialVarState,
  buildPublicHref,
  getSimulationById,
} from '../../data/simulations';
import type {SubjectId} from '../../data/pcmbData';
import {
  getActiveStudentProfileId,
  loadStudentLabProgress,
  recordLabExperimentOpened,
  recordLabExperimentRepeat,
  recordLabQuizAttempt,
} from '../../utils/v3Storage';
import {playCheckSound} from '../../utils/soundEffects';
import {KineticScrambleText, LiquidGlassTabs} from '../FluidPrimitives';
import {SimDataChart} from './SimDataChart';

const PhysicsLabCanvas = lazy(() =>
  import('./engines/PhysicsLabCanvas').then((m) => ({default: m.PhysicsLabCanvas})),
);
const ChemistryLabCanvas = lazy(() =>
  import('./engines/ChemistryLabCanvas').then((m) => ({default: m.ChemistryLabCanvas})),
);
const BiologyLabCanvas = lazy(() =>
  import('./engines/BiologyLabCanvas').then((m) => ({default: m.BiologyLabCanvas})),
);
const MathsLabCanvas = lazy(() =>
  import('./engines/MathsLabCanvas').then((m) => ({default: m.MathsLabCanvas})),
);

interface TrialLogEntry {
  trialNumber: number;
  inputsSummary: string;
  primaryOutput: string;
}

interface LabWorkbenchProps {
  spec: SimulationSpec;
  onNavigatePath: (path: string) => void;
  onOpenStudyNotes: (subjectId: SubjectId, chapterId: string) => void;
}

export function LabWorkbench({
  spec,
  onNavigatePath,
  onOpenStudyNotes,
}: LabWorkbenchProps) {
  const [varState, setVarState] = useState<ValidatedVarMap>(() =>
    buildInitialVarState(spec),
  );
  const [isPlaying, setIsPlaying] = useState(true);
  const [releaseSignal, setReleaseSignal] = useState(0);
  const [trialLog, setTrialLog] = useState<TrialLogEntry[]>([]);
  const [activeGuidedIdx, setActiveGuidedIdx] = useState<number>(0);
  const [guidedDoneMap, setGuidedDoneMap] = useState<Record<number, boolean>>({});
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);

  const profileId = getActiveStudentProfileId();
  const [labProgress, setLabProgress] = useState(() =>
    loadStudentLabProgress(profileId),
  );

  // Reset workbench state smoothly whenever simulation spec changes
  useEffect(() => {
    setVarState(buildInitialVarState(spec));
    setIsPlaying(true);
    setReleaseSignal(0);
    setTrialLog([]);
    setActiveGuidedIdx(0);
    setGuidedDoneMap({});
    setQuizAnswers({});
    setQuizSubmitted(false);
    const updated = recordLabExperimentOpened(profileId, spec.id, spec.chapterId);
    setLabProgress(updated);
  }, [spec, profileId]);

  const computation = useMemo(() => {
    try {
      return spec.compute(varState.values);
    } catch {
      return {
        metrics: [{label: 'Status', value: 'Adjust variable bounds'}],
        liveFormula: spec.formulas[0] || '',
        observationSummary: 'Parameters out of physical range.',
        warnings: ['Could not evaluate simulation with current parameters.'],
      };
    }
  }, [spec, varState.values]);

  const subjectHub =
    SUBJECT_LAB_HUBS.find((h) => h.subjectId === spec.subjectId) ??
    SUBJECT_LAB_HUBS[0];

  const subjectSims = useMemo(
    () => ALL_SIMULATIONS.filter((s) => s.subjectId === spec.subjectId),
    [spec.subjectId],
  );
  const idxInSubject = subjectSims.findIndex((s) => s.id === spec.id);
  const prevSim = idxInSubject > 0 ? subjectSims[idxInSubject - 1] : null;
  const nextSim =
    idxInSubject >= 0 && idxInSubject < subjectSims.length - 1
      ? subjectSims[idxInSubject + 1]
      : null;

  const relatedSims = useMemo(
    () =>
      spec.relatedIds
        .map((id) => getSimulationById(id))
        .filter((s): s is SimulationSpec => Boolean(s)),
    [spec.relatedIds],
  );

  const repeatCount = labProgress.repeatCounts[spec.id] ?? 0;
  const savedQuizScore = labProgress.quizScores[spec.id];

  const handleManualInput = (varId: string, rawStr: string) => {
    setVarState((prev) => applyVariableInput(spec, prev, varId, rawStr));
  };

  const handleSliderOrStageUpdate = (varId: string, nextVal: number) => {
    setVarState((prev) => applyVariableInput(spec, prev, varId, String(nextVal)));
  };

  const applyPresetValues = (presetValues: Record<string, number>) => {
    setVarState((prev) => {
      let next = prev;
      Object.entries(presetValues).forEach(([k, v]) => {
        next = applyVariableInput(spec, next, k, String(v));
      });
      return next;
    });
  };

  const handleReset = () => {
    playCheckSound(false);
    setVarState(buildInitialVarState(spec));
  };

  const handleRelease = () => {
    playCheckSound(true);
    setIsPlaying(true);
    setReleaseSignal((s) => s + 1);
  };

  const handleRepeatTrial = () => {
    playCheckSound(true);
    const updated = recordLabExperimentRepeat(profileId, spec.id);
    setLabProgress(updated);
    const primary = computation.metrics[0];
    const inputsSummary = spec.variables
      .slice(0, 3)
      .map((v) => `${v.symbol}=${varState.values[v.id]}${v.unit ? ` ${v.unit}` : ''}`)
      .join(', ');
    setTrialLog((prev) => [
      {
        trialNumber: prev.length + 1,
        inputsSummary,
        primaryOutput: primary
          ? `${primary.label}: ${primary.value}${primary.unit ? ` ${primary.unit}` : ''}`
          : computation.liveFormula,
      },
      ...prev,
    ].slice(0, 8));
  };

  const handleGradeQuiz = () => {
    const total = spec.quiz.length;
    const score = spec.quiz.reduce(
      (sum, q) => sum + (quizAnswers[q.id] === q.correctIndex ? 1 : 0),
      0,
    );
    setQuizSubmitted(true);
    playCheckSound(score >= 2);
    const updated = recordLabQuizAttempt(profileId, spec.id, score, total);
    setLabProgress(updated);
  };

  const handleLinkNav = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  const renderCanvas = () => {
    const props = {
      spec,
      values: varState.values,
      isPlaying,
      releaseSignal,
      onUpdateValue: handleSliderOrStageUpdate,
    };
    if (spec.subjectId === 'physics') return <PhysicsLabCanvas {...props} />;
    if (spec.subjectId === 'chemistry') return <ChemistryLabCanvas {...props} />;
    if (spec.subjectId === 'biology') return <BiologyLabCanvas {...props} />;
    return <MathsLabCanvas {...props} />;
  };

  return (
    <article aria-labelledby="sim-workbench-title" className="space-y-6">
      {/* Breadcrumb & Top Bar */}
      <nav
        aria-label="Simulation Breadcrumb"
        className="flex flex-wrap items-center justify-between gap-3 text-xs text-q12-muted"
      >
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={buildPublicHref(LAB_HUB_PATH)}
            onClick={(e) => handleLinkNav(e, LAB_HUB_PATH)}
            className="hover:text-q12-accent hover:underline"
          >
            Interactive Lab
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={buildPublicHref(subjectHub.path)}
            onClick={(e) => handleLinkNav(e, subjectHub.path)}
            className="hover:text-q12-accent hover:underline"
          >
            {subjectHub.label}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-mono text-q12-ink">
            Ch {spec.chapterNumber}: {spec.chapterTitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenStudyNotes(spec.subjectId, spec.chapterId)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold q12-control-radius border border-q12-accent/35 bg-q12-accent-soft text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
        >
          <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>Open Chapter {spec.chapterNumber} Study Notes</span>
        </button>
      </nav>

      {/* Header Bento Card */}
      <header className="bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-8 space-y-4 apple-surface">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs font-mono font-medium tracking-[0.12em] uppercase text-q12-accent">
            <span className="inline-flex h-2 w-2 rounded-full bg-q12-accent animate-pulse shrink-0" aria-hidden="true" />
            <span>
              Class 12{' '}
              {spec.subjectId === 'maths'
                ? 'Mathematics'
                : spec.subjectId.charAt(0).toUpperCase() + spec.subjectId.slice(1)}{' '}
              · Chapter {spec.chapterNumber} Virtual Lab
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-q12-muted">
            Trials Repeated: {repeatCount}
            {savedQuizScore ? ` · Best Quiz: ${savedQuizScore.score}/${savedQuizScore.total}` : ''}
          </span>
        </div>

        <h1
          id="sim-workbench-title"
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink break-words"
          style={{fontFamily: 'var(--font-display)'}}
        >
          <KineticScrambleText text={spec.title} intervalMs={0} durationMs={520} />
        </h1>

        <p className="text-sm sm:text-base text-q12-secondary max-w-[75ch]">
          {spec.objective}
        </p>

        {/* Action Toolbar */}
        <div className="pt-2 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-q12-accent" strokeWidth={1.5} aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-q12-success" strokeWidth={1.5} aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRelease}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            <Play className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>Release / Replay</span>
          </button>

          <button
            type="button"
            onClick={handleRepeatTrial}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>Repeat &amp; Log Trial ({repeatCount})</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-secondary hover:text-q12-ink transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            <RotateCcw className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>Reset Variables</span>
          </button>

          {spec.presets &&
            spec.presets.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPresetValues(preset.values)}
                className="px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
              >
                {preset.label}
              </button>
            ))}
        </div>
      </header>

      {/* Main Two-Column Lab Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left 7 cols: Sticky Mobile 3D Hardware Stage + Live Equation + Telemetry Cards + Graph */}
        <div className="lg:col-span-7 space-y-5">
          {/* Interactive 3D Simulation Stage */}
          <div className="sticky top-[68px] z-20 lg:static bg-q12-banner-bg border border-q12-banner-border q12-card-radius p-3.5 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-q12-banner-muted">
              <span className="inline-flex items-center gap-1.5 text-q12-banner-ink/90">
                <FlaskConical className="w-3.5 h-3.5 text-q12-banner-accent" strokeWidth={1.5} aria-hidden="true" />
                <span>Interactive Simulation Apparatus</span>
              </span>
              <span className="inline-flex items-center gap-2 text-q12-banner-accent font-semibold">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-q12-banner-accent opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-q12-banner-accent" />
                </span>
                <span>Real-time 3D WebGL Engine</span>
              </span>
            </div>

            <div className="q12-card-radius border border-q12-banner-border bg-[#0C0C0E] p-1">
              <Suspense
                fallback={
                  <div className="h-[300px] sm:h-[340px] flex items-center justify-center text-xs font-mono text-q12-banner-muted">
                    Initializing 3D WebGL Engine…
                  </div>
                }
              >
                {renderCanvas()}
              </Suspense>
            </div>
          </div>

          {/* Live Equation & Substitution Card (Auto-expanding, zero overflow) */}
          <div className="p-4 sm:p-5 q12-card-radius border border-q12-border bg-q12-surface min-h-fit h-auto space-y-1.5 apple-surface">
            <p className="text-[11px] font-mono uppercase tracking-wider text-q12-accent font-semibold">
              Live Equation &amp; Substitution
            </p>
            <p className="font-mono text-sm sm:text-base font-semibold text-q12-ink break-words leading-snug">
              {computation.liveFormula}
            </p>
            <p className="text-xs sm:text-sm text-q12-secondary break-words leading-snug">
              {computation.observationSummary}
            </p>
          </div>

          {/* Calculated Telemetry Cards (Zero Overflow / Auto-Expanding) */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-3">
            {computation.metrics.map((metric) => (
              <div
                key={metric.label}
                className={`p-4 min-h-fit h-auto q12-card-radius border flex flex-col justify-between gap-1.5 apple-surface ${
                  metric.highlight
                    ? 'bg-q12-banner-bg text-q12-banner-ink border-q12-banner-accent/65'
                    : 'bg-q12-surface border-q12-border'
                }`}
              >
                <p
                  className={`text-[11px] font-medium break-words leading-snug ${
                    metric.highlight
                      ? 'text-q12-banner-accent'
                      : 'text-q12-muted'
                  }`}
                >
                  {metric.label}
                </p>
                <p
                  className={`text-base sm:text-lg font-mono font-semibold tabular-nums break-words leading-snug ${
                    metric.highlight
                      ? 'text-q12-banner-ink'
                      : 'text-q12-ink'
                  }`}
                >
                  {metric.value}
                  {metric.unit && (
                    <span
                      className={`ml-1 text-[11px] font-normal ${
                        metric.highlight
                          ? 'text-q12-banner-muted'
                          : 'text-q12-muted'
                      }`}
                    >
                      {metric.unit}
                    </span>
                  )}
                </p>
              </div>
            ))}
          </div>

          {/* Warnings from physics/maths edge conditions */}
          {computation.warnings && computation.warnings.length > 0 && (
            <div
              role="alert"
              className="p-4 min-h-fit h-auto q12-card-radius border border-q12-accent/40 bg-q12-accent-soft text-xs text-q12-accent flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-q12-accent" strokeWidth={1.5} aria-hidden="true" />
              <div className="space-y-1 break-words leading-snug">
                {computation.warnings.map((w, i) => (
                  <p key={i}>{w}</p>
                ))}
              </div>
            </div>
          )}

          {/* Dynamic Response Curve */}
          {computation.chartPoints && computation.chartMeta && (
            <SimDataChart
              points={computation.chartPoints}
              xLabel={computation.chartMeta.xLabel}
              yLabel={computation.chartMeta.yLabel}
              y2Label={computation.chartMeta.y2Label}
            />
          )}
        </div>

        {/* Right 5 cols: Dual Controls (Slider + Manual Numeric Input) + Recorded Trials */}
        <aside className="lg:col-span-5 space-y-5">
          <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-4 apple-surface">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-q12-border">
              <h2 className="text-base font-semibold text-q12-ink">
                Control Variables
              </h2>
              <span className="text-[11px] font-mono text-q12-muted">
                Slider or Exact Input
              </span>
            </div>

            {varState.hasErrors && (
              <p className="p-2.5 q12-control-radius bg-q12-error-soft border border-q12-error/40 text-xs text-q12-error">
                Invalid manual entry flagged below; stage holds your last valid parameter until corrected.
              </p>
            )}

            <div className="space-y-4">
              {spec.variables.map((v) => {
                const err = varState.errors[v.id];
                const rawStr = varState.rawInputs[v.id] ?? String(v.defaultValue);
                const numericVal = varState.values[v.id] ?? v.defaultValue;

                return (
                  <div
                    key={v.id}
                    className="p-4 min-h-fit h-auto q12-card-radius border border-q12-border bg-q12-subtle space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={`var-num-${v.id}`}
                        className="text-xs font-medium text-q12-ink break-words leading-snug"
                      >
                        {v.label}{' '}
                        <span className="font-mono text-q12-accent">
                          ({v.symbol})
                        </span>
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-q12-muted shrink-0">
                        {v.min}–{v.max}
                        {v.unit ? ` ${v.unit}` : ''}
                      </span>
                    </div>

                    {v.discreteOptions && v.discreteOptions.length > 0 && (
                      <LiquidGlassTabs
                        layoutId={`sim-${spec.id}-var-${v.id}`}
                        size="sm"
                        items={v.discreteOptions.map((opt) => ({
                          id: String(opt.value),
                          label: opt.label,
                        }))}
                        activeId={String(Math.round(numericVal))}
                        onSelect={(id) => handleSliderOrStageUpdate(v.id, Number(id))}
                      />
                    )}

                    <div className="flex items-center gap-3">
                      <input
                        type="range"
                        aria-label={`${v.label} slider`}
                        min={v.min}
                        max={v.max}
                        step={v.step}
                        value={Math.max(v.min, Math.min(v.max, numericVal))}
                        onChange={(e) => handleSliderOrStageUpdate(v.id, Number(e.target.value))}
                        className="flex-1 accent-q12-accent cursor-pointer"
                      />

                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          id={`var-num-${v.id}`}
                          type="text"
                          inputMode="decimal"
                          value={rawStr}
                          onChange={(e) => handleManualInput(v.id, e.target.value)}
                          aria-invalid={Boolean(err)}
                          className={`w-20 px-2 py-1 text-right text-xs font-mono tabular-nums q12-control-radius border bg-q12-surface text-q12-ink focus-visible:outline-2 focus-visible:outline-q12-accent ${
                            err
                              ? 'border-q12-error'
                              : 'border-q12-border'
                          }`}
                        />
                        {v.unit && (
                          <span className="text-[11px] font-mono text-q12-muted min-w-fit shrink-0 whitespace-nowrap">
                            {v.unit}
                          </span>
                        )}
                      </div>
                    </div>

                    {err && (
                      <p className="text-[11px] text-q12-error break-words leading-snug">
                        {err}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>
          </div>

          {/* Trial Comparison Log */}
          {trialLog.length > 0 && (
            <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-3 apple-surface">
              <h3 className="text-sm font-semibold text-q12-ink">
                Recorded Experiment Trials ({trialLog.length})
              </h3>
              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {trialLog.map((t) => (
                  <div
                    key={t.trialNumber}
                    className="p-3 q12-card-radius border border-q12-border bg-q12-subtle space-y-0.5"
                  >
                    <p className="font-mono font-semibold text-q12-accent">
                      Trial #{t.trialNumber} · {t.primaryOutput}
                    </p>
                    <p className="font-mono text-[11px] text-q12-muted">
                      {t.inputsSummary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guided Discovery Steps */}
          <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-3 apple-surface">
            <h2 className="text-base font-semibold text-q12-ink">
              Guided Experiment Steps
            </h2>
            <div className="space-y-2.5">
              {spec.guidedSteps.map((step, idx) => {
                const isActive = activeGuidedIdx === idx;
                const isChecked = Boolean(guidedDoneMap[idx]);
                return (
                  <div
                    key={idx}
                    className={`p-3.5 q12-card-radius border transition-colors text-xs space-y-2 ${
                      isActive
                        ? 'border-q12-accent/55 bg-q12-accent-soft'
                        : 'border-q12-border bg-q12-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveGuidedIdx(idx)}
                        className="font-semibold text-left text-q12-ink cursor-pointer"
                      >
                        {idx + 1}. {step.title}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setGuidedDoneMap((prev) => ({...prev, [idx]: !prev[idx]}))
                        }
                        className={`text-[11px] font-mono cursor-pointer ${
                          isChecked
                            ? 'text-q12-accent font-semibold'
                            : 'text-q12-muted'
                        }`}
                      >
                        {isChecked ? '✓ Observed' : 'Mark Observed'}
                      </button>
                    </div>
                    <p className="text-q12-secondary">{step.instruction}</p>
                    <p className="text-[11px] text-q12-success">
                      <strong>Expected:</strong> {step.expectedObservation}
                    </p>
                    {step.presetValues && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGuidedIdx(idx);
                          applyPresetValues(step.presetValues!);
                        }}
                        className="px-3 py-1.5 text-[11px] font-semibold q12-control-radius border border-q12-accent/40 bg-q12-surface text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink transition-colors cursor-pointer active:scale-[0.98]"
                      >
                        Load Step Values
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      {/* Scientific Theory, Formulas, Observation Guide & Instructions */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
          <h2 className="text-lg font-semibold text-q12-ink">
            Principle, Formulas &amp; Explanation
          </h2>
          <div className="space-y-2">
            {spec.formulas.map((f, i) => (
              <p
                key={i}
                className="p-3 q12-card-radius border border-q12-border bg-q12-subtle font-mono text-xs text-q12-accent break-words"
              >
                {f}
              </p>
            ))}
          </div>
          <p className="text-sm text-q12-secondary leading-relaxed">
            {spec.explanation}
          </p>
          <div className="pt-2 border-t border-q12-border text-xs text-q12-muted">
            <strong>Model Assumptions:</strong> {spec.modelNotes}
          </div>
        </div>

        <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4 apple-surface">
          <h2 className="text-lg font-semibold text-q12-ink">
            Observation Guide &amp; Lab Instructions
          </h2>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-q12-success mb-2">
              What to Observe
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-q12-secondary">
              {spec.observationGuide.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-q12-border">
            <p className="text-xs font-mono uppercase tracking-wider text-q12-accent mb-2">
              Step-by-Step Procedure
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-q12-secondary">
              {spec.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3-Question Concept Knowledge Check */}
      <section className="bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-8 space-y-5 apple-surface">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-q12-accent flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>Chapter {spec.chapterNumber} Lab Verification Quiz (3 Questions)</span>
            </p>
            <h2 className="mt-1 text-lg font-semibold text-q12-ink">
              Test Your Concept Mastery
            </h2>
          </div>

          <div className="flex items-center gap-2">
            {quizSubmitted ? (
              <button
                type="button"
                onClick={() => {
                  setQuizAnswers({});
                  setQuizSubmitted(false);
                }}
                className="px-4 py-2 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink cursor-pointer"
              >
                Retry Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGradeQuiz}
                className="px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink cursor-pointer active:scale-[0.98]"
              >
                Check Answers
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {spec.quiz.map((q, qIdx) => {
            const selected = quizAnswers[q.id];
            const isCorrect = selected === q.correctIndex;
            return (
              <div
                key={q.id}
                className="p-4 q12-card-radius border border-q12-border bg-q12-subtle flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm font-medium text-q12-ink">
                    <span className="font-mono text-q12-accent mr-1.5">
                      Q{qIdx + 1}.
                    </span>
                    {q.prompt}
                  </p>

                  <div className="space-y-1.5">
                    {q.options.map((opt, optIdx) => {
                      const picked = selected === optIdx;
                      const showRight = quizSubmitted && optIdx === q.correctIndex;
                      const showWrong = quizSubmitted && picked && !isCorrect;
                      return (
                        <button
                          key={optIdx}
                          type="button"
                          disabled={quizSubmitted}
                          onClick={() =>
                            setQuizAnswers((prev) => ({...prev, [q.id]: optIdx}))
                          }
                          className={`w-full text-left px-3 py-2 text-xs q12-control-radius border transition-colors cursor-pointer ${
                            showRight
                              ? 'bg-q12-success-soft border-q12-success text-q12-success font-semibold'
                              : showWrong
                                ? 'bg-q12-error-soft border-q12-error text-q12-error'
                                : picked
                                  ? 'bg-q12-btn text-q12-btn-ink border-q12-btn'
                                  : 'bg-q12-surface border-q12-border text-q12-secondary'
                          }`}
                        >
                          ({String.fromCharCode(65 + optIdx)}) {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {quizSubmitted && (
                  <p className="pt-2 border-t border-q12-border text-[11px] text-q12-success flex items-start gap-1.5">
                    {isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-q12-error" strokeWidth={1.5} aria-hidden="true" />
                    )}
                    <span>{q.explanation}</span>
                  </p>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Related Simulations & Chapter Sequence */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-lg font-semibold text-q12-ink">
            Related Interactive Experiments
          </h2>
          <div className="flex items-center gap-3 text-xs font-medium">
            {prevSim && (
              <a
                href={buildPublicHref(prevSim.path)}
                onClick={(e) => handleLinkNav(e, prevSim.path)}
                className="inline-flex items-center gap-1 text-q12-secondary hover:text-q12-accent"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Prev: Ch {prevSim.chapterNumber}</span>
              </a>
            )}
            {nextSim && (
              <a
                href={buildPublicHref(nextSim.path)}
                onClick={(e) => handleLinkNav(e, nextSim.path)}
                className="inline-flex items-center gap-1 text-q12-accent hover:underline"
              >
                <span>Next: Ch {nextSim.chapterNumber}</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              </a>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {relatedSims.map((rel) => (
            <a
              key={rel.id}
              href={buildPublicHref(rel.path)}
              onClick={(e) => handleLinkNav(e, rel.path)}
              className="apple-surface p-5 q12-card-radius border border-q12-border bg-q12-surface hover:border-q12-accent/65 transition-colors flex flex-col justify-between gap-2 active:scale-[0.98]"
            >
              <div>
                <p className="text-[11px] font-mono text-q12-muted">
                  {rel.subjectId === 'maths' ? 'Mathematics' : rel.subjectId} · Ch {rel.chapterNumber}
                </p>
                <p className="mt-1 text-sm font-semibold text-q12-ink">
                  {rel.title}
                </p>
              </div>
              <span className="text-xs font-semibold text-q12-accent">
                Launch Experiment →
              </span>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
