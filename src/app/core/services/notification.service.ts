import { Injectable, computed, inject } from '@angular/core';
import { AppNotification, NotificationType, Role, User } from '../models';
import { SEED_NOTIFICATIONS } from '../data/seed-data';
import { EntityRepository } from './entity-repository';
import { AuthService } from './auth.service';

@Injectable({ providedIn: 'root' })
export class NotificationService extends EntityRepository<AppNotification> {
  private auth = inject(AuthService);

  constructor() { super('notifications', 'N', () => SEED_NOTIFICATIONS, { path: '/notifications' }); }

  /** Notifications visible to the signed-in user, newest first. */
  readonly mine = computed(() => {
    const user = this.auth.user();
    if (!user) return [];
    return this.items().filter(n => this.isFor(n, user)).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  });

  readonly unreadCount = computed(() => {
    const user = this.auth.user();
    return user ? this.mine().filter(n => !n.readBy.includes(user.id)).length : 0;
  });

  isRead(n: AppNotification): boolean {
    const u = this.auth.user();
    return !!u && n.readBy.includes(u.id);
  }

  isFor(n: AppNotification, user: User): boolean {
    const a = n.audience;
    if (user.role === 'patient') return a.patientId === user.refId;
    if (user.role === 'doctor' && a.doctorId === user.refId) return true;
    if (a.doctorId && user.role === 'doctor') return false;
    return !!a.roles?.includes(user.role);
  }

  push(type: NotificationType, title: string, message: string, audience: { roles?: Role[]; patientId?: string; doctorId?: string }, link?: string): void {
    this.insertLocal({ id: 'N-' + Date.now() + Math.floor(Math.random() * 1000), type, title, message, audience, link, readBy: [], createdAt: new Date().toISOString() });
  }

  markRead(id: string): void {
    const u = this.auth.user();
    const n = this.byId(id);
    if (u && n && !n.readBy.includes(u.id)) this.patchLocal(id, { readBy: [...n.readBy, u.id] });
  }

  markAllRead(): void {
    this.mine().forEach(n => this.markRead(n.id));
  }

  static iconFor(type: NotificationType): string {
    return {
      appointment_new: 'calendar-plus', appointment_confirmed: 'calendar-check', appointment_cancelled: 'calendar-x',
      lab_ready: 'clipboard2-data', payment_received: 'credit-card', prescription_created: 'capsule', system: 'megaphone'
    }[type];
  }
}
