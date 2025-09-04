import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ProductService {
  private apiUrl = 'http://localhost:5201/api/Products';

  constructor(private http: HttpClient) { }

  /**
   * Fetches all products with optional filtering.
   * @param filters An object containing optional filter criteria.
   * @returns An Observable of the product array.
   */
  getProducts(filters?: { minPrice?: number; maxPrice?: number; minRating?: number; categoryId?: number; searchTerm?: string }): Observable<any[]> {
    let params = new HttpParams();
    if (filters) {
      if (filters.minPrice !== undefined) {
        params = params.set('minPrice', filters.minPrice.toString());
      }
      if (filters.maxPrice !== undefined) {
        params = params.set('maxPrice', filters.maxPrice.toString());
      }
      if (filters.minRating !== undefined) {
        params = params.set('minRating', filters.minRating.toString());
      }
      if (filters.categoryId !== undefined) {
        params = params.set('categoryId', filters.categoryId.toString());
      }
      if (filters.searchTerm !== undefined && filters.searchTerm.trim() !== '') {
        params = params.set('searchTerm', filters.searchTerm.trim());
      }
    }
    return this.http.get<any[]>(this.apiUrl, { params });
  }

  // Fetches all categories.
  getCategories(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/categories`);
  }

  // Fetches products for a specific category
  getProductsByCategory(categoryId: number): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/category/${categoryId}`);
  }
}
