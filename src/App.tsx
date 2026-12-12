import React, { useCallback, useEffect, useRef, useState } from 'react';
import html2canvas from 'html2canvas-pro';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  Download,
  Film,
} from 'lucide-react';
import {
  DEFAULT_PASSPORT_DATA,
  PageSlotKey,
  PassportData,
  PolaroidFilter,
  SPREAD_METADATA,
  SpreadIndex,
  StickerKind,
  applyJsonStatsToPassport,
  clampStickerPosition,
  createPlacedSticker,
  getNextSpreadIndex,
  getSpreadPages,
  mergePassportData,
  toggleHighlightedMonth,
} from './utils/passportModel';
import { recordPassportFlipVideo } from './utils/animationRecorder';
import { PassportBook3D } from './components/PassportBook3D';
import { EditorSidebar, SidebarTab } from './components/EditorSidebar';
import { ExportSpreadStage } from './components/ExportSpreadStage';
import { JsonImportModal } from './components/JsonImportModal';
import { StickerArtwork } from './components/Stickers';

const STORAGE_KEY = 'pasaporte-anual-3d-v1';

interface CatalogDragState {
  kind: StickerKind;
  x: number;
  y: number;
}

export default function App() {
  const [data, setData] = useState<PassportData>(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return mergePassportData(JSON.parse(saved));
      }
    } catch {
      // Fallback to default seed data if storage is unavailable
    }
    return structuredClone(DEFAULT_PASSPORT_DATA);
  });

  const [spreadIndex, setSpreadIndex] = useState<SpreadIndex>(0);
  const [activeTab, setActiveTab] = useState<SidebarTab>('content');
  const [catalogDrag, setCatalogDrag] = useState<CatalogDragState | null>(null);
  const [isExporting, setIsExporting] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  const [recordingPrepared, setRecordingPrepared] = useState(false);
  const [recordingSecondsLeft, setRecordingSecondsLeft] = useState<number>(5);
  const [isJsonModalOpen, setIsJsonModalOpen] = useState(false);
  const [exportNotice, setExportNotice] = useState<string | null>(null);

  const exportRef = useRef<HTMLDivElement | null>(null);
  const recordingRefs = useRef<Array<HTMLDivElement | null>>([]);

  // Persist changes locally
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch {
      // Ignore quota errors on large uploaded images
    }
  }, [data]);

  const showNotice = useCallback((msg: string) => {
    setExportNotice(msg);
    window.setTimeout(() => {
      setExportNotice((prev) => (prev === msg ? null : prev));
    }, 4000);
  }, []);

  const handleMoveSticker = useCallback(
    (id: string, xPct: number, yPct: number) => {
      const clamped = clampStickerPosition(xPct, yPct);
      setData((prev) => ({
        ...prev,
        stickers: prev.stickers.map((s) =>
          s.id === id ? { ...s, xPct: clamped.xPct, yPct: clamped.yPct } : s
        ),
      }));
    },
    []
  );

  const handleRotateSticker = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      stickers: prev.stickers.map((s) =>
        s.id === id ? { ...s, rotation: (s.rotation + 15) % 360 } : s
      ),
    }));
  }, []);

  const handleRemoveSticker = useCallback((id: string) => {
    setData((prev) => ({
      ...prev,
      stickers: prev.stickers.filter((s) => s.id !== id),
    }));
  }, []);

  const handleToggleMonth = useCallback((monthIdx: number) => {
    setData((prev) => ({
      ...prev,
      spread1: {
        ...prev.spread1,
        highlightedMonths: toggleHighlightedMonth(
          prev.spread1.highlightedMonths,
          monthIdx
        ),
      },
    }));
  }, []);

  const handleChangePolaroidFilter = useCallback((filter: PolaroidFilter) => {
    setData((prev) => ({
      ...prev,
      spread1: {
        ...prev.spread1,
        polaroidFilter: filter,
      },
    }));
  }, []);

  const handleApplyJsonStats = useCallback(
    (jsonText: string) => {
      const res = applyJsonStatsToPassport(data, jsonText);
      if (!res.ok || !res.data) {
        return { ok: false, error: res.error };
      }
      setData(res.data);
      if (spreadIndex === 0) {
        setSpreadIndex(2);
      }
      showNotice(`Estadísticas aplicadas (${res.appliedSummary})`);
      return { ok: true };
    },
    [data, spreadIndex, showNotice]
  );

  const handleQuickAddSticker = useCallback(
    (kind: StickerKind) => {
      const pages = getSpreadPages(spreadIndex);
      if (!pages) return;
      const count = data.stickers.filter(
        (s) => s.pageKey === pages.left || s.pageKey === pages.right
      ).length;
      const targetPage: PageSlotKey = count % 2 === 0 ? pages.right : pages.left;
      const offset = (count % 4) * 8 - 12;
      const created = createPlacedSticker(
        kind,
        targetPage,
        52 + offset,
        48 + (count % 3) * 8,
        (count % 2 === 0 ? -1 : 1) * 9
      );
      setData((prev) => ({
        ...prev,
        stickers: [...prev.stickers, created],
      }));
    },
    [spreadIndex, data.stickers]
  );

  // Pointer Events drag-and-drop from Sticker Catalog onto any visible 3D page
  const handleStartCatalogDrag = useCallback(
    (kind: StickerKind, e: React.PointerEvent) => {
      e.preventDefault();
      setCatalogDrag({ kind, x: e.clientX, y: e.clientY });
    },
    []
  );

  useEffect(() => {
    if (!catalogDrag) return;

    const handlePointerMove = (e: PointerEvent) => {
      setCatalogDrag((prev) =>
        prev ? { ...prev, x: e.clientX, y: e.clientY } : null
      );
    };

    const handlePointerUp = (e: PointerEvent) => {
      const activeKind = catalogDrag.kind;
      setCatalogDrag(null);

      const elements = document.elementsFromPoint(e.clientX, e.clientY);
      const pageEl = elements.find(
        (el): el is HTMLElement =>
          el instanceof HTMLElement && Boolean(el.dataset.pageSlot)
      );

      if (pageEl && pageEl.dataset.pageSlot) {
        const pageKey = pageEl.dataset.pageSlot as PageSlotKey;
        const rect = pageEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          const xPct = ((e.clientX - rect.left) / rect.width) * 100;
          const yPct = ((e.clientY - rect.top) / rect.height) * 100;
          const created = createPlacedSticker(activeKind, pageKey, xPct, yPct);
          setData((prev) => ({
            ...prev,
            stickers: [...prev.stickers, created],
          }));
        }
      }
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [catalogDrag]);

  const handleExportCurrentSpread = async () => {
    if (!exportRef.current || isExporting || isRecording) return;
    setIsExporting(true);
    try {
      if (document.fonts?.ready) {
        await document.fonts.ready;
      }
      const canvas = await html2canvas(exportRef.current, {
        scale: 2,
        useCORS: true,
        backgroundColor: '#DBE8DE',
        logging: false,
      });
      const dataUrl = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      const slug =
        spreadIndex === 0 ? 'portada' : `hoja-${spreadIndex}`;
      link.download = `pasaporte-anual-${slug}.png`;
      link.href = dataUrl;
      link.click();
      showNotice(`Exportado: pasaporte-anual-${slug}.png`);
    } catch {
      showNotice('No se pudo exportar la imagen. Intenta de nuevo.');
    } finally {
      setIsExporting(false);
    }
  };

  const handleRecordAnimation = async () => {
    if (isRecording || isExporting) return;
    setIsRecording(true);
    setRecordingSecondsLeft(5);
    setRecordingPrepared(true);

    try {
      // Wait for transient 5-spread export snapshots to mount & decode
      await new Promise<void>((resolve) =>
        requestAnimationFrame(() => requestAnimationFrame(() => resolve()))
      );

      const { blob, extension } = await recordPassportFlipVideo({
        spreadElements: recordingRefs.current,
        leatherColor: data.leatherColor,
        onSpreadChange: (next) => setSpreadIndex(next),
        onCountdownSecond: (secs) => setRecordingSecondsLeft(secs),
      });

      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `pasaporte-anual-animacion.${extension}`;
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 4000);
      showNotice(`Video exportado: pasaporte-anual-animacion.${extension}`);
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'No se pudo grabar la animación.';
      showNotice(msg);
    } finally {
      setRecordingPrepared(false);
      setIsRecording(false);
    }
  };

  const handleResetAll = () => {
    const fresh = structuredClone(DEFAULT_PASSPORT_DATA);
    setData(fresh);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore storage error
    }
  };

  return (
    <div className="studio-desk-bg relative flex min-h-screen flex-col overflow-x-hidden lg:h-screen lg:overflow-hidden">
      {/* Window Blind Top Light Shadow */}
      <div className="window-light-shadow fixed inset-0 z-0" />

      {/* Clean 3-Zone Top Bar */}
      <header className="relative z-20 flex items-center justify-between gap-8 border-b border-stone-900/10 bg-[#FAF9F5]/80 px-5 py-3 backdrop-blur-md sm:px-7">
        <a
          href="#top"
          className="text-base font-extrabold tracking-tight text-stone-900 whitespace-nowrap shrink-0 sm:text-lg"
          style={{ fontFamily: 'var(--font-display)' }}
        >
          Pasaporte Anual
        </a>

        <nav
          aria-label="Hojas del pasaporte"
          className="hidden items-center gap-5 text-xs font-semibold text-stone-600 md:flex"
        >
          {SPREAD_METADATA.map((item) => (
            <button
              key={item.index}
              type="button"
              disabled={isRecording}
              onClick={() => setSpreadIndex(item.index)}
              className={`border-b-2 py-1 transition-colors whitespace-nowrap shrink-0 ${
                spreadIndex === item.index
                  ? 'border-stone-900 text-stone-900'
                  : 'border-transparent hover:text-stone-900'
              }`}
            >
              {item.shortTitle}
            </button>
          ))}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={handleExportCurrentSpread}
            disabled={isExporting || isRecording}
            className="inline-flex items-center gap-2 rounded-lg bg-[#182C4B] px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-[#223E69] disabled:opacity-60 whitespace-nowrap shrink-0"
          >
            <Download className="h-3.5 w-3.5" />
            <span>
              {isExporting ? 'Exportando...' : 'Exportar Página Actual'}
            </span>
          </button>
        </div>
      </header>

      {/* Main Studio Split: 3D Passport Stage + Control Sidebar */}
      <main className="relative z-10 flex flex-1 flex-col lg:flex-row lg:overflow-hidden">
        {/* Left / Center 3D Desk Stage */}
        <section
          aria-label="Mesa de trabajo 3D del pasaporte"
          className="relative flex flex-1 flex-col items-center justify-between px-4 py-4 sm:px-8 sm:py-5"
        >
          {/* Stage Top Toolbar: Spread Title + Record Animation Action */}
          <div className="flex w-full max-w-[780px] items-center justify-between gap-3 text-xs text-stone-700">
            <div className="min-w-0">
              <span className="font-semibold text-stone-900">
                {SPREAD_METADATA[spreadIndex].title}
              </span>
              {exportNotice && (
                <span
                  role="status"
                  className="ml-3 font-semibold text-emerald-900"
                >
                  {exportNotice}
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={handleRecordAnimation}
              disabled={isRecording || isExporting}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/15 bg-white/90 px-3 py-1.5 text-xs font-semibold text-stone-900 shadow-2xs backdrop-blur-xs transition-colors hover:bg-white disabled:opacity-60 whitespace-nowrap shrink-0"
            >
              <Film className={`h-3.5 w-3.5 ${isRecording ? 'text-rose-600' : 'text-[#182C4B]'}`} />
              <span>
                {isRecording
                  ? `Grabando... ${recordingSecondsLeft}s`
                  : 'Grabar Animación'}
              </span>
            </button>
          </div>

          {/* 3D Passport Book Stage (Responsive scaling on smaller viewports) */}
          <div className="my-auto flex w-full items-center justify-center overflow-visible py-1">
            <div className="origin-center scale-[0.54] sm:scale-[0.76] md:scale-[0.88] xl:scale-100 transition-transform duration-300">
              <PassportBook3D
                data={data}
                spreadIndex={spreadIndex}
                onSpreadChange={setSpreadIndex}
                onMoveSticker={handleMoveSticker}
                onRotateSticker={handleRotateSticker}
                onRemoveSticker={handleRemoveSticker}
                onToggleMonth={handleToggleMonth}
                onChangePolaroidFilter={handleChangePolaroidFilter}
              />
            </div>
          </div>

          {/* Bottom Physical Page Turner Controls */}
          <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
            <button
              type="button"
              disabled={spreadIndex === 0 || isRecording}
              onClick={() =>
                setSpreadIndex((prev) => getNextSpreadIndex(prev, 'prev'))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/15 bg-white/85 px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-xs backdrop-blur-xs transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <ChevronLeft className="h-4 w-4" />
              <span>Anterior</span>
            </button>

            <div className="flex items-center gap-1 rounded-lg border border-stone-900/10 bg-white/75 p-1 backdrop-blur-xs">
              {SPREAD_METADATA.map((item) => {
                const active = spreadIndex === item.index;
                return (
                  <button
                    key={item.index}
                    type="button"
                    disabled={isRecording}
                    onClick={() => setSpreadIndex(item.index)}
                    aria-current={active ? 'page' : undefined}
                    className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-stone-900 text-white'
                        : 'text-stone-600 hover:bg-stone-200/70 hover:text-stone-900'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={spreadIndex === 4 || isRecording}
              onClick={() =>
                setSpreadIndex((prev) => getNextSpreadIndex(prev, 'next'))
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-900/15 bg-white/85 px-3.5 py-2 text-xs font-semibold text-stone-800 shadow-xs backdrop-blur-xs transition-all hover:bg-white disabled:cursor-not-allowed disabled:opacity-40 whitespace-nowrap"
            >
              <span>{spreadIndex === 0 ? 'Abrir Pasaporte' : 'Siguiente'}</span>
              {spreadIndex === 0 ? (
                <BookOpen className="h-3.5 w-3.5" />
              ) : (
                <ChevronRight className="h-4 w-4" />
              )}
            </button>
          </div>
        </section>

        {/* Right Editorial Control Panel */}
        <EditorSidebar
          data={data}
          spreadIndex={spreadIndex}
          activeTab={activeTab}
          onTabChange={setActiveTab}
          onSpreadChange={setSpreadIndex}
          onUpdateData={setData}
          onStartCatalogDrag={handleStartCatalogDrag}
          onQuickAddSticker={handleQuickAddSticker}
          onRemoveSticker={handleRemoveSticker}
          onOpenJsonModal={() => setIsJsonModalOpen(true)}
          onResetAll={handleResetAll}
        />
      </main>

      {/* Floating Sticker Drag Ghost while dragging from Catalog */}
      {catalogDrag && (
        <div
          aria-hidden="true"
          style={{
            left: catalogDrag.x,
            top: catalogDrag.y,
            transform: 'translate(-50%, -50%) scale(1.12) rotate(-6deg)',
          }}
          className="sticker-physical pointer-events-none fixed z-50"
        >
          <StickerArtwork kind={catalogDrag.kind} size={78} />
        </div>
      )}

      {/* JSON Auto-fill Modal */}
      <JsonImportModal
        isOpen={isJsonModalOpen}
        onClose={() => setIsJsonModalOpen(false)}
        onApplyJson={handleApplyJsonStats}
      />

      {/* High-Resolution Export & Animation Recording Stage */}
      <ExportSpreadStage
        exportRef={exportRef}
        data={data}
        spreadIndex={spreadIndex}
        recordingActive={recordingPrepared}
        recordingRefs={recordingRefs}
      />
    </div>
  );
}
