import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { CartService } from '../../services/cart'; // Adjust path if necessary
import { Observable } from 'rxjs';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink], // Add RouterLink for navigation
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {
  cartItems$: Observable<any[]>;
  cartTotal = 0;

  constructor(private cartService: CartService) {
    // Get the observable for cart items from the service
    this.cartItems$ = this.cartService.getCartItems();
  }

  ngOnInit(): void {
    // Subscribe to cart items to calculate the total price
    this.cartItems$.subscribe(items => {
      this.calculateTotal(items);
    });
  }

  // --- NEW: Method to increase quantity ---
  increaseQuantity(item: any): void {
    const newQuantity = item.quantity + 1;
    this.cartService.updateCartQuantity(item.productId, newQuantity).subscribe({
      next: () => console.log('Quantity increased'),
      error: (err) => console.error('Failed to update quantity', err),
      complete: () => this.refreshCart() // Refresh cart data after update
    });
  }

  // --- NEW: Method to decrease quantity ---
  decreaseQuantity(item: any): void {
    const newQuantity = item.quantity - 1;
    if (newQuantity > 0) {
      this.cartService.updateCartQuantity(item.productId, newQuantity).subscribe({
        next: () => console.log('Quantity decreased'),
        error: (err) => console.error('Failed to update quantity', err),
        complete: () => this.refreshCart()
      });
    } else {
      // If quantity becomes 0, remove the item
      this.removeFromCart(item.productId);
    }
  }

  // Method to remove an item completely
  removeFromCart(productId: number): void {
    this.cartService.removeFromCart(productId).subscribe({
      next: () => console.log('Item removed from cart'),
      error: (err) => console.error('Failed to remove item', err),
      complete: () => this.refreshCart()
    });
  }

  // Recalculates the total price of all items in the cart
  private calculateTotal(items: any[]): void {
    this.cartTotal = items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  }

  // Helper method to re-fetch cart items and update the view
  private refreshCart(): void {
    this.cartItems$ = this.cartService.getCartItems();
    this.cartItems$.subscribe(items => this.calculateTotal(items));
  }
}

