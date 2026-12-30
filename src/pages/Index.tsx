import { Header } from '@/components/Header';
import { YearSelector } from '@/components/YearSelector';
import { AddBookForm } from '@/components/AddBookForm';
import { StatsBar } from '@/components/StatsBar';
import { SearchBar } from '@/components/SearchBar';
import { Bookshelf } from '@/components/Bookshelf';
import { BookDetails } from '@/components/BookDetails';
import { useBooks } from '@/hooks/useBooks';
import { Loader2, Library } from 'lucide-react';
import { useState } from 'react';
import { Book } from '@/types/book';
import { useQuery } from '@tanstack/react-query';
import { getAllBooks } from '@/api/service';
import { isBookServiceConfigured } from '@/lib/connection';
import { Button } from '@/components/ui/button';

const Index = () => {
  const { selectedYear, setSelectedYear, addBook, deleteBook, getAvailableYears, updateBook, searchResults, isSearching, searchBooks } = useBooks();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingBook, setEditingBook] = useState<Book | null>(null);
  const [readingBook, setReadingBook] = useState<Book | null>(null);
  const [allYears, setAllYears] = useState(true);
  const library = useQuery({ queryKey: ['bookshelf'], queryFn: async () => {
    const { data, error } = await getAllBooks();
    if (error) throw error;
    return (data ?? []) as Book[];
  }});
  const allBooks = library.data ?? [];
  const years = [...new Set([...getAvailableYears(), ...allBooks.map(b => b.year)])].sort((a,b) => b-a);
  const isSearchActive = searchQuery.trim().length > 0;
  const displayedBooks = isSearchActive ? (searchResults ?? []) : allYears ? allBooks : allBooks.filter(b => b.year === selectedYear);
  const handleSearch = (text: string) => { setSearchQuery(text); searchBooks(text); };

  return <div className="min-h-screen bg-background">
    <Header />
    <main className="container max-w-5xl mx-auto px-4 sm:px-8 pt-10 pb-16">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 mb-8">
        <div><p className="text-[10px] uppercase tracking-[0.25em] text-primary mb-3 flex items-center gap-2"><Library size={13} /> A life between the pages</p><h2 className="font-display text-4xl sm:text-5xl tracking-tight">Your little library.</h2><p className="text-muted-foreground text-sm mt-3">Stories you’ve lived. Worlds you’ve visited. All on your shelf.</p></div>
        <AddBookForm onAddBook={async (book, year) => { await addBook(book, year); await library.refetch(); }} onBookUpdate={async (id, book) => { await updateBook(id, book); await library.refetch(); }} selectedYear={selectedYear} availableYears={years} editingBook={editingBook} onEditingComplete={() => setEditingBook(null)} />
      </div>
      <StatsBar books={allYears ? allBooks : allBooks.filter(b => b.year === selectedYear)} year={selectedYear} />
      <div className="flex flex-col sm:flex-row gap-3 my-7">
        <div className="flex-1"><SearchBar value={searchQuery} onChange={handleSearch} placeholder="Search all books by title or author..." /></div>
        <div className="flex gap-2"><Button variant={allYears ? 'secondary' : 'outline'} aria-pressed={allYears} onClick={() => setAllYears(true)}>All years</Button><YearSelector selectedYear={selectedYear} years={years} onYearChange={year => { setSelectedYear(year); setAllYears(false); }} /></div>
      </div>
      {!isBookServiceConfigured && <p role="status" className="mb-6 rounded-lg border border-border bg-secondary/60 px-4 py-3 text-sm text-muted-foreground">Your shelves are ready. Connect your existing book records to display and save your books.</p>}
      {library.isError && <div role="alert" className="mb-5 text-sm text-destructive">Your books couldn’t be loaded. <Button variant="outline" onClick={() => library.refetch()}>Try again</Button></div>}
      {isSearchActive && <p className="text-xs text-muted-foreground mb-5" role="status">{isSearching ? 'Searching all records...' : `Found ${displayedBooks.length} books across all years`}</p>}
      {library.isLoading ? <div className="py-20 flex justify-center" role="status" aria-label="Loading shelves"><Loader2 className="animate-spin text-primary" /></div> : isSearchActive && !isSearching && !displayedBooks.length ? <p className="py-16 text-center text-muted-foreground">No books found matching “{searchQuery}”.</p> : <Bookshelf books={displayedBooks} selectedYear={selectedYear} onOpen={setReadingBook} />}
      <BookDetails book={readingBook} onClose={() => setReadingBook(null)} onEdit={book => { setReadingBook(null); setEditingBook(book); }} onDelete={async id => { await deleteBook(id); await library.refetch(); }} />
    </main>
  </div>;
};
export default Index;
