import {useEffect, useMemo, useRef, useState} from 'react';
import {
  AnimatePresence,
  MotionConfig,
  motion,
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
import {
  ReleaseUpdateInfo,
  checkLatestGitHubRelease,
  dismissUpdateBannerForSession,
  isUpdateBannerDismissed,
} from './utils/appUpdater';
import {ensureV2ToV3SafeMigration} from './utils/v3Storage';
import {APP_VERSION} from './constants/version';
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
  ScrollRevealBand,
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
  const containerRef = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: containerRef,
    offset: ['start end', 'end start'],
  });
  const smoothScroll = useSpring(scrollYProgress, {
    stiffness: 140,
    damping: 24,
    restDelta: 0.001,
  });
  const colOneY = useTransform(smoothScroll, [0, 1], [0, -10]);
  const colTwoY = useTransform(smoothScroll, [0, 1], [0, 10]);

  return (
    <div ref={containerRef} className="lg:col-span-5 grid grid-cols-2 gap-3.5">
      {SUBJECTS.map((subject, idx) => (
        <motion.button
          key={subject.id}
          type="button"
          onClick={() => onSelectSubject(subject.id)}
          initial={false}
          style={{y: idx % 2 === 0 ? colOneY : colTwoY}}
          whileHover={{y: -4, scale: 1.02}}
          whileTap={{scale: 0.97}}
          transition={{
            scale: APPLE_SPRING,
            y: APPLE_SPRING,
          }}
          className="text-left group overflow-hidden rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] apple-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33]"
        >
          <div className="overflow-hidden border-b border-[#DDD6C7] dark:border-[#332E28]">
            <ResilientImage
              src={subject.imageUrl}
              alt={subject.imageAlt}
              fallbackTitle={subject.name}
              className="w-full h-22 sm:h-28 object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.06]"
            />
          </div>
          <div className="px-3 py-2 flex items-center justify-between gap-2">
            <span
              className="text-xs font-semibold text-[#1E1B18] dark:text-[#F5F2EB] truncate"
              style={{fontFamily: 'var(--font-display)'}}
            >
              {subject.name}
            </span>
            <span className="text-[11px] font-mono tabular-nums text-[#787066] dark:text-[#9C9387]">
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
    {id: 'overview', label: 'Overview'},
    {id: 'tracker', label: 'Subject Tracker'},
    {id: 'lab', label: 'Interactive Lab'},
    {id: 'exam-hall', label: 'Examination Hall'},
    {id: 'hackers', label: '12th Hackers'},
  ];

  const isDark = theme === 'dark';

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh flex flex-col bg-[#F5F2EB] dark:bg-[#161412] text-[#1E1B18] dark:text-[#F5F2EB] transition-colors duration-200 apple-hydrate-root">
        <header className="sticky top-0 z-40 bg-[#FAF8F3] dark:bg-[#161412] supports-[backdrop-filter]:bg-[#FAF8F3]/96 dark:supports-[backdrop-filter]:bg-[#161412]/96 apple-glass-bar border-b border-[#DDD6C7] dark:border-[#332E28] transition-colors duration-300">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-3 sm:gap-6">
            {/* Zone 1: Brand icon + wordmark */}
            <motion.button
              type="button"
              whileHover={{scale: 1.03}}
              whileTap={{scale: 0.96}}
              transition={APPLE_SPRING}
              onClick={() => navigateTo('overview')}
              className="inline-flex items-center gap-2.5 text-lg font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A64B33]"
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
                className="w-8 h-8 rounded-lg object-cover border border-[#DDD6C7] dark:border-[#332E28] shrink-0 shadow-xs"
              />
              <span>Quadra 12</span>
              <span className="hidden sm:inline-block text-[11px] font-mono font-normal text-[#787066] dark:text-[#9C9387]">
                v{APP_VERSION}
              </span>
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
                    className={`relative py-2 transition-colors duration-200 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#A64B33] ${
                      isCurrent
                        ? 'text-[#A64B33] dark:text-[#D4785E]'
                        : 'text-[#575048] dark:text-[#CBC3B6] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB]'
                    }`}
                  >
                    {item.label}
                    {isCurrent && (
                      <motion.span
                        layoutId="primary-nav-indicator"
                        transition={APPLE_SPRING}
                        className="absolute inset-x-0 bottom-0 h-[2px] rounded-full bg-[#A64B33] dark:bg-[#D4785E]"
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Zone 3: Theme Switch + Primary Action */}
            <div className="flex items-center gap-2.5 shrink-0">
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
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:bg-[#ECE6D9] dark:hover:bg-[#332E28] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33]"
              >
                {isDark ? (
                  <>
                    <Sun className="w-4 h-4 text-[#E6B17A]" aria-hidden="true" />
                    <span className="hidden sm:inline">Light</span>
                  </>
                ) : (
                  <>
                    <Moon className="w-4 h-4 text-[#575048]" aria-hidden="true" />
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
                className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:bg-[#ECE6D9] dark:hover:bg-[#332E28] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33]"
              >
                {isMuted ? (
                  <>
                    <VolumeX className="w-4 h-4 text-[#787066] dark:text-[#9C9387]" aria-hidden="true" />
                    <span className="sr-only sm:not-sr-only text-[11px] font-mono">Muted</span>
                  </>
                ) : (
                  <>
                    <Volume2 className="w-4 h-4 text-[#A64B33] dark:text-[#D4785E]" aria-hidden="true" />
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
                className="hidden md:inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:bg-[#ECE6D9] dark:hover:bg-[#332E28] transition-colors shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33]"
              >
                <Settings className="w-4 h-4 text-[#575048] dark:text-[#CBC3B6]" aria-hidden="true" />
              </motion.button>

              <motion.button
                type="button"
                whileHover={{y: -1}}
                whileTap={{scale: 0.97}}
                transition={{duration: 0.15}}
                onClick={() => navigateTo('exam-hall')}
                className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs font-medium text-[#F5F2EB] dark:text-[#1E1B18] bg-[#1E1B18] hover:bg-[#332E28] dark:bg-[#F5F2EB] dark:hover:bg-[#E8E2D5] rounded-lg transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33]"
              >
                Enter Exam Hall
              </motion.button>
              <button
                type="button"
                onClick={() => setMobileMenuOpen((prev) => !prev)}
                aria-expanded={mobileMenuOpen}
                aria-controls="mobile-glass-menu"
                aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
                className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB]"
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Live Scroll Progress Bar */}
          <motion.div
            aria-hidden="true"
            style={{scaleX: scrollScaleX}}
            className="h-[2px] w-full origin-left bg-[#A64B33] dark:bg-[#D4785E]"
          />

          {/* Floating Apple Frosted-Glass Mobile Menu (overlays content without expanding header downward) */}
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
                className="md:hidden absolute left-3 right-3 top-[calc(100%+8px)] z-50 rounded-2xl border border-[#DDD6C7]/85 dark:border-[#3D3630]/85 apple-glass-menu p-2.5 space-y-1 origin-top"
              >
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className={`w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl transition-colors ${
                      activeView === item.id
                        ? 'bg-[#A64B33]/12 dark:bg-[#D4785E]/18 text-[#A64B33] dark:text-[#D4785E]'
                        : 'text-[#1E1B18] dark:text-[#F5F2EB] hover:bg-[#1E1B18]/6 dark:hover:bg-[#F5F2EB]/8'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
                <div className="pt-2 mt-1.5 border-t border-[#DDD6C7] dark:border-[#332E28] space-y-1">
                  <button
                    type="button"
                    onClick={() => openSettings('sync')}
                    className="w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl text-[#1E1B18] dark:text-[#F5F2EB] hover:bg-[#1E1B18]/6 dark:hover:bg-[#F5F2EB]/8 transition-colors flex items-center gap-2.5"
                  >
                    <Settings className="w-4 h-4 text-[#A64B33] dark:text-[#D4785E]" aria-hidden="true" />
                    <span>Settings</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openHelpDesk('about');
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl text-[#1E1B18] dark:text-[#F5F2EB] hover:bg-[#1E1B18]/6 dark:hover:bg-[#F5F2EB]/8 transition-colors flex items-center gap-2.5"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#A64B33] dark:text-[#D4785E]" aria-hidden="true" />
                    <span>About the Creator</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      openHelpDesk('guide');
                    }}
                    className="w-full text-left px-3.5 py-2.5 text-sm font-medium rounded-xl text-[#575048] dark:text-[#CBC3B6] hover:bg-[#1E1B18]/6 dark:hover:bg-[#F5F2EB]/8 transition-colors flex items-center gap-2.5"
                  >
                    <HelpCircle className="w-4 h-4 text-[#A64B33] dark:text-[#D4785E]" aria-hidden="true" />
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
              className="md:hidden fixed inset-0 top-16 z-30 bg-[#F5F2EB]/40 dark:bg-[#12100E]/55 backdrop-blur-[6px] supports-[backdrop-filter]:bg-[#F5F2EB]/32 dark:supports-[backdrop-filter]:bg-[#12100E]/45"
            />
          )}
        </AnimatePresence>

        <main className="flex-1 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-10 lg:py-12 apple-hydrate-main">
          <AnimatePresence mode="wait" initial={false}>
            {activeView === 'overview' && (
              <motion.div
                key="overview"
                initial={false}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.3, ease: APPLE_EASE}}
                className="space-y-10 sm:space-y-14"
              >
                {/* Hero Workspace Overview — Warm Editorial Monograph with Ambient Motion */}
                <section className="relative overflow-hidden bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-xl p-4 sm:p-8 lg:p-12 apple-surface">
                  <div
                    aria-hidden="true"
                    className="apple-ambient-orb absolute -top-28 -right-24 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(166,75,51,0.12)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(212,120,94,0.14)_0%,transparent_70%)]"
                  />
                  <div
                    aria-hidden="true"
                    style={{animationDelay: '-7s'}}
                    className="apple-ambient-orb absolute -bottom-32 -left-24 w-96 h-96 rounded-full bg-[radial-gradient(circle,rgba(61,107,79,0.08)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(122,184,143,0.1)_0%,transparent_70%)]"
                  />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-8 lg:gap-10 items-stretch">
                    <div className="lg:col-span-7 flex flex-col justify-between">
                      <div>
                        <div className="flex items-start gap-3 text-xs font-medium tracking-[0.1em] sm:tracking-[0.14em] leading-snug text-[#A64B33] dark:text-[#D4785E]">
                          <span
                            className="w-6 h-px mt-[0.55em] bg-[#A64B33] dark:bg-[#D4785E] shrink-0"
                            aria-hidden="true"
                          />
                          <span>Quadra 12 · CBSE Class 12 PCMB · Created by AriYan Pal (Keśava Dāsa)</span>
                        </div>

                        <h1
                          className="mt-3 sm:mt-4 font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB] leading-[1.06]"
                          style={{
                            fontSize: 'clamp(2rem, 4.1vw, 3.5rem)',
                            textWrap: 'balance',
                          }}
                        >
                          Board mastery,{' '}
                          <em className="italic font-medium text-[#A64B33] dark:text-[#D4785E]">
                            deliberately
                          </em>{' '}
                          paced.
                        </h1>

                        <div className="mt-4 pt-4 sm:mt-6 sm:pt-6 border-t border-[#DDD6C7] dark:border-[#332E28]">
                          <p className="text-[15px] sm:text-base leading-relaxed text-[#575048] dark:text-[#CBC3B6] max-w-[58ch]">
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
                          className="inline-flex items-center gap-2.5 px-5 py-2.5 text-sm font-medium text-[#F5F2EB] dark:text-[#1E1B18] bg-[#1E1B18] hover:bg-[#332E28] dark:bg-[#F5F2EB] dark:hover:bg-[#E8E2D5] rounded-lg transition-colors whitespace-nowrap shrink-0 shadow-xs"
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
                          className="group inline-flex items-center gap-2 text-sm font-medium text-[#1E1B18] dark:text-[#F5F2EB] hover:text-[#A64B33] dark:hover:text-[#D4785E] transition-colors whitespace-nowrap shrink-0"
                        >
                          <span>Explore subjects</span>
                          <span className="inline-flex items-center justify-center w-8 h-8 rounded-full border border-[#C9C1B2] dark:border-[#4A423A] transition-transform duration-300 group-hover:translate-y-0.5">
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
                  <div className="relative z-10 mt-10 pt-8 border-t border-[#DDD6C7] dark:border-[#332E28] grid grid-cols-2 lg:grid-cols-4 gap-6">
                    <div>
                      <p className="text-xs text-[#787066] dark:text-[#9C9387]">Overall Syllabus</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1E1B18] dark:text-[#F5F2EB] font-mono tabular-nums">
                        <AnimatedNumber value={overallProgress} suffix="%" />
                      </p>
                      <p className="mt-0.5 text-xs text-[#787066] dark:text-[#9C9387] font-mono tabular-nums">
                        <AnimatedNumber value={doneChapters} />/{totalChapters} chapters
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#787066] dark:text-[#9C9387]">Subjects Completed</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1E1B18] dark:text-[#F5F2EB] font-mono tabular-nums">
                        <AnimatedNumber value={completedSubjects} /> / 4
                      </p>
                      <p className="mt-0.5 text-xs text-[#787066] dark:text-[#9C9387]">
                        Auto-completed at 100%
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#787066] dark:text-[#9C9387]">Exam Hall Papers</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1E1B18] dark:text-[#F5F2EB] font-mono tabular-nums">
                        <AnimatedNumber value={papersAttempted} /> / 4
                      </p>
                      <p className="mt-0.5 text-xs text-[#787066] dark:text-[#9C9387]">
                        Published OMR &amp; A4 PDFs
                      </p>
                    </div>

                    <div>
                      <p className="text-xs text-[#787066] dark:text-[#9C9387]">12th Hackers Watched</p>
                      <p className="mt-1 text-2xl sm:text-3xl font-semibold text-[#1E1B18] dark:text-[#F5F2EB] font-mono tabular-nums">
                        <AnimatedNumber value={watchedLecturesCount} /> / {totalPlaylistVideos}
                      </p>
                      <p className="mt-0.5 text-xs text-[#787066] dark:text-[#9C9387]">
                        Auto-synced with Lecture done
                      </p>
                    </div>
                  </div>
                </section>

                {/* Live Apple StandBy–Inspired Board Exam Countdown Clock */}
                <BoardCountdownClock
                  remainingChapters={totalChapters - doneChapters}
                  totalChapters={totalChapters}
                  onOpenTracker={() => navigateTo('tracker')}
                  onOpenExamHall={() => navigateTo('exam-hall')}
                />

                {/* Subject Progress Grid — Selected Subjects Editorial Catalogue */}
                <section aria-labelledby="overview-subjects-heading" className="space-y-6">
                  <motion.div
                    initial={{opacity: 0, y: 14}}
                    whileInView={{opacity: 1, y: 0}}
                    viewport={{once: true, amount: 0.1}}
                    transition={{duration: 0.28, ease: APPLE_EASE}}
                    className="pb-5 border-b border-[#DDD6C7] dark:border-[#332E28] flex flex-wrap items-end justify-between gap-4"
                  >
                    <div>
                      <p className="text-xs font-medium tracking-[0.14em] text-[#A64B33] dark:text-[#D4785E]">
                        A Closer Look
                      </p>
                      <h2
                        id="overview-subjects-heading"
                        className="mt-1.5 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB]"
                      >
                        Subject progress by section
                      </h2>
                      <p className="mt-1 text-sm text-[#575048] dark:text-[#CBC3B6]">
                        Complete every chapter in a subject to mark that section Completed.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => navigateTo('tracker')}
                      className="text-sm font-medium text-[#A64B33] dark:text-[#D4785E] hover:underline whitespace-nowrap"
                    >
                      Manage all chapters →
                    </button>
                  </motion.div>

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
                          initial={{opacity: 0, y: 20}}
                          whileInView={{opacity: 1, y: 0}}
                          viewport={{once: true, amount: 0.06}}
                          whileHover={{y: -4}}
                          transition={{
                            duration: 0.48,
                            delay: idx * 0.06,
                            ease: APPLE_EASE,
                            y: APPLE_SPRING,
                          }}
                          className="group bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-xl overflow-hidden flex flex-col justify-between apple-surface"
                        >
                          <div>
                            <div className="aspect-[16/9] border-b border-[#DDD6C7] dark:border-[#332E28] bg-[#ECE6D9] dark:bg-[#24201C] overflow-hidden">
                              <ResilientImage
                                src={subject.imageUrl}
                                alt={subject.imageAlt}
                                fallbackTitle={subject.name}
                                className="w-full h-full object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                              />
                            </div>

                            <div className="p-6">
                              <div className="flex items-baseline justify-between gap-4">
                                <h3 className="text-xl font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                                  {subject.name}
                                </h3>
                                <span className="text-xs font-mono tabular-nums text-[#787066] dark:text-[#9C9387]">
                                  {indexLabel}
                                </span>
                              </div>

                              <div className="mt-1 flex items-center justify-between gap-3">
                                <span className="text-xs tracking-wide text-[#787066] dark:text-[#9C9387] font-mono tabular-nums">
                                  Code {subject.code} · {done}/{total} Chapters
                                </span>
                                {isCompleted ? (
                                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3D6B4F] dark:text-[#7AB88F]">
                                    <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
                                    <span>Completed</span>
                                  </span>
                                ) : (
                                  <span className="text-xs font-mono font-semibold text-[#A64B33] dark:text-[#D4785E] tabular-nums">
                                    <AnimatedNumber value={pct} suffix="%" />
                                  </span>
                                )}
                              </div>

                              <div className="mt-3.5 h-1.5 w-full bg-[#E5DFD2] dark:bg-[#2E2924] rounded-full overflow-hidden">
                                <motion.div
                                  initial={false}
                                  animate={{scaleX: pct / 100}}
                                  transition={{type: 'spring', stiffness: 120, damping: 20}}
                                  className={`h-full w-full origin-left rounded-full ${
                                    isCompleted
                                      ? 'bg-[#3D6B4F] dark:bg-[#7AB88F] progress-shimmer'
                                      : 'bg-[#A64B33] dark:bg-[#D4785E]'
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
                                      className={`flex items-center justify-between gap-2 px-2.5 py-2 rounded-lg border text-left transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#A64B33] ${
                                        allStageDone
                                          ? 'bg-[#E8F0EA] dark:bg-[#1C2E22] border-[#3D6B4F] dark:border-[#7AB88F] text-[#23422F] dark:text-[#B6DFC3]'
                                          : 'bg-[#F5F2EB] dark:bg-[#161412] border-[#DDD6C7] dark:border-[#332E28] text-[#1E1B18] dark:text-[#F5F2EB] hover:border-[#B8AF9F] dark:hover:border-[#4A423A]'
                                      }`}
                                    >
                                      <span className="flex items-center gap-2 min-w-0">
                                        <span
                                          aria-hidden="true"
                                          className={`w-4 h-4 rounded-[4px] border flex items-center justify-center shrink-0 transition-colors ${
                                            allStageDone
                                              ? 'bg-[#3D6B4F] dark:bg-[#7AB88F] border-[#3D6B4F] dark:border-[#7AB88F] text-[#F5F2EB] dark:text-[#161412]'
                                              : partialStageDone
                                                ? 'border-[#A64B33] dark:border-[#D4785E] bg-[#A64B33]/10 dark:bg-[#D4785E]/15'
                                                : 'border-[#B8AF9F] dark:border-[#575048] bg-[#FAF8F3] dark:bg-[#1E1B18]'
                                          }`}
                                        >
                                          {allStageDone ? (
                                            <motion.span
                                              initial={{scale: 0.4, opacity: 0}}
                                              animate={{scale: 1, opacity: 1}}
                                              transition={APPLE_SPRING}
                                            >
                                              <Check className="w-3 h-3 stroke-[2.5]" />
                                            </motion.span>
                                          ) : partialStageDone ? (
                                            <span className="w-2 h-0.5 bg-[#A64B33] dark:bg-[#D4785E] rounded-xs" />
                                          ) : null}
                                        </span>
                                        <span className="text-xs font-medium truncate">
                                          {stage.doneLabel}
                                        </span>
                                      </span>
                                      <span className="text-[11px] font-mono tabular-nums text-[#787066] dark:text-[#9C9387] shrink-0">
                                        {stageDone}/{total}
                                      </span>
                                    </motion.button>
                                  );
                                })}
                              </div>
                            </div>
                          </div>

                          <div
                            className={`px-6 py-4 border-t border-[#DDD6C7] dark:border-[#332E28] bg-[#F5F2EB]/60 dark:bg-[#24201C]/70 flex flex-wrap items-center ${
                              best ? 'justify-between' : 'justify-end'
                            } gap-3`}
                          >
                            {best && (
                              <span className="text-xs text-[#787066] dark:text-[#9C9387] font-mono tabular-nums">
                                OMR Best: {best.score}/{best.totalMarks}
                              </span>
                            )}

                            <div className="flex items-center gap-2">
                              <motion.button
                                type="button"
                                whileTap={{scale: 0.96}}
                                onClick={() => navigateTo('tracker')}
                                className="px-3 py-1.5 text-xs font-medium text-[#1E1B18] dark:text-[#F5F2EB] bg-[#FAF8F3] dark:bg-[#24201C] border border-[#DDD6C7] dark:border-[#3D362F] hover:bg-[#ECE6D9] dark:hover:bg-[#332E28] rounded-lg whitespace-nowrap"
                              >
                                Update Chapters
                              </motion.button>
                              <motion.button
                                type="button"
                                whileTap={{scale: 0.96}}
                                onClick={() => handleEnterExamForSubject(subject.id)}
                                className="px-3 py-1.5 text-xs font-medium text-[#F5F2EB] dark:text-[#1E1B18] bg-[#1E1B18] hover:bg-[#332E28] dark:bg-[#F5F2EB] dark:hover:bg-[#E8E2D5] rounded-lg whitespace-nowrap"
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

                {/* Compact Milestones & Badges Trigger Card — Opens Full Achievements Interface on Tap */}
                <AchievementsTriggerCard
                  achievements={evaluatedAchievements}
                  stats={achievementStats}
                  onOpenModal={() => setAchievementsModalOpen(true)}
                />

                {/* Interactive Virtual Science & Maths Lab Entry Point (All 50 CBSE NCERT Chapters) */}
                <ScrollRevealBand>
                  <section className="bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-xl p-6 sm:p-8 lg:p-10 apple-surface space-y-5">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                      <div>
                        <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-[#3D6B4F] dark:text-[#7AB88F]">
                          <span className="w-5 h-px bg-[#3D6B4F] dark:bg-[#7AB88F] shrink-0" aria-hidden="true" />
                          <span>50 NCERT Chapters · Live Visual Simulations &amp; Equations</span>
                        </div>
                        <h2 className="mt-2 text-2xl sm:text-3xl font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB]">
                          Interactive PCMB{' '}
                          <em className="italic font-medium text-[#A64B33] dark:text-[#D4785E]">
                            Virtual Lab.
                          </em>
                        </h2>
                        <p className="mt-2 text-sm text-[#575048] dark:text-[#CBC3B6] max-w-[65ch]">
                          Experiment directly with Faraday&apos;s Law, Young&apos;s Interference, Daniell Cells, Crystal Field Splitting, PCR Gel Electrophoresis, Punnett Squares, and 3D Calculus &amp; Vectors — 100% offline.
                        </p>
                      </div>

                      <a
                        href={buildPublicHref(LAB_HUB_PATH)}
                        onClick={(e) => {
                          e.preventDefault();
                          navigateByLabPath(LAB_HUB_PATH);
                        }}
                        className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium rounded-lg bg-[#3D6B4F] hover:bg-[#315940] text-[#FAF8F3] transition-colors whitespace-nowrap shrink-0 self-start lg:self-center"
                      >
                        <FlaskConical className="w-4 h-4" aria-hidden="true" />
                        <span>Open Interactive Lab (50)</span>
                      </a>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2 border-t border-[#DDD6C7] dark:border-[#332E28]">
                      {SUBJECT_LAB_HUBS.map((hub) => (
                        <a
                          key={hub.subjectId}
                          href={buildPublicHref(hub.path)}
                          onClick={(e) => {
                            e.preventDefault();
                            navigateByLabPath(hub.path);
                          }}
                          className="p-3.5 rounded-xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#F5F2EB] dark:bg-[#161412] hover:border-[#A64B33] dark:hover:border-[#D4785E] transition-colors flex items-center justify-between gap-2"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                              {hub.label.replace(' Interactive Lab', '')}
                            </p>
                            <p className="text-[11px] font-mono text-[#787066] dark:text-[#9C9387]">
                              {hub.chapterCount} Simulations
                            </p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-[#A64B33] dark:text-[#D4785E] shrink-0" aria-hidden="true" />
                        </a>
                      ))}
                    </div>
                  </section>
                </ScrollRevealBand>

                {/* Signature Dark Espresso Editorial Feature Band (Examination Hall) with Scroll Scale Reveal */}
                <ScrollRevealBand>
                  <section className="relative overflow-hidden bg-[#1E1B18] dark:bg-[#24201C] text-[#F5F2EB] border border-[#332E28] rounded-xl p-8 sm:p-10 lg:p-12 apple-surface">
                    <div
                      aria-hidden="true"
                      className="apple-ambient-orb absolute -top-24 -right-16 w-80 h-80 rounded-full bg-[radial-gradient(circle,rgba(212,120,94,0.18)_0%,transparent_70%)]"
                    />
                    <div className="relative z-10 max-w-2xl">
                      <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-[#CBC3B6]">
                        <span className="relative flex h-2 w-2 shrink-0" aria-hidden="true">
                          <span className="live-beacon-ring absolute inline-flex h-full w-full rounded-full bg-[#D4785E]" />
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-[#D4785E]" />
                        </span>
                        <span>Verified PCMB OMR · 720-Q Practice &amp; SQP Archive</span>
                      </div>

                      <h2
                        className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-[#F5F2EB] leading-[1.1]"
                        style={{textWrap: 'balance'}}
                      >
                        Inside the{' '}
                        <em className="italic font-medium text-[#D4785E]">
                          Examination Hall.
                        </em>
                      </h2>

                      <div className="mt-6 pt-6 border-t border-[#332E28]">
                        <p className="text-sm sm:text-base text-[#CBC3B6] leading-relaxed">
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
                          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-[#1E1B18] bg-[#F5F2EB] hover:bg-[#E8E2D5] rounded-lg transition-colors whitespace-nowrap"
                        >
                          <FileCheck2 className="w-4 h-4" aria-hidden="true" />
                          <span>Open Examination Hall</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </motion.button>
                      </div>
                    </div>
                  </section>
                </ScrollRevealBand>

                {/* Closing Editorial Callout Band — 12th Hackers Playlist with Scroll Scale Reveal */}
                <ScrollRevealBand>
                  <section className="relative overflow-hidden bg-[#FAF8F3] dark:bg-[#1E1B18] border border-[#DDD6C7] dark:border-[#332E28] rounded-xl p-8 sm:p-10 lg:p-12 apple-surface">
                    <div
                      aria-hidden="true"
                      style={{animationDelay: '-4s'}}
                      className="apple-ambient-orb absolute -bottom-24 -right-16 w-72 h-72 rounded-full bg-[radial-gradient(circle,rgba(166,75,51,0.1)_0%,transparent_70%)] dark:bg-[radial-gradient(circle,rgba(212,120,94,0.12)_0%,transparent_70%)]"
                    />
                    <div className="relative z-10 max-w-xl">
                      <div className="flex items-center gap-3 text-xs font-medium tracking-[0.14em] text-[#A64B33] dark:text-[#D4785E]">
                        <span
                          className="w-6 h-px bg-[#A64B33] dark:bg-[#D4785E] shrink-0"
                          aria-hidden="true"
                        />
                        <span>Official YouTube Series · PCMB</span>
                      </div>

                      <h2
                        className="mt-4 text-3xl sm:text-4xl font-semibold tracking-tight text-[#1E1B18] dark:text-[#F5F2EB] leading-[1.1]"
                        style={{textWrap: 'balance'}}
                      >
                        Ready for{' '}
                        <em className="italic font-medium text-[#A64B33] dark:text-[#D4785E]">
                          one-shot
                        </em>{' '}
                        revision?
                      </h2>

                      <p className="mt-4 text-sm sm:text-base text-[#575048] dark:text-[#CBC3B6] leading-relaxed">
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
                          className="w-full sm:w-auto min-w-[260px] inline-flex items-center justify-between gap-4 px-5 py-3 text-sm font-medium text-[#F5F2EB] dark:text-[#1E1B18] bg-[#1E1B18] hover:bg-[#332E28] dark:bg-[#F5F2EB] dark:hover:bg-[#E8E2D5] rounded-lg transition-colors whitespace-nowrap"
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
                initial={{opacity: 0, y: 14, scale: 0.992}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.28, ease: APPLE_EASE}}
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
                initial={{opacity: 0, y: 14, scale: 0.992}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.28, ease: APPLE_EASE}}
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
                initial={{opacity: 0, y: 14, scale: 0.992}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.28, ease: APPLE_EASE}}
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
                initial={{opacity: 0, y: 14, scale: 0.992}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.28, ease: APPLE_EASE}}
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
                initial={{opacity: 0, y: 14, scale: 0.992}}
                animate={{opacity: 1, y: 0, scale: 1}}
                exit={{opacity: 0, y: -10, scale: 0.992}}
                transition={{duration: 0.28, ease: APPLE_EASE}}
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

        <footer className="border-t border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] py-8 mt-12 transition-colors duration-200">
          <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <div>
                  <div className="flex items-center gap-2.5">
                    <img
                      src={`${import.meta.env.BASE_URL}src/assets/images/quadra_12_icon_1795347655892.jpg`}
                      alt="Quadra 12 emblem"
                      referrerPolicy="no-referrer"
                      className="w-7 h-7 rounded-lg object-cover border border-[#DDD6C7] dark:border-[#332E28] shrink-0"
                    />
                    <p
                      className="text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB]"
                      style={{fontFamily: 'var(--font-display)'}}
                    >
                      Quadra 12 · <span className="font-mono text-xs font-medium text-[#787066] dark:text-[#9C9387]">v{APP_VERSION}</span>
                    </p>
                  </div>
                  <p className="mt-1.5 text-xs text-[#787066] dark:text-[#9C9387]">
                    Class 12 CBSE Syllabus Tracker · Interactive Lab · Examination Hall · 12th Hackers Playlist
                  </p>
                </div>
                {/* Help Desk, Disclaimers & Change Request Dock */}
                <div className="flex flex-wrap items-center gap-2.5 pt-1">
                  <button
                    type="button"
                    onClick={() => openHelpDesk('guide')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#F5F2EB] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:border-[#A64B33] transition-colors"
                  >
                    <HelpCircle
                      className="w-3.5 h-3.5 text-[#A64B33] dark:text-[#D4785E]"
                      aria-hidden="true"
                    />
                    <span>Help Desk</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openHelpDesk('about')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-[#DDD6C7] dark:border-[#332E28] bg-[#F5F2EB] dark:bg-[#24201C] text-[#1E1B18] dark:text-[#F5F2EB] hover:border-[#A64B33] transition-colors whitespace-nowrap"
                  >
                    <ShieldCheck
                      className="w-3.5 h-3.5 text-[#A64B33] dark:text-[#D4785E]"
                      aria-hidden="true"
                    />
                    <span>About &amp; Disclaimers</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => openHelpDesk('suggest')}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#F5F2EB] dark:text-[#1E1B18] hover:opacity-90 transition-opacity whitespace-nowrap"
                  >
                    <MessageSquarePlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Suggest Addition / Change</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-xs font-medium text-[#575048] dark:text-[#CBC3B6] shrink-0">
                {navItems.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => navigateTo(item.id)}
                    className="hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] transition-colors"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Coming in 2027 Announcement Card */}
            <div className="my-4 rounded-[12px] p-[14px_16px] bg-[#F2EDE2] dark:bg-[#24201C] border border-[#DDD6C7] dark:border-[#332E28] flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-3.5 transition-colors">
              <span className="inline-flex items-center justify-center bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#FAF8F3] dark:text-[#1E1B18] text-[11px] font-medium px-2.5 py-0.5 rounded-full shrink-0 self-start sm:self-center">
                New Subjects in 2027
              </span>
              <p className="text-xs sm:text-[13px] text-[#575048] dark:text-[#CBC3B6] leading-relaxed">
                Currently focused on 2026–27 Board Exams. English Core, Physical Education, Computer Science, Fine Arts &amp; more will be added right after exams!
              </p>
            </div>

            <div className="pt-4 border-t border-[#DDD6C7]/70 dark:border-[#332E28] space-y-1.5 text-[11px] text-[#787066] dark:text-[#9C9387]">
              <p className="font-medium text-[#1E1B18] dark:text-[#F5F2EB]">
                © 2026 Quadra 12 v{APP_VERSION} · <span className="font-semibold text-[#A64B33] dark:text-[#D4785E]">Creator: AriYan Pal (Keśava Dāsa)</span>
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <button
                  type="button"
                  onClick={() => setTermsModalOpen(true)}
                  className="font-mono text-[11px] text-[#787066] dark:text-[#9C9387] hover:text-[#A64B33] dark:hover:text-[#D4785E] underline underline-offset-2 transition-colors cursor-pointer text-left"
                >
                  Terms &amp; Conditions · 2026
                </button>
                <a
                  href="https://github.com/Ariyanpal1008/Quadra12"
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="GitHub repository"
                  className="group inline-flex items-center gap-1.5 font-mono text-[11px] font-bold text-[#1E1B18] dark:text-[#F5F2EB] hover:text-[#A64B33] dark:hover:text-[#D4785E] transition-colors"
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
              className="fixed bottom-4 left-4 z-50 w-[min(340px,calc(100vw-2rem))] rounded-xl border border-[#3D6B4F] bg-[#E8F0EA] dark:bg-[#1C2E22] text-[#23422F] dark:text-[#B6DFC3] p-3.5 shadow-lg flex items-center justify-between gap-3 text-xs font-medium"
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
              className="fixed bottom-4 right-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-[#C9C1B2] dark:border-[#4A423A] bg-[#FAF8F3] dark:bg-[#1E1B18] p-4 shadow-lg"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full border border-[#B7791F] dark:border-[#E6B17A] bg-[#FBF3E4] dark:bg-[#2D2416] text-[#8C5A12] dark:text-[#E6B17A] flex items-center justify-center shrink-0">
                  <Trophy className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-[#A64B33] dark:text-[#D4785E]">
                    Achievement Unlocked
                    {recentUnlockToast.extraCount > 0
                      ? ` · +${recentUnlockToast.extraCount} more`
                      : ''}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB] truncate">
                    {recentUnlockToast.title}
                  </p>
                  <p className="mt-0.5 text-xs text-[#575048] dark:text-[#CBC3B6] line-clamp-2">
                    {recentUnlockToast.detail}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleOpenAchievementsModal}
                      className="text-xs font-medium text-[#A64B33] dark:text-[#D4785E] hover:underline whitespace-nowrap"
                    >
                      View Badges →
                    </button>
                    <button
                      type="button"
                      onClick={() => setRecentUnlockToast(null)}
                      className="text-xs text-[#787066] dark:text-[#9C9387] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] whitespace-nowrap"
                    >
                      Dismiss
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setRecentUnlockToast(null)}
                  aria-label="Dismiss achievement notification"
                  className="text-[#787066] dark:text-[#9C9387] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] p-1 rounded-md shrink-0"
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
              className="fixed bottom-4 left-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-[#3D6B4F] dark:border-[#7AB88F] bg-[#FAF8F3] dark:bg-[#1E1B18] p-4 shadow-xl"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-full border border-[#3D6B4F] dark:border-[#7AB88F] bg-[#E8F0EA] dark:bg-[#1C2E22] text-[#23422F] dark:text-[#B6DFC3] flex items-center justify-center shrink-0">
                  <Download className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-[#3D6B4F] dark:text-[#7AB88F] font-semibold">
                    Update Available · {availableUpdate.tagName}
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB] truncate">
                    {availableUpdate.releaseTitle}
                  </p>
                  <p className="mt-0.5 text-xs text-[#575048] dark:text-[#CBC3B6]">
                    Installed: v{availableUpdate.installed.versionName} → Latest: v{availableUpdate.latestVersion}
                  </p>
                  <div className="mt-2.5 flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => {
                        setShowUpdateNotification(false);
                        openSettings('about');
                      }}
                      className="text-xs font-semibold text-[#3D6B4F] dark:text-[#7AB88F] hover:underline whitespace-nowrap"
                    >
                      View &amp; Download →
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        dismissUpdateBannerForSession(availableUpdate.latestVersion);
                        setShowUpdateNotification(false);
                      }}
                      className="text-xs text-[#787066] dark:text-[#9C9387] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] whitespace-nowrap"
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
                  className="text-[#787066] dark:text-[#9C9387] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] p-1 rounded-md shrink-0"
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
              className="fixed bottom-4 left-4 z-50 w-[min(360px,calc(100vw-2rem))] rounded-xl border border-[#A64B33] dark:border-[#D4785E] bg-[#FAF8F3] dark:bg-[#1E1B18] p-4 shadow-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <p className="text-[11px] font-mono text-[#A64B33] dark:text-[#D4785E] font-semibold">
                    Offline App Update Ready
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#1E1B18] dark:text-[#F5F2EB]">
                    New Quadra 12 assets cached
                  </p>
                  <p className="mt-0.5 text-xs text-[#575048] dark:text-[#CBC3B6]">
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
                      className="px-3 py-1.5 rounded-lg bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#F5F2EB] dark:text-[#1E1B18] text-xs font-semibold hover:opacity-90"
                    >
                      Reload App
                    </button>
                    <button
                      type="button"
                      onClick={() => setSwWaitingReg(null)}
                      className="text-xs text-[#787066] dark:text-[#9C9387] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB]"
                    >
                      Later
                    </button>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSwWaitingReg(null)}
                  aria-label="Dismiss offline update prompt"
                  className="text-[#787066] dark:text-[#9C9387] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB] p-1 rounded-md shrink-0"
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
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[60] rounded-xl border border-[#332E28] bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#F5F2EB] dark:text-[#1E1B18] px-4 py-2.5 shadow-xl text-xs font-medium whitespace-nowrap"
            >
              Press back again to exit
            </motion.aside>
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
