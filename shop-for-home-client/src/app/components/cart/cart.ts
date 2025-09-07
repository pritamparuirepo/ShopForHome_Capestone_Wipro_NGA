import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { Observable, EMPTY, take } from 'rxjs';
import { CartService , CartItem } from '../../services/cart';
import { OrderService } from '../../services/order';
import { CouponUser } from '../../services/coupon-user';
import { Coupon } from '../../model/coupon';

@Component({
  selector: 'app-cart',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, RouterLink, FormsModule],
  templateUrl: './cart.html',
  styleUrls: ['./cart.css']
})
export class CartComponent implements OnInit {
  cartItems$: Observable<CartItem[]> = EMPTY;
  availableCoupons$: Observable<Coupon[]> = EMPTY;
  isProcessing = false;
  errorMessage = '';

  
  cartTotal = 0;
  
  couponCodeInput = '';
  appliedCoupon: Coupon | null = null;
  discount = 0;
  finalTotal = 0;
  couponErrorMessage = '';

  constructor(
    public cartService: CartService,
    private orderService: OrderService,
    private couponService: CouponUser,
    private router: Router
  ) { }

  ngOnInit(): void {
    this.refreshCart();
    this.refreshCoupons(); // Load coupons on initialization
  }

  private refreshCart(): void {
    this.cartItems$ = this.cartService.getCartItems();
    this.cartItems$.pipe(take(1)).subscribe(items => this.calculateTotals(items));
  }
  
  // --- New dedicated method to refresh coupons ---
  private refreshCoupons(): void {
    this.availableCoupons$ = this.couponService.getMyCoupons();
  }
  // -- New dedicated method ---
  
  private calculateTotals(items: CartItem[]): void {
      this.cartTotal = this.cartService.getCartSubtotal(items);
      if (this.appliedCoupon) {
          this.discount = this.appliedCoupon.discountAmount;
          this.finalTotal = Math.max(0, this.cartTotal - this.discount);
      } else {
          this.discount = 0;
          this.finalTotal = this.cartTotal;
      }
  }

  increaseQuantity(item: CartItem): void {
    const newQuantity = item.quantity + 1;
    this.cartService.updateCartQuantity(item.productId, newQuantity).subscribe({
      next: () => this.refreshCart()
    });
  }

  decreaseQuantity(item: CartItem): void {
    const newQuantity = item.quantity - 1;
    if (newQuantity > 0) {
      this.cartService.updateCartQuantity(item.productId, newQuantity).subscribe({
        next: () => this.refreshCart()
      });
    } else {
      this.removeFromCart(item.productId);
    }
  }

  removeFromCart(productId: number): void {
    this.cartService.removeFromCart(productId).subscribe({
      next: () => this.refreshCart()
    });
  }

  applyCoupon(): void {
    this.couponErrorMessage = '';
    this.availableCoupons$.pipe(take(1)).subscribe(coupons => {
        const foundCoupon = coupons.find(c => c.code.toLowerCase() === this.couponCodeInput.toLowerCase());
        if (foundCoupon) {
            this.appliedCoupon = foundCoupon;
            this.cartItems$.pipe(take(1)).subscribe(items => this.calculateTotals(items));
        } else {
            this.couponErrorMessage = 'Invalid or unavailable coupon code.';
            this.appliedCoupon = null;
            this.cartItems$.pipe(take(1)).subscribe(items => this.calculateTotals(items));
        }
    });
  }

  resolveImageUrl(imageUrl: string): string {
    if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
      // If it's already a full web URL, return it as is.
      return imageUrl;
    }
    // Otherwise, prepend the backend server's address.
    return `http://localhost:5201${imageUrl}`;
  }
  proceedToCheckout(): void {
    this.isProcessing = true;
    this.errorMessage = '';
    const couponCode = this.appliedCoupon ? this.appliedCoupon.code : undefined;

    this.orderService.createOrder(couponCode).subscribe({
      next: (response) => {
        this.isProcessing = false;
        this.refreshCart();
        this.refreshCoupons(); // <-- This ensures the used coupon disappears
        this.router.navigate(['/order-success', response.orderId]);
      },
      error: (err) => {
        this.isProcessing = false;
        this.errorMessage = err.error?.message || 'Checkout failed.';
        this.appliedCoupon = null;
        this.cartItems$.pipe(take(1)).subscribe(items => this.calculateTotals(items));
      }
    });
  }
}

