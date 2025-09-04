import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, BehaviorSubject, tap } from 'rxjs'; // <-- Import tap
import { Router } from '@angular/router';
import { jwtDecode } from 'jwt-decode';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:5201/api/accounts'; // Corrected API path
  private loggedInSubject = new BehaviorSubject<boolean>(false);
  private adminSubject = new BehaviorSubject<boolean>(false);

  isLoggedIn$ = this.loggedInSubject.asObservable();
  isAdmin$ = this.adminSubject.asObservable();

  constructor(private http: HttpClient, private router: Router) {
    this.checkInitialAuth();
  }

  private checkInitialAuth(): void {
    const token = localStorage.getItem('authToken');
    if (token) {
      this.updateAuthStatus(token);
    }
  }
  
  // --- START: THE CRITICAL FIX IS HERE ---
  login(credentials: any): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        // This code runs ONLY on a successful login
        if (response && response.token) {
          this.saveToken(response.token);
          
          // After saving the token, navigate based on role
          if (this.isAdmin()) {
            this.router.navigate(['/admin']);
          } else {
            this.router.navigate(['/products']);
          }
        }
      })
    );
  }
  // --- END: THE CRITICAL FIX IS HERE ---

  register(user: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/register`, user);
  }

  saveToken(token: string): void {
    localStorage.setItem('authToken', token);
    this.updateAuthStatus(token);
  }
  
  private updateAuthStatus(token: string): void {
    const decodedToken: any = jwtDecode(token);
    const userRole = decodedToken['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
    const isAdmin = userRole === 'Admin' || (Array.isArray(userRole) && userRole.includes('Admin'));

    this.loggedInSubject.next(true);
    this.adminSubject.next(isAdmin);
  }

  getToken(): string | null {
    return localStorage.getItem('authToken');
  }

  isLoggedIn(): boolean {
    return this.loggedInSubject.value;
  }

  isAdmin(): boolean {
    return this.adminSubject.value;
  }

  logout(): void {
    localStorage.removeItem('authToken');
    this.loggedInSubject.next(false);
    this.adminSubject.next(false);
    this.router.navigate(['/login']);
  }
}

