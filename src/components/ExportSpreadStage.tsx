import React from 'react';
import {
  PassportData,
  SpreadIndex,
  getLeatherTheme,
  getSpreadPages,
} from '../utils/passportModel';
import { LeatherCover } from './LeatherCover';
import { PassportPageFace } from './PassportSpreads';

interface ExportSpreadStageProps {
  exportRef: React.RefObject<HTMLDivElement | null>;
  data: PassportData;
  spreadIndex: SpreadIndex;
  recordingActive?: boolean;
  recordingRefs?: React.MutableRefObject<Array<HTMLDivElement | null>>;
}

const noop = () => {};

const FlatSpreadSnapshot: React.FC<{
  data: PassportData;
  index: SpreadIndex;
}> = ({ data, index }) => {
  const leatherTheme = getLeatherTheme(data.leatherColor);
  const spreadPages = getSpreadPages(index);

  if (!spreadPages) {
    return (
      <div className="h-[540px] w-[390px] rounded-r-2xl rounded-l-[4px] shadow-[0_20px_40px_rgba(10,26,16,0.34)]">
        <LeatherCover theme={leatherTheme} cover={data.cover} />
      </div>
    );
  }

  return (
    <div
      className="relative flex h-[540px] w-[820px] rounded-2xl p-[10px]"
      style={{
        background: `linear-gradient(155deg, ${leatherTheme.highlightHex} 0%, ${leatherTheme.baseHex} 60%, ${leatherTheme.shadowHex} 100%)`,
        boxShadow: '0 22px 44px rgba(10, 26, 16, 0.34)',
      }}
    >
      <div className="relative h-full w-1/2">
        <PassportPageFace
          pageKey={spreadPages.left}
          side="left"
          pageNumber={String(index * 2 - 1).padStart(2, '0')}
          data={data}
          onMoveSticker={noop}
          onRotateSticker={noop}
          onRemoveSticker={noop}
          interactive={false}
        />
      </div>

      <div className="relative h-full w-1/2">
        <PassportPageFace
          pageKey={spreadPages.right}
          side="right"
          pageNumber={String(index * 2).padStart(2, '0')}
          data={data}
          onMoveSticker={noop}
          onRotateSticker={noop}
          onRemoveSticker={noop}
          interactive={false}
        />
      </div>

      <div
        className="pointer-events-none absolute top-2 bottom-2 left-1/2 w-3 -translate-x-1/2"
        style={{
          background:
            'linear-gradient(to right, rgba(0,0,0,0.22), rgba(0,0,0,0.42), rgba(0,0,0,0.22))',
        }}
      />
    </div>
  );
};

/**
 * Flat, zero-3D-transform high-resolution twin of the current spread or cover
 * for html2canvas PNG export and transient 5-spread capture during video recording.
 */
export const ExportSpreadStage: React.FC<ExportSpreadStageProps> = ({
  exportRef,
  data,
  spreadIndex,
  recordingActive = false,
  recordingRefs,
}) => {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-[-9999px] z-[-1]"
    >
      <div
        ref={exportRef}
        className="p-8"
        style={{
          backgroundColor: '#DBE8DE',
          backgroundImage:
            'linear-gradient(to right, rgba(24, 58, 38, 0.08) 1px, transparent 1px), linear-gradient(to bottom, rgba(24, 58, 38, 0.08) 1px, transparent 1px)',
          backgroundSize: '32px 32px',
        }}
      >
        <FlatSpreadSnapshot data={data} index={spreadIndex} />
      </div>

      {recordingActive && recordingRefs && (
        <div>
          {([0, 1, 2, 3, 4] as SpreadIndex[]).map((idx) => (
            <div
              key={idx}
              ref={(el) => {
                recordingRefs.current[idx] = el;
              }}
              className="inline-block"
            >
              <FlatSpreadSnapshot data={data} index={idx} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
