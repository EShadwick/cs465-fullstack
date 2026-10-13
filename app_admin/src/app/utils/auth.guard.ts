import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthenticationService } from '../services/authentication.service';

// Route guard for the add-trip and edit-trip pages.
// Hiding the buttons is not enough on its own, because someone can type
// /add-trip into the address bar. Logged-out visitors are sent to /login.
export const authGuard: CanActivateFn = () => {
  const authenticationService = inject(AuthenticationService);
  const router = inject(Router);

  if (authenticationService.isLoggedIn()) {
    return true;
  }
  return router.createUrlTree(['login']);
};
