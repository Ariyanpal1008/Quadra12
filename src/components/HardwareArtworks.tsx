import {useReducedMotion} from 'motion/react';
import {type SubjectId} from '../data/pcmbData';

interface HardwareArtworkProps {
  subjectId: SubjectId;
  className?: string;
  compact?: boolean;
}

/**
 * Quadra 12 — Studio Hardware Subject Schematics (Warm Heritage Espresso / Terracotta)
 */
export function HardwareArtwork({
  subjectId,
  className = '',
  compact = false,
}: HardwareArtworkProps) {
  const prefersReduced = useReducedMotion();
  const uid = `hw-${subjectId}-${compact ? 'sm' : 'lg'}`;
  const bgColor = '#181613';
  const inkColor = '#F5F2EB';
  const inkSoft = 'rgba(245,242,235,0.45)';
  const inkFaint = 'rgba(245,242,235,0.22)';
  const mutedColor = '#9C9387';
  const accent = '#D4785E';
  const accentLight = '#E38A71';
  const accentGlow =
    'radial-gradient(circle, rgba(212,120,94,0.22) 0%, rgba(212,120,94,0) 70%)';

  return (
    <div
      className={`relative overflow-hidden select-none ${className}`}
      style={{backgroundColor: bgColor, color: inkColor}}
      aria-hidden="true"
    >
      {/* Academic blueprint graph-paper grid + micro-dot alignment */}
      <div
        className="absolute inset-0 pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(to right, rgba(245,242,235,0.065) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,242,235,0.065) 1px, transparent 1px), radial-gradient(rgba(255,255,255,0.16) 1px, transparent 1px)`,
          backgroundSize: compact ? '14px 14px' : '18px 18px',
        }}
      />
      {/* Subtle accent ambient corner glow */}
      <div
        className="absolute -bottom-8 -right-8 w-36 h-36 rounded-full pointer-events-none"
        style={{background: accentGlow}}
      />

      {subjectId === 'physics' && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          <defs>
            <linearGradient id={`${uid}-beam`} x1="16" y1="92" x2="265" y2="58" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor={accent} stopOpacity="0.15" />
              <stop offset="45%" stopColor={accent} stopOpacity="1" />
              <stop offset="100%" stopColor={accentLight} stopOpacity="0.95" />
            </linearGradient>
            <filter id={`${uid}-glow`} x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.8" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          {/* Horizontal baseline & measurement ticks */}
          <line x1="20" y1="132" x2="260" y2="132" stroke="rgba(255,255,255,0.16)" strokeWidth="1" />
          {[40, 80, 120, 160, 200, 240].map((x) => (
            <line key={x} x1={x} y1="129" x2={x} y2="135" stroke="rgba(255,255,255,0.28)" strokeWidth="1" />
          ))}

          {/* Incident laser beam */}
          <line
            x1="16"
            y1="96"
            x2="112"
            y2="82"
            stroke={`url(#${uid}-beam)`}
            strokeWidth="2.4"
            filter={`url(#${uid}-glow)`}
          />
          {!prefersReduced && (
            <circle r="2.6" fill={accent} filter={`url(#${uid}-glow)`}>
              <animateMotion dur="2.2s" repeatCount="indefinite" path="M 16 96 L 112 82 L 166 76 L 260 52" />
            </circle>
          )}

          {/* Dispersed beams inside & exiting prism */}
          <line x1="112" y1="82" x2="165" y2="75" stroke={accentLight} strokeWidth="1.8" strokeOpacity="0.9" />
          <line x1="165" y1="75" x2="262" y2="48" stroke={accent} strokeWidth="2.4" filter={`url(#${uid}-glow)`} />
          <line x1="165" y1="75" x2="262" y2="70" stroke={accentLight} strokeWidth="1.6" strokeOpacity="0.85" />
          <line x1="165" y1="75" x2="262" y2="92" stroke={inkColor} strokeWidth="1.2" strokeOpacity="0.65" />
          <line x1="165" y1="75" x2="262" y2="114" stroke={mutedColor} strokeWidth="1" strokeOpacity="0.4" />

          {/* Isometric Optical Prism */}
          <polygon
            points="140,26 88,118 192,118"
            fill="rgba(255,255,255,0.04)"
            stroke={inkColor}
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <polygon
            points="140,26 192,118 206,108 154,18"
            fill="rgba(255,255,255,0.03)"
            stroke={inkSoft}
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <line x1="140" y1="26" x2="154" y2="18" stroke={inkSoft} strokeWidth="1.1" />
          <circle cx="112" cy="82" r="3" fill={accent} />
          <circle cx="165" cy="75" r="3" fill={accent} />

          {/* Angle marker & HUD label */}
          <path d="M 102 84 A 14 14 0 0 1 107 72" stroke={inkSoft} strokeWidth="1" strokeDasharray="2 2" />
          <text x="20" y="26" fill={accent} fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            01 // OPTICS_EM
          </text>
          <text x="20" y="148" fill="rgba(255,255,255,0.55)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            n₁ sinθ₁ = n₂ sinθ₂
          </text>
        </svg>
      )}

      {subjectId === 'chemistry' && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Outer orbital rings */}
          <g transform="translate(148 80)">
            <ellipse
              cx="0"
              cy="0"
              rx="64"
              ry="24"
              transform="rotate(-24)"
              stroke="rgba(255,255,255,0.28)"
              strokeWidth="1.1"
              strokeDasharray="3 3"
            />
            <ellipse
              cx="0"
              cy="0"
              rx="64"
              ry="24"
              transform="rotate(24)"
              stroke={accent}
              strokeOpacity="0.65"
              strokeWidth="1.3"
            />
            {!prefersReduced && (
              <g transform="rotate(24)">
                <circle r="3.2" fill={accent}>
                  <animateMotion dur="3.6s" repeatCount="indefinite" path="M -64 0 A 64 24 0 1 0 64 0 A 64 24 0 1 0 -64 0" />
                </circle>
              </g>
            )}
            {!prefersReduced && (
              <g transform="rotate(-24)">
                <circle r="2.6" fill={inkColor}>
                  <animateMotion dur="4.4s" repeatCount="indefinite" path="M 64 0 A 64 24 0 1 0 -64 0 A 64 24 0 1 0 64 0" />
                </circle>
              </g>
            )}

            {/* Octahedral [ML6] wireframe crystal */}
            <polygon
              points="0,-44 42,-10 0,44 -42,10"
              stroke={inkColor}
              strokeWidth="1.5"
              fill="rgba(255,255,255,0.03)"
            />
            <polygon
              points="0,-44 26,18 -26,-18"
              stroke={inkSoft}
              strokeWidth="1"
              strokeDasharray="2 2"
            />
            <line x1="-42" y1="10" x2="42" y2="-10" stroke={inkSoft} strokeWidth="1" />
            <line x1="0" y1="-44" x2="0" y2="44" stroke={inkSoft} strokeWidth="1" />

            {/* Ligand vertices */}
            {[
              [0, -44],
              [0, 44],
              [42, -10],
              [-42, 10],
              [26, 18],
              [-26, -18],
            ].map(([cx, cy], idx) => (
              <circle
                key={idx}
                cx={cx}
                cy={cy}
                r="4"
                fill={bgColor}
                stroke={inkColor}
                strokeWidth="1.5"
              />
            ))}

            {/* Glowing Central Metal Ion */}
            <circle cx="0" cy="0" r="11" fill={accent} fillOpacity="0.22" />
            <circle cx="0" cy="0" r="6" fill={accent} />
          </g>

          <text x="20" y="26" fill={accent} fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            02 // LATTICE_[ML6]
          </text>
          <text x="20" y="148" fill="rgba(255,255,255,0.55)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            Δ₀ · d²sp³ / sp³d²
          </text>
        </svg>
      )}

      {subjectId === 'biology' && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* DNA Double Helix rotated horizontally across schematic */}
          <g>
            {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9].map((i) => {
              const x = 44 + i * 22;
              const phase = i * 0.72;
              const y1 = 80 + Math.sin(phase) * 32;
              const y2 = 80 - Math.sin(phase) * 32;
              const isAccent = i % 2 === 0;
              return (
                <g key={i}>
                  <line
                    x1={x}
                    y1={y1}
                    x2={x}
                    y2={y2}
                    stroke={isAccent ? accent : inkSoft}
                    strokeWidth={isAccent ? '2' : '1.3'}
                    strokeOpacity={isAccent ? '0.92' : '0.7'}
                  >
                    {!prefersReduced && (
                      <animate
                        attributeName="opacity"
                        values="0.4;1;0.4"
                        dur={`${2.1 + (i % 3) * 0.45}s`}
                        repeatCount="indefinite"
                      />
                    )}
                  </line>
                  <circle cx={x} cy={y1} r="3.4" fill={inkColor} />
                  <circle cx={x} cy={y2} r="3.4" fill={isAccent ? accent : mutedColor} />
                </g>
              );
            })}

            {/* Continuous helical backbones */}
            <path
              d="M 36 80 Q 64 38, 92 80 T 148 80 T 204 80 T 260 80"
              stroke={inkColor}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
            <path
              d="M 36 80 Q 64 122, 92 80 T 148 80 T 204 80 T 260 80"
              stroke={accent}
              strokeWidth="2.1"
              strokeLinecap="round"
            />
          </g>

          <text x="20" y="26" fill={accent} fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            03 // HELIX_5′→3′
          </text>
          <text x="20" y="148" fill="rgba(255,255,255,0.55)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            A≡T · G≡C · 3.4 nm PITCH
          </text>
        </svg>
      )}

      {subjectId === 'maths' && (
        <svg
          viewBox="0 0 280 160"
          className="relative z-10 w-full h-full"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* 3D Isometric Coordinate Axes */}
          <line x1="140" y1="84" x2="140" y2="24" stroke="rgba(255,255,255,0.55)" strokeWidth="1.2" />
          <line x1="140" y1="84" x2="245" y2="112" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />
          <line x1="140" y1="84" x2="40" y2="116" stroke="rgba(255,255,255,0.45)" strokeWidth="1.2" />

          {/* Stacked 3D wireframe surface contours */}
          {[-2, -1, 0, 1, 2].map((row) => {
            const dy = row * 9;
            const dx = row * 12;
            const isActive = row === 0 || row === 1;
            return (
              <path
                key={row}
                d={`M ${58 + dx} ${96 + dy} Q ${104 + dx} ${50 + dy}, ${142 + dx} ${78 + dy} T ${224 + dx * 0.4} ${68 + dy}`}
                stroke={isActive ? accent : inkSoft}
                strokeWidth={row === 0 ? '2.4' : '1.3'}
              >
                {!prefersReduced && row === 0 && (
                  <animate
                    attributeName="d"
                    values="M 58 96 Q 104 50, 142 78 T 224 68; M 58 90 Q 104 64, 142 72 T 224 76; M 58 96 Q 104 50, 142 78 T 224 68"
                    dur="4.0s"
                    repeatCount="indefinite"
                  />
                )}
              </path>
            );
          })}

          {/* Cross-rib wireframe lines */}
          {[76, 108, 140, 174, 204].map((x, idx) => (
            <line
              key={x}
              x1={x - 16}
              y1={82 - (idx % 2) * 8}
              x2={x + 16}
              y2={106 - (idx % 2) * 6}
              stroke={inkFaint}
              strokeWidth="1"
            />
          ))}

          {/* Tangent / Saddle peak dot */}
          <circle cx="142" cy="78" r="4" fill={accent} />
          <circle cx="142" cy="78" r="9" stroke={accent} strokeOpacity="0.45" strokeWidth="1.2" />

          <text x="20" y="26" fill={accent} fontSize="9" fontFamily="IBM Plex Mono, monospace" letterSpacing="1.6">
            04 // SURFACE_∫f(x)
          </text>
          <text x="20" y="148" fill="rgba(255,255,255,0.55)" fontSize="8.5" fontFamily="IBM Plex Mono, monospace">
            z = sin(x)·cos(y) · ℝ³
          </text>
        </svg>
      )}
    </div>
  );
}
