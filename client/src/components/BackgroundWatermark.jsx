export default function BackgroundWatermark({ showFilmstrip = false }) {
  return (
    <div
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden select-none"
      aria-hidden="true"
    >
      {/* Subtle angled clapperboard on the right */}
      <svg
        viewBox="0 0 180 180"
        fill="currentColor"
        className="absolute -right-6 top-24 h-44 w-44 -rotate-12 text-slate-900/[0.045] sm:right-6 sm:top-24 sm:h-60 sm:w-60"
      >
        {/* Top clapper arm */}
        <g transform="rotate(-18 20 55)">
          <rect x="20" y="34" width="130" height="22" rx="4" />
          <path
            d="M36 34 L50 56 M66 34 L80 56 M96 34 L110 56 M126 34 L140 56"
            stroke="#f8f9fb"
            strokeWidth="8"
          />
        </g>
        {/* Main slate body */}
        <rect x="20" y="64" width="130" height="86" rx="8" />
        <line
          x1="34"
          y1="92"
          x2="136"
          y2="92"
          stroke="#f8f9fb"
          strokeWidth="3"
        />
        <line
          x1="34"
          y1="114"
          x2="112"
          y2="114"
          stroke="#f8f9fb"
          strokeWidth="3"
        />
      </svg>

      {/* Optional subtle angled filmstrip on the left (Cast & Crew Portal) */}
      {showFilmstrip && (
        <svg
          viewBox="0 0 160 220"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          className="absolute -left-10 top-20 hidden h-64 w-48 -rotate-12 text-slate-900/[0.05] md:block"
        >
          <rect x="20" y="10" width="100" height="200" rx="6" />
          <rect x="38" y="26" width="64" height="44" rx="3" />
          <rect x="38" y="88" width="64" height="44" rx="3" />
          <rect x="38" y="150" width="64" height="44" rx="3" />
          {/* Sprocket holes left */}
          <rect x="25" y="24" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="25" y="48" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="25" y="72" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="25" y="96" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="25" y="120" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="25" y="144" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="25" y="168" width="6" height="10" rx="1" fill="currentColor" />
          {/* Sprocket holes right */}
          <rect x="109" y="24" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="109" y="48" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="109" y="72" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="109" y="96" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="109" y="120" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="109" y="144" width="6" height="10" rx="1" fill="currentColor" />
          <rect x="109" y="168" width="6" height="10" rx="1" fill="currentColor" />
        </svg>
      )}
    </div>
  );
}
