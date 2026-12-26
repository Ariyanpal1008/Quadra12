import {useState} from 'react';
import {motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  CheckCircle2,
  Clock,
  FileCheck2,
  FileText,
  Flame,
  Play,
  RotateCcw,
  Trophy,
  Zap,
} from 'lucide-react';
import {playCheckSound, playOmrBubbleSound} from '../utils/soundEffects';
import {RollingClockTile} from './BoardCountdownClock';

export type TourTargetSection = 'dashboard' | 'subjects' | 'exam' | 'hackers';

type TourStepId =
  | 'clock'
  | 'achievements'
  | 'tracker'
  | 'exam'
  | 'hackers';

interface InteractiveTourTabProps {
  onJumpToSection: (section: TourTargetSection) => void;
}

const TOUR_STEPS: {
  id: TourStepId;
  stepNum: string;
  label: string;
  title: string;
  summary: string;
  targetSection: TourTargetSection;
  ctaLabel: string;
  hotspots: {label: string; detail: string}[];
}[] = [
  {
    id: 'clock',
    stepNum: '01',
    label: 'Board Clock',
    title: 'Live Official CBSE 2027 Date Sheet Clock',
    summary:
      'Syncs live in IST across all 8 CBSE 2027 Board Exam dates, auto-advances after each paper ends, marks completed exams, and auto-hides cleanly once boards conclude.',
    targetSection: 'dashboard',
    ctaLabel: 'Open Board Clock on Dashboard',
    hotspots: [
      {
        label: 'Official 2027 Date Sheet Modal',
        detail: 'Tap View 2027 Date Sheet on Dashboard to track X Days Left, Exam Today highlights, and green ✓ Completed checkmarks in IST.',
      },
      {
        label: 'Auto-Advance & Auto-Expiry',
        detail: 'Advances automatically to the next subject after exam end time and hides cleanly once Web Application concludes on 9 Apr 2027.',
      },
      {
        label: 'Pace Alert Tiers',
        detail: 'Dynamically shifts urgency from Long-Run (>90d) → Crunch (≤90d) → Final Month (≤30d) based on remaining days.',
      },
    ],
  },
  {
    id: 'achievements',
    stepNum: '02',
    label: 'Achievements',
    title: 'My Achievements & Milestone Seals',
    summary:
      'Tap the compact My Achievements card on Dashboard to open all 9 badges, track daily sprint velocity, and monitor >90% exam mastery.',
    targetSection: 'dashboard',
    ctaLabel: 'Open Dashboard & My Achievements',
    hotspots: [
      {
        label: 'Quick Learner Badge',
        detail: 'Completing 3 or more chapters in a single calendar day unlocks the Quick Learner seal.',
      },
      {
        label: 'Exam Ready Distinction',
        detail: 'Scoring strictly >90% on any full Examination Hall blueprint paper unlocks the Exam Ready trophy.',
      },
      {
        label: 'Reversible Unlock Toast',
        detail: 'Floats non-intrusively from any view upon qualification; dynamically relocks if a checkbox was clicked by mistake.',
      },
    ],
  },
  {
    id: 'tracker',
    stepNum: '03',
    label: 'Subject Tracker',
    title: '50 NCERT Chapters × 4 Study Checkpoints',
    summary:
      'Every chapter across Physics (14), Chemistry (10), Biology (13), and Mathematics (13) includes 4 checkpoints plus a custom SVG diagram plate.',
    targetSection: 'subjects',
    ctaLabel: 'Open Subject Tracker',
    hotspots: [
      {
        label: '4-Stage Checklist',
        detail: 'Lecture done, Practice done, NCERT done, and PYQ done per chapter (200 total checkpoints).',
      },
      {
        label: 'Bulk Subject Action Bar',
        detail: 'Toggle an entire study stage across all chapters of a subject in one click with audio confirmation.',
      },
      {
        label: '50 Chapter Study Libraries & SVG Diagrams',
        detail: 'Open curated chapter study summaries, formulas, SVG diagrams, and verified practice questions right inside the tracker.',
      },
    ],
  },
  {
    id: 'exam',
    stepNum: '04',
    label: 'Exam Hall',
    title: 'Verified PCMB OMR, 720-Q Practice Mode & Local PDFs',
    summary:
      'Write teacher-verified OMR papers with deterministic scoring, drill 720 verified questions (180 per subject) in Practice Mode, browse the 2026–27 SQP Archive, and download Practice Sheet & Marking Scheme A4 PDFs at any score.',
    targetSection: 'exam',
    ctaLabel: 'Enter Examination Hall',
    hotspots: [
      {
        label: 'Teacher-Verified Governance & OMR Engine',
        detail: 'Only Published papers with complete Marking Schemes admit live OMR tests; answer keys stay stripped until submission.',
      },
      {
        label: 'Practice Mode (720 Verified Questions)',
        detail: 'Switch cleanly to untimed chapter MCQ drills with immediate step-by-step explanations and diagram inspection.',
      },
      {
        label: 'Unconditional Access at 0 Marks',
        detail: 'Even on an empty 0-mark attempt, Results unlock your Practice Sheet, Marking Scheme, Study Libraries, and Diagrams.',
      },
      {
        label: 'Offline Practice Sheet & Marking Scheme PDFs',
        detail: 'Generate clean printable A4 PDFs locally with jsPDF and immutable Practice Sheet snapshots per student profile.',
      },
    ],
  },
  {
    id: 'hackers',
    stepNum: '05',
    label: '12th Hackers',
    title: '50 One-Shot Lectures Synced to Tracker',
    summary:
      'Stream chapter lectures with unit formulas and timestamps; marking a video done automatically checks Lecture done in Subject Tracker.',
    targetSection: 'hackers',
    ctaLabel: 'Open 12th Hackers',
    hotspots: [
      {
        label: 'Bidirectional Sync',
        detail: 'Watching or marking a lecture updates Subject Tracker automatically in real-time.',
      },
      {
        label: '3 Player Embed Modes',
        detail: 'Switch between Standard, Pure Embed, and No-Cookie (youtube-nocookie.com) if school networks restrict YouTube.',
      },
      {
        label: 'Landscape Full-Screen Lock',
        detail: 'Tap the custom Full Screen button to force landscape orientation cleanly on mobile devices, then auto-unlock when exiting.',
      },
      {
        label: 'Mark Done & Next Shortcut',
        detail: 'Check off the current chapter lecture and auto-advance to the next chapter in one smooth tap.',
      },
    ],
  },
];

export function InteractiveTourTab({onJumpToSection}: InteractiveTourTabProps) {
  const [stepIdx, setStepIdx] = useState(0);
  const [activeHotspotIdx, setActiveHotspotIdx] = useState(0);

  // Ephemeral preview states for sandbox simulation (never mutates real study logs)
  const [simClockUrgent, setSimClockUrgent] = useState(false);
  const [simDailyChapters, setSimDailyChapters] = useState(2);
  const [simExamPct, setSimExamPct] = useState(88);
  const [simStages, setSimStages] = useState({
    lecture: true,
    practice: true,
    ncert: false,
    pyq: false,
  });
  const [simOmrPick, setSimOmrPick] = useState<'A' | 'B' | 'C' | 'D' | null>('B');
  const [simExamTab, setSimExamTab] = useState<'omr' | 'practice'>('omr');
  const [simShowExplanation, setSimShowExplanation] = useState(true);
  const [simEmbedMode, setSimEmbedMode] = useState<'Standard' | 'Pure Embed' | 'No-Cookie'>('Standard');
  const [simLectureDone, setSimLectureDone] = useState(false);

  const currentStep = TOUR_STEPS[stepIdx];
  const activeHotspot = currentStep.hotspots[activeHotspotIdx] ?? currentStep.hotspots[0];

  const selectStep = (nextIdx: number) => {
    setStepIdx(nextIdx);
    setActiveHotspotIdx(0);
  };

  const stageDoneCount = Object.values(simStages).filter(Boolean).length;
  const stagePct = Math.round((stageDoneCount / 4) * 100);

  return (
    <div className="space-y-5">
      {/* Header & Step Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-q12-border">
        <div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center px-2.5 py-0.5 q12-control-radius text-[10px] font-mono font-bold uppercase tracking-wider bg-q12-accent-soft text-q12-accent border border-q12-accent/30">
              Interactive Tour
            </span>
            <span className="text-xs text-q12-muted">Safe Sandbox Mode</span>
          </div>
          <h3
            className="mt-1.5 text-base sm:text-lg font-bold text-q12-ink"
            style={{fontFamily: 'var(--font-display)'}}
          >
            {currentStep.stepNum}. {currentStep.title}
          </h3>
          <p className="mt-1 text-xs text-q12-secondary leading-relaxed max-w-2xl">
            {currentStep.summary}
          </p>
        </div>

        <button
          type="button"
          onClick={() => onJumpToSection(currentStep.targetSection)}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto"
        >
          <span>{currentStep.ctaLabel}</span>
          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Segmented Step Switcher */}
      <div
        role="tablist"
        aria-label="Interactive walkthrough steps"
        className="flex flex-nowrap sm:flex-wrap items-center gap-1.5 p-1.5 overflow-x-auto no-scrollbar max-w-full min-w-0 q12-card-radius border border-q12-border bg-q12-subtle"
      >
        {TOUR_STEPS.map((step, idx) => {
          const isCurrent = idx === stepIdx;
          return (
            <button
              key={step.id}
              type="button"
              role="tab"
              aria-selected={isCurrent}
              onClick={() => selectStep(idx)}
              className={`px-3 py-1.5 text-xs font-semibold q12-control-radius transition-all whitespace-nowrap shrink-0 ${
                isCurrent
                  ? 'bg-q12-accent text-q12-accent-ink'
                  : 'text-q12-secondary hover:text-q12-ink'
              }`}
            >
              {step.stepNum}. {step.label}
            </button>
          );
        })}
      </div>

      {/* Main Split: Interactive Canvas (Left) + Clickable Hotspots (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Left: Stable Interactive Screenshot Preview Canvas */}
        <div className="lg:col-span-7 min-w-0 q12-card-radius border border-q12-border bg-q12-subtle p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[380px] sm:min-h-[460px]">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-q12-border text-[11px] font-mono text-q12-muted">
            <span>Live Interactive Preview</span>
            <span className="text-q12-accent">Tap elements to test</span>
          </div>

          <div className="flex-1 flex flex-col justify-center py-1">
            {/* STEP 1: BOARD CLOCK */}
            {currentStep.id === 'clock' && (
              <div className="q12-card-radius border border-q12-border bg-q12-surface p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-mono text-q12-accent">
                      CBSE Class XII 2027 · 16 Feb 10:30 AM IST
                    </p>
                    <p className="text-sm font-bold text-q12-ink">
                      {simClockUrgent ? 'Final Month Alert (≤ 30 days)' : 'Crunch Window Active (85 days)'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSimClockUrgent((prev) => !prev)}
                    className="px-3 py-1.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent whitespace-nowrap shrink-0 self-start sm:self-auto transition-colors"
                  >
                    {simClockUrgent ? 'Switch to 85 Days' : 'Simulate Final 30 Days'}
                  </button>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  {[
                    {val: simClockUrgent ? '24' : '85', lbl: 'DAYS'},
                    {val: simClockUrgent ? '06' : '14', lbl: 'HOURS'},
                    {val: '32', lbl: 'MINS'},
                    {val: '09', lbl: 'SECS'},
                  ].map((tile) => (
                    <RollingClockTile
                      key={tile.lbl}
                      value={tile.val}
                      label={tile.lbl}
                      urgent={simClockUrgent}
                      compact
                    />
                  ))}
                </div>

                <div className="pt-2 border-t border-q12-border flex items-center gap-2 text-xs text-q12-secondary">
                  <Clock className="w-3.5 h-3.5 text-q12-accent shrink-0" aria-hidden="true" />
                  <span>CBSE 2027 IST Sync: Auto-advances across all 8 dates &amp; expires cleanly after 9 Apr 2027.</span>
                </div>
              </div>
            )}

            {/* STEP 2: ACHIEVEMENTS */}
            {currentStep.id === 'achievements' && (
              <div className="q12-card-radius border border-q12-border bg-q12-surface p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div
                    className={`q12-control-radius border p-3.5 transition-colors ${
                      simDailyChapters >= 3
                        ? 'border-q12-amber-border bg-q12-amber-soft'
                        : 'border-q12-border bg-q12-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-q12-ink">
                        Quick Learner
                      </span>
                      <Zap
                        className={`w-4 h-4 shrink-0 ${
                          simDailyChapters >= 3 ? 'text-q12-amber' : 'text-q12-muted'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-mono tabular-nums text-q12-secondary">
                      {simDailyChapters >= 3
                        ? `✓ Unlocked · ${simDailyChapters} chapters today`
                        : `Progress: ${simDailyChapters} / 3 chapters today`}
                    </p>
                  </div>

                  <div
                    className={`q12-control-radius border p-3.5 transition-colors ${
                      simExamPct > 90
                        ? 'border-q12-accent bg-q12-accent-soft'
                        : 'border-q12-border bg-q12-subtle'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-q12-ink">
                        Exam Ready
                      </span>
                      <Trophy
                        className={`w-4 h-4 shrink-0 ${
                          simExamPct > 90 ? 'text-q12-accent' : 'text-q12-muted'
                        }`}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-1.5 text-[11px] font-mono tabular-nums text-q12-secondary">
                      {simExamPct > 90
                        ? `✓ Unlocked · Scored ${simExamPct}% in Exam Hall`
                        : `Best: ${simExamPct}% · Need >90% to unlock`}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => setSimDailyChapters((prev) => (prev >= 5 ? 1 : prev + 1))}
                    className="px-3 py-1.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent whitespace-nowrap transition-colors"
                  >
                    +1 Chapter Today ({simDailyChapters})
                  </button>
                  <button
                    type="button"
                    onClick={() => setSimExamPct((prev) => (prev > 90 ? 88 : 94))}
                    className="px-3 py-1.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent whitespace-nowrap transition-colors"
                  >
                    {simExamPct > 90 ? 'Test 88% Score' : 'Simulate 94% Sample Paper'}
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3: SUBJECT TRACKER */}
            {currentStep.id === 'tracker' && (
              <div className="q12-card-radius border border-q12-border bg-q12-surface p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between gap-2 pb-2 border-b border-q12-border">
                  <div className="min-w-0">
                    <p className="text-[11px] font-mono text-q12-muted">
                      Physics 042 · Chapter 01
                    </p>
                    <p className="text-sm font-bold text-q12-ink truncate">
                      Electric Charges and Fields
                    </p>
                  </div>
                  <span className="text-xs font-mono font-bold text-q12-success tabular-nums shrink-0">
                    {stagePct}% ({stageDoneCount}/4)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {(
                    [
                      {key: 'lecture', label: 'Lecture done'},
                      {key: 'practice', label: 'Practice done'},
                      {key: 'ncert', label: 'NCERT done'},
                      {key: 'pyq', label: 'PYQ done'},
                    ] as const
                  ).map((st) => {
                    const checked = simStages[st.key];
                    return (
                      <button
                        key={st.key}
                        type="button"
                        onClick={() => {
                          const nextVal = !simStages[st.key];
                          playCheckSound(nextVal);
                          setSimStages((prev) => ({
                            ...prev,
                            [st.key]: nextVal,
                          }));
                        }}
                        className={`flex items-center gap-2 px-3 py-2.5 q12-control-radius border text-xs font-semibold transition-colors text-left ${
                          checked
                            ? 'bg-q12-success-soft border-q12-success text-q12-success'
                            : 'bg-q12-subtle border-q12-border text-q12-ink'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-sm border flex items-center justify-center shrink-0 ${
                            checked
                              ? 'bg-q12-success border-q12-success text-white'
                              : 'border-q12-border-strong'
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" aria-hidden="true" />}
                        </span>
                        <span className="truncate">{st.label}</span>
                      </button>
                    );
                  })}
                </div>

                {stageDoneCount === 4 ? (
                  <p className="text-xs font-semibold text-q12-success flex items-center gap-1.5 pt-1">
                    <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>All 4 stages ticked — chapter auto-completes with completion seal!</span>
                  </p>
                ) : (
                  <p className="text-xs text-q12-muted">
                    Tap each stage above to hear the native Web Audio synthesizer pop.
                  </p>
                )}
              </div>
            )}

            {/* STEP 4: EXAMINATION HALL */}
            {currentStep.id === 'exam' && (
              <div className="q12-card-radius border border-q12-banner-border bg-q12-banner-bg text-q12-banner-ink p-4 sm:p-5 space-y-3.5">
                {/* Header with paper title, timer, and tab selector */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 pb-2.5 border-b border-q12-banner-border">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileCheck2 className="w-4 h-4 text-q12-banner-accent shrink-0" aria-hidden="true" />
                    <span className="text-xs font-semibold truncate">
                      Physics Competitive Paper I (Code 042)
                    </span>
                  </div>

                  <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                    <span className="font-mono text-xs text-q12-banner-muted tabular-nums bg-black/30 px-2 py-0.5 rounded-md border border-q12-banner-border">
                      ⏱ 00:44:12
                    </span>
                    <div className="inline-flex rounded-md p-0.5 bg-black/30 border border-q12-banner-border text-[11px]">
                      <button
                        type="button"
                        onClick={() => setSimExamTab('omr')}
                        className={`px-2.5 py-0.5 rounded-sm transition-colors ${
                          simExamTab === 'omr'
                            ? 'bg-q12-success text-white font-semibold'
                            : 'text-q12-banner-muted hover:text-q12-banner-ink'
                        }`}
                      >
                        OMR Exam
                      </button>
                      <button
                        type="button"
                        onClick={() => setSimExamTab('practice')}
                        className={`px-2.5 py-0.5 rounded-sm transition-colors ${
                          simExamTab === 'practice'
                            ? 'bg-q12-banner-btn text-q12-banner-btn-ink font-semibold'
                            : 'text-q12-banner-muted hover:text-q12-banner-ink'
                        }`}
                      >
                        Practice + PDF
                      </button>
                    </div>
                  </div>
                </div>

                {simExamTab === 'omr' ? (
                  <div className="q12-control-radius border border-q12-banner-border bg-black/25 p-3.5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-xs font-mono text-q12-banner-accent font-semibold shrink-0">
                        Q01 · Verified Question (+4 / −1)
                      </span>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-q12-banner-accent/15 border border-q12-banner-accent/35 text-q12-banner-accent self-start sm:self-auto leading-snug">
                        <Flame className="w-2.5 h-2.5 shrink-0" />
                        <span>Published · Electrostatics · Key Stripped Live</span>
                      </span>
                    </div>

                    <p className="text-xs text-q12-banner-ink/90 leading-relaxed">
                      Two point charges +2q and +2q are placed at distance 2a. Determine the net electric potential at their midpoint:
                    </p>

                    <div className="space-y-2 pt-1">
                      <div className="flex items-center gap-2">
                        {(['A', 'B', 'C', 'D'] as const).map((opt) => {
                          const selected = simOmrPick === opt;
                          return (
                            <button
                              key={opt}
                              type="button"
                              onClick={() => {
                                playOmrBubbleSound();
                                setSimOmrPick(opt);
                              }}
                              className={`w-9 h-9 rounded-full border font-mono text-xs font-bold transition-all ${
                                selected
                                  ? opt === 'B'
                                    ? 'bg-q12-success border-q12-success text-white ring-2 ring-q12-success/35'
                                    : 'bg-q12-banner-accent border-q12-banner-accent text-white'
                                  : 'bg-white/5 border-q12-banner-border text-q12-banner-muted hover:border-q12-banner-accent'
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>

                      <div className="p-2 rounded-md bg-white/5 border border-q12-banner-border flex items-center justify-between text-xs font-mono">
                        <span className="text-q12-banner-muted">
                          Marked: <strong className="text-q12-banner-ink">{simOmrPick ?? 'None'}</strong>
                        </span>
                        <span className={simOmrPick === 'B' ? 'text-q12-success font-semibold' : 'text-q12-banner-accent'}>
                          {simOmrPick === 'B' ? '✓ Deterministic Key Match (+4 Marks)' : 'Marking Scheme Key: B'}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="q12-control-radius border border-q12-banner-border bg-black/25 p-3.5 space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5">
                      <span className="text-xs font-mono text-q12-success font-semibold shrink-0">
                        Result · Practice Sheet + Marking Scheme Unlocked
                      </span>
                      <span className="text-[10px] font-mono text-q12-banner-muted">
                        Available even at 0 marks
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-q12-banner-border">
                      <button
                        type="button"
                        onClick={() => setSimShowExplanation((prev) => !prev)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 q12-control-radius border border-q12-success/45 bg-q12-success/15 text-q12-success text-xs font-semibold"
                      >
                        <BookOpen className="w-3.5 h-3.5 shrink-0" />
                        <span>{simShowExplanation ? 'Hide Marking Rule' : 'Inspect Marking Scheme'}</span>
                      </button>

                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 q12-control-radius border border-q12-banner-border bg-white/5 text-q12-banner-ink text-xs font-mono">
                        <FileText className="w-3.5 h-3.5 text-q12-banner-accent" />
                        <span>Practice Sheet PDF · Marking Scheme PDF</span>
                      </span>
                    </div>

                    {simShowExplanation && (
                      <div className="p-3 q12-control-radius bg-white/5 border border-q12-success/40 space-y-1.5 text-xs">
                        <p className="font-mono text-q12-success font-semibold">
                          Deterministic Solution · Ch 1 Electrostatic Potential
                        </p>
                        <p className="text-[11px] text-q12-banner-ink/85 leading-relaxed">
                          Potential is scalar: V = V₁ + V₂ = k(2q)/a + k(2q)/a = 4kq/a = q / (πε₀a). Linked directly to Physics Study Library + Diagram viewer.
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* STEP 5: 12TH HACKERS */}
            {currentStep.id === 'hackers' && (
              <div className="q12-card-radius border border-q12-border bg-q12-surface p-4 sm:p-5 space-y-4">
                <div className="q12-control-radius bg-q12-banner-bg text-q12-banner-ink p-4 border border-q12-banner-border flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-full bg-q12-banner-accent text-white flex items-center justify-center shrink-0">
                      <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-semibold truncate">
                        01. Electric Charges &amp; Fields · One-Shot
                      </p>
                      <p className="text-[11px] font-mono text-q12-banner-muted">
                        Engine: {simEmbedMode}
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setSimLectureDone((prev) => !prev)}
                    className={`px-3 py-1.5 text-xs font-semibold q12-control-radius transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto ${
                      simLectureDone
                        ? 'bg-q12-success text-white'
                        : 'bg-q12-banner-btn text-q12-banner-btn-ink'
                    }`}
                  >
                    {simLectureDone ? '✓ Lecture Synced' : 'Mark Done & Next'}
                  </button>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[11px] font-mono text-q12-muted">
                    Choose YouTube Embed Engine:
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {(['Standard', 'Pure Embed', 'No-Cookie'] as const).map((mode) => (
                      <button
                        key={mode}
                        type="button"
                        onClick={() => setSimEmbedMode(mode)}
                        className={`px-3 py-1.5 text-xs font-semibold q12-control-radius border transition-colors whitespace-nowrap ${
                          simEmbedMode === mode
                            ? 'bg-q12-accent text-q12-accent-ink border-q12-accent'
                            : 'bg-q12-subtle text-q12-secondary border-q12-border'
                        }`}
                      >
                        {mode}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Bottom Step Navigation Bar */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-q12-border">
            <button
              type="button"
              onClick={() => selectStep((stepIdx - 1 + TOUR_STEPS.length) % TOUR_STEPS.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:border-q12-accent whitespace-nowrap transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Previous</span>
            </button>
            <span className="text-xs font-mono font-semibold tabular-nums text-q12-muted">
              Step {stepIdx + 1} of {TOUR_STEPS.length}
            </span>
            <button
              type="button"
              onClick={() => selectStep((stepIdx + 1) % TOUR_STEPS.length)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:border-q12-accent whitespace-nowrap transition-colors"
            >
              <span>Next</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Right: Clickable Feature Hotspots */}
        <div className="lg:col-span-5 min-w-0 q12-card-radius border border-q12-border bg-q12-surface p-4 sm:p-5 flex flex-col justify-between gap-4 min-h-[380px] sm:min-h-[460px] apple-surface">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold tracking-wider uppercase text-q12-accent">
                Feature Hotspots
              </p>
              <span className="text-[11px] font-mono text-q12-muted">
                Click to expand
              </span>
            </div>

            <div className="space-y-2">
              {currentStep.hotspots.map((spot, idx) => {
                const selected = idx === activeHotspotIdx;
                return (
                  <button
                    key={spot.label}
                    type="button"
                    onClick={() => setActiveHotspotIdx(idx)}
                    className={`w-full text-left p-3 q12-control-radius border transition-all ${
                      selected
                        ? 'bg-q12-accent-soft border-q12-accent'
                        : 'bg-q12-subtle border-q12-border hover:border-q12-accent/50'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <p className={`text-xs font-semibold ${selected ? 'text-q12-accent' : 'text-q12-ink'}`}>
                        {spot.label}
                      </p>
                      {selected && (
                        <span className="w-1.5 h-1.5 rounded-full bg-q12-accent shrink-0" />
                      )}
                    </div>
                    {selected && (
                      <p className="mt-1.5 text-xs text-q12-secondary leading-relaxed">
                        {spot.detail}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Reset Preview Controls */}
          <div className="pt-3 border-t border-q12-border flex items-center justify-between gap-2 text-xs text-q12-muted">
            <span className="truncate font-mono">{activeHotspot.label}</span>
            <button
              type="button"
              onClick={() => {
                setSimClockUrgent(false);
                setSimDailyChapters(2);
                setSimExamPct(88);
                setSimStages({
                  lecture: true,
                  practice: true,
                  ncert: false,
                  pyq: false,
                });
                setSimOmrPick('B');
                setSimEmbedMode('Standard');
                setSimLectureDone(false);
                setSimExamTab('omr');
                setSimShowExplanation(true);
              }}
              className="inline-flex items-center gap-1 text-q12-accent hover:underline whitespace-nowrap shrink-0 font-semibold"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Reset Sandbox</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
