export type LeatherColor = 'blue' | 'red' | 'green';

export type PageBgColor = 'pink' | 'yellow' | 'blue' | 'cream';

export type StickerKind = 'suitcase' | 'exit-stamp' | 'gold-medal' | 'airplane';

export type PolaroidFilter = 'original' | 'grayscale' | 'sepia' | 'vintage';

export type SpreadIndex = 0 | 1 | 2 | 3 | 4;

export type PageSlotKey =
  | 's1Left'
  | 's1Right'
  | 's2Left'
  | 's2Right'
  | 's3Left'
  | 's3Right'
  | 's4Left'
  | 's4Right';

export interface PlacedSticker {
  id: string;
  kind: StickerKind;
  pageKey: PageSlotKey;
  xPct: number;
  yPct: number;
  rotation: number;
  scale: number;
}

export interface ChartBarMetric {
  label: string;
  value: number;
}

export interface MedalItem {
  title: string;
  subtitle: string;
  rank: string;
}

export interface PassportData {
  leatherColor: LeatherColor;
  cover: {
    countryHeader: string;
    title: string;
    ownerName: string;
    year: string;
    code: string;
  };
  pageColors: Record<PageSlotKey, PageBgColor>;
  spread1: {
    polaroidImage: string;
    polaroidCaption: string;
    polaroidFilter: PolaroidFilter;
    hasUploadedPhoto: boolean;
    giantName: string;
    introTag: string;
    calendarTitle: string;
    calendarSubtitle: string;
    highlightedMonths: number[];
  };
  spread2: {
    giantNumber: string;
    statHeadline: string;
    statSubtext: string;
    chartTitle: string;
    chartCaption: string;
    chartBars: ChartBarMetric[];
  };
  spread3: {
    giantNumber: string;
    progressHeadline: string;
    progressSubtext: string;
    medalsTitle: string;
    medals: MedalItem[];
  };
  spread4: {
    blockOneLabel: string;
    blockOneValue: string;
    blockTwoLabel: string;
    blockTwoValue: string;
    closingQuote: string;
    shipItWord: string;
    shipItSubtext: string;
    stampCity: string;
    stampDate: string;
  };
  stickers: PlacedSticker[];
}

export interface LeatherTheme {
  id: LeatherColor;
  label: string;
  baseHex: string;
  highlightHex: string;
  shadowHex: string;
  spineHex: string;
  stitchHex: string;
  foilHex: string;
  debossHex: string;
}

export interface PagePaperTheme {
  id: PageBgColor;
  label: string;
  bgHex: string;
  inkHex: string;
  mutedHex: string;
  accentHex: string;
  borderHex: string;
  swatchHex: string;
}

export const LEATHER_THEMES: Record<LeatherColor, LeatherTheme> = {
  blue: {
    id: 'blue',
    label: 'Azul clásico',
    baseHex: '#182C4B',
    highlightHex: '#25426E',
    shadowHex: '#0C182B',
    spineHex: '#101F36',
    stitchHex: 'rgba(218, 190, 128, 0.42)',
    foilHex: '#E5C675',
    debossHex: '#0B1626',
  },
  red: {
    id: 'red',
    label: 'Rojo',
    baseHex: '#6E1D26',
    highlightHex: '#8E2A35',
    shadowHex: '#430F15',
    spineHex: '#4E1219',
    stitchHex: 'rgba(240, 206, 146, 0.42)',
    foilHex: '#EAD089',
    debossHex: '#3A0A10',
  },
  green: {
    id: 'green',
    label: 'Verde',
    baseHex: '#184231',
    highlightHex: '#245C45',
    shadowHex: '#0D261B',
    spineHex: '#102E21',
    stitchHex: 'rgba(224, 198, 138, 0.42)',
    foilHex: '#E6CA81',
    debossHex: '#0A1E15',
  },
};

export const PAGE_PAPER_THEMES: Record<PageBgColor, PagePaperTheme> = {
  pink: {
    id: 'pink',
    label: 'Rosa',
    bgHex: '#F7B7CC',
    inkHex: '#1B1418',
    mutedHex: '#593A46',
    accentHex: '#B91C57',
    borderHex: 'rgba(27, 20, 24, 0.16)',
    swatchHex: '#F7B7CC',
  },
  yellow: {
    id: 'yellow',
    label: 'Amarillo',
    bgHex: '#F7DC6F',
    inkHex: '#1D190C',
    mutedHex: '#5C4F1D',
    accentHex: '#B45309',
    borderHex: 'rgba(29, 25, 12, 0.18)',
    swatchHex: '#F7DC6F',
  },
  blue: {
    id: 'blue',
    label: 'Azul',
    bgHex: '#8EC5FC',
    inkHex: '#0F1B2B',
    mutedHex: '#29486E',
    accentHex: '#1D4ED8',
    borderHex: 'rgba(15, 27, 43, 0.18)',
    swatchHex: '#8EC5FC',
  },
  cream: {
    id: 'cream',
    label: 'Crema',
    bgHex: '#FAF5E8',
    inkHex: '#1C1917',
    mutedHex: '#57534E',
    accentHex: '#9A3412',
    borderHex: 'rgba(28, 25, 23, 0.15)',
    swatchHex: '#FAF5E8',
  },
};

export const MONTH_LABELS = [
  'ENE',
  'FEB',
  'MAR',
  'ABR',
  'MAY',
  'JUN',
  'JUL',
  'AGO',
  'SEP',
  'OCT',
  'NOV',
  'DIC',
] as const;

export const STICKER_CATALOG: ReadonlyArray<{
  kind: StickerKind;
  name: string;
  subtitle: string;
}> = [
  { kind: 'suitcase', name: 'Maleta Vintage', subtitle: 'Equipaje de mano' },
  { kind: 'exit-stamp', name: 'Sello EXIT 2026', subtitle: 'Aduana oficial' },
  { kind: 'gold-medal', name: 'Medalla de Oro', subtitle: 'Logro destacado' },
  { kind: 'airplane', name: 'Avión de Ruta', subtitle: 'Travesía aérea' },
];

export const SPREAD_METADATA: ReadonlyArray<{
  index: SpreadIndex;
  shortTitle: string;
  title: string;
}> = [
  { index: 0, shortTitle: 'Portada', title: 'Portada de Cuero' },
  { index: 1, shortTitle: 'Hoja 1', title: 'Hoja 1 · Intro y Calendario' },
  { index: 2, shortTitle: 'Hoja 2', title: 'Hoja 2 · Estadísticas' },
  { index: 3, shortTitle: 'Hoja 3', title: 'Hoja 3 · Progreso y Medallas' },
  { index: 4, shortTitle: 'Hoja 4', title: 'Hoja 4 · Cierre Ship It' },
];

export const DEFAULT_POLAROID_IMAGE = '/src/assets/images/polaroid_memory_1797052638669.jpg';

export const POLAROID_FILTERS: ReadonlyArray<{
  id: PolaroidFilter;
  label: string;
  cssFilter: string;
  opacity: number;
}> = [
  { id: 'original', label: 'Original', cssFilter: 'none', opacity: 1 },
  { id: 'grayscale', label: 'Blanco y Negro', cssFilter: 'grayscale(100%)', opacity: 1 },
  { id: 'sepia', label: 'Sepia', cssFilter: 'sepia(100%)', opacity: 1 },
  { id: 'vintage', label: 'Antiguo', cssFilter: 'contrast(140%) sepia(24%)', opacity: 0.82 },
];

export const DEFAULT_PASSPORT_DATA: PassportData = {
  leatherColor: 'blue',
  cover: {
    countryHeader: 'EDICIÓN DE ARCHIVO PERSONAL',
    title: 'PASAPORTE',
    ownerName: 'ELENA VALVERDE',
    year: '2026',
    code: 'ESP · 2026 · 001',
  },
  pageColors: {
    s1Left: 'cream',
    s1Right: 'yellow',
    s2Left: 'pink',
    s2Right: 'cream',
    s3Left: 'blue',
    s3Right: 'cream',
    s4Left: 'yellow',
    s4Right: 'cream',
  },
  spread1: {
    polaroidImage: DEFAULT_POLAROID_IMAGE,
    polaroidCaption: 'Costa Amalfitana · Tren de las 18:10',
    polaroidFilter: 'original',
    hasUploadedPhoto: false,
    giantName: 'ELENA V.',
    introTag: 'BITÁCORA ANUAL DE TRAVESÍA',
    calendarTitle: 'DOCE LUNAS EN RUTA',
    calendarSubtitle: 'Meses marcados con hitos clave',
    highlightedMonths: [0, 2, 5, 6, 8, 10, 11],
  },
  spread2: {
    giantNumber: '7',
    statHeadline: 'CIUDADES NUEVAS',
    statSubtext: 'Exploradas entre vuelos nocturnos, cuadernos llenos y cafés de esquina.',
    chartTitle: 'RITMO MENSUAL DE CREACIÓN',
    chartCaption: 'Horas invertidas por trimestre en proyectos personales',
    chartBars: [
      { label: 'T1', value: 48 },
      { label: 'T2', value: 76 },
      { label: 'T3', value: 92 },
      { label: 'T4', value: 84 },
    ],
  },
  spread3: {
    giantNumber: '34',
    progressHeadline: 'PROYECTOS LANZADOS',
    progressSubtext: 'De bocetos en servilletas a entregas reales publicadas sin miedo.',
    medalsTitle: 'CUADRO DE HONORES 2026',
    medals: [
      { title: 'Constancia Creativa', subtitle: '12 semanas sin pausa', rank: 'ORO' },
      { title: 'Primera Expedición', subtitle: '4.800 km recorridos', rank: 'PLATA' },
      { title: 'Mentoría Abierta', subtitle: '18 sesiones compartidas', rank: 'ESPECIAL' },
    ],
  },
  spread4: {
    blockOneLabel: 'PALABRA DEL AÑO',
    blockOneValue: 'IMPULSO',
    blockTwoLabel: 'PRÓXIMA PARADA',
    blockTwoValue: 'TOKIO 27',
    closingQuote: 'Menos borradores guardados, más billetes sellados en la vida real.',
    shipItWord: 'SHIP IT',
    shipItSubtext: 'AUTORIZADO PARA DESPEGAR',
    stampCity: 'MADRID · MAD',
    stampDate: '31 DIC 2026',
  },
  stickers: [
    {
      id: 'starter-exit-1',
      kind: 'exit-stamp',
      pageKey: 's1Right',
      xPct: 76,
      yPct: 80,
      rotation: -11,
      scale: 1,
    },
    {
      id: 'starter-plane-1',
      kind: 'airplane',
      pageKey: 's4Right',
      xPct: 78,
      yPct: 22,
      rotation: 14,
      scale: 1,
    },
  ],
};

export function getLeatherTheme(color: LeatherColor): LeatherTheme {
  return LEATHER_THEMES[color] ?? LEATHER_THEMES.blue;
}

export function getPagePaperTheme(color: PageBgColor): PagePaperTheme {
  return PAGE_PAPER_THEMES[color] ?? PAGE_PAPER_THEMES.cream;
}

export function clampStickerPosition(xPct: number, yPct: number): { xPct: number; yPct: number } {
  const clamp = (val: number) => Math.min(92, Math.max(8, Math.round(val * 10) / 10));
  return {
    xPct: clamp(Number.isFinite(xPct) ? xPct : 50),
    yPct: clamp(Number.isFinite(yPct) ? yPct : 50),
  };
}

export function getNextSpreadIndex(current: SpreadIndex, direction: 'next' | 'prev'): SpreadIndex {
  if (direction === 'next') {
    return (current < 4 ? current + 1 : 4) as SpreadIndex;
  }
  return (current > 0 ? current - 1 : 0) as SpreadIndex;
}

export function getSpreadPages(spreadIndex: SpreadIndex): { left: PageSlotKey; right: PageSlotKey } | null {
  switch (spreadIndex) {
    case 1:
      return { left: 's1Left', right: 's1Right' };
    case 2:
      return { left: 's2Left', right: 's2Right' };
    case 3:
      return { left: 's3Left', right: 's3Right' };
    case 4:
      return { left: 's4Left', right: 's4Right' };
    default:
      return null;
  }
}

export function toggleHighlightedMonth(months: number[], monthIdx: number): number[] {
  if (monthIdx < 0 || monthIdx > 11) return months;
  if (months.includes(monthIdx)) {
    return months.filter((m) => m !== monthIdx);
  }
  return [...months, monthIdx].sort((a, b) => a - b);
}

export function createPlacedSticker(
  kind: StickerKind,
  pageKey: PageSlotKey,
  xPct: number,
  yPct: number,
  seedRotation?: number
): PlacedSticker {
  const clamped = clampStickerPosition(xPct, yPct);
  const rotation =
    typeof seedRotation === 'number'
      ? seedRotation
      : Math.round(((xPct + yPct) % 24) - 12);
  return {
    id: `stk-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    kind,
    pageKey,
    xPct: clamped.xPct,
    yPct: clamped.yPct,
    rotation,
    scale: 1,
  };
}

export function mergePassportData(raw: unknown): PassportData {
  if (!raw || typeof raw !== 'object') {
    return structuredClone(DEFAULT_PASSPORT_DATA);
  }
  const candidate = raw as Partial<PassportData>;
  return {
    leatherColor:
      candidate.leatherColor && candidate.leatherColor in LEATHER_THEMES
        ? candidate.leatherColor
        : DEFAULT_PASSPORT_DATA.leatherColor,
    cover: { ...DEFAULT_PASSPORT_DATA.cover, ...(candidate.cover ?? {}) },
    pageColors: { ...DEFAULT_PASSPORT_DATA.pageColors, ...(candidate.pageColors ?? {}) },
    spread1: {
      ...DEFAULT_PASSPORT_DATA.spread1,
      ...(candidate.spread1 ?? {}),
      polaroidFilter:
        candidate.spread1?.polaroidFilter &&
        POLAROID_FILTERS.some((f) => f.id === candidate.spread1?.polaroidFilter)
          ? candidate.spread1.polaroidFilter
          : DEFAULT_PASSPORT_DATA.spread1.polaroidFilter,
      hasUploadedPhoto: Boolean(candidate.spread1?.hasUploadedPhoto),
      highlightedMonths: Array.isArray(candidate.spread1?.highlightedMonths)
        ? candidate.spread1.highlightedMonths
        : DEFAULT_PASSPORT_DATA.spread1.highlightedMonths,
    },
    spread2: {
      ...DEFAULT_PASSPORT_DATA.spread2,
      ...(candidate.spread2 ?? {}),
      chartBars: Array.isArray(candidate.spread2?.chartBars)
        ? candidate.spread2.chartBars
        : DEFAULT_PASSPORT_DATA.spread2.chartBars,
    },
    spread3: {
      ...DEFAULT_PASSPORT_DATA.spread3,
      ...(candidate.spread3 ?? {}),
      medals: Array.isArray(candidate.spread3?.medals)
        ? candidate.spread3.medals
        : DEFAULT_PASSPORT_DATA.spread3.medals,
    },
    spread4: { ...DEFAULT_PASSPORT_DATA.spread4, ...(candidate.spread4 ?? {}) },
    stickers: Array.isArray(candidate.stickers)
      ? candidate.stickers
      : DEFAULT_PASSPORT_DATA.stickers,
  };
}

export function getPolaroidFilterConfig(filterId: PolaroidFilter) {
  return POLAROID_FILTERS.find((f) => f.id === filterId) ?? POLAROID_FILTERS[0];
}

export interface JsonAutoFillResult {
  ok: boolean;
  data?: PassportData;
  error?: string;
  appliedSummary?: string;
}

const RESERVED_META_KEYS = new Set([
  'name',
  'nombre',
  'owner',
  'ownername',
  'titular',
  'year',
  'año',
  'anio',
  'city',
  'ciudad',
  'quote',
  'cita',
  'shipit',
  'word',
  'palabra',
]);

export function applyJsonStatsToPassport(
  current: PassportData,
  jsonInput: string
): JsonAutoFillResult {
  const trimmed = jsonInput.trim();
  if (!trimmed) {
    return { ok: false, error: 'Pega un bloque JSON antes de continuar.' };
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(trimmed);
  } catch {
    return {
      ok: false,
      error: 'El texto no es un JSON válido. Revisa comillas y llaves.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'El JSON debe ser un objeto con pares clave-valor (ej. {"apps": 7}).',
    };
  }

  const record = parsed as Record<string, unknown>;
  const entries = Object.entries(record);
  if (entries.length === 0) {
    return {
      ok: false,
      error: 'El objeto JSON está vacío. Añade al menos una estadística.',
    };
  }

  const next: PassportData = structuredClone(current);
  const normalizedMap = new Map<string, unknown>();
  for (const [k, v] of entries) {
    normalizedMap.set(k.toLowerCase().trim(), v);
  }

  // Optional identity metadata
  const nameVal =
    normalizedMap.get('ownername') ??
    normalizedMap.get('nombre') ??
    normalizedMap.get('name') ??
    normalizedMap.get('titular');
  if (typeof nameVal === 'string' && nameVal.trim()) {
    const cleanName = nameVal.trim().toUpperCase();
    next.cover.ownerName = cleanName;
    next.spread1.giantName = cleanName;
  }

  const yearVal =
    normalizedMap.get('year') ??
    normalizedMap.get('año') ??
    normalizedMap.get('anio');
  if ((typeof yearVal === 'string' || typeof yearVal === 'number') && String(yearVal).trim()) {
    next.cover.year = String(yearVal).trim();
  }

  const cityVal = normalizedMap.get('city') ?? normalizedMap.get('ciudad');
  if (typeof cityVal === 'string' && cityVal.trim()) {
    next.spread4.stampCity = cityVal.trim().toUpperCase();
  }

  const quoteVal = normalizedMap.get('quote') ?? normalizedMap.get('cita');
  if (typeof quoteVal === 'string' && quoteVal.trim()) {
    next.spread4.closingQuote = quoteVal.trim();
  }

  const shipItVal = normalizedMap.get('shipit');
  if (typeof shipItVal === 'string' && shipItVal.trim()) {
    next.spread4.shipItWord = shipItVal.trim().toUpperCase();
  }

  // Collect stat entries (excluding pure metadata keys)
  const statEntries = entries.filter(
    ([k, v]) =>
      !RESERVED_META_KEYS.has(k.toLowerCase().trim()) &&
      (typeof v === 'number' || typeof v === 'string')
  );

  const appliedFields: string[] = [];

  if (statEntries[0]) {
    const [k, v] = statEntries[0];
    next.spread2.giantNumber = String(v).trim();
    next.spread2.statHeadline = k.replace(/[_-]+/g, ' ').toUpperCase();
    appliedFields.push(`${next.spread2.statHeadline}: ${next.spread2.giantNumber}`);
  }

  if (statEntries[1]) {
    const [k, v] = statEntries[1];
    next.spread3.giantNumber = String(v).trim();
    next.spread3.progressHeadline = k.replace(/[_-]+/g, ' ').toUpperCase();
    appliedFields.push(`${next.spread3.progressHeadline}: ${next.spread3.giantNumber}`);
  }

  if (statEntries[2]) {
    const [k, v] = statEntries[2];
    next.spread4.blockOneLabel = k.replace(/[_-]+/g, ' ').toUpperCase();
    next.spread4.blockOneValue = String(v).trim().toUpperCase();
    appliedFields.push(`${next.spread4.blockOneLabel}: ${next.spread4.blockOneValue}`);
  }

  if (statEntries[3]) {
    const [k, v] = statEntries[3];
    next.spread4.blockTwoLabel = k.replace(/[_-]+/g, ' ').toUpperCase();
    next.spread4.blockTwoValue = String(v).trim().toUpperCase();
    appliedFields.push(`${next.spread4.blockTwoLabel}: ${next.spread4.blockTwoValue}`);
  }

  return {
    ok: true,
    data: next,
    appliedSummary:
      appliedFields.length > 0
        ? appliedFields.join(' · ')
        : 'Datos cargados en el pasaporte',
  };
}
