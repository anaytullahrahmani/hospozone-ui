import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Appointment } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { addDays, today } from '../../core/utils/date.utils';
import { SHARED } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';

@Component({
  selector: 'app-patient-appointments',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './patient-appointments.component.html',
  styleUrls: ['./patient-pages.scss']
})
export class PatientAppointmentsComponent implements OnInit {
  h = inject(HospitalFacade);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  tabs = [{ key: 'upcoming', label: 'Upcoming' }, { key: 'past', label: 'Past' }, { key: 'cancelled', label: 'Cancelled' }, { key: 'all', label: 'All' }];
  tab = signal('upcoming');
  sel = signal<Appointment | null>(null);

  private isUpcoming = (a: Appointment) => a.date >= today() && (a.status === 'Pending' || a.status === 'Confirmed');
  list = computed(() => {
    const all = this.h.myAppointments();
    const t = this.tab();
    const out = t === 'upcoming' ? all.filter(this.isUpcoming) : t === 'past' ? all.filter(a => !this.isUpcoming(a) && a.status !== 'Cancelled') : t === 'cancelled' ? all.filter(a => a.status === 'Cancelled') : all;
    return [...out].sort((a, b) => t === 'upcoming' ? (a.date + a.time).localeCompare(b.date + b.time) : (b.date + b.time).localeCompare(a.date + a.time));
  });
  count(k: string) {
    const all = this.h.myAppointments();
    return k === 'upcoming' ? all.filter(this.isUpcoming).length : k === 'past' ? all.filter(a => !this.isUpcoming(a) && a.status !== 'Cancelled').length : k === 'cancelled' ? all.filter(a => a.status === 'Cancelled').length : all.length;
  }

  ngOnInit() { this.h.appointments.list().subscribe(); }
  mon(d: string) { return new Date(d + 'T00:00:00').toLocaleString('en-IN', { month: 'short' }); }
  dd(d: string) { return new Date(d + 'T00:00:00').getDate(); }
  canCancel(a: Appointment) { return this.isUpcoming(a) && a.date >= addDays(today(), 0); }
  recordFor(a: Appointment) { return this.h.records.items().find(r => r.appointmentId === a.id); }
  rxFor(a: Appointment) { return this.h.prescriptions.items().find(r => r.appointmentId === a.id); }

  async cancel(a: Appointment) {
    const ok = await this.confirm.ask({ title: 'Cancel appointment?', message: `Your visit with ${this.h.doctorName(a.doctorId)} on ${a.date} will be cancelled and the slot released.`, confirmText: 'Yes, cancel', tone: 'danger' });
    if (!ok) return;
    this.h.appointments.setStatus(a.id, 'Cancelled').subscribe(() => { this.toast.success('Appointment cancelled'); this.sel.set(null); });
  }
}
