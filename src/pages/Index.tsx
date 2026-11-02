// src/pages/Index.tsx
import { Header } from '@/components/Header';
import { YearSelector } from '@/components/YearSelector';
import { AddBookForm } from '@/components/AddBookForm';
import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { StatsBar } from '@/components/StatsBar';
import { SearchBar } from '@/components/SearchBar';
import { useBooks } from '@/hooks/useBooks';
import { Loader2 } from 'lucide-react';
import { useState } from 'react';
import { Book } from '@/types/book';

const Index = () => {
  const {
    books,
    selectedYear,
    setSelectedYear,
    addBook,
    deleteBook,
    getAvailableYears,
    isLoading,
    updateBook,
    searchResults,
    isSearching,
    searchBooks,
  } = useBooks();

  const years = getAvailableYears();
  const [searchQuery, setSearchQuery] = useState('');
  const [editingBook, setEditingBook] = useState<Book | null>(null);

  const handleSearch = (text: string) => {
    setSearchQuery(text);
    searchBooks(text);
  };

  const isSearchActive = searchQuery.trim().length > 0;
  const displayedBooks = isSearchActive ? (searchResults ?? []) : books;
  

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <Header />

      <main className="container max-w-2xl mx-auto px-4 py-6 pb-24 space-y-6">
        {/* Year Selector & Add Book */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <YearSelector
              selectedYear={selectedYear}
              years={years}
              onYearChange={setSelectedYear}
            />
            <AddBookForm
              onAddBook={addBook}
              onBookUpdate={updateBook}
              selectedYear={selectedYear}
              availableYears={years}
              editingBook={editingBook}
            />
          </div>

          <StatsBar books={books} year={selectedYear} />
        </div>

        <SearchBar
          value={searchQuery}
          onChange={handleSearch}
          onClear={() => handleSearch('')}
          placeholder="Search all books by title or author..."
        />

        {isSearchActive && (
          <p className="text-xs text-muted-foreground">
            {isSearching
              ? 'Searching all records...'
              : `Found ${displayedBooks.length} book${displayedBooks.length === 1 ? '' : 's'} across all years`}
          </p>
        )}

        {/* Book List rendered with displayedBooks */}
        <div>
          {displayedBooks.length === 0 ? (
            searchQuery ? (
              <p className="text-center text-muted-foreground py-8">
                No books found matching &quot;{searchQuery}&quot;.
              </p>
            ) : (
              <EmptyState year={selectedYear} />
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {displayedBooks.map((book) => (
                <BookCard
                  key={book.id}
                  book={book}
                  onDelete={deleteBook}
                  onEdit={(b) => setEditingBook(b)}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
