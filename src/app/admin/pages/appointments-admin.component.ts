import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Appointment, AppointmentStatus } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { alreadyShown } from '../../core/services/api.service';

@Component({
  selector: 'app-appointments-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, RouterLink, ...SHARED],
  templateUrl: './appointments-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class AppointmentsAdminComponent implements OnInit {
  h = inject(HospitalFacade);
  auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  today = today();
  statuses: AppointmentStatus[] = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
  canManage = computed(() => this.auth.hasRole('admin', 'receptionist'));
  isDoctor = computed(() => this.auth.role() === 'doctor');

  t = new TableState<Appointment>(this.h.myAppointments, {
    searchIn: a => [a.code, this.h.patientName(a.patientId), this.h.doctorName(a.doctorId), a.reason, a.patientId].join(' '),
    filterFns: {
      status: (a, v) => a.status === v,
      dep: (a, v) => a.departmentId === v,
      doc: (a, v) => a.doctorId === v,
      type: (a, v) => a.type === v,
      from: (a, v) => a.date >= v,
      to: (a, v) => a.date <= v,
      when: (a, v) => v === 'today' ? a.date === this.today : v === 'upcoming' ? a.date > this.today : a.date < this.today
    },
    sortValue: (a, k) => k === 'patient' ? this.h.patientName(a.patientId) : k === 'doctor' ? this.h.doctorName(a.doctorId) : k === 'date' ? a.date + a.time : (a as never)[k],
    defaultSort: { key: 'date', dir: 'desc' }
  });

  statusCount = (s: string) => this.h.myAppointments().filter(a => !s || a.status === s).length;

  // ── Create / edit ───────────────────────
  formOpen = signal(false);
  editing = signal<Appointment | null>(null);
  saving = signal(false);
  form = this.fb.nonNullable.group({
    patientId: ['', Validators.required],
    departmentId: ['', Validators.required],
    doctorId: ['', Validators.required],
    date: ['', Validators.required],
    time: ['', Validators.required],
    type: ['New Consultation' as Appointment['type']],
    status: ['Confirmed' as AppointmentStatus],
    reason: ['', [Validators.required, Validators.minLength(4)]],
    notes: ['']
  });
  formVal = signal(this.form.getRawValue());
  formDoctors = computed(() => this.h.doctors.byDepartment(this.formVal().departmentId));
  formSlots = computed(() => {
    this.h.appointments.items();
    const v = this.formVal();
    return v.doctorId && v.date ? this.h.appointments.slotsFor(v.doctorId, v.date, this.editing()?.id) : [];
  });
  patientQuery = signal('');
  patientOptions = computed(() => {
    const q = this.patientQuery().toLowerCase();
    return this.h.patients.items().filter(p => p.status === 'Active' && (!q || (p.name + p.id + p.phone).toLowerCase().includes(q))).slice(0, 50);
  });

  // ── Details ────────────────────────────
  detail = signal<Appointment | null>(null);

  constructor() {
    this.form.valueChanges.subscribe(() => this.formVal.set(this.form.getRawValue()));
    this.form.controls.departmentId.valueChanges.subscribe(() => this.form.patchValue({ doctorId: '', time: '' }, { emitEvent: false }));
    this.form.controls.doctorId.valueChanges.subscribe(() => this.form.patchValue({ time: '' }, { emitEvent: false }));
    this.form.controls.date.valueChanges.subscribe(() => this.form.patchValue({ time: '' }, { emitEvent: false }));
  }

  ngOnInit() {
    this.h.appointments.list().subscribe();
    const qp = this.route.snapshot.queryParamMap;
    if (qp.get('status')) this.t.setFilter('status', qp.get('status')!);
    if (qp.get('new') && this.canManage()) {
      this.openForm(null, qp.get('patient') ?? '');
      this.router.navigate([], { queryParams: {}, replaceUrl: true });
    }
  }

  openForm(a: Appointment | null, patientId = '') {
    this.editing.set(a);
    this.patientQuery.set('');
    this.form.reset(a ? { ...a, notes: a.notes ?? '' } : { patientId, type: 'New Consultation', status: 'Confirmed', date: this.today }, { emitEvent: false });
    this.formVal.set(this.form.getRawValue());
    this.formOpen.set(true);
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please complete all required fields'); return; }
    const v = this.form.getRawValue();
    this.saving.set(true);
    const e = this.editing();
    const done = (msg: string) => (a: Appointment) => { this.saving.set(false); this.formOpen.set(false); this.toast.success(msg, `${a.code} · ${this.h.patientName(a.patientId)}`); };
    const fail = (err: Error) => { this.saving.set(false); if (!alreadyShown(err)) this.toast.error('Could not save', err.message); };
    if (e) {
      const statusChanged = v.status !== e.status;
      this.h.appointments.update(e.id, { ...v, status: e.status }).subscribe({
        next: a => statusChanged ? this.h.appointments.setStatus(a.id, v.status).subscribe(done('Appointment updated')) : done('Appointment updated')(a),
        error: fail
      });
    } else {
      this.h.appointments.book({ ...v, bookedBy: 'staff' }).subscribe({ next: done('Appointment created'), error: fail });
    }
  }

  async setStatus(a: Appointment, s: AppointmentStatus) {
    if (s === 'Cancelled' && !(await this.confirm.ask({ title: 'Cancel appointment?', message: `${a.code} for ${this.h.patientName(a.patientId)} will be cancelled and the patient notified.`, confirmText: 'Cancel appointment', cancelText: 'Keep', tone: 'danger' }))) return;
    if (s === 'Completed' && !(await this.confirm.ask({ title: 'Mark as completed?', message: 'A consultation invoice will be generated automatically for this visit.', confirmText: 'Mark completed' }))) return;
    this.h.appointments.setStatus(a.id, s).subscribe(updated => {
      this.toast.success(`Appointment ${s.toLowerCase()}`, a.code);
      if (this.detail()?.id === a.id) this.detail.set(updated);
    });
  }

  async remove(a: Appointment) {
    if (!(await this.confirm.ask({ title: 'Delete appointment?', message: `${a.code} will be permanently deleted. Prefer "Cancel" to keep history.`, confirmText: 'Delete', tone: 'danger' }))) return;
    this.h.appointments.remove(a.id).subscribe(() => this.toast.success('Appointment deleted'));
  }

  exportCsv() {
    const rows = this.t.filtered().map(a => [a.code, this.h.patientName(a.patientId), this.h.doctorName(a.doctorId), this.h.departmentName(a.departmentId), a.date, a.time, a.type, a.status]);
    const csv = [['ID', 'Patient', 'Doctor', 'Department', 'Date', 'Time', 'Type', 'Status'], ...rows].map(r => r.map(c => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    Object.assign(document.createElement('a'), { href: url, download: `appointments-${this.today}.csv` }).click();
    URL.revokeObjectURL(url);
    this.toast.success('Export ready', `${rows.length} rows downloaded`);
  }

  related(a: Appointment) {
    return {
      record: this.h.records.items().find(r => r.appointmentId === a.id),
      rx: this.h.prescriptions.items().find(r => r.appointmentId === a.id),
      invoice: this.h.invoices.forAppointment(a.id)
    };
  }
}
