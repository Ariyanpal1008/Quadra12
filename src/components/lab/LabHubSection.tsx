import {useEffect, useMemo, useRef, useState} from 'react';
import {motion, useReducedMotion} from 'motion/react';
import {
  ArrowRight,
  BookOpen,
  Box,
  CheckCircle2,
  FlaskConical,
  Search,
  Sparkles,
} from 'lucide-react';
import {
  ALL_SIMULATIONS,
  LAB_HUB_PATH,
  SUBJECT_LAB_HUBS,
  buildPublicHref,
  getSimulationById,
} from '../../data/simulations';
import type {SubjectId} from '../../data/pcmbData';
import {
  getActiveStudentProfileId,
  loadStudentLabProgress,
} from '../../utils/v3Storage';
import {
  APPLE_SPRING,
  ScrollFocusHeading,
  ScrollRevealBand,
  ScrollStaggerCard,
} from '../FluidPrimitives';

interface LabHubSectionProps {
  initialSubjectFilter?: SubjectId | 'all';
  onNavigatePath: (path: string, options?: {preserveScroll?: boolean}) => void;
  onOpenStudyNotes: (subjectId: SubjectId, chapterId: string) => void;
  onOpenThreeLab?: (subjectId: SubjectId) => void;
}

const SUBJECT_FILTER_TABS: {id: SubjectId | 'all'; label: string}[] = [
  {id: 'all', label: 'All (50)'},
  {id: 'physics', label: 'Physics (14)'},
  {id: 'chemistry', label: 'Chemistry (10)'},
  {id: 'biology', label: 'Biology (13)'},
  {id: 'maths', label: 'Maths (13)'},
];

const SUBJECT_LABELS: Record<SubjectId | 'all', string> = {
  all: 'All PCMB',
  physics: 'Physics',
  chemistry: 'Chemistry',
  biology: 'Biology',
  maths: 'Mathematics',
};

export function LabHubSection({
  initialSubjectFilter = 'all',
  onNavigatePath,
  onOpenStudyNotes,
  onOpenThreeLab,
}: LabHubSectionProps) {
  const prefersReduced = useReducedMotion();
  const [subjectFilter, setSubjectFilter] = useState<SubjectId | 'all'>(
    initialSubjectFilter,
  );
  const [searchQuery, setSearchQuery] = useState('');
  const catalogueRef = useRef<HTMLDivElement>(null);

  // Sync filter whenever route-driven initialSubjectFilter updates (Overview cards, browser history, etc.)
  useEffect(() => {
    setSubjectFilter(initialSubjectFilter);
  }, [initialSubjectFilter]);

  const profileId = getActiveStudentProfileId();
  const labProgress = loadStudentLabProgress(profileId);
  const lastSim = labProgress.lastAccessedExperimentId
    ? getSimulationById(labProgress.lastAccessedExperimentId)
    : undefined;

  const filteredSimulations = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ALL_SIMULATIONS.filter((sim) => {
      if (subjectFilter !== 'all' && sim.subjectId !== subjectFilter) return false;
      if (!q) return true;
      return (
        sim.title.toLowerCase().includes(q) ||
        sim.chapterTitle.toLowerCase().includes(q) ||
        sim.objective.toLowerCase().includes(q) ||
        sim.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [subjectFilter, searchQuery]);

  const totalRepeats = Object.values(labProgress.repeatCounts).reduce(
    (s, n) => s + n,
    0,
  );
  const quizzesPassed = Object.values(labProgress.quizScores).filter(
    (q) => q.score >= 2,
  ).length;

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, path: string) => {
    e.preventDefault();
    onNavigatePath(path);
  };

  const scrollToCatalogue = () => {
    window.requestAnimationFrame(() => {
      catalogueRef.current?.scrollIntoView({
        behavior: 'smooth',
        block: 'start',
      });
    });
  };

  const handleSelectSubjectFilter = (
    nextFilter: SubjectId | 'all',
    options?: {scrollIntoCatalogue?: boolean},
  ) => {
    setSubjectFilter(nextFilter);
    const hub = SUBJECT_LAB_HUBS.find((h) => h.subjectId === nextFilter);
    onNavigatePath(hub ? hub.path : LAB_HUB_PATH, {preserveScroll: true});
    if (options?.scrollIntoCatalogue) {
      scrollToCatalogue();
    }
  };

  const handleExploreHubTap = (
    e: React.MouseEvent<HTMLAnchorElement>,
    hubSubjectId: SubjectId,
  ) => {
    e.preventDefault();
    const isAlreadySelected = subjectFilter === hubSubjectId;
    if (isAlreadySelected) {
      // Tapping an already-active hub still scrolls smoothly down to its experiments
      scrollToCatalogue();
      return;
    }
    handleSelectSubjectFilter(hubSubjectId, {scrollIntoCatalogue: true});
  };

  return (
    <section aria-labelledby="lab-hub-heading" className="space-y-8">
      {/* Header Summary */}
      <ScrollRevealBand>
        <div className="bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-8 space-y-6 apple-surface">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <ScrollFocusHeading>
            <div className="flex items-center gap-3 text-xs font-medium tracking-[0.12em] text-q12-accent">
              <span className="w-5 h-px bg-q12-accent shrink-0" aria-hidden="true" />
              <span>50 NCERT Simulations</span>
            </div>
            <h1
              id="lab-hub-heading"
              className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Virtual{' '}
              <em className="italic font-medium text-q12-accent">
                Lab.
              </em>
            </h1>
            <p className="mt-1.5 text-sm text-q12-secondary max-w-[60ch]">
              Interactive PCMB simulations with sliders, live graphs, and trial logging.
            </p>
          </ScrollFocusHeading>

          <div className="flex flex-wrap items-center gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-q12-border shrink-0">
            <div>
              <p className="text-xs text-q12-muted">Explored</p>
              <p className="mt-1 text-2xl font-mono font-semibold text-q12-ink tabular-nums">
                {labProgress.experimentsOpened.length}/50
              </p>
            </div>
            <div>
              <p className="text-xs text-q12-muted">Trials</p>
              <p className="mt-1 text-2xl font-mono font-semibold text-q12-ink tabular-nums">
                {totalRepeats}
              </p>
            </div>
            <div>
              <p className="text-xs text-q12-muted">Quizzes</p>
              <p className="mt-1 text-2xl font-mono font-semibold text-q12-success tabular-nums">
                {quizzesPassed}
              </p>
            </div>
          </div>
        </div>

        {/* Resume Last Simulation + 3D Studio Quick Launch */}
        <div className="flex flex-col sm:flex-row gap-3">
          {lastSim && (
            <div className="flex-1 p-4 q12-card-radius border border-q12-success/40 bg-q12-success-soft flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-q12-success">
                  Resume
                </p>
                <p className="mt-0.5 text-sm font-semibold text-q12-ink break-words leading-snug">
                  Ch {lastSim.chapterNumber}: {lastSim.title}
                </p>
              </div>
              <a
                href={buildPublicHref(lastSim.path)}
                onClick={(e) => handleLinkClick(e, lastSim.path)}
                className="q12-tactile inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium q12-control-radius bg-q12-success text-q12-surface hover:opacity-90 whitespace-nowrap shrink-0 touch-manipulation active:scale-[0.98] transition-all"
              >
                <span>Continue</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </a>
            </div>
          )}

          {onOpenThreeLab && (
            <button
              type="button"
              onClick={() =>
                onOpenThreeLab(subjectFilter === 'all' ? 'physics' : subjectFilter)
              }
              className="q12-tactile px-4 py-3 q12-card-radius border border-q12-border bg-q12-subtle hover:border-q12-accent transition-all flex items-center justify-between sm:justify-center gap-3 touch-manipulation active:scale-[0.98] shrink-0"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-q12-ink">
                <Box className="w-4 h-4 text-q12-accent" aria-hidden="true" />
                <span>3D Studio</span>
              </span>
              <Sparkles className="w-3.5 h-3.5 text-q12-accent" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-q12-border">
          <div className="flex flex-wrap items-center gap-2">
            {SUBJECT_FILTER_TABS.map((tab) => {
              const active = subjectFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectSubjectFilter(tab.id)}
                  aria-pressed={active}
                  className={`q12-tactile relative overflow-hidden px-3.5 py-2 text-xs font-medium q12-control-radius border transition-colors whitespace-nowrap touch-manipulation active:scale-[0.97] ${
                    active
                      ? 'text-q12-btn-ink border-q12-btn'
                      : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-accent hover:text-q12-ink'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="lab-subject-filter-pill"
                      transition={prefersReduced ? {duration: 0.01} : APPLE_SPRING}
                      className="absolute inset-0 bg-q12-btn rounded-[11px] pointer-events-none"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-q12-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search simulation, law, or chapter..."
              aria-label="Search interactive simulations"
              className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-q12-subtle border border-q12-border q12-control-radius text-q12-ink placeholder:text-q12-muted"
            />
          </div>
        </div>
        </div>
      </ScrollRevealBand>

      {/* Subject Hubs Crawlable Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUBJECT_LAB_HUBS.map((hub, idx) => {
          const isSelected = subjectFilter === hub.subjectId;
          return (
            <ScrollStaggerCard
              key={hub.subjectId}
              delay={idx * 0.04}
              direction="left"
              hoverLift
              className="h-full"
            >
              <a
                href={buildPublicHref(hub.path)}
                onClick={(e) => handleExploreHubTap(e, hub.subjectId)}
                aria-current={isSelected ? 'true' : undefined}
                className={`group q12-tactile q12-blueprint-grid h-full p-4 sm:p-5 q12-card-radius border transition-all flex flex-col justify-between gap-3 touch-manipulation active:scale-[0.985] select-none apple-surface ${
                  isSelected
                    ? 'border-q12-accent bg-q12-accent-soft ring-1 ring-q12-accent/35'
                    : 'border-q12-border bg-q12-surface hover:border-q12-accent'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-mono text-q12-accent">
                      {hub.chapterCount} Labs
                    </p>
                    {isSelected && (
                      <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 q12-control-radius bg-q12-accent text-q12-accent-ink">
                        Selected
                      </span>
                    )}
                  </div>
                  <h2 className="mt-1.5 text-base font-semibold text-q12-ink">
                    {hub.label}
                  </h2>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-q12-secondary group-hover:text-q12-accent transition-colors">
                  <span>{isSelected ? 'View Sims' : 'Explore'}</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                    aria-hidden="true"
                  />
                </span>
              </a>
            </ScrollStaggerCard>
          );
        })}
      </div>

      {/* Simulation Catalogue Header & Grid */}
      <div ref={catalogueRef} className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <ScrollFocusHeading key={`lab-cat-head-${subjectFilter}`} className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-q12-ink">
              {SUBJECT_LABELS[subjectFilter]} Simulations
            </h2>
            <span className="px-2 py-0.5 text-[11px] font-mono q12-control-radius bg-q12-elevated text-q12-secondary tabular-nums">
              {filteredSimulations.length}
            </span>
          </ScrollFocusHeading>
          {(subjectFilter !== 'all' || searchQuery.trim().length > 0) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleSelectSubjectFilter('all');
              }}
              className="text-xs font-medium text-q12-accent hover:underline touch-manipulation py-1 px-1"
            >
              Show All 50 Labs
            </button>
          )}
        </div>

        {filteredSimulations.length === 0 ? (
          <div className="p-10 q12-card-radius border border-q12-border bg-q12-surface text-center space-y-2 apple-surface">
            <p className="text-sm font-medium text-q12-ink">
              No experiments match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleSelectSubjectFilter('all');
              }}
              className="text-xs font-medium text-q12-accent hover:underline"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSimulations.map((sim) => {
              const isOpened = labProgress.experimentsOpened.includes(sim.id);
              const qScore = labProgress.quizScores[sim.id];
              const repeats = labProgress.repeatCounts[sim.id] ?? 0;

              return (
                <ScrollStaggerCard
                  key={sim.id}
                  direction="left"
                  hoverLift
                  className="h-full"
                >
                  <div
                    className="h-full p-5 q12-card-radius border border-q12-border bg-q12-surface hover:border-q12-accent transition-colors duration-200 flex flex-col justify-between gap-4 apple-surface"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-q12-muted">
                        <span>
                          {sim.subjectId === 'maths'
                            ? 'Mathematics'
                            : sim.subjectId.charAt(0).toUpperCase() +
                              sim.subjectId.slice(1)}{' '}
                          · Ch {sim.chapterNumber}
                        </span>
                        {isOpened && (
                          <span className="inline-flex items-center gap-1 text-q12-success font-semibold">
                            <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                            <span>Explored</span>
                          </span>
                        )}
                      </div>

                      <h3 className="text-base font-semibold text-q12-ink leading-snug">
                        <a
                          href={buildPublicHref(sim.path)}
                          onClick={(e) => handleLinkClick(e, sim.path)}
                          className="hover:text-q12-accent transition-colors"
                        >
                          {sim.title}
                        </a>
                      </h3>

                      <p className="text-xs text-q12-secondary line-clamp-2">
                        {sim.objective}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-q12-border space-y-3">
                      <p className="text-[11px] font-mono text-q12-muted">
                        {sim.chapterTitle}
                        {repeats > 0 ? ` · ${repeats} trials` : ''}
                        {qScore ? ` · Quiz ${qScore.score}/${qScore.total}` : ''}
                      </p>

                      <div className="flex items-center justify-between gap-2">
                        <a
                          href={buildPublicHref(sim.path)}
                          onClick={(e) => handleLinkClick(e, sim.path)}
                          className="q12-tactile inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink whitespace-nowrap touch-manipulation hover:-translate-y-0.5 active:scale-[0.97] transition-all"
                        >
                          <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Launch</span>
                        </a>

                        <button
                          type="button"
                          onClick={() => onOpenStudyNotes(sim.subjectId, sim.chapterId)}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-ink hover:border-q12-accent whitespace-nowrap touch-manipulation hover:-translate-y-0.5 active:scale-[0.97] transition-all"
                        >
                          <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Notes</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </ScrollStaggerCard>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
