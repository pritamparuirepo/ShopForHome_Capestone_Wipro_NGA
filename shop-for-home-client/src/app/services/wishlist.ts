import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WishlistService {
  private apiUrl = 'http://localhost:5201/api/Wishlist';
  private wishlistItemsSubject = new BehaviorSubject<any[]>([]);
  wishlistItems$: Observable<any[]> = this.wishlistItemsSubject.asObservable();

  constructor(private http: HttpClient) { }

  getWishlist(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      tap(items => this.wishlistItemsSubject.next(items))
    );
  }

  addToWishlist(productId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/${productId}`, {}).pipe(
      tap(() => this.getWishlist().subscribe())
    );
  }

  removeFromWishlist(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => this.getWishlist().subscribe())
    );
  }

  isProductInWishlist(productId: number): boolean {
    return !!this.wishlistItemsSubject.value.find(item => item.productId === productId);
  }
}
