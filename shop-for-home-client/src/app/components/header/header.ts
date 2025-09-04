import { Component, OnInit } from '@angular/core';
import { AuthService } from '../../services/auth';
import { CartService } from '../../services/cart';
import { Observable } from 'rxjs';
import { Router, RouterModule } from '@angular/router'; // Import RouterModule for routerLink
import { AsyncPipe, CommonModule } from '@angular/common';

@Component({
  selector: 'app-header',
  templateUrl: './header.html',
  styleUrl: './header.css',
  imports: [CommonModule, AsyncPipe, RouterModule] // Add RouterModule to imports
})
export class HeaderComponent implements OnInit {
  cartItemCount$: Observable<number>;

  constructor(
    private authService: AuthService, 
    private cartService: CartService,
    private router: Router
  ) {
    // We get the observable for the cart item count from the service
    this.cartItemCount$ = this.cartService.cartItemCount$;
  }

  ngOnInit(): void {
    // If the user is logged in on initial load, fetch the cart count.
    if (this.isLoggedIn) {
      this.cartService.updateCartCount();
    }
  }

  // Use a getter to check the current login state from the service.
  // This is reactive and works well with *ngIf in the template.
  get isLoggedIn(): boolean {
    return this.authService.isLoggedIn();
  }

  onLogout(): void {
    this.authService.logout();
    // After logging out, navigate to the login page
    this.router.navigate(['/login']);
  }
}
