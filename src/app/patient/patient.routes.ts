import { Routes } from '@angular/router';
import { AuthenticatedLayoutComponent } from '../shared/layout/authenticated-layout.component';

/**
 * Patient portal. The parent route in app.routes.ts already allows only role = 'patient'.
 * The shared AuthenticatedLayoutComponent shows the patient sidebar based on that role.
 */
export const PATIENT_ROUTES: Routes = [
  {
    path: '',
    component: AuthenticatedLayoutComponent,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      { path: 'dashboard', title: 'My Dashboard', loadComponent: () => import('./pages/patient-dashboard.component').then(m => m.PatientDashboardComponent) },
      { path: 'appointments', title: 'My Appointments', loadComponent: () => import('./pages/patient-appointments.component').then(m => m.PatientAppointmentsComponent) },
      { path: 'records', title: 'Medical Records', loadComponent: () => import('./pages/patient-records.component').then(m => m.PatientRecordsComponent) },
      { path: 'prescriptions', title: 'Prescriptions', loadComponent: () => import('./pages/patient-prescriptions.component').then(m => m.PatientPrescriptionsComponent) },
      { path: 'lab-reports', title: 'Lab Reports', loadComponent: () => import('./pages/patient-labs.component').then(m => m.PatientLabsComponent) },
      { path: 'billing', title: 'Billing', loadComponent: () => import('./pages/patient-billing.component').then(m => m.PatientBillingComponent) },
      { path: 'notifications', title: 'Notifications', loadComponent: () => import('../shared/pages/notifications-page.component').then(m => m.NotificationsPageComponent) },
      { path: 'profile', title: 'My Profile', loadComponent: () => import('./pages/patient-profile.component').then(m => m.PatientProfileComponent) }
    ]
  }
];
