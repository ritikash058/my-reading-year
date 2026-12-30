import { Book } from '@/types/book';
import { Dialog, DialogContent, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel, AlertDialogAction } from '@/components/ui/alert-dialog';
import { StarRating } from './StarRating';
import { BookOpen, MapPin, Pencil, Trash2 } from 'lucide-react';

interface BookDetailsProps {
  book: Book | null;
  onClose: () => void;
  onEdit: (book: Book) => void;
  onDelete: (id: string) => void;
}
export function BookDetails({ book, onClose, onEdit, onDelete }: BookDetailsProps) {
  return <Dialog open={!!book} onOpenChange={open => !open && onClose()}>
    <DialogContent className="open-book-dialog max-w-3xl w-[calc(100%-2rem)] p-0 gap-0 border-0 overflow-hidden">
      {book && <div className="open-book">
        <div className="book-left-page">
          <span className="text-[10px] tracking-[0.25em] uppercase text-muted-foreground">From your {book.year} shelf</span>
          <div className="detail-cover">
            {book.imageUrl ? <img src={book.imageUrl} alt={`Cover of ${book.title}`} onError={e => { e.currentTarget.style.display = 'none'; }} /> : <BookOpen className="w-10 h-10" strokeWidth={1} />}
            <span className="font-display text-xl text-center">{book.title}</span>
            <span className="text-xs tracking-wide">{book.author}</span>
          </div>
          <p className="font-display italic text-muted-foreground text-sm mt-5">One book. A whole world.</p>
        </div>
        <div className="book-right-page">
          <span className="text-[10px] uppercase tracking-[0.25em] text-primary">Your reading journal</span>
          <DialogTitle className="font-display text-3xl leading-tight mt-5">{book.title}</DialogTitle>
          <DialogDescription className="mt-2">by {book.author} · Read in {book.year}</DialogDescription>
          <div className="my-5"><StarRating rating={book.rating} readonly /><span className="text-xs text-muted-foreground mt-1 block">{book.rating ? `${book.rating} out of 5 stars` : 'Not rated yet'}</span></div>
          {book.whereRead && <p className="flex items-start gap-2 text-sm text-muted-foreground mb-5"><MapPin className="w-4 h-4 shrink-0 mt-0.5" />{book.whereRead}</p>}
          <div className="border-t border-border pt-5"><h3 className="text-xs uppercase tracking-[0.15em] text-muted-foreground mb-3">Notes in the margins</h3><p className="text-sm leading-7 whitespace-pre-wrap">{book.review || 'No review yet. What will you remember about this book?'}</p></div>
          <div className="flex items-center gap-2 mt-7">
            <Button onClick={() => onEdit(book)} className="gap-2"><Pencil size={14} />Edit Book</Button>
            <AlertDialog><AlertDialogTrigger asChild><Button variant="ghost" size="icon" aria-label="Delete book"><Trash2 size={16} /></Button></AlertDialogTrigger>
              <AlertDialogContent><AlertDialogHeader><AlertDialogTitle>Delete this book?</AlertDialogTitle><AlertDialogDescription>This will remove "{book.title}" from your shelf. This action cannot be undone.</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>Cancel</AlertDialogCancel><AlertDialogAction onClick={() => { onDelete(book.id); onClose(); }}>Delete</AlertDialogAction></AlertDialogFooter></AlertDialogContent>
            </AlertDialog>
          </div>
          <span className="page-number">{book.year}</span>
        </div>
      </div>}
    </DialogContent>
  </Dialog>;
}
