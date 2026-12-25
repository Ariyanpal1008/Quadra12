import {useEffect} from 'react';
import {AnimatePresence, motion} from 'motion/react';
import {ShieldCheck, X} from 'lucide-react';
import {APPLE_SPRING} from './FluidPrimitives';
import {SkeletonReveal, TermsSkeleton} from './ScreenSkeletons';

interface TermsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function TermsModal({isOpen, onClose}: TermsModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <motion.div
            initial={{opacity: 0}}
            animate={{opacity: 1}}
            exit={{opacity: 0}}
            transition={{duration: 0.2}}
            onClick={onClose}
            className="fixed inset-0 bg-black/65 backdrop-blur-sm"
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
                    Terms &amp; Conditions (Copyright, Privacy &amp; Self-Assessment)
                  </h2>
                  <p className="text-xs text-q12-muted">
                    Quadra 12 · Class 12 CBSE PCMB Study Workspace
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
              <div className="p-4 sm:p-5 q12-card-radius border border-q12-border bg-q12-subtle space-y-2">
                <p className="font-semibold text-q12-ink">
                  Official Terms of Use, Local Privacy Policy &amp; Copyright Notice
                </p>
                <p>
                  Please review our terms of use, fair use guidelines, offline-first browser storage architecture, and deterministic examination disclaimers governing Quadra 12.
                </p>
              </div>

              <ol className="space-y-4 list-decimal pl-5">
                <li>
                  <strong className="text-q12-ink">Personal Educational Self-Assessment &amp; Non-Commercial Use:</strong> Quadra 12 is a 100% free ($0), non-commercial educational study workspace designed for Class 12 CBSE PCMB students. All 50 Interactive Virtual Lab simulations, 720 verified OMR questions, four NCERT Subject Study Libraries, visual SVG diagrams and graphs, teacher-verified marking schemes, downloadable A4 Practice Sheet &amp; Marking Scheme PDFs, and local OMR grading are provided strictly for personal educational self-assessment and not for commercial resale, scraping, or redistribution.
                </li>
                <li>
                  <strong className="text-q12-ink">Teacher-Verified Papers, Idealized Models &amp; Intellectual Property:</strong> All active Examination Hall Main Sheets, marking schemes, chapter study sheets, interactive simulation models (idealized pedagogical NCERT approximations for offline classroom learning), and embedded vector SVG diagrams are independently authored, copyright-safe educational material created for Quadra 12. Embedded 12th Hackers YouTube lecture playlists belong to their respective educators and creators; Quadra 12 organizes them strictly for student revision convenience.
                </li>
                <li>
                  <strong className="text-q12-ink">Offline-First Local Storage &amp; Student Profile Isolation:</strong> To protect privacy and work 100% offline:
                  <ul className="mt-1.5 list-disc pl-5 space-y-1 text-xs">
                    <li>Your chapter progress, countdown preferences, multi-student profiles, OMR attempt history, immutable Practice Sheet snapshots, and Practice Mode accuracy stay locally inside your browser&apos;s <code className="font-mono">localStorage</code> (no exam answers are sent to any external grading server).</li>
                    <li>If you export a <strong className="text-q12-ink">Practice Sheet PDF</strong> or <strong className="text-q12-ink">Marking Scheme PDF</strong>, generation runs entirely locally on your device (saving directly to <code className="font-mono">Downloads/Quadra12/</code> on Android).</li>
                    <li>Optional account-less Cloud Sync (<code className="font-mono">syncSessions</code>) transfers study progress only when you explicitly pair via your 6-digit sync code or QR code.</li>
                  </ul>
                </li>
                <li>
                  <strong className="text-q12-ink">Deterministic OMR Scoring &amp; Unconditional Resource Access:</strong> Examination Hall evaluations run 100% deterministically inside your browser against pre-approved, human-verified Marking Schemes (+4/-1 or +1/0 rules). Even if an attempt scores 0 marks (or negative net marks), your immutable Practice Sheet, Marking Scheme, Study Sheets, Diagrams, and A4 PDF downloads remain completely unlocked.
                </li>
                <li>
                  <strong className="text-q12-ink">Copyright Claims &amp; Takedown Procedure:</strong> We respect intellectual property rights. If you believe any content or link on Quadra 12 infringes your copyright or if you wish to request a correction, please email <span className="font-mono text-q12-ink">ariyanpal090@gmail.com</span> with: (a) identification of the copyrighted work, (b) the exact section on Quadra 12, and (c) your contact details. Valid inquiries are addressed promptly.
                </li>
                <li>
                  <strong className="text-q12-ink">Disclaimer of Warranties &amp; Limitation of Liability:</strong> Study schedules, countdown timers, practice OMR scores, and answer keys are provided &ldquo;as is&rdquo; strictly for personal self-assessment and do not constitute official CBSE board marks. Students should always verify official circulars and examination schedules on <span className="font-mono">cbse.gov.in</span>.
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
                Got it, Close Terms
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
