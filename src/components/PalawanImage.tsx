import React, { useEffect, useState } from 'react';
import { useMediaSrc } from '../hooks/useMediaSrc';
import { SpotCategory } from '../types/palawan';

interface PalawanImageProps {
  src: string;
  mediaKey?: string;
  alt: string;
  theme?: SpotCategory;
  className?: string;
  eager?: boolean;
  /** CSS object-position, e.g. '50% 62%'. Lets a tall crop skip the sky. */
  focalPoint?: string;
}

const THEME_PALETTES: Record<SpotCategory, { bg1: string; bg2: string; water: string; cliff: string; accent: string }> = {
  lagoon: {
    bg1: '#0F4C5C',
    bg2: '#14B8A6',
    water: '#0D9488',
    cliff: '#1E293B',
    accent: '#FDBA74',
  },
  beach: {
    bg1: '#0284C7',
    bg2: '#38BDF8',
    water: '#0EA5E9',
    cliff: '#334155',
    accent: '#FEF08A',
  },
  resort: {
    bg1: '#0F766E',
    bg2: '#2DD4BF',
    water: '#14B8A6',
    cliff: '#1E293B',
    accent: '#FB923C',
  },
  'eco-lodge': {
    bg1: '#155E75',
    bg2: '#34D399',
    water: '#059669',
    cliff: '#1F2937',
    accent: '#FDE68A',
  },
};

export const PalawanImage: React.FC<PalawanImageProps> = ({
  src,
  mediaKey,
  alt,
  theme = 'lagoon',
  className = '',
  eager = false,
  focalPoint = '50% 50%',
}) => {
  const resolvedSrc = useMediaSrc(mediaKey, src);
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const palette = THEME_PALETTES[theme];

  useEffect(() => {
    setFailed(false);
    setLoaded(false);
  }, [resolvedSrc]);

  if (failed || !resolvedSrc) {
    return (
      <div
        className={`relative overflow-hidden select-none ${className}`}
        style={{
          background: `linear-gradient(160deg, ${palette.bg1} 0%, ${palette.bg2} 100%)`,
        }}
        role="img"
        aria-label={alt}
      >
        <svg
          viewBox="0 0 800 500"
          preserveAspectRatio="xMidYMid slice"
          className="w-full h-full block"
        >
          <defs>
            <linearGradient id={`sky-${theme}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={palette.bg2} stopOpacity="0.95" />
              <stop offset="65%" stopColor={palette.water} stopOpacity="0.85" />
              <stop offset="100%" stopColor={palette.bg1} stopOpacity="1" />
            </linearGradient>
          </defs>
          <rect width="800" height="500" fill={`url(#sky-${theme})`} />
          <circle cx="620" cy="115" r="48" fill={palette.accent} opacity="0.75" />
          {/* Distant limestone karst formations */}
          <path
            d="M0 305 L85 205 L145 255 L220 150 L310 245 L385 185 L475 275 L575 190 L685 260 L800 195 L800 330 L0 330 Z"
            fill={palette.cliff}
            opacity="0.72"
          />
          <path
            d="M0 330 L110 245 L180 285 L270 215 L365 295 L485 235 L615 305 L725 250 L800 285 L800 365 L0 365 Z"
            fill={palette.cliff}
            opacity="0.9"
          />
          {/* Turquoise water reflections */}
          <rect x="0" y="325" width="800" height="175" fill={palette.water} opacity="0.88" />
          <path
            d="M0 390 Q200 368 400 392 T800 388 L800 500 L0 500 Z"
            fill="#FDE68A"
            opacity="0.28"
          />
          <ellipse cx="260" cy="365" rx="140" ry="12" fill="#FFFFFF" opacity="0.16" />
          <ellipse cx="560" cy="405" rx="180" ry="14" fill="#FFFFFF" opacity="0.12" />
        </svg>
      </div>
    );
  }

  return (
    <div className={`relative overflow-hidden bg-[#13223D] ${className}`}>
      {!loaded && (
        <div
          className="absolute inset-0 animate-pulse"
          style={{
            background: `linear-gradient(135deg, ${palette.bg1}22, ${palette.bg2}33)`,
          }}
        />
      )}
      <img
        src={resolvedSrc}
        alt={alt}
        referrerPolicy="no-referrer"
        loading={eager ? 'eager' : 'lazy'}
        onLoad={() => setLoaded(true)}
        onError={() => setFailed(true)}
        style={{ objectPosition: focalPoint }}
        className={`w-full h-full object-cover transition-opacity duration-300 ${
          loaded ? 'opacity-100' : 'opacity-0'
        }`}
      />
    </div>
  );
};
