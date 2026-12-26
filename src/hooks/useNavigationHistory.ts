import {useCallback, useEffect, useRef, useState} from 'react';
import {Capacitor} from '@capacitor/core';
import {App as CapacitorApp} from '@capacitor/app';

export type NavHistoryTab =
  | 'overview'
  | 'tracker'
  | 'lab'
  | 'simulation'
  | 'exam-hall'
  | 'hackers';

export const TAB_TO_CANONICAL_HASH: Record<
  Exclude<NavHistoryTab, 'simulation'>,
  string
> = {
  overview: '#dashboard',
  tracker: '#tracker',
  lab: '#lab',
  'exam-hall': '#exam',
  hackers: '#hackers',
};

interface BackLayerEntry {
  id: string;
  nestedHash: string;
  parentHash: string;
  onClose: () => void;
}

const overlayStack: BackLayerEntry[] = [];
let isRestoringFromPopState = false;

export function normalizeHash(rawHash: string): string {
  const trimmed = rawHash.trim();
  if (!trimmed) return '';
  let clean = trimmed.replace(/^#\/?/, '').replace(/\/+$/, '').toLowerCase();
  if (!clean) return '';
  // Normalize historical aliases into canonical nested hashes
  if (clean === 'overview') clean = 'dashboard';
  else if (clean === 'subjects') clean = 'tracker';
  else if (clean === 'exam-hall' || clean === 'sample-papers') clean = 'exam';
  else if (clean === '12th-hackers') clean = 'hackers';
  return `#${clean}`;
}

function buildHashUrl(hash: string): string {
  if (typeof window === 'undefined') return hash;
  const normalized = hash.startsWith('#') ? hash : `#${hash}`;
  return `${window.location.pathname}${window.location.search}${normalized}`;
}

export function pushHistoryHash(
  nextHash: string,
  options?: {replace?: boolean},
): void {
  if (typeof window === 'undefined' || isRestoringFromPopState) return;
  const normalized = normalizeHash(nextHash) || '#overview';
  const current = normalizeHash(window.location.hash);

  if (current === normalized && !options?.replace) {
    return;
  }

  try {
    const state = {quadra12: true, hash: normalized};
    const nextUrl = buildHashUrl(normalized);
    if (options?.replace) {
      window.history.replaceState(state, '', nextUrl);
    } else {
      window.history.pushState(state, '', nextUrl);
    }
  } catch {
    // Ignore history API restrictions in sandboxed environments
  }
}

/**
 * Registers any open modal, drawer, video player, PDF viewer, or sub-view
 * on a LIFO back-navigation stack and synchronizes a nested URL hash.
 */
export function useRegisterBackLayer(
  id: string,
  isOpen: boolean,
  nestedHash: string | null,
  onClose: () => void,
): void {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    if (!isOpen || !nestedHash) return;

    const normalizedNested = normalizeHash(nestedHash);
    if (!normalizedNested) return;

    const current = normalizeHash(window.location.hash) || '#overview';
    const parentHash = current === normalizedNested ? '#overview' : current;

    const existingIdx = overlayStack.findIndex((entry) => entry.id === id);
    if (existingIdx !== -1) {
      overlayStack.splice(existingIdx, 1);
    }

    const entry: BackLayerEntry = {
      id,
      nestedHash: normalizedNested,
      parentHash,
      onClose: () => onCloseRef.current(),
    };
    overlayStack.push(entry);

    if (!isRestoringFromPopState && current !== normalizedNested) {
      pushHistoryHash(normalizedNested);
    }

    return () => {
      const idx = overlayStack.findIndex((item) => item.id === id);
      if (idx !== -1) {
        overlayStack.splice(idx, 1);
      }

      if (
        !isRestoringFromPopState &&
        typeof window !== 'undefined' &&
        normalizeHash(window.location.hash) === normalizedNested
      ) {
        pushHistoryHash(parentHash, {replace: true});
      }
    };
  }, [id, isOpen, nestedHash]);
}

interface UseNavigationHistoryOptions {
  activeView: NavHistoryTab;
  initialHash: string;
  onSyncFromLocation: (rawHash: string, rawPathname: string) => void;
  onNavigateToOverview: () => void;
  onExitSimulationToLab: () => void;
}

/**
 * Universal Browser + Android Capacitor back-navigation hook for Quadra 12.
 * Strict Back Priority Order:
 *  1. Close any open modal, video player, lab, or inner view and return to parent tab.
 *  2. Step back from any inner tab (Tracker, Lab, Exam Hall, 12th Hackers) to Overview (#overview).
 *  3. On Overview with no modals open, require double-back within 2s on Android to exit.
 */
export function useNavigationHistory({
  activeView,
  initialHash,
  onSyncFromLocation,
  onNavigateToOverview,
  onExitSimulationToLab,
}: UseNavigationHistoryOptions) {
  const [exitPromptVisible, setExitPromptVisible] = useState(false);

  const activeViewRef = useRef<NavHistoryTab>(activeView);
  activeViewRef.current = activeView;

  const callbacksRef = useRef({
    onSyncFromLocation,
    onNavigateToOverview,
    onExitSimulationToLab,
  });
  callbacksRef.current = {
    onSyncFromLocation,
    onNavigateToOverview,
    onExitSimulationToLab,
  };

  const lastBackPressRef = useRef(0);
  const exitTimerRef = useRef<number | null>(null);

  const dismissExitPrompt = useCallback(() => {
    setExitPromptVisible(false);
    if (exitTimerRef.current !== null) {
      window.clearTimeout(exitTimerRef.current);
      exitTimerRef.current = null;
    }
  }, []);

  // Seed initial history entry so deep-links step back to #overview before leaving
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const normalizedInitial = normalizeHash(initialHash);
    if (normalizedInitial && normalizedInitial !== '#overview') {
      pushHistoryHash('#overview', {replace: true});
      pushHistoryHash(normalizedInitial);
    } else {
      pushHistoryHash('#overview', {replace: true});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Browser popstate & hashchange synchronization
  useEffect(() => {
    if (typeof window === 'undefined') return;

    const handlePopOrHash = () => {
      isRestoringFromPopState = true;
      try {
        const currentHash = normalizeHash(window.location.hash) || '#overview';

        // Close any top-most overlays whose nested hash is no longer active
        for (let i = overlayStack.length - 1; i >= 0; i -= 1) {
          const layer = overlayStack[i];
          if (layer && layer.nestedHash !== currentHash) {
            overlayStack.splice(i, 1);
            layer.onClose();
          }
        }

        callbacksRef.current.onSyncFromLocation(
          window.location.hash,
          window.location.pathname,
        );
      } finally {
        window.setTimeout(() => {
          isRestoringFromPopState = false;
        }, 0);
      }
    };

    window.addEventListener('popstate', handlePopOrHash);
    window.addEventListener('hashchange', handlePopOrHash);
    return () => {
      window.removeEventListener('popstate', handlePopOrHash);
      window.removeEventListener('hashchange', handlePopOrHash);
    };
  }, []);

  // Android Capacitor hardware backButton handler
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const isNative =
      Capacitor.isNativePlatform() ||
      Boolean((window as Window & {QuadraAndroid?: unknown}).QuadraAndroid);
    if (!isNative) return;

    let disposed = false;
    let removeHandle: (() => Promise<void>) | null = null;

    try {
      void CapacitorApp.addListener('backButton', () => {
        // Priority 0: Exit active landscape video fullscreen before closing the parent player modal
        if (
          document.fullscreenElement ||
          document.querySelector('[data-quadra-fullscreen="true"]')
        ) {
          window.dispatchEvent(new CustomEvent('quadra12-exit-video-fullscreen'));
          return;
        }

        // Priority 1: Close any open modal, drawer, video player, PDF, or inner view
        if (overlayStack.length > 0) {
          const topLayer = overlayStack.pop();
          if (topLayer) {
            isRestoringFromPopState = true;
            try {
              topLayer.onClose();
              pushHistoryHash(topLayer.parentHash, {replace: true});
            } finally {
              window.setTimeout(() => {
                isRestoringFromPopState = false;
              }, 0);
            }
            return;
          }
        }

        // Priority 1b: Active 3D Lab simulation steps back to Interactive Lab hub
        if (activeViewRef.current === 'simulation') {
          callbacksRef.current.onExitSimulationToLab();
          return;
        }

        // Priority 2: Any inner tab steps back to Overview before ever exiting
        if (activeViewRef.current !== 'overview') {
          callbacksRef.current.onNavigateToOverview();
          return;
        }

        // Priority 3: On Overview with no modals open -> double back within 2s exits
        const now = Date.now();
        if (now - lastBackPressRef.current < 2000) {
          dismissExitPrompt();
          void CapacitorApp.exitApp();
        } else {
          lastBackPressRef.current = now;
          setExitPromptVisible(true);
          if (exitTimerRef.current !== null) {
            window.clearTimeout(exitTimerRef.current);
          }
          exitTimerRef.current = window.setTimeout(() => {
            setExitPromptVisible(false);
            exitTimerRef.current = null;
          }, 2000);
        }
      })
        .then((handle) => {
          if (disposed) {
            void handle.remove();
          } else {
            removeHandle = () => handle.remove();
          }
        })
        .catch(() => {
          // Ignore if App plugin is unavailable in browser preview
        });
    } catch {
      // Ignore if Capacitor bridge is unavailable
    }

    return () => {
      disposed = true;
      if (exitTimerRef.current !== null) {
        window.clearTimeout(exitTimerRef.current);
      }
      if (removeHandle) {
        void removeHandle();
      }
    };
  }, [dismissExitPrompt]);

  const pushHash = useCallback(
    (nextHash: string, options?: {replace?: boolean}) => {
      dismissExitPrompt();
      pushHistoryHash(nextHash, options);
    },
    [dismissExitPrompt],
  );

  return {
    pushHash,
    exitPromptVisible,
    dismissExitPrompt,
  };
}
