import {ReactNode, useEffect} from 'react';
import {
  motion,
  useMotionValue,
  useReducedMotion,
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
  return <div className={className}>{children}</div>;
}

export function ScrollParallaxBackdrop({
  children,
  className = '',
}: {
  children?: ReactNode;
  className?: string;
  strength?: number;
}) {
  return (
    <div aria-hidden="true" className={className}>
      {children}
    </div>
  );
}

export function ScrollParallaxMedia({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={`overflow-hidden ${className}`}>
      {children}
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
  return <div className={className}>{children}</div>;
}

export function ScrollStaggerCard({
  children,
  className = '',
  hoverLift = false,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  hoverLift?: boolean;
}) {
  return (
    <div
      className={`${hoverLift ? 'transition-transform duration-200 hover:-translate-y-0.5' : ''} ${className}`}
    >
      {children}
    </div>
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
