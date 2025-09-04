import { Component } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './login.html',
  styleUrls: ['./login.css']
})
export class LoginComponent {
  credentials = {
    email: '',
    password: ''
  };
  errorMessage: string = '';

  constructor(private authService: AuthService, private router: Router) {}

  onSubmit(): void {
    this.errorMessage = ''; // Reset error message on new submission
    this.authService.login(this.credentials).subscribe({
      next: (response) => {
        // The service now handles navigation automatically.
        // On successful login, the user will be redirected based on their role.
        console.log('Login successful', response);
      },
      error: (err) => {
        // Handle login errors, such as incorrect credentials
        this.errorMessage = 'Login failed. Please check your email and password.';
        console.error('Login error:', err);
      }
    });
  }
}
