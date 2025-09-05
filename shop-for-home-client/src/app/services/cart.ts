import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap, catchError, throwError } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class CartService {
  private cartItemsSubject = new BehaviorSubject<any[]>([]);
  private cartItemCountSubject = new BehaviorSubject<number>(0);

  cartItems$ = this.cartItemsSubject.asObservable();
  cartItemCount$ = this.cartItemCountSubject.asObservable();

  private apiUrl = 'http://localhost:5201/api/Cart';
  private http = inject(HttpClient);

  getCartItems(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl).pipe(
      tap(items => {
        this.cartItemsSubject.next(items);
        this.cartItemCountSubject.next(items.length);
      }),
      catchError(error => {
        console.error('Failed to load cart items', error);
        return throwError(() => new Error(error));
      })
    );
  }

  addToCart(productId: number, quantity: number): Observable<any> {
    const cartItem = { productId, quantity };
    return this.http.post(this.apiUrl, cartItem).pipe(
      tap(() => this.getCartItems().subscribe())
    );
  }

  removeFromCart(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => this.getCartItems().subscribe())
    );
  }

  updateCartQuantity(productId: number, quantity: number): Observable<any> {
    const cartItem = { productId, quantity };
    return this.http.put(`${this.apiUrl}`, cartItem).pipe(
      tap(() => this.getCartItems().subscribe())
    );
  }

  clearCart(): Observable<any> {
    return this.http.delete(this.apiUrl);
  }
}
