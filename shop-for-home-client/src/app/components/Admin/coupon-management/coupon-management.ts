// import { Component, OnInit } from '@angular/core';
// import { CommonModule, CurrencyPipe, DatePipe } from '@angular/common';
// import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
// import { AdminService } from '../../../services/admin';
// import { Coupon } from '../../../model/coupon';
// import { User } from '../../../model/user-model';

// @Component({
//   selector: 'app-coupon-management',
//   standalone: true,
//   imports: [CommonModule, ReactiveFormsModule, CurrencyPipe, DatePipe],
//   templateUrl: './coupon-management.html',
//   styleUrls: ['./coupon-management.css']
// })
// export class CouponManagementComponent implements OnInit {
//   coupons: Coupon[] = [];
//   users: User[] = [];
//   isLoading = true;
  
//   // Form and Modal State
//   showCouponModal = false;
//   couponForm: FormGroup;
//   showAssignModal = false;
//   assignForm: FormGroup;

//   constructor(private adminService: AdminService, private fb: FormBuilder) {
//     this.couponForm = this.fb.group({
//       code: ['', Validators.required],
//       discountAmount: [0, [Validators.required, Validators.min(0.01)]],
//       expiryDate: ['', Validators.required],
//       isActive: [true]
//     });

//     this.assignForm = this.fb.group({
//       userId: [null, Validators.required],
//       couponId: [null, Validators.required]
//     });
//   }

//   ngOnInit(): void {
//     this.loadData();
//   }

//   loadData(): void {
//     this.isLoading = true;
//     this.adminService.getCoupons().subscribe(data => this.coupons = data);
//     this.adminService.getUsers().subscribe(data => {
//       this.users = data;
//       this.isLoading = false;
//     });
//   }

//   // Coupon Modal
//   openCouponModal() {
//     this.couponForm.reset({ isActive: true });
//     this.showCouponModal = true;
//   }
//   closeCouponModal() { this.showCouponModal = false; }

//   onCouponFormSubmit() {
//     if (this.couponForm.invalid) return;
//     this.adminService.createCoupon(this.couponForm.value).subscribe(() => {
//       this.loadData();
//       this.closeCouponModal();
//     });
//   }

//   // Assign Modal
//   openAssignModal(coupon: Coupon) {
//     this.assignForm.reset({ couponId: coupon.id });
//     this.showAssignModal = true;
//   }
//   closeAssignModal() { this.showAssignModal = false; }

//   onAssignFormSubmit() {
//     if (this.assignForm.invalid) return;
//     const { userId, couponId } = this.assignForm.value;
//     this.adminService.assignCoupon(userId, couponId).subscribe(() => {
//       // Optionally add a success message
//       this.closeAssignModal();
//     });
//   }
// }
