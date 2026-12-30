import { CSSProperties, PointerEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Book } from '@/types/book';
import { BookOpen, Leaf } from 'lucide-react';
import { hashBook, spineTone } from '@/lib/spineTone';
import { BookTicket } from './BookTicket';

/** Long enough that sweeping across a shelf does not flash a card per book. */
const HOVER_DELAY = 180;

export function groupBooksByYear(books: Book[]) {
  const groups = new Map<number, Book[]>();
  for (const book of books) groups.set(book.year, [...(groups.get(book.year) ?? []), book]);
  return [...groups.entries()].sort(([a], [b]) => b - a);
}

interface BookshelfProps {
  books: Book[];
  selectedYear: number;
  onOpen: (book: Book) => void;
  onDragStart: (e: PointerEvent<HTMLElement>, book: Book) => void;
  onTrash: (book: Book) => void;
}

export function Bookshelf({ books, selectedYear, onOpen, onDragStart, onTrash }: BookshelfProps) {
  const [hovered, setHovered] = useState<{ book: Book; spine: DOMRect } | null>(null);
  const hoverTimer = useRef<ReturnType<typeof setTimeout>>();
  const hideTicket = useCallback(() => {
    clearTimeout(hoverTimer.current);
    setHovered(null);
  }, []);
  const showTicket = (book: Book, spine: HTMLElement) => {
    clearTimeout(hoverTimer.current);
    hoverTimer.current = setTimeout(() => setHovered({ book, spine: spine.getBoundingClientRect() }), HOVER_DELAY);
  };
  useEffect(() => () => clearTimeout(hoverTimer.current), []);

  const groups = groupBooksByYear(books);
  const shelves = groups.length ? groups : [[selectedYear, []] as [number, Book[]]];
  return <div className="room-shelves">
    {shelves.map(([year, yearBooks]) => (
      <section key={year} aria-label={`${year} bookshelf`} className="year-shelf">
        <div className="year-shelf-heading">
          <h2 className="font-display text-base">{year}</h2>
          <span className="shelf-heading-note">A chapter of your life</span>
        </div>
        <div className="shelf-cabinet">
          <div className="shelf-interior">
            <div className="spine-row">
              {yearBooks.map((book, index) => {
                const hash = hashBook(book);
                return <button key={book.id ?? `${book.title}-${index}`} type="button" aria-label={`Open ${book.title} by ${book.author}`} className={`book-spine ${spineTone(book)}`} style={{ '--spine-height': `${218 + hash % 49}px`, '--spine-width': `${58 + hash % 18}px`, '--book-delay': `${Math.min(index, 12) * 45}ms` } as CSSProperties} aria-keyshortcuts="Delete" onClick={() => onOpen(book)} onPointerDown={e => { hideTicket(); onDragStart(e, book); }} onPointerEnter={e => { if (e.pointerType === 'mouse' && e.buttons === 0) showTicket(book, e.currentTarget); }} onPointerLeave={hideTicket} onKeyUp={e => { if (e.key === 'Tab') showTicket(book, e.currentTarget); }} onBlur={hideTicket} onContextMenu={e => e.preventDefault()} onKeyDown={e => { hideTicket(); if (e.key === 'Delete') onTrash(book); }}>
                  <span className="spine-rule" />
                  <span className="spine-title">{book.title}</span>
                  <span className="spine-author">{book.author}</span>
                  <span className="spine-emblem"><BookOpen size={13} strokeWidth={1.4} /></span>
                  <span className="spine-rule" />
                </button>;
              })}
              {!yearBooks.length && <div className="empty-shelf"><BookOpen className="w-8 h-8 mb-3" strokeWidth={1} /><p className="font-display text-lg">Your next chapter starts here.</p><p className="text-xs mt-2">Add a book to place it on this shelf.</p></div>}
              {yearBooks.length > 0 && <div className="shelf-bookend" aria-hidden="true"><Leaf size={32} strokeWidth={1} /><span /></div>}
            </div>
          </div>
          <div className="shelf-plank"><span className="shelf-label">{year} · YEAR IN PAGES</span></div>
        </div>
      </section>
    ))}
    {hovered && books.includes(hovered.book) && <BookTicket key={hovered.book.id} book={hovered.book} spine={hovered.spine} onHide={hideTicket} />}
  </div>;
}
