import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'http://localhost:5201/api/Cart';

  // 1. Use a BehaviorSubject to hold and broadcast the current item count.
  // It starts with an initial value of 0.
  private cartItemCount = new BehaviorSubject<number>(0);
  
  // 2. Expose the BehaviorSubject as an observable. This is the 'cartItemCount$'
  // property that your header component needs.
  public cartItemCount$ = this.cartItemCount.asObservable();

  constructor(private http: HttpClient) { }
  
  // 3. This is the 'updateCartCount' method that your header component needs.
  // It fetches the cart items and updates the BehaviorSubject with the new count.
  updateCartCount(): void {
    this.http.get<any[]>(this.apiUrl).subscribe(items => {
      // The .next() method broadcasts the new value to all subscribers (like the header).
      this.cartItemCount.next(items ? items.length : 0);
    });
  }

  // --- Methods below are enhanced to automatically update the count ---

  getCartItems(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      tap(items => {
        // When cart items are fetched, automatically update the count.
        this.cartItemCount.next(items ? items.length : 0);
      })
    );
  }

  addToCart(productId: number, quantity: number): Observable<any> {
    const cartItem = { productId, quantity };
    return this.http.post(this.apiUrl, cartItem).pipe(
      tap(() => {
        // After adding an item, update the count.
        this.updateCartCount();
      })
    );
  }
  
  removeFromCart(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => {
        // After removing an item, update the count.
        this.updateCartCount();
      })
    );
  }

  updateCartQuantity(productId: number, quantity: number): Observable<any> {
    const cartItem = { productId, quantity };
    return this.http.put(this.apiUrl, cartItem).pipe(
      tap(() => {
        // After updating an item, update the count.
        this.updateCartCount();
      })
    );
  }
}

