import {motion, useReducedMotion} from 'motion/react';
import type {StudentAvatarId} from '../data/v3Types';

export interface StudentAvatarMeta {
  id: StudentAvatarId;
  label: string;
  bgClass: string;
  ringClass: string;
  accentHex: string;
  secondaryHex: string;
}

export const STUDENT_AVATARS: readonly StudentAvatarMeta[] = [
  {
    id: 'atom',
    label: 'Quantum Atom',
    bgClass: 'bg-[#fdf1ec] dark:bg-[#2b1a15]',
    ringClass: 'border-[#a64b33]/40',
    accentHex: '#a64b33',
    secondaryHex: '#d4785e',
  },
  {
    id: 'prism',
    label: 'Optics Prism',
    bgClass: 'bg-[#eef4fa] dark:bg-[#162230]',
    ringClass: 'border-[#386996]/40',
    accentHex: '#386996',
    secondaryHex: '#63a4d8',
  },
  {
    id: 'helix',
    label: 'Bio Helix',
    bgClass: 'bg-[#edf5ef] dark:bg-[#14261c]',
    ringClass: 'border-[#3d6b4f]/40',
    accentHex: '#3d6b4f',
    secondaryHex: '#7ab88f',
  },
  {
    id: 'benzene',
    label: 'Aromatic Ring',
    bgClass: 'bg-[#fbf4e6] dark:bg-[#292112]',
    ringClass: 'border-[#b8862d]/45',
    accentHex: '#b8862d',
    secondaryHex: '#e3b252',
  },
  {
    id: 'compass',
    label: 'Euler Compass',
    bgClass: 'bg-[#f4eff9] dark:bg-[#23192e]',
    ringClass: 'border-[#7c5199]/40',
    accentHex: '#7c5199',
    secondaryHex: '#b082cf',
  },
  {
    id: 'phoenix',
    label: 'Solar Phoenix',
    bgClass: 'bg-[#fdf0ea] dark:bg-[#2e1912]',
    ringClass: 'border-[#c4512b]/45',
    accentHex: '#c4512b',
    secondaryHex: '#eba04d',
  },
  {
    id: 'astronaut',
    label: 'Cosmos Explorer',
    bgClass: 'bg-[#edf2f8] dark:bg-[#151e2c]',
    ringClass: 'border-[#345987]/40',
    accentHex: '#345987',
    secondaryHex: '#6fa2de',
  },
  {
    id: 'owl',
    label: 'Scholar Owl',
    bgClass: 'bg-[#f8f3ea] dark:bg-[#262017]',
    ringClass: 'border-[#8f6732]/45',
    accentHex: '#8f6732',
    secondaryHex: '#d4a65a',
  },
  {
    id: 'rocket',
    label: 'Orbital Launch',
    bgClass: 'bg-[#fcefee] dark:bg-[#2b1718]',
    ringClass: 'border-[#b2453b]/45',
    accentHex: '#b2453b',
    secondaryHex: '#e88b5a',
  },
  {
    id: 'lotus',
    label: 'Sacred Lotus',
    bgClass: 'bg-[#f7eff6] dark:bg-[#291827]',
    ringClass: 'border-[#9e4776]/40',
    accentHex: '#9e4776',
    secondaryHex: '#d983b1',
  },
] as const;

const AVATAR_MAP: Record<StudentAvatarId, StudentAvatarMeta> = Object.fromEntries(
  STUDENT_AVATARS.map((item) => [item.id, item]),
) as Record<StudentAvatarId, StudentAvatarMeta>;

export function isValidStudentAvatarId(value?: string): value is StudentAvatarId {
  return Boolean(value && value in AVATAR_MAP);
}

export function resolveStudentAvatarId(
  avatarId?: string,
  seed?: string,
): StudentAvatarId {
  if (isValidStudentAvatarId(avatarId)) {
    return avatarId;
  }
  const cleanSeed = (seed || '').trim();
  if (!cleanSeed) return 'atom';
  let hash = 0;
  for (let i = 0; i < cleanSeed.length; i++) {
    hash = (hash * 31 + cleanSeed.charCodeAt(i)) >>> 0;
  }
  return STUDENT_AVATARS[hash % STUDENT_AVATARS.length].id;
}

export function getStudentAvatarMeta(
  avatarId?: string,
  seed?: string,
): StudentAvatarMeta {
  return AVATAR_MAP[resolveStudentAvatarId(avatarId, seed)];
}

export type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

const SIZE_CLASSES: Record<AvatarSize, string> = {
  xs: 'w-5 h-5',
  sm: 'w-6 h-6',
  md: 'w-8 h-8',
  lg: 'w-10 h-10',
  xl: 'w-11 h-11',
};

interface StudentAvatarBadgeProps {
  avatarId?: string;
  seed?: string;
  size?: AvatarSize;
  className?: string;
  animateIcon?: boolean;
}

export function StudentAvatarBadge({
  avatarId,
  seed,
  size = 'sm',
  className = '',
  animateIcon = true,
}: StudentAvatarBadgeProps) {
  const prefersReduced = useReducedMotion();
  const meta = getStudentAvatarMeta(avatarId, seed);
  const animated = animateIcon && !prefersReduced;

  return (
    <span
      className={`relative inline-flex items-center justify-center rounded-full border shrink-0 overflow-hidden select-none ${SIZE_CLASSES[size]} ${meta.bgClass} ${meta.ringClass} ${className}`}
      aria-hidden="true"
    >
      <svg
        viewBox="0 0 36 36"
        className="w-[82%] h-[82%] overflow-visible"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <AvatarArtwork id={meta.id} meta={meta} animated={animated} />
      </svg>
    </span>
  );
}

function AvatarArtwork({
  id,
  meta,
  animated,
}: {
  id: StudentAvatarId;
  meta: StudentAvatarMeta;
  animated: boolean;
}) {
  const {accentHex: c1, secondaryHex: c2} = meta;

  switch (id) {
    case 'atom':
      return (
        <g>
          <motion.g
            animate={animated ? {rotate: 360} : undefined}
            transition={{repeat: Infinity, duration: 7.5, ease: 'linear'}}
            style={{originX: '18px', originY: '18px'}}
          >
            <ellipse
              cx="18"
              cy="18"
              rx="12.5"
              ry="4.8"
              stroke={c1}
              strokeWidth="1.7"
              transform="rotate(28 18 18)"
            />
            <ellipse
              cx="18"
              cy="18"
              rx="12.5"
              ry="4.8"
              stroke={c2}
              strokeWidth="1.7"
              transform="rotate(-28 18 18)"
            />
            <circle cx="29" cy="18" r="1.9" fill={c1} />
          </motion.g>
          <motion.g
            animate={animated ? {rotate: -360} : undefined}
            transition={{repeat: Infinity, duration: 10, ease: 'linear'}}
            style={{originX: '18px', originY: '18px'}}
          >
            <ellipse
              cx="18"
              cy="18"
              rx="12.5"
              ry="4.8"
              stroke={c1}
              strokeOpacity="0.6"
              strokeWidth="1.4"
              transform="rotate(90 18 18)"
            />
            <circle cx="18" cy="5.5" r="1.7" fill={c2} />
          </motion.g>
          <motion.circle
            cx="18"
            cy="18"
            r="3.2"
            fill={c1}
            animate={animated ? {scale: [1, 1.22, 1]} : undefined}
            transition={{repeat: Infinity, duration: 2.2, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '18px'}}
          />
        </g>
      );

    case 'prism':
      return (
        <g>
          {/* Incident light ray */}
          <motion.line
            x1="3"
            y1="21"
            x2="13.5"
            y2="17.5"
            stroke={c2}
            strokeWidth="1.9"
            strokeLinecap="round"
            animate={animated ? {opacity: [0.6, 1, 0.6]} : undefined}
            transition={{repeat: Infinity, duration: 2.4, ease: 'easeInOut'}}
          />
          {/* Refracted spectrum rays */}
          <motion.g
            animate={animated ? {y: [-0.9, 0.9, -0.9]} : undefined}
            transition={{repeat: Infinity, duration: 2.6, ease: 'easeInOut'}}
          >
            <line x1="22.5" y1="16.5" x2="32.5" y2="12.5" stroke="#c4512b" strokeWidth="1.7" strokeLinecap="round" />
            <line x1="23" y1="18" x2="33" y2="17" stroke="#d4a02c" strokeWidth="1.7" strokeLinecap="round" />
            <line x1="23.5" y1="19.5" x2="32.5" y2="21.5" stroke="#3d8058" strokeWidth="1.7" strokeLinecap="round" />
            <line x1="23.5" y1="21" x2="31.5" y2="25.5" stroke={c1} strokeWidth="1.7" strokeLinecap="round" />
          </motion.g>
          {/* Glass Prism */}
          <motion.polygon
            points="18,6 28,27 8,27"
            fill={c2}
            fillOpacity="0.16"
            stroke={c1}
            strokeWidth="2"
            strokeLinejoin="round"
            animate={animated ? {scale: [1, 1.04, 1]} : undefined}
            transition={{repeat: Infinity, duration: 3.2, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '18px'}}
          />
        </g>
      );

    case 'helix':
      return (
        <motion.g
          animate={animated ? {y: [-1.4, 1.4, -1.4]} : undefined}
          transition={{repeat: Infinity, duration: 2.8, ease: 'easeInOut'}}
        >
          <path
            d="M11 6 C25 10, 25 14, 11 18 C25 22, 25 26, 11 30"
            stroke={c1}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <path
            d="M25 6 C11 10, 11 14, 25 18 C11 22, 11 26, 25 30"
            stroke={c2}
            strokeWidth="2.1"
            strokeLinecap="round"
          />
          <motion.g
            animate={animated ? {scaleX: [1, 0.72, 1]} : undefined}
            transition={{repeat: Infinity, duration: 2.2, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '18px'}}
          >
            <line x1="13" y1="9" x2="23" y2="9" stroke={c1} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="14" y1="15" x2="22" y2="15" stroke={c2} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="14" y1="21" x2="22" y2="21" stroke={c1} strokeWidth="1.4" strokeLinecap="round" />
            <line x1="13" y1="27" x2="23" y2="27" stroke={c2} strokeWidth="1.4" strokeLinecap="round" />
          </motion.g>
        </motion.g>
      );

    case 'benzene':
      return (
        <g>
          <polygon
            points="18,5.5 28.8,11.75 28.8,24.25 18,30.5 7.2,24.25 7.2,11.75"
            fill={c2}
            fillOpacity="0.1"
            stroke={c1}
            strokeWidth="2.1"
            strokeLinejoin="round"
          />
          <motion.g
            animate={animated ? {rotate: 360} : undefined}
            transition={{repeat: Infinity, duration: 9, ease: 'linear'}}
            style={{originX: '18px', originY: '18px'}}
          >
            <circle
              cx="18"
              cy="18"
              r="6.2"
              stroke={c2}
              strokeWidth="1.9"
              strokeDasharray="6 3"
            />
            <circle cx="18" cy="11.8" r="1.5" fill={c1} />
            <circle cx="18" cy="24.2" r="1.5" fill={c1} />
          </motion.g>
          <circle cx="18" cy="18" r="2" fill={c1} />
        </g>
      );

    case 'compass':
      return (
        <g>
          <circle cx="18" cy="19.5" r="10.5" stroke={c1} strokeOpacity="0.28" strokeWidth="1.3" strokeDasharray="2.5 2.5" />
          <motion.g
            animate={animated ? {rotate: [-10, 12, -10]} : undefined}
            transition={{repeat: Infinity, duration: 3.4, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '9px'}}
          >
            <line x1="18" y1="5" x2="18" y2="8.5" stroke={c1} strokeWidth="2" strokeLinecap="round" />
            <circle cx="18" cy="10" r="2.2" fill={c2} stroke={c1} strokeWidth="1.8" />
            <line x1="17" y1="12" x2="11" y2="28.5" stroke={c1} strokeWidth="2.1" strokeLinecap="round" />
            <line x1="19" y1="12" x2="25" y2="28.5" stroke={c1} strokeWidth="2.1" strokeLinecap="round" />
          </motion.g>
          <path d="M12.5 22.5 Q18 25 23.5 22.5" stroke={c2} strokeWidth="1.7" strokeLinecap="round" />
        </g>
      );

    case 'phoenix':
      return (
        <g>
          {/* Radiant crest aura */}
          <motion.circle
            cx="18"
            cy="18"
            r="11.5"
            stroke={c2}
            strokeOpacity="0.35"
            strokeWidth="1.3"
            animate={animated ? {scale: [0.94, 1.08, 0.94], opacity: [0.4, 0.85, 0.4]} : undefined}
            transition={{repeat: Infinity, duration: 2.6, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '18px'}}
          />
          {/* Left & right soaring wings */}
          <motion.path
            d="M17.5 19 C13.5 13, 8 10, 5.5 13 C8.5 16.5, 11 19.5, 15.5 21.5"
            fill={c2}
            fillOpacity="0.28"
            stroke={c1}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={animated ? {rotate: [0, -7, 0]} : undefined}
            transition={{repeat: Infinity, duration: 2.1, ease: 'easeInOut'}}
            style={{originX: '17.5px', originY: '20px'}}
          />
          <motion.path
            d="M18.5 19 C22.5 13, 28 10, 30.5 13 C27.5 16.5, 25 19.5, 20.5 21.5"
            fill={c2}
            fillOpacity="0.28"
            stroke={c1}
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={animated ? {rotate: [0, 7, 0]} : undefined}
            transition={{repeat: Infinity, duration: 2.1, ease: 'easeInOut'}}
            style={{originX: '18.5px', originY: '20px'}}
          />
          {/* Phoenix head & tail flame */}
          <path
            d="M18 8 L20.4 13 L18 28 L15.6 13 Z"
            fill={c1}
          />
          <circle cx="18" cy="11.5" r="1.2" fill="#fff7ec" />
        </g>
      );

    case 'astronaut':
      return (
        <g>
          {/* Orbiting star */}
          <motion.g
            animate={animated ? {rotate: 360} : undefined}
            transition={{repeat: Infinity, duration: 8, ease: 'linear'}}
            style={{originX: '18px', originY: '18px'}}
          >
            <circle cx="18" cy="4.2" r="1.4" fill={c2} />
            <circle cx="31.5" cy="19" r="1.1" fill={c1} />
          </motion.g>
          {/* Helmet */}
          <motion.g
            animate={animated ? {y: [-1.1, 1.1, -1.1]} : undefined}
            transition={{repeat: Infinity, duration: 3.1, ease: 'easeInOut'}}
          >
            <circle cx="18" cy="18.5" r="10.2" fill={c2} fillOpacity="0.16" stroke={c1} strokeWidth="2" />
            {/* Visor */}
            <rect x="11.2" y="13.8" width="13.6" height="8.5" rx="4.2" fill={c1} />
            {/* Visor shine */}
            <motion.path
              d="M14 16.2 Q16.5 15.2 19.5 16.2"
              stroke="#ffffff"
              strokeWidth="1.5"
              strokeLinecap="round"
              animate={animated ? {opacity: [0.45, 0.95, 0.45]} : undefined}
              transition={{repeat: Infinity, duration: 2.2, ease: 'easeInOut'}}
            />
            <line x1="18" y1="6.2" x2="18" y2="8.3" stroke={c1} strokeWidth="1.8" strokeLinecap="round" />
          </motion.g>
        </g>
      );

    case 'owl':
      return (
        <motion.g
          animate={animated ? {rotate: [-3, 3, -3]} : undefined}
          transition={{repeat: Infinity, duration: 3.8, ease: 'easeInOut'}}
          style={{originX: '18px', originY: '24px'}}
        >
          {/* Ear tufts + head */}
          <path
            d="M9.5 10 L13.5 13 C15.2 12.2 20.8 12.2 22.5 13 L26.5 10 L27.5 18.5 C27.5 24.5 23.2 28.5 18 28.5 C12.8 28.5 8.5 24.5 8.5 18.5 Z"
            fill={c2}
            fillOpacity="0.2"
            stroke={c1}
            strokeWidth="1.9"
            strokeLinejoin="round"
          />
          {/* Scholar glasses / eyes */}
          <circle cx="14" cy="18" r="3.4" fill="#ffffff" stroke={c1} strokeWidth="1.6" />
          <circle cx="22" cy="18" r="3.4" fill="#ffffff" stroke={c1} strokeWidth="1.6" />
          <motion.g
            animate={animated ? {scaleY: [1, 1, 0.12, 1, 1]} : undefined}
            transition={{repeat: Infinity, duration: 4.2, times: [0, 0.44, 0.48, 0.52, 1]}}
            style={{originX: '18px', originY: '18px'}}
          >
            <circle cx="14" cy="18" r="1.4" fill={c1} />
            <circle cx="22" cy="18" r="1.4" fill={c1} />
          </motion.g>
          {/* Beak */}
          <polygon points="18,20 19.7,22.8 16.3,22.8" fill={c2} stroke={c1} strokeWidth="1" strokeLinejoin="round" />
        </motion.g>
      );

    case 'rocket':
      return (
        <g>
          <motion.g
            animate={animated ? {y: [-1.4, 1.2, -1.4], x: [0.5, -0.5, 0.5]} : undefined}
            transition={{repeat: Infinity, duration: 2.2, ease: 'easeInOut'}}
          >
            {/* Thrust flame */}
            <motion.path
              d="M15.8 25.5 L18 31.8 L20.2 25.5 Z"
              fill={c2}
              animate={animated ? {scaleY: [0.78, 1.18, 0.78]} : undefined}
              transition={{repeat: Infinity, duration: 0.65, ease: 'easeInOut'}}
              style={{originX: '18px', originY: '25.5px'}}
            />
            {/* Fins */}
            <path d="M13 20 L8.8 25.2 L13.8 24.5 Z" fill={c1} />
            <path d="M23 20 L27.2 25.2 L22.2 24.5 Z" fill={c1} />
            {/* Body */}
            <path
              d="M18 6 C22.2 10.5 23 16.8 21.8 25 H14.2 C13 16.8 13.8 10.5 18 6 Z"
              fill={c2}
              fillOpacity="0.24"
              stroke={c1}
              strokeWidth="1.9"
              strokeLinejoin="round"
            />
            {/* Window */}
            <circle cx="18" cy="15.5" r="2.5" fill={c1} />
            <circle cx="17.3" cy="14.9" r="0.8" fill="#ffffff" />
          </motion.g>
        </g>
      );

    case 'lotus':
      return (
        <g>
          <motion.path
            d="M18 26 C11 25 6.5 20.5 7 15 C11.5 15.8 14.8 18.8 17 24.5"
            fill={c2}
            fillOpacity="0.28"
            stroke={c1}
            strokeWidth="1.7"
            strokeLinejoin="round"
            animate={animated ? {rotate: [0, -5, 0]} : undefined}
            transition={{repeat: Infinity, duration: 3.4, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '26px'}}
          />
          <motion.path
            d="M18 26 C25 25 29.5 20.5 29 15 C24.5 15.8 21.2 18.8 19 24.5"
            fill={c2}
            fillOpacity="0.28"
            stroke={c1}
            strokeWidth="1.7"
            strokeLinejoin="round"
            animate={animated ? {rotate: [0, 5, 0]} : undefined}
            transition={{repeat: Infinity, duration: 3.4, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '26px'}}
          />
          <motion.path
            d="M18 8 C22 13.5 22.5 20 18 26.5 C13.5 20 14 13.5 18 8 Z"
            fill={c1}
            fillOpacity="0.85"
            stroke={c1}
            strokeWidth="1.4"
            animate={animated ? {scale: [1, 1.05, 1]} : undefined}
            transition={{repeat: Infinity, duration: 3.4, ease: 'easeInOut'}}
            style={{originX: '18px', originY: '25px'}}
          />
          <line x1="12" y1="28.5" x2="24" y2="28.5" stroke={c1} strokeWidth="1.6" strokeLinecap="round" />
        </g>
      );
  }
}

interface AnimatedAvatarPickerProps {
  selectedId: StudentAvatarId;
  onSelect: (avatarId: StudentAvatarId) => void;
  compact?: boolean;
}

export function AnimatedAvatarPicker({
  selectedId,
  onSelect,
  compact = false,
}: AnimatedAvatarPickerProps) {
  return (
    <div
      role="radiogroup"
      aria-label="Choose an animated iconic avatar"
      className={`grid grid-cols-5 ${compact ? 'gap-1.5' : 'gap-2'}`}
    >
      {STUDENT_AVATARS.map((item) => {
        const selected = item.id === selectedId;
        return (
          <motion.button
            key={item.id}
            type="button"
            role="radio"
            aria-checked={selected}
            aria-label={item.label}
            title={item.label}
            whileHover={{scale: 1.06}}
            whileTap={{scale: 0.93}}
            transition={{type: 'spring', stiffness: 400, damping: 26}}
            onClick={() => onSelect(item.id)}
            className={`group flex flex-col items-center justify-center rounded-xl border transition-all focus-visible:outline-2 focus-visible:outline-q12-accent ${
              compact ? 'py-1.5 px-1' : 'py-2 px-1'
            } ${
              selected
                ? 'border-q12-accent bg-q12-accent-soft ring-2 ring-q12-accent/35 shadow-xs'
                : 'border-q12-border bg-q12-subtle hover:border-q12-border-strong'
            }`}
          >
            <StudentAvatarBadge
              avatarId={item.id}
              size={compact ? 'md' : 'lg'}
              animateIcon={true}
            />
            {!compact && (
              <span
                className={`mt-1 text-[9px] leading-tight truncate max-w-full px-0.5 ${
                  selected ? 'font-semibold text-q12-accent' : 'text-q12-muted'
                }`}
              >
                {item.label.split(' ').pop()}
              </span>
            )}
          </motion.button>
        );
      })}
    </div>
  );
}
