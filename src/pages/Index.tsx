import { Header } from '@/components/Header';
import { YearSelector } from '@/components/YearSelector';
import { AddBookForm } from '@/components/AddBookForm';
import { BookCard } from '@/components/BookCard';
import { EmptyState } from '@/components/EmptyState';
import { StatsBar } from '@/components/StatsBar';
import { useBooks } from '@/hooks/useBooks';

const Index = () => {
  const {
    books,
    selectedYear,
    setSelectedYear,
    addBook,
    deleteBook,
    getAvailableYears,
  } = useBooks();

  const years = getAvailableYears();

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
            <AddBookForm onAddBook={addBook} selectedYear={selectedYear} availableYears={years} />
          </div>
          
          <StatsBar books={books} year={selectedYear} />
        </div>

        {/* Book List */}
        <div className="space-y-4">
          {books.length === 0 ? (
            <EmptyState year={selectedYear} />
          ) : (
            books.map((book) => (
              <BookCard key={book.id} book={book} onDelete={deleteBook} />
            ))
          )}
        </div>
      </main>
    </div>
  );
};

export default Index;
