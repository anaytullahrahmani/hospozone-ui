import { Component, OnInit, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { HospitalFacade } from '../../../core/services/hospital.facade';
import { PaymentService } from '../../../core/services/hospital-data.service';
import { addDays, lastNMonths, today } from '../../../core/utils/date.utils';
import { DonutSegment, SERIES_COLORS, SHARED } from '../../../shared';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ...SHARED],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.scss']
})
export class AdminDashboardComponent implements OnInit {
  h = inject(HospitalFacade);
  auth = inject(AuthService);
  private payments = inject(PaymentService);
  C = SERIES_COLORS;

  isDoctor = computed(() => this.auth.role() === 'doctor');
  appts = computed(() => this.h.myAppointments());
  todays = computed(() => this.appts().filter(a => a.date === today()).sort((a, b) => a.time.localeCompare(b.time)));

  stats = computed(() => {
    const a = this.appts();
    return {
      patients: this.h.myPatients().length,
      doctors: this.h.doctors.activeDoctors().length,
      departments: this.h.departments.active().length,
      today: this.todays().length,
      pending: a.filter(x => x.status === 'Pending').length,
      completed: a.filter(x => x.status === 'Completed').length,
      cancelled: a.filter(x => x.status === 'Cancelled').length,
      confirmed: a.filter(x => x.status === 'Confirmed').length,
      revenue: this.h.invoices.totalRevenue(),
      labsPending: this.h.myLabs().filter(l => l.status !== 'Completed').length
    };
  });

  /** Appointments per day for the last 14 days (+ next 7) — one series per status group. */
  apptTrend = computed(() => {
    const days = Array.from({ length: 21 }, (_, i) => addDays(today(), i - 14));
    const a = this.appts();
    return {
      labels: days.map(d => { const x = new Date(d + 'T00:00:00'); return x.getDate() + ' ' + x.toLocaleString('en-IN', { month: 'short' }).slice(0, 3); }),
      series: [
        { name: 'Booked', color: this.C[0], values: days.map(d => a.filter(x => x.date === d && x.status !== 'Cancelled').length) },
        { name: 'Cancelled', color: this.C[1], values: days.map(d => a.filter(x => x.date === d && x.status === 'Cancelled').length) }
      ]
    };
  });

  revenueTrend = computed(() => {
    const months = lastNMonths(6);
    const pays = this.payments.items();
    return {
      labels: months.map(m => m.label),
      series: [{ name: 'Revenue', color: this.C[2], values: months.map(m => pays.filter(p => p.date.startsWith(m.key)).reduce((s, p) => s + (p.type === 'Refund' ? -p.amount : p.amount), 0)) }]
    };
  });

  registrations = computed(() => {
    const months = lastNMonths(6);
    const pts = this.h.patients.items();
    return {
      labels: months.map(m => m.label),
      series: [{ name: 'New patients', color: this.C[0], values: months.map(m => pts.filter(p => p.createdAt.startsWith(m.key)).length) }]
    };
  });

  statusSegments = computed<DonutSegment[]>(() => {
    const s = this.stats();
    // status colours: reserved semantic hues, paired with labels in the legend
    return [
      { label: 'Pending', value: s.pending, color: '#eda100' },
      { label: 'Confirmed', value: s.confirmed, color: '#2a78d6' },
      { label: 'Completed', value: s.completed, color: '#1baf7a' },
      { label: 'Cancelled', value: s.cancelled, color: '#e34948' }
    ];
  });

  deptStats = computed(() => {
    const a = this.appts();
    const rows = this.h.departments.active().map(d => ({
      dep: d, count: a.filter(x => x.departmentId === d.id).length,
      doctors: this.h.doctors.activeDoctors().filter(x => x.departmentId === d.id).length
    })).filter(r => r.count > 0).sort((x, y) => y.count - x.count);
    const max = Math.max(1, ...rows.map(r => r.count));
    return rows.slice(0, 8).map(r => ({ ...r, pct: (r.count / max) * 100 }));
  });

  recentAppointments = computed(() => [...this.appts()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6));
  upcoming = computed(() => this.appts().filter(a => a.date > today() && (a.status === 'Pending' || a.status === 'Confirmed')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)).slice(0, 6));
  recentPatients = computed(() => [...this.h.myPatients()].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 6));

  ngOnInit() { this.h.appointments.list().subscribe(); }

  confirm(id: string) { this.h.appointments.setStatus(id, 'Confirmed').subscribe(); }
}
