import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';

// DTO for a wishlist item, assuming the API returns this structure
export interface WishlistItem {
  productId: number;
  product: any;
}

@Injectable({ providedIn: 'root' })
export class WishlistService {
  private wishlistItemsSubject = new BehaviorSubject<WishlistItem[]>([]);
  public wishlist$ = this.wishlistItemsSubject.asObservable();

  private apiUrl = 'http://localhost:5201/api/Wishlist';
  private http = inject(HttpClient);

  // Fetches all wishlist items for the current user from the API
  loadWishlist(): Observable<WishlistItem[]> {
    return this.http.get<WishlistItem[]>(this.apiUrl).pipe(
      tap(items => this.wishlistItemsSubject.next(items)),
      catchError(error => {
        console.error('Failed to load wishlist items', error);
        this.wishlistItemsSubject.next([]); // Set to empty array on error
        return throwError(() => new Error('Could not load wishlist.'));
      })
    );
  }

  // Adds a product to the wishlist
  addToWishlist(productId: number): Observable<any> {
    return this.http.post(this.apiUrl, { productId }).pipe(
      tap(() => this.loadWishlist().subscribe()), // Refresh the list after adding
      catchError(error => {
        console.error('Failed to add to wishlist', error);
        return throwError(() => new Error('Could not add to wishlist.'));
      })
    );
  }

  // Removes a product from the wishlist by its ID
  removeFromWishlist(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => this.loadWishlist().subscribe()), // Refresh the list after removing
      catchError(error => {
        console.error('Failed to remove from wishlist', error);
        return throwError(() => new Error('Could not remove from wishlist.'));
      })
    );
  }

  // Checks if a product is already in the wishlist
  isProductInWishlist(productId: number): boolean {
    const currentItems = this.wishlistItemsSubject.getValue();
    return currentItems.some(item => item.productId === productId);
  }
}
