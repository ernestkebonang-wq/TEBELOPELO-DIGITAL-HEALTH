import React from 'react';

interface TebelopeleLogoProps {
  className?: string;
  variant?: 'full' | 'horizontal' | 'mark';
  size?: 'sm' | 'md' | 'lg';
  theme?: 'dark' | 'light';
}

export const TebelopeleLogo: React.FC<TebelopeleLogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
  theme = 'light',
}) => {
  // Brand color tokens from official document:
  // Plum / Maroon: #7A1A53
  // Warm Orange: #E87722
  // Sun Gold: #F5A623
  const isDark = theme === 'dark';
  const textColor = isDark ? '#FFFFFF' : '#7A1A53';
  const subtextColor = isDark ? '#F3D2E5' : '#E87722';

  // Sizing configurations
  const dimensions = {
    sm: { markW: 32, markH: 20, fullH: 36, textSz: 'text-sm' },
    md: { markW: 44, markH: 26, fullH: 48, textSz: 'text-base' },
    lg: { markW: 64, markH: 38, fullH: 64, textSz: 'text-xl' },
  }[size];

  // The authentic Tebelopele rising sun emblem
  const SunEmblem = (
    <svg
      viewBox="0 0 100 56"
      className="shrink-0"
      style={{ width: dimensions.markW, height: dimensions.markH }}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-label="Tebelopele Rising Sun Logo"
    >
      <defs>
        <linearGradient id="twcSunGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#E87722" />
          <stop offset="100%" stopColor="#F5A623" />
        </linearGradient>
        <linearGradient id="twcRayGrad" x1="0%" y1="100%" x2="0%" y2="0%">
          <stop offset="0%" stopColor="#E87722" />
          <stop offset="70%" stopColor="#F5A623" />
          <stop offset="100%" stopColor="#FABE28" />
        </linearGradient>
      </defs>

      {/* Radiating Sun Rays in an arch (13 rays as per Tebelopele emblem) */}
      <g stroke="url(#twcRayGrad)" strokeLinecap="round" strokeWidth="2.2">
        {/* Leftmost rays */}
        <line x1="12" y1="46" x2="4" y2="45" />
        <line x1="15" y1="39" x2="8" y2="34" />
        <line x1="20" y1="31" x2="14" y2="24" />
        <line x1="27" y1="24" x2="22" y2="15" />
        <line x1="36" y1="19" x2="33" y2="8" />
        <line x1="45" y1="17" x2="44" y2="4" />
        {/* Center zenith ray */}
        <line x1="50" y1="16" x2="50" y2="2" strokeWidth="2.6" stroke="#FABE28" />
        {/* Rightward rays */}
        <line x1="55" y1="17" x2="56" y2="4" />
        <line x1="64" y1="19" x2="67" y2="8" />
        <line x1="73" y1="24" x2="78" y2="15" />
        <line x1="80" y1="31" x2="86" y2="24" />
        <line x1="85" y1="39" x2="92" y2="34" />
        <line x1="88" y1="46" x2="96" y2="45" />
      </g>

      {/* Semicircle Rising Sun Core */}
      <path
        d="M26 47 A 24 24 0 0 1 74 47 Z"
        fill="url(#twcSunGrad)"
      />

      {/* Inner sun reflection ring */}
      <path
        d="M32 47 A 18 18 0 0 1 68 47 Z"
        fill="#FABE28"
        opacity="0.5"
      />

      {/* Horizon Baseline Arc */}
      <path
        d="M6 47 Q 50 49 94 47"
        stroke="#7A1A53"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </svg>
  );

  if (variant === 'mark') {
    return <div className={`inline-flex items-center ${className}`}>{SunEmblem}</div>;
  }

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      {SunEmblem}

      <div className="flex flex-col">
        <span
          className="font-bold tracking-[0.16em] leading-none"
          style={{
            color: textColor,
            fontSize: size === 'sm' ? '14px' : size === 'lg' ? '22px' : '17px',
            fontFamily: "'IBM Plex Sans', 'Segoe UI', system-ui, sans-serif",
            fontWeight: 800,
          }}
        >
          TEBELOPELE
        </span>
        <span
          className="tracking-[0.08em] uppercase font-semibold leading-tight mt-0.5"
          style={{
            color: subtextColor,
            fontSize: size === 'sm' ? '8.5px' : size === 'lg' ? '11px' : '9.5px',
          }}
        >
          Wellness Centre
        </span>
      </div>
    </div>
  );
};
