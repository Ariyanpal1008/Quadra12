import {useState} from 'react';
import {CheckCircle2, Download, Share, Smartphone, WifiOff, X} from 'lucide-react';
import {useOnlineStatus, usePWAInstall} from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'navbar' | 'menu' | 'card';
  onInstallSuccess?: () => void;
}

export function PWAInstallButton({
  variant = 'navbar',
  onInstallSuccess,
}: PWAInstallButtonProps) {
  const {isInstallable, isInstalled, isIOS, install} = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);
  const [showBrowserGuide, setShowBrowserGuide] = useState(false);

  const handleInstallClick = async () => {
    const accepted = await install();
    if (accepted) {
      onInstallSuccess?.();
    }
  };

  const iosGuideModal = showIOSGuide ? (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-q12-overlay q12-modal-backdrop p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-pwa-guide-title"
      onClick={() => setShowIOSGuide(false)}
    >
      <div
        className="w-full max-w-sm q12-card-radius border border-q12-border bg-q12-surface p-5 sm:p-6 shadow-2xl space-y-4 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 q12-control-radius bg-q12-accent-soft text-q12-accent flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3
                id="ios-pwa-guide-title"
                className="text-base font-semibold text-q12-ink"
              >
                Install Quadra 12 App
              </h3>
              <p className="text-[11px] text-q12-muted">
                iPhone &amp; iPad Safari · 100% Free
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="Close install guide"
            className="p-1.5 q12-control-radius text-q12-secondary hover:bg-q12-elevated"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <ol className="space-y-2.5 text-xs text-q12-secondary leading-relaxed list-decimal list-inside">
          <li>
            Tap the <strong className="text-q12-ink">Share</strong>{' '}
            <Share className="inline w-3.5 h-3.5 text-q12-accent mx-0.5" />{' '}
            button in Safari&apos;s toolbar.
          </li>
          <li>
            Scroll down and tap{' '}
            <strong className="text-q12-ink">Add to Home Screen</strong>.
          </li>
          <li>
            Tap <strong className="text-q12-ink">Add</strong> to launch
            Quadra 12 full-screen with offline support.
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="w-full py-2 q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink text-xs font-semibold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  ) : null;

  // Hide install button when already running in installed app mode
  if (isInstalled) {
    if (variant === 'card') {
      return (
        <div className="inline-flex items-center gap-1.5 px-3 py-2 q12-control-radius border border-q12-success/40 bg-q12-success-soft text-q12-success text-xs font-semibold">
          <CheckCircle2 className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>Running in Installed App Mode</span>
        </div>
      );
    }
    return null;
  }

  // Standalone header & menu variants are suppressed; installation is accessible inside Settings
  if (variant === 'navbar' || variant === 'menu') {
    return null;
  }

  const browserGuideModal = showBrowserGuide ? (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-q12-overlay q12-modal-backdrop p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="browser-pwa-guide-title"
      onClick={() => setShowBrowserGuide(false)}
    >
      <div
        className="w-full max-w-sm q12-card-radius border border-q12-border bg-q12-surface p-5 sm:p-6 shadow-2xl space-y-4 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 q12-control-radius bg-q12-accent-soft text-q12-accent flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3
                id="browser-pwa-guide-title"
                className="text-base font-semibold text-q12-ink"
              >
                Install Quadra 12 App
              </h3>
              <p className="text-[11px] text-q12-muted">
                Offline PWA &amp; Android APK · 100% Free
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBrowserGuide(false)}
            aria-label="Close install guide"
            className="p-1.5 q12-control-radius text-q12-secondary hover:bg-q12-elevated"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <ol className="space-y-2.5 text-xs text-q12-secondary leading-relaxed list-decimal list-inside">
          <li>
            If you are viewing inside an in-app browser, tap{' '}
            <strong className="text-q12-ink">⋮ → Open in Chrome</strong> (or Edge).
          </li>
          <li>
            Tap <strong className="text-q12-ink">Install app</strong> or{' '}
            <strong className="text-q12-ink">Add to Home screen</strong> in Chrome&apos;s three-dot menu.
          </li>
          <li>
            Or download the free standalone signed Android APK right below in{' '}
            <strong className="text-q12-ink">Settings → About</strong>.
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowBrowserGuide(false)}
          className="w-full py-2 q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink text-xs font-semibold transition-colors"
        >
          Got it
        </button>
      </div>
    </div>
  ) : null;

  // Settings variant (default)
  if (isInstallable) {
    return (
      <button
        type="button"
        onClick={() => void handleInstallClick()}
        className="inline-flex items-center gap-2 px-4 py-2.5 q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink text-xs font-semibold transition-colors"
      >
        <Download className="w-4 h-4 shrink-0" strokeWidth={1.5} />
        <span>Install Quadra 12 App (PWA)</span>
      </button>
    );
  }

  if (isIOS) {
    return (
      <>
        <button
          type="button"
          onClick={() => setShowIOSGuide(true)}
          className="inline-flex items-center gap-2 px-4 py-2.5 q12-control-radius bg-q12-accent hover:bg-q12-accent-hover text-q12-accent-ink text-xs font-semibold transition-colors"
        >
          <Smartphone className="w-4 h-4 shrink-0" strokeWidth={1.5} />
          <span>Install on iPhone / iPad</span>
        </button>
        {iosGuideModal}
      </>
    );
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setShowBrowserGuide(true)}
        className="inline-flex items-center gap-2 px-4 py-2.5 q12-control-radius border border-q12-accent/40 bg-q12-accent-soft text-q12-accent hover:bg-q12-accent hover:text-q12-accent-ink text-xs font-semibold transition-colors"
      >
        <Download className="w-4 h-4 shrink-0" strokeWidth={1.5} />
        <span>Install App Instructions</span>
      </button>
      {browserGuideModal}
    </>
  );
}

export function OfflineIndicator() {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 q12-card-radius border border-q12-banner-accent/55 bg-q12-banner-bg text-q12-banner-ink px-3.5 py-2 text-xs font-medium shadow-xl"
    >
      <WifiOff className="w-3.5 h-3.5 text-q12-banner-accent shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>Offline Mode — Cached chapters &amp; tools active</span>
    </div>
  );
}
