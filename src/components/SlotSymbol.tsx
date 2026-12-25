import React, { useId } from 'react';
import type { SymbolId } from '../types/slot';

interface SlotSymbolProps {
  symbol: SymbolId;
  className?: string;
}

/**
 * High-gloss, 3D-styled custom SVG casino icons with layered gradients,
 * metallic bevels, specular reflections, and soft drop shadows.
 */
export const SlotSymbol: React.FC<SlotSymbolProps> = ({ symbol, className = 'w-full h-full' }) => {
  const uid = useId().replace(/:/g, '');

  switch (symbol) {
    case 'bell':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Gouden Bel">
          <defs>
            <linearGradient id={`bell-body-${uid}`} x1="15%" y1="10%" x2="85%" y2="90%">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="22%" stopColor="#ffd859" />
              <stop offset="52%" stopColor="#d9910b" />
              <stop offset="78%" stopColor="#8f5403" />
              <stop offset="100%" stopColor="#f5c542" />
            </linearGradient>
            <linearGradient id={`bell-rim-${uid}`} x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#7a4602" />
              <stop offset="28%" stopColor="#ffe88a" />
              <stop offset="58%" stopColor="#d68b09" />
              <stop offset="85%" stopColor="#fff4b8" />
              <stop offset="100%" stopColor="#6e3d02" />
            </linearGradient>
            <radialGradient id={`bell-clapper-${uid}`} cx="35%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#fff9d6" />
              <stop offset="45%" stopColor="#f5b82e" />
              <stop offset="100%" stopColor="#7d4600" />
            </radialGradient>
            <filter id={`bell-sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000" floodOpacity="0.65" />
            </filter>
          </defs>
          <g transform="rotate(-14 60 60)" filter={`url(#bell-sh-${uid})`}>
            {/* Top ring */}
            <circle cx="60" cy="20" r="9" fill="none" stroke={`url(#bell-rim-${uid})`} strokeWidth="5" />
            {/* Crown stem */}
            <rect x="52" y="23" width="16" height="9" rx="4" fill={`url(#bell-body-${uid})`} stroke="#7a4602" strokeWidth="1.5" />
            {/* Bell dome */}
            <path
              d="M60 28 C39 28 31 44 29 63 C27 77 19 85 16 90 C14 93 17 97 22 97 L98 97 C103 97 106 93 104 90 C101 85 93 77 91 63 C89 44 81 28 60 28 Z"
              fill={`url(#bell-body-${uid})`}
              stroke="#6a3a00"
              strokeWidth="2.2"
            />
            {/* Bottom flared rim */}
            <ellipse cx="60" cy="94" rx="43" ry="11" fill="#4f2900" stroke="#7a4602" strokeWidth="1.8" />
            <ellipse cx="60" cy="91" rx="41" ry="8.5" fill={`url(#bell-rim-${uid})`} />
            <ellipse cx="60" cy="95" rx="34" ry="6.5" fill="#3a1c00" />
            {/* Clapper */}
            <circle cx="60" cy="99" r="10.5" fill={`url(#bell-clapper-${uid})`} stroke="#5d3100" strokeWidth="1.5" />
            <circle cx="56" cy="95" r="3" fill="#fff9d6" opacity="0.85" />
            {/* Specular gloss curve */}
            <path
              d="M44 41 C38 51 36 65 34 78"
              fill="none"
              stroke="#fffbe0"
              strokeWidth="6"
              strokeLinecap="round"
              opacity="0.72"
            />
            <path
              d="M52 38 C49 44 48 50 47 56"
              fill="none"
              stroke="#ffffff"
              strokeWidth="2.5"
              strokeLinecap="round"
              opacity="0.8"
            />
            {/* Embossed band */}
            <path
              d="M27 80 Q60 88 93 80"
              fill="none"
              stroke="#784100"
              strokeWidth="2.5"
              opacity="0.65"
            />
            <path
              d="M28 77 Q60 85 92 77"
              fill="none"
              stroke="#fff2aa"
              strokeWidth="2"
              opacity="0.7"
            />
          </g>
        </svg>
      );

    case 'seven':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Rode Zeven">
          <defs>
            <linearGradient id={`seven-gold-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="30%" stopColor="#f8c842" />
              <stop offset="65%" stopColor="#9e5d06" />
              <stop offset="100%" stopColor="#ffe580" />
            </linearGradient>
            <linearGradient id={`seven-red-${uid}`} x1="20%" y1="0%" x2="80%" y2="100%">
              <stop offset="0%" stopColor="#ff6b6b" />
              <stop offset="28%" stopColor="#e61c1c" />
              <stop offset="70%" stopColor="#9c0909" />
              <stop offset="100%" stopColor="#5e0303" />
            </linearGradient>
            <linearGradient id={`seven-gloss-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#ff9494" stopOpacity="0" />
            </linearGradient>
            <filter id={`seven-sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="6" stdDeviation="4" floodColor="#000" floodOpacity="0.7" />
            </filter>
          </defs>
          <g filter={`url(#seven-sh-${uid})`}>
            {/* 3D dark extrusion */}
            <path
              d="M25 22 L97 22 L97 41 C80 58 67 80 61 106 L34 106 C39 81 52 58 70 40 L37 40 L37 48 L22 48 Z"
              transform="translate(2 4)"
              fill="#451900"
            />
            {/* Thick gold border */}
            <path
              d="M25 20 L97 20 L97 39 C80 56 67 78 61 104 L34 104 C39 79 52 56 70 38 L37 38 L37 46 L22 46 Z"
              fill={`url(#seven-gold-${uid})`}
              stroke="#5c2d00"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            {/* Inner crimson beveled face */}
            <path
              d="M30 25 L91 25 L91 36 C74 54 61 75 56 98 L40 98 C45 75 58 53 77 33 L32 33 L32 41 L28 41 Z"
              fill={`url(#seven-red-${uid})`}
              stroke="#ff9e9e"
              strokeWidth="1.2"
              strokeLinejoin="round"
            />
            {/* High-gloss highlight streaks */}
            <path
              d="M34 28 L87 28 L87 33 L34 33 Z"
              fill={`url(#seven-gloss-${uid})`}
              opacity="0.78"
            />
            <path
              d="M84 36 C70 53 59 71 53 93 L47 93 C53 71 64 53 79 36 Z"
              fill="#ffbfbf"
              opacity="0.32"
            />
            {/* Sparkle star on top right corner */}
            <path
              d="M93 15 L95.5 22 L102 24.5 L95.5 27 L93 34 L90.5 27 L84 24.5 L90.5 22 Z"
              fill="#fffde7"
            />
          </g>
        </svg>
      );

    case 'cherry':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Kersen">
          <defs>
            <radialGradient id={`ch-ball-${uid}`} cx="32%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#ff9a9e" />
              <stop offset="22%" stopColor="#f0263b" />
              <stop offset="68%" stopColor="#9e0419" />
              <stop offset="100%" stopColor="#4f000a" />
            </radialGradient>
            <linearGradient id={`ch-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a3e635" />
              <stop offset="45%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
            <filter id={`ch-sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000" floodOpacity="0.68" />
            </filter>
          </defs>
          <g filter={`url(#ch-sh-${uid})`}>
            {/* Stems */}
            <path
              d="M41 64 C44 42 57 26 70 15"
              fill="none"
              stroke="#4d7c0f"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M41 64 C44 42 57 26 70 15"
              fill="none"
              stroke="#a3e635"
              strokeWidth="2"
              strokeLinecap="round"
              transform="translate(-1, -1)"
            />
            <path
              d="M80 71 C79 50 75 30 70 15"
              fill="none"
              stroke="#3f6212"
              strokeWidth="5.5"
              strokeLinecap="round"
            />
            <path
              d="M80 71 C79 50 75 30 70 15"
              fill="none"
              stroke="#bef264"
              strokeWidth="2"
              strokeLinecap="round"
              transform="translate(-1, -1)"
            />
            {/* Leaves */}
            <path
              d="M68 18 C50 10 34 18 29 31 C45 35 61 29 68 18 Z"
              fill={`url(#ch-leaf-${uid})`}
              stroke="#14532d"
              strokeWidth="1.5"
            />
            <path
              d="M67 20 C52 20 40 24 33 29"
              fill="none"
              stroke="#d9f99d"
              strokeWidth="1.2"
              opacity="0.7"
            />
            <path
              d="M71 17 C86 12 100 18 103 29 C89 35 76 29 71 17 Z"
              fill={`url(#ch-leaf-${uid})`}
              stroke="#14532d"
              strokeWidth="1.5"
            />
            <path
              d="M73 18 C84 20 94 23 100 27"
              fill="none"
              stroke="#d9f99d"
              strokeWidth="1.2"
              opacity="0.7"
            />
            {/* Left cherry */}
            <circle cx="41" cy="74" r="24" fill={`url(#ch-ball-${uid})`} stroke="#450008" strokeWidth="2" />
            <ellipse cx="33" cy="64" rx="7.5" ry="4.8" transform="rotate(-32 33 64)" fill="#ffffff" opacity="0.82" />
            <circle cx="43" cy="59" r="2.2" fill="#ffe4e6" opacity="0.9" />
            <path d="M27 84 C34 92 48 93 56 85" fill="none" stroke="#ff7a8a" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
            {/* Right cherry */}
            <circle cx="80" cy="80" r="23" fill={`url(#ch-ball-${uid})`} stroke="#450008" strokeWidth="2" />
            <ellipse cx="72" cy="70" rx="7" ry="4.5" transform="rotate(-30 72 70)" fill="#ffffff" opacity="0.85" />
            <circle cx="82" cy="65" r="2" fill="#ffe4e6" opacity="0.9" />
            <path d="M67 90 C74 97 87 98 95 90" fill="none" stroke="#ff7a8a" strokeWidth="2.5" strokeLinecap="round" opacity="0.45" />
          </g>
        </svg>
      );

    case 'lemon':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Citroen">
          <defs>
            <radialGradient id={`lem-body-${uid}`} cx="35%" cy="28%" r="72%">
              <stop offset="0%" stopColor="#fefce8" />
              <stop offset="22%" stopColor="#fef08a" />
              <stop offset="56%" stopColor="#facc15" />
              <stop offset="86%" stopColor="#ca8a04" />
              <stop offset="100%" stopColor="#854d0e" />
            </radialGradient>
            <linearGradient id={`lem-leaf-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#a3e635" />
              <stop offset="48%" stopColor="#16a34a" />
              <stop offset="100%" stopColor="#14532d" />
            </linearGradient>
            <filter id={`lem-sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000" floodOpacity="0.65" />
            </filter>
          </defs>
          <g filter={`url(#lem-sh-${uid})`}>
            {/* Leaf */}
            <path
              d="M84 36 C96 34 106 49 102 68 C89 65 81 52 84 36 Z"
              fill={`url(#lem-leaf-${uid})`}
              stroke="#14532d"
              strokeWidth="1.6"
            />
            <path d="M86 39 C92 48 97 57 100 65" fill="none" stroke="#d9f99d" strokeWidth="1.5" opacity="0.7" />
            {/* Lemon body tilted */}
            <g transform="rotate(-32 56 62)">
              <path
                d="M15 62 C18 32 39 24 56 24 C73 24 94 32 97 62 C102 64 103 69 97 71 C92 94 72 100 56 100 C40 100 20 94 15 71 C9 69 10 64 15 62 Z"
                fill={`url(#lem-body-${uid})`}
                stroke="#713f12"
                strokeWidth="2"
              />
              {/* Specular gloss highlight */}
              <ellipse cx="44" cy="43" rx="18" ry="8" transform="rotate(-8 44 43)" fill="#ffffff" opacity="0.75" />
              <ellipse cx="64" cy="41" rx="5" ry="2.5" fill="#ffffff" opacity="0.65" />
              {/* Subtle citrus dimples */}
              <g fill="#a16207" opacity="0.32">
                <circle cx="32" cy="70" r="1.4" />
                <circle cx="42" cy="78" r="1.6" />
                <circle cx="54" cy="83" r="1.5" />
                <circle cx="67" cy="79" r="1.4" />
                <circle cx="77" cy="70" r="1.6" />
                <circle cx="50" cy="69" r="1.3" />
                <circle cx="63" cy="66" r="1.4" />
                <circle cx="38" cy="58" r="1.2" />
                <circle cx="72" cy="56" r="1.3" />
              </g>
            </g>
          </g>
        </svg>
      );

    case 'watermelon':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Watermeloen">
          <defs>
            <linearGradient id={`wm-rind-${uid}`} x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#86efac" />
              <stop offset="35%" stopColor="#16a34a" />
              <stop offset="75%" stopColor="#14532d" />
              <stop offset="100%" stopColor="#052e16" />
            </linearGradient>
            <radialGradient id={`wm-flesh-${uid}`} cx="38%" cy="35%" r="65%">
              <stop offset="0%" stopColor="#ff949e" />
              <stop offset="35%" stopColor="#ef4444" />
              <stop offset="85%" stopColor="#b91c1c" />
              <stop offset="100%" stopColor="#7f1d1d" />
            </radialGradient>
            <filter id={`wm-sh-${uid}`} x="-20%" y="-20%" width="140%" height="140%">
              <feDropShadow dx="0" dy="5" stdDeviation="4" floodColor="#000" floodOpacity="0.68" />
            </filter>
          </defs>
          <g filter={`url(#wm-sh-${uid})`} transform="rotate(-12 60 60)">
            {/* Back green rind sphere */}
            <path
              d="M52 19 C83 17 104 37 104 60 C104 83 83 103 52 101 Z"
              fill={`url(#wm-rind-${uid})`}
              stroke="#052e16"
              strokeWidth="2"
            />
            {/* Dark watermelon stripes on rind */}
            <path d="M56 27 C76 28 91 40 94 55" fill="none" stroke="#052e16" strokeWidth="4.5" strokeLinecap="round" opacity="0.62" />
            <path d="M62 43 C79 44 92 53 97 65" fill="none" stroke="#052e16" strokeWidth="5" strokeLinecap="round" opacity="0.65" />
            <path d="M60 62 C78 63 90 70 94 80" fill="none" stroke="#052e16" strokeWidth="4.5" strokeLinecap="round" opacity="0.6" />
            <path d="M55 81 C70 82 81 86 85 92" fill="none" stroke="#052e16" strokeWidth="4" strokeLinecap="round" opacity="0.58" />
            {/* Rind specular highlight */}
            <path d="M67 24 C81 26 93 34 98 46" fill="none" stroke="#bbf7d0" strokeWidth="3.5" strokeLinecap="round" opacity="0.45" />
            {/* Cut face green outer edge */}
            <ellipse cx="48" cy="60" rx="31" ry="41" fill="#22c55e" stroke="#064e3b" strokeWidth="2" />
            {/* White inner pith */}
            <ellipse cx="48" cy="60" rx="27.5" ry="37.5" fill="#f0fdf4" />
            {/* Juicy red flesh */}
            <ellipse cx="48" cy="60" rx="24" ry="33.5" fill={`url(#wm-flesh-${uid})`} />
            {/* Glossy sheen on red cut face */}
            <ellipse cx="38" cy="43" rx="6" ry="12" transform="rotate(14 38 43)" fill="#ffffff" opacity="0.38" />
            {/* Seeds */}
            <g fill="#230b0b">
              <ellipse cx="48" cy="37" rx="2" ry="3.6" />
              <ellipse cx="37" cy="46" rx="2" ry="3.4" transform="rotate(-24 37 46)" />
              <ellipse cx="59" cy="47" rx="2" ry="3.4" transform="rotate(24 59 47)" />
              <ellipse cx="34" cy="60" rx="2" ry="3.4" transform="rotate(-12 34 60)" />
              <ellipse cx="62" cy="61" rx="2" ry="3.4" transform="rotate(12 62 61)" />
              <ellipse cx="48" cy="60" rx="2" ry="3.5" />
              <ellipse cx="39" cy="74" rx="2" ry="3.4" transform="rotate(22 39 74)" />
              <ellipse cx="57" cy="74" rx="2" ry="3.4" transform="rotate(-22 57 74)" />
              <ellipse cx="48" cy="83" rx="2" ry="3.5" />
            </g>
          </g>
        </svg>
      );

    case 'dog':
      return (
        <img
          src="/assets/symbols/dog.png"
          alt="Hondje"
          draggable={false}
          referrerPolicy="no-referrer"
          className={`${className} object-contain select-none drop-shadow-[0_6px_8px_rgba(0,0,0,0.72)]`}
        />
      );

    case 'bar':
      return (
        <svg viewBox="0 0 120 120" className={className} aria-label="Drievoudige BAR">
          <defs>
            <linearGradient id={`bar-gold-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fff7cc" />
              <stop offset="35%" stopColor="#f5c038" />
              <stop offset="72%" stopColor="#9f6007" />
              <stop offset="100%" stopColor="#ffe587" />
            </linearGradient>
            <linearGradient id={`bar-face-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#3f3f46" />
              <stop offset="45%" stopColor="#18181b" />
              <stop offset="100%" stopColor="#09090b" />
            </linearGradient>
            <linearGradient id={`bar-txt-${uid}`} x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="55%" stopColor="#fde68a" />
              <stop offset="100%" stopColor="#d99a16" />
            </linearGradient>
            <filter id={`bar-sh-${uid}`} x="-15%" y="-15%" width="130%" height="130%">
              <feDropShadow dx="0" dy="4" stdDeviation="3" floodColor="#000" floodOpacity="0.72" />
            </filter>
          </defs>
          <g filter={`url(#bar-sh-${uid})`}>
            {[16, 48, 80].map((yPos, idx) => (
              <g key={idx}>
                <rect
                  x="11"
                  y={yPos}
                  width="98"
                  height="25"
                  rx="6"
                  fill={`url(#bar-gold-${uid})`}
                  stroke="#573100"
                  strokeWidth="1.5"
                />
                <rect
                  x="15"
                  y={yPos + 3.5}
                  width="90"
                  height="18"
                  rx="3.5"
                  fill={`url(#bar-face-${uid})`}
                />
                {/* Top gloss stripe */}
                <rect
                  x="16"
                  y={yPos + 4}
                  width="88"
                  height="6"
                  rx="2.5"
                  fill="#ffffff"
                  opacity="0.16"
                />
                <text
                  x="60"
                  y={yPos + 18.2}
                  textAnchor="middle"
                  fontFamily="Outfit, system-ui, sans-serif"
                  fontWeight="800"
                  fontSize="16.5"
                  letterSpacing="3.5"
                  fill={`url(#bar-txt-${uid})`}
                >
                  BAR
                </text>
              </g>
            ))}
          </g>
        </svg>
      );
  }
};
