import { describe, expect, it } from 'vitest';
import { countRows, fitShelves, PLANK_HEIGHT, ROW_HEIGHT } from '@/lib/shelfFit';

const books = (n: number) => Array.from({ length: n }, (_, i) => 58 + (i % 18));

describe('fitShelves', () => {
  it('keeps a few books at full size', () => {
    expect(fitShelves([books(5)], { width: 800, height: 300 })).toEqual({ scale: 1, columns: 1 });
  });

  it('wraps a row exactly where the shelf runs out', () => {
    expect(countRows([60, 60, 60], 190, 1)).toBe(1);
    expect(countRows([60, 60, 60], 189, 1)).toBe(2);
  });

  it.each([10, 40, 100, 200])('fits %i books inside the shelf', (n) => {
    const { scale } = fitShelves([books(n)], { width: 320, height: 480 });
    const rows = countRows(books(n), 320, scale);
    expect((rows * ROW_HEIGHT + (rows - 1) * PLANK_HEIGHT) * scale).toBeLessThanOrEqual(480);
  });

  it('puts shelves side by side when that makes the books bigger', () => {
    const years = Array.from({ length: 6 }, () => books(2));
    const space = { width: 750, height: 800, shelfExtra: 50 };
    const stacked = fitShelves(years, space);
    const sideBySide = fitShelves(years, { ...space, maxColumns: 3 });
    expect(sideBySide.columns).toBeGreaterThan(1);
    expect(sideBySide.scale).toBeGreaterThan(stacked.scale);
  });
});
