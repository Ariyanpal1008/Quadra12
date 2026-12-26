import {useEffect, useState} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowUpRight,
  Award,
  Box,
  CheckCircle2,
  Compass,
  Crown,
  FileCheck2,
  Flame,
  Layers,
  Lock,
  PlayCircle,
  Trophy,
  X,
  Zap,
} from 'lucide-react';
import {
  AchievementActionTarget,
  AchievementId,
  AchievementStats,
  EvaluatedAchievement,
  formatUnlockDate,
} from '../data/achievements';
import {AchievementsSkeleton, SkeletonReveal} from './ScreenSkeletons';
import {
  APPLE_EASE,
  APPLE_SPRING,
  AnimatedNumber,
  LiquidGlassTabs,
  ScrollFocusHeading,
} from './FluidPrimitives';
import {useBodyScrollLock} from '../utils/scrollLock';

type BadgeFilter = 'all' | 'unlocked' | 'locked';

function getBadgeIcon(id: AchievementId, className: string) {
  switch (id) {
    case 'first-step':
      return <Compass className={className} aria-hidden="true" />;
    case 'quick-learner':
      return <Zap className={className} aria-hidden="true" />;
    case 'syllabus-sprinter':
      return <Flame className={className} aria-hidden="true" />;
    case 'four-stage-master':
      return <Layers className={className} aria-hidden="true" />;
    case 'subject-finisher':
      return <Award className={className} aria-hidden="true" />;
    case 'hall-debut':
      return <FileCheck2 className={className} aria-hidden="true" />;
    case 'exam-ready':
      return <Trophy className={className} aria-hidden="true" />;
    case 'oneshot-finisher':
      return <PlayCircle className={className} aria-hidden="true" />;
    case 'quadra-grandmaster':
      return <Crown className={className} aria-hidden="true" />;
  }
}

function getSealClasses(
  tone: EvaluatedAchievement['definition']['accentTone'],
  unlocked: boolean,
): {ring: string; bar: string; label: string} {
  if (!unlocked) {
    return {
      ring: 'bg-q12-subtle border-q12-border text-q12-muted',
      bar: 'bg-q12-accent',
      label: 'text-q12-muted',
    };
  }

  switch (tone) {
    case 'sage':
      return {
        ring: 'bg-q12-success-soft border-q12-success text-q12-success',
        bar: 'bg-q12-success',
        label: 'text-q12-success',
      };
    case 'amber':
      return {
        ring: 'bg-q12-amber-soft border-q12-amber-border text-q12-amber',
        bar: 'bg-q12-amber-border',
        label: 'text-q12-amber',
      };
    case 'slate':
      return {
        ring: 'bg-q12-elevated border-q12-ink/50 text-q12-ink',
        bar: 'bg-q12-ink',
        label: 'text-q12-ink',
      };
    case 'terracotta':
    default:
      return {
        ring: 'bg-q12-accent-soft border-q12-accent text-q12-accent',
        bar: 'bg-q12-accent',
        label: 'text-q12-accent',
      };
  }
}

interface AchievementsTriggerCardProps {
  achievements: EvaluatedAchievement[];
  stats: AchievementStats;
  onOpenModal: () => void;
}

export function AchievementsTriggerCard({
  achievements,
  stats,
  onOpenModal,
}: AchievementsTriggerCardProps) {
  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalBadges = achievements.length;

  return (
    <section aria-labelledby="overview-achievements-heading">
      <motion.button
        type="button"
        onClick={onOpenModal}
        whileHover={{y: -2}}
        whileTap={{scale: 0.985}}
        transition={APPLE_SPRING}
        className="w-full text-left group bg-q12-surface border border-q12-border hover:border-q12-accent q12-card-radius p-5 sm:p-6 transition-colors apple-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
      >
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-5">
          {/* Left: Kicker, Title & Live Summary */}
          <ScrollFocusHeading className="space-y-1.5 min-w-0">
            <p className="text-xs font-mono uppercase tracking-[0.14em] text-q12-accent">
              Badges
            </p>
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2
                id="overview-achievements-heading"
                className="text-xl sm:text-2xl font-semibold tracking-tight text-q12-ink"
              >
                Achievements
              </h2>
              <span className="text-xs font-mono tabular-nums text-q12-muted">
                {unlockedCount}/{totalBadges}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-q12-secondary">
              Today: {stats.todayChaptersCount}/3 chapters ·{' '}
              {stats.bestExamPercentage > 90
                ? 'Exam Ready unlocked'
                : 'Score >90% for Exam Ready'}
            </p>
          </ScrollFocusHeading>

          {/* Right: Compact Miniature Seals Preview + Interactive CTA */}
          <div className="flex flex-wrap items-center justify-between md:justify-end gap-4 shrink-0">
            <div className="flex items-center -space-x-1.5" aria-hidden="true">
              {achievements.map((item) => {
                const seal = getSealClasses(item.definition.accentTone, item.unlocked);
                return (
                  <span
                    key={item.definition.id}
                    title={item.definition.title}
                    className={`w-8 h-8 rounded-full border-2 border-q12-surface flex items-center justify-center ring-1 ring-q12-border ${seal.ring}`}
                  >
                    {getBadgeIcon(item.definition.id, 'w-3.5 h-3.5')}
                  </span>
                );
              })}
            </div>

            <span className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-btn text-q12-btn-ink group-hover:bg-q12-accent group-hover:text-q12-accent-ink transition-colors whitespace-nowrap shrink-0">
              <span>View Badges</span>
              <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
            </span>
          </div>
        </div>
      </motion.button>
    </section>
  );
}

interface AchievementsModalProps {
  isOpen: boolean;
  achievements: EvaluatedAchievement[];
  stats: AchievementStats;
  onClose: () => void;
  onNavigateTarget: (target: AchievementActionTarget) => void;
  onOpenThreeLab?: () => void;
}

export function AchievementsModal({
  isOpen,
  achievements,
  stats,
  onClose,
  onNavigateTarget,
  onOpenThreeLab,
}: AchievementsModalProps) {
  const [filter, setFilter] = useState<BadgeFilter>('all');

  useBodyScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  const unlockedCount = achievements.filter((a) => a.unlocked).length;
  const totalBadges = achievements.length;
  const lockedCount = totalBadges - unlockedCount;
  const masteryPct = Math.round((unlockedCount / totalBadges) * 100);

  const visibleBadges = achievements.filter((item) => {
    if (filter === 'unlocked') return item.unlocked;
    if (filter === 'locked') return !item.unlocked;
    return true;
  });

  const nextToUnlock =
    achievements
      .filter((a) => !a.unlocked)
      .sort((a, b) => b.percent - a.percent)[0] ?? null;

  const handleGoToTarget = (target: AchievementActionTarget) => {
    onClose();
    onNavigateTarget(target);
  };

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="achievements-modal-title"
        >
            <motion.div
              initial={{opacity: 0}}
              animate={{opacity: 1}}
              exit={{opacity: 0}}
              transition={{duration: 0.2}}
              onClick={onClose}
              className="fixed inset-0 bg-q12-overlay q12-modal-backdrop"
              aria-hidden="true"
            />

          {/* Modal Sheet */}
          <motion.div
            initial={{opacity: 0, y: 18, scale: 0.975}}
            animate={{opacity: 1, y: 0, scale: 1}}
            exit={{opacity: 0, y: 12, scale: 0.98}}
            transition={APPLE_SPRING}
            className="relative z-10 w-full max-w-[1040px] max-h-[90dvh] flex flex-col overflow-hidden q12-card-radius border border-q12-border bg-q12-canvas text-q12-ink shadow-2xl"
          >
            {/* Header */}
            <div className="px-5 sm:px-7 py-4 border-b border-q12-border bg-q12-surface flex items-center justify-between gap-4 shrink-0">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-9 h-9 rounded-full border border-q12-accent bg-q12-accent-soft text-q12-accent flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-q12-accent">
                    Badges
                  </p>
                  <h2
                    id="achievements-modal-title"
                    className="text-lg sm:text-xl font-semibold tracking-tight text-q12-ink truncate"
                  >
                    Achievements · {unlockedCount}/{totalBadges}
                  </h2>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                {onOpenThreeLab && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenThreeLab();
                    }}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink transition-colors"
                  >
                    <Box className="w-3.5 h-3.5" strokeWidth={1.5} aria-hidden="true" />
                    <span className="hidden sm:inline">3D Trophy</span>
                    <span className="sm:hidden">3D</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close achievements interface"
                  className="w-9 h-9 q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-ink flex items-center justify-center shrink-0 transition-colors"
                >
                  <X className="w-4 h-4" strokeWidth={1.5} aria-hidden="true" />
                </button>
              </div>
            </div>

            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-7 space-y-6">
              <SkeletonReveal
                triggerKey={`${isOpen}-${filter}`}
                skeleton={<AchievementsSkeleton />}
                delayMs={120}
                className="space-y-6"
              >
              {/* Summary Strip + Segmented Filter Tabs */}
              <div className="bg-q12-surface border border-q12-border q12-card-radius p-5 space-y-5 apple-surface">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 items-center">
                  <div>
                    <p className="text-xs text-q12-muted">
                      Badges Unlocked
                    </p>
                    <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-q12-ink">
                      <AnimatedNumber value={unlockedCount} /> / {totalBadges}
                    </p>
                    <p className="mt-0.5 text-xs font-mono tabular-nums text-q12-muted">
                      <AnimatedNumber value={masteryPct} suffix="%" /> complete
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-q12-muted">
                      Today&apos;s Chapter Sprint
                    </p>
                    <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-q12-ink">
                      <AnimatedNumber value={stats.todayChaptersCount} />
                      <span className="text-sm font-normal text-q12-muted">
                        {' '}
                        / 3
                      </span>
                    </p>
                    <p className="mt-0.5 text-xs font-mono tabular-nums text-q12-muted">
                      Best day: {stats.maxDailyChaptersCount} chapters
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-q12-muted">
                      Top Sample Paper
                    </p>
                    <p className="mt-1 text-2xl font-semibold font-mono tabular-nums text-q12-ink">
                      {stats.papersAttemptedCount > 0
                        ? `${Math.round(stats.bestExamPercentage * 10) / 10}%`
                        : '—'}
                    </p>
                    <p className="mt-0.5 text-xs text-q12-muted">
                      {stats.bestExamPercentage > 90
                        ? 'Exam Ready (>90%) cleared'
                        : 'Score >90% for Exam Ready'}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-q12-muted">
                      Closest Next Badge
                    </p>
                    {nextToUnlock ? (
                      <>
                        <p className="mt-1 text-sm font-semibold text-q12-ink truncate">
                          {nextToUnlock.definition.title}
                        </p>
                        <button
                          type="button"
                          onClick={() =>
                            handleGoToTarget(nextToUnlock.definition.actionTarget)
                          }
                          className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-q12-accent hover:underline whitespace-nowrap"
                        >
                          <span>{nextToUnlock.definition.actionLabel}</span>
                          <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </>
                    ) : (
                      <>
                        <p className="mt-1 text-sm font-semibold text-q12-success">
                          All 9 Badges Earned
                        </p>
                        <p className="mt-0.5 text-xs text-q12-muted">
                          Full Class 12 honour roll complete
                        </p>
                      </>
                    )}
                  </div>
                </div>

                <div className="pt-4 border-t border-q12-border flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="h-1.5 w-full bg-q12-elevated rounded-full overflow-hidden">
                      <motion.div
                        initial={false}
                        animate={{scaleX: masteryPct / 100}}
                        transition={{type: 'spring', stiffness: 120, damping: 20}}
                        className="h-full w-full origin-left rounded-full bg-q12-accent"
                      />
                    </div>
                  </div>

                  <LiquidGlassTabs<BadgeFilter>
                    items={[
                      {id: 'all', label: `All (${totalBadges})`},
                      {id: 'unlocked', label: `Unlocked (${unlockedCount})`},
                      {id: 'locked', label: `Locked (${lockedCount})`},
                    ]}
                    activeId={filter}
                    onSelect={setFilter}
                    layoutId="achievements-filter-pill"
                    ariaLabel="Filter achievement badges"
                    size="sm"
                  />
                </div>
              </div>

              {/* Badges Grid */}
              {visibleBadges.length === 0 ? (
                <div className="bg-q12-surface border border-q12-border q12-card-radius p-8 text-center">
                  <p className="text-sm font-medium text-q12-ink">
                    {filter === 'unlocked'
                      ? 'No badges unlocked yet.'
                      : 'All badges unlocked.'}
                  </p>
                  <button
                    type="button"
                    onClick={() => setFilter('all')}
                    className="mt-3 px-4 py-2 text-xs font-semibold q12-control-radius border border-q12-border text-q12-ink hover:border-q12-accent transition-colors whitespace-nowrap"
                  >
                    Show all {totalBadges} badges
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {visibleBadges.map((item, idx) => {
                    const {definition, unlocked, unlockedAt, percent, progressText} =
                      item;
                    const seal = getSealClasses(definition.accentTone, unlocked);

                    return (
                      <motion.article
                        key={definition.id}
                        initial={{opacity: 0, y: 10}}
                        animate={{opacity: 1, y: 0}}
                        transition={{
                          duration: 0.24,
                          delay: Math.min(idx * 0.025, 0.18),
                          ease: APPLE_EASE,
                        }}
                        className={`q12-card-radius border p-4 sm:p-5 flex flex-col justify-between gap-4 transition-colors apple-surface ${
                          unlocked
                            ? 'bg-q12-surface border-q12-accent/45'
                            : 'bg-q12-surface/80 border-q12-border'
                        }`}
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <div className="flex items-center gap-1.5 text-[11px] font-mono text-q12-muted">
                                <span>{definition.category}</span>
                                <span aria-hidden="true">·</span>
                                <span>{definition.tierLabel}</span>
                              </div>
                              <h3 className="mt-1 text-base font-semibold text-q12-ink">
                                {definition.title}
                              </h3>
                            </div>

                            <div
                              className={`w-11 h-11 rounded-full border flex items-center justify-center shrink-0 ${seal.ring}`}
                            >
                              {getBadgeIcon(definition.id, 'w-5 h-5')}
                            </div>
                          </div>

                          <p className="text-xs leading-relaxed text-q12-secondary">
                            {definition.description}
                          </p>
                        </div>

                        <div className="space-y-2.5 pt-3 border-t border-q12-border">
                          <div className="flex items-center justify-between gap-2 text-[11px] font-mono tabular-nums">
                            <span className="text-q12-secondary truncate">
                              {progressText}
                            </span>
                            <span className={`font-semibold shrink-0 ${seal.label}`}>
                              {percent}%
                            </span>
                          </div>

                          <div className="h-1.5 w-full bg-q12-elevated rounded-full overflow-hidden">
                            <motion.div
                              initial={false}
                              animate={{scaleX: percent / 100}}
                              transition={{type: 'spring', stiffness: 120, damping: 20}}
                              className={`h-full w-full origin-left rounded-full ${seal.bar}`}
                            />
                          </div>

                          <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                            {unlocked ? (
                              <span
                                className={`inline-flex items-center gap-1.5 font-medium ${seal.label}`}
                              >
                                <CheckCircle2
                                  className="w-3.5 h-3.5 shrink-0"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                <span>Unlocked {formatUnlockDate(unlockedAt)}</span>
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 text-q12-muted">
                                <Lock
                                  className="w-3.5 h-3.5 shrink-0"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                                <span>{definition.ruleLabel}</span>
                              </span>
                            )}

                            {!unlocked && (
                              <button
                                type="button"
                                onClick={() =>
                                  handleGoToTarget(definition.actionTarget)
                                }
                                className="inline-flex items-center gap-1 font-semibold text-q12-accent hover:underline whitespace-nowrap shrink-0"
                              >
                                <span>Go</span>
                                <ArrowUpRight
                                  className="w-3.5 h-3.5"
                                  strokeWidth={1.5}
                                  aria-hidden="true"
                                />
                              </button>
                            )}
                          </div>
                        </div>
                      </motion.article>
                    );
                  })}
                </div>
              )}
              </SkeletonReveal>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
