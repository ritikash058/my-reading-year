import { AddBookForm } from '@/components/AddBookForm';
import { Hallway } from '@/components/Hallway';
import { WallLights } from '@/components/HallwayDecor';
import { LibraryRoom } from '@/components/LibraryRoom';
import { SearchBar } from '@/components/SearchBar';
import { Bookshelf } from '@/components/Bookshelf';
import { BookDetails } from '@/components/BookDetails';
import { SearchResults } from '@/components/SearchResults';
import { TrashBin } from '@/components/TrashBin';
import { useBooks } from '@/hooks/useBooks';
import { useBookDrag } from '@/hooks/useBookDrag';
import { useTrash } from '@/hooks/useTrash';
import { ArrowLeft, Loader2, Library } from 'lucide-react';
import { ReactNode, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Book } from '@/types/book';
import { useQuery } from '@tanstack/react-query';
import { getAllBooks } from '@/api/service';
import { isBookServiceConfigured } from '@/lib/connection';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';

const Index = () => {
  const { addBook, deleteBooks, getAvailableYears, updateBook, searchResults, isSearching, searchBooks } = useBooks();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [isNight, setIsNight] = useState(false);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  // The open room lives in the URL, so the browser's back button leaves it.
  const [params, setParams] = useSearchParams();
  const openYear = Number(params.get('year')) || null;
  const activeYear = openYear ?? new Date().getFullYear();
  const lastRoom = useRef<number>();
  if (openYear !== null) lastRoom.current = openYear;
  const goTo = (year: number | null) => setParams(year === null ? {} : { year: String(year) });
  const library = useQuery({ queryKey: ['bookshelf'], queryFn: async () => {
    const { data, error } = await getAllBooks();
    if (error) throw error;
    return (data ?? []) as Book[];
  }});
  const trash = useTrash();
  const savedBooks = library.data ?? [];
  const binnedBooks = savedBooks.filter(b => trash.has(b.id));
  const allBooks = savedBooks.filter(b => !trash.has(b.id));
  const years = [...new Set([...getAvailableYears(), ...allBooks.map(b => b.year)])].sort((a,b) => b-a);
  // Search belongs to the hallway; a room always shows its own year.
  const isSearchActive = openYear === null && searchQuery.trim().length > 0;
  const displayedBooks = isSearchActive ? (searchResults ?? []).filter(b => !trash.has(b.id)) : allBooks.filter(b => b.year === openYear);
  const handleSearch = (text: string) => { setSearchQuery(text); searchBooks(text); };

  const moveToBin = (book: Book) => {
    trash.add(book.id);
    toast(`"${book.title}" moved to the bin`, { action: { label: 'Undo', onClick: () => trash.remove([book.id]) } });
  };
  const restore = (book: Book) => {
    trash.remove([book.id]);
    toast(`"${book.title}" is back in the ${book.year} room`);
  };
  const deleteForever = async (books: Book[]) => {
    const ids = books.map(b => b.id);
    if (!(await deleteBooks(ids))) return;
    await library.refetch();
    trash.remove(ids);
  };
  const { binRef, dragState, startDrag, isDropClick } = useBookDrag(moveToBin);

  const foundNothing = isSearchActive && !isSearching && !displayedBooks.length;
  const searchStatus = isSearching ? 'Searching all records...' : `Found ${displayedBooks.length} ${displayedBooks.length === 1 ? 'book' : 'books'} across all years`;
  const addBookForm = <AddBookForm onAddBook={async (book, year) => { await addBook(book, year); await library.refetch(); }} onBookUpdate={async (id, book) => { await updateBook(id, book); await library.refetch(); }} selectedYear={activeYear} availableYears={years} editingBook={editingBook} onEditEnd={() => setEditingBook(null)} label={openYear === null ? undefined : `Add a book to ${openYear}`} triggerClassName={openYear === null ? 'wall-button' : 'hanging-sign'} />;
  const searchBar = <SearchBar value={searchQuery} onChange={handleSearch} placeholder="Search all books by title or author..." />;
  const shelf = <Bookshelf books={displayedBooks} selectedYear={activeYear} onOpen={book => { if (!isDropClick()) setReadingBook(book); }} onDragStart={startDrag} onTrash={book => { moveToBin(book); binRef.current?.focus(); }} />;
  const bin = <TrashBin ref={binRef} books={binnedBooks} dragState={dragState} onRestore={restore} onDeleteForever={deleteForever} />;
  const details = <BookDetails book={readingBook} onClose={() => setReadingBook(null)} onEdit={book => { setReadingBook(null); setEditingBook(book); }} />;

  const tagline = <p className="tagline"><Library aria-hidden="true" />A life between the pages</p>;
  const notices = <>
    {!isBookServiceConfigured && <p role="status" className="front-note">Your shelves are ready. Connect your existing book records to display and save your books.</p>}
    {library.isError && <div role="alert" className="front-note">Your books couldn’t be loaded. <Button variant="secondary" size="sm" onClick={() => library.refetch()}>Try again</Button></div>}
  </>;

  if (openYear === null) {
    let instead: ReactNode;
    if (library.isLoading) instead = <div className="instead-note" role="status" aria-label="Loading shelves"><Loader2 className="animate-spin" /></div>;
    else if (foundNothing) instead = <p className="instead-note">No books found matching “{searchQuery}”.</p>;
    else if (isSearchActive) instead = <SearchResults bin={bin}>{shelf}</SearchResults>;

    return <main>
      <Hallway books={allBooks} years={years} returnedFrom={lastRoom.current} onEnter={goTo} instead={instead} frontWall={<>
        <p className="front-brand">Year in Pages</p>
        <WallLights />
        {tagline}
        <h1 className="front-title">Your little library.</h1>
        <p className="front-lede">A quiet corner for every story you’ve read.</p>
        <div className="front-tools">{searchBar}{addBookForm}</div>
        {notices}
        {isSearchActive && <p className="front-note" role="status">{searchStatus}</p>}
      </>} />
      {details}
    </main>;
  }

  return <main className="room-view">
    <LibraryRoom key={openYear} isNight={isNight} onToggleLamp={() => setIsNight(!isNight)} bin={bin} wall={<>
      {tagline}
      <h1 className="room-title">Your little library.</h1>
      {notices}
      {addBookForm}
    </>}>
      {library.isLoading ? <div className="room-loading" role="status" aria-label="Loading shelves"><Loader2 className="animate-spin" /></div> : shelf}
    </LibraryRoom>
    <button type="button" className="leave-room" autoFocus onClick={() => goTo(null)}><ArrowLeft aria-hidden="true" />Hallway</button>
    {details}
  </main>;
};
export default Index;
