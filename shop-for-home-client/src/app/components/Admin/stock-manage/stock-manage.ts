import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../services/admin';
import { StockLevel } from '../../../model/stock-model';

@Component({
  selector: 'app-stock-management',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './stock-manage.html',
  styleUrls: ['./stock-manage.css']
})
export class StockManagementComponent implements OnInit {
  stockLevels: StockLevel[] = [];
  lowStockProducts: StockLevel[] = [];
  isLoading = true;
  errorMessage = '';

  constructor(private adminService: AdminService) { }

  ngOnInit(): void {
    this.loadStockData();
  }

  loadStockData(): void {
    this.isLoading = true;
    this.errorMessage = '';
    
    // Fetch all stock levels
    this.adminService.getStockLevels().subscribe({
      next: (data) => {
        this.stockLevels = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.handleError('Failed to load stock levels.', err);
      }
    });

    // Fetch low stock products for notifications
    this.adminService.getLowStockProducts().subscribe({
      next: (data) => {
        this.lowStockProducts = data;
      },
      error: (err) => {
        // Don't show a full page error for this, just log it
        console.error('Failed to load low stock notifications.', err);
      }
    });
  }
  
  private handleError(message: string, error: any): void {
    this.errorMessage = message;
    this.isLoading = false;
    console.error(error);
  }
}
