export default function BackgroundWatermark() {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      <svg className="h-full w-full text-slate-900/[0.16] dark:text-white/[0.16]">
        <defs>
          <pattern
            id="setcall-doodles"
            width="420"
            height="420"
            patternUnits="userSpaceOnUse"
            patternTransform="scale(0.72)"
          >
            {/* Large prominent clapperboard (top-left) */}
            <g
              transform="translate(14 18) rotate(-18) scale(1.5)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="10" width="24" height="16" rx="2.5" />
              <path d="M2 10 L26 5 L24 1 L2 6 Z" />
              <path d="M8 5 L10 8 M16 3 L18 7" />
            </g>

            {/* Small tilted ticket */}
            <g
              transform="translate(96 10) rotate(24) scale(0.85)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="2" y="3" width="22" height="14" rx="2" />
              <line x1="8" y1="3" x2="8" y2="17" strokeDasharray="2 2" />
            </g>

            {/* Medium film reel */}
            <g
              transform="translate(158 20) rotate(-9) scale(1.2)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <circle cx="14" cy="14" r="11" />
              <circle cx="14" cy="14" r="2.8" />
              <circle cx="14" cy="7" r="2" />
              <circle cx="14" cy="21" r="2" />
              <circle cx="7" cy="14" r="2" />
              <circle cx="21" cy="14" r="2" />
            </g>

            {/* Spotlight lamp (top-mid-right) */}
            <g
              transform="translate(232 12) rotate(16) scale(1.0)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M6 6 H18 L15 16 H9 Z" />
              <line x1="8" y1="20" x2="6" y2="25" />
              <line x1="12" y1="20" x2="12" y2="26" />
              <line x1="16" y1="20" x2="18" y2="25" />
            </g>

            {/* Tiny sparkle */}
            <path
              transform="translate(284 28) rotate(12) scale(0.8)"
              d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinejoin="round"
            />

            {/* Large cinema camera (top-right) */}
            <g
              transform="translate(328 14) rotate(14) scale(1.45)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="6" r="4" />
              <circle cx="18" cy="7" r="3.2" />
              <rect x="4" y="11" width="17" height="11" rx="2.5" />
              <path d="M21 13 L27 10.5 L27 22.5 L21 20 Z" />
            </g>

            {/* Small megaphone */}
            <g
              transform="translate(56 82) rotate(-26) scale(0.95)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 11 L19 5 L19 20 L3 14 Z" />
              <path d="M7 16 L9 22 L12 22 L10 17" />
              <path d="M22 9 C24.5 11 24.5 14 22 16" />
            </g>

            {/* Small play circle */}
            <g
              transform="translate(114 76) rotate(18) scale(0.8)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <circle cx="10" cy="10" r="9" />
              <polygon points="8,6 15,10 8,14" />
            </g>

            {/* Large filmstrip */}
            <g
              transform="translate(162 84) rotate(22) scale(1.35)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
            >
              <rect x="2" y="2" width="22" height="28" rx="2.5" />
              <line x1="7" y1="2" x2="7" y2="30" />
              <line x1="19" y1="2" x2="19" y2="30" />
              <line x1="7" y1="11" x2="19" y2="11" />
              <line x1="7" y1="21" x2="19" y2="21" />
            </g>

            {/* Medium theater masks */}
            <g
              transform="translate(242 78) rotate(-14) scale(1.15)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 4 H13 V11 C13 15 10 18 7.5 18 C5 18 2 15 2 11 Z" />
              <path d="M5 8 H5.01 M10 8 H10.01 M5.5 12 C6.8 13.5 8.2 13.5 9.5 12" />
              <path d="M15 7 H26 V14 C26 18 23 21 20.5 21 C18 21 15 18 15 14 Z" />
              <path d="M18 11 H18.01 M23 11 H23.01 M18.5 16 C19.8 14.5 21.2 14.5 22.5 16" />
            </g>

            {/* Small boom mic (mid-right) */}
            <g
              transform="translate(314 94) rotate(-20) scale(0.9)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <rect x="8" y="2" width="9" height="14" rx="4.5" />
              <path d="M4 12 C4 17 8 20 12.5 20 C17 20 21 17 21 12" />
              <line x1="12.5" y1="20" x2="12.5" y2="26" />
              <line x1="8" y1="26" x2="17" y2="26" />
            </g>

            {/* Small play circle (far right) */}
            <g
              transform="translate(374 96) rotate(-12) scale(0.9)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            >
              <circle cx="10" cy="10" r="9" />
              <polygon points="8,6 15,10 8,14" />
            </g>

            {/* Medium boom mic (left edge) */}
            <g
              transform="translate(10 144) rotate(17) scale(1.05)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <rect x="8" y="2" width="9" height="14" rx="4.5" />
              <path d="M4 12 C4 17 8 20 12.5 20 C17 20 21 17 21 12" />
              <line x1="12.5" y1="20" x2="12.5" y2="26" />
              <line x1="8" y1="26" x2="17" y2="26" />
            </g>

            {/* Small clapperboard */}
            <g
              transform="translate(78 156) rotate(19) scale(0.85)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="10" width="24" height="16" rx="2.5" />
              <path d="M2 10 L26 5 L24 1 L2 6 Z" />
            </g>

            {/* Small film reel (left-center) */}
            <g
              transform="translate(132 146) rotate(32) scale(0.8)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
            >
              <circle cx="14" cy="14" r="11" />
              <circle cx="14" cy="14" r="2.8" />
              <circle cx="14" cy="7" r="2" />
              <circle cx="14" cy="21" r="2" />
              <circle cx="7" cy="14" r="2" />
              <circle cx="21" cy="14" r="2" />
            </g>

            {/* Large spotlight lamp (center) */}
            <g
              transform="translate(196 164) rotate(-22) scale(1.4)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <path d="M6 6 H18 L15 16 H9 Z" />
              <line x1="8" y1="20" x2="6" y2="25" />
              <line x1="12" y1="20" x2="12" y2="26" />
              <line x1="16" y1="20" x2="18" y2="25" />
            </g>

            {/* Small ticket (center-right) */}
            <g
              transform="translate(268 154) rotate(-18) scale(0.85)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            >
              <rect x="2" y="3" width="22" height="14" rx="2" />
              <line x1="8" y1="3" x2="8" y2="17" strokeDasharray="2 2" />
            </g>

            {/* Large film reel (right-mid) */}
            <g
              transform="translate(318 168) rotate(28) scale(1.5)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
            >
              <circle cx="14" cy="14" r="11" />
              <circle cx="14" cy="14" r="2.8" />
              <circle cx="14" cy="7" r="2" />
              <circle cx="14" cy="21" r="2" />
              <circle cx="7" cy="14" r="2" />
              <circle cx="21" cy="14" r="2" />
            </g>

            {/* Tiny sparkle (far right) */}
            <path
              transform="translate(384 186) rotate(-10) scale(0.8)"
              d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinejoin="round"
            />

            {/* Medium cinema camera (lower-left) */}
            <g
              transform="translate(26 228) rotate(-8) scale(1.0)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <circle cx="9" cy="6" r="4" />
              <circle cx="18" cy="7" r="3.2" />
              <rect x="4" y="11" width="17" height="11" rx="2.5" />
              <path d="M21 13 L27 10.5 L27 22.5 L21 20 Z" />
            </g>

            {/* Medium megaphone */}
            <g
              transform="translate(106 238) rotate(14) scale(1.2)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 11 L19 5 L19 20 L3 14 Z" />
              <path d="M7 16 L9 22 L12 22 L10 17" />
              <path d="M22 9 C24.5 11 24.5 14 22 16" />
            </g>

            {/* Small theater masks (center) */}
            <g
              transform="translate(174 236) rotate(20) scale(0.85)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 4 H13 V11 C13 15 10 18 7.5 18 C5 18 2 15 2 11 Z" />
              <path d="M15 7 H26 V14 C26 18 23 21 20.5 21 C18 21 15 18 15 14 Z" />
            </g>

            {/* Medium filmstrip */}
            <g
              transform="translate(238 242) rotate(-29) scale(0.95)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <rect x="2" y="2" width="22" height="28" rx="2.5" />
              <line x1="7" y1="2" x2="7" y2="30" />
              <line x1="19" y1="2" x2="19" y2="30" />
              <line x1="7" y1="11" x2="19" y2="11" />
              <line x1="7" y1="21" x2="19" y2="21" />
            </g>

            {/* Small clapperboard */}
            <g
              transform="translate(298 256) rotate(-14) scale(0.8)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="10" width="24" height="16" rx="2.5" />
              <path d="M2 10 L26 5 L24 1 L2 6 Z" />
            </g>

            {/* Medium ticket */}
            <g
              transform="translate(352 260) rotate(-16) scale(1.15)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
            >
              <rect x="2" y="3" width="22" height="14" rx="2" />
              <line x1="8" y1="3" x2="8" y2="17" strokeDasharray="2 2" />
            </g>

            {/* Large theater masks (bottom-left) */}
            <g
              transform="translate(18 320) rotate(16) scale(1.4)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.3"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M2 4 H13 V11 C13 15 10 18 7.5 18 C5 18 2 15 2 11 Z" />
              <path d="M5 8 H5.01 M10 8 H10.01 M5.5 12 C6.8 13.5 8.2 13.5 9.5 12" />
              <path d="M15 7 H26 V14 C26 18 23 21 20.5 21 C18 21 15 18 15 14 Z" />
              <path d="M18 11 H18.01 M23 11 H23.01 M18.5 16 C19.8 14.5 21.2 14.5 22.5 16" />
            </g>

            {/* Sparkle */}
            <path
              transform="translate(106 336) rotate(-15) scale(1.05)"
              d="M12 2 L14.5 9.5 L22 12 L14.5 14.5 L12 22 L9.5 14.5 L2 12 L9.5 9.5 Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            />

            {/* Medium clapperboard */}
            <g
              transform="translate(166 334) rotate(11) scale(1.05)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <rect x="2" y="10" width="24" height="16" rx="2.5" />
              <path d="M2 10 L26 5 L24 1 L2 6 Z" />
              <path d="M8 5 L10 8 M16 3 L18 7" />
            </g>

            {/* Small megaphone (bottom-mid) */}
            <g
              transform="translate(226 352) rotate(-20) scale(0.85)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3 11 L19 5 L19 20 L3 14 Z" />
              <path d="M7 16 L9 22 L12 22 L10 17" />
            </g>

            {/* Medium boom mic */}
            <g
              transform="translate(284 330) rotate(-19) scale(1.2)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinecap="round"
            >
              <rect x="8" y="2" width="9" height="14" rx="4.5" />
              <path d="M4 12 C4 17 8 20 12.5 20 C17 20 21 17 21 12" />
              <line x1="12.5" y1="20" x2="12.5" y2="26" />
              <line x1="8" y1="26" x2="17" y2="26" />
            </g>

            {/* Play button accent */}
            <g
              transform="translate(362 346) rotate(22) scale(1.1)"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.4"
              strokeLinejoin="round"
            >
              <circle cx="10" cy="10" r="9" />
              <polygon points="8,6 15,10 8,14" />
            </g>

            {/* Scattered organic dots */}
            <circle cx="66" cy="48" r="2" fill="currentColor" />
            <circle cx="212" cy="44" r="1.6" fill="currentColor" />
            <circle cx="388" cy="68" r="2.2" fill="currentColor" />
            <circle cx="26" cy="116" r="1.8" fill="currentColor" />
            <circle cx="132" cy="128" r="2" fill="currentColor" />
            <circle cx="294" cy="134" r="1.6" fill="currentColor" />
            <circle cx="394" cy="226" r="2" fill="currentColor" />
            <circle cx="82" cy="296" r="1.8" fill="currentColor" />
            <circle cx="218" cy="306" r="2.1" fill="currentColor" />
            <circle cx="348" cy="318" r="1.6" fill="currentColor" />
            <circle cx="68" cy="392" r="2" fill="currentColor" />
            <circle cx="262" cy="396" r="1.8" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#setcall-doodles)" />
      </svg>
    </div>
  );
}
