export interface Book {
  id?: string;
  title: string;
  author: string;
  imageUrl: string;
  whereRead: string;
  review: string;
  rating: number;
  year: number;
}

export interface BookFormData {
  title: string;
  author: string;
  imageUrl: string;
  whereRead: string;
  review: string;
  rating: number;
}
