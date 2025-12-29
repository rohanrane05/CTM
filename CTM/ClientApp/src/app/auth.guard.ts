import { inject } from '@angular/core';
import { Router, CanActivateFn } from '@angular/router';
import { AuthService } from './services/auth';

export const authGuard: CanActivateFn = (route, state) => {
  const authService = inject(AuthService);
  const router = inject(Router);

  if (authService.currentUserValue) {
    const roles = route.data['roles'] as Array<string>;
    if (roles) {
      if (roles.includes(authService.currentUserValue.role)) {
        return true;
      } else {
        // Role not authorized, redirect to home or login
        router.navigate(['/login']);
        return false;
      }
    }
    return true;
  }

  router.navigate(['/login']);
  return false;
};
