import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  private apiUrl = 'http://localhost:5201/api/Orders';
  private http = inject(HttpClient);

  constructor() { }

  /**
   * Creates a new order from the user's current cart.
   * The backend handles all the logic of moving cart items to an order.
   */
  createOrder(): Observable<{ orderId: number }> {
    // The request body is empty because the backend identifies the user
    // via the JWT token and fetches their cart from the database.
    return this.http.post<{ orderId: number }>(this.apiUrl, {});
  }
}
