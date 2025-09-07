import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { Observable } from 'rxjs';
import { Router, RouterModule } from '@angular/router'; 
import { AsyncPipe, CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css',
  imports: [CommonModule, AsyncPipe, RouterModule] 
})
export class HeaderComponent implements OnInit {
  cartItemCount$: Observable<number>;

  constructor(
    private authService: AuthService, 
    private cartService: CartService,
    private router: Router
  ) {
    
    this.cartItemCount$ = this.cartService.cartItemCount$;
  }

  ngOnInit(): void {
    
    if (this.isLoggedIn) {
      this.cartService.cartItemCount$;
    }
  }

  
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  onLogout(): void {
    this.authService.logout();
    
    this.router.navigate(['/login']);
  }
}
