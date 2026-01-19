import { BookOpen } from 'lucide-react';

interface EmptyStateProps {
  year: number;
}

export function EmptyState({ year }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center animate-fade-in">
      <div className="w-20 h-20 rounded-full bg-secondary flex items-center justify-center mb-6">
        <BookOpen className="w-10 h-10 text-primary" />
      </div>
      <h3 className="font-display text-xl font-semibold text-foreground mb-2">
        No books yet for {year}
      </h3>
      <p className="text-muted-foreground max-w-xs">
        Start your reading journey! Add your first book to track your literary adventures this year.
      </p>
    </div>
  );
}
