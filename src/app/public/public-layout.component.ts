import { Component, HostListener, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs/operators';
import { AuthService } from '../core/services/auth.service';
import { DepartmentService } from '../core/services/hospital-data.service';
import { NotificationService } from '../core/services/notification.service';
import { HOSPITAL_INFO } from '../core/data/seed-data';
import { AvatarComponent } from '../shared/components/avatar.component';
import { AppCreditComponent } from '../shared/components/app-credit.component';
import { APP_CONFIG, HOSPITAL_NAME, LEGAL_NAME } from '../core/config/app-config';

@Component({
  selector: 'app-public-layout',
  standalone: true,
  imports: [NgIf, NgFor, RouterOutlet, RouterLink, RouterLinkActive, AvatarComponent, AppCreditComponent],
  templateUrl: './public-layout.component.html',
  styleUrls: ['./public-layout.component.scss']
})
export class PublicLayoutComponent {
  auth = inject(AuthService);
  notifications = inject(NotificationService);
  departments = inject(DepartmentService);
  private router = inject(Router);
  info = HOSPITAL_INFO;
  app = APP_CONFIG;
  hospitalName = HOSPITAL_NAME;
  legalName = LEGAL_NAME;
  year = new Date().getFullYear();

  drawerOpen = signal(false);
  depMenuOpen = signal(false);
  userMenuOpen = signal(false);
  scrolled = signal(false);

  portalLink = computed(() => {
    const u = this.auth.user();
    return u ? this.auth.homeFor(u.role) : '/auth/login';
  });

  nav = [
    { label: 'Home', path: '/', exact: true },
    { label: 'About', path: '/about' },
    { label: 'Doctors', path: '/doctors' },
    { label: 'Services', path: '/services' },
    { label: 'Facilities', path: '/facilities' },
    { label: 'Contact', path: '/contact' }
  ];

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.drawerOpen.set(false); this.depMenuOpen.set(false); this.userMenuOpen.set(false);
      document.body.style.overflow = '';
    });
  }

  @HostListener('window:scroll')
  onScroll() { this.scrolled.set(window.scrollY > 8); }

  @HostListener('document:keydown.escape')
  onEsc() { this.depMenuOpen.set(false); this.userMenuOpen.set(false); this.toggleDrawer(false); }

  @HostListener('document:click', ['$event'])
  onDocClick(e: MouseEvent) {
    const t = e.target as HTMLElement;
    if (!t.closest('.dd-dep')) this.depMenuOpen.set(false);
    if (!t.closest('.dd-user')) this.userMenuOpen.set(false);
  }

  toggleDrawer(open = !this.drawerOpen()) {
    this.drawerOpen.set(open);
    document.body.style.overflow = open ? 'hidden' : '';
  }

  logout() {
    this.auth.logout();
    this.router.navigateByUrl('/');
  }
}
