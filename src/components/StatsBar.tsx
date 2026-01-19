import { Book } from '@/types/book';
import { BookOpen, Star, TrendingUp } from 'lucide-react';

interface StatsBarProps {
  books: Book[];
  year: number;
}

export function StatsBar({ books, year }: StatsBarProps) {
  const totalBooks = books.length;
  const averageRating = books.length
    ? (books.reduce((acc, book) => acc + book.rating, 0) / books.length).toFixed(1)
    : '0';
  const ratedBooks = books.filter((b) => b.rating > 0).length;

  return (
    <div className="grid grid-cols-3 gap-3">
      <div className="bg-card rounded-lg p-3 shadow-card text-center">
        <div className="flex items-center justify-center gap-1 text-primary mb-1">
          <BookOpen className="w-4 h-4" />
        </div>
        <p className="font-display text-2xl font-bold text-foreground">{totalBooks}</p>
        <p className="text-xs text-muted-foreground">Books Read</p>
      </div>
      
      <div className="bg-card rounded-lg p-3 shadow-card text-center">
        <div className="flex items-center justify-center gap-1 text-star-filled mb-1">
          <Star className="w-4 h-4 fill-current" />
        </div>
        <p className="font-display text-2xl font-bold text-foreground">{averageRating}</p>
        <p className="text-xs text-muted-foreground">Avg Rating</p>
      </div>
      
      <div className="bg-card rounded-lg p-3 shadow-card text-center">
        <div className="flex items-center justify-center gap-1 text-accent mb-1">
          <TrendingUp className="w-4 h-4" />
        </div>
        <p className="font-display text-2xl font-bold text-foreground">{ratedBooks}</p>
        <p className="text-xs text-muted-foreground">Reviewed</p>
      </div>
    </div>
  );
}
