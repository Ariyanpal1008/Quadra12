import {useEffect} from 'react';
import {createPortal} from 'react-dom';
import {AnimatePresence, motion} from 'motion/react';
import {ShieldCheck, X} from 'lucide-react';
import {APPLE_SPRING} from './FluidPrimitives';
import {useBodyScrollLock} from '../utils/scrollLock';
import {SkeletonReveal, TermsSkeleton} from './ScreenSkeletons';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsModal({isOpen, onClose}: TermsModalProps) {
  useBodyScrollLock(isOpen);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (typeof document === 'undefined') return null;

  return createPortal(
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-[85] flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={onClose}
            className="fixed inset-0 bg-q12-overlay q12-modal-backdrop"
            aria-hidden="true"
          />

          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="terms-modal-title"
            initial={{opacity: 0, scale: 0.95, y: 16}}
            animate={{opacity: 1, scale: 1, y: 0}}
            exit={{opacity: 0, scale: 0.95, y: 12}}
            transition={APPLE_SPRING}
            className="relative w-full max-w-3xl max-h-[90dvh] overflow-hidden q12-card-radius border border-q12-border bg-q12-surface shadow-2xl flex flex-col z-10"
          >
            {/* Header */}
            <div className="px-6 py-4.5 border-b border-q12-border flex items-center justify-between shrink-0 bg-q12-subtle">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 q12-control-radius border border-q12-accent/35 bg-q12-accent-soft text-q12-accent flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
                </div>
                <div>
                  <h2
                    id="terms-modal-title"
                    className="text-base sm:text-lg font-bold text-q12-ink"
                    style={{fontFamily: 'var(--font-display)'}}
                  >
                    Terms &amp; Privacy
                  </h2>
                  <p className="text-xs text-q12-muted">
                    Quadra 12 · Class 12 PCMB
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close Terms & Conditions"
                className="p-2 q12-control-radius text-q12-muted hover:text-q12-ink hover:bg-q12-elevated transition-colors"
              >
                <X className="w-5 h-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Scrollable Body */}
            <div className="p-4 sm:p-8 overflow-y-auto space-y-6 text-xs sm:text-sm text-q12-secondary leading-relaxed">
              <SkeletonReveal
                triggerKey={String(isOpen)}
                skeleton={<TermsSkeleton />}
                delayMs={125}
                className="space-y-6"
              >
              <div className="p-4 sm:p-5 q12-card-radius border border-q12-border bg-q12-subtle space-y-1.5">
                <p className="font-semibold text-q12-ink">
                  Terms of Use, Privacy &amp; Copyright
                </p>
                <p>
                  Short and plain: how Quadra 12 handles your study data, practice papers, and offline PDFs.
                </p>
              </div>

              <ol className="space-y-4 list-decimal pl-5">
                <li>
                  <strong className="text-q12-ink">Free for Personal Study:</strong> Quadra 12 is completely free and built for personal Class 12 CBSE PCMB revision. The 50 Virtual Lab simulations, 720 practice MCQs, 2026–27 SQP Archive, Study Libraries, diagrams, teacher-verified marking schemes, and printable A4 PDFs are meant for learning—not resale or commercial scraping.
                </li>
                <li>
                  <strong className="text-q12-ink">Content &amp; Credits:</strong> Active Examination Hall papers, marking schemes, study sheets, simulations, and vector diagrams are created independently for Quadra 12. 12th Hackers YouTube playlists belong to their respective educators and are embedded purely for convenient revision.
                </li>
                <li>
                  <strong className="text-q12-ink">Your Data Stays on Your Device:</strong> Quadra 12 works offline without requiring an account:
                  <ul className="mt-1.5 list-disc pl-5 space-y-1 text-xs">
                    <li>Chapter progress, countdown settings, student profiles, OMR history, and practice accuracy live in your browser&apos;s <code className="font-mono">localStorage</code>.</li>
                    <li>Exported A4 study sheets, Practice Sheet PDFs, and Marking Scheme PDFs generate offline (saved to <code className="font-mono">Downloads/Quadra12/</code> on Android).</li>
                    <li>Optional 6-digit Cloud Sync (<code className="font-mono">syncSessions</code>) uploads your snapshot only when you push or pair a code.</li>
                  </ul>
                </li>
                <li>
                  <strong className="text-q12-ink">Local Grading &amp; Full Access:</strong> OMR papers are scored locally against teacher-verified marking schemes (+4/−1 or +1/0). Even if you score 0 or submit blank, your Practice Sheet, Marking Scheme, Study Library links, and PDF downloads stay open.
                </li>
                <li>
                  <strong className="text-q12-ink">Corrections &amp; Copyright Requests:</strong> Spotted an issue or want a link removed? Email <span className="font-mono text-q12-ink">ariyanpal090@gmail.com</span> with the section name and details, and it will be addressed promptly.
                </li>
                <li>
                  <strong className="text-q12-ink">Disclaimer:</strong> Timers, mock scores, and answer keys are for self-assessment only and are not official CBSE marks. Always confirm official dates and circulars on <span className="font-mono">cbse.gov.in</span>.
                </li>
              </ol>

              <div className="pt-5 border-t border-q12-border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <span className="font-medium text-q12-ink">
                  Terms &amp; Conditions · Privacy &amp; Academic Self-Assessment Policy
                </span>
                <span className="font-mono text-q12-secondary">
                  © 2026 Quadra 12 · <span className="font-semibold text-q12-accent">Creator: AriYan Pal (Keśava Dāsa)</span>
                </span>
              </div>
              </SkeletonReveal>
            </div>

            {/* Footer action */}
            <div className="px-6 py-3.5 border-t border-q12-border bg-q12-subtle flex items-center justify-end shrink-0">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-xs font-semibold q12-control-radius bg-q12-btn hover:bg-q12-btn-hover text-q12-btn-ink transition-colors"
              >
                Close
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
