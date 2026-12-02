import {useEffect, useMemo, useRef, useState} from 'react';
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

interface LabHubSectionProps {
  initialSubjectFilter?: SubjectId | 'all';
  onNavigatePath: (path: string, options?: {preserveScroll?: boolean}) => void;
  onOpenStudyNotes: (subjectId: SubjectId, chapterId: string) => void;
  onOpenThreeLab?: (subjectId: SubjectId) => void;
}

const SUBJECT_FILTER_TABS: {id: SubjectId | 'all'; label: string}[] = [
  {id: 'all', label: 'All 50 Simulations'},
  {id: 'physics', label: 'Physics (14)'},
  {id: 'chemistry', label: 'Chemistry (10)'},
  {id: 'biology', label: 'Biology (13)'},
  {id: 'maths', label: 'Mathematics (13)'},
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
      <div className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-xl p-6 sm:p-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 text-xs font-medium tracking-[0.12em] text-[#A64B33] dark:text-[#D4785E]">
              <span className="w-5 h-px bg-[#A64B33] dark:bg-[#D4785E] shrink-0" aria-hidden="true" />
              <span>Interactive Science &amp; Mathematics Lab · 50 CBSE NCERT Chapters</span>
            </div>
            <h1
              id="lab-hub-heading"
              className="mt-2.5 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB]"
              style={{fontFamily: 'var(--font-display)'}}
            >
              Quadra 12{' '}
              <em className="italic font-medium text-[#A64B33] dark:text-[#D4785E]">
                Virtual Lab
              </em>
            </h1>
            <p className="mt-2 text-sm sm:text-base text-[#575048] dark:text-[#CBC3B6] max-w-[68ch]">
              Run real-time interactive 3D &amp; analytical simulations across Physics, Chemistry, Biology, and Mathematics — complete with synchronized sliders, manual numeric inputs, live response graphs, repeatable trials, and chapter Study Note integration.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 pt-4 lg:pt-0 border-t lg:border-t-0 border-[#DDD6C7] dark:border-[#332E28] shrink-0">
            <div>
              <p className="text-xs text-[#787066] dark:text-[#9C9387]">Labs Explored</p>
              <p className="mt-1 text-2xl font-mono font-semibold text-[#1E1B18] dark:text-[#F5F2EB] tabular-nums">
                {labProgress.experimentsOpened.length}/50
              </p>
            </div>
            <div>
              <p className="text-xs text-[#787066] dark:text-[#9C9387]">Trials Logged</p>
              <p className="mt-1 text-2xl font-mono font-semibold text-[#1E1B18] dark:text-[#F5F2EB] tabular-nums">
                {totalRepeats}
              </p>
            </div>
            <div>
              <p className="text-xs text-[#787066] dark:text-[#9C9387]">Quizzes Passed</p>
              <p className="mt-1 text-2xl font-mono font-semibold text-[#3D6B4F] dark:text-[#7AB88F] tabular-nums">
                {quizzesPassed}
              </p>
            </div>
          </div>
        </div>

        {/* Resume Last Simulation + 3D Studio Quick Launch */}
        <div className="flex flex-col sm:flex-row gap-3">
          {lastSim && (
            <div className="flex-1 p-4 rounded-xl border border-[#3D6B4F]/40 bg-[#E8F0EA]/60 dark:bg-[#1C2E22]/50 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <p className="text-[11px] font-mono uppercase tracking-wider text-[#315940] dark:text-[#8FC4A1]">
                  Resume Recent Simulation
                </p>
                <p className="mt-0.5 text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB] break-words leading-snug">
                  Ch {lastSim.chapterNumber}: {lastSim.title}
                </p>
              </div>
              <a
                href={buildPublicHref(lastSim.path)}
                onClick={(e) => handleLinkClick(e, lastSim.path)}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 text-xs font-medium rounded-lg bg-[#3D6B4F] hover:bg-[#315940] text-[#FAF8F3] whitespace-nowrap shrink-0 touch-manipulation active:scale-[0.98] transition-transform"
              >
                <span>Continue Experiment</span>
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
              className="px-4 py-3 rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F5F2EB] dark:bg-[#161412] hover:border-[#A64B33] dark:hover:border-[#D4785E] transition-all flex items-center justify-between sm:justify-center gap-3 touch-manipulation active:scale-[0.98] shrink-0"
            >
              <span className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                <Box className="w-4 h-4 text-[#A64B33] dark:text-[#D4785E]" aria-hidden="true" />
                <span>Open 3D Models Studio</span>
              </span>
              <Sparkles className="w-3.5 h-3.5 text-[#A64B33] dark:text-[#D4785E]" aria-hidden="true" />
            </button>
          )}
        </div>

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-2 border-t border-[#DDD6C7] dark:border-[#332E28]">
          <div className="flex flex-wrap items-center gap-2">
            {SUBJECT_FILTER_TABS.map((tab) => {
              const active = subjectFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleSelectSubjectFilter(tab.id)}
                  aria-pressed={active}
                  className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-all whitespace-nowrap touch-manipulation active:scale-[0.97] ${
                    active
                      ? 'bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#F5F2EB] dark:text-[#1E1B18] border-[#1E1B18] dark:border-[#F5F2EB] shadow-xs'
                      : 'bg-[#F5F2EB] dark:bg-[#161412] border-[#DDD6C7] dark:border-[#332E28] text-[#575048] dark:text-[#CBC3B6] hover:border-[#A64B33] dark:hover:border-[#D4785E]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="relative w-full md:w-72">
            <Search
              className="w-4 h-4 text-[#787066] dark:text-[#9C9387] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search simulation, law, or chapter..."
              aria-label="Search interactive simulations"
              className="w-full pl-9 pr-3.5 py-2 text-xs sm:text-sm bg-[#F5F2EB] dark:bg-[#161412] border border-[#DDD6C7] dark:border-[#332E28] rounded-lg text-[#1E1B18] dark:text-[#F5F2EB]"
            />
          </div>
        </div>
      </div>

      {/* Subject Hubs Crawlable Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SUBJECT_LAB_HUBS.map((hub) => {
          const isSelected = subjectFilter === hub.subjectId;
          return (
            <a
              key={hub.subjectId}
              href={buildPublicHref(hub.path)}
              onClick={(e) => handleExploreHubTap(e, hub.subjectId)}
              aria-current={isSelected ? 'true' : undefined}
              className={`group p-4 sm:p-5 rounded-xl border transition-all flex flex-col justify-between gap-3 touch-manipulation active:scale-[0.985] select-none ${
                isSelected
                  ? 'border-[#A64B33] dark:border-[#D4785E] bg-[#F7EBE7]/70 dark:bg-[#2F1D19]/60 ring-1 ring-[#A64B33]/35 dark:ring-[#D4785E]/35 shadow-sm'
                  : 'border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] hover:border-[#A64B33] dark:hover:border-[#D4785E]'
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-mono text-[#A64B33] dark:text-[#D4785E]">
                    {hub.chapterCount} Virtual Labs
                  </p>
                  {isSelected && (
                    <span className="text-[10px] font-mono uppercase tracking-wider px-1.5 py-0.5 rounded bg-[#A64B33] dark:bg-[#D4785E] text-[#FAF8F3] dark:text-[#161412]">
                      Selected
                    </span>
                  )}
                </div>
                <h2 className="mt-1.5 text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                  {hub.label}
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#575048] dark:text-[#CBC3B6] group-hover:text-[#A64B33] dark:group-hover:text-[#D4785E] transition-colors">
                <span>{isSelected ? 'Jump to Experiments' : 'Explore Hub'}</span>
                <ArrowRight
                  className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </span>
            </a>
          );
        })}
      </div>

      {/* Simulation Catalogue Header & Grid */}
      <div ref={catalogueRef} className="scroll-mt-24 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <h2 className="text-base sm:text-lg font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
              {SUBJECT_LABELS[subjectFilter]} Simulations
            </h2>
            <span className="px-2 py-0.5 text-[11px] font-mono rounded bg-[#ECE6D9] dark:bg-[#24201C] text-[#575048] dark:text-[#CBC3B6] tabular-nums">
              {filteredSimulations.length}
            </span>
          </div>
          {(subjectFilter !== 'all' || searchQuery.trim().length > 0) && (
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleSelectSubjectFilter('all');
              }}
              className="text-xs font-medium text-[#A64B33] dark:text-[#D4785E] hover:underline touch-manipulation py-1 px-1"
            >
              Show All 50 Labs
            </button>
          )}
        </div>

        {filteredSimulations.length === 0 ? (
          <div className="p-10 rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] text-center space-y-2">
            <p className="text-sm font-medium text-[#1E1B18] dark:text-[#F5F2EB]">
              No experiments match &ldquo;{searchQuery}&rdquo;.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                handleSelectSubjectFilter('all');
              }}
              className="text-xs font-medium text-[#A64B33] dark:text-[#D4785E] hover:underline"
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
                <div
                  key={sim.id}
                  className="p-5 rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] hover:border-[#A64B33] dark:hover:border-[#D4785E] transition-colors flex flex-col justify-between gap-4"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2 text-[11px] font-mono text-[#787066] dark:text-[#9C9387]">
                      <span>
                        {sim.subjectId === 'maths'
                          ? 'Mathematics'
                          : sim.subjectId.charAt(0).toUpperCase() +
                            sim.subjectId.slice(1)}{' '}
                        · Ch {sim.chapterNumber}
                      </span>
                      {isOpened && (
                        <span className="inline-flex items-center gap-1 text-[#3D6B4F] dark:text-[#7AB88F] font-semibold">
                          <CheckCircle2 className="w-3 h-3" aria-hidden="true" />
                          <span>Explored</span>
                        </span>
                      )}
                    </div>

                    <h3 className="text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB] leading-snug">
                      <a
                        href={buildPublicHref(sim.path)}
                        onClick={(e) => handleLinkClick(e, sim.path)}
                        className="hover:text-[#A64B33] dark:hover:text-[#D4785E] transition-colors"
                      >
                        {sim.title}
                      </a>
                    </h3>

                    <p className="text-xs text-[#575048] dark:text-[#CBC3B6] line-clamp-2">
                      {sim.objective}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-[#DDD6C7] dark:border-[#332E28] space-y-3">
                    <p className="text-[11px] font-mono text-[#787066] dark:text-[#9C9387]">
                      {sim.chapterTitle}
                      {repeats > 0 ? ` · ${repeats} trials` : ''}
                      {qScore ? ` · Quiz ${qScore.score}/${qScore.total}` : ''}
                    </p>

                    <div className="flex items-center justify-between gap-2">
                      <a
                        href={buildPublicHref(sim.path)}
                        onClick={(e) => handleLinkClick(e, sim.path)}
                        className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#F5F2EB] dark:text-[#1E1B18] hover:opacity-90 whitespace-nowrap touch-manipulation active:scale-[0.98] transition-transform"
                      >
                        <FlaskConical className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Launch Lab</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => onOpenStudyNotes(sim.subjectId, sim.chapterId)}
                        className="inline-flex items-center gap-1 px-3 py-2 text-xs font-medium rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#F5F2EB] dark:bg-[#24201C] text-[#575048] dark:text-[#CBC3B6] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] whitespace-nowrap touch-manipulation active:scale-[0.98] transition-transform"
                      >
                        <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Study Notes</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
