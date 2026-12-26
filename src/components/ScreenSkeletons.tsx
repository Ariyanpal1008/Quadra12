import {type ReactNode, useEffect, useRef, useState} from 'react';
import {useReducedMotion} from 'motion/react';

function Sk({
  className = '',
  variant = 'base',
}: {
  className?: string;
  variant?: 'base' | 'strong' | 'btn';
}) {
  const baseClass =
    variant === 'btn'
      ? 'q12-sk-btn'
      : variant === 'strong'
        ? 'q12-sk-strong'
        : 'q12-sk-block';
  return <div aria-hidden="true" className={`${baseClass} ${className}`} />;
}

export interface SkeletonRevealProps {
  /** Unique key representing the current view/tab/modal state. Changing it triggers a brief skeleton shimmer. */
  triggerKey: string;
  /** Layout-matched skeleton element to display during the transition window. */
  skeleton: ReactNode;
  /** Deterministic transition duration in ms (capped so slow assets or offline mode never trap the user). */
  delayMs?: number;
  /** Set true to skip skeleton on the very first mount (e.g. Overview when #q12-boot-skeleton already covered boot). */
  skipInitial?: boolean;
  className?: string;
  children: ReactNode;
}

/**
 * Reusable, layout-matched skeleton wrapper with deterministic reveal timing
 * and GPU-composited fade-in (`transform`/`opacity` only). Respects `prefers-reduced-motion`.
 */
export function SkeletonReveal({
  triggerKey,
  skeleton,
  delayMs = 150,
  skipInitial = false,
  className = '',
  children,
}: SkeletonRevealProps) {
  const prefersReduced = useReducedMotion();
  const isFirstRender = useRef(true);
  const [readyKey, setReadyKey] = useState<string>(() =>
    skipInitial || prefersReduced ? triggerKey : '',
  );

  useEffect(() => {
    if (prefersReduced) {
      setReadyKey(triggerKey);
      isFirstRender.current = false;
      return;
    }

    if (isFirstRender.current) {
      isFirstRender.current = false;
      if (skipInitial) {
        setReadyKey(triggerKey);
        return;
      }
    }

    const cappedMs = Math.min(Math.max(delayMs, 60), 280);
    const timer = window.setTimeout(() => {
      setReadyKey(triggerKey);
    }, cappedMs);

    return () => window.clearTimeout(timer);
  }, [triggerKey, delayMs, skipInitial, prefersReduced]);

  const showSkeleton = !prefersReduced && readyKey !== triggerKey;

  if (showSkeleton) {
    return (
      <div
        role="status"
        aria-live="polite"
        aria-label="Loading view"
        className={className}
      >
        {skeleton}
      </div>
    );
  }

  return (
    <div key={triggerKey} className={`q12-view-fade ${className}`}>
      {children}
    </div>
  );
}

/** Overview hero + 2x2 subject cards + summary strip skeleton */
export function OverviewSkeleton() {
  return (
    <div className="space-y-6 sm:space-y-8" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-4 sm:p-7 lg:p-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-stretch">
          <div className="lg:col-span-7 flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-center gap-3">
                <Sk className="w-6 h-0.5 shrink-0" />
                <Sk className="h-3 w-2/3 max-w-[280px]" />
              </div>
              <div className="space-y-2 pt-1">
                <Sk className="h-9 sm:h-11 w-5/6" />
                <Sk className="h-9 sm:h-11 w-2/3" />
              </div>
              <div className="space-y-1.5 pt-1">
                <Sk className="h-3.5 w-full" />
                <Sk className="h-3.5 w-[92%]" />
                <Sk className="h-3.5 w-[68%]" />
              </div>
            </div>
            <div className="space-y-3">
              <Sk variant="btn" className="h-11 w-48 rounded-full" />
              <div className="flex items-center gap-3">
                <Sk className="h-3.5 w-24" />
                <Sk variant="strong" className="h-8 w-8 rounded-full" />
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 grid grid-cols-2 gap-3 items-stretch">
            {[0, 1, 2, 3].map((i) => (
              <div
                key={i}
                className="bg-q12-subtle border border-q12-border q12-card-radius p-2.5 flex flex-col gap-2"
              >
                <Sk variant="strong" className="w-full aspect-[4/3] rounded-xl" />
                <div className="flex items-center justify-between gap-2">
                  <Sk className="h-3.5 w-2/3" />
                  <Sk className="h-3 w-6" />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-4 space-y-2"
          >
            <Sk className="h-3 w-20" />
            <Sk className="h-6 w-14" />
            <Sk className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Subject Tracker header, tabs, progress bar, and chapter list skeleton */
export function TrackerSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="space-y-2 flex-1">
            <Sk className="h-3 w-36" />
            <Sk className="h-7 w-48 max-w-full" />
            <Sk className="h-3 w-3/5 max-w-[360px]" />
          </div>
          <div className="flex gap-2">
            <Sk variant="strong" className="h-9 w-24" />
            <Sk variant="btn" className="h-9 w-28" />
          </div>
        </div>

        <div className="flex flex-wrap gap-2 pt-3 border-t border-q12-border">
          {[0, 1, 2, 3].map((i) => (
            <Sk key={i} variant="strong" className="h-8 w-24" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-3.5 space-y-2"
          >
            <Sk className="h-3 w-20" />
            <Sk className="h-6 w-14" />
            <Sk className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>

      <div className="bg-q12-surface border border-q12-border q12-card-radius divide-y divide-q12-border overflow-hidden">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="p-3.5 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <div className="flex items-center gap-3 flex-1 min-w-0">
              <Sk variant="strong" className="w-7 h-7 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <Sk className="h-3.5 w-3/4 max-w-[300px]" />
                <Sk className="h-3 w-1/2 max-w-[180px]" />
              </div>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {[0, 1, 2, 3].map((j) => (
                <Sk key={j} variant="strong" className="h-7 w-14" />
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Interactive Virtual Lab hub (filters + simulation card grid) skeleton */
export function LabHubSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-4">
        <div className="space-y-2">
          <Sk className="h-3 w-40" />
          <Sk className="h-7 w-48 max-w-full" />
          <Sk className="h-3 w-2/3 max-w-[400px]" />
        </div>
        <div className="flex flex-col sm:flex-row gap-2.5 pt-3 border-t border-q12-border">
          <Sk variant="strong" className="h-9 flex-1 max-w-md" />
          <div className="flex flex-wrap gap-1.5">
            {[0, 1, 2, 3, 4].map((i) => (
              <Sk key={i} variant="strong" className="h-8 w-20" />
            ))}
          </div>
        </div>
      </div>

      <div className="q12-fluid-grid">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-4 space-y-2.5"
          >
            <div className="flex items-center justify-between gap-2">
              <Sk className="h-3 w-16" />
              <Sk className="h-3 w-12" />
            </div>
            <Sk className="h-4 w-4/5" />
            <Sk className="h-3 w-11/12" />
            <Sk variant="strong" className="h-8 w-full mt-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Single Simulation Workbench canvas + controls rail skeleton */
export function SimulationSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-4 sm:p-6 flex flex-wrap items-center justify-between gap-3">
        <div className="space-y-2 flex-1 min-w-0">
          <Sk className="h-3 w-36" />
          <Sk className="h-7 w-64 max-w-full" />
        </div>
        <div className="flex gap-2">
          <Sk variant="strong" className="h-9 w-24" />
          <Sk variant="btn" className="h-9 w-28" />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-q12-surface border border-q12-border q12-card-radius p-4 sm:p-6 space-y-4">
          <Sk variant="strong" className="w-full aspect-[16/10] rounded-xl" />
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            {[0, 1, 2, 3].map((i) => (
              <Sk key={i} className="h-14 w-full" />
            ))}
          </div>
        </div>
        <div className="lg:col-span-4 bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-4">
          <Sk className="h-4 w-32" />
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <div className="flex justify-between">
                <Sk className="h-3 w-28" />
                <Sk className="h-3 w-12" />
              </div>
              <Sk variant="strong" className="h-2.5 w-full rounded-full" />
            </div>
          ))}
          <Sk variant="btn" className="h-10 w-full mt-2" />
        </div>
      </div>
    </div>
  );
}

/** Sub-view skeleton inside Examination Hall (OMR / Practice / Archive tabs) */
export function ExamSubViewSkeleton({
  variant = 'omr_hall',
}: {
  variant?: 'omr_hall' | 'practice' | 'archive_sqp';
}) {
  if (variant === 'practice') {
    return (
      <div className="space-y-5" aria-hidden="true">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[0, 1, 2, 3].map((i) => (
            <Sk key={i} variant="strong" className="h-16 w-full" />
          ))}
        </div>
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-7 space-y-4">
          <div className="flex justify-between gap-3">
            <Sk className="h-4 w-36" />
            <Sk className="h-4 w-24" />
          </div>
          <div className="space-y-2">
            <Sk className="h-5 w-full" />
            <Sk className="h-5 w-3/4" />
          </div>
          <div className="space-y-2.5 pt-2">
            {[0, 1, 2, 3].map((i) => (
              <Sk key={i} variant="strong" className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'archive_sqp') {
    return (
      <div className="space-y-5" aria-hidden="true">
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="space-y-2 flex-1">
              <Sk className="h-3 w-32" />
              <Sk className="h-6 w-52 max-w-full" />
              <Sk className="h-3 w-3/4 max-w-[400px]" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {[0, 1, 2, 3].map((i) => (
                <Sk key={i} variant="strong" className="h-8 w-20" />
              ))}
            </div>
          </div>
          {/* Live Paper-Audit Summary Strip (7 tiles) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-1">
            {[0, 1, 2, 3, 4, 5, 6].map((i) => (
              <div
                key={i}
                className={`px-3 py-2 q12-control-radius border border-q12-border bg-q12-subtle space-y-1.5 ${
                  i === 6 ? 'col-span-2 sm:col-span-1' : ''
                }`}
              >
                <Sk className="h-2.5 w-10" />
                <Sk className="h-3.5 w-16" />
              </div>
            ))}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-q12-border">
            <div className="flex gap-2">
              <Sk variant="strong" className="h-8 w-24" />
              <Sk variant="strong" className="h-8 w-32" />
            </div>
            <Sk variant="btn" className="h-8 w-28" />
          </div>
        </div>
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-3">
          <div className="flex items-center justify-between pb-2.5 border-b border-q12-border">
            <Sk className="h-4 w-36" />
            <Sk className="h-3 w-16" />
          </div>
          {[0, 1, 2].map((i) => (
            <div key={i} className="py-3 space-y-2">
              <Sk className="h-4 w-11/12" />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                <Sk variant="strong" className="h-7 w-full" />
                <Sk variant="strong" className="h-7 w-full" />
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-4 space-y-2"
          >
            <div className="flex items-center justify-between gap-2">
              <Sk className="h-4 w-20" />
              <Sk className="h-3 w-12" />
            </div>
            <Sk className="h-3 w-24" />
          </div>
        ))}
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {[0, 1].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-6 space-y-4"
          >
            <div className="flex justify-between gap-2">
              <Sk className="h-3 w-32" />
              <Sk className="h-3 w-24" />
            </div>
            <Sk className="h-6 w-3/4" />
            <Sk className="h-3.5 w-full" />
            <div className="space-y-1.5">
              <Sk className="h-3 w-5/6" />
              <Sk className="h-3 w-2/3" />
            </div>
            <div className="flex flex-wrap justify-between gap-2 pt-3 border-t border-q12-border">
              <Sk className="h-4 w-28" />
              <div className="flex gap-2">
                <Sk variant="strong" className="h-9 w-28" />
                <Sk variant="btn" className="h-9 w-28" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/** Full Examination Hall shell + lobby skeleton */
export function ExamHallSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <Sk className="h-3 w-44 max-w-full" />
            <Sk className="h-7 w-48 max-w-full" />
            <Sk className="h-3 w-4/5 max-w-[440px]" />
          </div>
          <div className="p-3.5 q12-card-radius border border-q12-border bg-q12-subtle w-full lg:w-[240px] space-y-2 shrink-0">
            <Sk className="h-3 w-24" />
            <Sk variant="strong" className="h-8 w-full" />
          </div>
        </div>
        <div className="flex flex-wrap gap-2 pt-3 border-t border-q12-border">
          <Sk variant="strong" className="h-8 w-28" />
          <Sk variant="strong" className="h-8 w-36" />
          <Sk variant="strong" className="h-8 w-40" />
        </div>
      </div>
      <ExamSubViewSkeleton variant="omr_hall" />
    </div>
  );
}

/** 12th Hackers playlist header, subject tabs, video frame & lecture list skeleton */
export function HackersSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 sm:p-6 space-y-4">
        <div className="space-y-2">
          <Sk className="h-3 w-40" />
          <Sk className="h-7 w-48 max-w-full" />
          <Sk className="h-3 w-3/4 max-w-[400px]" />
        </div>
        <div className="flex flex-wrap gap-2 pt-3 border-t border-q12-border">
          {[0, 1, 2, 3].map((i) => (
            <Sk key={i} variant="strong" className="h-8 w-24" />
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-4 space-y-2.5"
          >
            <Sk className="h-3 w-20" />
            <Sk className="h-5 w-2/3" />
            <Sk className="h-1.5 w-full rounded-full" />
            <Sk variant="btn" className="h-8 w-full mt-1" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Settings modal right content pane skeleton */
export function SettingsSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="q12-card-radius border border-q12-border bg-q12-surface p-5 space-y-4">
        <div className="space-y-2 pb-3 border-b border-q12-border">
          <Sk className="h-3 w-36" />
          <Sk className="h-5 w-56 max-w-full" />
        </div>
        <div className="space-y-3">
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center justify-between gap-4">
              <div className="space-y-1.5 flex-1">
                <Sk className="h-3.5 w-2/5" />
                <Sk className="h-3 w-3/4" />
              </div>
              <Sk variant="strong" className="h-7 w-12 rounded-full shrink-0" />
            </div>
          ))}
        </div>
      </div>
      <div className="q12-card-radius border border-q12-border bg-q12-surface p-5 space-y-3">
        <Sk className="h-4 w-44" />
        <Sk variant="strong" className="h-10 w-full" />
        <div className="flex flex-wrap gap-2">
          <Sk variant="btn" className="h-9 w-32" />
          <Sk variant="strong" className="h-9 w-28" />
        </div>
      </div>
    </div>
  );
}

/** Help Desk modal body skeleton */
export function HelpDeskSkeleton() {
  return (
    <div className="space-y-4" aria-hidden="true">
      <div className="p-4 q12-card-radius bg-q12-subtle border border-q12-border space-y-2">
        <Sk className="h-4 w-32" />
        <Sk className="h-3 w-4/5" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 q12-card-radius bg-q12-surface border border-q12-border space-y-2"
          >
            <Sk className="h-4 w-1/2" />
            <Sk className="h-3 w-full" />
            <Sk className="h-3 w-3/4" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Achievements modal summary + badge grid skeleton */
export function AchievementsSkeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-4">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Sk className="h-3 w-20" />
              <Sk className="h-6 w-16" />
              <Sk className="h-2.5 w-24" />
            </div>
          ))}
        </div>
        <Sk className="h-1.5 w-full rounded-full" />
      </div>
      <div className="q12-fluid-grid">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="bg-q12-surface border border-q12-border q12-card-radius p-4 space-y-3"
          >
            <div className="flex items-center gap-3">
              <Sk variant="strong" className="w-10 h-10 rounded-full shrink-0" />
              <div className="space-y-1.5 flex-1">
                <Sk className="h-4 w-3/4" />
                <Sk className="h-3 w-1/2" />
              </div>
            </div>
            <Sk className="h-3 w-full" />
            <Sk className="h-1.5 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>
  );
}

/** Terms & Conditions modal document skeleton */
export function TermsSkeleton() {
  return (
    <div className="space-y-5" aria-hidden="true">
      <div className="p-4 q12-card-radius border border-q12-border bg-q12-subtle space-y-2">
        <Sk className="h-4 w-3/5" />
        <Sk className="h-3 w-full" />
        <Sk className="h-3 w-4/5" />
      </div>
      {[0, 1, 2, 3, 4].map((i) => (
        <div key={i} className="space-y-1.5 pl-4">
          <Sk className="h-3.5 w-1/2" />
          <Sk className="h-3 w-full" />
          <Sk className="h-3 w-[92%]" />
        </div>
      ))}
    </div>
  );
}

/** 3D Study Studio loading skeleton shown before WebGL canvas warms up */
export function ThreeLabSkeleton() {
  return (
    <div
      className="flex flex-col items-center justify-center gap-4 w-full h-full bg-q12-canvas p-6"
      aria-hidden="true"
    >
      <div className="w-40 h-40 sm:w-52 sm:h-52 rounded-full border border-q12-border bg-q12-surface flex items-center justify-center">
        <Sk variant="strong" className="w-24 h-24 sm:w-28 sm:h-28 rounded-full" />
      </div>
      <div className="flex flex-col items-center gap-2">
        <Sk className="h-3.5 w-44" />
        <Sk className="h-3 w-32" />
      </div>
    </div>
  );
}
