import React, { useRef } from 'react';
import {
  Braces,
  ImagePlus,
  Layers,
  Palette,
  RotateCcw,
  Sparkles,
  Sticker,
  Trash2,
  Type,
} from 'lucide-react';
import {
  DEFAULT_POLAROID_IMAGE,
  LEATHER_THEMES,
  LeatherColor,
  MONTH_LABELS,
  PAGE_PAPER_THEMES,
  PageBgColor,
  PageSlotKey,
  PassportData,
  SPREAD_METADATA,
  STICKER_CATALOG,
  SpreadIndex,
  StickerKind,
  getSpreadPages,
} from '../utils/passportModel';
import { StickerArtwork } from './Stickers';

export type SidebarTab = 'content' | 'design' | 'stickers';

interface EditorSidebarProps {
  data: PassportData;
  spreadIndex: SpreadIndex;
  activeTab: SidebarTab;
  onTabChange: (tab: SidebarTab) => void;
  onSpreadChange: (next: SpreadIndex) => void;
  onUpdateData: (updater: (prev: PassportData) => PassportData) => void;
  onStartCatalogDrag: (kind: StickerKind, e: React.PointerEvent) => void;
  onQuickAddSticker: (kind: StickerKind) => void;
  onRemoveSticker: (id: string) => void;
  onOpenJsonModal: () => void;
  onResetAll: () => void;
}

const LEATHER_OPTIONS: LeatherColor[] = ['blue', 'red', 'green'];
const PAPER_COLOR_OPTIONS: PageBgColor[] = ['pink', 'yellow', 'blue', 'cream'];

export const EditorSidebar: React.FC<EditorSidebarProps> = ({
  data,
  spreadIndex,
  activeTab,
  onTabChange,
  onSpreadChange,
  onUpdateData,
  onStartCatalogDrag,
  onQuickAddSticker,
  onRemoveSticker,
  onOpenJsonModal,
  onResetAll,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const spreadPages = getSpreadPages(spreadIndex);

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        const resultStr = reader.result;
        onUpdateData((prev) => ({
          ...prev,
          spread1: {
            ...prev.spread1,
            polaroidImage: resultStr,
            hasUploadedPhoto: true,
          },
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const setPageColor = (pageKey: PageSlotKey, color: PageBgColor) => {
    onUpdateData((prev) => ({
      ...prev,
      pageColors: { ...prev.pageColors, [pageKey]: color },
    }));
  };

  const renderPageColorControl = (pageKey: PageSlotKey, label: string) => {
    const current = data.pageColors[pageKey];
    return (
      <div key={pageKey} className="space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-stone-700">{label}</span>
          <span className="text-[11px] font-medium text-stone-500">
            {PAGE_PAPER_THEMES[current].label}
          </span>
        </div>
        <div className="grid grid-cols-4 gap-2">
          {PAPER_COLOR_OPTIONS.map((colorKey) => {
            const theme = PAGE_PAPER_THEMES[colorKey];
            const selected = current === colorKey;
            return (
              <button
                key={colorKey}
                type="button"
                onClick={() => setPageColor(pageKey, colorKey)}
                aria-pressed={selected}
                aria-label={`${label}: color ${theme.label}`}
                className={`flex flex-col items-center gap-1 rounded-lg border px-2 py-2 text-[11px] font-medium transition-all ${
                  selected
                    ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                    : 'border-stone-200 bg-white text-stone-700 hover:border-stone-400'
                }`}
              >
                <span
                  className="h-4 w-4 rounded-full border border-black/15"
                  style={{ backgroundColor: theme.swatchHex }}
                />
                <span>{theme.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  const activeStickersOnSpread = spreadPages
    ? data.stickers.filter(
        (s) => s.pageKey === spreadPages.left || s.pageKey === spreadPages.right
      )
    : [];

  return (
    <aside
      aria-label="Panel de control editorial"
      className="flex w-full flex-col border-t border-stone-900/10 bg-[#FAF9F5]/95 backdrop-blur-md lg:w-[370px] lg:shrink-0 lg:border-t-0 lg:border-l xl:w-[400px]"
    >
      {/* Top Panel Header */}
      <div className="flex items-center justify-between border-b border-stone-900/10 px-5 py-3.5">
        <div>
          <h2 className="text-sm font-bold tracking-tight text-stone-900">
            Estudio Editorial
          </h2>
          <p className="text-xs text-stone-500">
            {SPREAD_METADATA[spreadIndex].title}
          </p>
        </div>
        <button
          type="button"
          onClick={onResetAll}
          title="Restablecer valores por defecto"
          className="inline-flex items-center gap-1.5 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 transition-colors hover:border-stone-300 hover:text-stone-900 whitespace-nowrap shrink-0"
        >
          <RotateCcw className="h-3.5 w-3.5" />
          <span>Reiniciar</span>
        </button>
      </div>

      {/* JSON Auto-fill Quick Action */}
      <div className="border-b border-stone-900/10 px-5 py-2.5">
        <button
          type="button"
          onClick={onOpenJsonModal}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-stone-900/15 bg-white px-3.5 py-2 text-xs font-semibold text-stone-900 shadow-2xs transition-colors hover:border-stone-900/35 hover:bg-stone-50 whitespace-nowrap"
        >
          <Braces className="h-3.5 w-3.5 text-[#182C4B]" />
          <span>Cargar mis estadísticas</span>
        </button>
      </div>

      {/* Segmented Control Tabs */}
      <div className="border-b border-stone-900/10 px-5 py-2.5">
        <div
          role="tablist"
          aria-label="Secciones de edición"
          className="grid grid-cols-3 gap-1 rounded-xl bg-stone-200/75 p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'content'}
            onClick={() => onTabChange('content')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'content'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Type className="h-3.5 w-3.5" />
            <span>Contenido</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'design'}
            onClick={() => onTabChange('design')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'design'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Palette className="h-3.5 w-3.5" />
            <span>Diseño</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'stickers'}
            onClick={() => onTabChange('stickers')}
            className={`flex items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition-all whitespace-nowrap ${
              activeTab === 'stickers'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            <Sticker className="h-3.5 w-3.5" />
            <span>Pegatinas</span>
          </button>
        </div>
      </div>

      {/* Scrollable Editor Body */}
      <div className="flex-1 overflow-y-auto px-5 py-4">
        {activeTab === 'content' && (
          <div className="space-y-5">
            {/* Quick Spread Jump inside Content Tab */}
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold tracking-wider text-stone-500 uppercase">
                Editando vista
              </label>
              <div className="grid grid-cols-5 gap-1">
                {SPREAD_METADATA.map((item) => (
                  <button
                    key={item.index}
                    type="button"
                    onClick={() => onSpreadChange(item.index)}
                    className={`rounded-md border py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                      spreadIndex === item.index
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : 'border-stone-200 bg-white text-stone-600 hover:border-stone-300'
                    }`}
                  >
                    {item.shortTitle}
                  </button>
                ))}
              </div>
            </div>

            {/* Cover Fields (Always accessible on Cover, or quick-link) */}
            {spreadIndex === 0 && (
              <div className="space-y-3.5 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Portada de Cuero
                </h3>
                <div>
                  <label
                    htmlFor="cover-owner-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Nombre grabado en portada
                  </label>
                  <input
                    id="cover-owner-input"
                    type="text"
                    value={data.cover.ownerName}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        cover: { ...prev.cover, ownerName: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-medium text-stone-900 focus:border-stone-900 focus:outline-none"
                    placeholder="ELENA VALVERDE"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="cover-title-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Título principal
                    </label>
                    <input
                      id="cover-title-input"
                      type="text"
                      value={data.cover.title}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          cover: { ...prev.cover, title: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="cover-year-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Año
                    </label>
                    <input
                      id="cover-year-input"
                      type="text"
                      value={data.cover.year}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          cover: { ...prev.cover, year: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="cover-header-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Subtítulo superior
                  </label>
                  <input
                    id="cover-header-input"
                    type="text"
                    value={data.cover.countryHeader}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        cover: { ...prev.cover, countryHeader: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>
              </div>
            )}

            {/* Hoja 1 Fields */}
            {spreadIndex === 1 && (
              <div className="space-y-4 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Hoja 1 · Polaroid y Calendario
                </h3>

                {/* Polaroid Photo Picker */}
                <div className="space-y-2 rounded-xl border border-stone-200 bg-white p-3">
                  <span className="block text-xs font-semibold text-stone-700">
                    Fotografía Polaroid
                  </span>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-semibold text-stone-800 hover:bg-stone-100"
                    >
                      <ImagePlus className="h-3.5 w-3.5" />
                      <span>Subir foto</span>
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread1: {
                            ...prev.spread1,
                            polaroidImage: DEFAULT_POLAROID_IMAGE,
                            hasUploadedPhoto: false,
                            polaroidFilter: 'original',
                          },
                        }))
                      }
                      className="rounded-lg border border-stone-200 px-3 py-2 text-xs font-medium text-stone-600 hover:bg-stone-100"
                    >
                      Foto original
                    </button>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="s1-name-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Nombre gigante (Izquierda)
                  </label>
                  <input
                    id="s1-name-input"
                    type="text"
                    value={data.spread1.giantName}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread1: { ...prev.spread1, giantName: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="s1-caption-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Pie de foto Polaroid
                  </label>
                  <input
                    id="s1-caption-input"
                    type="text"
                    value={data.spread1.polaroidCaption}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread1: {
                          ...prev.spread1,
                          polaroidCaption: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="s1-cal-title-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Título del calendario (Derecha)
                  </label>
                  <input
                    id="s1-cal-title-input"
                    type="text"
                    value={data.spread1.calendarTitle}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread1: {
                          ...prev.spread1,
                          calendarTitle: e.target.value,
                        },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <span className="mb-1.5 block text-xs font-medium text-stone-700">
                    Meses destacados (clic para activar)
                  </span>
                  <div className="grid grid-cols-6 gap-1">
                    {MONTH_LABELS.map((m, idx) => {
                      const active = data.spread1.highlightedMonths.includes(idx);
                      return (
                        <button
                          key={m}
                          type="button"
                          onClick={() =>
                            onUpdateData((prev) => ({
                              ...prev,
                              spread1: {
                                ...prev.spread1,
                                highlightedMonths: active
                                  ? prev.spread1.highlightedMonths.filter((x) => x !== idx)
                                  : [...prev.spread1.highlightedMonths, idx].sort((a, b) => a - b),
                              },
                            }))
                          }
                          className={`rounded border py-1 font-mono text-[10px] font-bold transition-colors ${
                            active
                              ? 'border-stone-900 bg-stone-900 text-white'
                              : 'border-stone-200 bg-white text-stone-600'
                          }`}
                        >
                          {m}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* Hoja 2 Fields */}
            {spreadIndex === 2 && (
              <div className="space-y-4 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Hoja 2 · Estadísticas y Gráficos
                </h3>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label
                      htmlFor="s2-number-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Número gigante
                    </label>
                    <input
                      id="s2-number-input"
                      type="text"
                      maxLength={5}
                      value={data.spread2.giantNumber}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread2: { ...prev.spread2, giantNumber: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-base font-bold text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label
                      htmlFor="s2-headline-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Titular del dato
                    </label>
                    <input
                      id="s2-headline-input"
                      type="text"
                      value={data.spread2.statHeadline}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread2: { ...prev.spread2, statHeadline: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="s2-subtext-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Descripción breve
                  </label>
                  <textarea
                    id="s2-subtext-input"
                    rows={2}
                    value={data.spread2.statSubtext}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread2: { ...prev.spread2, statSubtext: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div>
                  <label
                    htmlFor="s2-chart-title-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Título del gráfico (Derecha)
                  </label>
                  <input
                    id="s2-chart-title-input"
                    type="text"
                    value={data.spread2.chartTitle}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread2: { ...prev.spread2, chartTitle: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div className="space-y-2">
                  <span className="block text-xs font-medium text-stone-700">
                    Valores de barras del gráfico
                  </span>
                  <div className="grid grid-cols-4 gap-2">
                    {data.spread2.chartBars.map((bar, idx) => (
                      <div key={idx} className="space-y-1">
                        <input
                          type="text"
                          aria-label={`Etiqueta barra ${idx + 1}`}
                          value={bar.label}
                          onChange={(e) =>
                            onUpdateData((prev) => {
                              const next = [...prev.spread2.chartBars];
                              next[idx] = { ...next[idx], label: e.target.value };
                              return {
                                ...prev,
                                spread2: { ...prev.spread2, chartBars: next },
                              };
                            })
                          }
                          className="w-full rounded border border-stone-200 bg-white px-2 py-1 text-center font-mono text-[11px] font-bold text-stone-700"
                        />
                        <input
                          type="number"
                          min={0}
                          max={999}
                          aria-label={`Valor barra ${bar.label}`}
                          value={bar.value}
                          onChange={(e) =>
                            onUpdateData((prev) => {
                              const next = [...prev.spread2.chartBars];
                              next[idx] = {
                                ...next[idx],
                                value: Math.max(0, Number(e.target.value) || 0),
                              };
                              return {
                                ...prev,
                                spread2: { ...prev.spread2, chartBars: next },
                              };
                            })
                          }
                          className="w-full rounded border border-stone-300 bg-white px-2 py-1 text-center font-mono text-xs font-semibold text-stone-900 tabular-nums"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Hoja 3 Fields */}
            {spreadIndex === 3 && (
              <div className="space-y-4 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Hoja 3 · Progreso y Medallas
                </h3>

                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label
                      htmlFor="s3-number-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Número gigante
                    </label>
                    <input
                      id="s3-number-input"
                      type="text"
                      maxLength={5}
                      value={data.spread3.giantNumber}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread3: { ...prev.spread3, giantNumber: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-base font-bold text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label
                      htmlFor="s3-headline-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Titular de progreso
                    </label>
                    <input
                      id="s3-headline-input"
                      type="text"
                      value={data.spread3.progressHeadline}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread3: {
                            ...prev.spread3,
                            progressHeadline: e.target.value,
                          },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="s3-subtext-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Texto de apoyo
                  </label>
                  <textarea
                    id="s3-subtext-input"
                    rows={2}
                    value={data.spread3.progressSubtext}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread3: { ...prev.spread3, progressSubtext: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900 focus:border-stone-900 focus:outline-none"
                  />
                </div>

                <div className="space-y-2.5">
                  <label
                    htmlFor="s3-medals-title"
                    className="block text-xs font-medium text-stone-700"
                  >
                    Medallas (Derecha)
                  </label>
                  <input
                    id="s3-medals-title"
                    type="text"
                    value={data.spread3.medalsTitle}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread3: { ...prev.spread3, medalsTitle: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-semibold text-stone-900"
                  />
                  {data.spread3.medals.map((medal, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-2 gap-2 rounded-lg border border-stone-200 bg-white p-2.5"
                    >
                      <input
                        type="text"
                        aria-label={`Título medalla ${idx + 1}`}
                        value={medal.title}
                        onChange={(e) =>
                          onUpdateData((prev) => {
                            const next = [...prev.spread3.medals];
                            next[idx] = { ...next[idx], title: e.target.value };
                            return {
                              ...prev,
                              spread3: { ...prev.spread3, medals: next },
                            };
                          })
                        }
                        className="rounded border border-stone-200 px-2 py-1 text-xs font-semibold text-stone-900"
                      />
                      <input
                        type="text"
                        aria-label={`Subtítulo medalla ${idx + 1}`}
                        value={medal.subtitle}
                        onChange={(e) =>
                          onUpdateData((prev) => {
                            const next = [...prev.spread3.medals];
                            next[idx] = { ...next[idx], subtitle: e.target.value };
                            return {
                              ...prev,
                              spread3: { ...prev.spread3, medals: next },
                            };
                          })
                        }
                        className="rounded border border-stone-200 px-2 py-1 text-xs text-stone-700"
                      />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Hoja 4 Fields */}
            {spreadIndex === 4 && (
              <div className="space-y-4 border-t border-stone-200 pt-4">
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Hoja 4 · Bloques de Color y Ship It
                </h3>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="s4-block1-val"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Bloque amarillo
                    </label>
                    <input
                      id="s4-block1-val"
                      type="text"
                      value={data.spread4.blockOneValue}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread4: { ...prev.spread4, blockOneValue: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-bold text-stone-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="s4-block2-val"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Bloque rosa
                    </label>
                    <input
                      id="s4-block2-val"
                      type="text"
                      value={data.spread4.blockTwoValue}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread4: { ...prev.spread4, blockTwoValue: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-bold text-stone-900"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="s4-quote-input"
                    className="mb-1 block text-xs font-medium text-stone-700"
                  >
                    Cita de cierre
                  </label>
                  <textarea
                    id="s4-quote-input"
                    rows={2}
                    value={data.spread4.closingQuote}
                    onChange={(e) =>
                      onUpdateData((prev) => ({
                        ...prev,
                        spread4: { ...prev.spread4, closingQuote: e.target.value },
                      }))
                    }
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm text-stone-900"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label
                      htmlFor="s4-shipit-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Texto gigante (Derecha)
                    </label>
                    <input
                      id="s4-shipit-input"
                      type="text"
                      value={data.spread4.shipItWord}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread4: { ...prev.spread4, shipItWord: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm font-bold text-stone-900"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="s4-city-input"
                      className="mb-1 block text-xs font-medium text-stone-700"
                    >
                      Ciudad del sello
                    </label>
                    <input
                      id="s4-city-input"
                      type="text"
                      value={data.spread4.stampCity}
                      onChange={(e) =>
                        onUpdateData((prev) => ({
                          ...prev,
                          spread4: { ...prev.spread4, stampCity: e.target.value },
                        }))
                      }
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 font-mono text-xs text-stone-900"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {activeTab === 'design' && (
          <div className="space-y-6">
            {/* Leather Cover Color Selector */}
            <div className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Layers className="h-4 w-4 text-stone-700" />
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Color de Cuero de la Portada
                </h3>
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                {LEATHER_OPTIONS.map((colorId) => {
                  const theme = LEATHER_THEMES[colorId];
                  const active = data.leatherColor === colorId;
                  return (
                    <button
                      key={colorId}
                      type="button"
                      onClick={() =>
                        onUpdateData((prev) => ({ ...prev, leatherColor: colorId }))
                      }
                      aria-pressed={active}
                      className={`flex flex-col items-center gap-2 rounded-xl border p-2.5 text-center transition-all ${
                        active
                          ? 'border-stone-900 bg-stone-900 text-white shadow-sm'
                          : 'border-stone-200 bg-white text-stone-800 hover:border-stone-400'
                      }`}
                    >
                      <span
                        className="h-7 w-full rounded-md border border-black/20 shadow-inner"
                        style={{
                          background: `linear-gradient(135deg, ${theme.highlightHex}, ${theme.baseHex})`,
                        }}
                      />
                      <span className="text-[11px] font-semibold">{theme.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Active Spread Paper Colors */}
            <div className="space-y-4 border-t border-stone-200 pt-4">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                  Color de Fondo de Páginas
                </h3>
              </div>

              {spreadPages ? (
                <div className="space-y-4">
                  {renderPageColorControl(spreadPages.left, 'Página Izquierda')}
                  {renderPageColorControl(spreadPages.right, 'Página Derecha')}
                </div>
              ) : (
                <div className="rounded-xl border border-stone-200 bg-white p-4 text-center">
                  <p className="text-xs text-stone-600">
                    Estás viendo la portada cerrada. Abre una hoja para personalizar los fondos de sus páginas.
                  </p>
                  <button
                    type="button"
                    onClick={() => onSpreadChange(1)}
                    className="mt-3 rounded-lg bg-stone-900 px-3.5 py-2 text-xs font-semibold text-white hover:bg-stone-800"
                  >
                    Abrir Hoja 1
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'stickers' && (
          <div className="space-y-5">
            <div className="rounded-xl border border-emerald-900/15 bg-emerald-950/[0.04] p-3">
              <p className="text-xs leading-relaxed text-stone-700">
                <span className="font-semibold text-stone-900">Arrastra cualquier pegatina</span> directamente sobre las páginas del pasaporte, o pulsa <span className="font-semibold text-stone-900">Añadir</span> para colocarla al centro.
              </p>
            </div>

            {spreadIndex === 0 && (
              <div className="rounded-xl border border-amber-300/70 bg-amber-50 p-3 text-xs text-amber-900">
                Abre una hoja del pasaporte para pegar stickers sobre las páginas interiores.
              </div>
            )}

            {/* Draggable Sticker Catalog */}
            <div className="grid grid-cols-2 gap-3">
              {STICKER_CATALOG.map((item) => (
                <div
                  key={item.kind}
                  data-testid={`catalog-sticker-${item.kind}`}
                  className="flex flex-col items-center justify-between rounded-xl border border-stone-200 bg-white p-3 shadow-2xs transition-colors hover:border-stone-400"
                >
                  <div
                    onPointerDown={(e) => onStartCatalogDrag(item.kind, e)}
                    style={{ touchAction: 'none' }}
                    className="sticker-physical flex h-20 w-full cursor-grab items-center justify-center active:cursor-grabbing"
                    title={`Arrastrar ${item.name} al libro`}
                  >
                    <StickerArtwork kind={item.kind} size={70} />
                  </div>
                  <div className="mt-2 w-full text-center">
                    <p className="text-xs font-bold text-stone-900">{item.name}</p>
                    <p className="text-[10px] text-stone-500">{item.subtitle}</p>
                  </div>
                  <button
                    type="button"
                    disabled={spreadIndex === 0}
                    onClick={() => onQuickAddSticker(item.kind)}
                    aria-label={`Añadir ${item.name} a la página`}
                    className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-lg bg-stone-900 px-2.5 py-1.5 text-[11px] font-semibold text-white transition-colors hover:bg-stone-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Añadir</span>
                  </button>
                </div>
              ))}
            </div>

            {/* Active Stickers on Current Spread */}
            {spreadPages && (
              <div className="space-y-2 border-t border-stone-200 pt-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold tracking-wider text-stone-800 uppercase">
                    Pegatinas en esta hoja ({activeStickersOnSpread.length})
                  </h3>
                </div>
                {activeStickersOnSpread.length === 0 ? (
                  <p className="text-xs text-stone-500">
                    No hay pegatinas en esta hoja todavía.
                  </p>
                ) : (
                  <ul className="space-y-1.5">
                    {activeStickersOnSpread.map((stk) => {
                      const info = STICKER_CATALOG.find((c) => c.kind === stk.kind);
                      const sideLabel =
                        stk.pageKey === spreadPages.left ? 'Izquierda' : 'Derecha';
                      return (
                        <li
                          key={stk.id}
                          className="flex items-center justify-between rounded-lg border border-stone-200 bg-white px-3 py-2 text-xs"
                        >
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-stone-800">
                              {info?.name ?? stk.kind}
                            </span>
                            <span className="text-stone-400">·</span>
                            <span className="text-stone-500">{sideLabel}</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveSticker(stk.id)}
                            aria-label={`Quitar ${info?.name ?? stk.kind} de página ${sideLabel}`}
                            className="rounded p-1 text-stone-400 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </aside>
  );
};
