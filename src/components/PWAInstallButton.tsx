import {useState} from 'react';
import {CheckCircle2, Download, Share, Smartphone, WifiOff, X} from 'lucide-react';
import {APP_VERSION} from '../constants/version';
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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="ios-pwa-guide-title"
      onClick={() => setShowIOSGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] p-5 sm:p-6 shadow-2xl space-y-4 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F9ECE8] dark:bg-[#D4785E]/15 text-[#A64B33] dark:text-[#D4785E] flex items-center justify-center shrink-0">
              <Smartphone className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3
                id="ios-pwa-guide-title"
                className="text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB]"
              >
                Install Quadra 12 App
              </h3>
              <p className="text-[11px] text-[#787066] dark:text-[#9C9387]">
                iPhone &amp; iPad Safari · 100% Free
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowIOSGuide(false)}
            aria-label="Close install guide"
            className="p-1.5 rounded-xl text-[#575048] dark:text-[#CBC3B6] hover:bg-[#EAE4D7] dark:hover:bg-[#2A2520]"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <ol className="space-y-2.5 text-xs text-[#575048] dark:text-[#CBC3B6] leading-relaxed list-decimal list-inside">
          <li>
            Tap the <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">Share</strong>{' '}
            <Share className="inline w-3.5 h-3.5 text-[#A64B33] dark:text-[#D4785E] mx-0.5" />{' '}
            button in Safari&apos;s toolbar.
          </li>
          <li>
            Scroll down and tap{' '}
            <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">Add to Home Screen</strong>.
          </li>
          <li>
            Tap <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">Add</strong> to launch
            Quadra 12 full-screen with offline support.
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowIOSGuide(false)}
          className="w-full py-2 rounded-xl bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#FAF8F3] dark:text-[#1E1B18] text-xs font-semibold hover:opacity-90 transition-opacity"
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
        <div className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-[#3D6B4F]/40 dark:border-[#6BA37F]/40 bg-[#EBF3EE] dark:bg-[#182920] text-[#2E543D] dark:text-[#7AB88F] text-xs font-semibold">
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
      className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 backdrop-blur-xs p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="browser-pwa-guide-title"
      onClick={() => setShowBrowserGuide(false)}
    >
      <div
        className="w-full max-w-sm rounded-3xl border border-[#DDD6C7] dark:border-[#332E28] bg-[#FAF8F3] dark:bg-[#1E1B18] p-5 sm:p-6 shadow-2xl space-y-4 text-left"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#F9ECE8] dark:bg-[#D4785E]/15 text-[#A64B33] dark:text-[#D4785E] flex items-center justify-center shrink-0">
              <Download className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h3
                id="browser-pwa-guide-title"
                className="text-base font-semibold text-[#1E1B18] dark:text-[#F5F2EB]"
              >
                Install Quadra 12 App
              </h3>
              <p className="text-[11px] text-[#787066] dark:text-[#9C9387]">
                Offline PWA &amp; Android APK · 100% Free
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setShowBrowserGuide(false)}
            aria-label="Close install guide"
            className="p-1.5 rounded-xl text-[#575048] dark:text-[#CBC3B6] hover:bg-[#EAE4D7] dark:hover:bg-[#2A2520]"
          >
            <X className="w-4 h-4" strokeWidth={1.5} />
          </button>
        </div>

        <ol className="space-y-2.5 text-xs text-[#575048] dark:text-[#CBC3B6] leading-relaxed list-decimal list-inside">
          <li>
            If you are viewing inside an in-app browser, tap{' '}
            <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">⋮ → Open in Chrome</strong> (or Edge).
          </li>
          <li>
            Tap <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">Install app</strong> or{' '}
            <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">Add to Home screen</strong> in Chrome&apos;s three-dot menu.
          </li>
          <li>
            Or download the free standalone signed Android APK (v{APP_VERSION}) right below in{' '}
            <strong className="text-[#1E1B18] dark:text-[#F5F2EB]">Settings → About</strong>.
          </li>
        </ol>

        <button
          type="button"
          onClick={() => setShowBrowserGuide(false)}
          className="w-full py-2 rounded-xl bg-[#1E1B18] dark:bg-[#F5F2EB] text-[#FAF8F3] dark:text-[#1E1B18] text-xs font-semibold hover:opacity-90 transition-opacity"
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
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] text-[#FAF8F3] dark:text-[#161412] text-xs font-semibold shadow-xs transition-colors"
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
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#A64B33] hover:bg-[#8D3E29] dark:bg-[#D4785E] dark:hover:bg-[#E38A71] text-[#FAF8F3] dark:text-[#161412] text-xs font-semibold shadow-xs transition-colors"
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
        className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#A64B33]/40 dark:border-[#D4785E]/40 bg-[#F9ECE8] dark:bg-[#D4785E]/15 text-[#A64B33] dark:text-[#D4785E] hover:bg-[#A64B33] dark:hover:bg-[#D4785E] hover:text-[#FAF8F3] dark:hover:text-[#161412] text-xs font-semibold shadow-xs transition-colors"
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
      className="fixed bottom-20 md:bottom-4 left-4 z-50 flex items-center gap-2 rounded-2xl border border-[#D4785E]/55 bg-[#181613] text-[#F5F2EB] px-3.5 py-2 text-xs font-medium shadow-xl"
    >
      <WifiOff className="w-3.5 h-3.5 text-[#D4785E] shrink-0" strokeWidth={1.5} aria-hidden="true" />
      <span>Offline Mode — Cached chapters &amp; tools active</span>
    </div>
  );
}
