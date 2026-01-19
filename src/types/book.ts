export interface Book {
  id: string;
  title: string;
  author: string;
  imageUrl: string;
  whereRead: string;
  review: string;
  rating: number;
  year: number;
  dateAdded: string;
}

export interface BookFormData {
  title: string;
  author: string;
  imageUrl: string;
  whereRead: string;
  review: string;
  rating: number;
}
