import {Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState} from 'react';
import {createPortal, flushSync} from 'react-dom';
import {
  AnimatePresence,
  MotionConfig,
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Download,
  FileCheck2,
  FlaskConical,
  HelpCircle,
  Menu,
  MessageSquarePlus,
  Moon,
  Play,
  Settings,
  ShieldCheck,
  Sun,
  Trophy,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  isSoundMuted,
  playAchievementChime,
  playCheckSound,
  playMasteryChime,
  playThemeSwitchSound,
  setSoundMuted,
  toggleSoundMuted,
  unlockAudioContext,
} from './utils/soundEffects';
import {
  STORAGE_CUSTOM_BOARD_DATE_KEY,
  SyncableWorkspaceState,
  formatSyncCodeDisplay,
  getAutoSyncEnabled,
  getSavedSyncCode,
  isValidSixDigitCode,
  pullSyncSession,
  pushSyncSession,
  saveLocalSyncCode,
  setAutoSyncEnabled,
} from './utils/cloudSync';
import {
  ChapterTaskState,
  HACKERS_PLAYLIST,
  STUDY_STAGES,
  SUBJECTS,
  StudyStageKey,
  SubjectId,
} from './data/pcmbData';
import type {
  HelpDeskTab,
  NavSection,
} from './components/HelpDeskModal';
import type {SettingsTab} from './components/SettingsModal';
import type {ThreeSceneId} from './components/ThreeLabModal';
import {OfflineIndicator} from './components/PWAInstallButton';
import {ChunkErrorBoundary} from './components/ChunkErrorBoundary';

const SubjectTrackerSection = lazy(() =>
  import('./components/SubjectTrackerSection').then((m) => ({
    default: m.SubjectTrackerSection,
  })),
);
const ExamHallSection = lazy(() =>
  import('./components/ExamHallSection').then((m) => ({
    default: m.ExamHallSection,
  })),
);
const HackersPlaylistSection = lazy(() =>
  import('./components/HackersPlaylistSection').then((m) => ({
    default: m.HackersPlaylistSection,
  })),
);
const HelpDeskModal = lazy(() =>
  import('./components/HelpDeskModal').then((m) => ({
    default: m.HelpDeskModal,
  })),
);
const TermsModal = lazy(() =>
  import('./components/TermsModal').then((m) => ({
    default: m.TermsModal,
  })),
);
const SettingsModal = lazy(() =>
  import('./components/SettingsModal').then((m) => ({
    default: m.SettingsModal,
  })),
);
const ThreeLabModal = lazy(() =>
  import('./components/ThreeLabModal').then((m) => ({
    default: m.ThreeLabModal,
  })),
);
import {
  ExamHallSkeleton,
  HackersSkeleton,
  LabHubSkeleton,
  OverviewSkeleton,
  SimulationSkeleton,
  SkeletonReveal,
  TrackerSkeleton,
} from './components/ScreenSkeletons';
import {
  ReleaseUpdateInfo,
  checkLatestGitHubRelease,
  dismissUpdateBannerForSession,
  isUpdateBannerDismissed,
} from './utils/appUpdater';
import {ensureV2ToV3SafeMigration} from './utils/v3Storage';
import {ResilientImage} from './components/ResilientImage';
import {BoardCountdownClock} from './components/BoardCountdownClock';
import {
  AchievementsModal,
  AchievementsTriggerCard,
} from './components/AchievementsSection';
import {
  ACHIEVEMENTS,
  AchievementActionTarget,
  AchievementId,
  UnlockedAchievementRecord,
  computeAchievementStats,
  evaluateAllAchievements,
  getLocalDateKey,
} from './data/achievements';
import {
  APPLE_EASE,
  APPLE_SPRING,
  AnimatedNumber,
  ScrollFocusHeading,
  ScrollParallaxBackdrop,
  ScrollParallaxMedia,
  ScrollRevealBand,
  ScrollStaggerCard,
} from './components/FluidPrimitives';
const LabHubSection = lazy(() =>
  import('./components/lab/LabHubSection').then((m) => ({
    default: m.LabHubSection,
  })),
);
const LabWorkbench = lazy(() =>
  import('./components/lab/LabWorkbench').then((m) => ({
    default: m.LabWorkbench,
  })),
);
import {
  ALL_SIMULATIONS,
  LAB_HUB_PATH,
  SUBJECT_LAB_HUBS,
  SimulationSpec,
  buildPublicHref,
  getSimulationByChapterId,
  getSimulationById,
  getSimulationByPath,
  getSubjectHubByPath,
  normalizeRoutePath,
} from './data/simulations';
import {
  TAB_TO_CANONICAL_HASH,
  useNavigationHistory,
  useRegisterBackLayer,
} from './hooks/useNavigationHistory';
import {resetAllScrollLocks, useBodyScrollLock} from './utils/scrollLock';

type ActiveView = 'overview' | 'tracker' | 'lab' | 'simulation' | 'exam-hall' | 'hackers';

interface ResolvedAppRoute {
  view: ActiveView;
  trackerSubject: SubjectId;
  labFilter: SubjectId | 'all';
  simId: string | null;
}

function resolveAppRoute(rawHash: string, rawPathname: string): ResolvedAppRoute {
  const cleanHash = rawHash.replace(/^#\/?/, '').trim().toLowerCase();
  const normPath = normalizeRoutePath(rawPathname);

  if (normPath && normPath !== '/' && normPath !== '/index.html') {
    const simByPath = getSimulationByPath(normPath);
    if (simByPath) {
      return {
        view: 'simulation',
        trackerSubject: simByPath.subjectId,
        labFilter: simByPath.subjectId,
        simId: simByPath.id,
      };
    }
    const hubByPath = getSubjectHubByPath(normPath);
    if (hubByPath) {
      return {
        view: 'lab',
        trackerSubject: hubByPath.subjectId,
        labFilter: hubByPath.subjectId,
        simId: null,
      };
    }
    if (normPath === '/lab') {
      return {view: 'lab', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
    if (normPath === '/exam-hall' || normPath === '/sample-papers') {
      return {view: 'exam-hall', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
    if (normPath === '/12th-hackers' || normPath === '/hackers') {
      return {view: 'hackers', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
  }

  if (cleanHash) {
    const simByHash = getSimulationByPath(cleanHash);
    if (simByHash) {
      return {
        view: 'simulation',
        trackerSubject: simByHash.subjectId,
        labFilter: simByHash.subjectId,
        simId: simByHash.id,
      };
    }
    if (cleanHash === 'lab') {
      return {view: 'lab', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
    if (cleanHash.startsWith('lab/')) {
      const sub = cleanHash.slice(4).split('/')[0];
      const simById = getSimulationById(sub);
      if (simById) {
        return {
          view: 'simulation',
          trackerSubject: simById.subjectId,
          labFilter: simById.subjectId,
          simId: simById.id,
        };
      }
      const hub = SUBJECT_LAB_HUBS.find((h) => h.slug === sub || h.subjectId === sub);
      if (hub) {
        return {view: 'lab', trackerSubject: hub.subjectId, labFilter: hub.subjectId, simId: null};
      }
      return {view: 'lab', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
    if (cleanHash === 'tracker' || cleanHash === 'subjects' || cleanHash.startsWith('tracker/')) {
      const seg = cleanHash.split('/')[1];
      const subMap: Record<string, SubjectId> = {
        physics: 'physics',
        chemistry: 'chemistry',
        biology: 'biology',
        maths: 'maths',
        mathematics: 'maths',
      };
      const resolvedSub = (seg && subMap[seg]) || 'physics';
      return {view: 'tracker', trackerSubject: resolvedSub, labFilter: resolvedSub, simId: null};
    }
    if (cleanHash === 'exam' || cleanHash.startsWith('exam/') || cleanHash === 'exam-hall' || cleanHash === 'sample-papers') {
      return {view: 'exam-hall', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
    if (cleanHash === 'hackers' || cleanHash.startsWith('hackers/') || cleanHash === '12th-hackers') {
      return {view: 'hackers', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
    if (
      cleanHash === 'overview' ||
      cleanHash.startsWith('overview/') ||
      cleanHash === 'dashboard' ||
      cleanHash.startsWith('dashboard/')
    ) {
      return {view: 'overview', trackerSubject: 'physics', labFilter: 'all', simId: null};
    }
  }

  switch (cleanHash) {
    case 'physics':
      return {view: 'tracker', trackerSubject: 'physics', labFilter: 'physics', simId: null};
    case 'chemistry':
      return {view: 'tracker', trackerSubject: 'chemistry', labFilter: 'chemistry', simId: null};
    case 'biology':
      return {view: 'tracker', trackerSubject: 'biology', labFilter: 'biology', simId: null};
    case 'mathematics':
    case 'maths':
      return {view: 'tracker', trackerSubject: 'maths', labFilter: 'maths', simId: null};
    default:
      return {view: 'overview', trackerSubject: 'physics', labFilter: 'all', simId: null};
  }
}

function toCanonicalHash(view: ActiveView, subjectId?: SubjectId): string {
  if (view === 'tracker') {
    return subjectId ? `#tracker/${subjectId}` : '#tracker';
  }
  if (view === 'lab') return TAB_TO_CANONICAL_HASH.lab;
  if (view === 'exam-hall') return TAB_TO_CANONICAL_HASH['exam-hall'];
  if (view === 'hackers') return TAB_TO_CANONICAL_HASH.hackers;
  return TAB_TO_CANONICAL_HASH.overview;
}

interface ExamAttemptSummary {
  score: number;
  totalMarks: number;
  accuracy: number;
  timeTakenSeconds: number;
}

const STORAGE_CHAPTERS_KEY = 'pcmb_desk_completed_chapters_v1';
const STORAGE_CHAPTER_TASKS_KEY = 'pcmb_desk_chapter_tasks_v1';
const STORAGE_LECTURES_KEY = 'pcmb_desk_watched_lectures_v1';
const STORAGE_SCORES_KEY = 'pcmb_desk_best_scores_v1';
const STORAGE_THEME_KEY = 'pcmb_desk_theme_v1';
const STORAGE_DAILY_LOG_KEY = 'pcmb_desk_daily_chapter_log_v1';
const STORAGE_ACHIEVEMENTS_KEY = 'pcmb_desk_achievements_v1';

type ThemeMode = 'light' | 'dark';

function getInitialTheme(): ThemeMode {
  try {
    const saved = window.localStorage.getItem(STORAGE_THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
    if (
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches
    ) {
      return 'dark';
    }
  } catch {
    // Ignore storage access errors
  }
  return 'light';
}

function readStoredJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function HeroPreviewQuadrant({
  onSelectSubject,
}: {
  onSelectSubject: (subjectId: SubjectId) => void;
}) {
  const prefersReduced = useReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 24,
    restDelta: 0.001,
  });
  const gridY = useTransform(smoothScroll, [0, 1], [10, -14]);

  return (
    <div ref={containerRef} className="lg:col-span-5 grid grid-cols-2 gap-3.5 items-stretch">
      {SUBJECTS.map((subject, idx) => (
        <motion.button
          key={subject.id}
          type="button"
          onClick={() => onSelectSubject(subject.id)}
          initial={false}
          style={prefersReduced ? undefined : {y: gridY}}
          whileHover={{y: -4, scale: 1.02}}
          whileTap={{scale: 0.97}}
          transition={{
            scale: APPLE_SPRING,
            y: APPLE_SPRING,
          }}
          className="text-left group q12-tactile overflow-hidden q12-card-radius border border-q12-border bg-q12-surface apple-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
        >
          <div className="relative overflow-hidden border-b border-q12-border bg-q12-subtle q12-blueprint-grid">
            <ResilientImage
              src={subject.imageUrl}
              alt={subject.imageAlt}
              fallbackTitle={subject.name}
              className="w-full h-22 sm:h-28 object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 q12-blueprint-grid opacity-45"
            />
          </div>
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span
              className="text-xs font-semibold text-q12-ink truncate"
              style={{fontFamily: 'var(--font-display)'}}
            >
              {subject.name}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-q12-muted">
              {String(idx + 1).padStart(2, '0')}
            </span>
          </div>
        </motion.button>
      ))}
    </div>
  );
}

export default function App() {
  const [initialRoute] = useState<ResolvedAppRoute>(() =>
    typeof window !== 'undefined'
      ? resolveAppRoute(window.location.hash, window.location.pathname)
      : {view: 'overview', trackerSubject: 'physics', labFilter: 'all', simId: null},
  );
  const [activeView, setActiveView] = useState<ActiveView>(initialRoute.view);
  const [trackerSubject, setTrackerSubject] = useState<SubjectId>(initialRoute.trackerSubject);
  const [labFilter, setLabFilter] = useState<SubjectId | 'all'>(initialRoute.labFilter);
  const [activeSimId, setActiveSimId] = useState<string | null>(initialRoute.simId);
  const [trackerDeepLinkChapterId, setTrackerDeepLinkChapterId] = useState<string | null>(null);
  const [examTargetSubject, setExamTargetSubject] = useState<SubjectId>('physics');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);
  const [theme, setTheme] = useState<ThemeMode>(getInitialTheme);
  const [helpDeskOpen, setHelpDeskOpen] = useState(false);
  const [helpDeskTab, setHelpDeskTab] = useState<HelpDeskTab>('guide');
  const [achievementsModalOpen, setAchievementsModalOpen] = useState(false);
  const [termsModalOpen, setTermsModalOpen] = useState(false);
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [settingsTab, setSettingsTab] = useState<SettingsTab>('sync');
  const [threeLabOpen, setThreeLabOpen] = useState(false);
  const [threeLabScene, setThreeLabScene] = useState<ThreeSceneId>('physics');
  const [syncNoticeToast, setSyncNoticeToast] = useState<string | null>(null);
  const [availableUpdate, setAvailableUpdate] = useState<ReleaseUpdateInfo | null>(null);
  const [showUpdateNotification, setShowUpdateNotification] = useState(false);
  const [swWaitingReg, setSwWaitingReg] = useState<ServiceWorkerRegistration | null>(null);
  const [isMuted, setIsMuted] = useState(isSoundMuted);

  const activeSimulation: SimulationSpec | undefined = useMemo(
    () => (activeSimId ? ALL_SIMULATIONS.find((s) => s.id === activeSimId) : undefined),
    [activeSimId],
  );

  useEffect(() => {
    resetAllScrollLocks();
    ensureV2ToV3SafeMigration();
    const raf = window.requestAnimationFrame(() => {
      document.documentElement.classList.remove('is-deep-link');
      const win = window as Window & {__q12HideBootSkeleton?: () => void};
      win.__q12HideBootSkeleton?.();
    });
    const onSwUpdate = (e: Event) => {
      const custom = e as CustomEvent<ServiceWorkerRegistration>;
      if (custom.detail) {
        setSwWaitingReg(custom.detail);
      }
    };
    window.addEventListener('quadra12-sw-update', onSwUpdate as EventListener);
    return () => {
      window.cancelAnimationFrame(raf);
      window.removeEventListener('quadra12-sw-update', onSwUpdate as EventListener);
    };
  }, []);

  useEffect(() => {
    if (typeof document === 'undefined') return;
    let nextTitle =
      'Quadra 12 — Class 12 CBSE PCMB Tracker, 50-Lab Simulations, 720-Q Exam Bank & 12th Hackers';
    let nextDesc =
      'Free Class 12 CBSE PCMB workspace with 50 interactive science & maths simulations, NCERT syllabus tracker, 4 Study Libraries, OMR Examination Hall, and local A4 PDFs.';

    if (activeView === 'simulation' && activeSimulation) {
      nextTitle = activeSimulation.seoTitle;
      nextDesc = activeSimulation.metaDescription;
    } else if (activeView === 'lab') {
      const hub =
        labFilter !== 'all'
          ? SUBJECT_LAB_HUBS.find((h) => h.subjectId === labFilter)
          : null;
      if (hub) {
        nextTitle = hub.seoTitle;
        nextDesc = hub.metaDescription;
      } else {
        nextTitle =
          'Quadra 12 Interactive Virtual Lab — All 50 Class 12 CBSE PCMB Simulations';
        nextDesc =
          'Run free offline-ready interactive Physics, Chemistry, Biology, and Mathematics simulations covering all 50 CBSE Class 12 NCERT chapters.';
      }
    }
    document.title = nextTitle;
    const descEl = document.querySelector('meta[name="description"]');
    if (descEl) {
      descEl.setAttribute('content', nextDesc);
    }
  }, [activeView, activeSimulation, labFilter]);

  useBodyScrollLock(mobileMenuOpen);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const htmlEl = document.documentElement;
    const syncHeaderMetrics = () => {
      // Auto-close as soon as desktop nav takes over (>= 1024px) so mobile drawer never overlaps desktop layout
      if (window.innerWidth >= 1024) {
        setMobileMenuOpen(false);
        return;
      }
      const bottom = headerRef.current?.getBoundingClientRect().bottom;
      if (typeof bottom === 'number' && bottom > 0) {
        htmlEl.style.setProperty('--q12-header-bottom', `${Math.round(bottom)}px`);
      }
    };
    syncHeaderMetrics();

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', syncHeaderMetrics);
    window.addEventListener('orientationchange', syncHeaderMetrics);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', syncHeaderMetrics);
      window.removeEventListener('orientationchange', syncHeaderMetrics);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const handleFirstGesture = () => {
      unlockAudioContext();
    };
    window.addEventListener('click', handleFirstGesture, {once: true});
    window.addEventListener('keydown', handleFirstGesture, {once: true});
    return () => {
      window.removeEventListener('click', handleFirstGesture);
      window.removeEventListener('keydown', handleFirstGesture);
    };
  }, []);

  const openHelpDesk = (tab: HelpDeskTab) => {
    setHelpDeskTab(tab);
    setHelpDeskOpen(true);
  };

  const openSettings = (tab: SettingsTab = 'sync') => {
    setSettingsTab(tab);
    setSettingsModalOpen(true);
    setMobileMenuOpen(false);
  };

  const openThreeLab = (sceneId: ThreeSceneId = 'physics') => {
    setThreeLabScene(sceneId);
    setThreeLabOpen(true);
    setMobileMenuOpen(false);
  };

  const handleHelpDeskNavigate = (section: NavSection) => {
    const viewMap: Record<NavSection, ActiveView> = {
      dashboard: 'overview',
      subjects: 'tracker',
      lab: 'lab',
      exam: 'exam-hall',
      hackers: 'hackers',
    };
    navigateTo(viewMap[section]);
  };

  const appPrefersReduced = useReducedMotion();
  const {scrollYProgress} = useScroll();
  const scrollScaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 28,
    restDelta: 0.001,
  });

  const [completedChapters, setCompletedChapters] = useState<Record<string, boolean>>(() =>
    readStoredJson<Record<string, boolean>>(STORAGE_CHAPTERS_KEY, {}),
  );

  const [chapterTasks, setChapterTasks] = useState<
    Record<string, ChapterTaskState>
  >(() =>
    readStoredJson<Record<string, ChapterTaskState>>(STORAGE_CHAPTER_TASKS_KEY, {}),
  );

  const [watchedLectures, setWatchedLectures] = useState<Record<string, boolean>>(() =>
    readStoredJson<Record<string, boolean>>(STORAGE_LECTURES_KEY, {}),
  );

  const [bestScores, setBestScores] = useState<
    Partial<Record<SubjectId, ExamAttemptSummary>>
  >(() =>
    readStoredJson<Partial<Record<SubjectId, ExamAttemptSummary>>>(
      STORAGE_SCORES_KEY,
      {},
    ),
  );

  const [dailyChapterLog, setDailyChapterLog] = useState<Record<string, string[]>>(() =>
    readStoredJson<Record<string, string[]>>(STORAGE_DAILY_LOG_KEY, {}),
  );

  const [unlockedAchievements, setUnlockedAchievements] = useState<
    Partial<Record<AchievementId, UnlockedAchievementRecord>>
  >(() =>
    readStoredJson<Partial<Record<AchievementId, UnlockedAchievementRecord>>>(
      STORAGE_ACHIEVEMENTS_KEY,
      {},
    ),
  );

  const [recentUnlockToast, setRecentUnlockToast] = useState<{
    title: string;
    detail: string;
    extraCount: number;
  } | null>(null);

  const hasEvaluatedInitialAchievementsRef = useRef(false);
  const themeTransitionSeqRef = useRef(0);
  const themeTransitionCleanupTimerRef = useRef<number | null>(null);

  const applyThemeImmediate = useCallback((nextTheme: ThemeMode) => {
    const nextIsDark = nextTheme === 'dark';
    document.documentElement.classList.toggle('dark', nextIsDark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', nextIsDark ? '#161412' : '#FAF8F3');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, nextTheme);
    } catch {
      // Ignore storage quota errors
    }
  }, []);

  const cleanupThemeTransition = useCallback((seq: number) => {
    if (seq !== themeTransitionSeqRef.current) return;
    if (themeTransitionCleanupTimerRef.current !== null) {
      window.clearTimeout(themeTransitionCleanupTimerRef.current);
      themeTransitionCleanupTimerRef.current = null;
    }
    document.documentElement.classList.remove('q12-theme-transitioning');
  }, []);

  const toggleThemeWithReveal = useCallback(
    (nextTheme: ThemeMode, originEl?: HTMLElement | null) => {
      if (nextTheme === theme) return;

      const prefersReduced =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const docWithTransition = document as Document & {
        startViewTransition?: (cb: () => void) => {
          ready: Promise<void>;
          finished: Promise<void>;
          skipTransition?: () => void;
        };
      };

      // Graceful fallback when View Transitions API is unavailable or reduced motion is requested
      if (!docWithTransition.startViewTransition || prefersReduced) {
        applyThemeImmediate(nextTheme);
        setTheme(nextTheme);
        return;
      }

      const rect = originEl?.getBoundingClientRect();
      const vw = Math.max(
        window.innerWidth,
        document.documentElement.clientWidth,
        window.visualViewport?.width ?? 0,
      );
      const vh = Math.max(
        window.innerHeight,
        document.documentElement.clientHeight,
        window.visualViewport?.height ?? 0,
      );
      const x = rect ? rect.left + rect.width / 2 : vw / 2;
      const y = rect ? rect.top + rect.height / 2 : 32;
      const endRadius = Math.hypot(Math.max(x, vw - x), Math.max(y, vh - y)) * 1.05;

      const seq = ++themeTransitionSeqRef.current;
      if (themeTransitionCleanupTimerRef.current !== null) {
        window.clearTimeout(themeTransitionCleanupTimerRef.current);
      }

      const rootEl = document.documentElement;
      rootEl.style.setProperty('--vt-x', `${Math.round(x)}px`);
      rootEl.style.setProperty('--vt-y', `${Math.round(y)}px`);
      rootEl.style.setProperty('--vt-r', `${Math.ceil(endRadius)}px`);
      rootEl.classList.add('q12-theme-transitioning');

      let transition: {
        ready: Promise<void>;
        finished: Promise<void>;
        skipTransition?: () => void;
      };
      try {
        transition = docWithTransition.startViewTransition(() => {
          applyThemeImmediate(nextTheme);
          flushSync(() => {
            setTheme(nextTheme);
          });
        });
      } catch {
        cleanupThemeTransition(seq);
        applyThemeImmediate(nextTheme);
        setTheme(nextTheme);
        return;
      }

      // Safety cleanup timer ensures the class can never stick if Mobile Chrome drops a callback
      themeTransitionCleanupTimerRef.current = window.setTimeout(() => {
        cleanupThemeTransition(seq);
      }, 650);

      transition.finished.finally(() => {
        cleanupThemeTransition(seq);
      });
    },
    [applyThemeImmediate, cleanupThemeTransition, theme],
  );

  useEffect(() => {
    applyThemeImmediate(theme);
  }, [applyThemeImmediate, theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_CHAPTERS_KEY,
        JSON.stringify(completedChapters),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [completedChapters]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_CHAPTER_TASKS_KEY,
        JSON.stringify(chapterTasks),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [chapterTasks]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_LECTURES_KEY,
        JSON.stringify(watchedLectures),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [watchedLectures]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_SCORES_KEY, JSON.stringify(bestScores));
    } catch {
      // Ignore storage quota errors
    }
  }, [bestScores]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_DAILY_LOG_KEY,
        JSON.stringify(dailyChapterLog),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [dailyChapterLog]);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        STORAGE_ACHIEVEMENTS_KEY,
        JSON.stringify(unlockedAchievements),
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [unlockedAchievements]);

  const currentWorkspaceState: SyncableWorkspaceState = useMemo(() => {
    let customBoardDate = '';
    try {
      customBoardDate =
        window.localStorage.getItem(STORAGE_CUSTOM_BOARD_DATE_KEY) || '';
    } catch {
      customBoardDate = '';
    }
    return {
      completedChapters,
      chapterTasks,
      watchedLectures,
      bestScores,
      dailyChapterLog,
      customBoardDate,
      theme,
      soundMuted: isMuted,
    };
  }, [
    completedChapters,
    chapterTasks,
    watchedLectures,
    bestScores,
    dailyChapterLog,
    theme,
    isMuted,
  ]);

  const applySyncedWorkspaceState = (nextState: SyncableWorkspaceState) => {
    setCompletedChapters(nextState.completedChapters);
    setChapterTasks(nextState.chapterTasks);
    setWatchedLectures(nextState.watchedLectures);
    setBestScores(nextState.bestScores);
    setDailyChapterLog(nextState.dailyChapterLog);
    setTheme(nextState.theme);
    setSoundMuted(nextState.soundMuted);
    setIsMuted(nextState.soundMuted);
    try {
      if (nextState.customBoardDate) {
        window.localStorage.setItem(
          STORAGE_CUSTOM_BOARD_DATE_KEY,
          nextState.customBoardDate,
        );
      } else {
        window.localStorage.removeItem(STORAGE_CUSTOM_BOARD_DATE_KEY);
      }
      window.dispatchEvent(new Event('pcmb-board-date-updated'));
    } catch {
      // Ignore storage errors
    }
  };

  // Auto-pair when scanning mobile QR code (?sync=XXXXXX)
  useEffect(() => {
    try {
      const params = new URLSearchParams(window.location.search);
      const urlCode = params.get('sync')?.trim() || '';
      if (!isValidSixDigitCode(urlCode)) return;

      params.delete('sync');
      const cleanedQuery = params.toString();
      const nextUrl = `${window.location.pathname}${cleanedQuery ? `?${cleanedQuery}` : ''}${window.location.hash}`;
      window.history.replaceState({}, '', nextUrl);

      void (async () => {
        try {
          const pulled = await pullSyncSession(urlCode);
          if (pulled) {
            saveLocalSyncCode(urlCode);
            applySyncedWorkspaceState(pulled.state);
            setSyncNoticeToast(
              `Cloud Sync paired with code ${formatSyncCodeDisplay(urlCode)}`,
            );
          } else {
            setSyncNoticeToast(
              `Sync code ${formatSyncCodeDisplay(urlCode)} has no cloud snapshot yet.`,
            );
          }
        } catch {
          setSyncNoticeToast('Could not auto-pair sync session. Check Settings → Sync.');
        }
      })();
    } catch {
      // Ignore URL parsing errors
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Debounced auto-sync push when user enables Auto-Sync in Settings
  const skipNextAutoSyncRef = useRef(true);
  useEffect(() => {
    if (skipNextAutoSyncRef.current) {
      skipNextAutoSyncRef.current = false;
      return;
    }
    if (!getAutoSyncEnabled()) return;
    const savedCode = getSavedSyncCode();
    if (!savedCode) return;

    const timer = window.setTimeout(() => {
      void pushSyncSession(savedCode, currentWorkspaceState).catch(() => {
        // Silent background fallback; user can inspect status in Settings
      });
    }, 1800);

    return () => window.clearTimeout(timer);
  }, [currentWorkspaceState]);

  useEffect(() => {
    if (!syncNoticeToast) return;
    const timer = window.setTimeout(() => setSyncNoticeToast(null), 5500);
    return () => window.clearTimeout(timer);
  }, [syncNoticeToast]);

  // Background check against actual GitHub Releases API after initial paint settles
  useEffect(() => {
    let cancelled = false;
    const timer = window.setTimeout(() => {
      void checkLatestGitHubRelease().then((outcome) => {
        if (cancelled) return;
        if (outcome.status === 'update-available') {
          setAvailableUpdate(outcome.info);
          if (!isUpdateBannerDismissed(outcome.info.latestVersion)) {
            setShowUpdateNotification(true);
          }
        }
      });
    }, 2400);

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, []);

  const handleResetAllLocalData = () => {
    playCheckSound(false);
    setAutoSyncEnabled(false);
    setCompletedChapters({});
    setChapterTasks({});
    setWatchedLectures({});
    setBestScores({});
    setDailyChapterLog({});
    setUnlockedAchievements({});
    try {
      window.localStorage.removeItem(STORAGE_CUSTOM_BOARD_DATE_KEY);
      window.localStorage.removeItem('pcmb_desk_urgency_days_v1');
      window.localStorage.removeItem('pcmb_desk_show_pace_v1');
      window.localStorage.removeItem('pcmb_desk_embed_mode_v1');
      window.localStorage.removeItem('pcmb_desk_auto_advance_v1');
      window.dispatchEvent(new Event('pcmb-board-date-updated'));
      window.dispatchEvent(new Event('pcmb-player-prefs-updated'));
    } catch {
      // Ignore
    }
  };

  const currentBaseHash =
    activeView === 'simulation' && activeSimulation
      ? `#lab/${activeSimulation.id}`
      : activeView === 'lab' && labFilter !== 'all'
        ? `#lab/${labFilter}`
        : toCanonicalHash(
            activeView,
            activeView === 'tracker' ? trackerSubject : undefined,
          );

  const navigateByLabPath = (
    targetPath: string,
    options?: {preserveScroll?: boolean},
  ) => {
    const sim = getSimulationByPath(targetPath);
    const hub = getSubjectHubByPath(targetPath);
    let nextHash = '#lab';
    if (sim) {
      setActiveSimId(sim.id);
      setTrackerSubject(sim.subjectId);
      setLabFilter(sim.subjectId);
      setActiveView('simulation');
      nextHash = `#lab/${sim.id}`;
    } else if (hub) {
      setActiveSimId(null);
      setLabFilter(hub.subjectId);
      setTrackerSubject(hub.subjectId);
      setActiveView('lab');
      nextHash = `#lab/${hub.subjectId}`;
    } else {
      setActiveSimId(null);
      setLabFilter('all');
      setActiveView('lab');
      nextHash = '#lab';
    }
    setMobileMenuOpen(false);
    pushHash(nextHash);
    if (!options?.preserveScroll) {
      window.scrollTo({top: 0, behavior: 'smooth'});
    }
  };

  const navigateTo = (view: ActiveView, subjectId?: SubjectId) => {
    if (subjectId) {
      setTrackerSubject(subjectId);
    }
    if (view === 'lab') {
      navigateByLabPath(LAB_HUB_PATH);
      return;
    }
    setActiveSimId(null);
    setTrackerDeepLinkChapterId(null);
    setActiveView(view);
    setMobileMenuOpen(false);
    pushHash(toCanonicalHash(view, subjectId));
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const {pushHash, exitPromptVisible} = useNavigationHistory({
    activeView,
    initialHash:
      typeof window !== 'undefined' ? window.location.hash : '#overview',
    onSyncFromLocation: (rawHash, rawPathname) => {
      const next = resolveAppRoute(rawHash, rawPathname);
      setActiveView(next.view);
      setTrackerSubject(next.trackerSubject);
      setLabFilter(next.labFilter);
      setActiveSimId(next.simId);
    },
    onNavigateToOverview: () => navigateTo('overview'),
    onExitSimulationToLab: () => navigateByLabPath(LAB_HUB_PATH),
  });

  useRegisterBackLayer(
    'mobile-menu',
    mobileMenuOpen,
    `${currentBaseHash}/menu`,
    () => setMobileMenuOpen(false),
  );
  useRegisterBackLayer(
    'help-desk-modal',
    helpDeskOpen,
    `${currentBaseHash}/help`,
    () => setHelpDeskOpen(false),
  );
  useRegisterBackLayer(
    'achievements-modal',
    achievementsModalOpen,
    `${currentBaseHash}/achievements`,
    () => setAchievementsModalOpen(false),
  );
  useRegisterBackLayer(
    'terms-modal',
    termsModalOpen,
    `${currentBaseHash}/terms`,
    () => setTermsModalOpen(false),
  );
  useRegisterBackLayer(
    'settings-modal',
    settingsModalOpen,
    `${currentBaseHash}/settings`,
    () => setSettingsModalOpen(false),
  );
  useRegisterBackLayer(
    'three-lab-modal',
    threeLabOpen,
    `${currentBaseHash}/3d-lab`,
    () => setThreeLabOpen(false),
  );

  const handleOpenChapterInTracker = (subjectId: SubjectId, chapterId: string) => {
    setActiveSimId(null);
    setTrackerSubject(subjectId);
    setTrackerDeepLinkChapterId(chapterId);
    setActiveView('tracker');
    setMobileMenuOpen(false);
    pushHash(`#tracker/${subjectId}`);
    window.scrollTo({top: 0, behavior: 'smooth'});
  };

  const handleOpenChapterSimulation = (chapterId: string) => {
    const sim = getSimulationByChapterId(chapterId);
    if (sim) {
      navigateByLabPath(sim.path);
    } else {
      navigateByLabPath(LAB_HUB_PATH);
    }
  };

  const handleOpenSubjectLab = (subjectId: SubjectId) => {
    const hub = SUBJECT_LAB_HUBS.find((h) => h.subjectId === subjectId);
    navigateByLabPath(hub ? hub.path : LAB_HUB_PATH);
  };

  const recordDailyChapterChanges = (
    addedIds: string[],
    removedIds: string[] = [],
  ) => {
    if (addedIds.length === 0 && removedIds.length === 0) return;
    const todayKey = getLocalDateKey();
    setDailyChapterLog((prev) => {
      const next = {...prev};
      const existingToday = Array.isArray(next[todayKey]) ? next[todayKey] : [];
      const nextTodaySet = new Set(existingToday);
      addedIds.forEach((id) => nextTodaySet.add(id));
      removedIds.forEach((id) => nextTodaySet.delete(id));
      next[todayKey] = Array.from(nextTodaySet);

      if (removedIds.length > 0) {
        const removedSet = new Set(removedIds);
        Object.keys(next).forEach((key) => {
          if (Array.isArray(next[key])) {
            next[key] = next[key].filter((id) => !removedSet.has(id));
          }
        });
      }

      return next;
    });
  };

  const handleToggleChapter = (chapterId: string) => {
    const nextDone = !completedChapters[chapterId];
    playCheckSound(nextDone);
    setCompletedChapters((prev) => {
      const next = {...prev};
      if (nextDone) {
        next[chapterId] = true;
      } else {
        delete next[chapterId];
      }
      return next;
    });
    if (nextDone) {
      recordDailyChapterChanges([chapterId]);
    } else {
      recordDailyChapterChanges([], [chapterId]);
    }
  };

  const syncEpisodeWatchedFromTasks = (
    tasksMap: Record<string, ChapterTaskState>,
  ) => {
    setWatchedLectures((prev) => {
      let changed = false;
      const next = {...prev};
      HACKERS_PLAYLIST.forEach((ep) => {
        if (ep.chapterIds.length === 0) return;
        const allDone = ep.chapterIds.every((id) => Boolean(tasksMap[id]?.lecture));
        if (Boolean(next[ep.id]) !== allDone) {
          next[ep.id] = allDone;
          changed = true;
        }
      });
      return changed ? next : prev;
    });
  };

  const handleToggleChapterTask = (chapterId: string, stage: StudyStageKey) => {
    const current = chapterTasks[chapterId] ?? {};
    const nextState = !current[stage];
    playCheckSound(nextState);
    const updatedChapter: ChapterTaskState = {
      ...current,
      [stage]: nextState,
    };
    const nextTasks = {
      ...chapterTasks,
      [chapterId]: updatedChapter,
    };
    setChapterTasks(nextTasks);

    const allStagesDone = STUDY_STAGES.every((s) => Boolean(updatedChapter[s.key]));
    if (allStagesDone && !completedChapters[chapterId]) {
      setCompletedChapters((chPrev) =>
        chPrev[chapterId] ? chPrev : {...chPrev, [chapterId]: true},
      );
      recordDailyChapterChanges([chapterId]);
    } else if (!allStagesDone && completedChapters[chapterId]) {
      setCompletedChapters((chPrev) => {
        const chNext = {...chPrev};
        delete chNext[chapterId];
        return chNext;
      });
      recordDailyChapterChanges([], [chapterId]);
    }
    if (stage === 'lecture') {
      syncEpisodeWatchedFromTasks(nextTasks);
    }
  };

  const handleToggleSubjectStage = (subjectId: SubjectId, stage: StudyStageKey) => {
    const subject = SUBJECTS.find((s) => s.id === subjectId);
    if (!subject) return;

    const allAlreadyDone = subject.chapters.every((ch) =>
      Boolean(chapterTasks[ch.id]?.[stage]),
    );
    const nextValue = !allAlreadyDone;
    playCheckSound(nextValue);
    const nextTasks = {...chapterTasks};
    const newlyCompletedIds: string[] = [];
    const newlyUncompletedIds: string[] = [];

    subject.chapters.forEach((ch) => {
      const updatedChapter: ChapterTaskState = {
        ...(nextTasks[ch.id] ?? {}),
        [stage]: nextValue,
      };
      nextTasks[ch.id] = updatedChapter;
      const allStagesDone = STUDY_STAGES.every((s) => Boolean(updatedChapter[s.key]));
      if (allStagesDone && !completedChapters[ch.id]) {
        newlyCompletedIds.push(ch.id);
      } else if (!allStagesDone && completedChapters[ch.id]) {
        newlyUncompletedIds.push(ch.id);
      }
    });

    setChapterTasks(nextTasks);

    if (newlyCompletedIds.length > 0) {
      setCompletedChapters((chPrev) => {
        const chNext = {...chPrev};
        newlyCompletedIds.forEach((id) => {
          chNext[id] = true;
        });
        return chNext;
      });
      recordDailyChapterChanges(newlyCompletedIds);
    }
    if (newlyUncompletedIds.length > 0) {
      setCompletedChapters((chPrev) => {
        const chNext = {...chPrev};
        newlyUncompletedIds.forEach((id) => {
          delete chNext[id];
        });
        return chNext;
      });
      recordDailyChapterChanges([], newlyUncompletedIds);
    }
    if (stage === 'lecture') {
      syncEpisodeWatchedFromTasks(nextTasks);
    }
  };

  const handleMarkSubjectComplete = (subjectId: SubjectId) => {
    playMasteryChime();
    const subject = SUBJECTS.find((s) => s.id === subjectId);
    if (!subject) return;

    const newlyCompletedIds = subject.chapters
      .filter((ch) => !completedChapters[ch.id])
      .map((ch) => ch.id);

    setCompletedChapters((prev) => {
      const next = {...prev};
      subject.chapters.forEach((ch) => {
        next[ch.id] = true;
      });
      return next;
    });

    if (newlyCompletedIds.length > 0) {
      recordDailyChapterChanges(newlyCompletedIds);
    }

    const nextTasks = {...chapterTasks};
    subject.chapters.forEach((ch) => {
      nextTasks[ch.id] = {
        lecture: true,
        practice: true,
        ncert: true,
        pyq: true,
      };
    });
    setChapterTasks(nextTasks);
    syncEpisodeWatchedFromTasks(nextTasks);
  };

  const handleResetSubject = (subjectId: SubjectId) => {
    playCheckSound(false);
    const subject = SUBJECTS.find((s) => s.id === subjectId);
    if (!subject) return;

    const resetIds = subject.chapters.map((ch) => ch.id);

    setCompletedChapters((prev) => {
      const next = {...prev};
      resetIds.forEach((id) => {
        delete next[id];
      });
      return next;
    });

    recordDailyChapterChanges([], resetIds);

    const nextTasks = {...chapterTasks};
    resetIds.forEach((id) => {
      delete nextTasks[id];
    });
    setChapterTasks(nextTasks);
    syncEpisodeWatchedFromTasks(nextTasks);

    setBestScores((prev) => {
      if (!prev[subjectId]) return prev;
      const next = {...prev};
      delete next[subjectId];
      return next;
    });
  };

  const handleSetChapterLectureDone = (chapterId: string, done: boolean) => {
    if (Boolean(chapterTasks[chapterId]?.lecture) === done) {
      return;
    }
    playCheckSound(done);
    const updatedChapter: ChapterTaskState = {
      ...(chapterTasks[chapterId] ?? {}),
      lecture: done,
    };
    const nextTasks = {
      ...chapterTasks,
      [chapterId]: updatedChapter,
    };
    setChapterTasks(nextTasks);

    const allStagesDone = STUDY_STAGES.every((s) => Boolean(updatedChapter[s.key]));
    if (allStagesDone && !completedChapters[chapterId]) {
      setCompletedChapters((chPrev) =>
        chPrev[chapterId] ? chPrev : {...chPrev, [chapterId]: true},
      );
      recordDailyChapterChanges([chapterId]);
    } else if (!allStagesDone && completedChapters[chapterId]) {
      setCompletedChapters((chPrev) => {
        const chNext = {...chPrev};
        delete chNext[chapterId];
        return chNext;
      });
      recordDailyChapterChanges([], [chapterId]);
    }
    syncEpisodeWatchedFromTasks(nextTasks);
  };

  const handleToggleWatched = (lectureId: string) => {
    const episode = HACKERS_PLAYLIST.find((ep) => ep.id === lectureId);
    const nextWatched = !watchedLectures[lectureId];
    playCheckSound(nextWatched);
    setWatchedLectures((prev) => ({
      ...prev,
      [lectureId]: nextWatched,
    }));

    if (episode && episode.chapterIds.length > 0) {
      const nextTasks = {...chapterTasks};
      const newlyCompletedIds: string[] = [];
      const newlyUncompletedIds: string[] = [];
      episode.chapterIds.forEach((chId) => {
        const updatedChapter: ChapterTaskState = {
          ...(nextTasks[chId] ?? {}),
          lecture: nextWatched,
        };
        nextTasks[chId] = updatedChapter;
        const allStagesDone = STUDY_STAGES.every((s) => Boolean(updatedChapter[s.key]));
        if (allStagesDone && !completedChapters[chId]) {
          newlyCompletedIds.push(chId);
        } else if (!allStagesDone && completedChapters[chId]) {
          newlyUncompletedIds.push(chId);
        }
      });
      setChapterTasks(nextTasks);

      if (newlyCompletedIds.length > 0) {
        setCompletedChapters((chPrev) => {
          const chNext = {...chPrev};
          newlyCompletedIds.forEach((id) => {
            chNext[id] = true;
          });
          return chNext;
        });
        recordDailyChapterChanges(newlyCompletedIds);
      }
      if (newlyUncompletedIds.length > 0) {
        setCompletedChapters((chPrev) => {
          const chNext = {...chPrev};
          newlyUncompletedIds.forEach((id) => {
            delete chNext[id];
          });
          return chNext;
        });
        recordDailyChapterChanges([], newlyUncompletedIds);
      }
    }
  };

  const handleSaveExamAttempt = (
    subjectId: SubjectId,
    summary: ExamAttemptSummary,
  ) => {
    setBestScores((prev) => {
      const existing = prev[subjectId];
      const existingPct = existing
        ? existing.totalMarks > 0
          ? existing.score / existing.totalMarks
          : existing.accuracy / 100
        : -1;
      const incomingPct =
        summary.totalMarks > 0
          ? summary.score / summary.totalMarks
          : summary.accuracy / 100;
      if (!existing || incomingPct >= existingPct) {
        return {...prev, [subjectId]: summary};
      }
      return prev;
    });
  };

  const handleEnterExamForSubject = (subjectId: SubjectId) => {
    setExamTargetSubject(subjectId);
    navigateTo('exam-hall');
  };

  const scrollToSubjects = () => {
    const el = document.getElementById('overview-subjects-heading');
    if (el) {
      el.scrollIntoView({behavior: 'smooth', block: 'start'});
    } else {
      navigateTo('tracker');
    }
  };

  // Computed PCMB metrics
  const totalChapters = SUBJECTS.reduce((sum, s) => sum + s.chapters.length, 0);
  const doneChapters = SUBJECTS.reduce(
    (sum, s) => sum + s.chapters.filter((ch) => completedChapters[ch.id]).length,
    0,
  );
  const overallProgress = Math.round((doneChapters / totalChapters) * 100);
  const completedSubjects = SUBJECTS.filter((s) =>
    s.chapters.every((ch) => completedChapters[ch.id]),
  ).length;
  const papersAttempted = Object.keys(bestScores).length;
  const watchedLecturesCount = SUBJECTS.reduce(
    (sum, s) =>
      sum + s.playlistVideos.filter((v) => Boolean(chapterTasks[v.chapterId]?.lecture)).length,
    0,
  );
  const totalPlaylistVideos = SUBJECTS.reduce(
    (sum, s) => sum + s.playlistVideos.length,
    0,
  );

  const todayKey = getLocalDateKey();
  const achievementStats = useMemo(
    () =>
      computeAchievementStats({
        completedChapters,
        chapterTasks,
        bestScores,
        dailyChapterLog,
        todayKey,
      }),
    [completedChapters, chapterTasks, bestScores, dailyChapterLog, todayKey],
  );

  const evaluatedAchievements = useMemo(
    () => evaluateAllAchievements(achievementStats, unlockedAchievements),
    [achievementStats, unlockedAchievements],
  );

  useEffect(() => {
    setUnlockedAchievements((prevMap) => {
      const nextMap: Partial<Record<AchievementId, UnlockedAchievementRecord>> = {};
      const newlyUnlocked: {
        id: AchievementId;
        title: string;
        detail: string;
      }[] = [];

      ACHIEVEMENTS.forEach((def) => {
        const result = def.evaluate(achievementStats);
        if (result.satisfied) {
          const prevRecord = prevMap[def.id];
          nextMap[def.id] = {
            unlockedAt: prevRecord?.unlockedAt ?? new Date().toISOString(),
            detail: result.detailText,
          };
          if (!prevRecord) {
            newlyUnlocked.push({
              id: def.id,
              title: def.title,
              detail: result.detailText ?? def.description,
            });
          }
        }
      });

      const prevKeys = Object.keys(prevMap);
      const nextKeys = Object.keys(nextMap);
      const hasChanged =
        prevKeys.length !== nextKeys.length ||
        prevKeys.some((k) => !nextMap[k as AchievementId]) ||
        nextKeys.some((k) => !prevMap[k as AchievementId]);

      if (!hasChanged) {
        return prevMap;
      }

      if (hasEvaluatedInitialAchievementsRef.current) {
        if (newlyUnlocked.length > 0) {
          playAchievementChime();
          const latest = newlyUnlocked[newlyUnlocked.length - 1];
          setRecentUnlockToast({
            title: latest.title,
            detail: latest.detail,
            extraCount: newlyUnlocked.length - 1,
          });
        } else {
          // If unclicked and achievement was locked, dismiss active toast
          setRecentUnlockToast(null);
        }
      }

      return nextMap;
    });

    hasEvaluatedInitialAchievementsRef.current = true;
  }, [achievementStats]);

  useEffect(() => {
    if (!recentUnlockToast) return;
    const timer = window.setTimeout(() => {
      setRecentUnlockToast(null);
    }, 6500);
    return () => window.clearTimeout(timer);
  }, [recentUnlockToast]);

  const handleOpenAchievementsModal = () => {
    setRecentUnlockToast(null);
    setAchievementsModalOpen(true);
  };

  const handleAchievementAction = (target: AchievementActionTarget) => {
    setAchievementsModalOpen(false);
    navigateTo(target);
  };

  const navItems: {id: ActiveView; label: string}[] = [
    {id: 'overview', label: 'Dashboard'},
    {id: 'tracker', label: 'Subject Tracker'},
    {id: 'lab', label: 'Interactive Lab'},
    {id: 'exam-hall', label: 'Examination Hall'},
    {id: 'hackers', label: '12th Hackers'},
  ];

  const isDark = theme === 'dark';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh flex flex-col pt-[66px] bg-q12-canvas text-q12-ink transition-colors duration-200 apple-hydrate-root">
        <header ref={headerRef} className="fixed top-0 left-0 right-0 z-40 apple-glass-bar transition-colors duration-300">
          <div className="max-w-[1200px] mx-auto px-3 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-2 sm:gap-6 q12-narrow-tight">
            {/* Zone 1: Brand icon + wordmark */}
            <motion.button
              type="button"
              whileHover={{scale: 1.03}}
              whileTap={{scale: 0.96}}
              transition={APPLE_SPRING}
              onClick={() => navigateTo('overview')}
              className="inline-flex items-center gap-2 sm:gap-2.5 text-base sm:text-lg font-semibold tracking-tight text-q12-ink whitespace-nowrap shrink-0 min-w-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-q12-accent"
              style={{fontFamily: 'var(--font-display)'}}
            >
              <img
                src={`${import.meta.env.BASE_URL}src/assets/images/quadra_12_icon_1795347655892.jpg`}
                alt="Quadra 12 emblem"
                width={32}
                height={32}
                loading="eager"
                decoding="sync"
                referrerPolicy="no-referrer"
                className="w-8 h-8 q12-control-radius object-cover border border-q12-border shrink-0 shadow-xs"
              />
              <span>Quadra 12</span>
            </motion.button>

            {/* Zone 2: Concise single-line nav links with gliding spring indicator */}
            <nav
              aria-label="Primary Navigation"
              className="hidden lg:flex items-center gap-5 lg:gap-6 text-sm font-medium"
            >
              {navItems.map((item) => {
                const isCurrent =
                  activeView === item.id ||
                  (item.id === 'lab' && activeView === 'simulation');
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    aria-current={isCurrent ? 'page' : undefined}
                    className={`relative overflow-hidden py-2 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-q12-accent ${
                      isCurrent
                        ? 'text-q12-accent'
                        : 'text-q12-secondary hover:text-q12-ink'
                    }`}
                  >
                    {item.label}
                    {isCurrent && (
                      <motion.span
                        layoutId="primary-nav-indicator"
                        transition={APPLE_SPRING}
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-q12-accent"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Theme Switch + Primary Action */}
            <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
              <motion.button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                whileHover={{y: -1}}
                whileTap={{scale: 0.93}}
                transition={{duration: 0.15}}
                onClick={(e) => {
                  const nextTheme: ThemeMode = theme === 'dark' ? 'light' : 'dark';
                  playThemeSwitchSound(nextTheme === 'dark');
                  toggleThemeWithReveal(nextTheme, e.currentTarget);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:bg-q12-elevated transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent overflow-hidden"
              >
                <span className="relative w-4 h-4 inline-flex items-center justify-center shrink-0">
                  <AnimatePresence mode="wait" initial={false}>
                    {isDark ? (
                      <motion.span
                        key="sun"
                        initial={{rotate: -75, scale: 0.65, opacity: 0}}
                        animate={{rotate: 0, scale: 1, opacity: 1}}
                        exit={{rotate: 75, scale: 0.65, opacity: 0}}
                        transition={{duration: 0.24, ease: APPLE_EASE}}
                        className="inline-flex items-center justify-center"
                      >
                        <Sun className="w-4 h-4 text-q12-amber" aria-hidden="true" />
                      </motion.span>
                    ) : (
                      <motion.span
                        key="moon"
                        initial={{rotate: 75, scale: 0.65, opacity: 0}}
                        animate={{rotate: 0, scale: 1, opacity: 1}}
                        exit={{rotate: -75, scale: 0.65, opacity: 0}}
                        transition={{duration: 0.24, ease: APPLE_EASE}}
                        className="inline-flex items-center justify-center"
                      >
                        <Moon className="w-4 h-4 text-q12-secondary" aria-hidden="true" />
                      </motion.span>
                    )}
                  </AnimatePresence>
                </span>
                <span className="hidden sm:inline">{isDark ? 'Light' : 'Dark'}</span>
              </motion.button>

              {/* Header Mute / Unmute Toggle */}
              <motion.button
                type="button"
                role="switch"
                aria-checked={!isMuted}
                aria-label={isMuted ? 'Unmute sounds' : 'Mute sounds'}
                title={isMuted ? 'Sound muted (click to unmute)' : 'Sound enabled (click to mute)'}
                whileHover={{y: -1}}
                whileTap={{scale: 0.95}}
                transition={{duration: 0.15}}
                onClick={() => {
                  const nextMuted = toggleSoundMuted();
                  setIsMuted(nextMuted);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:bg-q12-elevated transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-q12-muted" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only text-[11px] font-mono">Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-q12-accent" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only text-[11px] font-mono">Sound</span>
                  </>
                )}
              </motion.button>

              {/* Official Settings Trigger (Desktop) */}
              <motion.button
                type="button"
                aria-label="Settings"
                title="Settings"
                whileHover={{y: -1}}
                whileTap={{scale: 0.95}}
                transition={{duration: 0.15}}
                onClick={() => openSettings('sync')}
                className="hidden lg:inline-flex items-center justify-center w-9 h-9 q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:bg-q12-elevated transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
              >
                <Settings className="w-4 h-4 text-q12-secondary" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{y: -1}}
                whileTap={{scale: 0.97}}
                transition={{duration: 0.15}}
                onClick={() => navigateTo('exam-hall')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
              >
                Enter Exam Hall
              </motion.button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-glass-menu"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                className="lg:hidden inline-flex items-center justify-center w-10 h-10 q12-control-radius border border-q12-border bg-q12-surface text-q12-ink"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Live Scroll Progress Bar */}
          <motion.div
            aria-hidden="true"
            style={{scaleX: appPrefersReduced ? scrollYProgress : scrollScaleX}}
            className="h-[2px] w-full origin-left bg-q12-accent"
          />
        </header>

        {/* Portaled to document.body as siblings so <header> backdrop-filter never disables drawer blur in Chromium/Android WebView */}
        {typeof document !== 'undefined' &&
          createPortal(
            <>
              <AnimatePresence>
                {mobileMenuOpen && (
                  <motion.div
                    key="mobile-glass-backdrop"
                    initial={{opacity: 0}}
                    animate={{opacity: 1}}
                    exit={{opacity: 0}}
                    transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                    onClick={() => setMobileMenuOpen(false)}
                    aria-hidden="true"
                    className="lg:hidden fixed inset-0 z-[35] apple-glass-menu-backdrop touch-none will-change-[opacity]"
                  />
                )}
              </AnimatePresence>

              <AnimatePresence>
                {mobileMenuOpen && (
                  <motion.div
                    key="mobile-glass-menu"
                    id="mobile-glass-menu"
                    role="dialog"
                    aria-modal="true"
                    aria-label="Mobile Navigation"
                    initial={{opacity: 0, y: -10, scale: 0.98}}
                    animate={{opacity: 1, y: 0, scale: 1}}
                    exit={{opacity: 0, y: -8, scale: 0.98}}
                    transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                    className="lg:hidden z-[80] q12-mobile-menu-panel q12-card-radius apple-glass-menu p-2.5 space-y-1 origin-top will-change-[transform,opacity]"
                  >
                    {navItems.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => navigateTo(item.id)}
                        className={`w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius transition-colors ${
                          activeView === item.id
                            ? 'bg-q12-accent-soft text-q12-accent'
                            : 'text-q12-ink hover:bg-q12-subtle/80'
                        }`}
                      >
                        {item.label}
                      </button>
                    ))}
                    <div className="pt-2 mt-1.5 border-t border-q12-border/80 space-y-1">
                      <button
                        type="button"
                        onClick={() => openSettings('sync')}
                        className="w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius text-q12-ink hover:bg-q12-subtle/80 transition-colors flex items-center gap-2.5"
                      >
                        <Settings className="w-4 h-4 text-q12-accent" aria-hidden="true" />
                        <span>Settings</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          openHelpDesk('about');
                        }}
                        className="w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius text-q12-ink hover:bg-q12-subtle/80 transition-colors flex items-center gap-2.5"
                      >
                        <ShieldCheck className="w-4 h-4 text-q12-accent" aria-hidden="true" />
                        <span>About the Creator</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setMobileMenuOpen(false);
                          openHelpDesk('guide');
                        }}
                        className="w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius text-q12-secondary hover:bg-q12-subtle/80 transition-colors flex items-center gap-2.5"
                      >
                        <HelpCircle className="w-4 h-4 text-q12-accent" aria-hidden="true" />
                        <span>Help Desk</span>
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </>,
            document.body,
          )}

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-10 lg:py-12 apple-hydrate-main">
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'overview' && (
              <motion.div
                key="overview"
                initial={false}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.26, ease: APPLE_EASE}}
              >
                <SkeletonReveal
                  triggerKey="overview"
                  skeleton={<OverviewSkeleton />}
                  delayMs={135}
                  skipInitial
                  className="space-y-10 sm:space-y-14"
                >
                {/* Hero Workspace Overview */}
                <section className="relative overflow-hidden bg-q12-surface border border-q12-border q12-card-radius p-4 sm:p-8 lg:p-12 apple-surface">
                  <ScrollParallaxBackdrop
                    strength={1.2}
                    className="apple-ambient-orb pointer-events-none absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(166,75,51,0.12)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(212,120,94,0.14)_0%,transparent_70%)]"
                  />
                  <ScrollParallaxBackdrop
                    strength={-1.1}
                    className="apple-ambient-orb pointer-events-none absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(61,107,79,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(122,184,143,0.1)_0%,transparent_70%)]"
                  />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-stretch">
                    <div className="lg:col-span-7 flex flex-col justify-between">
                      <div>
                        <ScrollFocusHeading>
                        <div className="flex items-start gap-3 text-xs font-medium tracking-[0.1em] sm:tracking-[0.14em] leading-snug text-q12-accent">
                          <span
                            className="w-6 h-px mt-[0.55em] bg-q12-accent shrink-0"
                            aria-hidden="true"
                          />
                          <span>Quadra 12 — One Chapter Closer Every Day</span>
                        </div>

                        <h1
                          className="mt-3 sm:mt-4 font-semibold tracking-tight text-q12-ink leading-[1.06]"
                          style={{
                            fontSize: 'clamp(2rem, 4.1vw, 3.5rem)',
                            textWrap: 'balance',
                          }}
                        >
                          Board mastery,{' '}
                          <em className="italic font-medium text-q12-accent">
                            deliberately
                          </em>{' '}
                          paced.
                        </h1>
                      </ScrollFocusHeading>

                        <div className="mt-4 pt-4 sm:mt-5 sm:pt-5 border-t border-q12-border">
                          <p className="text-[15px] sm:text-base leading-relaxed text-q12-secondary max-w-[54ch]">
                            Track 50 NCERT chapters, attempt teacher-verified OMR papers and
                            720 practice questions, and revise with 12th Hackers.
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 sm:mt-7 flex flex-wrap items-center gap-3.5 sm:gap-4">
                        <motion.button
                          type="button"
                          whileHover={{y: -2, scale: 1.015}}
                          whileTap={{scale: 0.965}}
                          transition={APPLE_SPRING}
                          onClick={() => navigateTo('tracker')}
                          className="q12-tactile inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap shrink-0 shadow-xs"
                        >
                          <span>Open Tracker</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </motion.button>

                        <motion.button
                          type="button"
                          whileHover={{y: -1}}
                          whileTap={{scale: 0.97}}
                          transition={APPLE_SPRING}
                          onClick={scrollToSubjects}
                          className="group inline-flex items-center gap-2 text-sm font-medium text-q12-ink hover:text-q12-accent transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Explore subjects</span>
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-q12-border-strong transition-transform duration-300 group-hover:translate-y-0.5">
                            <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                          </span>
                        </motion.button>
                      </div>
                    </div>

                    {/* 4-Quadrant PCMB Preview Grid with Live Scroll Parallax */}
                    <HeroPreviewQuadrant
                      onSelectSubject={(subjectId) =>
                        navigateTo('tracker', subjectId)
                      }
                    />
                  </div>

                  {/* 4-Column PCMB Summary Metrics with Live Spring Counters */}
                  <div className="relative z-10 mt-8 pt-6 border-t border-q12-border grid grid-cols-2 lg:grid-cols-4 gap-5">
                    <div>
                      <p className="text-xs text-q12-muted">Syllabus</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={overallProgress} suffix="%" />
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted font-mono tabular-nums">
                        <AnimatedNumber value={doneChapters} />/{totalChapters} chapters
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-q12-muted">Subjects Done</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={completedSubjects} /> / 4
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted">100% completed</p>
                    </div>

                    <div>
                      <p className="text-xs text-q12-muted">Exam Papers</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={papersAttempted} /> / 4
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted">OMR &amp; PDFs</p>
                    </div>

                    <div>
                      <p className="text-xs text-q12-muted">12th Hackers</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={watchedLecturesCount} /> / {totalPlaylistVideos}
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted">Lectures watched</p>
                    </div>
                  </div>
                </section>

                {/* Live Board Exam Countdown Clock */}
                <ScrollRevealBand>
                  <BoardCountdownClock
                    remainingChapters={totalChapters - doneChapters}
                    totalChapters={totalChapters}
                    onOpenTracker={() => navigateTo('tracker')}
                    onOpenExamHall={() => navigateTo('exam-hall')}
                  />
                </ScrollRevealBand>

                {/* Subject Progress Grid */}
                <section aria-labelledby="overview-subjects-heading" className="space-y-5">
                  <ScrollFocusHeading className="pb-4 border-b border-q12-border flex flex-wrap items-end justify-between gap-4">
                    <h2
                      id="overview-subjects-heading"
                      className="text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink"
                    >
                      Subjects
                    </h2>
                    <button
                      type="button"
                      onClick={() => navigateTo('tracker')}
                      className="text-sm font-medium text-q12-accent hover:underline whitespace-nowrap"
                    >
                      All chapters →
                    </button>
                  </ScrollFocusHeading>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
                    {SUBJECTS.map((subject, idx) => {
                      const total = subject.chapters.length;
                      const done = subject.chapters.filter(
                        (ch) => completedChapters[ch.id],
                      ).length;
                      const pct = Math.round((done / total) * 100);
                      const isCompleted = done === total;
                      const best = bestScores[subject.id];
                      const indexLabel = String(idx + 1).padStart(2, '0');

                      return (
                        <ScrollStaggerCard
                          key={subject.id}
                          delay={(idx % 2) * 0.04}
                          direction="left"
                          hoverLift
                          className="h-full"
                        >
                        <article
                          className="group h-full bg-q12-surface border border-q12-border q12-card-radius overflow-hidden flex flex-col justify-between apple-surface"
                        >
                          <div>
                            <ScrollParallaxMedia className="relative aspect-[16/9] border-b border-q12-border bg-q12-subtle q12-blueprint-grid">
                              <ResilientImage
                                src={subject.imageUrl}
                                alt={subject.imageAlt}
                                fallbackTitle={subject.name}
                                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                              />
                              <ScrollParallaxBackdrop
                                strength={8}
                                className="pointer-events-none absolute -inset-y-3 inset-x-0"
                              >
                                <span
                                  aria-hidden="true"
                                  className="block w-full h-full q12-blueprint-grid opacity-45"
                                />
                                <svg
                                  viewBox="0 0 320 180"
                                  aria-hidden="true"
                                  className="w-full h-full opacity-20 text-q12-ink dark:text-q12-banner-ink"
                                >
                                  <defs>
                                    <pattern
                                      id={`q12-bp-sub-${subject.id}`}
                                      width="24"
                                      height="24"
                                      patternUnits="userSpaceOnUse"
                                    >
                                      <path
                                        d="M 24 0 L 0 0 0 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="0.6"
                                      />
                                    </pattern>
                                  </defs>
                                  <rect
                                    width="320"
                                    height="180"
                                    fill={`url(#q12-bp-sub-${subject.id})`}
                                  />
                                  <circle
                                    cx="274"
                                    cy="42"
                                    r="28"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="0.75"
                                    strokeDasharray="3 3"
                                  />
                                </svg>
                              </ScrollParallaxBackdrop>
                            </ScrollParallaxMedia>

                            <div className="p-6">
                              <div className="flex items-baseline justify-between gap-4">
                                <h3 className="text-xl font-semibold text-q12-ink">
                                  {subject.name}
                                </h3>
                                <span className="text-xs font-mono tabular-nums text-q12-muted">
                                  {indexLabel}
                                </span>
                              </div>

                              <div className="mt-1 flex items-center justify-between gap-3">
                                <span className="text-xs tracking-wide text-q12-muted font-mono tabular-nums">
                                  Code {subject.code} · {done}/{total} Chapters
                                </span>
                                {isCompleted ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-q12-success">
                                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                    <span>Completed</span>
                                  </span>
                                ) : (
                                  <span className="text-xs font-mono font-semibold text-q12-accent tabular-nums">
                                    <AnimatedNumber value={pct} suffix="%" />
                                  </span>
                                )}
                              </div>

                              <div className="mt-3.5 h-1.5 w-full bg-q12-elevated rounded-full overflow-hidden">
                                <motion.div
                                  initial={false}
                                  animate={{scaleX: pct / 100}}
                                  transition={{type: 'spring', stiffness: 120, damping: 20}}
                                  className={`h-full w-full origin-left rounded-full ${
                                    isCompleted
                                      ? 'bg-q12-success progress-shimmer'
                                      : 'bg-q12-accent'
                                  }`}
                                />
                              </div>

                              {/* 4 Subject Study Summary Metrics: Lecture, Practice, NCERT, PYQ */}
                              <div className="mt-4 grid grid-cols-2 gap-2">
                                {STUDY_STAGES.map((stage) => {
                                  const stageDone = subject.chapters.filter((ch) =>
                                    Boolean(chapterTasks[ch.id]?.[stage.key]),
                                  ).length;
                                  const allStageDone = total > 0 && stageDone === total;
                                  const stagePct = total > 0 ? stageDone / total : 0;

                                  return (
                                    <div
                                      key={stage.key}
                                      className={`px-2.5 py-2 q12-control-radius border ${
                                        allStageDone
                                          ? 'bg-q12-success-soft border-q12-success text-q12-success'
                                          : 'bg-q12-subtle border-q12-border text-q12-ink'
                                      }`}
                                    >
                                      <div className="flex items-center justify-between gap-2">
                                        <span className="text-xs font-medium truncate">
                                          {stage.doneLabel}
                                        </span>
                                        <span className="text-[11px] font-mono tabular-nums text-q12-muted shrink-0">
                                          {stageDone}/{total}
                                        </span>
                                      </div>
                                      <div className="mt-1.5 h-1 w-full bg-q12-elevated rounded-full overflow-hidden">
                                        <div
                                          style={{transform: `scaleX(${stagePct})`}}
                                          className={`h-full w-full origin-left rounded-full transition-transform duration-300 ${
                                            allStageDone ? 'bg-q12-success' : 'bg-q12-accent'
                                          }`}
                                        />
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`px-6 py-4 border-t border-q12-border bg-q12-subtle/70 flex flex-wrap items-center ${
                              best ? 'justify-between' : 'justify-end'
                            } gap-3`}
                          >
                            {best && (
                              <span className="text-xs text-q12-muted font-mono tabular-nums">
                                OMR Best: {best.score}/{best.totalMarks}
                              </span>
                            )}

                            <div className="flex items-center gap-2">
                              <motion.button
                                type="button"
                                whileTap={{scale: 0.96}}
                                onClick={() => navigateTo('tracker')}
                                className="q12-tactile px-3 py-1.5 text-xs font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius whitespace-nowrap"
                              >
                                Chapters
                              </motion.button>
                              <motion.button
                                type="button"
                                whileTap={{scale: 0.96}}
                                onClick={() => handleEnterExamForSubject(subject.id)}
                                className="q12-tactile px-3 py-1.5 text-xs font-medium text-q12-ink bg-q12-surface border border-q12-border hover:bg-q12-elevated q12-control-radius whitespace-nowrap"
                              >
                                Exam Hall
                              </motion.button>
                            </div>
                          </div>
                        </article>
                        </ScrollStaggerCard>
                      );
                    })}
                  </div>
                </section>

                {/* Compact Milestones & Badges Trigger Card */}
                <ScrollRevealBand>
                  <AchievementsTriggerCard
                    achievements={evaluatedAchievements}
                    stats={achievementStats}
                    onOpenModal={() => setAchievementsModalOpen(true)}
                  />
                </ScrollRevealBand>

                {/* Interactive Virtual Science & Maths Lab Entry Point */}
                <ScrollRevealBand>
                  <section className="relative overflow-hidden bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-8 lg:p-10 apple-surface space-y-5">
                    <ScrollParallaxBackdrop
                      strength={0.95}
                      className="apple-ambient-orb pointer-events-none absolute -top-24 -right-20 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(61,107,79,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(122,184,143,0.1)_0%,transparent_70%)]"
                    />
                    <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <ScrollFocusHeading>
                        <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-q12-success">
                          <span className="w-5 h-px bg-q12-success shrink-0" aria-hidden="true" />
                          <span>50 NCERT Simulations</span>
                        </div>
                        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink">
                          Interactive{' '}
                          <em className="italic font-medium text-q12-accent">
                            Virtual Lab.
                          </em>
                        </h2>
                        <p className="mt-1.5 text-sm text-q12-secondary max-w-[56ch]">
                          Explore live 3D simulations across Physics, Chemistry, Biology, and Maths.
                        </p>
                      </ScrollFocusHeading>

                      <a
                        href={buildPublicHref(LAB_HUB_PATH)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateByLabPath(LAB_HUB_PATH);
                        }}
                        className="q12-tactile inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
                      >
                        <FlaskConical className="w-4 h-4" aria-hidden="true" />
                        <span>Open Lab</span>
                      </a>
                    </div>

                    <div className="relative z-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-q12-border">
                      {SUBJECT_LAB_HUBS.map((hub, idx) => (
                        <ScrollStaggerCard
                          key={hub.subjectId}
                          delay={idx * 0.055}
                          hoverLift
                        >
                          <a
                            href={buildPublicHref(hub.path)}
                            onClick={(e) => {
                              e.preventDefault();
                              navigateByLabPath(hub.path);
                            }}
                            className="p-3.5 q12-control-radius border border-q12-border bg-q12-subtle hover:border-q12-accent transition-colors flex items-center justify-between gap-2"
                          >
                            <div>
                              <p className="text-sm font-semibold text-q12-ink">
                                {hub.label.replace(' Interactive Lab', '')}
                              </p>
                              <p className="text-[11px] font-mono text-q12-muted">
                                {hub.chapterCount} Sims
                              </p>
                            </div>
                            <ArrowRight className="w-4 h-4 text-q12-accent shrink-0" aria-hidden="true" />
                          </a>
                        </ScrollStaggerCard>
                      ))}
                    </div>
                  </section>
                </ScrollRevealBand>

                {/* Signature Dark Spotlight Feature Band (Examination Hall) */}
                <ScrollRevealBand>
                  <section className="relative overflow-hidden bg-q12-banner-bg text-q12-banner-ink border border-q12-banner-border q12-card-radius p-6 sm:p-10 apple-surface">
                    <ScrollParallaxBackdrop
                      strength={8}
                      className="pointer-events-none absolute -inset-y-3 inset-x-0 opacity-[0.16]"
                    >
                      <svg
                        viewBox="0 0 800 320"
                        preserveAspectRatio="xMidYMid slice"
                        aria-hidden="true"
                        className="w-full h-full text-q12-banner-ink"
                      >
                        <defs>
                          <pattern
                            id="q12-exam-banner-blueprint"
                            width="24"
                            height="24"
                            patternUnits="userSpaceOnUse"
                          >
                            <path
                              d="M 24 0 L 0 0 0 24"
                              fill="none"
                              stroke="currentColor"
                              strokeWidth="0.65"
                              opacity="0.45"
                            />
                          </pattern>
                        </defs>
                        <rect width="800" height="320" fill="url(#q12-exam-banner-blueprint)" />
                        <g stroke="#D4785E" fill="none" strokeWidth="1" opacity="0.6">
                          <circle cx="660" cy="160" r="108" strokeDasharray="5 4" />
                          <circle cx="660" cy="160" r="68" opacity="0.65" />
                          <line x1="528" y1="160" x2="792" y2="160" strokeDasharray="3 3" />
                          <line x1="660" y1="28" x2="660" y2="292" strokeDasharray="3 3" />
                        </g>
                      </svg>
                    </ScrollParallaxBackdrop>
                    <ScrollParallaxBackdrop
                      strength={8}
                      className="apple-ambient-orb pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(212,120,94,0.18)_0%,transparent_70%)]"
                    />
                    <div className="relative z-10 max-w-2xl">
                      <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-q12-banner-muted">
                        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                          <span className="live-beacon-ring absolute inline-flex h-full w-full rounded-full bg-q12-banner-accent" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-q12-banner-accent" />
                        </span>
                        <span>OMR · 720 Qs · SQP Archive</span>
                      </div>

                      <ScrollFocusHeading>
                        <h2
                          className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-q12-banner-ink leading-[1.1]"
                          style={{textWrap: 'balance'}}
                        >
                          Examination{' '}
                          <em className="italic font-medium text-q12-banner-accent">
                            Hall.
                          </em>
                        </h2>
                      </ScrollFocusHeading>

                      <div className="mt-4 pt-4 border-t border-q12-banner-border">
                        <p className="text-sm sm:text-base text-q12-banner-muted leading-relaxed">
                          Timed OMR papers (+4/−1, +1/0), 720 teacher-verified questions, and the
                          2026–27 SQP archive.
                        </p>
                      </div>

                      <div className="mt-6 flex flex-wrap items-center gap-4">
                        <motion.button
                          type="button"
                          whileHover={{y: -2, scale: 1.015}}
                          whileTap={{scale: 0.965}}
                          transition={APPLE_SPRING}
                          onClick={() => navigateTo('exam-hall')}
                          className="q12-tactile inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-q12-banner-btn-ink bg-q12-banner-btn hover:bg-q12-banner-btn-hover q12-control-radius transition-colors whitespace-nowrap"
                        >
                          <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                          <span>Open Exam Hall</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </section>
                </ScrollRevealBand>

                {/* Closing Editorial Callout Band — 12th Hackers Playlist */}
                <ScrollRevealBand>
                  <section className="relative overflow-hidden bg-q12-surface border border-q12-border q12-card-radius p-6 sm:p-10 apple-surface">
                    <ScrollParallaxBackdrop
                      strength={-1.15}
                      className="apple-ambient-orb pointer-events-none absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(166,75,51,0.1)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(212,120,94,0.12)_0%,transparent_70%)]"
                    />
                    <div className="relative z-10 max-w-xl">
                      <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-q12-accent">
                        <span
                          className="w-6 h-px bg-q12-accent shrink-0"
                          aria-hidden="true"
                        />
                        <span>12th Hackers</span>
                      </div>

                      <ScrollFocusHeading>
                        <h2
                          className="mt-3 text-3xl sm:text-4xl font-semibold tracking-tight text-q12-ink leading-[1.1]"
                          style={{textWrap: 'balance'}}
                        >
                          One-shot{' '}
                          <em className="italic font-medium text-q12-accent">
                            revision.
                          </em>
                        </h2>
                      </ScrollFocusHeading>

                      <p className="mt-3 text-sm sm:text-base text-q12-secondary leading-relaxed">
                        Stream Physics, Chemistry, Biology, and Maths lectures with formulas and
                        progress tracking.
                      </p>

                      <div className="mt-6">
                        <motion.button
                          type="button"
                          whileHover={{y: -2, scale: 1.015}}
                          whileTap={{scale: 0.965}}
                          transition={APPLE_SPRING}
                          onClick={() => navigateTo('hackers')}
                          className="q12-tactile w-full sm:w-auto sm:min-w-[200px] inline-flex items-center justify-between gap-4 px-5 py-3 text-sm font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Play className="w-4 h-4" aria-hidden="true" />
                            <span>Watch Series</span>
                          </span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </section>
                </ScrollRevealBand>
                </SkeletonReveal>
              </motion.div>
            )}

            {activeView === 'tracker' && (
              <motion.div
                key="tracker"
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.24, ease: APPLE_EASE}}
              >
                <SkeletonReveal
                  triggerKey={`tracker-${trackerSubject}`}
                  skeleton={<TrackerSkeleton />}
                  delayMs={150}
                >
                  <ChunkErrorBoundary fallbackLabel="Subject Tracker">
                    <Suspense fallback={<TrackerSkeleton />}>
                      <SubjectTrackerSection
                        selectedSubjectId={trackerSubject}
                        initialChapterId={trackerDeepLinkChapterId}
                        onSelectSubject={(subId) => {
                          setTrackerSubject(subId);
                          setTrackerDeepLinkChapterId(null);
                          pushHash(`#tracker/${subId}`);
                        }}
                        completedChapters={completedChapters}
                        chapterTasks={chapterTasks}
                        onToggleChapter={handleToggleChapter}
                        onToggleChapterTask={handleToggleChapterTask}
                        onToggleSubjectStage={handleToggleSubjectStage}
                        onMarkSubjectComplete={handleMarkSubjectComplete}
                        onResetSubject={handleResetSubject}
                        onEnterExamHallForSubject={handleEnterExamForSubject}
                        onOpenThreeLab={(subId) => openThreeLab(subId)}
                        onOpenInteractiveLab={handleOpenChapterSimulation}
                        onOpenSubjectLab={handleOpenSubjectLab}
                      />
                    </Suspense>
                  </ChunkErrorBoundary>
                </SkeletonReveal>
              </motion.div>
            )}

            {activeView === 'lab' && (
              <motion.div
                key="lab"
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.24, ease: APPLE_EASE}}
              >
                <SkeletonReveal
                  triggerKey={`lab-${labFilter}`}
                  skeleton={<LabHubSkeleton />}
                  delayMs={150}
                >
                  <ChunkErrorBoundary fallbackLabel="Interactive Lab">
                    <Suspense fallback={<LabHubSkeleton />}>
                      <LabHubSection
                        initialSubjectFilter={labFilter}
                        onNavigatePath={navigateByLabPath}
                        onOpenStudyNotes={handleOpenChapterInTracker}
                        onOpenThreeLab={(sceneId) => openThreeLab(sceneId)}
                      />
                    </Suspense>
                  </ChunkErrorBoundary>
                </SkeletonReveal>
              </motion.div>
            )}

            {activeView === 'simulation' && activeSimulation && (
              <motion.div
                key={`simulation-${activeSimulation.id}`}
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.24, ease: APPLE_EASE}}
              >
                <SkeletonReveal
                  triggerKey={`sim-${activeSimulation.id}`}
                  skeleton={<SimulationSkeleton />}
                  delayMs={150}
                >
                  <ChunkErrorBoundary fallbackLabel="Simulation">
                    <Suspense fallback={<SimulationSkeleton />}>
                      <LabWorkbench
                        spec={activeSimulation}
                        onNavigatePath={navigateByLabPath}
                        onOpenStudyNotes={handleOpenChapterInTracker}
                      />
                    </Suspense>
                  </ChunkErrorBoundary>
                </SkeletonReveal>
              </motion.div>
            )}

            {activeView === 'exam-hall' && (
              <motion.div
                key="exam-hall"
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.24, ease: APPLE_EASE}}
              >
                <SkeletonReveal
                  triggerKey={`exam-hall-${examTargetSubject}`}
                  skeleton={<ExamHallSkeleton />}
                  delayMs={160}
                >
                  <ChunkErrorBoundary fallbackLabel="Examination Hall">
                    <Suspense fallback={<ExamHallSkeleton />}>
                      <ExamHallSection
                        initialSubjectId={examTargetSubject}
                        bestScores={bestScores}
                        onSaveAttempt={handleSaveExamAttempt}
                        onOpenChapterInTracker={handleOpenChapterInTracker}
                      />
                    </Suspense>
                  </ChunkErrorBoundary>
                </SkeletonReveal>
              </motion.div>
            )}

            {activeView === 'hackers' && (
              <motion.div
                key="hackers"
                initial={{opacity: 0, y: 12}}
                animate={{opacity: 1, y: 0}}
                exit={{opacity: 0, y: -8}}
                transition={{duration: 0.24, ease: APPLE_EASE}}
              >
                <SkeletonReveal
                  triggerKey="hackers"
                  skeleton={<HackersSkeleton />}
                  delayMs={150}
                >
                  <ChunkErrorBoundary fallbackLabel="12th Hackers">
                    <Suspense fallback={<HackersSkeleton />}>
                      <HackersPlaylistSection
                        watchedLectures={watchedLectures}
                        chapterTasks={chapterTasks}
                        onToggleWatched={handleToggleWatched}
                        onSetChapterLectureDone={handleSetChapterLectureDone}
                      />
                    </Suspense>
                  </ChunkErrorBoundary>
                </SkeletonReveal>
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <footer className="border-t border-q12-border bg-q12-surface py-8 mt-12 transition-colors duration-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={`${import.meta.env.BASE_URL}src/assets/images/quadra_12_icon_1795347655892.jpg`}
                      alt="Quadra 12 emblem"
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 q12-control-radius object-cover border border-q12-border shrink-0"
                    />
                    <p
                      className="text-sm font-semibold text-q12-ink"
                      style={{fontFamily: 'var(--font-display)'}}
                    >
                      Quadra 12
                    </p>
                  </div>
                  <p className="mt-1.5 text-xs text-q12-muted">
                    Class 12 CBSE Syllabus Tracker · Interactive Lab · Examination Hall · 12th Hackers Playlist
                  </p>
                </div>
                {/* Help Desk, Disclaimers & Change Request Dock */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openHelpDesk('guide')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent transition-colors"
                  >
                    <HelpCircle
                      className="w-3.5 h-3.5 text-q12-accent"
                      aria-hidden="true"
                    />
                    <span>Help Desk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openHelpDesk('about')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:border-q12-accent transition-colors whitespace-nowrap"
                  >
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-q12-accent"
                      aria-hidden="true"
                    />
                    <span>About &amp; Disclaimers</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openHelpDesk('suggest')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium q12-control-radius bg-q12-btn text-q12-btn-ink hover:bg-q12-btn-hover transition-colors whitespace-nowrap"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Suggest Addition / Change</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-q12-secondary shrink-0">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className="hover:text-q12-ink transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Coming in 2027 Announcement Card */}
            <div className="my-4 q12-card-radius p-[14px_16px] bg-q12-subtle border border-q12-border flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 transition-colors">
              <span className="inline-flex items-center justify-center bg-q12-btn text-q12-btn-ink text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0 self-start sm:self-center">
                New Subjects in 2027
              </span>
              <p className="text-xs sm:text-[13px] text-q12-secondary leading-relaxed">
                Currently focused on 2026–27 Board Exams. English Core, Physical Education, Computer Science, Fine Arts &amp; more will be added right after exams!
              </p>
            </div>

            <div className="pt-4 border-t border-q12-border space-y-1.5 text-[11px] text-q12-muted">
              <p className="font-medium text-q12-ink">
                © 2026 Quadra 12 · <span className="font-semibold text-q12-accent">Creator: AriYan Pal (Keśava Dāsa)</span>
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setTermsModalOpen(true)}
                  className="font-mono text-[11px] text-q12-muted hover:text-q12-accent underline underline-offset-2 transition-colors cursor-pointer text-left"
                >
                  Terms &amp; Conditions · 2026
                </button>
                <a
                  href="https://github.com/Ariyanpal1008/Quadra12"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repository"
                  className="group inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-q12-ink hover:text-q12-accent transition-colors"
                >
                  <img
                    src={`${import.meta.env.BASE_URL}assets/aistudio/Octicons-mark-github_12794390.svg`}
                    alt="GitHub"
                    className="w-4 h-4 dark:invert shrink-0 transition-transform duration-200 group-hover:scale-110"
                    referrerPolicy="no-referrer"
                  />
                  <span className="font-bold underline underline-offset-2">GitHub</span>
                </a>
              </div>
            </div>
          </div>
        </footer>

        {helpDeskOpen && (
          <ChunkErrorBoundary fallbackLabel="Help Desk">
            <Suspense fallback={null}>
              <HelpDeskModal
                isOpen={helpDeskOpen}
                initialTab={helpDeskTab}
                onClose={() => setHelpDeskOpen(false)}
                onNavigateSection={handleHelpDeskNavigate}
              />
            </Suspense>
          </ChunkErrorBoundary>
        )}

        {achievementsModalOpen && (
          <ChunkErrorBoundary fallbackLabel="Achievements">
            <AchievementsModal
              isOpen={achievementsModalOpen}
              achievements={evaluatedAchievements}
              stats={achievementStats}
              onClose={() => setAchievementsModalOpen(false)}
              onNavigateTarget={handleAchievementAction}
              onOpenThreeLab={() => openThreeLab('trophy')}
            />
          </ChunkErrorBoundary>
        )}

        {termsModalOpen && (
          <ChunkErrorBoundary fallbackLabel="Terms">
            <Suspense fallback={null}>
              <TermsModal
                isOpen={termsModalOpen}
                onClose={() => setTermsModalOpen(false)}
              />
            </Suspense>
          </ChunkErrorBoundary>
        )}

        {settingsModalOpen && (
          <ChunkErrorBoundary fallbackLabel="Settings">
            <Suspense fallback={null}>
              <SettingsModal
                isOpen={settingsModalOpen}
                initialTab={settingsTab}
                initialReleaseInfo={availableUpdate}
                theme={theme}
                isMuted={isMuted}
                workspaceState={currentWorkspaceState}
                onClose={() => setSettingsModalOpen(false)}
                onToggleTheme={(nextTheme) => setTheme(nextTheme)}
                onToggleMute={() => {
                  const nextMuted = toggleSoundMuted();
                  setIsMuted(nextMuted);
                }}
                onApplySyncedState={applySyncedWorkspaceState}
                onResetSubject={handleResetSubject}
                onResetAllData={handleResetAllLocalData}
                onOpenThreeLab={(sceneId) => openThreeLab(sceneId)}
                onOpenTerms={() => setTermsModalOpen(true)}
              />
            </Suspense>
          </ChunkErrorBoundary>
        )}

        {threeLabOpen && (
          <ChunkErrorBoundary fallbackLabel="3D Models Studio">
            <Suspense fallback={null}>
              <ThreeLabModal
                isOpen={threeLabOpen}
                initialScene={threeLabScene}
                onClose={() => setThreeLabOpen(false)}
              />
            </Suspense>
          </ChunkErrorBoundary>
        )}

        <OfflineIndicator />

        {/* Cloud Sync QR Auto-Pair Notification Toast */}
        <AnimatePresence>
          {syncNoticeToast && (
            <motion.aside
              role="status"
              aria-live="polite"
              initial={{opacity: 0, y: 20, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 14, scale: 0.96}}
              transition={APPLE_SPRING}
              className="fixed bottom-4 left-4 z-50 w-[min(340px,calc(100vw-2rem))] q12-card-radius border border-q12-success bg-q12-success-soft text-q12-success p-3.5 shadow-lg flex items-center justify-between gap-3 text-xs font-medium"
            >
              <span>{syncNoticeToast}</span>
              <button
                type="button"
                onClick={() => setSyncNoticeToast(null)}
                aria-label="Dismiss sync notice"
                className="p-1 rounded hover:opacity-75"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Non-intrusive Live Achievement Unlock Toast */}
        <AnimatePresence>
          {recentUnlockToast && (
            <motion.aside
              role="status"
              aria-live="polite"
              initial={{opacity: 0, y: 20, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 14, scale: 0.96}}
              transition={APPLE_SPRING}
              className="fixed bottom-4 right-4 z-50 w-[min(360px,calc(100vw-2rem))] q12-card-radius border border-q12-border-strong bg-q12-surface p-4 shadow-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full border border-q12-amber-border bg-q12-amber-soft text-q12-amber flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-q12-accent">
                    Achievement Unlocked
                    {recentUnlockToast.extraCount > 0
                      ? ` · +${recentUnlockToast.extraCount} more`
                      : ''}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-q12-ink truncate">
                    {recentUnlockToast.title}
                  </p>
                  <p className="mt-0.5 text-xs text-q12-secondary line-clamp-2">
                    {recentUnlockToast.detail}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleOpenAchievementsModal}
                      className="text-xs font-medium text-q12-accent hover:underline whitespace-nowrap"
                    >
                      View Badges →
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecentUnlockToast(null)}
                      className="text-xs text-q12-muted hover:text-q12-ink whitespace-nowrap"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRecentUnlockToast(null)}
                  aria-label="Dismiss achievement notification"
                  className="text-q12-muted hover:text-q12-ink p-1 rounded-md shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>

        {/* Update Available Notification Toast */}
        <AnimatePresence>
          {showUpdateNotification && availableUpdate && !settingsModalOpen && (
            <motion.aside
              role="status"
              aria-live="polite"
              initial={{opacity: 0, y: 20, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 14, scale: 0.96}}
              transition={APPLE_SPRING}
              className="fixed bottom-4 left-4 z-50 w-[min(360px,calc(100vw-2rem))] q12-card-radius border border-q12-success bg-q12-surface p-4 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full border border-q12-success bg-q12-success-soft text-q12-success flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-q12-success font-semibold">
                    Update Available · {availableUpdate.tagName}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-q12-ink truncate">
                    {availableUpdate.releaseTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-q12-secondary">
                    Installed: v{availableUpdate.installed.versionName} → Latest: v{availableUpdate.latestVersion}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUpdateNotification(false);
                        openSettings('about');
                      }}
                      className="text-xs font-semibold text-q12-success hover:underline whitespace-nowrap"
                    >
                      View &amp; Download →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dismissUpdateBannerForSession(availableUpdate.latestVersion);
                        setShowUpdateNotification(false);
                      }}
                      className="text-xs text-q12-muted hover:text-q12-ink whitespace-nowrap"
                    >
                      Later
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    dismissUpdateBannerForSession(availableUpdate.latestVersion);
                    setShowUpdateNotification(false);
                  }}
                  aria-label="Dismiss update notification"
                  className="text-q12-muted hover:text-q12-ink p-1 rounded-md shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        {/* Service Worker Offline Update Ready Banner */}
        <AnimatePresence>
          {swWaitingReg && (
            <motion.aside
              role="status"
              aria-live="polite"
              initial={{opacity: 0, y: 20, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 14, scale: 0.96}}
              transition={APPLE_SPRING}
              className="fixed bottom-4 left-4 z-50 w-[min(360px,calc(100vw-2rem))] q12-card-radius border border-q12-accent bg-q12-surface p-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-q12-accent font-semibold">
                    Offline App Update Ready
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-q12-ink">
                    New Quadra 12 assets cached
                  </p>
                  <p className="mt-0.5 text-xs text-q12-secondary">
                    Reload now to switch to the updated offline build without losing progress.
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        swWaitingReg.waiting?.postMessage({type: 'SKIP_WAITING'});
                        setSwWaitingReg(null);
                        window.location.reload();
                      }}
                      className="px-3 py-1.5 q12-control-radius bg-q12-btn text-q12-btn-ink text-xs font-semibold hover:opacity-90"
                    >
                      Reload App
                    </button>
                    <button
                      type="button"
                      onClick={() => setSwWaitingReg(null)}
                      className="text-xs text-q12-muted hover:text-q12-ink"
                    >
                      Later
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSwWaitingReg(null)}
                  aria-label="Dismiss offline update prompt"
                  className="text-q12-muted hover:text-q12-ink p-1 rounded-md shrink-0"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
        {/* Android Double-Back Exit Toast */}
        <AnimatePresence>
          {exitPromptVisible && (
            <motion.aside
              role="status"
              aria-live="polite"
              initial={{opacity: 0, y: 16, scale: 0.96}}
              animate={{opacity: 1, y: 0, scale: 1}}
              exit={{opacity: 0, y: 12, scale: 0.96}}
              transition={APPLE_SPRING}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] q12-control-radius border border-q12-border bg-q12-btn text-q12-btn-ink px-4 py-2.5 shadow-xl text-xs font-medium whitespace-nowrap"
            >
              Press back again to exit
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
