import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { ProductModel } from '../model/product-model';

export interface WishlistItem {
  id: number;
  productId: number;
  product: ProductModel;
}

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private apiUrl = 'http://localhost:5201/api/Wishlist';
  private wishlistSubject = new BehaviorSubject<WishlistItem[]>([]);
  wishlist$ = this.wishlistSubject.asObservable();

  constructor(private http: HttpClient) { }

  loadWishlist(): Observable<WishlistItem[]> {
    return this.http.get<WishlistItem[]>(this.apiUrl).pipe(
      tap(items => this.wishlistSubject.next(items))
    );
  }

  addToWishlist(productId: number): Observable<any> {
    return this.http.post(this.apiUrl, { productId }).pipe(
      tap(() => this.loadWishlist().subscribe())
    );
  }

  removeFromWishlist(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => this.loadWishlist().subscribe())
    );
  }
  
  isProductInWishlist(productId: number): boolean {
    return this.wishlistSubject.value.some(item => item.productId === productId);
  }
}

