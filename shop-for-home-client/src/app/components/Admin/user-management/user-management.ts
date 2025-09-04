import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../../services/admin';
import { User } from '../../../model/user-model';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';

@Component({
  selector: 'app-user-management',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './user-management.html',
  styleUrls: ['./user-management.css']
})
export class UserManagementComponent implements OnInit {
  users: User[] = [];
  isLoading = true;
  
  // Form and Modal State
  showUserModal = false;
  isEditMode = false;
  isSubmitting = false; // Add submitting state for user feedback
  userForm: FormGroup;
  currentUserId: string | null = null;

  constructor(
    private adminService: AdminService,
    private fb: FormBuilder
  ) {
    this.userForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: [''],
      role: ['User', Validators.required]
    });
  }

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.isLoading = true;
    this.adminService.getUsers().subscribe({
      next: (data) => {
        this.users = data;
        this.isLoading = false;
      },
      error: (err) => {
        console.error('Error fetching users', err);
        this.isLoading = false;
      }
    });
  }

  deleteUser(id: string): void {
    if (confirm('Are you sure you want to delete this user?')) {
      this.adminService.deleteUser(id).subscribe(() => {
        this.loadUsers(); // Refresh the list after deleting
      });
    }
  }

  openUserModal(user?: User): void {
    this.userForm.reset();
    if (user) {
      // Edit Mode
      this.isEditMode = true;
      this.currentUserId = user.id;
      this.userForm.patchValue({
        email: user.email,
        role: (user.roles && user.roles.length > 0) ? user.roles[0] : 'User'
      });
      this.userForm.get('password')?.clearValidators();
    } else {
      // Create Mode
      this.isEditMode = false;
      this.currentUserId = null;
      this.userForm.patchValue({ role: 'User' });
      this.userForm.get('password')?.setValidators([Validators.required, Validators.minLength(6)]);
    }
    this.userForm.get('password')?.updateValueAndValidity();
    this.showUserModal = true;
  }

  closeUserModal(): void {
    this.showUserModal = false;
  }

  onUserFormSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched(); // Ensure validation messages are shown
      return;
    }

    this.isSubmitting = true; // --- Set submitting state to true

    const formData = this.userForm.value;
    const apiCall = this.isEditMode && this.currentUserId
      ? this.adminService.updateUser(this.currentUserId, formData)
      : this.adminService.createUser(formData);

    apiCall.subscribe({
      next: () => {
        this.loadUsers();
        this.closeUserModal();
        this.isSubmitting = false; // --- Reset on success
      },
      error: (err) => {
        console.error('Failed to save user', err);
        this.isSubmitting = false; // --- Reset on error
      }
    });
  }
  
  // Helper getters for template validation
  get email() { return this.userForm.get('email'); }
  get password() { return this.userForm.get('password'); }
}

