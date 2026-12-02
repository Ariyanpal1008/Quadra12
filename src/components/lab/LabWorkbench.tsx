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
        className="flex flex-wrap items-center justify-between gap-3 text-xs text-[#787066] dark:text-[#9C9387]"
      >
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={buildPublicHref(LAB_HUB_PATH)}
            onClick={(e) => handleLinkNav(e, LAB_HUB_PATH)}
            className="hover:text-[#A64B33] dark:hover:text-[#D4785E] hover:underline"
          >
            Interactive Lab
          </a>
          <span aria-hidden="true">/</span>
          <a
            href={buildPublicHref(subjectHub.path)}
            onClick={(e) => handleLinkNav(e, subjectHub.path)}
            className="hover:text-[#A64B33] dark:hover:text-[#D4785E] hover:underline"
          >
            {subjectHub.label}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-mono text-[#1E1B18] dark:text-[#F5F2EB]">
            Ch {spec.chapterNumber}: {spec.chapterTitle}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onOpenStudyNotes(spec.subjectId, spec.chapterId)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-[#A64B33]/35 dark:border-[#D4785E]/40 bg-[#F9ECE8] dark:bg-[#D4785E]/15 text-[#A64B33] dark:text-[#D4785E] hover:bg-[#A64B33] hover:text-[#FAF8F3] dark:hover:bg-[#D4785E] dark:hover:text-[#161412] transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98]"
        >
          <BookOpen className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
          <span>Open Chapter {spec.chapterNumber} Study Notes</span>
        </button>
      </nav>

      {/* Header Bento Card */}
      <header className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-6 sm:p-8 space-y-4 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 text-xs font-mono font-medium tracking-[0.12em] uppercase text-[#A64B33] dark:text-[#D4785E]">
            <span className="inline-flex h-2 w-2 rounded-full bg-[#A64B33] dark:bg-[#D4785E] animate-pulse shrink-0" aria-hidden="true" />
            <span>
              Class 12{' '}
              {spec.subjectId === 'maths'
                ? 'Mathematics'
                : spec.subjectId.charAt(0).toUpperCase() + spec.subjectId.slice(1)}{' '}
              · Chapter {spec.chapterNumber} Virtual Lab
            </span>
          </div>
          <span className="text-xs font-mono tabular-nums text-[#787066] dark:text-[#9C9387]">
            Trials Repeated: {repeatCount}
            {savedQuizScore ? ` · Best Quiz: ${savedQuizScore.score}/${savedQuizScore.total}` : ''}
          </span>
        </div>

        <h1
          id="sim-workbench-title"
          className="text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB] break-words"
          style={{fontFamily: 'var(--font-display)'}}
        >
          <KineticScrambleText text={spec.title} intervalMs={0} durationMs={520} />
        </h1>

        <p className="text-sm sm:text-base text-[#575048] dark:text-[#CBC3B6] max-w-[75ch]">
          {spec.objective}
        </p>

        {/* Action Toolbar */}
        <div className="pt-2 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setIsPlaying((p) => !p)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:border-[#A64B33] dark:hover:border-[#D4785E] transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            {isPlaying ? (
              <>
                <Pause className="w-3.5 h-3.5 text-[#A64B33] dark:text-[#D4785E]" strokeWidth={1.5} aria-hidden="true" />
                <span>Pause</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 text-[#3D6B4F] dark:text-[#7AB88F]" strokeWidth={1.5} aria-hidden="true" />
                <span>Play</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleRelease}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] text-[#FAF8F3] dark:text-[#161412] transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            <Play className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>Release / Replay</span>
          </button>

          <button
            type="button"
            onClick={handleRepeatTrial}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-xl bg-[#1E1B18] hover:bg-[#332E28] dark:bg-[#F5F2EB] dark:hover:bg-[#EAE4D7] text-[#FAF8F3] dark:text-[#1E1B18] transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
          >
            <PlusCircle className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            <span>Repeat &amp; Log Trial ({repeatCount})</span>
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] text-[#575048] dark:text-[#CBC3B6] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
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
                className="px-3 py-2 text-xs font-medium rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:border-[#A64B33] dark:hover:border-[#D4785E] transition-colors whitespace-nowrap cursor-pointer active:scale-[0.98]"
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
          {/* Interactive 3D Simulation Stage (Warm Espresso Studio Frame) */}
          <div className="sticky top-[68px] z-20 lg:static bg-[#181613] border border-[#332E28] rounded-3xl p-3.5 sm:p-5 space-y-3 shadow-[0_12px_36px_rgba(30,27,24,0.28)]">
            <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-mono text-[#CBC3B6]">
              <span className="inline-flex items-center gap-1.5 text-[#F5F2EB]/90">
                <FlaskConical className="w-3.5 h-3.5 text-[#D4785E]" strokeWidth={1.5} aria-hidden="true" />
                <span>Interactive Simulation Apparatus</span>
              </span>
              <span className="inline-flex items-center gap-2 text-[#D4785E] font-semibold">
                <span className="relative flex h-2 w-2" aria-hidden="true">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#D4785E] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4785E]" />
                </span>
                <span>Real-time 3D WebGL Engine</span>
              </span>
            </div>

            <div className="rounded-2xl border border-[#332E28] bg-[#12100E] p-1">
              <Suspense
                fallback={
                  <div className="h-[300px] sm:h-[340px] flex items-center justify-center text-xs font-mono text-[#9C9387]">
                    Initializing 3D WebGL Engine…
                  </div>
                }
              >
                {renderCanvas()}
              </Suspense>
            </div>
          </div>

          {/* Live Equation & Substitution Card (Auto-expanding, zero overflow) */}
          <div className="p-4 sm:p-5 rounded-3xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] min-h-fit h-auto space-y-1.5 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
            <p className="text-[11px] font-mono uppercase tracking-wider text-[#A64B33] dark:text-[#D4785E] font-semibold">
              Live Equation &amp; Substitution
            </p>
            <p className="font-mono text-sm sm:text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB] break-words leading-snug">
              {computation.liveFormula}
            </p>
            <p className="text-xs sm:text-sm text-[#575048] dark:text-[#CBC3B6] break-words leading-snug">
              {computation.observationSummary}
            </p>
          </div>

          {/* Calculated Telemetry Cards (Zero Overflow / Auto-Expanding) */}
          <div className="grid grid-cols-1 min-[420px]:grid-cols-2 sm:grid-cols-4 gap-3">
            {computation.metrics.map((metric) => (
              <div
                key={metric.label}
                className={`p-4 min-h-fit h-auto rounded-2xl border flex flex-col justify-between gap-1.5 ${
                  metric.highlight
                    ? 'bg-[#1E1B18] text-[#FAF8F3] border-[#A64B33]/65 dark:border-[#D4785E]/65 shadow-[0_6px_22px_rgba(166,75,51,0.14)]'
                    : 'bg-[#FAF8F3] dark:bg-[#1E1B18] border-[#DDD6C7] dark:border-[#332E28]'
                }`}
              >
                <p
                  className={`text-[11px] font-medium break-words leading-snug ${
                    metric.highlight
                      ? 'text-[#E38A71]'
                      : 'text-[#787066] dark:text-[#CBC3B6]'
                  }`}
                >
                  {metric.label}
                </p>
                <p
                  className={`text-base sm:text-lg font-mono font-semibold tabular-nums break-words leading-snug ${
                    metric.highlight
                      ? 'text-[#FAF8F3]'
                      : 'text-[#1E1B18] dark:text-[#F5F2EB]'
                  }`}
                >
                  {metric.value}
                  {metric.unit && (
                    <span
                      className={`ml-1 text-[11px] font-normal ${
                        metric.highlight
                          ? 'text-[#FAF8F3]/75'
                          : 'text-[#787066] dark:text-[#9C9387]'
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
              className="p-4 min-h-fit h-auto rounded-2xl border border-[#A64B33]/40 dark:border-[#D4785E]/40 bg-[#F9ECE8] dark:bg-[#D4785E]/15 text-xs text-[#8D3E29] dark:text-[#E38A71] flex items-start gap-2.5"
            >
              <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#A64B33] dark:text-[#D4785E]" strokeWidth={1.5} aria-hidden="true" />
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
          <div className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-5 space-y-4 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#DDD6C7] dark:border-[#332E28]">
              <h2 className="text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                Control Variables
              </h2>
              <span className="text-[11px] font-mono text-[#787066] dark:text-[#9C9387]">
                Slider or Exact Input
              </span>
            </div>

            {varState.hasErrors && (
              <p className="p-2.5 rounded-xl bg-[#F9ECE8] dark:bg-[#D4785E]/15 border border-[#A64B33]/40 dark:border-[#D4785E]/40 text-xs text-[#8D3E29] dark:text-[#E38A71]">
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
                    className="p-4 min-h-fit h-auto rounded-2xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] space-y-2.5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label
                        htmlFor={`var-num-${v.id}`}
                        className="text-xs font-medium text-[#1E1B18] dark:text-[#F5F2EB] break-words leading-snug"
                      >
                        {v.label}{' '}
                        <span className="font-mono text-[#A64B33] dark:text-[#D4785E]">
                          ({v.symbol})
                        </span>
                      </label>
                      <span className="text-[11px] font-mono tabular-nums text-[#787066] dark:text-[#9C9387] shrink-0">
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
                        className="flex-1 accent-[#A64B33] dark:accent-[#D4785E] cursor-pointer"
                      />

                      <div className="flex items-center gap-1.5 shrink-0">
                        <input
                          id={`var-num-${v.id}`}
                          type="text"
                          inputMode="decimal"
                          value={rawStr}
                          onChange={(e) => handleManualInput(v.id, e.target.value)}
                          aria-invalid={Boolean(err)}
                          className={`w-20 px-2 py-1 text-right text-xs font-mono tabular-nums rounded-lg border bg-[#FAF8F3] dark:bg-[#1E1B18] text-[#1E1B18] dark:text-[#F5F2EB] focus-visible:outline-2 focus-visible:outline-[#A64B33] dark:focus-visible:outline-[#D4785E] ${
                            err
                              ? 'border-[#A64B33] dark:border-[#D4785E]'
                              : 'border-[#DDD6C7] dark:border-[#332E28]'
                          }`}
                        />
                        {v.unit && (
                          <span className="text-[11px] font-mono text-[#787066] dark:text-[#9C9387] min-w-fit shrink-0 whitespace-nowrap">
                            {v.unit}
                          </span>
                        )}
                      </div>
                    </div>

                    {err && (
                      <p className="text-[11px] text-[#A64B33] dark:text-[#D4785E] break-words leading-snug">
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
            <div className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-5 space-y-3 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
              <h3 className="text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                Recorded Experiment Trials ({trialLog.length})
              </h3>
              <div className="space-y-2 max-h-52 overflow-y-auto text-xs">
                {trialLog.map((t) => (
                  <div
                    key={t.trialNumber}
                    className="p-3 rounded-2xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] space-y-0.5"
                  >
                    <p className="font-mono font-semibold text-[#A64B33] dark:text-[#D4785E]">
                      Trial #{t.trialNumber} · {t.primaryOutput}
                    </p>
                    <p className="font-mono text-[11px] text-[#787066] dark:text-[#9C9387]">
                      {t.inputsSummary}
                    </p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Guided Discovery Steps */}
          <div className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-5 space-y-3 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
            <h2 className="text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
              Guided Experiment Steps
            </h2>
            <div className="space-y-2.5">
              {spec.guidedSteps.map((step, idx) => {
                const isActive = activeGuidedIdx === idx;
                const isChecked = Boolean(guidedDoneMap[idx]);
                return (
                  <div
                    key={idx}
                    className={`p-3.5 rounded-2xl border transition-colors text-xs space-y-2 ${
                      isActive
                        ? 'border-[#A64B33]/55 dark:border-[#D4785E]/55 bg-[#F9ECE8] dark:bg-[#D4785E]/15'
                        : 'border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveGuidedIdx(idx)}
                        className="font-semibold text-left text-[#1E1B18] dark:text-[#F5F2EB] cursor-pointer"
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
                            ? 'text-[#A64B33] dark:text-[#D4785E] font-semibold'
                            : 'text-[#787066] dark:text-[#9C9387]'
                        }`}
                      >
                        {isChecked ? '✓ Observed' : 'Mark Observed'}
                      </button>
                    </div>
                    <p className="text-[#575048] dark:text-[#CBC3B6]">{step.instruction}</p>
                    <p className="text-[11px] text-[#3D6B4F] dark:text-[#7AB88F]">
                      <strong>Expected:</strong> {step.expectedObservation}
                    </p>
                    {step.presetValues && (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveGuidedIdx(idx);
                          applyPresetValues(step.presetValues!);
                        }}
                        className="px-3 py-1.5 text-[11px] font-semibold rounded-xl border border-[#A64B33]/40 dark:border-[#D4785E]/40 bg-[#FAF8F3] dark:bg-[#1E1B18] text-[#A64B33] dark:text-[#D4785E] hover:bg-[#A64B33] hover:text-[#FAF8F3] dark:hover:bg-[#D4785E] dark:hover:text-[#161412] transition-colors cursor-pointer active:scale-[0.98]"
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
        <div className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-6 space-y-4 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
          <h2 className="text-lg font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
            Principle, Formulas &amp; Explanation
          </h2>
          <div className="space-y-2">
            {spec.formulas.map((f, i) => (
              <p
                key={i}
                className="p-3 rounded-2xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] font-mono text-xs text-[#A64B33] dark:text-[#D4785E] break-words"
              >
                {f}
              </p>
            ))}
          </div>
          <p className="text-sm text-[#575048] dark:text-[#CBC3B6] leading-relaxed">
            {spec.explanation}
          </p>
          <div className="pt-2 border-t border-[#DDD6C7] dark:border-[#332E28] text-xs text-[#787066] dark:text-[#9C9387]">
            <strong>Model Assumptions:</strong> {spec.modelNotes}
          </div>
        </div>

        <div className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-6 space-y-4 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
          <h2 className="text-lg font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
            Observation Guide &amp; Lab Instructions
          </h2>
          <div>
            <p className="text-xs font-mono uppercase tracking-wider text-[#3D6B4F] dark:text-[#7AB88F] mb-2">
              What to Observe
            </p>
            <ul className="list-disc list-inside space-y-1.5 text-sm text-[#575048] dark:text-[#CBC3B6]">
              {spec.observationGuide.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="pt-3 border-t border-[#DDD6C7] dark:border-[#332E28]">
            <p className="text-xs font-mono uppercase tracking-wider text-[#A64B33] dark:text-[#D4785E] mb-2">
              Step-by-Step Procedure
            </p>
            <ol className="list-decimal list-inside space-y-1.5 text-sm text-[#575048] dark:text-[#CBC3B6]">
              {spec.instructions.map((step, i) => (
                <li key={i}>{step}</li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* 3-Question Concept Knowledge Check */}
      <section className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-3xl p-6 sm:p-8 space-y-5 shadow-[0_8px_30px_rgba(30,27,24,0.04)]">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-xs font-mono text-[#A64B33] dark:text-[#D4785E] flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
              <span>Chapter {spec.chapterNumber} Lab Verification Quiz (3 Questions)</span>
            </p>
            <h2 className="mt-1 text-lg font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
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
                className="px-4 py-2 text-xs font-semibold rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] cursor-pointer"
              >
                Retry Quiz
              </button>
            ) : (
              <button
                type="button"
                onClick={handleGradeQuiz}
                className="px-4 py-2 text-xs font-semibold rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] text-[#FAF8F3] dark:text-[#161412] cursor-pointer active:scale-[0.98]"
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
                className="p-4 rounded-2xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F2EDE2] dark:bg-[#24201C] flex flex-col justify-between gap-3"
              >
                <div className="space-y-3">
                  <p className="text-xs sm:text-sm font-medium text-[#1E1B18] dark:text-[#F5F2EB]">
                    <span className="font-mono text-[#A64B33] dark:text-[#D4785E] mr-1.5">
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
                          className={`w-full text-left px-3 py-2 text-xs rounded-xl border transition-colors cursor-pointer ${
                            showRight
                              ? 'bg-[#EBF3EE] dark:bg-[#182920] border-[#3D6B4F] dark:border-[#6BA37F] text-[#2E543D] dark:text-[#7AB88F] font-semibold'
                              : showWrong
                                ? 'bg-[#F9ECE8] dark:bg-[#D4785E]/15 border-[#A64B33] dark:border-[#D4785E] text-[#A64B33] dark:text-[#D4785E]'
                                : picked
                                  ? 'bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#FAF8F3] dark:text-[#1E1B18] border-[#1E1B18] dark:border-[#F5F2EB]'
                                  : 'bg-[#FAF8F3] dark:bg-[#1E1B18] border-[#DDD6C7] dark:border-[#332E28] text-[#575048] dark:text-[#CBC3B6]'
                          }`}
                        >
                          ({String.fromCharCode(65 + optIdx)}) {opt}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {quizSubmitted && (
                  <p className="pt-2 border-t border-[#DDD6C7] dark:border-[#332E28] text-[11px] text-[#3D6B4F] dark:text-[#7AB88F] flex items-start gap-1.5">
                    {isCorrect ? (
                      <CheckCircle2 className="w-3.5 h-3.5 shrink-0 mt-0.5" strokeWidth={1.5} aria-hidden="true" />
                    ) : (
                      <HelpCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#A64B33] dark:text-[#D4785E]" strokeWidth={1.5} aria-hidden="true" />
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
          <h2 className="text-lg font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
            Related Interactive Experiments
          </h2>
          <div className="flex items-center gap-3 text-xs font-medium">
            {prevSim && (
              <a
                href={buildPublicHref(prevSim.path)}
                onClick={(e) => handleLinkNav(e, prevSim.path)}
                className="inline-flex items-center gap-1 text-[#575048] dark:text-[#CBC3B6] hover:text-[#A64B33] dark:hover:text-[#D4785E]"
              >
                <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                <span>Prev: Ch {prevSim.chapterNumber}</span>
              </a>
            )}
            {nextSim && (
              <a
                href={buildPublicHref(nextSim.path)}
                onClick={(e) => handleLinkNav(e, nextSim.path)}
                className="inline-flex items-center gap-1 text-[#A64B33] dark:text-[#D4785E] hover:underline"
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
              className="apple-surface p-5 rounded-3xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] hover:border-[#A64B33]/65 dark:hover:border-[#D4785E]/65 transition-colors flex flex-col justify-between gap-2 active:scale-[0.98]"
            >
              <div>
                <p className="text-[11px] font-mono text-[#787066] dark:text-[#9C9387]">
                  {rel.subjectId === 'maths' ? 'Mathematics' : rel.subjectId} · Ch {rel.chapterNumber}
                </p>
                <p className="mt-1 text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                  {rel.title}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#A64B33] dark:text-[#D4785E]">
                Launch Experiment →
              </span>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
