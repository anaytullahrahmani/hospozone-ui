import { inject } from '@angular/core';
import { Router, Routes } from '@angular/router';
import { roleGuard } from '../core/guards/role.guard';
import { rolesFor } from '../core/services/access-control';
import { AuthService } from '../core/services/auth.service';
import { AuthenticatedLayoutComponent } from '../shared/layout/authenticated-layout.component';

/** Per-page guard: roles come from the same STAFF_NAV table that drives the sidebar. */
const page = (path: string, title: string, loader: () => Promise<unknown>) => ({
  path, title, canActivate: [roleGuard],
  data: { roles: rolesFor(path.split('/')[0]), loginPath: '/auth/staff-login' },
  loadComponent: loader as never
});

/** '' → role-appropriate landing page (receptionists have no dashboard) */
const landing = () => {
  const auth = inject(AuthService);
  return inject(Router).createUrlTree([auth.homeFor(auth.role() ?? 'admin')]);
};

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: AuthenticatedLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', canActivate: [landing], children: [] },
      page('dashboard', 'Dashboard', () => import('./pages/dashboard.component').then(m => m.AdminDashboardComponent)),
      page('patients', 'Patients', () => import('./pages/patients.component').then(m => m.PatientsComponent)),
      page('patients/:id', 'Patient Details', () => import('./pages/patient-detail.component').then(m => m.PatientDetailComponent)),
      page('doctors', 'Doctors', () => import('./pages/doctors-admin.component').then(m => m.DoctorsAdminComponent)),
      page('departments', 'Departments', () => import('./pages/departments-admin.component').then(m => m.DepartmentsAdminComponent)),
      page('appointments', 'Appointments', () => import('./pages/appointments-admin.component').then(m => m.AppointmentsAdminComponent)),
      page('medical-records', 'Medical Records', () => import('./pages/records-admin.component').then(m => m.RecordsAdminComponent)),
      page('prescriptions', 'Prescriptions', () => import('./pages/prescriptions-admin.component').then(m => m.PrescriptionsAdminComponent)),
      page('lab-reports', 'Lab Reports', () => import('./pages/labs-admin.component').then(m => m.LabsAdminComponent)),
      page('billing', 'Billing', () => import('./pages/billing-admin.component').then(m => m.BillingAdminComponent)),
      page('payments', 'Payments', () => import('./pages/payments-admin.component').then(m => m.PaymentsAdminComponent)),
      page('staff', 'Staff', () => import('./pages/staff-admin.component').then(m => m.StaffAdminComponent)),
      page('reports', 'Reports', () => import('./pages/reports.component').then(m => m.ReportsComponent)),
      page('notifications', 'Notifications', () => import('../shared/pages/notifications-page.component').then(m => m.NotificationsPageComponent)),
      page('settings', 'Settings', () => import('./pages/settings.component').then(m => m.SettingsComponent))
    ]
  }
];
