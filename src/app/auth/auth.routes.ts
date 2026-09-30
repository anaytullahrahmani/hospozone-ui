import { Routes } from '@angular/router';

export const AUTH_ROUTES: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'login' },
  { path: 'login', title: 'Patient Login', data: { portal: 'patient' }, loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
  { path: 'staff-login', title: 'Admin & Staff Login', data: { portal: 'staff' }, loadComponent: () => import('./login.component').then(m => m.LoginComponent) },
  { path: 'register', title: 'Register', loadComponent: () => import('./register.component').then(m => m.RegisterComponent) }
];
