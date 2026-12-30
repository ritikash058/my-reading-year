import { useEffect, useLayoutEffect, useRef } from 'react';
import { fitShelves } from '@/lib/shelfFit';

/** Below this, a room gives up its wall lettering to make the books bigger. */
const CROWDED = 0.8;
/** Below this, spines are too small for the author's name as well. */
const DENSE = 0.72;
/** Phones scroll rather than go below this, so spines stay easy to tap. */
const PHONE = '(max-width: 640px), (max-height: 500px)';
const PHONE_MIN = 0.78;

const px = (value: string) => parseFloat(value) || 0;
const spinesIn = (el: Element) => [...el.querySelectorAll<HTMLElement>('.book-spine')];
const widthsIn = (el: Element) => spinesIn(el).map((spine) => px(spine.style.getPropertyValue('--spine-width')));

function applyScale(root: HTMLElement, scale: number) {
  root.style.setProperty('--k', String(scale));
  for (const spine of spinesIn(root)) {
    // On the book itself too, so a dragged copy outside the page keeps its size.
    spine.style.setProperty('--k', String(scale));
    spine.dataset.fit = scale < DENSE ? 'dense' : 'normal';
  }
}

/** Fits a room, and everything in it, to the height of the screen. */
export function fitRoom(room: HTMLElement) {
  const row = room.querySelector<HTMLElement>('.spine-row');
  const bookcase = room.querySelector<HTMLElement>('.room-bookcase');
  const lettering = room.querySelector<HTMLElement>('.room-lettering');
  if (!row || !bookcase || !lettering) return;
  const widths = widthsIn(row);

  // Measure from the same small starting point every time. Otherwise the answer
  // would depend on the previous one, and could flip between two sizes forever.
  room.style.setProperty('--k', '0.1');
  // Unrounded on purpose: offsetHeight is off by a pixel at some book sizes.
  const frame = Math.round(bookcase.getBoundingClientRect().height - row.getBoundingClientRect().height);

  const measure = (crowded: boolean) => {
    room.dataset.crowded = String(crowded);
    const roomStyle = getComputedStyle(room);
    const rowStyle = getComputedStyle(row);
    const letteringHeight = getComputedStyle(lettering).position === 'absolute' ? 0 : lettering.offsetHeight;
    // The room itself may be taller than the screen, but never its min-height.
    const height = px(roomStyle.minHeight)
      - px(roomStyle.paddingTop) - px(roomStyle.paddingBottom)
      - letteringHeight
      - frame
      - px(rowStyle.paddingTop);
    const width = row.clientWidth - px(rowStyle.paddingLeft) - px(rowStyle.paddingRight);
    // A pixel to spare, against rounding.
    return fitShelves([widths], { width: width - 1, height: height - 1 }).scale;
  };

  let scale = measure(false);
  if (window.matchMedia(PHONE).matches) {
    // Phones may scroll, so they always keep the full wall, windows and all.
    scale = Math.max(scale, PHONE_MIN);
  } else if (scale < CROWDED) {
    scale = measure(true);
  }
  applyScale(room, scale);

  // Rows rarely fill the space exactly. The title takes a share of what is left.
  const spareWall = bookcase.offsetTop - px(getComputedStyle(room).paddingTop);
  room.style.setProperty('--title-size', `${Math.min(52, Math.max(28, 24 + spareWall * 0.2))}px`);

  // The ornament only fits where the last row leaves space for it.
  const last = spinesIn(row).pop();
  const free = last ? row.clientWidth - (last.offsetLeft - row.offsetLeft) - last.offsetWidth : 0;
  room.dataset.ornament = String(scale === 1 && free > 110);
}

/** Fits search results, one shelf per year, to the space beside the front wall. */
export function fitResults(results: HTMLElement) {
  const shelves = results.querySelector<HTMLElement>('.room-shelves');
  const bookcase = results.querySelector<HTMLElement>('.room-bookcase');
  const interior = results.querySelector<HTMLElement>('.shelf-interior');
  const row = results.querySelector<HTMLElement>('.spine-row');
  const plank = results.querySelector<HTMLElement>('.shelf-plank');
  if (!shelves || !bookcase || !interior || !row || !plank) return;

  const isPhone = window.matchMedia(PHONE).matches;
  const style = getComputedStyle(results);
  const caseStyle = getComputedStyle(bookcase);
  const interiorStyle = getComputedStyle(interior);
  const shelvesStyle = getComputedStyle(shelves);

  const { scale, columns } = fitShelves([...shelves.children].map(widthsIn), {
    width: shelves.clientWidth - 1,
    height: results.parentElement.clientHeight
      - px(style.paddingTop) - px(style.paddingBottom)
      - px(caseStyle.borderTopWidth) - px(caseStyle.borderBottomWidth) - 1,
    maxColumns: isPhone ? 1 : 3,
    sidePadding: px(interiorStyle.paddingLeft) + px(interiorStyle.paddingRight),
    columnGap: px(shelvesStyle.columnGap),
    shelfExtra: px(interiorStyle.paddingTop) + px(getComputedStyle(row).paddingTop) + plank.offsetHeight,
    shelfGap: px(shelvesStyle.rowGap),
  });
  shelves.dataset.columns = String(columns);
  applyScale(results, isPhone ? Math.max(scale, PHONE_MIN) : scale);
}

/**
 * Keeps books sized to their surroundings. The fit is written straight to the
 * DOM: it depends on measured layout, and going through state would paint the
 * wrong size first.
 */
export function useFit(fit: (el: HTMLElement) => void) {
  const ref = useRef<HTMLDivElement>(null);

  // After every render, since any of them may have changed the books.
  useLayoutEffect(() => fit(ref.current));

  useEffect(() => {
    // Fitting resizes things itself, so only react when the space around has
    // really changed, or each fit could set off the next.
    const space = () => `${ref.current.parentElement.clientWidth}x${window.innerHeight}`;
    let fitted = space();
    const refit = () => {
      if (!ref.current || space() === fitted) return;
      fit(ref.current);
      fitted = space();
    };
    const observer = new ResizeObserver(refit);
    observer.observe(ref.current.parentElement);
    window.addEventListener('resize', refit);
    // The lettering changes height once the web fonts arrive.
    document.fonts?.ready.then(() => ref.current && fit(ref.current));
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', refit);
    };
  }, [fit]);

  return ref;
}
