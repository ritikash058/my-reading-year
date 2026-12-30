import { Book } from '@/types/book';

export const hashBook = (book: Book) =>
  [...book.title + book.author].reduce((sum, c) => sum + c.charCodeAt(0), 0);

// Written out in full: Tailwind drops classes it can't find in the source.
const TONES = ['spine-tone-0', 'spine-tone-1', 'spine-tone-2', 'spine-tone-3', 'spine-tone-4', 'spine-tone-5'];

/** Cloth colour class, shared by a book's spine and its opened cover. */
export const spineTone = (book: Book) => TONES[hashBook(book) % TONES.length];
