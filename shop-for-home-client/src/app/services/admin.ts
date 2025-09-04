import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../model/user-model';
// import { Product } from '../models/product.model'; 

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:5201/api/Admin';

  constructor(private http: HttpClient) { }

  // --- User Methods ---
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }

  // // --- Product Methods ---
  // getProducts(): Observable<Product[]> {
  //   return this.http.get<Product[]>(`${this.apiUrl}/products`);
  // }

  // deleteProduct(id: number): Observable<any> {
  //   return this.http.delete(`${this.apiUrl}/products/${id}`);
  // }
}

