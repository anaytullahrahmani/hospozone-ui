import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { StorageService } from '../services/storage.service';

/**
 * Adds "Authorization: Bearer <token>" to every request that goes to our API.
 *
 * The token is read straight from storage (not from AuthService) on purpose:
 * AuthService itself makes HTTP calls, so injecting it here would create a
 * circular dependency.
 */
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const session = inject(StorageService).read<{ token?: string }>('session');
  if (!session?.token) return next(req);
  return next(req.clone({ setHeaders: { Authorization: `Bearer ${session.token}` } }));
};
