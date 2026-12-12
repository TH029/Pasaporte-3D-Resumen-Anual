import test from 'node:test';
import assert from 'node:assert/strict';
import {
  DEFAULT_PASSPORT_DATA,
  applyJsonStatsToPassport,
  clampStickerPosition,
  createPlacedSticker,
  getLeatherTheme,
  getNextSpreadIndex,
  getPagePaperTheme,
  getPolaroidFilterConfig,
  getSpreadPages,
  mergePassportData,
  toggleHighlightedMonth,
} from './passportModel';

test('getNextSpreadIndex bounds cleanly between 0 (Portada) and 4 (Hoja 4)', () => {
  assert.equal(getNextSpreadIndex(0, 'prev'), 0);
  assert.equal(getNextSpreadIndex(0, 'next'), 1);
  assert.equal(getNextSpreadIndex(3, 'next'), 4);
  assert.equal(getNextSpreadIndex(4, 'next'), 4);
  assert.equal(getNextSpreadIndex(4, 'prev'), 3);
});

test('getSpreadPages maps each open spread to left/right page slot keys', () => {
  assert.equal(getSpreadPages(0), null);
  assert.deepEqual(getSpreadPages(1), { left: 's1Left', right: 's1Right' });
  assert.deepEqual(getSpreadPages(2), { left: 's2Left', right: 's2Right' });
  assert.deepEqual(getSpreadPages(3), { left: 's3Left', right: 's3Right' });
  assert.deepEqual(getSpreadPages(4), { left: 's4Left', right: 's4Right' });
});

test('clampStickerPosition keeps dropped stickers inside page margin bounds', () => {
  assert.deepEqual(clampStickerPosition(-10, 120), { xPct: 8, yPct: 92 });
  assert.deepEqual(clampStickerPosition(42.36, 67.84), { xPct: 42.4, yPct: 67.8 });
  assert.deepEqual(clampStickerPosition(Number.NaN, 50), { xPct: 50, yPct: 50 });
});

test('toggleHighlightedMonth adds, sorts, and removes months cleanly', () => {
  assert.deepEqual(toggleHighlightedMonth([1, 5], 3), [1, 3, 5]);
  assert.deepEqual(toggleHighlightedMonth([1, 3, 5], 3), [1, 5]);
  assert.deepEqual(toggleHighlightedMonth([1], 99), [1]);
});

test('getLeatherTheme and getPagePaperTheme return valid hex themes for all options', () => {
  assert.equal(getLeatherTheme('blue').label, 'Azul clásico');
  assert.equal(getLeatherTheme('red').label, 'Rojo');
  assert.equal(getLeatherTheme('green').label, 'Verde');

  assert.equal(getPagePaperTheme('pink').bgHex, '#F7B7CC');
  assert.equal(getPagePaperTheme('yellow').bgHex, '#F7DC6F');
  assert.equal(getPagePaperTheme('blue').bgHex, '#8EC5FC');
  assert.equal(getPagePaperTheme('cream').bgHex, '#FAF5E8');
});

test('createPlacedSticker clamps coordinates and assigns unique IDs', () => {
  const s1 = createPlacedSticker('suitcase', 's2Left', 120, 5, -8);
  assert.equal(s1.kind, 'suitcase');
  assert.equal(s1.pageKey, 's2Left');
  assert.equal(s1.xPct, 92);
  assert.equal(s1.yPct, 8);
  assert.equal(s1.rotation, -8);
  assert.ok(s1.id.startsWith('stk-'));
});

test('mergePassportData safely restores partial localStorage state without losing defaults', () => {
  const merged = mergePassportData({
    leatherColor: 'red',
    cover: { ownerName: 'LUCAS M.' },
    spread2: { giantNumber: '19' },
  });
  assert.equal(merged.leatherColor, 'red');
  assert.equal(merged.cover.ownerName, 'LUCAS M.');
  assert.equal(merged.cover.title, DEFAULT_PASSPORT_DATA.cover.title);
  assert.equal(merged.spread2.giantNumber, '19');
  assert.equal(merged.spread2.statHeadline, DEFAULT_PASSPORT_DATA.spread2.statHeadline);
});

test('applyJsonStatsToPassport maps sample JSON stats onto interior giant numbers and blocks', () => {
  const result = applyJsonStatsToPassport(
    DEFAULT_PASSPORT_DATA,
    '{"apps": 7, "prompts": 34, "tokens": "1.4M"}'
  );
  assert.equal(result.ok, true);
  assert.equal(result.data?.spread2.giantNumber, '7');
  assert.equal(result.data?.spread2.statHeadline, 'APPS');
  assert.equal(result.data?.spread3.giantNumber, '34');
  assert.equal(result.data?.spread3.progressHeadline, 'PROMPTS');
  assert.equal(result.data?.spread4.blockOneLabel, 'TOKENS');
  assert.equal(result.data?.spread4.blockOneValue, '1.4M');
});

test('applyJsonStatsToPassport rejects empty, malformed, or array JSON cleanly', () => {
  assert.equal(applyJsonStatsToPassport(DEFAULT_PASSPORT_DATA, '').ok, false);
  assert.equal(applyJsonStatsToPassport(DEFAULT_PASSPORT_DATA, '{bad json').ok, false);
  assert.equal(applyJsonStatsToPassport(DEFAULT_PASSPORT_DATA, '[1, 2]').ok, false);
  assert.equal(applyJsonStatsToPassport(DEFAULT_PASSPORT_DATA, '{}').ok, false);
});

test('getPolaroidFilterConfig returns CSS filter and opacity for all presets', () => {
  assert.equal(getPolaroidFilterConfig('original').cssFilter, 'none');
  assert.equal(getPolaroidFilterConfig('grayscale').cssFilter, 'grayscale(100%)');
  assert.equal(getPolaroidFilterConfig('sepia').cssFilter, 'sepia(100%)');
  assert.ok(getPolaroidFilterConfig('vintage').opacity < 1);
  assert.ok(getPolaroidFilterConfig('vintage').cssFilter.includes('contrast'));
});
