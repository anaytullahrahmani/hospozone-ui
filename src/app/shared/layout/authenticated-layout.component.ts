import { Component, computed, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { NavItem, PATIENT_NAV, STAFF_NAV } from '../../core/services/access-control';
import { AuthService } from '../../core/services/auth.service';
import { Role } from '../../core/models';
import { AppShellComponent } from './app-shell.component';

/** Everything the layout needs to know about one role. */
interface RoleLayout {
  nav: NavItem[];
  base: string;   // URL prefix of this role's pages
  label: string;  // shown under the logo and in the header
  accent: 'teal' | 'navy';
}

const LAYOUTS: Record<Role, RoleLayout> = {
  admin:        { nav: STAFF_NAV,   base: '/admin',   label: 'Admin Console',    accent: 'navy' },
  doctor:       { nav: STAFF_NAV,   base: '/admin',   label: 'Doctor Workspace', accent: 'navy' },
  receptionist: { nav: STAFF_NAV,   base: '/admin',   label: 'Front Desk',       accent: 'navy' },
  patient:      { nav: PATIENT_NAV, base: '/patient', label: 'Patient Portal',   accent: 'teal' }
};

/**
 * ONE layout for every signed-in area:
 *
 *   Authenticated Layout
 *     ├── Sidebar  (picked from the logged-in user's ROLE, not from the URL)
 *     ├── Header
 *     └── <router-outlet>
 *
 * Both /admin/** and /patient/** use this component as their parent route.
 * AppShellComponent then filters the nav items by role, so a doctor or a
 * receptionist only sees the admin pages they are allowed to open.
 */
@Component({
  selector: 'app-authenticated-layout',
  standalone: true,
  imports: [RouterOutlet, AppShellComponent],
  templateUrl: './authenticated-layout.component.html'
})
export class AuthenticatedLayoutComponent {
  private auth = inject(AuthService);

  /** Re-computes automatically if the user (and therefore the role) changes. */
  layout = computed<RoleLayout>(() => LAYOUTS[this.auth.role() ?? 'patient']);
}
