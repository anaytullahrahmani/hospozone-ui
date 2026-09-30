import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Router } from '@angular/router';
import { NotificationService } from '../../core/services/notification.service';
import { SHARED } from '..';

/** Notification centre shared by the patient portal and the staff console. */
@Component({
  selector: 'app-notifications-page',
  standalone: true,
  imports: [NgIf, NgFor, ...SHARED],
  templateUrl: './notifications-page.component.html',
  styles: [`.nrow { display: flex; gap: 14px; padding: 16px 20px; border-bottom: 1px solid var(--mn-line); }
    .nrow:last-child { border-bottom: 0; } .nrow.unread { background: #f3fbfa; }
    .ni { width: 38px; height: 38px; border-radius: 10px; background: var(--mn-primary-soft); color: var(--mn-primary); display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }`]
})
export class NotificationsPageComponent {
  n = inject(NotificationService);
  private router = inject(Router);
  icon = NotificationService.iconFor;
  filter = signal<'all' | 'unread' | 'appointments' | 'clinical' | 'billing'>('all');
  filters = [
    { key: 'all' as const, label: 'All' }, { key: 'unread' as const, label: 'Unread' }, { key: 'appointments' as const, label: 'Appointments' },
    { key: 'clinical' as const, label: 'Clinical' }, { key: 'billing' as const, label: 'Billing' }
  ];
  list = computed(() => {
    const f = this.filter();
    return this.n.mine().filter(x =>
      f === 'all' ? true : f === 'unread' ? !this.n.isRead(x) :
      f === 'appointments' ? x.type.startsWith('appointment') :
      f === 'clinical' ? x.type === 'lab_ready' || x.type === 'prescription_created' :
      x.type === 'payment_received');
  });
  open(id: string, link: string) { this.n.markRead(id); this.router.navigateByUrl(link); }
}
