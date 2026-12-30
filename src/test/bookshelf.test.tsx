import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, renderHook } from '@testing-library/react';
import { BookDetails } from '@/components/BookDetails';
import { Bookshelf } from '@/components/Bookshelf';
import { Hallway } from '@/components/Hallway';
import { LibraryRoom } from '@/components/LibraryRoom';
import { TrashBin } from '@/components/TrashBin';
import { useTrash } from '@/hooks/useTrash';
import { Book } from '@/types/book';

const book = (id: string, title: string, year: number): Book => ({
  id, title, year, author: 'Some Author', imageUrl: '', whereRead: 'Train', review: 'Loved it', rating: 4,
});
const books = [book('1', 'Emma', 2024), book('2', 'Dune', 2025), book('3', 'Ulysses', 2024)];

describe('Bookshelf', () => {
  it('shelves books by year, newest first, and opens or bins them', () => {
    const onOpen = vi.fn();
    const onTrash = vi.fn();
    render(<Bookshelf books={books} selectedYear={2025} onOpen={onOpen} onDragStart={vi.fn()} onTrash={onTrash} />);
    expect(screen.getAllByRole('heading').map((h) => h.textContent)).toEqual(['2025', '2024']);
    expect(within(screen.getByRole('region', { name: '2024 bookshelf' })).getAllByRole('button')).toHaveLength(2);

    const spine = screen.getByRole('button', { name: 'Open Dune by Some Author' });
    fireEvent.click(spine);
    expect(onOpen).toHaveBeenCalledWith(books[1]);
    fireEvent.keyDown(spine, { key: 'Delete' });
    expect(onTrash).toHaveBeenCalledWith(books[1]);
  });
});

describe('Ticket', () => {
  it('shows the hovered book, and goes away on leaving or picking it up', async () => {
    const { container } = render(<Bookshelf books={books} selectedYear={2025} onOpen={vi.fn()} onDragStart={vi.fn()} onTrash={vi.fn()} />);
    const spine = container.querySelector('.book-spine');
    const ticket = () => document.querySelector('.ticket');
    // jsdom has no PointerEvent, so tabbing to the spine stands in for the mouse.
    fireEvent.keyUp(spine, { key: 'Tab' });
    await waitFor(() => expect(ticket()).toHaveTextContent('Dune'));
    expect(ticket()).toHaveTextContent('Some Author');
    fireEvent.pointerDown(spine);
    expect(ticket()).toBeNull();
  });
});

describe('Hallway', () => {
  const years = [2026, 2025, 2024, 2023, 2022];
  const walk = (container: HTMLElement) => fireEvent.animationEnd(container.querySelector('.hall-veil'));

  it('enters a room once its door has opened', () => {
    const onEnter = vi.fn();
    const { container } = render(<Hallway frontWall={null} books={books} years={years} onEnter={onEnter} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open the 2024 room, 2 books' }));
    expect(onEnter).not.toHaveBeenCalled();
    walk(container);
    expect(onEnter).toHaveBeenCalledWith(2024);
  });

  it('puts three doors in a hallway, with stairs to the next and back', () => {
    const { container } = render(<Hallway frontWall={null} books={books} years={years} onEnter={vi.fn()} />);
    expect(screen.getAllByRole('button', { name: /^Open the/ })).toHaveLength(3);
    fireEvent.click(screen.getByRole('button', { name: /^Take the stairs/ }));
    walk(container);
    expect(screen.getAllByRole('button', { name: /^Open the/ })).toHaveLength(2);
    expect(screen.queryByRole('button', { name: /^Take the stairs/ })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Downstairs' }));
    walk(container);
    expect(screen.getByRole('button', { name: /2026/ })).toBeInTheDocument();
  });

  it('comes back out into the hallway of the room just left', () => {
    render(<Hallway frontWall={null} books={books} years={years} returnedFrom={2022} onEnter={vi.fn()} />);
    expect(screen.getByRole('button', { name: /2022/ })).toHaveFocus();
  });
});

describe('LibraryRoom', () => {
  it('has a lamp that says whether it is on', () => {
    const onToggleLamp = vi.fn();
    const room = (isNight: boolean) => <LibraryRoom isNight={isNight} onToggleLamp={onToggleLamp} wall={null} bin={null}>shelf</LibraryRoom>;
    const { rerender } = render(room(false));
    fireEvent.click(screen.getByRole('button', { name: 'Lamp', pressed: false }));
    expect(onToggleLamp).toHaveBeenCalledOnce();
    rerender(room(true));
    expect(screen.getByRole('button', { name: 'Lamp', pressed: true })).toBeInTheDocument();
  });
});

describe('BookDetails', () => {
  it('offers editing but not deleting', () => {
    const onEdit = vi.fn();
    render(<BookDetails book={books[1]} onClose={vi.fn()} onEdit={onEdit} />);
    expect(screen.getByRole('dialog', { name: 'Dune' })).toHaveTextContent('Loved it');
    expect(screen.queryByRole('button', { name: /delete/i })).toBeNull();
    fireEvent.click(screen.getByRole('button', { name: 'Edit book' }));
    expect(onEdit).toHaveBeenCalledWith(books[1]);
  });
});

describe('Bin', () => {
  beforeEach(() => localStorage.clear());

  it('restores a book, and only deletes after confirming', () => {
    const onRestore = vi.fn();
    const onDeleteForever = vi.fn();
    render(<TrashBin books={books} dragState="idle" onRestore={onRestore} onDeleteForever={onDeleteForever} />);
    fireEvent.click(screen.getByRole('button', { name: 'Open bin, 3 books' }));
    fireEvent.click(screen.getByRole('button', { name: 'Restore Emma' }));
    expect(onRestore).toHaveBeenCalledWith(books[0]);
    fireEvent.click(screen.getByRole('button', { name: 'Empty bin' }));
    expect(onDeleteForever).not.toHaveBeenCalled();
    fireEvent.click(screen.getByRole('button', { name: 'Delete forever' }));
    expect(onDeleteForever).toHaveBeenCalledWith(books);
  });

  it('remembers binned books after a reload', () => {
    const first = renderHook(() => useTrash());
    act(() => first.result.current.add('2'));
    first.unmount();
    expect(renderHook(() => useTrash()).result.current.has('2')).toBe(true);
  });
});
