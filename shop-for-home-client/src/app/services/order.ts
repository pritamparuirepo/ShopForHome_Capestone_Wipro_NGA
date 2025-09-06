import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:5201/api/Orders';

  constructor(private http: HttpClient) { }

  /**
   * Creates a new order from the user's current cart.
   * Now accepts an optional coupon code to be sent to the backend.
   * @param couponCode The coupon code to apply to the order.
   */
  createOrder(couponCode?: string): Observable<{ orderId: number }> {
    // The body will now contain the coupon code if one is provided.
    const body = { couponCode: couponCode };
    return this.http.post<{ orderId: number }>(this.apiUrl, body);
  }
}

