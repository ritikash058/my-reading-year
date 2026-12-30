import { describe, expect, it } from 'vitest';
import { groupBooksByYear } from '@/components/Bookshelf';
import { Book } from '@/types/book';
const book = (title: string, year: number): Book => ({ id: title, title, year, author: 'Author', imageUrl: '', whereRead: '', review: '', rating: 4 });
describe('yearly shelves', () => {
  it('keeps each book on the shelf for its reading year', () => {
    const groups = groupBooksByYear([book('Earlier', 2024), book('Recent', 2026), book('Also earlier', 2024)]);
    expect(groups.map(([year, books]) => [year, books.map(b => b.title)])).toEqual([[2026, ['Recent']], [2024, ['Earlier', 'Also earlier']]]);
  });
  it('keeps previous years in results without changing their year', () => {
    expect(groupBooksByYear([book('History', 2018), book('Now', 2026)]).map(([year]) => year)).toEqual([2026, 2018]);
  });
});

import { fireEvent, render, screen, cleanup } from '@testing-library/react';
import { afterEach, vi } from 'vitest';
import { Bookshelf } from '@/components/Bookshelf';
import { BookDetails } from '@/components/BookDetails';
afterEach(cleanup);
it('opens the exact book selected from a spine', () => {
  const selected = book('My reading memory', 2024);
  const onOpen = vi.fn();
  render(<Bookshelf books={[selected]} selectedYear={2026} onOpen={onOpen} />);
  fireEvent.click(screen.getByRole('button', { name: 'Open My reading memory by Author' }));
  expect(onOpen).toHaveBeenCalledWith(selected);
});
it('shows book details and passes that book to editing', () => {
  const selected = { ...book('My reading memory', 2024), whereRead: 'At home', review: 'A lovely story.' };
  const onEdit = vi.fn();
  render(<BookDetails book={selected} onClose={vi.fn()} onEdit={onEdit} onDelete={vi.fn()} />);
  expect(screen.getByText('At home')).toBeInTheDocument();
  expect(screen.getByText('A lovely story.')).toBeInTheDocument();
  expect(screen.getByText('by Author · Read in 2024')).toBeInTheDocument();
  fireEvent.click(screen.getByRole('button', { name: 'Edit Book' }));
  expect(onEdit).toHaveBeenCalledWith(selected);
});
