import { Component, HostListener, Input, computed, inject, signal } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { NavItem } from '../../core/services/access-control';
import { AuthService } from '../../core/services/auth.service';
import { NotificationService } from '../../core/services/notification.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { AvatarComponent } from '../components/avatar.component';
import { AppCreditComponent } from '../components/app-credit.component';
import { TimeAgoPipe } from '../pipes/format.pipes';
import { APP_CONFIG } from '../../core/config/app-config';

/**
 * App shell for the patient portal and the staff/admin console.
 * Collapsible sidebar (desktop), off-canvas drawer (mobile), header with notifications.
 * Nav items are filtered by the signed-in user's role.
 */
@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, RouterLink, RouterLinkActive, AvatarComponent, AppCreditComponent, TimeAgoPipe],
  templateUrl: './app-shell.component.html',
  styleUrls: ['./app-shell.component.scss']
})
export class AppShellComponent {
  @Input({ required: true }) nav: NavItem[] = [];
  @Input() base = '/admin';
  @Input() label = 'Admin Console';
  @Input() accent: 'teal' | 'navy' = 'teal';

  auth = inject(AuthService);
  notif = inject(NotificationService);
  private router = inject(Router);
  private confirm = inject(ConfirmService);

  collapsed = signal(this.readCollapsed());
  mobileOpen = signal(false);
  bellOpen = signal(false);
  userOpen = signal(false);

  visibleNav = computed(() => {
    const role = this.auth.role();
    return this.nav.filter(n => role && n.roles.includes(role));
  });

  groups = computed(() => {
    const out: { name: string; items: NavItem[] }[] = [];
    for (const n of this.visibleNav()) {
      const g = n.group ?? '';
      let grp = out.find(x => x.name === g);
      if (!grp) out.push((grp = { name: g, items: [] }));
      grp.items.push(n);
    }
    return out;
  });

  greetName = computed(() => {
    const n = this.auth.user()?.name ?? '';
    return n.startsWith('Dr.') ? n.split(' ').slice(0, 2).join(' ') : n.split(' ')[0];
  });

  app = APP_CONFIG;
  year = new Date().getFullYear();

  latest = computed(() => this.notif.mine().slice(0, 6));
  iconFor = NotificationService.iconFor;

  constructor() {
    this.router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      this.mobileOpen.set(false); this.bellOpen.set(false); this.userOpen.set(false);
    });
  }

  private readCollapsed() { try { return localStorage.getItem('mn-sidebar') === '1'; } catch { return false; } }

  toggleCollapse() {
    this.collapsed.update(v => !v);
    try { localStorage.setItem('mn-sidebar', this.collapsed() ? '1' : '0'); } catch { /* ignore */ }
  }

  @HostListener('document:click', ['$event'])
  onDoc(e: MouseEvent) {
    const t = e.target as HTMLElement;
    if (!t.closest('.bell-wrap')) this.bellOpen.set(false);
    if (!t.closest('.user-wrap')) this.userOpen.set(false);
  }

  @HostListener('document:keydown.escape')
  onEsc() { this.mobileOpen.set(false); this.bellOpen.set(false); this.userOpen.set(false); }

  openNotification(id: string, link?: string) {
    this.notif.markRead(id);
    if (link) this.router.navigateByUrl(link);
  }

  async logout() {
    const ok = await this.confirm.ask({ title: 'Log out?', message: 'You will need to sign in again to access the portal.', confirmText: 'Log out', tone: 'warning' });
    if (!ok) return;
    const staff = this.auth.isStaff();
    this.auth.logout();
    this.router.navigateByUrl(staff ? '/auth/staff-login' : '/');
  }
}
