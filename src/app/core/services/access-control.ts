import { Role } from '../models';

export interface NavItem { path: string; label: string; icon: string; roles: Role[]; group?: string; }

/**
 * Single source of truth for staff-console permissions.
 * Used by BOTH the sidebar (what you see) and the route guard (what you can open),
 * so hiding a menu item and protecting its URL can never drift apart.
 */
export const STAFF_NAV: NavItem[] = [
  { path: 'dashboard', label: 'Dashboard', icon: 'grid-1x2', roles: ['admin', 'doctor'], group: 'Overview' },
  { path: 'patients', label: 'Patients', icon: 'people', roles: ['admin', 'doctor', 'receptionist'], group: 'Clinical' },
  { path: 'doctors', label: 'Doctors', icon: 'person-badge', roles: ['admin', 'receptionist'], group: 'Clinical' },
  { path: 'departments', label: 'Departments', icon: 'buildings', roles: ['admin'], group: 'Clinical' },
  { path: 'appointments', label: 'Appointments', icon: 'calendar2-week', roles: ['admin', 'doctor', 'receptionist'], group: 'Clinical' },
  { path: 'medical-records', label: 'Medical Records', icon: 'journal-medical', roles: ['admin', 'doctor'], group: 'Clinical' },
  { path: 'prescriptions', label: 'Prescriptions', icon: 'capsule', roles: ['admin', 'doctor'], group: 'Clinical' },
  { path: 'lab-reports', label: 'Lab Reports', icon: 'clipboard2-data', roles: ['admin', 'doctor'], group: 'Clinical' },
  { path: 'billing', label: 'Billing', icon: 'receipt', roles: ['admin', 'receptionist'], group: 'Finance' },
  { path: 'payments', label: 'Payments', icon: 'credit-card-2-front', roles: ['admin', 'receptionist'], group: 'Finance' },
  { path: 'staff', label: 'Staff', icon: 'person-vcard', roles: ['admin'], group: 'Administration' },
  { path: 'reports', label: 'Reports', icon: 'bar-chart-line', roles: ['admin'], group: 'Administration' },
  { path: 'notifications', label: 'Notifications', icon: 'bell', roles: ['admin', 'doctor', 'receptionist'], group: 'Administration' },
  { path: 'settings', label: 'Settings', icon: 'gear', roles: ['admin'], group: 'Administration' }
];

export const PATIENT_NAV: NavItem[] = [
  { path: 'dashboard', label: 'Dashboard', icon: 'grid-1x2', roles: ['patient'] },
  { path: 'appointments', label: 'Appointments', icon: 'calendar2-week', roles: ['patient'] },
  { path: 'records', label: 'Medical Records', icon: 'journal-medical', roles: ['patient'] },
  { path: 'prescriptions', label: 'Prescriptions', icon: 'capsule', roles: ['patient'] },
  { path: 'lab-reports', label: 'Lab Reports', icon: 'clipboard2-data', roles: ['patient'] },
  { path: 'billing', label: 'Billing', icon: 'receipt', roles: ['patient'] },
  { path: 'notifications', label: 'Notifications', icon: 'bell', roles: ['patient'] },
  { path: 'profile', label: 'My Profile', icon: 'person-circle', roles: ['patient'] }
];

export function rolesFor(path: string): Role[] {
  return STAFF_NAV.find(n => n.path === path)?.roles ?? ['admin'];
}
