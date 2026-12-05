export interface Book {
  id: number;
  title: string;
  author: string;
  genre: string;
  price: number;
  discount?: number;
  isbn: string;
  rating: string;
  pages: number;
  year?: number;
  description?: string;
  authorBio?: string;
  accent: string;
  tag?: string;
  coverId?: number;
}

export interface CatalogBook {
  title: string;
  author: string;
  isbn: string;
  coverId: number;
  year?: number;
  genre: string;
  description?: string;
  authorBio?: string;
}

export interface CartItem {
  id: number;
  quantity: number;
}
export type ReadingStatus = 'Por leer' | 'Leyendo' | 'Leído';
export type CatalogMode = 'all' | 'favorites' | 'library';
export interface ReadingItem {
  id: number;
  status: ReadingStatus;
}
export interface Verse {
  text: string;
  reference: string;
}
