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
  
  // State for single image upload
  imageFile: File | null = null;
  imagePreview: string | ArrayBuffer | null = null;

  // State for bulk CSV upload
  selectedFile: File | null = null;
  uploadMessage = '';
  isUploading = false;

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.productForm = this.fb.group({
      name: ['', Validators.required],
      description: ['', Validators.required],
      price: [0, [Validators.required, Validators.min(0.01)]],
      categoryId: [null, Validators.required],
      // Add stockQuantity to the form with a minimum value validator of 0
      stockQuantity: [0, [Validators.required, Validators.min(0)]]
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
      error: (err) => this.handleError('Failed to load products. Please ensure the backend API is running.', err)
    });
  }

  loadCategories(): void {
    this.adminService.getCategories().subscribe({
      next: (data: CatagoryModel[]) => {
        this.categories = data;
      },
      error: (err) => this.handleError('Failed to load categories.', err)
    });
  }
  
  // The rest of the component's logic (openModal, submitForm, deleteProduct, etc.)
  // does not need to be changed. The existing methods for building FormData
  // and patching the form value will automatically handle the new 'stockQuantity' field.

  getCategoryName(categoryId: number): string {
    const category = this.categories.find(c => c.id === categoryId);
    return category ? category.name : 'N/A';
  }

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
    this.imageFile = null;
    this.imagePreview = null;

    if (product) {
      this.isEditMode = true;
      this.currentProductId = product.id;
      this.productForm.patchValue(product);
      if (product.imageUrl) {
        this.imagePreview = 'http://localhost:5201' + product.imageUrl;
      }
    } else {
      this.isEditMode = false;
      this.currentProductId = null;
    }
    this.showProductModal = true;
  }

  closeProductModal(): void {
    this.showProductModal = false;
  }

  onImageFileSelected(event: Event): void {
    const file = (event.target as HTMLInputElement).files?.[0];
    if (file) {
      this.imageFile = file;
      const reader = new FileReader();
      reader.onload = () => { this.imagePreview = reader.result; };
      reader.readAsDataURL(file);
    }
  }

  onProductFormSubmit(): void {
    if (this.productForm.invalid) return;

    const formData = new FormData();
    Object.keys(this.productForm.controls).forEach(key => {
      formData.append(key, this.productForm.get(key)?.value);
    });
    if (this.imageFile) {
      formData.append('imageFile', this.imageFile, this.imageFile.name);
    }

    const apiCall = this.isEditMode && this.currentProductId
      ? this.adminService.updateProduct(this.currentProductId, formData)
      : this.adminService.createProduct(formData);

    apiCall.subscribe({
      next: () => { this.loadProducts(); this.closeProductModal(); },
      error: (err) => this.handleError('Failed to save product.', err)
    });
  }

  onFileSelected(event: Event): void {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files.length > 0) {
      this.selectedFile = input.files[0];
      this.uploadMessage = '';
    }
  }

  onUpload(): void {
    if (!this.selectedFile) {
      this.uploadMessage = 'Please select a CSV file to upload.';
      return;
    }
    this.isUploading = true;
    this.adminService.uploadProductsCsv(this.selectedFile).subscribe({
      next: (response: any) => {
        this.isUploading = false;
        this.uploadMessage = response.message || 'Upload successful!';
        this.selectedFile = null;
        (document.getElementById('csv-upload-input') as HTMLInputElement).value = '';
        this.loadProducts();
      },
      error: (err) => {
        this.isUploading = false;
        this.uploadMessage = 'Upload failed. Please check the file format.';
        console.error(err);
      }
    });
  }
  
  private handleError(message: string, error: any): void {
    this.errorMessage = message;
    this.isLoading = false;
    console.error(error);
  }
   resolveImageUrl(imageUrl: string): string {
    if (imageUrl && (imageUrl.startsWith('http://') || imageUrl.startsWith('https://'))) {
      // If it's already a full URL, return it as is.
      return imageUrl;
    }
    // Otherwise, prepend the backend server's address.
    return 'http://localhost:5201' + imageUrl;
  }
}

