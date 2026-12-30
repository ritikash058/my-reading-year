import { useEffect, useState } from 'react';
import { Book, BookFormData } from '@/types/book';
import { cn } from '@/lib/utils';
import { StarRating } from './StarRating';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Plus, BookOpen } from 'lucide-react';

interface AddBookFormProps {
  onAddBook: (book: BookFormData, year: number) => void;
  onBookUpdate: (id: string, book: BookFormData & { year: number }) => void;
  selectedYear: number;
  availableYears: number[];
  editingBook: Book | null;
  onEditEnd: () => void;
  label?: string;
  triggerClassName?: string;
}

const initialFormData: BookFormData = {
  title: '',
  author: '',
  imageUrl: '',
  whereRead: '',
  review: '',
  rating: 0,
};

export function AddBookForm({ onAddBook, onBookUpdate, selectedYear, availableYears, editingBook, onEditEnd, label = 'Add Book', triggerClassName }: AddBookFormProps) {
  const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<BookFormData>(initialFormData);
  const [targetYear, setTargetYear] = useState<number>(selectedYear);
  useEffect(() => {
    if (editingBook) {
      setFormData(editingBook);
      setTargetYear(editingBook.year || selectedYear);
      setOpen(true);
    }
  }, [editingBook, selectedYear]);

  const closeForm = () => {
    setOpen(false);
    if (editingBook) {
      setFormData(initialFormData);
      onEditEnd();
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title.trim() || !formData.author.trim()) return;
  
    if(editingBook) {
      onBookUpdate(editingBook.id, { ...formData, year: targetYear });
    } else {
      onAddBook(formData, targetYear);
    }

    setFormData(initialFormData);
    setTargetYear(selectedYear);
    closeForm();
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      closeForm();
      return;
    }
    setOpen(true);
    setTargetYear(selectedYear);
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogTrigger asChild>
        <Button className={cn('gap-2 gradient-warm text-primary-foreground shadow-book hover:shadow-hover transition-all duration-300', triggerClassName)}>
          <Plus className="w-5 h-5" />
          {label}
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-md max-h-[80vh] md:max-h-[90vh] overflow-y-auto scrollbar-none">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 font-display text-xl">
            <BookOpen className="w-5 h-5 text-primary" />
            {editingBook ? 'Edit Book' : 'Add a New Book'}
          </DialogTitle>
        </DialogHeader>
        <div>
          <Label htmlFor="year">Year</Label>
          <Select value={targetYear.toString()} onValueChange={(value) => setTargetYear(Number(value))}>
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {availableYears.map((year) => (
                <SelectItem key={year} value={year.toString()}>
                  {year}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4 mt-4">
          <div className="space-y-2">
            <Label htmlFor="title">Title *</Label>
            <Input
              id="title"
              name="title"
              placeholder="The Great Gatsby"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="author">Author *</Label>
            <Input
              id="author"
              name="author"
              placeholder="F. Scott Fitzgerald"
              value={formData.author}
              onChange={handleChange}
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="imageUrl">Cover Image URL</Label>
            <Input
              id="imageUrl"
              name="imageUrl"
              type="url"
              placeholder="https://example.com/cover.jpg"
              value={formData.imageUrl}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="whereRead">Where did you read it?</Label>
            <Input
              id="whereRead"
              name="whereRead"
              placeholder="Coffee shop, Beach, Home..."
              value={formData.whereRead}
              onChange={handleChange}
            />
          </div>

          <div className="space-y-2">
            <Label>Your Rating</Label>
            <StarRating
              rating={formData.rating}
              onRatingChange={(rating) =>
                setFormData((prev) => ({ ...prev, rating }))
              }
              size="lg"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="review">Your Review</Label>
            <Textarea
              id="review"
              name="review"
              placeholder="What did you think of this book?"
              value={formData.review}
              onChange={handleChange}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              onClick={closeForm}
            >
              Cancel
            </Button>
            <Button type="submit" className="flex-1 gradient-warm text-primary-foreground">
              {editingBook ? 'Update Book' : 'Add Book'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
