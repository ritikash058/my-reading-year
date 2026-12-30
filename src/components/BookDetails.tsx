import { useState } from 'react';
import { BookOpen, MapPin, Pencil } from 'lucide-react';
import { Book } from '@/types/book';
import { spineTone } from '@/lib/spineTone';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import { StarRating } from './StarRating';
import '@/styles/open-book.css';

interface BookDetailsProps {
  book: Book | null;
  onClose: () => void;
  onEdit: (book: Book) => void;
}

/** The cover, taped to the page like a photo in a scrapbook. */
function TapedCover({ book }: { book: Book }) {
  const [failed, setFailed] = useState(false);
  return (
    <div className="taped-cover">
      {book.imageUrl && !failed ? (
        <img src={book.imageUrl} alt={`Cover of ${book.title}`} onError={() => setFailed(true)} />
      ) : (
        <div className="taped-cover-plain" aria-hidden="true">
          <span className="font-display">{book.title}</span>
          <BookOpen strokeWidth={1} />
          <span>{book.author}</span>
        </div>
      )}
    </div>
  );
}

export function BookDetails({ book, onClose, onEdit }: BookDetailsProps) {
  return (
    <Dialog open={!!book} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="open-book-dialog max-w-4xl w-[calc(100%-1.5rem)] p-0 gap-0 border-0">
        {book && (
          <div className={`open-book ${spineTone(book)}`}>
            <div className="book-leaf">
              <div className="leaf-page paper">
                <TapedCover book={book} />
                <p className="read-stamp"><span>Read in</span>{book.year}</p>
              </div>
              <div className="leaf-cover" aria-hidden="true">
                <span className="font-display">{book.title}</span>
                <span>{book.author}</span>
              </div>
            </div>

            <div className="journal-page paper">
              <span className="book-ribbon" aria-hidden="true" />
              <div className="journal-scroll" tabIndex={0} role="region" aria-label="Book notes">
                <div className="journal-lines">
                  <div className="journal-thumb"><TapedCover book={book} /></div>
                  <DialogTitle className="journal-title">{book.title}</DialogTitle>
                  <DialogDescription className="journal-author">by {book.author}</DialogDescription>
                  <div className="journal-row">
                    <span role="img" aria-label={book.rating ? `Rated ${book.rating} out of 5` : 'Not rated yet'}>
                      <StarRating rating={book.rating} readonly />
                    </span>
                  </div>
                  <p className="journal-row">
                    <span className="journal-year">Read in {book.year}</span>
                    {book.whereRead && <><MapPin aria-hidden="true" /><span>{book.whereRead}</span></>}
                  </p>
                  <p className="journal-notes">
                    {book.review || 'No notes yet. What will you remember about this book?'}
                  </p>
                </div>
              </div>
              <div className="journal-footer">
                <button type="button" className="journal-edit" onClick={() => onEdit(book)}>
                  <Pencil aria-hidden="true" />
                  Edit book
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
