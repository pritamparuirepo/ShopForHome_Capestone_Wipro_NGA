import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { CartService } from '../../services/cart';
import { Observable, tap } from 'rxjs';
import { RouterLink } from '@angular/router';
import { OrderService } from '../../services/order';

@Component({
  selector: 'app-cart-detail',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {
  cartItems$: Observable<any[]>;
  cartTotal = 0;

  constructor(
    private cartService: CartService,
    private orderService: OrderService
  ) {
    this.cartItems$ = this.cartService.getCartItems().pipe(
      tap(items => this.calculateTotal(items))
    );
  }

  ngOnInit(): void {}

  increaseQuantity(item: any): void {
    const newQuantity = item.quantity + 1;
    this.cartService.updateCartQuantity(item.productId, newQuantity).subscribe({
      next: () => this.refreshCart(),
      error: (err) => console.error('Failed to update quantity', err),
    });
  }

  decreaseQuantity(item: any): void {
    const newQuantity = item.quantity - 1;
    if (newQuantity > 0) {
      this.cartService.updateCartQuantity(item.productId, newQuantity).subscribe({
        next: () => this.refreshCart(),
        error: (err) => console.error('Failed to update quantity', err),
      });
    } else {
      this.removeFromCart(item.productId);
    }
  }

  removeFromCart(productId: number): void {
    this.cartService.removeFromCart(productId).subscribe({
      next: () => this.refreshCart(),
      error: (err) => console.error('Failed to remove item', err),
    });
  }

  private calculateTotal(items: any[]): void {
    this.cartTotal = items.reduce((acc, item) => acc + (item.product.price * item.quantity), 0);
  }

  private refreshCart(): void {
    this.cartItems$ = this.cartService.getCartItems().pipe(
      tap(items => this.calculateTotal(items))
    );
  }

  proceedToCheckout(): void {
    this.orderService.createOrder().subscribe({
      next: (response) => {
        alert(`Order ${response.orderId} created successfully!`);
        this.cartService.clearCart().subscribe();
      },
      error: (err) => {
        console.error('Checkout failed', err);
        alert('Checkout failed. Please try again.');
      }
    });
  }
}
