import React, { useRef, useState } from 'react';
import { RotateCw, X } from 'lucide-react';
import { PlacedSticker, StickerKind } from '../utils/passportModel';

interface StickerArtworkProps {
  kind: StickerKind;
  size?: number;
}

export const StickerArtwork: React.FC<StickerArtworkProps> = ({ kind, size = 76 }) => {
  switch (kind) {
    case 'suitcase':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Die-cut white sticker backing */}
          <rect x="10" y="24" width="80" height="62" rx="14" fill="#FFFFFF" />
          <rect x="34" y="10" width="32" height="22" rx="8" fill="#FFFFFF" />
          {/* Handle */}
          <path
            d="M39 27V18C39 15.8 40.8 14 43 14H57C59.2 14 61 15.8 61 18V27"
            stroke="#5C3A21"
            strokeWidth="4.5"
            strokeLinecap="round"
          />
          {/* Suitcase body */}
          <rect x="15" y="29" width="70" height="52" rx="9" fill="#C96F3B" stroke="#4A2B16" strokeWidth="2.5" />
          {/* Leather straps */}
          <rect x="27" y="29" width="8" height="52" fill="#6D3F20" />
          <rect x="65" y="29" width="8" height="52" fill="#6D3F20" />
          {/* Brass buckles */}
          <rect x="26" y="49" width="10" height="7" rx="1.5" fill="#F2C94C" stroke="#4A2B16" strokeWidth="1.2" />
          <rect x="64" y="49" width="10" height="7" rx="1.5" fill="#F2C94C" stroke="#4A2B16" strokeWidth="1.2" />
          {/* Travel tag */}
          <rect x="43" y="43" width="15" height="10" rx="2" transform="rotate(-12 43 43)" fill="#FAF5E8" stroke="#4A2B16" strokeWidth="1.2" />
          <circle cx="46" cy="46" r="1.4" fill="#B91C57" />
        </svg>
      );

    case 'exit-stamp':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 110 80"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Die-cut sticker border */}
          <rect x="4" y="8" width="102" height="64" rx="10" fill="#FFFFFF" />
          <rect
            x="9"
            y="13"
            width="92"
            height="54"
            rx="6"
            fill="#FFF7F8"
            stroke="#BE123C"
            strokeWidth="3"
          />
          <rect
            x="14"
            y="18"
            width="82"
            height="44"
            rx="4"
            stroke="#BE123C"
            strokeWidth="1.3"
            strokeDasharray="3 2"
          />
          <text
            x="55"
            y="36"
            textAnchor="middle"
            fill="#BE123C"
            fontFamily="Antonio, sans-serif"
            fontSize="19"
            fontWeight="700"
            letterSpacing="2"
          >
            EXIT 2026
          </text>
          <text
            x="55"
            y="53"
            textAnchor="middle"
            fill="#BE123C"
            fontFamily="JetBrains Mono, monospace"
            fontSize="8.5"
            fontWeight="700"
            letterSpacing="1.2"
          >
            ADUANA · OK
          </text>
        </svg>
      );

    case 'gold-medal':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* White sticker silhouette */}
          <path d="M27 8H73L65 44H35L27 8Z" fill="#FFFFFF" />
          <circle cx="50" cy="60" r="31" fill="#FFFFFF" />
          {/* Ribbon */}
          <path d="M32 12H48L44 42H36L32 12Z" fill="#1D4ED8" stroke="#1E293B" strokeWidth="1.8" />
          <path d="M52 12H68L64 42H56L52 12Z" fill="#DC2626" stroke="#1E293B" strokeWidth="1.8" />
          {/* Gold disc */}
          <circle cx="50" cy="60" r="26" fill="#F5C43D" stroke="#784E0B" strokeWidth="2.4" />
          <circle cx="50" cy="60" r="20" fill="#FCE07A" stroke="#B47B14" strokeWidth="1.5" />
          {/* Star */}
          <path
            d="M50 45L53.8 53.5L63 54.5L56 60.8L57.9 69.8L50 65L42.1 69.8L44 60.8L37 54.5L46.2 53.5L50 45Z"
            fill="#C97E0A"
            stroke="#784E0B"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
        </svg>
      );

    case 'airplane':
      return (
        <svg
          width={size}
          height={size}
          viewBox="0 0 100 100"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          {/* Die-cut backing */}
          <circle cx="50" cy="50" r="42" fill="#FFFFFF" />
          <circle cx="50" cy="50" r="37" fill="#E6F2FF" stroke="#1E3A8A" strokeWidth="2.2" />
          {/* Dotted flight arc */}
          <path
            d="M22 64C34 72 62 72 78 52"
            stroke="#2563EB"
            strokeWidth="2"
            strokeDasharray="3 3"
            strokeLinecap="round"
          />
          {/* Plane silhouette */}
          <path
            d="M72 30L56 44L63 63L56 66L46 50L35 55L36 64L31 66L26 56L18 52L21 47L29 48L39 40L24 27L31 23L49 33L67 24C70.5 22.5 74.5 26.5 72 30Z"
            fill="#1D4ED8"
            stroke="#0F172A"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
  }
};

interface PlacedStickerItemProps {
  sticker: PlacedSticker;
  containerRef: React.RefObject<HTMLDivElement | null>;
  onMove: (id: string, xPct: number, yPct: number) => void;
  onRotate: (id: string) => void;
  onRemove: (id: string) => void;
}

export const PlacedStickerItem: React.FC<PlacedStickerItemProps> = ({
  sticker,
  containerRef,
  onMove,
  onRotate,
  onRemove,
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const dragStartRef = useRef<{ pointerId: number; offsetX: number; offsetY: number } | null>(null);

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    e.stopPropagation();
    e.preventDefault();
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const currentX = (sticker.xPct / 100) * rect.width;
    const currentY = (sticker.yPct / 100) * rect.height;
    dragStartRef.current = {
      pointerId: e.pointerId,
      offsetX: e.clientX - (rect.left + currentX),
      offsetY: e.clientY - (rect.top + currentY),
    };
    e.currentTarget.setPointerCapture(e.pointerId);
    setIsDragging(true);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging || !dragStartRef.current || !containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const relX = e.clientX - rect.left - dragStartRef.current.offsetX;
    const relY = e.clientY - rect.top - dragStartRef.current.offsetY;
    const xPct = (relX / rect.width) * 100;
    const yPct = (relY / rect.height) * 100;
    onMove(sticker.id, xPct, yPct);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) {
      e.currentTarget.releasePointerCapture(e.pointerId);
    }
    dragStartRef.current = null;
    setIsDragging(false);
  };

  return (
    <div
      data-testid={`placed-sticker-${sticker.id}`}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
      style={{
        left: `${sticker.xPct}%`,
        top: `${sticker.yPct}%`,
        transform: `translate(-50%, -50%) rotate(${sticker.rotation}deg) scale(${isDragging ? 1.09 : sticker.scale})`,
        touchAction: 'none',
      }}
      className={`group absolute z-30 select-none ${
        isDragging ? 'cursor-grabbing z-40' : 'cursor-grab'
      }`}
      title="Arrastra para mover la pegatina"
    >
      <div className="sticker-physical relative">
        <StickerArtwork kind={sticker.kind} size={74} />
        <div
          data-html2canvas-ignore="true"
          className="pointer-events-none absolute -top-2.5 -right-2.5 flex items-center gap-1 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100"
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRotate(sticker.id);
            }}
            aria-label={`Rotar pegatina ${sticker.kind}`}
            className="flex h-5 w-5 items-center justify-center rounded-full border border-stone-300 bg-white text-stone-700 shadow-sm hover:bg-stone-100"
          >
            <RotateCw className="h-3 w-3" />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRemove(sticker.id);
            }}
            aria-label={`Eliminar pegatina ${sticker.kind}`}
            className="flex h-5 w-5 items-center justify-center rounded-full border border-rose-200 bg-rose-600 text-white shadow-sm hover:bg-rose-700"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  );
};
