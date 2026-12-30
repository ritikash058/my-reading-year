import { useState, useEffect, useCallback } from 'react';
import { Book, BookFormData } from '@/types/book';
import { createBook, deleteBooksByIds, getAllBooks, searchAllBooks, updateBooksById } from '@/api/service';
import { toast } from 'sonner';

export function useBooks() {
  const [books, setBooks] = useState<Book[]>([]);
  const [selectedYear, setSelectedYear] = useState<number>(new Date().getFullYear());
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [searchResults, setSearchResults] = useState<Book[] | null>(null);
  const [isSearching, setIsSearching] = useState<boolean>(false);

  
  const fetchBooks = useCallback(async () => {
    setIsLoading(true);
    try {
      const { data, error } = await getAllBooks();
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
    fetchBooks();
  }, [fetchBooks]);

  const addBook = async (bookData: BookFormData, year?: number) => {
    const newBook: Book = {
      ...bookData,
      year: year ?? selectedYear,
    };
    
    try {
      const { data, error } = await createBook(newBook);
      if (error) throw error;
      toast.success('Book added successfully');
      setBooks(prev => [data, ...prev]);

    } catch (error) {
      console.error('Error adding book:', error);
      toast.error(error.message);
    }
  };

  const deleteBooks = async (ids: string[]): Promise<boolean> => {
    try {
      const { error } = await deleteBooksByIds(ids);
      if (error) throw error;
      toast.success(ids.length === 1 ? 'Book deleted' : `${ids.length} books deleted`);
      const remove = (list: Book[]) => list.filter(book => !ids.includes(book.id));
      setBooks(remove);
      setSearchResults(prev => prev && remove(prev));
      return true;
    } catch (error) {
      console.error('Error deleting books:', error);
      toast.error(error.message);
      return false;
    }
  };

  const updateBook = async (id: string, bookData: BookFormData & { year: number }) => {
    try {
      const { error } = await updateBooksById(id, bookData);
      if (error) throw error;
      toast.success('Book updated successfully');
      const apply = (list: Book[]) =>
        list.map(book => (book.id === id ? { ...book, ...bookData } : book));
      setBooks(apply);
      setSearchResults(prev => prev && apply(prev));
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
    deleteBooks,
    updateBook,
    getAvailableYears,
    searchBooks,
    searchResults,
    isSearching,
  };
}