import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { User } from '../model/user-model';
import { CatagoryModel } from '../model/catagory-model';
import { ProductModel } from '../model/product-model';
import { SalesReport } from '../model/sale-model';
import { StockLevel } from '../model/stock-model';
import { Coupon } from '../model/coupon';

@Injectable({
  providedIn: 'root'
})
export class AdminService {
  private apiUrl = 'http://localhost:5201/api/Admin';
  private reportsApiUrl = 'http://localhost:5201/api/SalesReports';
  private stockApiUrl = 'http://localhost:5201/api/StockManagement';

  constructor(private http: HttpClient) { }

  // --- User Management ---
  getUsers(): Observable<User[]> {
    return this.http.get<User[]>(`${this.apiUrl}/users`);
  }

  getUserById(id: string): Observable<User> {
    return this.http.get<User>(`${this.apiUrl}/users/${id}`);
  }

  createUser(user: User): Observable<User> {
    return this.http.post<User>(`${this.apiUrl}/users`, user);
  }

  updateUser(id: string, user: User): Observable<User> {
    return this.http.put<User>(`${this.apiUrl}/users/${id}`, user);
  }

  deleteUser(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/users/${id}`);
  }

  // --- Product Management ---
  getProducts(): Observable<ProductModel[]> {
    return this.http.get<ProductModel[]>(`${this.apiUrl}/products`);
  }

  getProductById(id: number): Observable<ProductModel> {
    return this.http.get<ProductModel>(`${this.apiUrl}/products/${id}`);
  }

  createProduct(productData: FormData): Observable<ProductModel> {
    // HttpClient correctly sets multipart/form-data header for FormData
    return this.http.post<ProductModel>(`${this.apiUrl}/products`, productData);
  }

  updateProduct(id: number, productData: FormData): Observable<any> {
    return this.http.put(`${this.apiUrl}/products/${id}`, productData);
  }
  
  deleteProduct(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/products/${id}`);
  }

  getCategories(): Observable<CatagoryModel[]> {
    return this.http.get<CatagoryModel[]>(`${this.apiUrl}/categories`);
  }
  
  uploadProductsCsv(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file, file.name);
    return this.http.post(`${this.apiUrl}/products/upload-csv`, formData);
  }

  // --- Sales Reports ---
  getSalesReport(startDate: string, endDate: string): Observable<SalesReport> {
    let params = new HttpParams()
      .set('startDate', startDate)
      .set('endDate', endDate);
    return this.http.get<SalesReport>(this.reportsApiUrl, { params });
  }

  // --- Stock Management ---
  getStockLevels(): Observable<StockLevel[]> {
    return this.http.get<StockLevel[]>(this.stockApiUrl);
  }

  getLowStockProducts(): Observable<StockLevel[]> {
    return this.http.get<StockLevel[]>(`${this.stockApiUrl}/low-stock`);
  }

  // --- Coupon Management ---
  getCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(`${this.apiUrl}/coupons`);
  }

  createCoupon(coupon: Coupon): Observable<Coupon> {
    return this.http.post<Coupon>(`${this.apiUrl}/coupons`, coupon);
  }

  assignCoupon(userId: string, couponId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/coupons/assign`, { userId, couponId });
  }
}

