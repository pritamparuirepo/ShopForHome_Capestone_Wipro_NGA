import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms'; 
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink], 
  templateUrl: './register.html',
  styleUrls: ['./register.css']
})
export class RegisterComponent {
  // Use a model to hold form data
  registerModel = {
    username: '',
    email: '',
    password: '',
    role: 'User' 
  };
  errorMessage = '';

  constructor(private authService: AuthService, private router: Router) {}

  onRegister(): void {
    if (!this.registerModel.username || !this.registerModel.email || !this.registerModel.password) {
      this.errorMessage = 'All fields are required.';
      return;
    }

    // Call the auth service with the model, which now includes the role
    this.authService.register(this.registerModel).subscribe({
      next: () => {
        // On successful registration, navigate to the login page
        this.router.navigate(['/login']);
      },
      error: (err) => {
        // Display error message from the API response
        this.errorMessage = err.error?.message || 'Registration failed. Please try again.';
        console.error(err);
      }
    });
  }
}
