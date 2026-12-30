import { CSSProperties } from 'react';
import { Book } from '@/types/book';
import { BookOpen, Leaf, Sparkles } from 'lucide-react';

export function groupBooksByYear(books: Book[]) {
  const groups = new Map<number, Book[]>();
  for (const book of books) groups.set(book.year, [...(groups.get(book.year) ?? []), book]);
  return [...groups.entries()].sort(([a], [b]) => b - a);
}

const spineTones = ['spine-tone-0', 'spine-tone-1', 'spine-tone-2', 'spine-tone-3', 'spine-tone-4', 'spine-tone-5'];

interface BookshelfProps {
  books: Book[];
  selectedYear: number;
  onOpen: (book: Book) => void;
}

export function Bookshelf({ books, selectedYear, onOpen }: BookshelfProps) {
  const groups = groupBooksByYear(books);
  const shelves = groups.length ? groups : [[selectedYear, []] as [number, Book[]]];
  return <div className="space-y-9">
    {shelves.map(([year, yearBooks]) => (
      <section key={year} aria-label={`${year} bookshelf`} className="year-shelf">
        <div className="flex items-center justify-between mb-3 px-1">
          <div className="flex items-center gap-3"><h2 className="font-display text-2xl">{year}</h2><span className="text-xs text-muted-foreground">{yearBooks.length} {yearBooks.length === 1 ? 'book' : 'books'}</span></div>
          <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">A chapter of your life</span>
        </div>
        <div className="shelf-cabinet">
          <div className="shelf-interior">
            <div className="spine-row">
              {yearBooks.map((book, index) => {
                const hash = [...book.title + book.author].reduce((sum, c) => sum + c.charCodeAt(0), 0);
                return <button key={book.id ?? `${book.title}-${index}`} type="button" aria-label={`Open ${book.title} by ${book.author}`} className={`book-spine ${spineTones[hash % 6]}`} style={{ '--spine-height': `${218 + hash % 49}px`, '--spine-width': `${58 + hash % 18}px`, '--book-delay': `${Math.min(index, 12) * 45}ms` } as CSSProperties} onClick={() => onOpen(book)}>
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
    <p className="flex items-center justify-center gap-2 text-xs text-muted-foreground pt-2"><Sparkles className="w-3.5 h-3.5" /> Every spine holds a story. Tap one to step inside.</p>
  </div>;
}
