import { forwardRef, useState } from 'react';
import { RotateCcw, Trash2 } from 'lucide-react';
import { Book } from '@/types/book';
import { DragState } from '@/hooks/useBookDrag';
import { spineTone } from '@/lib/spineTone';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

interface TrashBinProps {
  books: Book[];
  dragState: DragState;
  onRestore: (book: Book) => void;
  onDeleteForever: (books: Book[]) => void;
}

export const TrashBin = forwardRef<HTMLButtonElement, TrashBinProps>(
  ({ books, dragState, onRestore, onDeleteForever }, ref) => {
    const [isOpen, setIsOpen] = useState(false);
    const [toDelete, setToDelete] = useState<Book[]>([]);
    const count = `${books.length} ${books.length === 1 ? 'book' : 'books'}`;

    return (
      <>
        <button
          ref={ref}
          type="button"
          className="trash-bin"
          data-drag={dragState}
          aria-label={`Open bin, ${count}`}
          onClick={() => setIsOpen(true)}
        >
          <svg viewBox="0 0 84 104" aria-hidden="true">
            {books.length > 0 && (
              <g className="bin-books">
                <rect x="22" y="14" width="13" height="40" rx="2" transform="rotate(-9 28 34)" />
                <rect x="42" y="11" width="15" height="40" rx="2" transform="rotate(7 50 31)" />
              </g>
            )}
            <path className="bin-body" d="M10 28h64l-6 70a5 5 0 0 1-5 4H21a5 5 0 0 1-5-4z" />
            <path className="bin-ribs" d="M27 40l3 50M42 40v50M57 40l-3 50" />
            <g className="bin-lid">
              <path d="M33 14v-5a4 4 0 0 1 4-4h10a4 4 0 0 1 4 4v5" fill="none" />
              <rect x="5" y="14" width="74" height="13" rx="4" />
            </g>
          </svg>
          {books.length > 0 && <span className="bin-count">{books.length}</span>}
          <span className="bin-label">{dragState === 'idle' ? 'Bin' : 'Drop'}</span>
        </button>

        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-lg">
            <DialogTitle className="font-display text-xl">Bin</DialogTitle>
            <DialogDescription>
              {books.length > 0
                ? 'Put a book back on its shelf, or delete it for good.'
                : 'The bin is empty. Drag a book here from the shelf to remove it.'}
            </DialogDescription>
            {books.length > 0 && (
              <>
                <ul className="max-h-[50dvh] overflow-y-auto divide-y divide-border">
                  {books.map((book) => (
                    <li key={book.id} className="flex items-center gap-3 py-2">
                      <span className={`bin-swatch ${spineTone(book)}`} aria-hidden="true" />
                      <div className="min-w-0 flex-1">
                        <p className="font-display font-semibold truncate">{book.title}</p>
                        <p className="text-sm text-muted-foreground truncate">{book.author}, {book.year}</p>
                      </div>
                      <Button variant="outline" size="sm" className="gap-1.5" aria-label={`Restore ${book.title}`} onClick={() => onRestore(book)}>
                        <RotateCcw className="w-4 h-4" />
                        Restore
                      </Button>
                      <Button variant="ghost" size="icon" aria-label={`Delete ${book.title} forever`} onClick={() => setToDelete([book])}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </li>
                  ))}
                </ul>
                <Button variant="destructive" onClick={() => setToDelete(books)}>Empty bin</Button>
              </>
            )}
          </DialogContent>
        </Dialog>

        <AlertDialog open={toDelete.length > 0} onOpenChange={(open) => !open && setToDelete([])}>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Delete forever?</AlertDialogTitle>
              <AlertDialogDescription>
                {toDelete.length === 1 ? `"${toDelete[0].title}"` : `All ${toDelete.length} books in the bin`} will
                be permanently deleted. This can't be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction onClick={() => onDeleteForever(toDelete)}>Delete forever</AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </>
    );
  },
);
TrashBin.displayName = 'TrashBin';
