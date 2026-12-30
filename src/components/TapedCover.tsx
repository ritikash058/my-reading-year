import { useState } from 'react';
import { BookOpen } from 'lucide-react';
import { Book } from '@/types/book';

/** The cover, taped to the page like a photo in a scrapbook. */
export function TapedCover({ book }: { book: Pick<Book, 'title' | 'author' | 'imageUrl'> }) {
  // Remembers which link failed, so a corrected one gets a fresh try.
  const [failedUrl, setFailedUrl] = useState('');
  return (
    <div className="taped-cover">
      {book.imageUrl && book.imageUrl !== failedUrl ? (
        <img src={book.imageUrl} alt={`Cover of ${book.title}`} onError={() => setFailedUrl(book.imageUrl)} />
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
