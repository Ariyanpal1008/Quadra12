import {useEffect, useMemo, useRef, useState} from 'react';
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
  Check,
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
  getOrCreateLocalSyncCode,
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
import type {StudentAvatarId, StudentProfile} from './data/v3Types';
import {SubjectTrackerSection} from './components/SubjectTrackerSection';
import {ExamHallSection} from './components/ExamHallSection';
import {HackersPlaylistSection} from './components/HackersPlaylistSection';
import {
  HelpDeskModal,
  HelpDeskTab,
  NavSection,
} from './components/HelpDeskModal';
import {TermsModal} from './components/TermsModal';
import {SettingsModal, SettingsTab} from './components/SettingsModal';
import {ThreeLabModal, ThreeSceneId} from './components/ThreeLabModal';
import {OfflineIndicator} from './components/PWAInstallButton';
import {StudentAvatarBadge} from './components/AnimatedAvatars';
import {
  StudentOnboardingModal,
  StudentProfileMenu,
} from './components/StudentOnboardingModal';
import {triggerDustDisintegration} from './components/DustDisintegration';
import {
  ReleaseUpdateInfo,
  checkLatestGitHubRelease,
  dismissUpdateBannerForSession,
  isUpdateBannerDismissed,
} from './utils/appUpdater';
import {
  OnboardingMode,
  V3_STORAGE_KEYS,
  createStudentProfile,
  deleteStudentProfile,
  ensureV2ToV3SafeMigration,
  getActiveStudentProfile,
  getOnboardingMode,
  loadStudentProfiles,
  setActiveStudentProfileId,
  setOnboardingMode,
  updateStudentProfile,
} from './utils/v3Storage';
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
  ScrollHeadlineScrub,
  ScrollParallaxBackdrop,
  ScrollParallaxMedia,
  ScrollRevealBand,
  ScrollStaggerCard,
} from './components/FluidPrimitives';
import {LabHubSection} from './components/lab/LabHubSection';
import {LabWorkbench} from './components/lab/LabWorkbench';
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

type ActiveView = 'overview' | 'tracker' | 'lab' | 'simulation' | 'exam-hall' | 'hackers';

const VIEW_SPATIAL_INDEX: Record<ActiveView, number> = {
  overview: 0,
  tracker: 1,
  lab: 2,
  simulation: 2.5,
  'exam-hall': 3,
  hackers: 4,
};

const PAGE_SLIDE_VARIANTS = {
  enter: ({dir, reduced}: {dir: number; reduced: boolean}) =>
    reduced
      ? {opacity: 0}
      : {
          opacity: 0,
          x: dir >= 0 ? 44 : -44,
          scale: 0.988,
        },
  center: {
    opacity: 1,
    x: 0,
    scale: 1,
  },
  exit: ({dir, reduced}: {dir: number; reduced: boolean}) =>
    reduced
      ? {opacity: 0}
      : {
          opacity: 0,
          x: dir >= 0 ? -36 : 36,
          scale: 0.988,
        },
};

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
    if (cleanHash === 'overview' || cleanHash.startsWith('overview/')) {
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
  const colOneY = useTransform(smoothScroll, [0, 1], [14, -22]);
  const colTwoY = useTransform(smoothScroll, [0, 1], [-14, 22]);

  return (
    <div ref={containerRef} className="lg:col-span-5 grid grid-cols-2 gap-3.5">
      {SUBJECTS.map((subject, idx) => (
        <motion.button
          key={subject.id}
          type="button"
          onClick={() => onSelectSubject(subject.id)}
          initial={false}
          style={prefersReduced ? undefined : {y: idx % 2 === 0 ? colOneY : colTwoY}}
          whileHover={{y: -4, scale: 1.02}}
          whileTap={{scale: 0.97}}
          transition={{
            scale: APPLE_SPRING,
            y: APPLE_SPRING,
          }}
          className="text-left group overflow-hidden q12-card-radius border border-q12-border bg-q12-surface apple-surface will-change-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
        >
          <div className="overflow-hidden border-b border-q12-border bg-q12-subtle">
            <ResilientImage
              src={subject.imageUrl}
              alt={subject.imageAlt}
              fallbackTitle={subject.name}
              className="w-full h-22 sm:h-28 object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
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
  const [navDirection, setNavDirection] = useState<number>(1);
  const [routeSweepId, setRouteSweepId] = useState<number>(0);
  const activeViewRef = useRef<ActiveView>(initialRoute.view);
  const prefersReducedMotion = Boolean(useReducedMotion());

  const [trackerSubject, setTrackerSubject] = useState<SubjectId>(initialRoute.trackerSubject);
  const [labFilter, setLabFilter] = useState<SubjectId | 'all'>(initialRoute.labFilter);
  const [activeSimId, setActiveSimId] = useState<string | null>(initialRoute.simId);
  const [trackerDeepLinkChapterId, setTrackerDeepLinkChapterId] = useState<string | null>(null);
  const [examTargetSubject, setExamTargetSubject] = useState<SubjectId>('physics');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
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

  // Student Sign-In, Profile & Goal state (v4.0)
  const [profiles, setProfiles] = useState<StudentProfile[]>(() => loadStudentProfiles());
  const [activeProfile, setActiveProfile] = useState<StudentProfile>(() =>
    getActiveStudentProfile(),
  );
  const [onboardingMode, setOnboardingModeState] = useState<OnboardingMode | null>(() =>
    getOnboardingMode(),
  );
  const [onboardingModalOpen, setOnboardingModalOpen] = useState<boolean>(
    () => getOnboardingMode() === null,
  );
  const [onboardingIntent, setOnboardingIntent] = useState<'default' | 'add-new'>('default');
  const [isWebsiteCrashing, setIsWebsiteCrashing] = useState(false);
  const appShellRef = useRef<HTMLDivElement>(null);
  const isCrashingRef = useRef(false);

  useEffect(() => {
    activeViewRef.current = activeView;
  }, [activeView]);

  useEffect(() => {
    const syncProfilesFromStorage = () => {
      setProfiles(loadStudentProfiles());
      setActiveProfile(getActiveStudentProfile());
    };
    window.addEventListener('quadra12-profile-updated', syncProfilesFromStorage);
    return () =>
      window.removeEventListener('quadra12-profile-updated', syncProfilesFromStorage);
  }, []);

  const activeSimulation: SimulationSpec | undefined = useMemo(
    () => (activeSimId ? ALL_SIMULATIONS.find((s) => s.id === activeSimId) : undefined),
    [activeSimId],
  );

  useEffect(() => {
    ensureV2ToV3SafeMigration();
    const raf = window.requestAnimationFrame(() => {
      document.documentElement.classList.remove('is-deep-link');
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

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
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

  useEffect(() => {
    const isDark = theme === 'dark';
    document.documentElement.classList.toggle('dark', isDark);
    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isDark ? '#161412' : '#FAF8F3');
    }
    try {
      window.localStorage.setItem(STORAGE_THEME_KEY, theme);
    } catch {
      // Ignore storage quota errors
    }
  }, [theme]);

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
      studentName:
        onboardingMode === 'student' ? activeProfile.name : undefined,
      studentGoal:
        onboardingMode === 'student' ? activeProfile.goal : undefined,
    };
  }, [
    activeProfile.goal,
    activeProfile.name,
    bestScores,
    chapterTasks,
    completedChapters,
    dailyChapterLog,
    isMuted,
    onboardingMode,
    theme,
    watchedLectures,
  ]);

  const applyStudentIdentityFromRemote = (name?: string, goal?: string) => {
    const cleanName = name?.trim().slice(0, 48);
    const cleanGoal = goal?.trim().slice(0, 120);
    if (!cleanName && !cleanGoal) return;

    const current = getActiveStudentProfile();
    const updated =
      updateStudentProfile(current.id, {
        ...(cleanName ? {name: cleanName} : {}),
        ...(cleanGoal !== undefined ? {goal: cleanGoal} : {}),
      }) ?? createStudentProfile(cleanName || current.name, undefined, cleanGoal);

    setOnboardingMode('student');
    setOnboardingModeState('student');
    setProfiles(loadStudentProfiles());
    setActiveProfile(updated);
    window.dispatchEvent(new Event('quadra12-profile-updated'));
  };

  const applySyncedWorkspaceState = (nextState: SyncableWorkspaceState) => {
    setCompletedChapters(nextState.completedChapters);
    setChapterTasks(nextState.chapterTasks);
    setWatchedLectures(nextState.watchedLectures);
    setBestScores(nextState.bestScores);
    setDailyChapterLog(nextState.dailyChapterLog);
    setTheme(nextState.theme);
    setSoundMuted(nextState.soundMuted);
    setIsMuted(nextState.soundMuted);
    if (nextState.studentName || nextState.studentGoal) {
      applyStudentIdentityFromRemote(nextState.studentName, nextState.studentGoal);
    }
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

  const handleCompleteStudentSignIn = ({
    name,
    goal,
    avatarId,
  }: {
    name: string;
    goal: string;
    avatarId: StudentAvatarId;
  }) => {
    getOrCreateLocalSyncCode();
    let updatedProfile: StudentProfile;
    const current = getActiveStudentProfile();
    if (onboardingIntent === 'add-new') {
      updatedProfile = createStudentProfile(name, undefined, goal, avatarId);
    } else {
      updatedProfile =
        updateStudentProfile(current.id, {name, goal, avatarId}) ??
        createStudentProfile(name, undefined, goal, avatarId);
    }
    setOnboardingMode('student');
    setOnboardingModeState('student');
    setOnboardingModalOpen(false);
    setOnboardingIntent('default');
    setProfiles(loadStudentProfiles());
    setActiveProfile(updatedProfile);
    window.dispatchEvent(new Event('quadra12-profile-updated'));
  };

  const handleContinueAsGuest = () => {
    setOnboardingMode('guest');
    setOnboardingModeState('guest');
    setOnboardingModalOpen(false);
    setOnboardingIntent('default');
  };

  const handleRestoreFromSync = ({
    syncCode,
    state,
  }: {
    syncCode: string;
    state: SyncableWorkspaceState;
  }) => {
    applySyncedWorkspaceState(state);
    if (!state.studentName) {
      setOnboardingMode('student');
      setOnboardingModeState('student');
    }
    setOnboardingModalOpen(false);
    setOnboardingIntent('default');
    setSyncNoticeToast(`Signed in & synced from code ${formatSyncCodeDisplay(syncCode)}`);
  };

  const handleUpdateActiveProfile = ({
    name,
    goal,
    avatarId,
  }: {
    name: string;
    goal: string;
    avatarId: StudentAvatarId;
  }) => {
    const updated = updateStudentProfile(activeProfile.id, {name, goal, avatarId});
    if (updated) {
      setProfiles(loadStudentProfiles());
      setActiveProfile(updated);
      window.dispatchEvent(new Event('quadra12-profile-updated'));
    }
  };

  const handleSwitchProfile = (profileId: string) => {
    setActiveStudentProfileId(profileId);
    setOnboardingMode('student');
    setOnboardingModeState('student');
    setProfiles(loadStudentProfiles());
    setActiveProfile(getActiveStudentProfile());
    window.dispatchEvent(new Event('quadra12-profile-updated'));
  };

  const handleRemoveProfile = (profileId: string) => {
    deleteStudentProfile(profileId);
    setProfiles(loadStudentProfiles());
    setActiveProfile(getActiveStudentProfile());
    window.dispatchEvent(new Event('quadra12-profile-updated'));
  };

  const handleSignOut = () => {
    setOnboardingMode('guest');
    setOnboardingModeState('guest');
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
            setOnboardingModalOpen(false);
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
    if (isCrashingRef.current) return;
    isCrashingRef.current = true;

    void (async () => {
      try {
        playCheckSound(false);
        const target =
          appShellRef.current ??
          (typeof document !== 'undefined' ? document.body : null);

        await triggerDustDisintegration(target, {
          durationMs: 1020,
          direction: 'left-to-right',
          emberIntensity: 0.44,
          targetCells: 1750,
          waveStyle: 'dramatic',
          onCaptured: () => {
            // Instantaneously hide shell + close dialogs as GPU dust canvas takes over
            setIsWebsiteCrashing(true);
            setSettingsModalOpen(false);
            setMobileMenuOpen(false);
            setHelpDeskOpen(false);
            setAchievementsModalOpen(false);
            setTermsModalOpen(false);
            setThreeLabOpen(false);

            // Erase all local study data + return cleanly to fresh Welcome state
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
              Object.values(V3_STORAGE_KEYS).forEach((storageKey) => {
                if (storageKey !== V3_STORAGE_KEYS.v2BackupSnapshot) {
                  window.localStorage.removeItem(storageKey);
                }
              });
              window.dispatchEvent(new Event('pcmb-board-date-updated'));
              window.dispatchEvent(new Event('pcmb-player-prefs-updated'));
            } catch {
              // Ignore
            }

            ensureV2ToV3SafeMigration();
            setProfiles(loadStudentProfiles());
            setActiveProfile(getActiveStudentProfile());
            setOnboardingMode(null);
            setOnboardingModeState(null);
            setOnboardingIntent('default');
            setOnboardingModalOpen(false);
            window.dispatchEvent(new Event('quadra12-profile-updated'));

            if (typeof window !== 'undefined') {
              window.scrollTo({top: 0, behavior: 'auto'});
            }
            if (activeViewRef.current !== 'overview') {
              navigateTo('overview');
            }
          },
        });

        // Fade fresh clean workspace back in, then smoothly spring-open Welcome Sign-In
        setIsWebsiteCrashing(false);
        await new Promise<void>((resolve) => window.setTimeout(resolve, 140));
        setOnboardingIntent('default');
        setOnboardingModalOpen(true);
      } finally {
        isCrashingRef.current = false;
      }
    })();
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

  const applyViewDirection = (nextView: ActiveView) => {
    const prevIdx = VIEW_SPATIAL_INDEX[activeViewRef.current] ?? 0;
    const nextIdx = VIEW_SPATIAL_INDEX[nextView] ?? 0;
    if (prevIdx !== nextIdx) {
      setNavDirection(nextIdx > prevIdx ? 1 : -1);
      setRouteSweepId((c) => c + 1);
    } else if (activeViewRef.current !== nextView) {
      setRouteSweepId((c) => c + 1);
    }
  };

  const navigateByLabPath = (
    targetPath: string,
    options?: {preserveScroll?: boolean},
  ) => {
    const sim = getSimulationByPath(targetPath);
    const hub = getSubjectHubByPath(targetPath);
    let nextHash = '#lab';
    if (sim) {
      applyViewDirection('simulation');
      setActiveSimId(sim.id);
      setTrackerSubject(sim.subjectId);
      setLabFilter(sim.subjectId);
      setActiveView('simulation');
      nextHash = `#lab/${sim.id}`;
    } else if (hub) {
      applyViewDirection('lab');
      setActiveSimId(null);
      setLabFilter(hub.subjectId);
      setTrackerSubject(hub.subjectId);
      setActiveView('lab');
      nextHash = `#lab/${hub.subjectId}`;
    } else {
      applyViewDirection('lab');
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
    applyViewDirection(view);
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
      applyViewDirection(next.view);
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
    applyViewDirection('tracker');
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
    {id: 'overview', label: 'Overview'},
    {id: 'tracker', label: 'Subject Tracker'},
    {id: 'lab', label: 'Interactive Lab'},
    {id: 'exam-hall', label: 'Examination Hall'},
    {id: 'hackers', label: '12th Hackers'},
  ];

  const isDark = theme === 'dark';

  return (
    <MotionConfig reducedMotion="user">
      <div
        ref={appShellRef}
        className={`min-h-dvh flex flex-col bg-q12-canvas text-q12-ink apple-hydrate-root ${
          isWebsiteCrashing
            ? 'opacity-0 pointer-events-none select-none'
            : 'opacity-100 transition-opacity duration-500'
        }`}
      >
        <header className="sticky top-0 z-40 apple-glass-bar transition-colors duration-300">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
            {/* Zone 1: Brand icon + wordmark */}
            <motion.button
              type="button"
              whileHover={{scale: 1.03}}
              whileTap={{scale: 0.96}}
              transition={APPLE_SPRING}
              onClick={() => navigateTo('overview')}
              className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-q12-ink whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-q12-accent"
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
              className="hidden md:flex items-center gap-5 lg:gap-6 text-sm font-medium"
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
                    className={`relative py-2 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-q12-accent ${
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

              {/* Zone 3: Student Profile + Theme Switch + Sound + Settings + Primary Action */}
            <div className="flex items-center gap-2 shrink-0">
              <StudentProfileMenu
                isGuest={onboardingMode !== 'student'}
                activeProfile={activeProfile}
                profiles={profiles}
                workspaceState={currentWorkspaceState}
                onOpenSignIn={() => {
                  setOnboardingIntent('default');
                  setOnboardingModalOpen(true);
                }}
                onOpenAddStudent={() => {
                  setOnboardingIntent('add-new');
                  setOnboardingModalOpen(true);
                }}
                onUpdateActiveProfile={handleUpdateActiveProfile}
                onSwitchProfile={handleSwitchProfile}
                onRemoveProfile={handleRemoveProfile}
                onSignOut={handleSignOut}
              />

              <motion.button
                type="button"
                role="switch"
                aria-checked={isDark}
                aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                title={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
                whileHover={{y: -1}}
                whileTap={{scale: 0.95}}
                transition={{duration: 0.15}}
                onClick={() => {
                  const nextTheme = theme === 'dark' ? 'light' : 'dark';
                  playThemeSwitchSound(nextTheme === 'dark');
                  setTheme(nextTheme);
                }}
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:bg-q12-elevated transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
              >
                {isDark ? (
                  <>
                    <Sun className="w-4 h-4 text-q12-amber" aria-hidden="true" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-q12-secondary" aria-hidden="true" />
                    <span className="hidden sm:inline">Dark</span>
                  </>
                )}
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

              {/* Official Settings Trigger (Desktop + Tablet) */}
              <motion.button
                type="button"
                aria-label="Settings"
                title="Settings"
                whileHover={{y: -1}}
                whileTap={{scale: 0.95}}
                transition={{duration: 0.15}}
                onClick={() => openSettings('sync')}
                className="hidden md:inline-flex items-center justify-center w-9 h-9 q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:bg-q12-elevated transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
              >
                <Settings className="w-4 h-4 text-q12-secondary" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{y: -1}}
                whileTap={{scale: 0.97}}
                transition={{duration: 0.15}}
                onClick={() => navigateTo('exam-hall')}
                className="hidden lg:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
              >
                Enter Exam Hall
              </motion.button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-glass-menu"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                className="md:hidden inline-flex items-center justify-center w-10 h-10 q12-control-radius border border-q12-border bg-q12-surface text-q12-ink"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Live Scroll Progress Bar + Terracotta Route Sweep */}
          <div className="relative h-[2px] w-full overflow-hidden">
            <motion.div
              aria-hidden="true"
              style={{scaleX: scrollScaleX}}
              className="h-full w-full origin-left bg-q12-accent"
            />
            {routeSweepId > 0 && !prefersReducedMotion && (
              <motion.div
                key={`route-sweep-${routeSweepId}`}
                aria-hidden="true"
                initial={{scaleX: 0, opacity: 0.95}}
                animate={{scaleX: 1, opacity: 0}}
                transition={{duration: 0.42, ease: APPLE_EASE}}
                className={`absolute inset-0 bg-q12-accent ${
                  navDirection >= 0 ? 'origin-left' : 'origin-right'
                }`}
              />
            )}
          </div>

          {/* Floating Apple Frosted-Glass Mobile Menu */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                key="mobile-glass-menu"
                id="mobile-glass-menu"
                role="dialog"
                aria-label="Mobile Navigation"
                initial={{opacity: 0, y: -8, scale: 0.97}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -6, scale: 0.97}}
                transition={{duration: 0.2, ease: [0.22, 1, 0.36, 1]}}
                className="md:hidden absolute left-3 right-3 top-[calc(100%+8px)] z-50 q12-card-radius border border-q12-border apple-glass-menu p-2.5 space-y-1 origin-top"
              >
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius transition-colors ${
                      activeView === item.id
                        ? 'bg-q12-accent-soft text-q12-accent'
                        : 'text-q12-ink hover:bg-q12-subtle'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-2 mt-1.5 border-t border-q12-border space-y-1">
                  <button
                    type="button"
                    onClick={() => openSettings('sync')}
                    className="w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius text-q12-ink hover:bg-q12-subtle transition-colors flex items-center gap-2.5"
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
                    className="w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius text-q12-ink hover:bg-q12-subtle transition-colors flex items-center gap-2.5"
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
                    className="w-full text-left px-3.5 py-2.5 text-sm font-medium q12-control-radius text-q12-secondary hover:bg-q12-subtle transition-colors flex items-center gap-2.5"
                  >
                    <HelpCircle className="w-4 h-4 text-q12-accent" aria-hidden="true" />
                    <span>Help Desk</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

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
              className="md:hidden fixed inset-0 top-16 z-30 bg-q12-canvas/55 backdrop-blur-[6px]"
            />
          )}
        </AnimatePresence>

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-10 lg:py-12 apple-hydrate-main overflow-x-hidden">
          <AnimatePresence
            mode="wait"
            initial={false}
            custom={{dir: navDirection, reduced: prefersReducedMotion}}
          >
            {activeView === 'overview' && (
              <motion.div
                key="overview"
                custom={{dir: navDirection, reduced: prefersReducedMotion}}
                variants={PAGE_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{duration: 0.3, ease: APPLE_EASE}}
                className="space-y-10 sm:space-y-14 will-change-transform"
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
                        <div className="flex items-start gap-3 text-xs font-medium tracking-[0.1em] sm:tracking-[0.14em] leading-snug text-q12-accent">
                          <span
                            className="w-6 h-px mt-[0.55em] bg-q12-accent shrink-0"
                            aria-hidden="true"
                          />
                          <span>Quadra 12 · CBSE Class 12 PCMB · Created by AriYan Pal (Keśava Dāsa)</span>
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

                        <AnimatePresence initial={false} mode="wait">
                          {onboardingMode === 'student' && (
                            <motion.div
                              key={`welcome-banner-${activeProfile.id}-${activeProfile.name}-${activeProfile.goal || ''}`}
                              initial={{opacity: 0, height: 0, y: -6, filter: 'blur(4px)'}}
                              animate={{opacity: 1, height: 'auto', y: 0, filter: 'blur(0px)'}}
                              exit={{opacity: 0, height: 0, y: -6, filter: 'blur(4px)'}}
                              transition={{duration: 0.36, ease: APPLE_EASE}}
                              className="overflow-hidden"
                            >
                              <div className="mt-4 p-3 q12-control-radius border border-q12-accent/30 bg-q12-accent-soft/65 flex flex-wrap items-center justify-between gap-2.5">
                                <div className="flex items-center gap-2.5 text-xs text-q12-ink min-w-0">
                                  <StudentAvatarBadge
                                    avatarId={activeProfile.avatarId}
                                    seed={activeProfile.name}
                                    size="sm"
                                  />
                                  <span className="truncate">
                                    Welcome back,{' '}
                                    <strong className="font-semibold">{activeProfile.name}</strong>
                                    {activeProfile.goal ? (
                                      <span className="text-q12-secondary">
                                        {' '}
                                        · Goal:{' '}
                                        <span className="font-semibold text-q12-accent">
                                          {activeProfile.goal}
                                        </span>
                                      </span>
                                    ) : null}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => {
                                    const g = (activeProfile.goal || '').toLowerCase();
                                    if (g.includes('neet') || g.includes('medical') || g.includes('bio')) {
                                      navigateTo('tracker', 'biology');
                                    } else if (g.includes('jee') || g.includes('eng')) {
                                      setExamTargetSubject('physics');
                                      navigateTo('exam-hall');
                                    } else if (g.includes('cuet')) {
                                      navigateTo('exam-hall');
                                    } else {
                                      navigateTo('tracker');
                                    }
                                  }}
                                  className="text-[11px] font-semibold text-q12-accent hover:underline whitespace-nowrap shrink-0"
                                >
                                  {(() => {
                                    const g = (activeProfile.goal || '').toLowerCase();
                                    if (g.includes('neet') || g.includes('medical') || g.includes('bio')) {
                                      return 'Focus: Biology NCERT →';
                                    }
                                    if (g.includes('jee') || g.includes('eng')) {
                                      return 'Focus: Physics & Maths OMR →';
                                    }
                                    if (g.includes('cuet')) {
                                      return 'Focus: 720-Q MCQ Sprint →';
                                    }
                                    return 'Focus: Board Pace →';
                                  })()}
                                </button>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>

                        <div className="mt-4 pt-4 sm:mt-6 sm:pt-6 border-t border-q12-border">
                          <p className="text-[15px] sm:text-base leading-relaxed text-q12-secondary max-w-[58ch]">
                            Track every NCERT chapter across Physics, Chemistry, Biology,
                            and Mathematics with 4 Study Libraries, attempt human-approved
                            OMR papers &amp; 720 practice questions inside the Examination
                            Hall, and revise with the 12th Hackers one-shot series.
                          </p>
                        </div>
                      </div>

                      <div className="mt-5 sm:mt-8 flex flex-wrap items-center gap-3.5 sm:gap-4">
                        <motion.button
                          type="button"
                          whileHover={{y: -2, scale: 1.015}}
                          whileTap={{scale: 0.965}}
                          transition={APPLE_SPRING}
                          onClick={() => navigateTo('tracker')}
                          className="inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap shrink-0 shadow-xs"
                        >
                          <span>Open Subject Tracker</span>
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
                  <div className="relative z-10 mt-10 pt-8 border-t border-q12-border grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <p className="text-xs text-q12-muted">Overall Syllabus</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={overallProgress} suffix="%" />
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted font-mono tabular-nums">
                        <AnimatedNumber value={doneChapters} />/{totalChapters} chapters
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-q12-muted">Subjects Completed</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={completedSubjects} /> / 4
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted">
                        Auto-completed at 100%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-q12-muted">Exam Hall Papers</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={papersAttempted} /> / 4
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted">
                        Published OMR &amp; A4 PDFs
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-q12-muted">12th Hackers Watched</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-q12-ink font-mono tabular-nums">
                        <AnimatedNumber value={watchedLecturesCount} /> / {totalPlaylistVideos}
                      </p>
                      <p className="mt-0.5 text-xs text-q12-muted">
                        Auto-synced with Lecture done
                      </p>
                    </div>
                  </div>
                </section>

                {/* Live StandBy–Inspired Board Exam Countdown Clock */}
                <ScrollRevealBand>
                  <BoardCountdownClock
                    remainingChapters={totalChapters - doneChapters}
                    totalChapters={totalChapters}
                    onOpenTracker={() => navigateTo('tracker')}
                    onOpenExamHall={() => navigateTo('exam-hall')}
                  />
                </ScrollRevealBand>

                {/* Subject Progress Grid — Selected Subjects Catalogue */}
                <section aria-labelledby="overview-subjects-heading" className="space-y-6">
                  <ScrollHeadlineScrub className="pb-5 border-b border-q12-border flex flex-wrap items-end justify-between gap-4">
                    <div>
                      <p className="text-xs font-medium tracking-[0.14em] text-q12-accent">
                        A Closer Look
                      </p>
                      <h2
                        id="overview-subjects-heading"
                        className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink"
                      >
                        Subject progress by section
                      </h2>
                      <p className="mt-1 text-sm text-q12-secondary">
                        Complete every chapter in a subject to mark that section Completed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('tracker')}
                      className="text-sm font-medium text-q12-accent hover:underline whitespace-nowrap"
                    >
                      Manage all chapters →
                    </button>
                  </ScrollHeadlineScrub>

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
                        <motion.article
                          key={subject.id}
                          initial={{opacity: 0, y: 28, scale: 0.97}}
                          whileInView={{opacity: 1, y: 0, scale: 1}}
                          viewport={{once: true, amount: 0.08}}
                          whileHover={{y: -4}}
                          transition={{
                            duration: 0.5,
                            delay: idx * 0.06,
                            ease: APPLE_EASE,
                            y: APPLE_SPRING,
                          }}
                          className="group bg-q12-surface border border-q12-border q12-card-radius overflow-hidden flex flex-col justify-between apple-surface will-change-transform"
                        >
                          <div>
                            <ScrollParallaxMedia className="aspect-[16/9] border-b border-q12-border bg-q12-subtle">
                              <ResilientImage
                                src={subject.imageUrl}
                                alt={subject.imageAlt}
                                fallbackTitle={subject.name}
                                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                              />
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
                                <AnimatePresence mode="popLayout" initial={false}>
                                  {isCompleted ? (
                                    <motion.span
                                      key={`${subject.id}-ov-done`}
                                      initial={{opacity: 0, scale: 0.85, filter: 'blur(2px)'}}
                                      animate={{opacity: 1, scale: 1, filter: 'blur(0px)'}}
                                      exit={{opacity: 0, scale: 0.85, filter: 'blur(2px)'}}
                                      transition={{duration: 0.24, ease: APPLE_EASE}}
                                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-q12-success"
                                    >
                                      <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                      <span>Completed</span>
                                    </motion.span>
                                  ) : (
                                    <motion.span
                                      key={`${subject.id}-ov-pct`}
                                      initial={{opacity: 0, scale: 0.85, filter: 'blur(2px)'}}
                                      animate={{opacity: 1, scale: 1, filter: 'blur(0px)'}}
                                      exit={{opacity: 0, scale: 0.85, filter: 'blur(2px)'}}
                                      transition={{duration: 0.24, ease: APPLE_EASE}}
                                      className="text-xs font-mono font-semibold text-q12-accent tabular-nums"
                                    >
                                      <AnimatedNumber value={pct} suffix="%" />
                                    </motion.span>
                                  )}
                                </AnimatePresence>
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

                              {/* 4 Subject Study Boxes: Lecture, Practice, NCERT, PYQ */}
                              <div className="mt-4 grid grid-cols-2 gap-2">
                                {STUDY_STAGES.map((stage) => {
                                  const stageDone = subject.chapters.filter((ch) =>
                                    Boolean(chapterTasks[ch.id]?.[stage.key]),
                                  ).length;
                                  const allStageDone = total > 0 && stageDone === total;
                                  const partialStageDone =
                                    stageDone > 0 && stageDone < total;

                                  return (
                                    <motion.button
                                      key={stage.key}
                                      type="button"
                                      role="checkbox"
                                      aria-checked={allStageDone}
                                      whileTap={{scale: 0.95}}
                                      transition={APPLE_SPRING}
                                      onClick={() =>
                                        handleToggleSubjectStage(subject.id, stage.key)
                                      }
                                      className={`flex items-center justify-between gap-2 px-2.5 py-2 q12-control-radius border text-left transition-all duration-300 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent ${
                                        allStageDone
                                          ? 'bg-q12-success-soft border-q12-success text-q12-success'
                                          : 'bg-q12-subtle border-q12-border text-q12-ink hover:border-q12-border-strong'
                                      }`}
                                    >
                                      <span className="flex items-center gap-2 min-w-0">
                                        <span
                                          aria-hidden="true"
                                          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-all duration-300 ${
                                            allStageDone
                                              ? 'bg-q12-success border-q12-success text-white'
                                              : partialStageDone
                                                ? 'border-q12-accent bg-q12-accent-soft'
                                                : 'border-q12-border-strong bg-q12-surface'
                                          }`}
                                        >
                                          <AnimatePresence mode="popLayout" initial={false}>
                                            {allStageDone ? (
                                              <motion.span
                                                key="ov-check"
                                                initial={{scale: 0.4, opacity: 0}}
                                                animate={{scale: 1, opacity: 1}}
                                                exit={{scale: 0.4, opacity: 0}}
                                                transition={APPLE_SPRING}
                                                className="inline-flex"
                                              >
                                                <Check className="w-3 h-3 stroke-[2.5]" />
                                              </motion.span>
                                            ) : partialStageDone ? (
                                              <motion.span
                                                key="ov-part"
                                                initial={{scaleX: 0.2, opacity: 0}}
                                                animate={{scaleX: 1, opacity: 1}}
                                                exit={{scaleX: 0.2, opacity: 0}}
                                                transition={{duration: 0.18, ease: APPLE_EASE}}
                                                className="w-2 h-0.5 bg-q12-accent rounded-xs"
                                              />
                                            ) : null}
                                          </AnimatePresence>
                                        </span>
                                        <span className="text-xs font-medium truncate">
                                          {stage.doneLabel}
                                        </span>
                                      </span>
                                      <span className="text-[11px] font-mono tabular-nums text-q12-muted shrink-0">
                                        {stageDone}/{total}
                                      </span>
                                    </motion.button>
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
                                className="px-3 py-1.5 text-xs font-medium text-q12-ink bg-q12-surface border border-q12-border hover:bg-q12-elevated q12-control-radius whitespace-nowrap"
                              >
                                Update Chapters
                              </motion.button>
                              <motion.button
                                type="button"
                                whileTap={{scale: 0.96}}
                                onClick={() => handleEnterExamForSubject(subject.id)}
                                className="px-3 py-1.5 text-xs font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius whitespace-nowrap"
                              >
                                Exam Hall
                              </motion.button>
                            </div>
                          </div>
                        </motion.article>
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
                      <ScrollHeadlineScrub>
                        <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-q12-success">
                          <span className="w-5 h-px bg-q12-success shrink-0" aria-hidden="true" />
                          <span>50 NCERT Chapters · Live Visual Simulations &amp; Equations</span>
                        </div>
                        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-q12-ink">
                          Interactive PCMB{' '}
                          <em className="italic font-medium text-q12-accent">
                            Virtual Lab.
                          </em>
                        </h2>
                        <p className="mt-2 text-sm text-q12-secondary max-w-[65ch]">
                          Experiment directly with Faraday&apos;s Law, Young&apos;s Interference, Daniell Cells, Crystal Field Splitting, PCR Gel Electrophoresis, Punnett Squares, and 3D Calculus &amp; Vectors — 100% offline.
                        </p>
                      </ScrollHeadlineScrub>

                      <a
                        href={buildPublicHref(LAB_HUB_PATH)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateByLabPath(LAB_HUB_PATH);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
                      >
                        <FlaskConical className="w-4 h-4" aria-hidden="true" />
                        <span>Open Interactive Lab (50)</span>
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
                                {hub.chapterCount} Simulations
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
                  <section className="relative overflow-hidden bg-q12-banner-bg text-q12-banner-ink border border-q12-banner-border q12-card-radius p-8 sm:p-10 lg:p-12 apple-surface">
                    <ScrollParallaxBackdrop
                      strength={1.35}
                      className="apple-ambient-orb pointer-events-none absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(212,120,94,0.18)_0%,transparent_70%)]"
                    />
                    <div className="relative z-10 max-w-2xl">
                      <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-q12-banner-muted">
                        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                          <span className="live-beacon-ring absolute inline-flex h-full w-full rounded-full bg-q12-banner-accent" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-q12-banner-accent" />
                        </span>
                        <span>Verified PCMB OMR · 720-Q Practice &amp; SQP Archive</span>
                      </div>

                      <ScrollHeadlineScrub>
                        <h2
                          className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-q12-banner-ink leading-[1.1]"
                          style={{textWrap: 'balance'}}
                        >
                          Inside the{' '}
                          <em className="italic font-medium text-q12-banner-accent">
                            Examination Hall.
                          </em>
                        </h2>
                      </ScrollHeadlineScrub>

                      <div className="mt-6 pt-6 border-t border-q12-banner-border">
                        <p className="text-sm sm:text-base text-q12-banner-muted leading-relaxed">
                          Attempt human-approved Competitive (+4/−1) and Board Sprint (+1/0) OMR Main
                          Sheets, drill 720 verified PCMB questions in Practice Mode, or browse
                          the read-only 2026–27 CBSE SQP Archive — with Practice Sheets, Study
                          Libraries, SVG Diagrams, and local A4 PDFs unlocked at any score.
                        </p>
                      </div>

                      <div className="mt-8 flex flex-wrap items-center gap-4">
                        <motion.button
                          type="button"
                          whileHover={{y: -2, scale: 1.015}}
                          whileTap={{scale: 0.965}}
                          transition={APPLE_SPRING}
                          onClick={() => navigateTo('exam-hall')}
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-q12-banner-btn-ink bg-q12-banner-btn hover:bg-q12-banner-btn-hover q12-control-radius transition-colors whitespace-nowrap"
                        >
                          <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                          <span>Open Examination Hall</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </section>
                </ScrollRevealBand>

                {/* Closing Editorial Callout Band — 12th Hackers Playlist */}
                <ScrollRevealBand>
                  <section className="relative overflow-hidden bg-q12-surface border border-q12-border q12-card-radius p-8 sm:p-10 lg:p-12 apple-surface">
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
                        <span>Official YouTube Series · PCMB</span>
                      </div>

                      <ScrollHeadlineScrub>
                        <h2
                          className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-q12-ink leading-[1.1]"
                          style={{textWrap: 'balance'}}
                        >
                          Ready for{' '}
                          <em className="italic font-medium text-q12-accent">
                            one-shot
                          </em>{' '}
                          revision?
                        </h2>
                      </ScrollHeadlineScrub>

                      <p className="mt-4 text-sm sm:text-base text-q12-secondary leading-relaxed">
                        Stream the official 12th Hackers playlists for Physics, Chemistry,
                        Biology, and Mathematics with chapter formulas, timestamps, and
                        completion tracking.
                      </p>

                      <div className="mt-7">
                        <motion.button
                          type="button"
                          whileHover={{y: -2, scale: 1.015}}
                          whileTap={{scale: 0.965}}
                          transition={APPLE_SPRING}
                          onClick={() => navigateTo('hackers')}
                          className="w-full sm:w-auto min-w-[260px] inline-flex items-center justify-between gap-4 px-5 py-3 text-sm font-medium text-q12-btn-ink bg-q12-btn hover:bg-q12-btn-hover q12-control-radius transition-colors whitespace-nowrap"
                        >
                          <span className="inline-flex items-center gap-2">
                            <Play className="w-4 h-4" aria-hidden="true" />
                            <span>Open 12th Hackers Playlist</span>
                          </span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </section>
                </ScrollRevealBand>
              </motion.div>
            )}

            {activeView === 'tracker' && (
              <motion.div
                key="tracker"
                custom={{dir: navDirection, reduced: prefersReducedMotion}}
                variants={PAGE_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{duration: 0.28, ease: APPLE_EASE}}
                className="will-change-transform"
              >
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
              </motion.div>
            )}

            {activeView === 'lab' && (
              <motion.div
                key="lab"
                custom={{dir: navDirection, reduced: prefersReducedMotion}}
                variants={PAGE_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{duration: 0.28, ease: APPLE_EASE}}
                className="will-change-transform"
              >
                <LabHubSection
                  initialSubjectFilter={labFilter}
                  onNavigatePath={navigateByLabPath}
                  onOpenStudyNotes={handleOpenChapterInTracker}
                  onOpenThreeLab={(sceneId) => openThreeLab(sceneId)}
                />
              </motion.div>
            )}

            {activeView === 'simulation' && activeSimulation && (
              <motion.div
                key={`simulation-${activeSimulation.id}`}
                custom={{dir: navDirection, reduced: prefersReducedMotion}}
                variants={PAGE_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{duration: 0.28, ease: APPLE_EASE}}
                className="will-change-transform"
              >
                <LabWorkbench
                  spec={activeSimulation}
                  onNavigatePath={navigateByLabPath}
                  onOpenStudyNotes={handleOpenChapterInTracker}
                />
              </motion.div>
            )}

            {activeView === 'exam-hall' && (
              <motion.div
                key="exam-hall"
                custom={{dir: navDirection, reduced: prefersReducedMotion}}
                variants={PAGE_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{duration: 0.28, ease: APPLE_EASE}}
                className="will-change-transform"
              >
                <ExamHallSection
                  initialSubjectId={examTargetSubject}
                  bestScores={bestScores}
                  onSaveAttempt={handleSaveExamAttempt}
                  onOpenChapterInTracker={handleOpenChapterInTracker}
                />
              </motion.div>
            )}

            {activeView === 'hackers' && (
              <motion.div
                key="hackers"
                custom={{dir: navDirection, reduced: prefersReducedMotion}}
                variants={PAGE_SLIDE_VARIANTS}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{duration: 0.28, ease: APPLE_EASE}}
                className="will-change-transform"
              >
                <HackersPlaylistSection
                  watchedLectures={watchedLectures}
                  chapterTasks={chapterTasks}
                  onToggleWatched={handleToggleWatched}
                  onSetChapterLectureDone={handleSetChapterLectureDone}
                />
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

        <HelpDeskModal
          isOpen={helpDeskOpen}
          initialTab={helpDeskTab}
          onClose={() => setHelpDeskOpen(false)}
          onNavigateSection={handleHelpDeskNavigate}
        />

        <AchievementsModal
          isOpen={achievementsModalOpen}
          achievements={evaluatedAchievements}
          stats={achievementStats}
          onClose={() => setAchievementsModalOpen(false)}
          onNavigateTarget={handleAchievementAction}
          onOpenThreeLab={() => openThreeLab('trophy')}
        />

        <TermsModal
          isOpen={termsModalOpen}
          onClose={() => setTermsModalOpen(false)}
        />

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

        <ThreeLabModal
          isOpen={threeLabOpen}
          initialScene={threeLabScene}
          onClose={() => setThreeLabOpen(false)}
        />

        <StudentOnboardingModal
          isOpen={onboardingModalOpen}
          canDismiss={onboardingMode !== null || onboardingIntent === 'add-new'}
          initialName={
            onboardingIntent === 'add-new' ||
            activeProfile.name === 'Primary Student'
              ? ''
              : activeProfile.name
          }
          initialGoal={onboardingIntent === 'add-new' ? '' : activeProfile.goal || ''}
          initialAvatarId={
            onboardingIntent === 'add-new' ? 'atom' : activeProfile.avatarId
          }
          onClose={() => {
            setOnboardingModalOpen(false);
            setOnboardingIntent('default');
          }}
          onCompleteStudent={handleCompleteStudentSignIn}
          onContinueAsGuest={handleContinueAsGuest}
          onRestoreFromSync={handleRestoreFromSync}
        />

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
