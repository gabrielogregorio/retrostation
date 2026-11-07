/** Glossy orb with a controller inside and the name in sky blue, floating a little. */
export const AeroLogo = () => (
  <div className="flex select-none items-center gap-3">
    <svg
      viewBox="0 0 64 64"
      className="aero-float size-[46px] drop-shadow-[0_4px_6px_rgba(0,60,130,0.35)]"
      aria-hidden="true">
      <defs>
        <radialGradient id="aero-logo-body" cx="50%" cy="30%" r="70%">
          <stop offset="0" stopColor="#d8f1ff" />
          <stop offset="0.45" stopColor="#4fb0f2" />
          <stop offset="0.8" stopColor="#1567c4" />
          <stop offset="1" stopColor="#0b4a94" />
        </radialGradient>
        <linearGradient id="aero-logo-gloss" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.95" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0.05" />
        </linearGradient>
        <radialGradient id="aero-logo-grass" cx="50%" cy="100%" r="60%">
          <stop offset="0" stopColor="#b8f28c" stopOpacity="0.9" />
          <stop offset="1" stopColor="#5cc531" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="32" cy="32" r="29" fill="url(#aero-logo-body)" stroke="#0b4a94" strokeWidth="1.2" />
      <circle cx="32" cy="32" r="29" fill="url(#aero-logo-grass)" />
      <path
        d="M20 27c-3.3 0-5.5 3-5.8 7.6-.3 4 1 6.6 3.4 6.6 2 0 3.2-2 4.8-3.6h19.2c1.6 1.6 2.8 3.6 4.8 3.6 2.4 0 3.7-2.6 3.4-6.6C49.5 30 47.3 27 44 27Z"
        fill="#ffffff"
        stroke="#0b4a94"
        strokeWidth="1"
        strokeOpacity="0.4"
      />
      <path d="M22 30.5v6M19 33.5h6" stroke="#1567c4" strokeWidth="2" strokeLinecap="round" />
      <circle cx="42" cy="31.5" r="1.7" fill="#3fae2a" />
      <circle cx="45.5" cy="34.5" r="1.7" fill="#e0402a" />
      <circle cx="38.5" cy="34.5" r="1.7" fill="#2a83dc" />
      <circle cx="42" cy="37.5" r="1.7" fill="#f2c21a" />
      <ellipse cx="32" cy="17" rx="20" ry="11" fill="url(#aero-logo-gloss)" />
    </svg>

    <h1
      className="bg-gradient-to-b from-[#3f9ee8] via-[#1567c4] to-[#0b3f7d] bg-clip-text text-[26px] font-semibold tracking-[0.06em] text-transparent"
      style={{ filter: 'drop-shadow(0 1px 0 #ffffff) drop-shadow(0 0 8px rgba(255,255,255,0.9))' }}>
      Retrostation
    </h1>
  </div>
);
