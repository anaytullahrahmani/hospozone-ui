import { Routes } from '@angular/router';
import { guestGuard, roleGuard } from './core/guards/role.guard';

export const routes: Routes = [
  // Public website
  { path: '', loadChildren: () => import('./public/public.routes').then(m => m.PUBLIC_ROUTES) },

  // Authentication (separate patient & staff/admin logins)
  { path: 'auth', canActivate: [guestGuard], loadChildren: () => import('./auth/auth.routes').then(m => m.AUTH_ROUTES) },

  // Patient portal — patients only
  {
    path: 'patient',
    canActivate: [roleGuard],
    data: { roles: ['patient'], loginPath: '/auth/login' },
    loadChildren: () => import('./patient/patient.routes').then(m => m.PATIENT_ROUTES)
  },

  // Admin / staff console — admin, doctor, receptionist (per-page roles enforced in ADMIN_ROUTES)
  {
    path: 'admin',
    canActivate: [roleGuard],
    data: { roles: ['admin', 'doctor', 'receptionist'], loginPath: '/auth/staff-login' },
    loadChildren: () => import('./admin/admin.routes').then(m => m.ADMIN_ROUTES)
  },

  { path: '**', loadComponent: () => import('./public/pages/not-found.component').then(m => m.NotFoundComponent) }
];
