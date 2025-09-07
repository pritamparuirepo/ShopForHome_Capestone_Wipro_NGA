import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { WishlistService , WishlistItem } from '../../services/wishlist';
import { CartService } from '../../services/cart';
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
    this.wishlist$ = this.wishlistService.wishlist$;
  }

  ngOnInit(): void {
    this.wishlistService.loadWishlist().subscribe();
  }

  removeFromWishlist(productId: number): void {
    this.wishlistService.removeFromWishlist(productId).subscribe();
  }
  resolveImageUrl(imageUrl: string): string {
    if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
      // If it's already a full web URL, return it as is.
      return imageUrl;
    }
    // Otherwise, prepend the backend server's address.
    return `http://localhost:5201${imageUrl}`;
  }


  moveToCart(productId: number): void {
    this.cartService.addToCart(productId, 1).subscribe(() => {
      // After successfully adding to cart, remove it from the wishlist
      this.removeFromWishlist(productId); 
    });
  }
}

