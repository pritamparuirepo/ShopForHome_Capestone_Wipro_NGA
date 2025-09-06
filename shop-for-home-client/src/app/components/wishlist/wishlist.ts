import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { WishlistService, WishlistItem } from '../../services/wishlist';
import { CartService } from '../../services/cart'; // Assuming you have this service
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';
import { ProductModel } from '../../model/product-model';

@Component({
  selector: 'app-wishlist',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './wishlist.html',
  styleUrls: ['./wishlist.css']
})
export class WishlistComponent implements OnInit {
  wishlist$: Observable<WishlistItem[]>;
  
  constructor(
    private wishlistService: WishlistService,
    private cartService: CartService
  ) {
    // Subscribe to the public observable from the service
    this.wishlist$ = this.wishlistService.wishlist$;
  }

  ngOnInit(): void {
    // Initial load of the wishlist when the component is viewed
    this.wishlistService.loadWishlist().subscribe();
  }

  removeFromWishlist(productId: number): void {
    this.wishlistService.removeFromWishlist(productId).subscribe();
  }

  // Moves an item from the wishlist to the cart
  moveToCart(productId: number): void {
    this.cartService.addToCart(productId, 1).subscribe(() => {
      // After successfully adding to cart, remove it from the wishlist
      this.removeFromWishlist(productId); 
    });
  }
}

