import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product';
import { CartService } from '../../services/cart';
import { WishlistService } from '../../services/wishlist';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, FormsModule], 
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.css']
})
export class ProductListComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  isLoading = true;
  selectedCategoryId: number | null = null;
  showFilterModal = false;
  
  filter: any = {
    searchTerm: '',
    minPrice: undefined as number | undefined,
    maxPrice: undefined as number | undefined,
    minRating: undefined as number | undefined,
    categoryId: undefined as number | undefined
  };

  constructor(
    private productService: ProductService,
    private cartService: CartService,
    private wishlistService: WishlistService
  ) {}

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
    // Load wishlist on initialization to show correct heart icons
    this.wishlistService.loadWishlist().subscribe();
  }

  loadProducts(filters: any = {}): void {
    this.isLoading = true;
    this.productService.getProducts(filters).subscribe({
      next: (data) => {
        this.products = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Failed to load products', err);
        this.isLoading = false;
        this.products = [];
      }
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe({
      next: (data) => this.categories = data,
      error: (err) => console.error('Failed to load categories', err)
    });
  }

  toggleFilterModal(): void {
    this.showFilterModal = !this.showFilterModal;
  }

  applyFilters(): void {
    this.loadProducts(this.filter);
    this.showFilterModal = false;
  }

  resetFilters(): void {
    this.filter = {
      searchTerm: '',
      minPrice: undefined,
      maxPrice: undefined,
      minRating: undefined,
      categoryId: undefined,
    };
    this.loadProducts();
    this.showFilterModal = false;
  }
  
  // Method to check if a product is in the wishlist
  isProductInWishlist(productId: number): boolean {
    return this.wishlistService.isProductInWishlist(productId);
  }

  // Method to add or remove a product from the wishlist
  toggleWishlist(productId: number): void {
    this.wishlistService.addToWishlist(productId).subscribe({
      next: () => console.log('Wishlist updated!'),
      error: (err) => console.error('Failed to update wishlist', err)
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

  addToCart(product: any): void {
    this.cartService.addToCart(product.id, 1).subscribe({
      next: () => {
        console.log(`${product.name} has been added to your cart!`);
      },
      error: (err) => {
        console.error('Failed to add to cart', err);
      }
    });
  }
}
