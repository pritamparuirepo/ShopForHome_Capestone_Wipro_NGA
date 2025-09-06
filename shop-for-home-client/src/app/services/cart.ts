import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs';
import { ProductModel } from '../model/product-model'; // Ensure this path is correct

// --- START: FIX ---
// We define and EXPORT the CartItem interface here. This makes it available
// for any other file in your application to import and use.
export interface CartItem {
  id: number;
  productId: number;
  quantity: number;
  userId: string;
  product: ProductModel; // This creates the nested product object
}
// --- END: FIX ---

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private apiUrl = 'http://localhost:5201/api/Cart';

  // Use a BehaviorSubject for the item count to provide live updates to the header
  private cartItemCount = new BehaviorSubject<number>(0);
  public cartItemCount$ = this.cartItemCount.asObservable();

  constructor(private http: HttpClient) { }

  // Fetches the full list of items for the cart page
  getCartItems(): Observable<CartItem[]> {
    return this.http.get<CartItem[]>(this.apiUrl).pipe(
      tap(items => {
        // Automatically update the count whenever the full cart is fetched
        this.cartItemCount.next(items ? items.length : 0);
      })
    );
  }

  // A simple fetch just to update the count for the header
  updateCartCount(): void {
    this.http.get<CartItem[]>(this.apiUrl).subscribe(items => {
      this.cartItemCount.next(items ? items.length : 0);
    });
  }

  addToCart(productId: number, quantity: number): Observable<any> {
    return this.http.post(this.apiUrl, { productId, quantity }).pipe(
      tap(() => {
        // After adding an item, refresh the count
        this.updateCartCount();
      })
    );
  }

  updateCartQuantity(productId: number, quantity: number): Observable<any> {
    return this.http.put(this.apiUrl, { productId, quantity }).pipe(
      tap(() => {
        // After updating quantity, no need to refresh the count as it doesn't change
      })
    );
  }

  removeFromCart(productId: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${productId}`).pipe(
      tap(() => {
        // After removing an item, refresh the count
        this.updateCartCount();
      })
    );
  }

  // A helper method for the cart component's template to calculate totals
  getCartSubtotal(items: CartItem[]): number {
    if (!items) {
      return 0;
    }
    return items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  }
}

