import { CatagoryModel } from './catagory-model';

export interface ProductModel {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: number; // The ID is still useful
  category: CatagoryModel; // <-- This is the corrected property type
}
