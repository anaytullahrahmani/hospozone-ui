import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { invoiceTotal } from '../../core/data/seed-data';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { PaymentService } from '../../core/services/hospital-data.service';
import { ToastService } from '../../core/services/toast.service';
import { addDays, ageFrom, today } from '../../core/utils/date.utils';
import { SHARED } from '../../shared';

type ReportKey = 'patients' | 'appointments' | 'doctors' | 'departments' | 'revenue' | 'payments' | 'labs' | 'prescriptions';
interface ReportOut { columns: string[]; rows: (string | number)[][]; summary: { label: string; value: string }[]; statuses: string[]; }

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ...SHARED],
  templateUrl: './reports.component.html',
  styles: [`
    .report-types { display: grid; grid-template-columns: repeat(auto-fill, minmax(150px, 1fr)); gap: 10px; }
    .rt { display: flex; align-items: center; gap: 10px; padding: 12px 14px; font-weight: 600; font-size: .85rem; text-align: left; color: var(--mn-text); }
    .rt i { font-size: 1.2rem; color: var(--mn-primary); }
    .rt.on { border-color: var(--mn-primary); background: var(--mn-primary-soft); }
  `]
})
export class ReportsComponent {
  h = inject(HospitalFacade);
  private payments = inject(PaymentService);
  private toast = inject(ToastService);

  types: { key: ReportKey; label: string; icon: string }[] = [
    { key: 'patients', label: 'Patient registration', icon: 'person-plus' }, { key: 'appointments', label: 'Appointments', icon: 'calendar2-week' },
    { key: 'doctors', label: 'Doctors', icon: 'person-badge' }, { key: 'departments', label: 'Departments', icon: 'buildings' },
    { key: 'revenue', label: 'Revenue', icon: 'graph-up-arrow' }, { key: 'payments', label: 'Payments', icon: 'credit-card' },
    { key: 'labs', label: 'Lab', icon: 'clipboard2-data' }, { key: 'prescriptions', label: 'Prescriptions', icon: 'capsule' }
  ];
  presets = [{ label: 'Last 7 days', days: 7 }, { label: 'Last 30 days', days: 30 }, { label: 'Last 90 days', days: 90 }, { label: 'Last 12 months', days: 365 }];

  key = signal<ReportKey>('appointments');
  from = signal(addDays(today(), -90));
  to = signal(addDays(today(), 30));
  dep = signal(''); doc = signal(''); status = signal(''); q = signal('');
  limit = signal(50);
  current = computed(() => this.types.find(t => t.key === this.key())!);

  select(k: ReportKey) { this.key.set(k); this.status.set(''); this.limit.set(50); }
  preset(days: number) { this.from.set(addDays(today(), -days)); this.to.set(today()); }
  reset() { this.from.set(addDays(today(), -90)); this.to.set(addDays(today(), 30)); this.dep.set(''); this.doc.set(''); this.status.set(''); this.q.set(''); }

  private inRange = (d: string) => d.slice(0, 10) >= this.from() && d.slice(0, 10) <= this.to();
  private money = (n: number) => '₹' + Math.round(n).toLocaleString('en-IN');
  private depOfDoc = (id: string) => this.h.doctor(id)?.departmentId ?? '';
  private pass = (depId: string, docId?: string, st?: string) =>
    (!this.dep() || depId === this.dep()) && (!this.doc() || !docId || docId === this.doc()) && (!this.status() || st === this.status());

  report = computed<ReportOut>(() => {
    const out = this.build();
    const q = this.q().toLowerCase().trim();
    return q ? { ...out, rows: out.rows.filter(r => r.join(' ').toLowerCase().includes(q)) } : out;
  });

  private build(): ReportOut {
    const h = this.h;
    switch (this.key()) {
      case 'patients': {
        const list = h.patients.items().filter(p => this.inRange(p.createdAt) && (!this.status() || p.status === this.status()));
        return {
          columns: ['Patient ID', 'Name', 'Gender', 'Age', 'Blood', 'City', 'Registered', 'Status'],
          rows: list.map(p => [p.id, p.name, p.gender, ageFrom(p.dob), p.bloodGroup, p.city, p.createdAt.slice(0, 10), p.status]),
          summary: [{ label: 'New registrations', value: String(list.length) }, { label: 'Male', value: String(list.filter(p => p.gender === 'Male').length) }, { label: 'Female', value: String(list.filter(p => p.gender === 'Female').length) }, { label: 'Inactive', value: String(list.filter(p => p.status === 'Inactive').length) }],
          statuses: ['Active', 'Inactive']
        };
      }
      case 'appointments': {
        const list = h.appointments.items().filter(a => this.inRange(a.date) && this.pass(a.departmentId, a.doctorId, a.status)).sort((a, b) => b.date.localeCompare(a.date));
        const c = (s: string) => String(list.filter(a => a.status === s).length);
        return {
          columns: ['ID', 'Date', 'Time', 'Patient', 'Doctor', 'Department', 'Type', 'Status'],
          rows: list.map(a => [a.code, a.date, a.time, h.patientName(a.patientId), h.doctorName(a.doctorId), h.departmentName(a.departmentId), a.type, a.status]),
          summary: [{ label: 'Total', value: String(list.length) }, { label: 'Completed', value: c('Completed') }, { label: 'Pending / Confirmed', value: String(+c('Pending') + +c('Confirmed')) }, { label: 'Cancelled', value: c('Cancelled') }],
          statuses: ['Pending', 'Confirmed', 'Completed', 'Cancelled']
        };
      }
      case 'doctors': {
        const list = h.doctors.items().filter(d => this.pass(d.departmentId, d.id, d.status));
        const rows = list.map(d => {
          const ap = h.appointments.items().filter(a => a.doctorId === d.id && this.inRange(a.date));
          const done = ap.filter(a => a.status === 'Completed').length;
          return [d.id, d.name, h.departmentName(d.departmentId), ap.length, done, ap.filter(a => a.status === 'Cancelled').length, this.money(done * d.consultationFee), d.status];
        });
        return {
          columns: ['ID', 'Doctor', 'Department', 'Appointments', 'Completed', 'Cancelled', 'Consult revenue', 'Status'], rows,
          summary: [{ label: 'Doctors', value: String(list.length) }, { label: 'Active', value: String(list.filter(d => d.status === 'Active').length) }, { label: 'Appointments', value: String(rows.reduce((s, r) => s + (r[3] as number), 0)) }, { label: 'Avg fee', value: this.money(list.reduce((s, d) => s + d.consultationFee, 0) / Math.max(1, list.length)) }],
          statuses: ['Active', 'Inactive']
        };
      }
      case 'departments': {
        const list = h.departments.items().filter(d => (!this.dep() || d.id === this.dep()) && (!this.status() || d.status === this.status()));
        const rows = list.map(d => {
          const ap = h.appointments.items().filter(a => a.departmentId === d.id && this.inRange(a.date));
          const rev = h.invoices.items().filter(i => this.depOfDoc(i.doctorId) === d.id && this.inRange(i.date) && i.status !== 'Refunded').reduce((s, i) => s + i.amountPaid, 0);
          return [d.name, h.doctors.items().filter(x => x.departmentId === d.id).length, ap.length, ap.filter(a => a.status === 'Completed').length, d.services.length, this.money(rev), d.status];
        }).sort((a, b) => (b[2] as number) - (a[2] as number));
        return {
          columns: ['Department', 'Doctors', 'Appointments', 'Completed', 'Services', 'Collected', 'Status'], rows,
          summary: [{ label: 'Departments', value: String(list.length) }, { label: 'Busiest', value: String(rows[0]?.[0] ?? '—') }, { label: 'Appointments', value: String(rows.reduce((s, r) => s + (r[2] as number), 0)) }, { label: 'Doctors', value: String(rows.reduce((s, r) => s + (r[1] as number), 0)) }],
          statuses: ['Active', 'Inactive']
        };
      }
      case 'revenue': {
        const list = h.invoices.items().filter(i => this.inRange(i.date) && this.pass(this.depOfDoc(i.doctorId), i.doctorId, i.status)).sort((a, b) => b.date.localeCompare(a.date));
        const tot = (f: (i: typeof list[0]) => number) => list.reduce((s, i) => s + f(i), 0);
        return {
          columns: ['Invoice', 'Date', 'Patient', 'Doctor', 'Consultation', 'Lab', 'Medicine', 'Total', 'Paid', 'Status'],
          rows: list.map(i => [i.code, i.date, h.patientName(i.patientId), h.doctorName(i.doctorId), this.money(i.consultationCharge), this.money(i.labCharges), this.money(i.medicineCharges), this.money(invoiceTotal(i)), this.money(i.amountPaid), i.status]),
          summary: [{ label: 'Billed', value: this.money(tot(i => (i.status === 'Refunded' ? 0 : invoiceTotal(i)))) }, { label: 'Collected', value: this.money(tot(i => i.amountPaid)) }, { label: 'Outstanding', value: this.money(tot(i => (i.status === 'Pending' || i.status === 'Partially Paid' ? invoiceTotal(i) - i.amountPaid : 0))) }, { label: 'Invoices', value: String(list.length) }],
          statuses: ['Paid', 'Pending', 'Partially Paid', 'Refunded']
        };
      }
      case 'payments': {
        const list = this.payments.items().filter(p => {
          const inv = h.invoices.byId(p.invoiceId);
          return this.inRange(p.date) && this.pass(this.depOfDoc(inv?.doctorId ?? ''), inv?.doctorId) && (!this.status() || p.type === this.status());
        }).sort((a, b) => b.date.localeCompare(a.date));
        const sum = (t: string) => list.filter(p => p.type === t).reduce((s, p) => s + p.amount, 0);
        return {
          columns: ['Receipt', 'Date', 'Patient', 'Invoice', 'Method', 'Reference', 'Type', 'Amount'],
          rows: list.map(p => [p.code, p.date, h.patientName(p.patientId), h.invoices.byId(p.invoiceId)?.code ?? '', p.method, p.reference, p.type, this.money(p.amount)]),
          summary: [{ label: 'Transactions', value: String(list.length) }, { label: 'Received', value: this.money(sum('Payment')) }, { label: 'Refunded', value: this.money(sum('Refund')) }, { label: 'Net', value: this.money(sum('Payment') - sum('Refund')) }],
          statuses: ['Payment', 'Refund']
        };
      }
      case 'labs': {
        const list = h.labs.items().filter(l => this.inRange(l.testDate) && this.pass(l.departmentId, l.doctorId, l.status)).sort((a, b) => b.testDate.localeCompare(a.testDate));
        return {
          columns: ['Report', 'Date', 'Patient', 'Doctor', 'Test', 'Result', 'Flag', 'Status', 'Charge'],
          rows: list.map(l => [l.code, l.testDate, h.patientName(l.patientId), h.doctorName(l.doctorId), l.testName, l.result, l.flag ?? '', l.status, this.money(l.charge)]),
          summary: [{ label: 'Tests', value: String(list.length) }, { label: 'Completed', value: String(list.filter(l => l.status === 'Completed').length) }, { label: 'Abnormal', value: String(list.filter(l => l.flag && l.flag !== 'Normal').length) }, { label: 'Lab revenue', value: this.money(list.reduce((s, l) => s + l.charge, 0)) }],
          statuses: ['Pending', 'Processing', 'Completed']
        };
      }
      case 'prescriptions': {
        const list = h.prescriptions.items().filter(r => this.inRange(r.date) && this.pass(this.depOfDoc(r.doctorId), r.doctorId)).sort((a, b) => b.date.localeCompare(a.date));
        const meds = new Map<string, number>();
        list.forEach(r => r.medicines.forEach(m => meds.set(m.medicine, (meds.get(m.medicine) ?? 0) + 1)));
        const top = [...meds.entries()].sort((a, b) => b[1] - a[1])[0];
        return {
          columns: ['ID', 'Date', 'Patient', 'Doctor', 'Diagnosis', 'Medicines'],
          rows: list.map(r => [r.code, r.date, h.patientName(r.patientId), h.doctorName(r.doctorId), r.diagnosis, r.medicines.map(m => m.medicine).join('; ')]),
          summary: [{ label: 'Prescriptions', value: String(list.length) }, { label: 'Medicine lines', value: String(list.reduce((s, r) => s + r.medicines.length, 0)) }, { label: 'Most prescribed', value: top ? top[0] : '—' }, { label: 'Prescribing doctors', value: String(new Set(list.map(r => r.doctorId)).size) }],
          statuses: []
        };
      }
    }
  }

  exportCsv() {
    const r = this.report();
    const csv = [r.columns, ...r.rows].map(row => row.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob(['﻿' + csv], { type: 'text/csv;charset=utf-8' }));
    Object.assign(document.createElement('a'), { href: url, download: `${this.key()}-report-${today()}.csv` }).click();
    URL.revokeObjectURL(url);
    this.toast.success('Report exported', `${r.rows.length} rows`);
  }
  print() { window.print(); }
}
