import { PointerEvent as ReactPointerEvent, useEffect, useRef, useState } from 'react';
import { Book } from '@/types/book';

const MOUSE_THRESHOLD = 6;
const TOUCH_SLOP = 10;
const LONG_PRESS_MS = 300;
const BIN_MARGIN = 24;

export type DragState = 'idle' | 'dragging' | 'over';

/**
 * Drags a spine to the bin. Uses pointer events because native drag and drop is
 * unreliable on phones. Touch needs a long press, so swiping still scrolls.
 */
export function useBookDrag(onDrop: (book: Book) => void) {
  const binRef = useRef<HTMLButtonElement>(null);
  const [dragState, setDragState] = useState<DragState>('idle');
  const stop = useRef<(() => void) | null>(null);
  const endedAt = useRef(0);

  useEffect(() => () => stop.current?.(), []);

  const startDrag = (e: ReactPointerEvent<HTMLElement>, book: Book) => {
    if (e.button !== 0 || !e.isPrimary || stop.current) return;

    const spine = e.currentTarget;
    const { clientX: startX, clientY: startY, pointerId } = e;
    const isMouse = e.pointerType === 'mouse';
    let ghost: HTMLElement | null = null;

    const isOverBin = (x: number, y: number) => {
      const bin = binRef.current?.getBoundingClientRect();
      return !!bin
        && x > bin.left - BIN_MARGIN && x < bin.right + BIN_MARGIN
        && y > bin.top - BIN_MARGIN && y < bin.bottom + BIN_MARGIN;
    };

    const lift = () => {
      const rect = spine.getBoundingClientRect();
      const { offsetWidth: width, offsetHeight: height } = spine;
      ghost = spine.cloneNode(true) as HTMLElement;
      ghost.classList.add('book-ghost');
      ghost.setAttribute('aria-hidden', 'true');
      ghost.tabIndex = -1;
      Object.assign(ghost.style, {
        left: `${rect.left + (rect.width - width) / 2}px`,
        top: `${rect.top + (rect.height - height) / 2}px`,
        width: `${width}px`,
        height: `${height}px`,
        transformOrigin: `${startX - rect.left}px ${startY - rect.top}px`,
      });
      document.body.append(ghost);
      spine.dataset.lifted = 'true';
      setDragState('dragging');
    };

    const cleanup = () => {
      clearTimeout(timer);
      window.removeEventListener('pointermove', move);
      window.removeEventListener('pointerup', up);
      window.removeEventListener('pointercancel', cancel);
      window.removeEventListener('keydown', key);
      spine.removeEventListener('touchmove', blockScroll);
      stop.current = null;
    };

    const finish = async (dropped: boolean) => {
      cleanup();
      if (!ghost) return;
      endedAt.current = Date.now();
      setDragState('idle');

      let target = { translate: '0px 0px', rotate: '0deg', scale: '1' };
      const bin = binRef.current?.getBoundingClientRect();
      if (dropped && bin) {
        const x = bin.left + bin.width / 2 - startX;
        const y = bin.top + bin.height / 2 - startY;
        target = { translate: `${x}px ${y}px`, rotate: '20deg', scale: '0.1' };
      }
      const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      await ghost.animate(target, {
        duration: reduced ? 0 : 260,
        easing: 'ease-in-out',
        fill: 'forwards',
      }).finished;
      ghost.remove();
      delete spine.dataset.lifted;
      if (dropped) onDrop(book);
    };

    const move = (ev: PointerEvent) => {
      if (ev.pointerId !== pointerId) return;
      const dx = ev.clientX - startX;
      const dy = ev.clientY - startY;
      if (!ghost) {
        const distance = Math.hypot(dx, dy);
        // A finger that moves before the long press is scrolling.
        if (!isMouse && distance > TOUCH_SLOP) cleanup();
        if (!isMouse || distance < MOUSE_THRESHOLD) return;
        lift();
      }
      const isOver = isOverBin(ev.clientX, ev.clientY);
      ghost.style.translate = `${dx}px ${dy}px`;
      // Shrinks over the bin so the open lid stays visible.
      ghost.style.scale = isOver ? '0.45' : '1';
      setDragState(isOver ? 'over' : 'dragging');
    };
    const up = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId) finish(isOverBin(ev.clientX, ev.clientY));
    };
    const cancel = (ev: PointerEvent) => {
      if (ev.pointerId === pointerId) finish(false);
    };
    const key = (ev: KeyboardEvent) => {
      if (ev.key === 'Escape') finish(false);
    };
    const blockScroll = (ev: TouchEvent) => {
      if (ghost) ev.preventDefault();
    };

    const timer = isMouse ? undefined : setTimeout(lift, LONG_PRESS_MS);
    window.addEventListener('pointermove', move);
    window.addEventListener('pointerup', up);
    window.addEventListener('pointercancel', cancel);
    window.addEventListener('keydown', key);
    spine.addEventListener('touchmove', blockScroll, { passive: false });
    stop.current = () => {
      cleanup();
      ghost?.remove();
    };
  };

  return {
    binRef,
    dragState,
    startDrag,
    /** The browser sends a click after a drop; it must not open the book. */
    isDropClick: () => Date.now() - endedAt.current < 300,
  };
}
