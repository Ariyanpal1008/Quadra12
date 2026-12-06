import {FormEvent, useEffect, useRef, useState} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CloudDownload,
  CloudUpload,
  Copy,
  KeyRound,
  LogOut,
  Pencil,
  Plus,
  Target,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type {StudentAvatarId, StudentProfile} from '../data/v3Types';
import {
  AnimatedAvatarPicker,
  StudentAvatarBadge,
  resolveStudentAvatarId,
} from './AnimatedAvatars';
import {APPLE_SPRING} from './FluidPrimitives';
import {triggerDustDisintegration} from './DustDisintegration';
import {
  SyncableWorkspaceState,
  formatSyncCodeDisplay,
  getOrCreateLocalSyncCode,
  isValidSixDigitCode,
  pullSyncSession,
  pushSyncSession,
  saveLocalSyncCode,
} from '../utils/cloudSync';
import {playAchievementChime, playCheckSound, playOmrBubbleSound} from '../utils/soundEffects';

export const STUDENT_GOAL_PRESETS = [
  '95%+ CBSE Boards',
  'NEET / Medical',
  'JEE / Engineering',
  'CUET',
] as const;

interface StudentOnboardingModalProps {
  isOpen: boolean;
  canDismiss?: boolean;
  initialName?: string;
  initialGoal?: string;
  initialAvatarId?: StudentAvatarId;
  onClose: () => void;
  onCompleteStudent: (payload: {
    name: string;
    goal: string;
    avatarId: StudentAvatarId;
  }) => void;
  onContinueAsGuest: () => void;
  onRestoreFromSync: (payload: {
    syncCode: string;
    state: SyncableWorkspaceState;
  }) => void;
}

export function StudentOnboardingModal({
  isOpen,
  canDismiss = false,
  initialName = '',
  initialGoal = '',
  initialAvatarId = 'atom',
  onClose,
  onCompleteStudent,
  onContinueAsGuest,
  onRestoreFromSync,
}: StudentOnboardingModalProps) {
  const [step, setStep] = useState<'signup' | 'sync-code'>('signup');
  const [nameInput, setNameInput] = useState(initialName);
  const [goalInput, setGoalInput] = useState(initialGoal);
  const [selectedAvatarId, setSelectedAvatarId] = useState<StudentAvatarId>(() =>
    resolveStudentAvatarId(initialAvatarId, initialName),
  );
  const [syncCodeInput, setSyncCodeInput] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDisintegrating, setIsDisintegrating] = useState(false);

  const cardRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isOpen) {
      setStep('signup');
      setNameInput(initialName);
      setGoalInput(initialGoal);
      setSelectedAvatarId(resolveStudentAvatarId(initialAvatarId, initialName));
      setSyncCodeInput('');
      setErrorMsg(null);
      setIsLoading(false);
      setIsDisintegrating(false);
    }
  }, [isOpen, initialAvatarId, initialGoal, initialName]);

  useEffect(() => {
    if (!isOpen || !canDismiss) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isDisintegrating && !isLoading) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [canDismiss, isDisintegrating, isLoading, isOpen, onClose]);

  const runDustThenFinish = async (finishAction: () => void) => {
    if (isDisintegrating) return;
    await triggerDustDisintegration(cardRef.current, {
      durationMs: 740,
      direction: 'left-to-right',
      targetCells: 1150,
      onCaptured: () => {
        setIsDisintegrating(true);
        finishAction();
      },
    });
  };

  const handleSubmitSignup = async (e: FormEvent) => {
    e.preventDefault();
    const cleanName = nameInput.trim();
    if (!cleanName) {
      setErrorMsg('Please enter your name to continue.');
      return;
    }
    setErrorMsg(null);
    playCheckSound(true);
    const cleanGoal = goalInput.trim() || STUDENT_GOAL_PRESETS[0];
    await runDustThenFinish(() => {
      onCompleteStudent({
        name: cleanName.slice(0, 48),
        goal: cleanGoal.slice(0, 120),
        avatarId: selectedAvatarId,
      });
    });
  };

  const handleGuestTap = async () => {
    playOmrBubbleSound();
    setErrorMsg(null);
    await runDustThenFinish(() => {
      onContinueAsGuest();
    });
  };

  const handleSubmitSyncCode = async (e: FormEvent) => {
    e.preventDefault();
    const clean = syncCodeInput.replace(/\D/g, '');
    if (!isValidSixDigitCode(clean)) {
      setErrorMsg('Please enter your complete 6-digit Sync Code.');
      return;
    }
    setErrorMsg(null);
    setIsLoading(true);
    playOmrBubbleSound();

    try {
      const pulled = await pullSyncSession(clean);
      if (!pulled) {
        setIsLoading(false);
        setErrorMsg(`No saved study snapshot found for ${formatSyncCodeDisplay(clean)}.`);
        return;
      }
      saveLocalSyncCode(clean);
      playAchievementChime();
      setIsLoading(false);
      await runDustThenFinish(() => {
        onRestoreFromSync({syncCode: clean, state: pulled.state});
      });
    } catch {
      setIsLoading(false);
      setErrorMsg('Could not reach Cloud Sync right now. Check connection and try again.');
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-[80] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="student-onboarding-title"
        >
          {/* Backdrop fades cleanly as card enters or disintegrates */}
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: isDisintegrating ? 0 : 1}}
            exit={{opacity: 0}}
            transition={{
              duration: isDisintegrating ? 0.44 : 0.34,
              ease: [0.22, 1, 0.36, 1],
            }}
            onClick={() => {
              if (canDismiss && !isDisintegrating && !isLoading) {
                onClose();
              }
            }}
            className="fixed inset-0 bg-black/70 backdrop-blur-xs"
            aria-hidden="true"
          />

          <motion.div
            ref={cardRef}
            initial={{opacity: 0, y: 32, scale: 0.9, filter: 'blur(8px)'}}
            animate={{
              opacity: isDisintegrating ? 0 : 1,
              y: 0,
              scale: 1,
              filter: 'blur(0px)',
            }}
            exit={
              isDisintegrating
                ? {opacity: 0, transition: {duration: 0.01}}
                : {opacity: 0, y: 16, scale: 0.95, filter: 'blur(6px)'}
            }
            transition={
              isDisintegrating
                ? {duration: 0.01}
                : {type: 'spring', stiffness: 220, damping: 20, mass: 0.85}
            }
            style={{visibility: isDisintegrating ? 'hidden' : 'visible'}}
            className="relative z-10 w-full max-w-[440px] q12-card-radius border border-q12-border bg-q12-surface text-q12-ink shadow-2xl overflow-hidden"
          >
            {/* Subtle top hairline accent */}
            <div className="h-1 w-full bg-q12-accent" aria-hidden="true" />

            <div className="p-6 sm:p-7 space-y-5">
              {/* Header row */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  {step === 'signup' && (
                    <StudentAvatarBadge
                      avatarId={selectedAvatarId}
                      seed={nameInput}
                      size="xl"
                      className="mt-1 shadow-xs"
                    />
                  )}
                  <div>
                    <p className="text-[11px] font-mono uppercase tracking-[0.14em] text-q12-accent font-semibold">
                      Quadra 12 · v4.0
                    </p>
                    <h2
                      id="student-onboarding-title"
                      className="mt-1 text-2xl font-semibold tracking-tight text-q12-ink"
                      style={{fontFamily: 'var(--font-display)'}}
                    >
                      {step === 'signup' ? 'Welcome to your desk' : 'Already Logged In'}
                    </h2>
                    <p className="mt-1 text-xs text-q12-secondary">
                      {step === 'signup'
                        ? 'Enter your name and study goal to personalize your Class 12 workspace.'
                        : 'Enter your 6-digit Sync Code to restore your name, goal, and study progress.'}
                    </p>
                  </div>
                </div>

                {canDismiss && (
                  <button
                    type="button"
                    data-dust-ignore="true"
                    onClick={onClose}
                    aria-label="Close sign in"
                    className="p-1.5 q12-control-radius text-q12-muted hover:text-q12-ink hover:bg-q12-elevated transition-colors shrink-0"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>

              {step === 'signup' ? (
                <form onSubmit={handleSubmitSignup} className="space-y-4">
                  {/* Field 1: Name */}
                  <div>
                    <label
                      htmlFor="q12-student-name"
                      className="block text-xs font-semibold text-q12-ink mb-1.5"
                    >
                      Your Name
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-q12-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="q12-student-name"
                        type="text"
                        maxLength={48}
                        autoFocus
                        value={nameInput}
                        onChange={(e) => {
                          setNameInput(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder="e.g. Aarav Sharma"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink placeholder:text-q12-muted focus-visible:outline-2 focus-visible:outline-q12-accent"
                      />
                    </div>
                  </div>

                  {/* Field 2: Goal */}
                  <div>
                    <label
                      htmlFor="q12-student-goal"
                      className="block text-xs font-semibold text-q12-ink mb-1.5"
                    >
                      Your Goal
                    </label>
                    <div className="relative">
                      <Target
                        className="w-4 h-4 text-q12-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="q12-student-goal"
                        type="text"
                        maxLength={120}
                        value={goalInput}
                        onChange={(e) => setGoalInput(e.target.value)}
                        placeholder="e.g. 95%+ CBSE Boards or NEET 2027"
                        className="w-full pl-9 pr-3.5 py-2.5 text-sm q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink placeholder:text-q12-muted focus-visible:outline-2 focus-visible:outline-q12-accent"
                      />
                    </div>

                    {/* Quick tap goal chips */}
                    <div className="mt-2.5 flex flex-wrap gap-1.5">
                      {STUDENT_GOAL_PRESETS.map((preset) => {
                        const selected = goalInput.trim() === preset;
                        return (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => {
                              playOmrBubbleSound();
                              setGoalInput(preset);
                            }}
                            className={`px-2.5 py-1 text-[11px] font-medium q12-control-radius border transition-colors ${
                              selected
                                ? 'bg-q12-accent-soft border-q12-accent text-q12-accent font-semibold'
                                : 'bg-q12-subtle border-q12-border text-q12-secondary hover:border-q12-border-strong hover:text-q12-ink'
                            }`}
                          >
                            {preset}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* 10 Animated Iconic Avatars Picker */}
                  <div>
                    <p className="text-xs font-semibold text-q12-ink mb-2">
                      Animated Iconic Avatar
                    </p>
                    <AnimatedAvatarPicker
                      selectedId={selectedAvatarId}
                      onSelect={(nextId) => {
                        playOmrBubbleSound();
                        setSelectedAvatarId(nextId);
                      }}
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="text-xs text-q12-error bg-q12-error-soft border border-q12-error/40 px-3 py-2 q12-control-radius"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={isDisintegrating}
                    className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink transition-colors shadow-xs disabled:opacity-60"
                  >
                    <span>Continue</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>

                  {/* Two clear secondary paths: Continue as Guest & Already Logged In */}
                  <div className="pt-2 border-t border-q12-border grid grid-cols-1 sm:grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => void handleGuestTap()}
                      disabled={isDisintegrating}
                      className="px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-ink hover:border-q12-border-strong transition-colors"
                    >
                      Continue as Guest
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        playOmrBubbleSound();
                        setErrorMsg(null);
                        setStep('sync-code');
                      }}
                      disabled={isDisintegrating}
                      className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink transition-colors"
                    >
                      <KeyRound className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Already Logged In</span>
                    </button>
                  </div>
                </form>
              ) : (
                <form onSubmit={(e) => void handleSubmitSyncCode(e)} className="space-y-4">
                  <div>
                    <label
                      htmlFor="q12-restore-sync-code"
                      className="block text-xs font-semibold text-q12-ink mb-1.5"
                    >
                      Enter 6-Digit Sync Code
                    </label>
                    <input
                      id="q12-restore-sync-code"
                      type="text"
                      inputMode="numeric"
                      autoFocus
                      maxLength={6}
                      value={syncCodeInput}
                      onChange={(e) => {
                        setSyncCodeInput(e.target.value.replace(/\D/g, '').slice(0, 6));
                        if (errorMsg) setErrorMsg(null);
                      }}
                      placeholder="000000"
                      className="w-full px-4 py-3 text-center font-mono text-2xl font-bold tracking-[0.28em] q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink placeholder:text-q12-muted/60 focus-visible:outline-2 focus-visible:outline-q12-accent"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="text-xs text-q12-error bg-q12-error-soft border border-q12-error/40 px-3 py-2 q12-control-radius"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => {
                        playOmrBubbleSound();
                        setErrorMsg(null);
                        setStep('signup');
                      }}
                      disabled={isLoading || isDisintegrating}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2.5 text-xs font-semibold q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink hover:bg-q12-elevated transition-colors"
                    >
                      <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                    <button
                      type="submit"
                      disabled={isLoading || isDisintegrating}
                      className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink transition-colors disabled:opacity-60"
                    >
                      <CloudDownload className="w-4 h-4" aria-hidden="true" />
                      <span>{isLoading ? 'Restoring…' : 'Restore & Sign In'}</span>
                    </button>
                  </div>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

interface StudentProfileMenuProps {
  isGuest: boolean;
  activeProfile: StudentProfile;
  profiles: StudentProfile[];
  workspaceState: SyncableWorkspaceState;
  onOpenSignIn: () => void;
  onOpenAddStudent: () => void;
  onUpdateActiveProfile: (patch: {
    name: string;
    goal: string;
    avatarId: StudentAvatarId;
  }) => void;
  onSwitchProfile: (profileId: string) => void;
  onRemoveProfile: (profileId: string) => void;
  onSignOut: () => void;
  onSyncedIso?: (iso: string) => void;
}

export function StudentProfileMenu({
  isGuest,
  activeProfile,
  profiles,
  workspaceState,
  onOpenSignIn,
  onOpenAddStudent,
  onUpdateActiveProfile,
  onSwitchProfile,
  onRemoveProfile,
  onSignOut,
  onSyncedIso,
}: StudentProfileMenuProps) {
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const [draftName, setDraftName] = useState(activeProfile.name);
  const [draftGoal, setDraftGoal] = useState(activeProfile.goal || '');
  const [draftAvatarId, setDraftAvatarId] = useState<StudentAvatarId>(() =>
    resolveStudentAvatarId(activeProfile.avatarId, activeProfile.name),
  );
  const [copiedCode, setCopiedCode] = useState(false);
  const [syncingNow, setSyncingNow] = useState(false);
  const [syncMsg, setSyncMsg] = useState<string | null>(null);
  const [disintegratingPopover, setDisintegratingPopover] = useState(false);

  const containerRef = useRef<HTMLDivElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const syncCode = getOrCreateLocalSyncCode();

  useEffect(() => {
    setDraftName(activeProfile.name);
    setDraftGoal(activeProfile.goal || '');
    setDraftAvatarId(resolveStudentAvatarId(activeProfile.avatarId, activeProfile.name));
  }, [activeProfile.avatarId, activeProfile.goal, activeProfile.id, activeProfile.name]);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node) &&
        !disintegratingPopover
      ) {
        setOpen(false);
        setEditing(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !disintegratingPopover) {
        setOpen(false);
        setEditing(false);
      }
    };
    window.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleEsc);
    return () => {
      window.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleEsc);
    };
  }, [disintegratingPopover, open]);

  const resolvedActiveAvatar = resolveStudentAvatarId(
    activeProfile.avatarId,
    activeProfile.name,
  );

  const handleCopySyncCode = async () => {
    try {
      await navigator.clipboard.writeText(syncCode);
      setCopiedCode(true);
      playOmrBubbleSound();
      window.setTimeout(() => setCopiedCode(false), 1800);
    } catch {
      // Ignore clipboard failures
    }
  };

  const handleQuickPushSync = async () => {
    setSyncingNow(true);
    setSyncMsg(null);
    try {
      const iso = await pushSyncSession(syncCode, {
        ...workspaceState,
        studentName: activeProfile.name,
        studentGoal: activeProfile.goal,
      });
      playCheckSound(true);
      setSyncMsg('Saved to Cloud');
      onSyncedIso?.(iso);
    } catch {
      setSyncMsg('Cloud offline right now');
    } finally {
      setSyncingNow(false);
    }
  };

  const handleSaveEdit = (e: FormEvent) => {
    e.preventDefault();
    const cleanName = draftName.trim();
    if (!cleanName) return;
    playCheckSound(true);
    onUpdateActiveProfile({
      name: cleanName.slice(0, 48),
      goal: draftGoal.trim().slice(0, 120),
      avatarId: draftAvatarId,
    });
    setEditing(false);
  };

  const handleSignOutWithDust = async () => {
    playCheckSound(false);
    await triggerDustDisintegration(popoverRef.current, {
      durationMs: 680,
      direction: 'left-to-right',
      targetCells: 950,
      onCaptured: () => {
        setDisintegratingPopover(true);
        setEditing(false);
        setOpen(false);
        onSignOut();
      },
    });
    setDisintegratingPopover(false);
  };

  const handleDeleteProfileWithDust = async (profileId: string) => {
    playCheckSound(false);
    const rowEl = rowRefs.current[profileId];
    await triggerDustDisintegration(rowEl, {
      durationMs: 600,
      targetCells: 600,
      onCaptured: () => onRemoveProfile(profileId),
    });
  };

  return (
    <div ref={containerRef} className="relative shrink-0">
      <AnimatePresence mode="popLayout" initial={false}>
        {isGuest ? (
          <motion.button
            key="guest-signin-pill"
            type="button"
            layout
            initial={{opacity: 0, scale: 0.78, y: 8, filter: 'blur(4px)'}}
            animate={{opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}}
            exit={{opacity: 0, scale: 0.78, y: -8, filter: 'blur(4px)'}}
            whileHover={{y: -1}}
            whileTap={{scale: 0.96}}
            transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
            onClick={() => {
              playOmrBubbleSound();
              onOpenSignIn();
            }}
            className="inline-flex items-center gap-1.5 px-2.5 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:border-q12-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
          >
            <User className="w-3.5 h-3.5 text-q12-accent" aria-hidden="true" />
            <span>Sign In</span>
          </motion.button>
        ) : (
          <motion.button
            key={`student-pill-${activeProfile.id}`}
            type="button"
            layout
            initial={{opacity: 0, scale: 0.78, y: 8, filter: 'blur(4px)'}}
            animate={{opacity: 1, scale: 1, y: 0, filter: 'blur(0px)'}}
            exit={{opacity: 0, scale: 0.78, y: -8, filter: 'blur(4px)'}}
            whileHover={{y: -1}}
            whileTap={{scale: 0.96}}
            transition={{duration: 0.34, ease: [0.22, 1, 0.36, 1]}}
            aria-expanded={open}
            aria-label={`Student profile ${activeProfile.name}`}
            onClick={() => {
              playOmrBubbleSound();
              setOpen((prev) => !prev);
              setSyncMsg(null);
            }}
            className="inline-flex items-center gap-1.5 pl-1.5 pr-2.5 py-1.5 text-xs font-medium q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:border-q12-accent transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-q12-accent"
          >
            <StudentAvatarBadge
              avatarId={resolvedActiveAvatar}
              seed={activeProfile.name}
              size="xs"
            />
            <span className="max-w-[72px] sm:max-w-[120px] truncate">
              {activeProfile.name.trim().split(' ')[0] || activeProfile.name}
            </span>
          </motion.button>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!isGuest && open && (
          <motion.div
            ref={popoverRef}
            initial={{opacity: 0, y: 6, scale: 0.97}}
            animate={{
              opacity: disintegratingPopover ? 0 : 1,
              y: 0,
              scale: 1,
            }}
            exit={
              disintegratingPopover
                ? {opacity: 0, transition: {duration: 0.01}}
                : {opacity: 0, y: 4, scale: 0.97}
            }
            transition={disintegratingPopover ? {duration: 0.01} : APPLE_SPRING}
            style={{visibility: disintegratingPopover ? 'hidden' : 'visible'}}
            className="fixed top-16 right-3 sm:absolute sm:top-full sm:right-0 sm:left-auto sm:mt-2 w-[min(332px,calc(100vw-24px))] z-50 q12-card-radius border border-q12-border bg-q12-surface text-q12-ink shadow-2xl p-4 space-y-3.5 origin-top-right"
          >
            {/* Active Name, Goal & Animated Avatar */}
            {editing ? (
              <form onSubmit={handleSaveEdit} className="space-y-2.5">
                <input
                  type="text"
                  maxLength={48}
                  value={draftName}
                  onChange={(e) => setDraftName(e.target.value)}
                  placeholder="Your name"
                  className="w-full px-3 py-1.5 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
                />
                <input
                  type="text"
                  maxLength={120}
                  value={draftGoal}
                  onChange={(e) => setDraftGoal(e.target.value)}
                  placeholder="Your study goal"
                  className="w-full px-3 py-1.5 text-xs q12-control-radius border border-q12-border bg-q12-subtle text-q12-ink"
                />
                <AnimatedAvatarPicker
                  compact
                  selectedId={draftAvatarId}
                  onSelect={(nextId) => {
                    playOmrBubbleSound();
                    setDraftAvatarId(nextId);
                  }}
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="px-2.5 py-1 text-[11px] q12-control-radius border border-q12-border text-q12-secondary"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-3 py-1 text-[11px] font-semibold q12-control-radius bg-q12-accent text-q12-accent-ink"
                  >
                    Save
                  </button>
                </div>
              </form>
            ) : (
              <div className="flex items-start justify-between gap-2.5">
                <div className="flex items-center gap-2.5 min-w-0">
                  <StudentAvatarBadge
                    avatarId={resolvedActiveAvatar}
                    seed={activeProfile.name}
                    size="lg"
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-q12-ink truncate">
                      {activeProfile.name}
                    </p>
                    <p className="mt-0.5 text-xs text-q12-accent font-medium truncate">
                      {activeProfile.goal || 'Class 12 CBSE Boards'}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setEditing(true)}
                  aria-label="Edit name, goal and avatar"
                  className="p-1.5 q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-ink shrink-0"
                >
                  <Pencil className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* 6-Digit Sync Code Quick Card */}
            <div className="p-2.5 q12-control-radius border border-q12-border bg-q12-subtle space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[10px] font-mono uppercase tracking-wider text-q12-muted">
                  Your 6-Digit Sync Code
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => void handleCopySyncCode()}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono q12-control-radius border border-q12-border bg-q12-surface text-q12-ink hover:border-q12-accent"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3 h-3 text-q12-success" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleQuickPushSync()}
                    disabled={syncingNow}
                    className="inline-flex items-center gap-1 px-2 py-0.5 text-[10px] font-mono q12-control-radius bg-q12-accent text-q12-accent-ink disabled:opacity-60"
                  >
                    <CloudUpload className="w-3 h-3" />
                    <span>{syncingNow ? 'Syncing' : 'Save'}</span>
                  </button>
                </div>
              </div>
              <p className="font-mono text-base font-bold tracking-[0.2em] text-q12-ink">
                {formatSyncCodeDisplay(syncCode)}
              </p>
              {syncMsg && (
                <p className="text-[10px] font-mono text-q12-secondary">{syncMsg}</p>
              )}
            </div>

            {/* Switch or Add Student */}
            <div className="pt-2 border-t border-q12-border space-y-1.5">
              <div className="flex items-center justify-between text-[11px] font-mono text-q12-muted">
                <span>Profiles ({profiles.length})</span>
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    onOpenAddStudent();
                  }}
                  className="inline-flex items-center gap-1 text-q12-accent font-semibold hover:underline"
                >
                  <Plus className="w-3 h-3" />
                  <span>Add Student</span>
                </button>
              </div>

              {profiles.length > 1 && (
                <div className="max-h-32 overflow-y-auto space-y-1">
                  {profiles.map((prof) => {
                    const isCurrent = prof.id === activeProfile.id;
                    return (
                      <div
                        key={prof.id}
                        ref={(el) => {
                          rowRefs.current[prof.id] = el;
                        }}
                        className={`flex items-center justify-between gap-2 px-2.5 py-1.5 q12-control-radius border text-xs ${
                          isCurrent
                            ? 'bg-q12-accent-soft border-q12-accent/40 text-q12-accent font-semibold'
                            : 'bg-q12-subtle border-q12-border text-q12-ink'
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => {
                            if (!isCurrent) {
                              playOmrBubbleSound();
                              onSwitchProfile(prof.id);
                              setOpen(false);
                            }
                          }}
                          className="flex-1 flex items-center gap-2 text-left min-w-0"
                        >
                          <StudentAvatarBadge
                            avatarId={prof.avatarId}
                            seed={prof.name}
                            size="xs"
                          />
                          <span className="truncate">{prof.name}</span>
                        </button>
                        {profiles.length > 1 && (
                          <button
                            type="button"
                            onClick={() => void handleDeleteProfileWithDust(prof.id)}
                            aria-label={`Remove profile ${prof.name}`}
                            className="p-1 text-q12-muted hover:text-q12-error transition-colors shrink-0"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Sign Out */}
            <div className="pt-2 border-t border-q12-border">
              <button
                type="button"
                onClick={() => void handleSignOutWithDust()}
                className="w-full inline-flex items-center justify-center gap-2 px-3 py-2 text-xs font-medium q12-control-radius border border-q12-border bg-q12-subtle text-q12-secondary hover:text-q12-error hover:border-q12-error/50 transition-colors"
              >
                <LogOut className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Sign Out</span>
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
