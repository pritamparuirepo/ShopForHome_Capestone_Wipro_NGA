import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; // Needed for the filter modal's ngModel
import { CartService } from '../../services/cart';// Adjust path if necessary
// You'll also need a service to get products, which I'll call ProductService
import { ProductService } from '../../services/product'; 

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, FormsModule], // Import FormsModule
  templateUrl: './product-list.html',
  styleUrls: ['./product-list.css']
})
export class ProductListComponent implements OnInit {
  products: any[] = [];
  categories: any[] = [];
  isLoading = true;
  selectedCategoryId: number | null = null;
  showFilterModal = false;
  filter: any = {}; // Object to hold filter values

  // 1. Inject CartService and your ProductService
  constructor(
    private productService: ProductService,
    private cartService: CartService
  ) {}

  ngOnInit(): void {
    this.loadAllProducts();
    this.loadCategories();
  }

  // --- FIX IS HERE: The method that gets called by the button ---
  addToCart(product: any): void {
    if (product && product.id) {
      // 2. Call the addToCart method from the injected CartService
      this.cartService.addToCart(product.id, 1).subscribe({
        next: () => {
          console.log(`${product.name} added to cart!`);
          // Optionally, add a success notification/toast here
        },
        error: (err) => {
          console.error('Failed to add to cart', err);
          // Optionally, show an error notification
        }
      });
    }
  }

  // --- Placeholder methods based on your HTML ---
  loadAllProducts(): void {
    this.isLoading = true;
    this.selectedCategoryId = null;
    this.productService.getProducts(this.filter).subscribe(data => {
      this.products = data;
      this.isLoading = false;
    });
  }

  loadCategories(): void {
    this.productService.getCategories().subscribe(data => {
      this.categories = data;
    });
  }

  filterByCategory(categoryId: number): void {
    this.isLoading = true;
    this.selectedCategoryId = categoryId;
    this.productService.getProducts({ categoryId: categoryId }).subscribe(data => {
      this.products = data;
      this.isLoading = false;
    });
  }

  toggleFilterModal(): void {
    this.showFilterModal = !this.showFilterModal;
  }

  applyFilters(): void {
    this.loadAllProducts();
    this.toggleFilterModal(); // Close modal after applying
  }

  resetFilters(): void {
    this.filter = {};
    this.loadAllProducts();
    this.toggleFilterModal(); // Close modal after resetting
  }
}
