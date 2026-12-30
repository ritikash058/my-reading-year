/** Full-size measurements, in pixels. The matching CSS is in styles/shelf-fit.css. */
export const ROW_HEIGHT = 270;
export const PLANK_HEIGHT = 24;
export const BOOK_GAP = 5;

/** How many rows books of these widths wrap into. */
export function countRows(widths: number[], shelfWidth: number, scale: number) {
  let rows = 1;
  let used = 0;
  for (const width of widths) {
    const next = used === 0 ? width * scale : used + (BOOK_GAP + width) * scale;
    if (used > 0 && next > shelfWidth) {
      rows++;
      used = width * scale;
    } else {
      used = next;
    }
  }
  return rows;
}

interface Space {
  width: number;
  height: number;
  /** Most shelves that may stand side by side. */
  maxColumns?: number;
  /** Width lost inside every column, and between columns. */
  sidePadding?: number;
  columnGap?: number;
  /** Height every shelf needs on top of its books, and between shelves. */
  shelfExtra?: number;
  shelfGap?: number;
}

/**
 * The largest scale, up to full size, at which every shelf of books fits the
 * space, and how many columns of shelves that takes. Each shelf is the list of
 * its books' widths.
 */
export function fitShelves(shelves: number[][], space: Space) {
  const { width, height, maxColumns = 1, sidePadding = 0, columnGap = 0, shelfExtra = 0, shelfGap = 0 } = space;

  const stackHeight = (columns: number, scale: number) => {
    const shelfWidth = (width - (columns - 1) * columnGap) / columns - sidePadding;
    let total = 0;
    for (let i = 0; i < shelves.length; i += columns) {
      // Shelves side by side are as tall as the fullest of them.
      const rows = Math.max(...shelves.slice(i, i + columns).map((books) => countRows(books, shelfWidth, scale)));
      total += (rows * ROW_HEIGHT + (rows - 1) * PLANK_HEIGHT) * scale + shelfExtra + (i > 0 ? shelfGap : 0);
    }
    return total;
  };

  for (let percent = 100; percent > 10; percent--) {
    for (let columns = 1; columns <= Math.min(maxColumns, shelves.length); columns++) {
      if (stackHeight(columns, percent / 100) <= height) return { scale: percent / 100, columns };
    }
  }
  return { scale: 0.1, columns: Math.min(maxColumns, shelves.length) };
}
