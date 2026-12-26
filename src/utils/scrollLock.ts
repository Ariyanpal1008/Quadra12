import {useEffect} from 'react';

let activeScrollLocks = 0;

function applyLockState() {
  if (typeof document === 'undefined') return;
  const htmlEl = document.documentElement;
  const bodyEl = document.body;
  if (!htmlEl || !bodyEl) return;

  if (activeScrollLocks > 0) {
    htmlEl.style.overflow = 'hidden';
    htmlEl.style.overscrollBehavior = 'none';
    bodyEl.style.overflow = 'hidden';
    bodyEl.style.overscrollBehavior = 'none';
  } else {
    htmlEl.style.overflow = '';
    htmlEl.style.overscrollBehavior = '';
    htmlEl.style.touchAction = '';
    bodyEl.style.overflow = '';
    bodyEl.style.overscrollBehavior = '';
    bodyEl.style.touchAction = '';
  }
}

/**
 * Guarantees native window scrolling is unblocked on initial boot or recovery.
 */
export function resetAllScrollLocks() {
  activeScrollLocks = 0;
  applyLockState();
}

/**
 * Reference-counted scroll lock so overlapping modals / mobile drawer never leave
 * overflow: hidden stuck on html/body after closing, and never jump window.scrollY.
 */
export function useBodyScrollLock(isLocked: boolean) {
  useEffect(() => {
    if (!isLocked) return;
    activeScrollLocks += 1;
    applyLockState();

    return () => {
      activeScrollLocks = Math.max(0, activeScrollLocks - 1);
      applyLockState();
    };
  }, [isLocked]);
}
