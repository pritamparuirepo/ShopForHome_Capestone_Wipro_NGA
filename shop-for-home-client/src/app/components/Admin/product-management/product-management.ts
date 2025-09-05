import { Component, OnInit } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../../services/admin';
import { ProductModel } from '../../../model/product-model';
import { CatagoryModel } from '../../../model/catagory-model';

@Component({
  selector: 'app-product-management',
  standalone: true,
  imports: [CommonModule, CurrencyPipe, ReactiveFormsModule],
  templateUrl: './product-management.html',
  styleUrls: ['./product-management.css']
})
export class ProductManagementComponent implements OnInit {
  products: ProductModel[] = [];
  categories: CatagoryModel[] = [];
  isLoading = true;
  errorMessage = '';

  showProductModal = false;
  isEditMode = false;
  productForm: FormGroup;
  currentProductId: number | null = null;

  // --- START: State for Bulk Upload ---
  selectedFile: File | null = null;
  uploadMessage = '';
  isUploading = false;
  // --- END: State for Bulk Upload ---

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      imageUrl: [''],
      categoryId: [null, Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts(): void {
    this.isLoading = true;
    this.adminService.getProducts().subscribe({
      next: (data: ProductModel[]) => {
        this.products = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.handleError('Failed to load products.', err);
      }
    });
  }

  loadCategories(): void {
    this.adminService.getCategories().subscribe({
      next: (data: CatagoryModel[]) => {
        this.categories = data;
      },
      error: (err) => {
        this.handleError('Failed to load categories.', err);
      }
    });
  }

  // --- START: New Helper Method to fix the template error ---
  getCategoryName(categoryId: number): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : 'N/A';
  }
  // --- END: New Helper Method ---

  deleteProduct(productId: number): void {
    if (confirm('Are you sure you want to delete this product?')) {
      this.adminService.deleteProduct(productId).subscribe({
        next: () => this.loadProducts(),
        error: (err) => this.handleError('Failed to delete product.', err)
      });
    }
  }

  openProductModal(product?: ProductModel): void {
    this.productForm.reset();
    if (product) {
      this.isEditMode = true;
      this.currentProductId = product.id;
      this.productForm.patchValue(product);
    } else {
      this.isEditMode = false;
      this.currentProductId = null;
    }
    this.showProductModal = true;
  }

  closeProductModal(): void {
    this.showProductModal = false;
  }

  onProductFormSubmit(): void {
    if (this.productForm.invalid) {
      return;
    }

    const formData = this.productForm.value;

    if (this.isEditMode && this.currentProductId !== null) {
      this.adminService.updateProduct(this.currentProductId, formData).subscribe({
        next: () => {
          this.loadProducts();
          this.closeProductModal();
        },
        error: (err) => this.handleError('Failed to update product.', err)
      });
    } else {
      this.adminService.createProduct(formData).subscribe({
        next: () => {
          this.loadProducts();
          this.closeProductModal();
        },
        error: (err) => this.handleError('Failed to create product.', err)
      });
    }
  }
  
  // --- START: Methods for Bulk Upload ---
  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.uploadMessage = ''; // Clear previous messages
    }
  }

  onUpload(): void {
    if (!this.selectedFile) {
      this.uploadMessage = 'Please select a file to upload.';
      return;
    }

    this.isUploading = true;
    this.uploadMessage = '';

    this.adminService.uploadProductsCsv(this.selectedFile).subscribe({
      next: (response: any) => {
        this.isUploading = false;
        this.uploadMessage = response.message || 'Upload successful!';
        this.selectedFile = null; // Reset file input
        this.loadProducts(); // Refresh the product list
      },
      error: (err) => {
        this.isUploading = false;
        this.uploadMessage = 'Upload failed. Please check the file and try again.';
        console.error(err);
      }
    });
  }
  // --- END: Methods for Bulk Upload ---
  
  private handleError(message: string, error: any): void {
    this.errorMessage = message;
    this.isLoading = false;
    console.error(error);
  }
}

