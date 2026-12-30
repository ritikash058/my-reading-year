import { useEffect, useState } from 'react';
import { Book, BookFormData } from '@/types/book';
import { cn } from '@/lib/utils';
import { StarRating } from './StarRating';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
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
import { Plus } from 'lucide-react';
import { spineTone } from '@/lib/spineTone';
import { TapedCover } from './TapedCover';
import '@/styles/open-book.css';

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

  // The preview waits for a pause in typing, or it would request every half-written link.
  const [previewUrl, setPreviewUrl] = useState('');
  useEffect(() => {
    const url = formData.imageUrl ?? '';
    const isTyped = url !== '' && url !== editingBook?.imageUrl;
    const timer = setTimeout(() => setPreviewUrl(url), isTyped ? 600 : 0);
    return () => clearTimeout(timer);
  }, [formData.imageUrl, editingBook]);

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
      await onAddBook(formData, targetYear);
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
      <DialogContent
        aria-describedby={undefined}
        onOpenAutoFocus={(e) => {
          // By default the title is focused and selected, so one stray key while editing would erase it.
          e.preventDefault();
          const dialog = e.currentTarget as HTMLElement;
          (editingBook ? dialog : dialog.querySelector<HTMLElement>('#title')).focus();
        }}
        className="open-book-dialog max-w-4xl w-[calc(100%-1.5rem)] p-0 gap-0 border-0">
        <form onSubmit={handleSubmit} className={`open-book ${editingBook ? spineTone(editingBook) : 'spine-tone-0'}`}>
          {/* A live preview; every field is on the right page, which is all a phone shows. */}
          <div className="book-leaf" aria-hidden="true">
            <div className="leaf-page paper">
              <TapedCover book={{ imageUrl: previewUrl, title: formData.title || 'Your next book', author: formData.author || 'Its author' }} />
              <p className="read-stamp"><span>Read in</span>{targetYear}</p>
            </div>
            <div className="leaf-cover">
              <span className="font-display">{editingBook ? editingBook.title : 'A new chapter'}</span>
              <span>{editingBook ? editingBook.author : 'Year in Pages'}</span>
            </div>
          </div>

          <div className="journal-page paper">
            <span className="book-ribbon" aria-hidden="true" />
            <div className="journal-scroll">
              <div className="journal-lines">
                <DialogTitle className="journal-title">{editingBook ? 'Edit Book' : 'Add a New Book'}</DialogTitle>

                <div className="journal-field">
                  <label htmlFor="title">Title *</label>
                  <input id="title" name="title" placeholder="The Great Gatsby" value={formData.title} onChange={handleChange} required />
                </div>
                <div className="journal-field">
                  <label htmlFor="author">Author *</label>
                  <input id="author" name="author" placeholder="F. Scott Fitzgerald" value={formData.author} onChange={handleChange} required />
                </div>
                <div className="journal-field">
                  <label htmlFor="year">Year</label>
                  <Select value={targetYear.toString()} onValueChange={(value) => setTargetYear(Number(value))}>
                    <SelectTrigger id="year" className="journal-select">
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
                <div className="journal-field">
                  <span className="journal-label">Your rating</span>
                  <div className="journal-row">
                    <StarRating rating={formData.rating} onRatingChange={(rating) => setFormData((prev) => ({ ...prev, rating }))} size="lg" />
                  </div>
                </div>
                <div className="journal-field">
                  <label htmlFor="whereRead">Where did you read it?</label>
                  <input id="whereRead" name="whereRead" placeholder="Coffee shop, beach, home..." value={formData.whereRead ?? ''} onChange={handleChange} />
                </div>
                <div className="journal-field">
                  <label htmlFor="imageUrl">Cover picture link</label>
                  <input id="imageUrl" name="imageUrl" type="url" placeholder="https://example.com/cover.jpg" value={formData.imageUrl ?? ''} onChange={handleChange} />
                </div>
                <div className="journal-field">
                  <label htmlFor="review">Your review</label>
                  <textarea id="review" name="review" rows={4} placeholder="What did you think of this book?" value={formData.review ?? ''} onChange={handleChange} />
                </div>
              </div>
            </div>
            <div className="journal-footer">
              <button type="button" className="journal-cancel" onClick={closeForm}>Cancel</button>
              <button type="submit" className="journal-edit">{editingBook ? 'Update Book' : 'Add Book'}</button>
            </div>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
