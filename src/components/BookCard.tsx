import { Book } from '@/types/book';
import { StarRating } from './StarRating';
import { Edit, MapPin, Pencil, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface BookCardProps {
  book: Book;
  onDelete: (id: string) => void;
  onEdit: (book: Book) => void;
}

export function BookCard({ book, onDelete, onEdit }: BookCardProps) {
  return (
    <div className="group relative bg-card rounded-lg shadow-card hover:shadow-hover transition-all duration-300 overflow-hidden animate-fade-in">
      <div className="flex flex-col gap-4 px-2">
        {/* Book Cover */}
        <div className="flex-shrink-0 w-full h-full rounded-md overflow-hidden shadow-book bg-secondary">
          {book.imageUrl ? (
            <img
              src={book.imageUrl}
              alt={book.title}
              className="w-full h-40 object-contain"
              onError={(e) => {
                (e.target as HTMLImageElement).src = '/placeholder.svg';
              }}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-primary/20 to-accent/20">
              <span className="text-2xl font-display text-primary/50">
                {book.title.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Book Info */}
        <div className="flex-1 min-w-0 p-3">
          <h3 className="font-display font-semibold text-lg text-foreground truncate">
            {book.title}
          </h3>
          <p className="text-muted-foreground text-sm mb-2">{book.author}</p>
          
          <StarRating rating={book.rating} readonly size="sm" />
          {book.whereRead && (
            <div className="flex items-center gap-1 mt-2 text-muted-foreground text-xs">
              <MapPin className="w-3 h-3" />
              <span className="truncate">{book.whereRead}</span>
            </div>
          )}
          
          {book.review && (
            <p className="mt-2 text-sm text-foreground/80 line-clamp-2">
              {book.review}
            </p>
          )}
        </div>

        <div className='flex-1 p-3'>
            {/* edit button */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onEdit(book)}
                className="absolute bottom-2 right-10 transition-opacity text-muted-foreground hover:transform hover:scale-110"
              >
                <Edit className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
          </AlertDialog>
          {/* Delete Button */}
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="absolute bottom-2 right-2 transition-opacity text-muted-foreground hover:transform hover:scale-110"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Delete this book?</AlertDialogTitle>
                <AlertDialogDescription>
                  This will remove "{book.title}" from your reading list. This action cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={() => onDelete(book.id)}>
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </div>
    </div>
  );
}
