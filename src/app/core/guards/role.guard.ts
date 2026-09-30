import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, CanActivateFn, Router, RouterStateSnapshot } from '@angular/router';
import { Role } from '../models';
import { AuthService } from '../services/auth.service';
import { ToastService } from '../services/toast.service';

/**
 * Route guard enforcing role-based access.
 *   data: { roles: ['admin'] , loginPath: '/auth/staff-login' }
 * Protects deep links — typing /admin/staff as a patient redirects instead of rendering.
 */
export const roleGuard: CanActivateFn = (route: ActivatedRouteSnapshot, state: RouterStateSnapshot) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const toast = inject(ToastService);
  const roles = (route.data['roles'] as Role[] | undefined) ?? [];
  const loginPath = (route.data['loginPath'] as string | undefined) ?? '/auth/login';
  const user = auth.user();

  if (!user) {
    return router.createUrlTree([loginPath], { queryParams: { returnUrl: state.url } });
  }
  if (roles.length && !roles.includes(user.role)) {
    toast.error('Access denied', 'You do not have permission to open that page.');
    return router.createUrlTree([auth.homeFor(user.role)]);
  }
  return true;
};

/** Keeps signed-in users away from login pages. */
export const guestGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  const user = auth.user();
  return user ? inject(Router).createUrlTree([auth.homeFor(user.role)]) : true;
};
