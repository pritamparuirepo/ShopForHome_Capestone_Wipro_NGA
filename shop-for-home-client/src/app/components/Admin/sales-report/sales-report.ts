import { Component } from '@angular/core';
import { CommonModule, CurrencyPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { AdminService } from '../../../services/admin';
import { SalesReport } from '../../../model/sale-model';

@Component({
  selector: 'app-sales-reports',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, CurrencyPipe],
  templateUrl: './sales-report.html',
  styleUrls: ['./sales-report.css']
})
export class SalesReportsComponent {
  reportForm: FormGroup;
  reportData: SalesReport | null = null;
  isLoading = false;
  errorMessage = '';

  constructor(
    private fb: FormBuilder,
    private adminService: AdminService
  ) {
    this.reportForm = this.fb.group({
      startDate: ['', Validators.required],
      endDate: ['', Validators.required]
    });
  }

  onGenerateReport(): void {
    if (this.reportForm.invalid) {
      this.errorMessage = 'Please select both a start and end date.';
      return;
    }

    this.isLoading = true;
    this.reportData = null;
    this.errorMessage = '';

    const { startDate, endDate } = this.reportForm.value;

    this.adminService.getSalesReport(startDate, endDate).subscribe({
      next: (data) => {
        this.reportData = data;
        this.isLoading = false;
      },
      error: (err) => {
        this.errorMessage = 'Failed to generate the report. Please try again later.';
        this.isLoading = false;
        console.error(err);
      }
    });
  }
}

