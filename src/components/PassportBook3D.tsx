import React from 'react';
import {
  PassportData,
  PolaroidFilter,
  SpreadIndex,
  getLeatherTheme,
} from '../utils/passportModel';
import { LeatherCover } from './LeatherCover';
import { PassportPageFace } from './PassportSpreads';

interface PassportBook3DProps {
  data: PassportData;
  spreadIndex: SpreadIndex;
  onSpreadChange: (next: SpreadIndex) => void;
  onMoveSticker: (id: string, xPct: number, yPct: number) => void;
  onRotateSticker: (id: string) => void;
  onRemoveSticker: (id: string) => void;
  onToggleMonth: (monthIdx: number) => void;
  onChangePolaroidFilter: (filter: PolaroidFilter) => void;
}

export const PassportBook3D: React.FC<PassportBook3DProps> = ({
  data,
  spreadIndex,
  onSpreadChange,
  onMoveSticker,
  onRotateSticker,
  onRemoveSticker,
  onToggleMonth,
  onChangePolaroidFilter,
}) => {
  const leatherTheme = getLeatherTheme(data.leatherColor);
  const isClosed = spreadIndex === 0;

  // Leaves 0..3:
  // Leaf 0: Front = Leather Cover, Back = Hoja 1 Left (s1Left)
  // Leaf 1: Front = Hoja 1 Right (s1Right), Back = Hoja 2 Left (s2Left)
  // Leaf 2: Front = Hoja 2 Right (s2Right), Back = Hoja 3 Left (s3Left)
  // Leaf 3: Front = Hoja 3 Right (s3Right), Back = Hoja 4 Left (s4Left)
  // Fixed Back Base: Hoja 4 Right (s4Right)
  const leaves: Array<{
    id: number;
    zOffset: number;
    front: React.ReactNode;
    back: React.ReactNode;
  }> = [
    {
      id: 0,
      zOffset: 6,
      front: (
        <LeatherCover
          theme={leatherTheme}
          cover={data.cover}
          onOpenClick={() => onSpreadChange(1)}
        />
      ),
      back: (
        <div
          className="h-full w-full rounded-l-2xl p-[9px] pr-0"
          style={{
            background: `linear-gradient(155deg, ${leatherTheme.highlightHex} 0%, ${leatherTheme.baseHex} 100%)`,
            boxShadow: 'inset 2px 0 6px rgba(0,0,0,0.45)',
          }}
        >
          <PassportPageFace
            pageKey="s1Left"
            side="left"
            pageNumber="01"
            data={data}
            onMoveSticker={onMoveSticker}
            onRotateSticker={onRotateSticker}
            onRemoveSticker={onRemoveSticker}
            onChangePolaroidFilter={onChangePolaroidFilter}
            onFlipEdge={() => onSpreadChange(0)}
          />
        </div>
      ),
    },
    {
      id: 1,
      zOffset: 4.5,
      front: (
        <PassportPageFace
          pageKey="s1Right"
          side="right"
          pageNumber="02"
          data={data}
          onMoveSticker={onMoveSticker}
          onRotateSticker={onRotateSticker}
          onRemoveSticker={onRemoveSticker}
          onToggleMonth={onToggleMonth}
          onFlipEdge={() => onSpreadChange(2)}
        />
      ),
      back: (
        <PassportPageFace
          pageKey="s2Left"
          side="left"
          pageNumber="03"
          data={data}
          onMoveSticker={onMoveSticker}
          onRotateSticker={onRotateSticker}
          onRemoveSticker={onRemoveSticker}
          onFlipEdge={() => onSpreadChange(1)}
        />
      ),
    },
    {
      id: 2,
      zOffset: 3,
      front: (
        <PassportPageFace
          pageKey="s2Right"
          side="right"
          pageNumber="04"
          data={data}
          onMoveSticker={onMoveSticker}
          onRotateSticker={onRotateSticker}
          onRemoveSticker={onRemoveSticker}
          onFlipEdge={() => onSpreadChange(3)}
        />
      ),
      back: (
        <PassportPageFace
          pageKey="s3Left"
          side="left"
          pageNumber="05"
          data={data}
          onMoveSticker={onMoveSticker}
          onRotateSticker={onRotateSticker}
          onRemoveSticker={onRemoveSticker}
          onFlipEdge={() => onSpreadChange(2)}
        />
      ),
    },
    {
      id: 3,
      zOffset: 1.5,
      front: (
        <PassportPageFace
          pageKey="s3Right"
          side="right"
          pageNumber="06"
          data={data}
          onMoveSticker={onMoveSticker}
          onRotateSticker={onRotateSticker}
          onRemoveSticker={onRemoveSticker}
          onFlipEdge={() => onSpreadChange(4)}
        />
      ),
      back: (
        <PassportPageFace
          pageKey="s4Left"
          side="left"
          pageNumber="07"
          data={data}
          onMoveSticker={onMoveSticker}
          onRotateSticker={onRotateSticker}
          onRemoveSticker={onRemoveSticker}
          onFlipEdge={() => onSpreadChange(3)}
        />
      ),
    },
  ];

  return (
    <div
      data-testid="passport-book-3d"
      data-spread={spreadIndex}
      className="book-stage relative mx-auto flex w-full items-center justify-center py-4"
    >
      {/* Book Aspect Wrapper: 2-page open width = 760px (380px per page), height = 510px */}
      <div
        className="book-assembly relative h-[430px] w-[620px] sm:h-[490px] sm:w-[720px] xl:h-[520px] xl:w-[760px]"
        style={{
          transform: isClosed
            ? 'translateX(-25%) rotateX(7deg) rotateY(-4deg)'
            : 'translateX(0%) rotateX(5deg) rotateY(0deg)',
        }}
      >
        {/* Physical Table Cast Shadow */}
        <div
          className="pointer-events-none absolute top-4 bottom-[-18px] rounded-2xl transition-all duration-700"
          style={{
            left: isClosed ? '50%' : '0%',
            right: '0%',
            background: 'rgba(10, 26, 16, 0.34)',
            filter: 'blur(22px)',
            transform: 'translateZ(-16px) translateY(14px)',
          }}
        />

        {/* Back Leather Cover Base (Right half + visible leather overhang) */}
        <div
          className="absolute top-0 bottom-0 left-1/2 right-0 rounded-r-2xl"
          style={{
            transform: 'translateZ(-4px)',
            background: `linear-gradient(155deg, ${leatherTheme.highlightHex} 0%, ${leatherTheme.baseHex} 60%, ${leatherTheme.shadowHex} 100%)`,
            boxShadow: `
              0 18px 36px rgba(8, 22, 14, 0.36),
              0 4px 10px rgba(0, 0, 0, 0.28),
              inset 0 1px 2px rgba(255,255,255,0.16)
            `,
          }}
        />

        {/* Physical Stacked Page Block Thickness (Right edge paper striations) */}
        <div
          className="pointer-events-none absolute top-[10px] bottom-[10px] right-[5px] w-[10px] rounded-r-sm"
          style={{
            left: 'calc(100% - 14px)',
            transform: 'translateZ(-2px) rotateY(76deg)',
            transformOrigin: 'right center',
            background:
              'repeating-linear-gradient(to right, #EFE8D8 0px, #EFE8D8 2px, #D6CEBC 2px, #D6CEBC 3px)',
            boxShadow: 'inset 0 0 6px rgba(0,0,0,0.2)',
          }}
        />

        {/* Left-Side Back Cover Bezel (visible when open) */}
        <div
          className="pointer-events-none absolute top-0 bottom-0 left-0 right-1/2 rounded-l-2xl transition-opacity duration-500"
          style={{
            opacity: isClosed ? 0 : 1,
            transform: 'translateZ(-5px)',
            background: `linear-gradient(205deg, ${leatherTheme.highlightHex} 0%, ${leatherTheme.baseHex} 60%, ${leatherTheme.shadowHex} 100%)`,
            boxShadow:
              '0 18px 36px rgba(8, 22, 14, 0.32), inset 0 1px 2px rgba(255,255,255,0.14)',
          }}
        />

        {/* Fixed Last Right Page (Hoja 4 Right) */}
        <div
          className="absolute top-[9px] bottom-[9px] left-1/2 right-[9px]"
          style={{
            transform: 'translateZ(0px)',
            boxShadow: '0 2px 6px rgba(0,0,0,0.12)',
          }}
        >
          <PassportPageFace
            pageKey="s4Right"
            side="right"
            pageNumber="08"
            data={data}
            onMoveSticker={onMoveSticker}
            onRotateSticker={onRotateSticker}
            onRemoveSticker={onRemoveSticker}
            interactive={spreadIndex === 4}
          />
        </div>

        {/* Center Leather Spine Binding Cap */}
        <div
          className="pointer-events-none absolute top-[2px] bottom-[2px] left-1/2 w-5 -translate-x-1/2 rounded-sm transition-opacity duration-500"
          style={{
            opacity: isClosed ? 0 : 1,
            transform: 'translateZ(-1px)',
            background: `linear-gradient(to right, ${leatherTheme.shadowHex}, ${leatherTheme.spineHex}, ${leatherTheme.shadowHex})`,
            boxShadow: 'inset 0 0 8px rgba(0,0,0,0.55)',
          }}
        />

        {/* 4 Hinged 3D Leaves */}
        {leaves.map((leaf) => {
          const isFlipped = spreadIndex > leaf.id;
          const isCoverLeaf = leaf.id === 0;
          const isActiveRightPage = !isFlipped && spreadIndex === leaf.id;
          const isActiveLeftPage = isFlipped && spreadIndex === leaf.id + 1;

          // World-space Z layering:
          // Unflipped (right side): L0=+8, L1=+6, L2=+4, L3=+2
          // Flipped (left side):   L0=+2, L1=+4, L2=+6, L3=+8
          const worldZ = isFlipped ? (leaf.id + 1) * 2 : (4 - leaf.id) * 2;
          const computedZIndex = isFlipped ? 10 + leaf.id : 30 - leaf.id;

          return (
            <div
              key={leaf.id}
              className={`book-sheet absolute left-1/2 ${
                isCoverLeaf ? 'top-0 bottom-0 right-0' : 'top-[9px] bottom-[9px] right-[9px]'
              }`}
              style={{
                zIndex: computedZIndex,
                transform: isFlipped
                  ? `translateZ(${worldZ}px) rotateY(-180deg)`
                  : `translateZ(${worldZ}px) rotateY(0deg)`,
                pointerEvents: isActiveRightPage || isActiveLeftPage ? 'auto' : 'none',
              }}
            >
              {/* Front Face */}
              <div
                className="book-sheet-face absolute inset-0"
                style={{
                  pointerEvents: isActiveRightPage ? 'auto' : 'none',
                  boxShadow: isCoverLeaf
                    ? 'none'
                    : 'inset 0 0 1px rgba(0,0,0,0.12), 2px 3px 10px rgba(0,0,0,0.12)',
                }}
              >
                {leaf.front}
                {/* Dynamic turning shadow cast while flipping */}
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: isFlipped ? 0.35 : 0,
                    background:
                      'linear-gradient(to right, rgba(0,0,0,0.35), transparent 55%)',
                  }}
                />
              </div>

              {/* Back Face */}
              <div
                className="book-sheet-face-back absolute inset-0"
                style={{
                  pointerEvents: isActiveLeftPage ? 'auto' : 'none',
                  boxShadow: isCoverLeaf
                    ? 'none'
                    : 'inset 0 0 1px rgba(0,0,0,0.12), -2px 3px 10px rgba(0,0,0,0.12)',
                }}
              >
                {leaf.back}
                <div
                  className="pointer-events-none absolute inset-0 transition-opacity duration-500"
                  style={{
                    opacity: isFlipped ? 0 : 0.35,
                    background:
                      'linear-gradient(to left, rgba(0,0,0,0.35), transparent 55%)',
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
