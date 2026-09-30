import { Injectable, computed, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { map, tap } from 'rxjs/operators';
import {
  Appointment, AppointmentStatus, Department, Doctor, Invoice, LabReport, LabStatus, MedicalRecord,
  Patient, Payment, PaymentMethod, Prescription, Staff
} from '../models';
import {
  SEED_APPOINTMENTS, SEED_DEPARTMENTS, SEED_DOCTORS, SEED_INVOICES, SEED_LABS, SEED_PATIENTS,
  SEED_PAYMENTS, SEED_PRESCRIPTIONS, SEED_RECORDS, SEED_STAFF, invoiceTotal
} from '../data/seed-data';
import { addDays, formatTime12, fromMinutes, toMinutes, today, weekdayOf } from '../utils/date.utils';
import { ApiService } from './api.service';
import { EntityRepository } from './entity-repository';
import { NotificationService } from './notification.service';

/* ════════════════════════════ Patients ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class PatientService extends EntityRepository<Patient> {
  constructor() { super('patients', 'PAT', () => SEED_PATIENTS, { path: '/patients' }); }

  /** Used by self-registration: creates a minimal patient profile immediately. */
  registerLocal(d: Pick<Patient, 'name' | 'email' | 'phone' | 'gender' | 'dob'>): Patient {
    const patient: Patient = {
      ...d, id: this.nextId(), bloodGroup: 'O+', address: '', city: '', allergies: [], chronicConditions: [],
      emergencyContact: { name: '', relation: '', phone: '' }, status: 'Active', createdAt: new Date().toISOString()
    };
    this.insertLocal(patient);
    return patient;
  }

  /** API mode: keep a patient the server just created (e.g. by a guest booking) in the local list. */
  cache(patient: Patient): void { this.addToCache(patient); }

  /** Online booking for a new visitor: find by email/phone or create. */
  findOrCreate(d: Pick<Patient, 'name' | 'email' | 'phone' | 'gender' | 'dob'>): Patient {
    const existing = this.all().find(p => p.email.toLowerCase() === d.email.toLowerCase() || p.phone.replace(/\s/g, '') === d.phone.replace(/\s/g, ''));
    return existing ?? this.registerLocal(d);
  }
}

/* ════════════════════════════ Departments ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class DepartmentService extends EntityRepository<Department> {
  constructor() { super('departments', 'DEP', () => SEED_DEPARTMENTS, { path: '/departments', publicRead: true }); }
  readonly active = computed(() => this.items().filter(d => d.status === 'Active'));
  bySlug(slug: string) { return this.items().find(d => d.slug === slug); }
  protected override nextId(): string {
    const n = Math.max(0, ...this.all().map(d => parseInt(d.id.replace(/\D/g, ''), 10) || 0)) + 1;
    return 'DEP-' + String(n).padStart(2, '0');
  }
}

/* ════════════════════════════ Doctors ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class DoctorService extends EntityRepository<Doctor> {
  private departments = inject(DepartmentService);
  constructor() { super('doctors', 'DOC', () => SEED_DOCTORS, { path: '/doctors', publicRead: true }); }

  /** Doctors a patient can actually book: active, accepting, and in an active department. */
  readonly bookable = computed(() => {
    const activeDeps = new Set(this.departments.active().map(d => d.id));
    return this.items().filter(d => d.status === 'Active' && d.acceptingAppointments && activeDeps.has(d.departmentId));
  });

  readonly activeDoctors = computed(() => this.items().filter(d => d.status === 'Active'));

  byDepartment(depId: string): Doctor[] {
    return this.bookable().filter(d => d.departmentId === depId);
  }

  protected override nextId(): string {
    const n = Math.max(0, ...this.all().map(d => parseInt(d.id.replace(/\D/g, ''), 10) || 0)) + 1;
    return 'DOC-' + String(n).padStart(2, '0');
  }
}

/* ════════════════════════════ Staff ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class StaffService extends EntityRepository<Staff> {
  constructor() { super('staff', 'STF', () => SEED_STAFF, { path: '/staff', readRoles: ['admin'] }); }
}

/* ════════════════════════════ Payments ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class PaymentService extends EntityRepository<Payment> {
  constructor() { super('payments', 'PAY', () => SEED_PAYMENTS, { path: '/payments', readRoles: ['admin', 'receptionist', 'patient'] }); }
  record(p: Omit<Payment, 'id' | 'createdAt' | 'code'>): Payment {
    const id = this.nextId();
    const pay: Payment = { ...p, id, code: id, createdAt: new Date().toISOString() };
    this.insertLocal(pay);
    return pay;
  }
}

/* ════════════════════════════ Billing ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class InvoiceService extends EntityRepository<Invoice> {
  private payments = inject(PaymentService);
  private notify = inject(NotificationService);
  constructor() { super('invoices', 'INV', () => SEED_INVOICES, { path: '/invoices' }); }

  total = (inv: Invoice) => invoiceTotal(inv);
  balance = (inv: Invoice) => Math.max(0, invoiceTotal(inv) - inv.amountPaid);

  readonly totalRevenue = computed(() =>
    this.payments.items().reduce((s, p) => s + (p.type === 'Refund' ? -p.amount : p.amount), 0));

  /** Manual invoice from the billing desk. */
  createManual(data: Omit<Invoice, 'id' | 'createdAt' | 'code' | 'amountPaid' | 'status'>): Observable<Invoice> {
    const id = this.nextId();
    return this.create({ ...data, id, code: id, amountPaid: 0, status: 'Pending' } as Invoice);
  }

  forAppointment(appointmentId: string) {
    return this.items().find(i => i.appointmentId === appointmentId);
  }

  /** Called when a visit is completed — creates the consultation bill once. */
  generateForAppointment(a: Appointment, consultationFee: number): Invoice {
    const existing = this.forAppointment(a.id);
    if (existing) return existing;
    const id = this.nextId();
    const inv: Invoice = {
      id, code: id, patientId: a.patientId, appointmentId: a.id, doctorId: a.doctorId, date: today(),
      consultationCharge: consultationFee, labCharges: 0, medicineCharges: 0, otherServices: [], discount: 0,
      taxPercent: 5, amountPaid: 0, status: 'Pending', dueDate: addDays(today(), 15), createdAt: new Date().toISOString()
    };
    this.insertLocal(inv);
    this.notify.push('system', 'Bill generated', `Invoice ${id} of ₹${invoiceTotal(inv).toLocaleString('en-IN')} is ready for payment.`, { patientId: a.patientId }, '/patient/billing');
    return inv;
  }

  /** Adds lab / medicine charges to the visit's open invoice (if any). */
  addCharge(appointmentId: string | undefined, field: 'labCharges' | 'medicineCharges', amount: number): void {
    if (!appointmentId) return;
    const inv = this.forAppointment(appointmentId);
    if (inv && (inv.status === 'Pending' || inv.status === 'Partially Paid')) {
      this.patchLocal(inv.id, { [field]: inv[field] + amount } as Partial<Invoice>);
    }
  }

  recordPayment(invoiceId: string, amount: number, method: PaymentMethod, reference: string): Observable<Invoice> {
    const inv = this.byId(invoiceId)!;
    const paid = Math.min(invoiceTotal(inv), inv.amountPaid + amount);
    const status = paid >= invoiceTotal(inv) ? 'Paid' : paid > 0 ? 'Partially Paid' : 'Pending';
    return this.update(invoiceId, { amountPaid: paid, status }).pipe(tap(updated => {
      this.payments.record({ invoiceId, patientId: inv.patientId, amount, method, date: today(), reference: reference || 'TXN' + Date.now().toString().slice(-7), type: 'Payment' });
      this.notify.push('payment_received', 'Payment received', `₹${amount.toLocaleString('en-IN')} received against ${inv.code} via ${method}.`, { roles: ['admin', 'receptionist'] }, '/admin/billing');
      this.notify.push('payment_received', 'Payment successful', `We received ₹${amount.toLocaleString('en-IN')} for ${inv.code}. Thank you!`, { patientId: inv.patientId }, '/patient/billing');
      return updated;
    }));
  }

  refund(invoiceId: string): Observable<Invoice> {
    const inv = this.byId(invoiceId)!;
    const amount = inv.amountPaid;
    return this.update(invoiceId, { status: 'Refunded', amountPaid: 0 }).pipe(tap(() => {
      if (amount > 0) this.payments.record({ invoiceId, patientId: inv.patientId, amount, method: 'Net Banking', date: today(), reference: 'RFND' + Date.now().toString().slice(-6), type: 'Refund' });
      this.notify.push('payment_received', 'Refund initiated', `₹${amount.toLocaleString('en-IN')} refund for ${inv.code} has been initiated.`, { patientId: inv.patientId }, '/patient/billing');
    }));
  }
}

/* ════════════════════════════ Appointments ════════════════════════════ */
export interface BookingRequest {
  patientId: string; doctorId: string; departmentId: string; date: string; time: string;
  reason: string; type: Appointment['type']; bookedBy: Appointment['bookedBy']; status?: AppointmentStatus;
}

@Injectable({ providedIn: 'root' })
export class AppointmentService extends EntityRepository<Appointment> {
  private notify = inject(NotificationService);
  private doctors = inject(DoctorService);
  private patients = inject(PatientService);
  private invoices = inject(InvoiceService);
  private api = inject(ApiService);

  constructor() { super('appointments', 'APT', () => SEED_APPOINTMENTS, { path: '/appointments' }); }

  readonly todays = computed(() => this.items().filter(a => a.date === today()));
  readonly upcoming = computed(() => this.items()
    .filter(a => a.date >= today() && (a.status === 'Pending' || a.status === 'Confirmed'))
    .sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)));

  /** Generates time slots for a doctor on a date, marking already-booked ones. */
  slotsFor(doctorId: string, date: string, ignoreAppointmentId?: string): { time: string; label: string; available: boolean }[] {
    const doc = this.doctors.byId(doctorId);
    if (!doc || !date || !doc.availableDays.includes(weekdayOf(date))) return [];
    const taken = new Set(this.items()
      .filter(a => a.doctorId === doctorId && a.date === date && a.status !== 'Cancelled' && a.id !== ignoreAppointmentId)
      .map(a => a.time));
    const now = new Date();
    const nowMins = now.getHours() * 60 + now.getMinutes();
    const out: { time: string; label: string; available: boolean }[] = [];
    for (let m = toMinutes(doc.startTime); m + doc.slotMinutes <= toMinutes(doc.endTime); m += doc.slotMinutes) {
      const time = fromMinutes(m);
      const past = date === today() && m <= nowMins;
      out.push({ time, label: formatTime12(time), available: !taken.has(time) && !past });
    }
    return out;
  }

  book(req: BookingRequest): Observable<Appointment> {
    const clash = this.items().some(a => a.doctorId === req.doctorId && a.date === req.date && a.time === req.time && a.status !== 'Cancelled');
    if (clash) return throwError(() => new Error('That slot was just taken. Please pick another time.'));
    const id = this.nextId();
    return this.create({ ...req, id, code: id, status: req.status ?? 'Pending' } as Appointment).pipe(tap(a => {
      const p = this.patients.byId(a.patientId);
      const d = this.doctors.byId(a.doctorId);
      const when = `${a.date} at ${formatTime12(a.time)}`;
      this.notify.push('appointment_new', 'New appointment request', `${p?.name} booked ${d?.name} on ${when}.`, { roles: ['admin', 'receptionist'] }, '/admin/appointments');
      this.notify.push('appointment_new', 'New appointment', `${p?.name} is booked with you on ${when}.`, { doctorId: a.doctorId }, '/admin/appointments');
      this.notify.push('appointment_new', 'Appointment request received', `Your request ${a.code} with ${d?.name} on ${when} has been received.`, { patientId: a.patientId }, '/patient/appointments');
    }));
  }

  /**
   * API mode only — a visitor books WITHOUT logging in.
   * The backend finds/creates the patient, creates the appointment and notifies the staff.
   */
  bookAsGuest(patient: { name: string; email: string; phone: string; gender: string; age: number | null }, req: Omit<BookingRequest, 'patientId' | 'bookedBy'>): Observable<Appointment> {
    return this.api.post<{ appointment: Appointment; patient: Patient }>('/appointments/public-booking', { ...req, patient }).pipe(
      tap(({ appointment, patient: saved }) => {
        this.patients.cache(saved);
        this.addToCache(appointment);
      }),
      map(({ appointment }) => appointment)
    );
  }

  setStatus(id: string, status: AppointmentStatus): Observable<Appointment> {
    return this.update(id, { status }).pipe(tap(a => {
      const d = this.doctors.byId(a.doctorId);
      const when = `${a.date} at ${formatTime12(a.time)}`;
      if (status === 'Confirmed') {
        this.notify.push('appointment_confirmed', 'Appointment confirmed', `Your appointment with ${d?.name} on ${when} is confirmed.`, { patientId: a.patientId }, '/patient/appointments');
        this.notify.push('appointment_confirmed', 'Appointment confirmed', `${this.patients.byId(a.patientId)?.name} — ${when} is confirmed.`, { doctorId: a.doctorId }, '/admin/appointments');
      }
      if (status === 'Cancelled') {
        this.notify.push('appointment_cancelled', 'Appointment cancelled', `Appointment ${a.code} on ${when} has been cancelled.`, { patientId: a.patientId }, '/patient/appointments');
        this.notify.push('appointment_cancelled', 'Appointment cancelled', `${a.code} with ${d?.name} on ${when} was cancelled.`, { roles: ['admin', 'receptionist'], doctorId: a.doctorId }, '/admin/appointments');
      }
      if (status === 'Completed' && d) this.invoices.generateForAppointment(a, d.consultationFee);
    }));
  }

  reschedule(id: string, date: string, time: string): Observable<Appointment> {
    return this.update(id, { date, time });
  }
}

/* ════════════════════════════ Medical records ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class MedicalRecordService extends EntityRepository<MedicalRecord> {
  private notify = inject(NotificationService);
  constructor() { super('records', 'MR', () => SEED_RECORDS, { path: '/medical-records', readRoles: ['admin', 'doctor', 'patient'] }); }

  add(r: Omit<MedicalRecord, 'id' | 'createdAt'>): Observable<MedicalRecord> {
    return this.create(r).pipe(tap(rec =>
      this.notify.push('system', 'Visit summary added', `Your visit notes for ${rec.visitDate} are now in your medical records.`, { patientId: rec.patientId }, '/patient/records')));
  }
}

/* ════════════════════════════ Prescriptions ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class PrescriptionService extends EntityRepository<Prescription> {
  private notify = inject(NotificationService);
  private invoices = inject(InvoiceService);
  private doctors = inject(DoctorService);
  constructor() { super('prescriptions', 'RX', () => SEED_PRESCRIPTIONS, { path: '/prescriptions', readRoles: ['admin', 'doctor', 'patient'] }); }

  add(p: Omit<Prescription, 'id' | 'createdAt' | 'code'>): Observable<Prescription> {
    const id = this.nextId();
    return this.create({ ...p, id, code: id } as Prescription).pipe(tap(rx => {
      this.invoices.addCharge(rx.appointmentId, 'medicineCharges', rx.medicines.length * 180);
      this.notify.push('prescription_created', 'New prescription', `${this.doctors.byId(rx.doctorId)?.name} created prescription ${rx.code} for you.`, { patientId: rx.patientId }, '/patient/prescriptions');
    }));
  }
}

/* ════════════════════════════ Lab reports ════════════════════════════ */
@Injectable({ providedIn: 'root' })
export class LabReportService extends EntityRepository<LabReport> {
  private notify = inject(NotificationService);
  private invoices = inject(InvoiceService);
  private appointments = inject(AppointmentService);
  constructor() { super('labs', 'LAB', () => SEED_LABS, { path: '/lab-reports', readRoles: ['admin', 'doctor', 'patient'] }); }

  add(l: Omit<LabReport, 'id' | 'createdAt' | 'code'>): Observable<LabReport> {
    const id = this.nextId();
    return this.create({ ...l, id, code: id } as LabReport).pipe(tap(rep => {
      const visit = this.appointments.items().find(a => a.patientId === rep.patientId && a.doctorId === rep.doctorId && a.date === rep.testDate);
      this.invoices.addCharge(visit?.id, 'labCharges', rep.charge);
      if (rep.status === 'Completed') this.announce(rep);
    }));
  }

  setStatus(id: string, status: LabStatus, patch: Partial<LabReport> = {}): Observable<LabReport> {
    const was = this.byId(id)?.status;
    return this.update(id, { ...patch, status }).pipe(tap(rep => { if (status === 'Completed' && was !== 'Completed') this.announce(rep); }));
  }

  private announce(rep: LabReport): void {
    this.notify.push('lab_ready', 'Lab report available', `Your ${rep.testName} report (${rep.code}) is ready.`, { patientId: rep.patientId }, '/patient/lab-reports');
    this.notify.push('lab_ready', 'Lab report ready', `${rep.testName} result is available for review.`, { doctorId: rep.doctorId }, '/admin/lab-reports');
  }
}

