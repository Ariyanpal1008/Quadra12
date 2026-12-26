import {ReactNode, useEffect, useLayoutEffect, useRef} from 'react';
import {
  motion,
  motionValue,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react';

export const APPLE_EASE = [0.22, 1, 0.36, 1] as const;

export const APPLE_SPRING = {
  type: 'spring' as const,
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

const maxScrollMv = motionValue(0);
let maxScrollObserverStarted = false;

function refreshMaxScrollMv() {
  if (typeof window === 'undefined' || typeof document === 'undefined') return;
  const docEl = document.documentElement;
  const nextMax = Math.max(0, (docEl?.scrollHeight ?? 0) - window.innerHeight);
  if (maxScrollMv.get() !== nextMax) {
    maxScrollMv.set(nextMax);
  }
}

function ensureMaxScrollObserver() {
  if (typeof window === 'undefined' || maxScrollObserverStarted) return;
  maxScrollObserverStarted = true;
  refreshMaxScrollMv();
  window.addEventListener('resize', refreshMaxScrollMv, {passive: true});
  if (typeof ResizeObserver !== 'undefined' && document.body) {
    const ro = new ResizeObserver(refreshMaxScrollMv);
    ro.observe(document.body);
  }
}

export function AnimatedNumber({
  value,
  className = '',
  suffix = '',
}: {
  value: number;
  className?: string;
  suffix?: string;
}) {
  const prefersReduced = useReducedMotion();
  const motionVal = useMotionValue(value);
  const springVal = useSpring(motionVal, {
    stiffness: 120,
    damping: 22,
    mass: 0.7,
  });
  const display = useTransform(springVal, (latest) => `${Math.round(latest)}${suffix}`);

  useEffect(() => {
    if (prefersReduced) {
      motionVal.jump(value);
    } else {
      motionVal.set(value);
    }
  }, [motionVal, prefersReduced, value]);

  if (prefersReduced) {
    return (
      <span className={className}>
        {Math.round(value)}
        {suffix}
      </span>
    );
  }

  return <motion.span className={className}>{display}</motion.span>;
}

export function ScrollRevealBand({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureMaxScrollObserver();
    refreshMaxScrollMv();
    const raf = window.requestAnimationFrame(refreshMaxScrollMv);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const {scrollY} = useScroll();

  const scale = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return 0.935 + (effP / 0.22) * (1 - 0.935);
      }
      if (effP > 0.78) {
        return 1 - ((effP - 0.78) / 0.22) * (1 - 0.96);
      }
      return 1;
    },
  );

  const y = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return 18 * (1 - effP / 0.22);
      }
      if (effP > 0.78) {
        return -8 * ((effP - 0.78) / 0.22);
      }
      return 0;
    },
  );

  // Opacity stays >= 0.78 so fast fling scroll never exposes blank sections
  const opacity = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return 0.78 + (effP / 0.22) * (1 - 0.78);
      }
      if (effP > 0.78) {
        return 1 - ((effP - 0.78) / 0.22) * (1 - 0.78);
      }
      return 1;
    },
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{scale, y, opacity, transformOrigin: 'center center'}}
      className={`will-change-[transform,opacity] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ScrollParallaxBackdrop({
  children,
  className = '',
  strength = 22,
}: {
  children?: ReactNode;
  className?: string;
  strength?: number;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const y = useTransform(scrollYProgress, [0, 1], [-strength, strength]);

  if (prefersReduced) {
    return (
      <div aria-hidden="true" className={className}>
        {children}
      </div>
    );
  }

  return (
    <motion.div
      ref={ref}
      aria-hidden="true"
      style={{y}}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ScrollParallaxMedia({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  // GPU-only y: -8px -> +8px breathing parallax; scale 1.09 provides generous edge bleed
  const y = useTransform(scrollYProgress, [0, 1], [-8, 8]);
  const scale = useTransform(scrollYProgress, [0, 0.5, 1], [1.09, 1.07, 1.09]);

  if (prefersReduced) {
    return <div className={`overflow-hidden ${className}`}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{y, scale}} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

function resolveSymmetricFocusProgress(
  rawP: number,
  rawY: number,
  rawMaxScroll: number,
): number {
  const p = clamp01(rawP);
  const y = Math.max(0, rawY);
  const maxS = Math.max(0, rawMaxScroll);
  const bottomRoom = Math.max(0, maxS - y);
  const topGuard = p > 0.65 ? clamp01(1 - y / 72) : 0;
  const bottomGuard = p < 0.35 ? clamp01(1 - bottomRoom / 72) : 0;

  let effP = p;
  if (topGuard > 0 && effP > 0.78) {
    effP = effP - (effP - 0.78) * topGuard;
  }
  if (bottomGuard > 0 && effP < 0.22) {
    effP = effP + (0.22 - effP) * bottomGuard;
  }
  return effP;
}

/**
 * Symmetric Scroll-Linked Viewport Focus Heading (GPU-only opacity + x):
 * - Entering bottom edge: opacity 0.42 -> 1, x: -18px -> 0
 * - Centered focus band [0.22..0.78]: 100% crisp (opacity: 1, x: 0)
 * - Exiting top edge: opacity 1 -> 0.42, x: 0 -> -12px
 * - Enforces 0.42 floor (never 0) and top/bottom page guards so first & last headings settle at opacity: 1.
 */
export function ScrollFocusHeading({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureMaxScrollObserver();
    refreshMaxScrollMv();
    const raf = window.requestAnimationFrame(refreshMaxScrollMv);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const {scrollY} = useScroll();

  const opacity = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return 0.42 + (effP / 0.22) * (1 - 0.42);
      }
      if (effP > 0.78) {
        return 1 - ((effP - 0.78) / 0.22) * (1 - 0.42);
      }
      return 1;
    },
  );

  const x = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return -18 * (1 - effP / 0.22);
      }
      if (effP > 0.78) {
        return -12 * ((effP - 0.78) / 0.22);
      }
      return 0;
    },
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{opacity, x}}
      className={`will-change-[transform,opacity] ${className}`}
    >
      {children}
    </motion.div>
  );
}

export const ScrollFocusLine = ScrollFocusHeading;
export const ScrollHeadlineScrub = ScrollFocusHeading;

export function ScrollStaggerCard({
  children,
  className = '',
  hoverLift = false,
  direction = 'up',
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
  direction?: 'up' | 'left';
}) {
  const prefersReduced = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    ensureMaxScrollObserver();
    refreshMaxScrollMv();
    const raf = window.requestAnimationFrame(refreshMaxScrollMv);
    return () => window.cancelAnimationFrame(raf);
  }, []);

  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const {scrollY} = useScroll();

  const scale = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return 0.94 + (effP / 0.22) * (1 - 0.94);
      }
      if (effP > 0.78) {
        return 1 - ((effP - 0.78) / 0.22) * (1 - 0.96);
      }
      return 1;
    },
  );

  const x = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      if (direction !== 'left') return 0;
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return -14 * (1 - effP / 0.22);
      }
      if (effP > 0.78) {
        return -8 * ((effP - 0.78) / 0.22);
      }
      return 0;
    },
  );

  const y = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return (direction === 'left' ? 8 : 14) * (1 - effP / 0.22);
      }
      if (effP > 0.78) {
        return -6 * ((effP - 0.78) / 0.22);
      }
      return 0;
    },
  );

  const opacity = useTransform(
    [scrollYProgress, scrollY, maxScrollMv],
    ([rawP, rawY, rawMaxS]) => {
      const effP = resolveSymmetricFocusProgress(
        Number(rawP),
        Number(rawY),
        Number(rawMaxS),
      );
      if (effP < 0.22) {
        return 0.8 + (effP / 0.22) * (1 - 0.8);
      }
      if (effP > 0.78) {
        return 1 - ((effP - 0.78) / 0.22) * (1 - 0.8);
      }
      return 1;
    },
  );

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{scale, x, y, opacity, transformOrigin: 'center center'}}
      className={`will-change-[transform,opacity] ${className}`}
    >
      {hoverLift ? (
        <motion.div
          whileHover={{
            y: -3,
            transition: APPLE_SPRING,
          }}
          whileTap={{scale: 0.992}}
          className="h-full"
        >
          {children}
        </motion.div>
      ) : (
        children
      )}
    </motion.div>
  );
}

interface KineticScrambleTextProps {
  text: string;
  accentTail?: string;
  className?: string;
  accentClassName?: string;
  durationMs?: number;
  intervalMs?: number;
}

/**
 * Quadra 12 v3.2 — Clean Editorial Heading Typography.
 * Renders the title immediately without character-scramble jitter.
 */
export function KineticScrambleText({
  text,
  accentTail = '',
  className = '',
  accentClassName = 'text-q12-accent',
}: KineticScrambleTextProps) {
  return (
    <span className={`inline ${className}`}>
      <span>{text}</span>
      {accentTail && (
        <>
          {' '}
          <span className={accentClassName}>{accentTail}</span>
        </>
      )}
    </span>
  );
}

export interface LiquidGlassTabItem<T extends string> {
  id: T;
  label: string;
  badge?: string | number;
  icon?: ReactNode;
}

interface LiquidGlassTabsProps<T extends string> {
  items: LiquidGlassTabItem<T>[];
  activeId: T;
  onSelect: (id: T) => void;
  layoutId: string;
  className?: string;
  size?: 'sm' | 'md';
  ariaLabel?: string;
}

/**
 * Quadra 12 v3.2 — Warm Parchment Segmented Tab Control
 * Uses layoutId smooth sliding pill in the warm heritage palette.
 */
export function LiquidGlassTabs<T extends string>({
  items,
  activeId,
  onSelect,
  layoutId,
  className = '',
  size = 'md',
  ariaLabel,
}: LiquidGlassTabsProps<T>) {
  const prefersReduced = useReducedMotion();

  return (
    <div
      role="tablist"
      aria-label={ariaLabel}
      className={`relative box-border inline-flex max-w-full min-w-0 flex-nowrap sm:flex-wrap items-center gap-1 p-1 overflow-x-auto no-scrollbar q12-card-radius liquid-glass-track ${className}`}
    >
      {items.map((item) => {
        const isActive = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={isActive}
            onClick={() => onSelect(item.id)}
            className={`relative box-border overflow-hidden inline-flex items-center justify-center gap-1.5 q12-control-radius font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
              size === 'sm'
                ? 'px-3 py-1.5 text-xs min-h-[34px]'
                : 'px-3.5 py-2 text-xs sm:text-sm min-h-[40px]'
            } ${
              isActive
                ? 'text-q12-accent font-semibold'
                : 'text-q12-secondary hover:text-q12-ink'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={prefersReduced ? {duration: 0.01} : APPLE_SPRING}
                className="absolute inset-px q12-control-radius liquid-glass-pill pointer-events-none"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    isActive ? 'text-q12-accent' : 'opacity-65'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}
