import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Coupon } from '../model/coupon';

@Injectable({
  providedIn: 'root'
})
export class CouponUser {
  private apiUrl = 'http://localhost:5201/api/Coupons';

  constructor(private http: HttpClient) { }

  getMyCoupons(): Observable<Coupon[]> {
    return this.http.get<Coupon[]>(`${this.apiUrl}/my-coupons`);
  }
}

