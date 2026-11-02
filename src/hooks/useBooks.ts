import { useState, useEffect, useCallback } from 'react';
import { Book, BookFormData } from '@/types/book';
import { createBook, deleteBookById, getBooksByYear, searchAllBooks, updateBooksById } from '@/api/service';
import { toast } from 'sonner';

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchResults, setSearchResults] = useState<Book[] | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  
  const fetchBooks = useCallback(async (year: number) => {
    setIsLoading(true);
    try {
      const { data, error } = await getBooksByYear(year);
      if (error) throw error;
      setBooks(data || []);
    } catch (error) {
      console.error('Error fetching books:', error);
      setBooks([]);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBooks(selectedYear);
  }, [selectedYear, fetchBooks]);

  const addBook = async (bookData: BookFormData, year?: number) => {
    const newBook: Book = {
      ...bookData,
      year: year ?? selectedYear,
    };
    
    try {
      const { error } = await createBook(newBook);
      if (error) throw error;
      toast.success('Book added successfully');
      setBooks(prev => [newBook, ...prev]);

    } catch (error) {
      console.error('Error adding book:', error);
      toast.error(error.message);
    }
  };

  const deleteBook = async (id: string) => {
    try {
      const { error } = await deleteBookById(id);
      toast.success('Book is being deleted...');
      if (error) throw error;
      toast.success('Book deleted successfully');
    } catch (error) {
      console.error('Error deleting book:', error);
      toast.error(error.message);
    }
  };

  const updateBook = async (id: string, bookData: BookFormData) => {
    try {
      const { error } = await updateBooksById(id, bookData);
      if (error) throw error;
      toast.success('Book updated successfully');
    } catch (error) {
      console.error('Error updating book:', error);
      toast.error(error.message);
    }
  };

  const getAvailableYears = useCallback(() => {
    const years = [...new Set(books.map(book => book.year))];
    const currentYear = new Date().getFullYear();
    
    for (let year = currentYear; year >= 2020; year--) {
      if (!years.includes(year)) {
        years.push(year);
      }
    }
    
    return years.sort((a, b) => b - a);
  }, [books]);

  const searchBooks = useCallback(async (query: string) => {
    if (!query.trim()) {
      setSearchResults(null);
      return;
    }

    setIsSearching(true);
    try {
      const { data, error } = await searchAllBooks(query);
      if (error) throw error;
      setSearchResults(data);
    } catch (error) {
      console.error('Search error:', error);
      toast.error('Failed to search books');
    } finally {
      setIsSearching(false);
    }
  }, []);

  return {
    books,
    isLoading,
    selectedYear,
    setSelectedYear,
    addBook,
    deleteBook,
    updateBook,
    getAvailableYears,
    searchBooks,
    searchResults,
    isSearching,
  };
}