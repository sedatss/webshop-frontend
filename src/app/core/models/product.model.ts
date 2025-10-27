import {Category} from './category.model';

export interface Product {
  productId: number;
  name: string;
  price: number;
  description: string;
  stockAmount: number;
  imageUrl: string;
  category: Category | null;
}
