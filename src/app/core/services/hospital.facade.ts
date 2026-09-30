import { Injectable, computed, inject } from '@angular/core';
import { Appointment, Invoice, LabReport, MedicalRecord, Patient, Prescription } from '../models';
import { ageFrom, formatTime12 } from '../utils/date.utils';
import { AuthService } from './auth.service';
import {
  AppointmentService, DepartmentService, DoctorService, InvoiceService, LabReportService,
  MedicalRecordService, PatientService, PrescriptionService
} from './hospital-data.service';

/**
 * Cross-entity lookups + role-scoped views.
 * Screens never filter by role themselves — they read the scoped signals here,
 * which guarantees a doctor only sees their own patients and a patient only their own data.
 */
@Injectable({ providedIn: 'root' })
export class HospitalFacade {
  private auth = inject(AuthService);
  readonly patients = inject(PatientService);
  readonly doctors = inject(DoctorService);
  readonly departments = inject(DepartmentService);
  readonly appointments = inject(AppointmentService);
  readonly records = inject(MedicalRecordService);
  readonly prescriptions = inject(PrescriptionService);
  readonly labs = inject(LabReportService);
  readonly invoices = inject(InvoiceService);

  // ── lookups ─────────────────────────────────────
  patient = (id?: string) => this.patients.byId(id);
  doctor = (id?: string) => this.doctors.byId(id);
  department = (id?: string) => this.departments.byId(id);
  patientName = (id?: string) => this.patients.byId(id)?.name ?? '—';
  doctorName = (id?: string) => this.doctors.byId(id)?.name ?? '—';
  departmentName = (id?: string) => this.departments.byId(id)?.name ?? '—';
  age = (p?: Patient) => (p ? ageFrom(p.dob) : 0);
  time12 = formatTime12;

  // ── role scoping ────────────────────────────────
  private scope<T extends { patientId: string; doctorId: string }>(list: T[]): T[] {
    const u = this.auth.user();
    if (!u) return [];
    if (u.role === 'patient') return list.filter(x => x.patientId === u.refId);
    if (u.role === 'doctor') return list.filter(x => x.doctorId === u.refId);
    return list;
  }

  readonly myAppointments = computed<Appointment[]>(() => this.scope(this.appointments.items()));
  readonly myRecords = computed<MedicalRecord[]>(() => this.scope(this.records.items()));
  readonly myPrescriptions = computed<Prescription[]>(() => this.scope(this.prescriptions.items()));
  readonly myLabs = computed<LabReport[]>(() => this.scope(this.labs.items()));
  readonly myInvoices = computed<Invoice[]>(() => this.scope(this.invoices.items()));

  /** Doctors see only patients they have appointments with ("assigned patients"). */
  readonly myPatients = computed<Patient[]>(() => {
    const u = this.auth.user();
    if (!u) return [];
    if (u.role === 'doctor') {
      const ids = new Set(this.appointments.items().filter(a => a.doctorId === u.refId).map(a => a.patientId));
      return this.patients.items().filter(p => ids.has(p.id));
    }
    if (u.role === 'patient') return this.patients.items().filter(p => p.id === u.refId);
    return this.patients.items();
  });

  readonly currentPatient = computed(() => {
    const u = this.auth.user();
    return u?.role === 'patient' ? this.patients.byId(u.refId) : undefined;
  });
}
