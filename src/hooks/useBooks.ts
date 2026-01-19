import { useState, useEffect } from 'react';
import { Book, BookFormData } from '@/types/book';

const STORAGE_KEY = 'book-tracker-data';

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      try {
        setBooks(JSON.parse(stored));
      } catch {
        setBooks([]);
      }
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
  }, [books]);

  const addBook = (bookData: BookFormData, year?: number) => {
    const newBook: Book = {
      ...bookData,
      id: crypto.randomUUID(),
      year: year ?? selectedYear,
      dateAdded: new Date().toISOString(),
    };
    setBooks((prev) => [newBook, ...prev]);
  };

  const deleteBook = (id: string) => {
    setBooks((prev) => prev.filter((book) => book.id !== id));
  };

  const updateBook = (id: string, bookData: BookFormData) => {
    setBooks((prev) =>
      prev.map((book) =>
        book.id === id ? { ...book, ...bookData } : book
      )
    );
  };

  const getBooksForYear = (year: number) => {
    return books.filter((book) => book.year === year);
  };

  const getAvailableYears = () => {
    const years = [...new Set(books.map((book) => book.year))];
    const currentYear = new Date().getFullYear();
    // Include current year and all years back to 2015 for adding to past years
    for (let y = currentYear; y >= 2015; y--) {
      if (!years.includes(y)) {
        years.push(y);
      }
    }
    return years.sort((a, b) => b - a);
  };

  const currentYearBooks = getBooksForYear(selectedYear);

  return {
    books: currentYearBooks,
    allBooks: books,
    selectedYear,
    setSelectedYear,
    addBook,
    deleteBook,
    updateBook,
    getAvailableYears,
    getBooksForYear,
  };
}
