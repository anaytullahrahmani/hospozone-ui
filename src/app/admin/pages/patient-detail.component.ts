import { Component, Input, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { SHARED } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';
import { Invoice, LabReport, MedicalRecord, Prescription } from '../../core/models';
import { PatientFormComponent } from './patient-form.component';

type Tab = 'appointments' | 'history' | 'prescriptions' | 'labs' | 'billing' | 'timeline';

@Component({
  selector: 'app-patient-detail',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, PatientFormComponent, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './patient-detail.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class PatientDetailComponent {
  h = inject(HospitalFacade);
  private auth = inject(AuthService);
  private idSig = signal('');
  @Input() set id(v: string) { this.idSig.set(v); }

  isDoctor = computed(() => this.auth.role() === 'doctor');
  canBook = computed(() => this.auth.hasRole('admin', 'receptionist'));
  clinical = computed(() => this.auth.hasRole('admin', 'doctor'));
  /** myPatients is role-scoped, so a doctor can't open a patient that isn't theirs via URL. */
  patient = computed(() => this.h.myPatients().find(p => p.id === this.idSig()));
  tab = signal<Tab>('appointments');
  editOpen = signal(false);
  openRec = signal<MedicalRecord | null>(null);
  openRx = signal<Prescription | null>(null);
  openLab = signal<LabReport | null>(null);
  openInv = signal<Invoice | null>(null);

  private mine = <T extends { patientId: string }>(list: T[]) => list.filter(x => x.patientId === this.idSig());
  appts = computed(() => this.mine(this.h.myAppointments()).sort((a, b) => b.date.localeCompare(a.date)));
  records = computed(() => this.mine(this.h.records.items()).sort((a, b) => b.visitDate.localeCompare(a.visitDate)));
  rxs = computed(() => this.mine(this.h.prescriptions.items()).sort((a, b) => b.date.localeCompare(a.date)));
  labs = computed(() => this.mine(this.h.labs.items()).sort((a, b) => b.testDate.localeCompare(a.testDate)));
  invoices = computed(() => this.isDoctor() ? [] : this.mine(this.h.invoices.items()).sort((a, b) => b.date.localeCompare(a.date)));
  due = computed(() => this.invoices().filter(i => i.status === 'Pending' || i.status === 'Partially Paid').reduce((s, i) => s + this.h.invoices.balance(i), 0));

  tabs = computed(() => [
    { key: 'appointments' as Tab, label: 'Appointments', n: this.appts().length },
    { key: 'history' as Tab, label: 'Medical history', n: this.records().length },
    { key: 'prescriptions' as Tab, label: 'Prescriptions', n: this.rxs().length },
    { key: 'labs' as Tab, label: 'Lab reports', n: this.labs().length },
    ...(this.isDoctor() ? [] : [{ key: 'billing' as Tab, label: 'Billing', n: this.invoices().length }]),
    { key: 'timeline' as Tab, label: 'Activity', n: this.timeline().length }
  ]);

  timeline = computed(() => {
    const p = this.patient();
    if (!p) return [];
    const ev = [
      { date: p.createdAt, icon: 'person-plus', title: 'Patient registered', text: p.id },
      ...this.appts().map(a => ({ date: a.date, icon: 'calendar-event', title: `Appointment ${a.status.toLowerCase()}`, text: `${this.h.doctorName(a.doctorId)} · ${a.code}` })),
      ...this.records().map(r => ({ date: r.visitDate, icon: 'journal-medical', title: 'Medical record added', text: r.diagnosis })),
      ...this.rxs().map(r => ({ date: r.date, icon: 'capsule', title: 'Prescription issued', text: r.code })),
      ...this.labs().map(l => ({ date: l.testDate, icon: 'clipboard2-data', title: `Lab: ${l.testName}`, text: l.status })),
      ...this.invoices().map(i => ({ date: i.date, icon: 'receipt', title: `Invoice ${i.code}`, text: i.status }))
    ];
    return ev.sort((a, b) => b.date.localeCompare(a.date));
  });
}
