import React, { useId } from 'react';
import { LeatherTheme, PassportData } from '../utils/passportModel';

interface LeatherCoverProps {
  theme: LeatherTheme;
  cover: PassportData['cover'];
  onOpenClick?: () => void;
}

export const LeatherCover: React.FC<LeatherCoverProps> = ({
  theme,
  cover,
  onOpenClick,
}) => {
  const filterId = useId().replace(/:/g, '');

  return (
    <div
      onClick={onOpenClick}
      role={onOpenClick ? 'button' : undefined}
      tabIndex={onOpenClick ? 0 : undefined}
      onKeyDown={
        onOpenClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onOpenClick();
              }
            }
          : undefined
      }
      aria-label={onOpenClick ? 'Abrir pasaporte de cuero' : undefined}
      className={`relative h-full w-full select-none overflow-hidden rounded-r-2xl rounded-l-[4px] ${
        onOpenClick ? 'cursor-pointer' : ''
      }`}
      style={{
        background: `radial-gradient(120% 95% at 24% 18%, ${theme.highlightHex} 0%, ${theme.baseHex} 58%, ${theme.shadowHex} 100%)`,
        boxShadow: `
          inset 5px 0 12px rgba(0, 0, 0, 0.45),
          inset -2px 0 4px rgba(255, 255, 255, 0.14),
          inset 0 2px 3px rgba(255, 255, 255, 0.14),
          inset 0 -3px 6px rgba(0, 0, 0, 0.5)
        `,
      }}
    >
      {/* SVG Pebbled Leather Grain Noise Overlay */}
      <svg
        className="pointer-events-none absolute inset-0 h-full w-full opacity-35 mix-blend-overlay"
        aria-hidden="true"
      >
        <filter id={`leather-noise-${filterId}`}>
          <feTurbulence
            type="fractalNoise"
            baseFrequency="0.88"
            numOctaves="4"
            seed="7"
            stitchTiles="stitch"
          />
          <feColorMatrix type="saturate" values="0" />
          <feComponentTransfer>
            <feFuncR type="linear" slope="1.45" intercept="-0.22" />
            <feFuncG type="linear" slope="1.45" intercept="-0.22" />
            <feFuncB type="linear" slope="1.45" intercept="-0.22" />
          </feComponentTransfer>
        </filter>
        <rect
          width="100%"
          height="100%"
          filter={`url(#leather-noise-${filterId})`}
        />
      </svg>

      {/* Spine Binding Crease Lines */}
      <div
        className="pointer-events-none absolute inset-y-0 left-0 w-7"
        style={{
          background: `linear-gradient(to right, ${theme.spineHex} 0%, rgba(0,0,0,0.42) 38%, rgba(255,255,255,0.12) 58%, transparent 100%)`,
        }}
      />
      <div
        className="pointer-events-none absolute inset-y-3 left-[18px] w-[1.5px]"
        style={{ backgroundColor: 'rgba(0,0,0,0.45)' }}
      />

      {/* Stitched Perimeter Frame */}
      <div
        className="pointer-events-none absolute inset-[14px] left-[22px] rounded-r-xl rounded-l-sm border border-dashed"
        style={{ borderColor: theme.stitchHex }}
      />

      {/* Debossed Inner Rule Box */}
      <div
        className="pointer-events-none absolute inset-[22px] left-[30px] rounded-r-lg rounded-l-xs border"
        style={{
          borderColor: 'rgba(255, 255, 255, 0.08)',
          boxShadow: 'inset 0 1px 2px rgba(0,0,0,0.45)',
        }}
      />

      {/* Cover Typography & Debossed Crest */}
      <div className="relative z-10 flex h-full flex-col items-center justify-between px-9 py-10 text-center">
        <div className="space-y-1.5">
          <p
            className="leather-deboss text-[10px] font-semibold tracking-[0.26em] uppercase"
            style={{ color: theme.foilHex, opacity: 0.86 }}
          >
            {cover.countryHeader}
          </p>
          <div
            className="mx-auto h-[1px] w-24"
            style={{ backgroundColor: theme.foilHex, opacity: 0.35 }}
          />
        </div>

        {/* Center Title + Crest */}
        <div className="flex flex-col items-center gap-4">
          <h2
            className="leather-deboss font-serif text-3xl font-bold tracking-[0.16em] uppercase sm:text-[34px]"
            style={{
              fontFamily: 'var(--font-serif)',
              color: theme.foilHex,
            }}
          >
            {cover.title}
          </h2>

          {/* Debossed Winged Globe Seal */}
          <div className="relative flex items-center justify-center py-1">
            <svg
              width="104"
              height="104"
              viewBox="0 0 110 110"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_1px_1px_rgba(0,0,0,0.65)]"
              aria-hidden="true"
            >
              <circle
                cx="55"
                cy="55"
                r="42"
                stroke={theme.foilHex}
                strokeWidth="1.6"
                strokeOpacity="0.82"
              />
              <circle
                cx="55"
                cy="55"
                r="35"
                stroke={theme.foilHex}
                strokeWidth="0.9"
                strokeDasharray="2.5 2.5"
                strokeOpacity="0.7"
              />
              {/* Meridians & Parallels */}
              <circle
                cx="55"
                cy="55"
                r="22"
                stroke={theme.foilHex}
                strokeWidth="1.6"
                strokeOpacity="0.9"
              />
              <ellipse
                cx="55"
                cy="55"
                rx="11"
                ry="22"
                stroke={theme.foilHex}
                strokeWidth="1.3"
                strokeOpacity="0.85"
              />
              <line
                x1="33"
                y1="55"
                x2="77"
                y2="55"
                stroke={theme.foilHex}
                strokeWidth="1.3"
                strokeOpacity="0.85"
              />
              <path
                d="M36 45C43 48 67 48 74 45"
                stroke={theme.foilHex}
                strokeWidth="1.1"
                strokeOpacity="0.75"
              />
              <path
                d="M36 65C43 62 67 62 74 65"
                stroke={theme.foilHex}
                strokeWidth="1.1"
                strokeOpacity="0.75"
              />
              {/* Cardinal Star */}
              <path
                d="M55 21L57.2 28.5L55 31L52.8 28.5L55 21Z"
                fill={theme.foilHex}
                fillOpacity="0.88"
              />
              {/* Bottom Year */}
              <text
                x="55"
                y="90"
                textAnchor="middle"
                fill={theme.foilHex}
                fontFamily="JetBrains Mono, monospace"
                fontSize="9"
                fontWeight="700"
                letterSpacing="2.4"
              >
                {cover.year}
              </text>
            </svg>
          </div>
        </div>

        {/* Debossed Owner Nameplate + Biometric Micro-Symbol */}
        <div className="w-full space-y-3">
          <div
            className="mx-auto max-w-[230px] rounded px-3 py-2"
            style={{
              backgroundColor: 'rgba(0, 0, 0, 0.22)',
              boxShadow:
                'inset 0 1px 3px rgba(0,0,0,0.6), 0 1px 0 rgba(255,255,255,0.1)',
            }}
          >
            <p
              className="leather-deboss truncate text-xs font-bold tracking-[0.22em] uppercase"
              style={{ color: theme.foilHex }}
            >
              {cover.ownerName || 'TITULAR DEL PASAPORTE'}
            </p>
          </div>

          <div className="flex items-center justify-between px-2">
            <span
              className="font-mono text-[9px] tracking-[0.18em] uppercase"
              style={{ color: theme.foilHex, opacity: 0.72 }}
            >
              {cover.code}
            </span>
            {/* Biometric e-Passport Symbol */}
            <svg
              width="22"
              height="14"
              viewBox="0 0 22 14"
              fill="none"
              aria-hidden="true"
            >
              <rect
                x="1"
                y="1"
                width="20"
                height="12"
                rx="1.5"
                stroke={theme.foilHex}
                strokeWidth="1.2"
                strokeOpacity="0.78"
              />
              <line
                x1="1"
                y1="7"
                x2="7.5"
                y2="7"
                stroke={theme.foilHex}
                strokeWidth="1.2"
                strokeOpacity="0.78"
              />
              <line
                x1="14.5"
                y1="7"
                x2="21"
                y2="7"
                stroke={theme.foilHex}
                strokeWidth="1.2"
                strokeOpacity="0.78"
              />
              <circle
                cx="11"
                cy="7"
                r="3.2"
                stroke={theme.foilHex}
                strokeWidth="1.2"
                strokeOpacity="0.78"
              />
            </svg>
          </div>
        </div>
      </div>

      {/* Subtle corner sheen */}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'linear-gradient(135deg, rgba(255,255,255,0.11) 0%, transparent 40%, rgba(0,0,0,0.22) 100%)',
        }}
      />
    </div>
  );
};
