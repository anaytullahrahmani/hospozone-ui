import { Component, OnInit, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { NotificationService } from '../../core/services/notification.service';
import { today } from '../../core/utils/date.utils';
import { SHARED } from '../../shared';
import { APP_CONFIG } from '../../core/config/app-config';

@Component({
  selector: 'app-patient-dashboard',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ...SHARED],
  templateUrl: './patient-dashboard.component.html',
  styleUrls: ['./patient-pages.scss']
})
export class PatientDashboardComponent implements OnInit {
  h = inject(HospitalFacade);
  notif = inject(NotificationService);
  icon = NotificationService.iconFor;
  app = APP_CONFIG;
  greeting = new Date().getHours() < 12 ? 'morning' : new Date().getHours() < 17 ? 'afternoon' : 'evening';

  upcoming = computed(() => this.h.myAppointments().filter(a => a.date >= today() && (a.status === 'Pending' || a.status === 'Confirmed')).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)));
  past = computed(() => this.h.myAppointments().filter(a => a.date < today() || a.status === 'Completed' || a.status === 'Cancelled').sort((a, b) => b.date.localeCompare(a.date)));
  records = computed(() => [...this.h.myRecords()].sort((a, b) => b.visitDate.localeCompare(a.visitDate)).slice(0, 3));
  rxs = computed(() => [...this.h.myPrescriptions()].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 3));
  labs = computed(() => [...this.h.myLabs()].sort((a, b) => b.testDate.localeCompare(a.testDate)).slice(0, 4));
  readyLabs = computed(() => this.h.myLabs().filter(l => l.status === 'Completed').length);
  pendingLabs = computed(() => this.h.myLabs().filter(l => l.status !== 'Completed').length);
  dueInvoices = computed(() => this.h.myInvoices().filter(i => i.status === 'Pending' || i.status === 'Partially Paid'));
  outstanding = computed(() => this.dueInvoices().reduce((s, i) => s + this.h.invoices.balance(i), 0));

  ngOnInit() { this.h.appointments.list().subscribe(); }
  month(d: string) { return new Date(d + 'T00:00:00').toLocaleString('en-IN', { month: 'short' }); }
  day(d: string) { return new Date(d + 'T00:00:00').getDate(); }
}
