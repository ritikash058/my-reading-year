import { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Book } from '@/types/book';
import { spineTone } from '@/lib/spineTone';
import { TapedCover } from './TapedCover';
import '@/styles/ticket.css';

const WIDTH = 270;
const HEIGHT = 326;
/** Clears the spine, which rises a little when hovered. */
const GAP = 22;
const EDGE = 10;

/** Above the spine if there is room, otherwise beside it. */
function place(spine: DOMRect) {
  const maxLeft = window.innerWidth - WIDTH - EDGE;
  const maxTop = window.innerHeight - HEIGHT - EDGE;

  if (spine.top - GAP - HEIGHT >= EDGE) {
    const centred = spine.left + spine.width / 2 - WIDTH / 2;
    return { left: Math.max(EDGE, Math.min(centred, maxLeft)), top: spine.top - GAP - HEIGHT };
  }
  const right = spine.right + GAP;
  const middle = spine.top + spine.height / 2 - HEIGHT / 2;
  return {
    left: right <= maxLeft ? right : Math.max(EDGE, spine.left - GAP - WIDTH),
    top: Math.max(EDGE, Math.min(middle, maxTop)),
  };
}

/** As large as the title's length allows, without splitting its longest word. */
function titleSize(title: string) {
  const longestWord = Math.max(...title.split(/[\s-]+/).map((word) => word.length));
  if (title.length <= 14 && longestWord <= 9) return 'short';
  if (title.length <= 28 && longestWord <= 13) return 'medium';
  return title.length <= 52 && longestWord <= 17 ? 'long' : 'epic';
}

interface BookTicketProps {
  book: Book;
  spine: DOMRect;
  onHide: () => void;
}

/** A glance at a book while the mouse is on its spine. The spine's own label
    already says the same to screen readers, so this is hidden from them. */
export function BookTicket({ book, spine, onHide }: BookTicketProps) {
  useEffect(() => {
    // It is pinned to the screen, so it would drift away from its spine.
    window.addEventListener('scroll', onHide, true);
    window.addEventListener('resize', onHide);
    return () => {
      window.removeEventListener('scroll', onHide, true);
      window.removeEventListener('resize', onHide);
    };
  }, [onHide]);

  return createPortal(
    <div className={`ticket ${spineTone(book)}`} style={{ ...place(spine), width: WIDTH, height: HEIGHT }} aria-hidden="true">
      <div className="ticket-face">
        <div className="ticket-top">
          <p className="ticket-title" data-size={titleSize(book.title)}>{book.title}</p>
          <p className="ticket-author" data-long={book.author.length > 16}>{book.author}</p>
          <p className="ticket-stars">{book.rating ? '★'.repeat(book.rating) + '☆'.repeat(5 - book.rating) : '★ ADMIT ONE ★'}</p>
        </div>
        <div className="ticket-bottom">
          <dl className="ticket-details">
            <div><dt>Read in</dt><dd>{book.year}</dd></div>
            {book.whereRead && <div><dt>Place</dt><dd>{book.whereRead}</dd></div>}
          </dl>
          <TapedCover book={book} />
        </div>
      </div>
    </div>,
    document.body,
  );
}
