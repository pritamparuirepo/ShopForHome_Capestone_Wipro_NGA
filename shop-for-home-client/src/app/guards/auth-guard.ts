import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  // Check if the user is logged in using the AuthService
  if (authService.isLoggedIn()) {
    // If they are logged in, allow them to access the route
    return true;
  } else {
    // If they are not logged in, redirect them to the login page
    router.navigate(['/login']);
    return false;
  }
};
