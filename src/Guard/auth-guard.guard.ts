import { CanActivateFn, Router, UrlTree } from '@angular/router';
import { inject } from '@angular/core';
import { AuthServiceService } from '../Service/auth-service.service';

export const authGuardGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthServiceService);
  const router = inject(Router);

  // If the user is logged in allow navigation
  if (auth.isLoggedIn()) {
    return true;
  }

  // Otherwise redirect to login, preserving attempted URL as a query param
  return router.createUrlTree(['/login'], { queryParams: { returnUrl: state.url } });
};
