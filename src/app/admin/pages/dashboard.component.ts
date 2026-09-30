import { Component, OnInit, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { PaymentService } from '../../core/services/hospital-data.service';
import { addDays, lastNMonths, today } from '../../core/utils/date.utils';
import { DonutSegment, SERIES_COLORS, SHARED } from '../../shared';

const STATUS_COLORS = { Pending: '#d97706', Confirmed: '#2563eb', Completed: '#16a34a', Cancelled: '#dc2626' } as const;

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ...SHARED],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class AdminDashboardComponent implements OnInit {
  h = inject(HospitalFacade);
  auth = inject(AuthService);
  private payments = inject(PaymentService);
  isAdmin = computed(() => this.auth.role() === 'admin');
  today = today();

  appts = this.h.myAppointments;
  todays = computed(() => this.appts().filter(a => a.date === this.today).sort((a, b) => a.time.localeCompare(b.time)));
  count = (s: string) => this.appts().filter(a => a.status === s).length;

  activePatients = computed(() => this.h.patients.items().filter(p => p.status === 'Active').length);
  revenue = computed(() => this.payments.items().reduce((s, p) => s + (p.type === 'Refund' ? -p.amount : p.amount), 0));
  outstanding = computed(() => this.h.invoices.items().filter(i => i.status === 'Pending' || i.status === 'Partially Paid').reduce((s, i) => s + this.h.invoices.balance(i), 0));

  /** Weekly buckets: 8 past weeks + current + 2 ahead */
  weeks = computed(() => Array.from({ length: 11 }, (_, i) => {
    const start = addDays(this.today, (i - 8) * 7 - new Date().getDay() + 1);
    const end = addDays(start, 6);
    return { start, end, label: new Date(start + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) };
  }));

  apptChart = computed(() => {
    const w = this.weeks();
    const inWeek = (d: string, i: number) => d >= w[i].start && d <= w[i].end;
    return {
      labels: w.map(x => x.label),
      series: [
        { name: 'Completed', color: SERIES_COLORS[0], values: w.map((_, i) => this.appts().filter(a => inWeek(a.date, i) && a.status === 'Completed').length) },
        { name: 'Scheduled', color: SERIES_COLORS[1], values: w.map((_, i) => this.appts().filter(a => inWeek(a.date, i) && (a.status === 'Pending' || a.status === 'Confirmed')).length) }
      ]
    };
  });

  revenueChart = computed(() => {
    const w = this.weeks().slice(0, 9);
    return {
      labels: w.map(x => x.label),
      series: [{ name: 'Net collections', color: SERIES_COLORS[2], values: w.map(x => this.payments.items().filter(p => p.date >= x.start && p.date <= x.end).reduce((s, p) => s + (p.type === 'Refund' ? -p.amount : p.amount), 0)) }]
    };
  });

  regChart = computed(() => {
    const m = lastNMonths(6);
    return { labels: m.map(x => x.label), series: [{ name: 'New patients', color: SERIES_COLORS[0], values: m.map(x => this.h.patients.items().filter(p => p.createdAt.slice(0, 7) === x.key).length) }] };
  });

  statusDonut = computed<DonutSegment[]>(() =>
    (Object.keys(STATUS_COLORS) as (keyof typeof STATUS_COLORS)[]).map(s => ({ label: s, value: this.count(s), color: STATUS_COLORS[s] })));

  deptStats = computed(() => {
    const rows = this.h.departments.items().filter(d => d.status === 'Active').map(d => ({
      dep: d, appts: this.appts().filter(a => a.departmentId === d.id).length, doctors: this.h.doctors.items().filter(x => x.departmentId === d.id && x.status === 'Active').length
    })).filter(r => r.appts > 0).sort((a, b) => b.appts - a.appts);
    const max = Math.max(1, ...rows.map(r => r.appts));
    return rows.slice(0, 8).map(r => ({ ...r, pct: (r.appts / max) * 100 }));
  });

  recent = computed(() => [...this.appts()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6));
  upcoming = computed(() => this.appts().filter(a => a.date > this.today && (a.status === 'Pending' || a.status === 'Confirmed')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6));
  recentPatients = computed(() => [...this.h.myPatients()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6));

  ngOnInit() { this.h.appointments.list().subscribe(); }

  confirm(id: string) { this.h.appointments.setStatus(id, 'Confirmed').subscribe(); }
}
