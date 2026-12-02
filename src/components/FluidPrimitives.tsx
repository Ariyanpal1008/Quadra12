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
    offset: ['start 92%', 'start 35%'],
  });
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 160,
    damping: 26,
    restDelta: 0.001,
  });
  const scale = useTransform(smoothProgress, [0, 1], [0.975, 1]);
  const y = useTransform(smoothProgress, [0, 1], [18, 0]);
  const opacity = useTransform(smoothProgress, [0, 0.35, 1], [0.84, 0.96, 1]);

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
  accentClassName = 'text-[#A64B33] dark:text-[#D4785E]',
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
      className={`inline-flex flex-wrap items-center gap-1 p-1 rounded-2xl bg-[#EAE4D7]/90 dark:bg-[#24201C]/90 border border-[#DDD6C7] dark:border-[#332E28] ${className}`}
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
            className={`relative inline-flex items-center justify-center gap-1.5 rounded-xl font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer active:scale-[0.98] ${
              size === 'sm'
                ? 'px-3 py-1.5 text-xs min-h-[34px]'
                : 'px-3.5 py-2 text-xs sm:text-sm min-h-[40px]'
            } ${
              isActive
                ? 'text-[#A64B33] dark:text-[#D4785E] font-semibold'
                : 'text-[#575048] dark:text-[#CBC3B6] hover:text-[#1E1B18] dark:hover:text-[#F5F2EB]'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId={layoutId}
                transition={prefersReduced ? {duration: 0.01} : APPLE_SPRING}
                className="absolute inset-0 rounded-xl liquid-glass-pill pointer-events-none"
              />
            )}
            <span className="relative z-10 inline-flex items-center gap-1.5">
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined && (
                <span
                  className={`font-mono text-[10px] tabular-nums ${
                    isActive ? 'text-[#A64B33] dark:text-[#D4785E]' : 'opacity-65'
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
