import { Header } from '@/components/Header';
import { YearSelector } from '@/components/YearSelector';
import { AddBookForm } from '@/components/AddBookForm';
import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { StatsBar } from '@/components/StatsBar';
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
    updateBook
  } = useBooks();

  
  const years = getAvailableYears();
  const [editingBook, setEditingBook] = useState<Book | null>(null);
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
      
      <main className="container max-w-2xl mx-auto px-4 py-6 pb-24">
        {/* Year Selector & Stats */}
        <div className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <YearSelector
              selectedYear={selectedYear}
              years={years}
              onYearChange={setSelectedYear}
            />
            <AddBookForm onAddBook={addBook} onBookUpdate={updateBook} selectedYear={selectedYear} availableYears={years} editingBook={editingBook} />
          </div>
          
          <StatsBar books={books} year={selectedYear} />
        </div>

        {/* Book List */}
        <div className="space-y-4">
          {books?.length === 0 ? (
            <EmptyState year={selectedYear} />
          ) : (
            <div className='grid grid-cols-1 md:grid-cols-3 gap-4'>
              {books?.map((book) => (
                <BookCard key={book.id} book={book} onDelete={deleteBook} onEdit={(book) => setEditingBook(book)} />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
