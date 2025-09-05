import { CatagoryModel } from './catagory-model';

export interface ProductModel {
  id: number;
  name: string;
  description: string;
  price: number;
  imageUrl: string;
  categoryId: number; 
  category: CatagoryModel; 
  stockQuantity: number;
}
