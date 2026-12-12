import React, { useEffect, useRef, useState } from 'react';
import {
  MONTH_LABELS,
  POLAROID_FILTERS,
  PageSlotKey,
  PassportData,
  PlacedSticker,
  PolaroidFilter,
  getPagePaperTheme,
  getPolaroidFilterConfig,
} from '../utils/passportModel';
import { PlacedStickerItem } from './Stickers';

interface PageShellProps {
  pageKey: PageSlotKey;
  side: 'left' | 'right';
  pageNumber: string;
  data: PassportData;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onRotateSticker: (id: string) => void;
  onRemoveSticker: (id: string) => void;
  onToggleMonth?: (monthIndex: number) => void;
  onChangePolaroidFilter?: (filter: PolaroidFilter) => void;
  onFlipEdge?: () => void;
  interactive?: boolean;
}

export const PassportPageFace: React.FC<PageShellProps> = ({
  pageKey,
  side,
  pageNumber,
  data,
  onMoveSticker,
  onRotateSticker,
  onRemoveSticker,
  onToggleMonth,
  onChangePolaroidFilter,
  onFlipEdge,
  interactive = true,
}) => {
  const pageRef = useRef<HTMLDivElement | null>(null);
  const [imgFailed, setImgFailed] = useState(false);
  const [bakedExportSrc, setBakedExportSrc] = useState<string | null>(null);

  const activePolaroidFilter = getPolaroidFilterConfig(data.spread1.polaroidFilter);

  useEffect(() => {
    setImgFailed(false);
  }, [data.spread1.polaroidImage]);

  // Bake CSS filter onto an offscreen canvas for deterministic html2canvas PNG & Video capture
  useEffect(() => {
    if (interactive || pageKey !== 's1Left' || data.spread1.polaroidFilter === 'original') {
      setBakedExportSrc(null);
      return;
    }

    let cancelled = false;
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => {
      if (cancelled) return;
      try {
        const canvas = document.createElement('canvas');
        canvas.width = img.naturalWidth || 400;
        canvas.height = img.naturalHeight || 400;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#FAF5E8';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.filter = activePolaroidFilter.cssFilter;
        ctx.globalAlpha = activePolaroidFilter.opacity;
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        setBakedExportSrc(canvas.toDataURL('image/png'));
      } catch {
        setBakedExportSrc(null);
      }
    };
    img.src = data.spread1.polaroidImage;
    return () => {
      cancelled = true;
    };
  }, [
    interactive,
    pageKey,
    data.spread1.polaroidImage,
    data.spread1.polaroidFilter,
    activePolaroidFilter.cssFilter,
    activePolaroidFilter.opacity,
  ]);

  const colorKey = data.pageColors[pageKey];
  const theme = getPagePaperTheme(colorKey);
  const pageStickers: PlacedSticker[] = data.stickers.filter(
    (s) => s.pageKey === pageKey
  );

  const renderPageContent = () => {
    switch (pageKey) {
      case 's1Left':
        return (
          <div className="flex h-full flex-col justify-between">
            <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: theme.mutedHex }}>
              <span>{data.spread1.introTag}</span>
              <span className="font-mono tabular-nums">{data.cover.year}</span>
            </div>

            {/* Editable Polaroid Card */}
            <div className="my-auto flex flex-col items-center py-2">
              <div
                className="group/polaroid relative w-[78%] max-w-[240px] -rotate-2 rounded-[2px] bg-[#FFFFFF] p-2.5 pb-6 shadow-[0_10px_22px_rgba(0,0,0,0.16)]"
                style={{ border: '1px solid rgba(0,0,0,0.08)' }}
              >
                {/* Masking Tape Strip */}
                <div
                  className="pointer-events-none absolute -top-2.5 left-1/2 h-4 w-16 -translate-x-1/2 rotate-2 opacity-80"
                  style={{
                    backgroundColor: '#EFE4B0',
                    boxShadow: '0 1px 2px rgba(0,0,0,0.12)',
                  }}
                />
                <div className="relative aspect-square w-full overflow-hidden bg-[#E5E0D5]">
                  {!imgFailed && data.spread1.polaroidImage ? (
                    <img
                      src={bakedExportSrc ?? data.spread1.polaroidImage}
                      alt={data.spread1.polaroidCaption || 'Recuerdo Polaroid'}
                      referrerPolicy="no-referrer"
                      onError={() => setImgFailed(true)}
                      style={
                        bakedExportSrc
                          ? undefined
                          : {
                              filter: activePolaroidFilter.cssFilter,
                              opacity: activePolaroidFilter.opacity,
                            }
                      }
                      className="h-full w-full object-cover transition-all duration-200"
                    />
                  ) : (
                    <div className="flex h-full w-full flex-col items-center justify-center bg-[#EBE6DA] p-3 text-center">
                      <svg
                        width="32"
                        height="32"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#78716C"
                        strokeWidth="1.5"
                        aria-hidden="true"
                      >
                        <rect x="3" y="5" width="18" height="14" rx="2" />
                        <circle cx="8.5" cy="10.5" r="1.5" />
                        <path d="M21 15l-5-5L5 19" />
                      </svg>
                      <span className="mt-1.5 text-[10px] font-medium text-[#57534E]">
                        {data.spread1.polaroidCaption || 'Foto del año'}
                      </span>
                    </div>
                  )}

                  {/* Polaroid Photo Filter Overlay Buttons */}
                  {interactive && onChangePolaroidFilter && (
                    <div
                      data-html2canvas-ignore="true"
                      role="group"
                      aria-label="Filtros de fotografía Polaroid"
                      className={`absolute inset-x-1.5 bottom-1.5 z-20 grid grid-cols-2 gap-1 rounded-md bg-stone-950/75 p-1 backdrop-blur-xs transition-opacity duration-150 ${
                        data.spread1.hasUploadedPhoto
                          ? 'opacity-100'
                          : 'opacity-0 group-hover/polaroid:opacity-100 group-focus-within/polaroid:opacity-100'
                      }`}
                    >
                      {POLAROID_FILTERS.map((preset) => {
                        const selected = data.spread1.polaroidFilter === preset.id;
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onChangePolaroidFilter(preset.id);
                            }}
                            aria-pressed={selected}
                            className={`rounded px-1.5 py-1 text-[9.5px] font-semibold leading-none transition-colors whitespace-nowrap ${
                              selected
                                ? 'bg-white text-stone-950'
                                : 'text-white/90 hover:bg-white/20'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  )}
                </div>
                <p
                  className="mt-2 truncate text-center text-[11px] font-medium italic text-[#3F3A36]"
                  style={{ fontFamily: 'var(--font-serif)' }}
                >
                  {data.spread1.polaroidCaption}
                </p>
              </div>
            </div>

            {/* Giant Name */}
            <div className="border-t pt-2.5" style={{ borderColor: theme.borderHex }}>
              <p
                className="text-[10px] font-semibold tracking-[0.16em] uppercase"
                style={{ color: theme.mutedHex }}
              >
                TITULAR
              </p>
              <h3
                className="mt-0.5 truncate text-[34px] leading-[0.95] font-bold tracking-tight uppercase sm:text-[40px]"
                style={{ fontFamily: 'var(--font-condensed)', color: theme.inkHex }}
              >
                {data.spread1.giantName || 'TU NOMBRE'}
              </h3>
            </div>
          </div>
        );

      case 's1Right':
        return (
          <div className="flex h-full flex-col justify-between">
            <div>
              <div className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase" style={{ color: theme.mutedHex }}>
                <span>CALENDARIO ANUAL</span>
                <span className="font-mono tabular-nums">12 MESES</span>
              </div>
              <h3
                className="mt-1.5 text-2xl leading-tight font-bold tracking-tight uppercase"
                style={{ fontFamily: 'var(--font-condensed)', color: theme.inkHex }}
              >
                {data.spread1.calendarTitle}
              </h3>
              <p className="mt-0.5 text-[11px]" style={{ color: theme.mutedHex }}>
                {data.spread1.calendarSubtitle}
              </p>
            </div>

            {/* 12-Month Editorial Grid */}
            <div className="my-auto grid grid-cols-3 gap-2 py-2">
              {MONTH_LABELS.map((month, idx) => {
                const isActive = data.spread1.highlightedMonths.includes(idx);
                return (
                  <button
                    key={month}
                    type="button"
                    disabled={!interactive}
                    onClick={() => onToggleMonth?.(idx)}
                    aria-pressed={isActive}
                    aria-label={`Marcar mes ${month}`}
                    className={`group relative flex flex-col items-start justify-between rounded-md border p-2 text-left transition-transform duration-150 ${
                      interactive ? 'cursor-pointer hover:-translate-y-0.5' : ''
                    }`}
                    style={{
                      backgroundColor: isActive ? theme.inkHex : 'rgba(255,255,255,0.45)',
                      borderColor: isActive ? theme.inkHex : theme.borderHex,
                      color: isActive ? theme.bgHex : theme.inkHex,
                    }}
                  >
                    <div className="flex w-full items-center justify-between">
                      <span className="font-mono text-[10px] font-bold tracking-wider">
                        {month}
                      </span>
                      <span
                        className="font-mono text-[9px] tabular-nums opacity-70"
                      >
                        {String(idx + 1).padStart(2, '0')}
                      </span>
                    </div>
                    <div className="mt-2 flex w-full items-center justify-between">
                      <div className="flex gap-0.5">
                        {[0, 1, 2].map((dot) => (
                          <span
                            key={dot}
                            className="h-1 w-2.5 rounded-xs"
                            style={{
                              backgroundColor: isActive
                                ? theme.bgHex
                                : 'rgba(28, 25, 23, 0.18)',
                              opacity: isActive ? 0.85 : 1,
                            }}
                          />
                        ))}
                      </div>
                      {isActive && (
                        <span
                          className="text-[9px] font-bold"
                          aria-hidden="true"
                        >
                          ★
                        </span>
                      )}
                    </div>
                  </button>
                );
              })}
            </div>

            <div
              className="flex items-center justify-between border-t pt-2 text-[10px] font-mono tabular-nums"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>MESES ACTIVOS</span>
              <span className="font-bold" style={{ color: theme.inkHex }}>
                {data.spread1.highlightedMonths.length} / 12
              </span>
            </div>
          </div>
        );

      case 's2Left':
        return (
          <div className="flex h-full flex-col justify-between">
            <div
              className="flex items-center justify-between border-b pb-2 text-[10px] font-semibold tracking-[0.18em] uppercase"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>CAPÍTULO 02 · HITOS</span>
              <span className="font-mono tabular-nums">{data.cover.year}</span>
            </div>

            <div className="my-auto flex flex-col items-start justify-center py-2">
              <div
                className="font-bold leading-[0.82] tracking-tighter tabular-nums select-none"
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'clamp(5.2rem, 11vw, 7.5rem)',
                  color: theme.inkHex,
                }}
              >
                {data.spread2.giantNumber || '0'}
              </div>
              <h3
                className="mt-3 text-xl font-extrabold tracking-tight uppercase sm:text-2xl"
                style={{ fontFamily: 'var(--font-display)', color: theme.inkHex }}
              >
                {data.spread2.statHeadline}
              </h3>
              <p
                className="mt-2 max-w-[26ch] text-xs leading-relaxed"
                style={{ color: theme.mutedHex }}
              >
                {data.spread2.statSubtext}
              </p>
            </div>

            <div
              className="flex items-center justify-between border-t pt-2 text-[10px] font-mono tracking-wider uppercase"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>REGISTRO VERIFICADO</span>
              <span>PASAPORTE · P.03</span>
            </div>
          </div>
        );

      case 's2Right': {
        const bars = data.spread2.chartBars;
        const maxVal = Math.max(10, ...bars.map((b) => Number(b.value) || 0));
        const totalVal = bars.reduce((acc, b) => acc + (Number(b.value) || 0), 0);

        return (
          <div className="flex h-full flex-col justify-between">
            <div>
              <div
                className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: theme.mutedHex }}
              >
                <span>GRÁFICOS VECTORIALES</span>
                <span className="font-mono tabular-nums">TOTAL {totalVal}h</span>
              </div>
              <h3
                className="mt-1.5 text-xl font-bold tracking-tight uppercase"
                style={{ fontFamily: 'var(--font-condensed)', color: theme.inkHex }}
              >
                {data.spread2.chartTitle}
              </h3>
              <p className="mt-0.5 text-[11px]" style={{ color: theme.mutedHex }}>
                {data.spread2.chartCaption}
              </p>
            </div>

            {/* Editorial Vector Chart */}
            <div
              className="my-auto rounded-lg border p-3"
              style={{
                borderColor: theme.borderHex,
                backgroundColor: 'rgba(255,255,255,0.48)',
              }}
            >
              <svg
                viewBox="0 0 260 155"
                className="h-36 w-full overflow-visible"
                role="img"
                aria-label={data.spread2.chartTitle}
              >
                {/* Horizontal grid lines */}
                {[25, 58, 91, 124].map((y) => (
                  <line
                    key={y}
                    x1="10"
                    y1={y}
                    x2="250"
                    y2={y}
                    stroke={theme.inkHex}
                    strokeOpacity="0.12"
                    strokeDasharray="3 3"
                  />
                ))}

                {/* Trendline connecting tops */}
                {bars.length > 1 && (
                  <polyline
                    fill="none"
                    stroke={theme.accentHex}
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    points={bars
                      .map((bar, i) => {
                        const x = 36 + i * 62;
                        const h = Math.max(8, ((Number(bar.value) || 0) / maxVal) * 92);
                        const y = 124 - h;
                        return `${x},${y}`;
                      })
                      .join(' ')}
                  />
                )}

                {/* Bars & labels */}
                {bars.map((bar, i) => {
                  const val = Number(bar.value) || 0;
                  const h = Math.max(8, (val / maxVal) * 92);
                  const x = 22 + i * 62;
                  const y = 124 - h;
                  return (
                    <g key={`${bar.label}-${i}`}>
                      <rect
                        x={x}
                        y={y}
                        width="28"
                        height={h}
                        rx="4"
                        fill={i === bars.length - 1 ? theme.accentHex : theme.inkHex}
                        fillOpacity={i === bars.length - 1 ? 0.92 : 0.82}
                      />
                      <circle
                        cx={x + 14}
                        cy={y}
                        r="3.5"
                        fill="#FFFFFF"
                        stroke={theme.accentHex}
                        strokeWidth="2"
                      />
                      <text
                        x={x + 14}
                        y={y - 8}
                        textAnchor="middle"
                        fill={theme.inkHex}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="9.5"
                        fontWeight="700"
                      >
                        {val}
                      </text>
                      <text
                        x={x + 14}
                        y="142"
                        textAnchor="middle"
                        fill={theme.mutedHex}
                        fontFamily="JetBrains Mono, monospace"
                        fontSize="10"
                        fontWeight="700"
                      >
                        {bar.label}
                      </text>
                    </g>
                  );
                })}
              </svg>
            </div>

            {/* Bottom Dial Mini-Summary */}
            <div className="flex items-center justify-between border-t pt-2" style={{ borderColor: theme.borderHex }}>
              <div className="flex items-center gap-2">
                <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    fill="none"
                    stroke={theme.borderHex}
                    strokeWidth="3"
                  />
                  <circle
                    cx="12"
                    cy="12"
                    r="9"
                    fill="none"
                    stroke={theme.accentHex}
                    strokeWidth="3"
                    strokeDasharray="44 60"
                    strokeLinecap="round"
                    transform="rotate(-90 12 12)"
                  />
                </svg>
                <span className="text-[10px] font-semibold uppercase tracking-wider" style={{ color: theme.inkHex }}>
                  PICO EN {bars.reduce((best, cur) => (cur.value > best.value ? cur : best), bars[0])?.label}
                </span>
              </div>
              <span className="font-mono text-[10px] tabular-nums" style={{ color: theme.mutedHex }}>
                PASAPORTE · P.04
              </span>
            </div>
          </div>
        );
      }

      case 's3Left':
        return (
          <div className="flex h-full flex-col justify-between">
            <div
              className="flex items-center justify-between border-b pb-2 text-[10px] font-semibold tracking-[0.18em] uppercase"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>CAPÍTULO 03 · PROGRESO</span>
              <span className="font-mono tabular-nums">{data.cover.year}</span>
            </div>

            <div className="my-auto py-2">
              <div
                className="font-bold leading-[0.82] tracking-tighter tabular-nums select-none"
                style={{
                  fontFamily: 'var(--font-condensed)',
                  fontSize: 'clamp(5.2rem, 11vw, 7.5rem)',
                  color: theme.inkHex,
                }}
              >
                {data.spread3.giantNumber || '0'}
              </div>

              {/* Segmented Progress Bar Visual */}
              <div className="mt-4 flex items-center gap-1">
                {Array.from({ length: 10 }).map((_, idx) => (
                  <span
                    key={idx}
                    className="h-2 flex-1 rounded-xs"
                    style={{
                      backgroundColor: idx < 8 ? theme.inkHex : 'rgba(255,255,255,0.45)',
                    }}
                  />
                ))}
              </div>

              <h3
                className="mt-3 text-xl font-extrabold tracking-tight uppercase sm:text-2xl"
                style={{ fontFamily: 'var(--font-display)', color: theme.inkHex }}
              >
                {data.spread3.progressHeadline}
              </h3>
              <p
                className="mt-2 max-w-[26ch] text-xs leading-relaxed"
                style={{ color: theme.mutedHex }}
              >
                {data.spread3.progressSubtext}
              </p>
            </div>

            <div
              className="flex items-center justify-between border-t pt-2 text-[10px] font-mono tracking-wider uppercase"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>RUTA COMPLETADA</span>
              <span>PASAPORTE · P.05</span>
            </div>
          </div>
        );

      case 's3Right':
        return (
          <div className="flex h-full flex-col justify-between">
            <div>
              <div
                className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase"
                style={{ color: theme.mutedHex }}
              >
                <span>DISTINCIONES</span>
                <span className="font-mono tabular-nums">{data.spread3.medals.length} MEDALLAS</span>
              </div>
              <h3
                className="mt-1.5 text-xl font-bold tracking-tight uppercase"
                style={{ fontFamily: 'var(--font-condensed)', color: theme.inkHex }}
              >
                {data.spread3.medalsTitle}
              </h3>
            </div>

            <div className="my-auto space-y-2.5 py-2">
              {data.spread3.medals.map((medal, idx) => {
                const medalColors = [
                  { disc: '#F4C44E', rim: '#8C5E0A', ribbon: '#1D4ED8' },
                  { disc: '#D6DCE5', rim: '#475569', ribbon: '#BE123C' },
                  { disc: '#E49B6C', rim: '#7C2D12', ribbon: '#15803D' },
                ][idx % 3];

                return (
                  <div
                    key={idx}
                    className="flex items-center gap-3 rounded-lg border px-3 py-2"
                    style={{
                      borderColor: theme.borderHex,
                      backgroundColor: 'rgba(255,255,255,0.52)',
                    }}
                  >
                    <svg
                      width="38"
                      height="42"
                      viewBox="0 0 40 44"
                      className="shrink-0"
                      aria-hidden="true"
                    >
                      <path
                        d="M11 2H29L25 18H15L11 2Z"
                        fill={medalColors.ribbon}
                      />
                      <circle
                        cx="20"
                        cy="28"
                        r="12"
                        fill={medalColors.disc}
                        stroke={medalColors.rim}
                        strokeWidth="2"
                      />
                      <path
                        d="M20 21L22 25.5L26.8 26L23.2 29.2L24.2 34L20 31.4L15.8 34L16.8 29.2L13.2 26L18 25.5L20 21Z"
                        fill="#FFFFFF"
                        fillOpacity="0.85"
                      />
                    </svg>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p
                          className="truncate text-xs font-bold uppercase tracking-wide"
                          style={{ color: theme.inkHex }}
                        >
                          {medal.title}
                        </p>
                        <span
                          className="shrink-0 font-mono text-[9px] font-bold tracking-widest"
                          style={{ color: theme.accentHex }}
                        >
                          {medal.rank}
                        </span>
                      </div>
                      <p className="mt-0.5 truncate text-[11px]" style={{ color: theme.mutedHex }}>
                        {medal.subtitle}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              className="flex items-center justify-between border-t pt-2 text-[10px] font-mono tracking-wider uppercase"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>ARCHIVO DE MÉRITOS</span>
              <span>PASAPORTE · P.06</span>
            </div>
          </div>
        );

      case 's4Left':
        return (
          <div className="flex h-full flex-col justify-between">
            <div
              className="flex items-center justify-between text-[10px] font-semibold tracking-[0.18em] uppercase"
              style={{ color: theme.mutedHex }}
            >
              <span>CAPÍTULO 04 · CIERRE</span>
              <span className="font-mono tabular-nums">{data.cover.year}</span>
            </div>

            {/* Bold Yellow / Pink Editorial Color Blocks */}
            <div className="my-auto grid grid-cols-1 gap-2.5 py-2">
              <div
                className="rounded-lg p-3.5"
                style={{
                  backgroundColor: '#F7DC6F',
                  color: '#1D190C',
                  border: '1.5px solid rgba(29,25,12,0.16)',
                }}
              >
                <span className="font-mono text-[9.5px] font-bold tracking-[0.2em] uppercase opacity-75">
                  {data.spread4.blockOneLabel}
                </span>
                <p
                  className="mt-1 truncate text-3xl font-bold leading-none uppercase"
                  style={{ fontFamily: 'var(--font-condensed)' }}
                >
                  {data.spread4.blockOneValue}
                </p>
              </div>

              <div
                className="rounded-lg p-3.5"
                style={{
                  backgroundColor: '#F7B7CC',
                  color: '#1B1418',
                  border: '1.5px solid rgba(27,20,24,0.16)',
                }}
              >
                <span className="font-mono text-[9.5px] font-bold tracking-[0.2em] uppercase opacity-75">
                  {data.spread4.blockTwoLabel}
                </span>
                <p
                  className="mt-1 truncate text-3xl font-bold leading-none uppercase"
                  style={{ fontFamily: 'var(--font-condensed)' }}
                >
                  {data.spread4.blockTwoValue}
                </p>
              </div>

              <blockquote
                className="pt-1 text-xs leading-relaxed italic"
                style={{ fontFamily: 'var(--font-serif)', color: theme.inkHex }}
              >
                “{data.spread4.closingQuote}”
              </blockquote>
            </div>

            <div
              className="flex items-center justify-between border-t pt-2 text-[10px] font-mono tracking-wider uppercase"
              style={{ borderColor: theme.borderHex, color: theme.mutedHex }}
            >
              <span>MANIFIESTO DE CIERRE</span>
              <span>PASAPORTE · P.07</span>
            </div>
          </div>
        );

      case 's4Right':
        return (
          <div className="flex h-full flex-col justify-between">
            {/* Top Passport Customs Stamps */}
            <div className="flex items-start justify-between gap-2">
              <div
                className="inline-block -rotate-6 rounded border-2 px-2.5 py-1.5"
                style={{
                  borderColor: '#1D4ED8',
                  color: '#1D4ED8',
                }}
              >
                <p className="font-mono text-[8.5px] font-bold tracking-[0.18em] uppercase">
                  SALIDA AUTORIZADA
                </p>
                <p className="font-mono text-xs font-bold tracking-wider">
                  {data.spread4.stampCity}
                </p>
                <p className="font-mono text-[8px] tabular-nums opacity-85">
                  {data.spread4.stampDate}
                </p>
              </div>

              {/* Circular Visa Ink Stamp */}
              <svg
                width="68"
                height="68"
                viewBox="0 0 72 72"
                className="shrink-0 rotate-12 opacity-90"
                aria-hidden="true"
              >
                <circle
                  cx="36"
                  cy="36"
                  r="31"
                  fill="none"
                  stroke="#B91C57"
                  strokeWidth="2.4"
                  strokeDasharray="5 2.5"
                />
                <circle
                  cx="36"
                  cy="36"
                  r="23"
                  fill="none"
                  stroke="#B91C57"
                  strokeWidth="1.2"
                />
                <text
                  x="36"
                  y="33"
                  textAnchor="middle"
                  fill="#B91C57"
                  fontFamily="Antonio, sans-serif"
                  fontSize="11"
                  fontWeight="700"
                  letterSpacing="1.5"
                >
                  APROBADO
                </text>
                <text
                  x="36"
                  y="45"
                  textAnchor="middle"
                  fill="#B91C57"
                  fontFamily="JetBrains Mono, monospace"
                  fontSize="8"
                  fontWeight="700"
                >
                  {data.cover.year}
                </text>
              </svg>
            </div>

            {/* Giant SHIP IT Stamp Block */}
            <div className="my-auto flex flex-col items-center justify-center py-2 text-center">
              <div
                className="-rotate-3 border-4 px-5 py-3"
                style={{
                  borderColor: theme.inkHex,
                  boxShadow: `4px 4px 0px ${theme.accentHex}`,
                }}
              >
                <h3
                  className="text-5xl leading-[0.88] font-bold tracking-tight uppercase sm:text-6xl"
                  style={{ fontFamily: 'var(--font-condensed)', color: theme.inkHex }}
                >
                  {data.spread4.shipItWord || 'SHIP IT'}
                </h3>
              </div>
              <p
                className="mt-3 font-mono text-[10px] font-bold tracking-[0.22em] uppercase"
                style={{ color: theme.accentHex }}
              >
                {data.spread4.shipItSubtext}
              </p>
            </div>

            {/* Bottom MRZ Passport Machine-Readable Zone */}
            <div
              className="border-t pt-2 font-mono text-[8.5px] leading-tight tracking-[0.14em] uppercase opacity-75"
              style={{ borderColor: theme.borderHex, color: theme.inkHex }}
            >
              <p className="truncate">
                P&lt;ESP{(data.cover.ownerName || 'TITULAR').replace(/\s+/g, '<')}&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;
              </p>
              <p className="truncate">
                {data.cover.year}WRAP&lt;&lt;001&lt;&lt;SHIPIT&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;88
              </p>
            </div>
          </div>
        );
    }
  };

  return (
    <div
      ref={pageRef}
      data-page-slot={pageKey}
      className={`relative h-full w-full overflow-hidden select-none ${
        side === 'left' ? 'rounded-l-[6px]' : 'rounded-r-[6px]'
      }`}
      style={{
        backgroundColor: theme.bgHex,
        color: theme.inkHex,
      }}
    >
      {/* Subtle Paper Grain */}
      <div className="paper-grain pointer-events-none absolute inset-0" />

      {/* Inner Page Content */}
      <div className="relative z-10 flex h-full flex-col p-5 sm:p-6">
        <div className="flex-1 overflow-hidden">{renderPageContent()}</div>
        <div
          className={`mt-1 flex items-center ${
            side === 'left' ? 'justify-start pl-7' : 'justify-end pr-7'
          }`}
        >
          <span
            className="font-mono text-[9px] tabular-nums opacity-55"
            style={{ color: theme.inkHex }}
          >
            {pageNumber}
          </span>
        </div>
      </div>

      {/* Spine Binding Shadow */}
      <div
        className={`pointer-events-none absolute inset-y-0 w-10 ${
          side === 'left' ? 'right-0 spine-crease-left' : 'left-0 spine-crease-right'
        }`}
      />

      {/* Interactive Page Edge Curl Trigger */}
      {interactive && onFlipEdge && (
        <button
          type="button"
          onClick={onFlipEdge}
          data-html2canvas-ignore="true"
          aria-label={side === 'left' ? 'Volver a la hoja anterior' : 'Pasar a la siguiente hoja'}
          className={`group absolute bottom-0 z-20 flex h-11 w-11 items-end p-2 opacity-60 transition-opacity hover:opacity-100 focus-visible:opacity-100 ${
            side === 'left' ? 'left-0 justify-start' : 'right-0 justify-end'
          }`}
          title={side === 'left' ? 'Hoja anterior' : 'Siguiente hoja'}
        >
          <span
            className="flex h-6 w-6 items-center justify-center rounded-full border text-xs font-bold shadow-sm transition-transform group-hover:scale-110"
            style={{
              backgroundColor: 'rgba(255,255,255,0.82)',
              borderColor: 'rgba(0,0,0,0.16)',
              color: '#1C1917',
            }}
          >
            {side === 'left' ? '‹' : '›'}
          </span>
        </button>
      )}

      {/* Placed 3D Stickers */}
      {pageStickers.map((sticker) => (
        <PlacedStickerItem
          key={sticker.id}
          sticker={sticker}
          containerRef={pageRef}
          onMove={onMoveSticker}
          onRotate={onRotateSticker}
          onRemove={onRemoveSticker}
        />
      ))}
    </div>
  );
};
