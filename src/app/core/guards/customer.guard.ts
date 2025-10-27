import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const customerGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (!auth.isLoggedIn()) {
    void router.navigate(['/login']);
    return false;
  }

  const role = auth.role();
  if (role !== 'CUSTOMER' && role !== 'ADMIN') {
    void router.navigate(['/']);
    return false;
  }

  return true;
};
