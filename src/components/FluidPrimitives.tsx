import {ReactNode, useEffect, useRef} from 'react';
import {
  motion,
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
  const {scrollYProgress} = useScroll({
    target: ref,
    offset: ['start 96%', 'start 42%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 150,
    damping: 24,
    restDelta: 0.001,
  });
  const scale = useTransform(smoothProgress, [0, 1], [0.955, 1]);
  const y = useTransform(smoothProgress, [0, 1], [32, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.35, 1], [0.62, 0.92, 1]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{scale, y, opacity}}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ScrollParallaxBackdrop({
  children,
  className = '',
  strength = 1,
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
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 24,
    restDelta: 0.001,
  });
  const y = useTransform(smoothProgress, [0, 1], [-28 * strength, 28 * strength]);
  const scale = useTransform(smoothProgress, [0, 0.5, 1], [0.94, 1.07, 0.96]);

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
      style={{y, scale}}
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
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 135,
    damping: 26,
    restDelta: 0.001,
  });
  const y = useTransform(smoothProgress, [0, 1], [-16, 16]);
  const scale = useTransform(smoothProgress, [0, 1], [1.1, 1.02]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <div ref={ref} className={`overflow-hidden ${className}`}>
      <motion.div style={{y, scale}} className="w-full h-full will-change-transform">
        {children}
      </motion.div>
    </div>
  );
}

export function ScrollHeadlineScrub({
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
    offset: ['start 94%', 'start 52%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 165,
    damping: 26,
    restDelta: 0.001,
  });
  const x = useTransform(smoothProgress, [0, 1], [-18, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.45, 1], [0.55, 0.9, 1]);

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      ref={ref}
      style={{x, opacity}}
      className={`will-change-transform ${className}`}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerCard({
  children,
  className = '',
  delay = 0,
  hoverLift = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
}) {
  const prefersReduced = useReducedMotion();

  if (prefersReduced) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      initial={{opacity: 0, y: 26, scale: 0.97}}
      whileInView={{opacity: 1, y: 0, scale: 1}}
      viewport={{once: true, amount: 0.08}}
      whileHover={hoverLift ? {y: -4} : undefined}
      transition={{
        ...APPLE_SPRING,
        delay,
      }}
      className={`will-change-transform ${className}`}
    >
      {children}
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
      className={`inline-flex flex-wrap items-center gap-1 p-1 q12-card-radius bg-q12-elevated/90 border border-q12-border ${className}`}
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
            className={`relative inline-flex items-center justify-center gap-1.5 q12-control-radius font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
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
                className="absolute inset-0 q12-control-radius liquid-glass-pill pointer-events-none"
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
