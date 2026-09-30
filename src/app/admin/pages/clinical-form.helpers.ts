import { computed, inject, Signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';
import { HospitalFacade } from '../../core/services/hospital.facade';

/**
 * Shared behaviour for clinical create-forms (records, prescriptions, labs):
 * - doctors are locked to themselves
 * - patients are limited to the doctor's assigned patients
 * - deep links like ?new=1&appointment=APT-20012 or ?new=1&patient=PAT-1001 prefill the form
 */
export class ClinicalContext {
  private auth = inject(AuthService);
  private h = inject(HospitalFacade);
  private route = inject(ActivatedRoute);
  private router = inject(Router);

  readonly isDoctor = computed(() => this.auth.role() === 'doctor');
  readonly myDoctorId = computed(() => (this.isDoctor() ? this.auth.user()?.refId ?? '' : ''));
  readonly patientOptions = computed(() => this.h.myPatients().filter(p => p.status === 'Active' || this.isDoctor()));
  readonly doctorOptions = computed(() => (this.isDoctor() ? this.h.doctors.items().filter(d => d.id === this.myDoctorId()) : this.h.doctors.activeDoctors()));

  /** Completed / confirmed visits for a patient (scoped), newest first */
  visitsFor(patientId: string, doctorId?: string) {
    return this.h.myAppointments()
      .filter(a => a.patientId === patientId && (!doctorId || a.doctorId === doctorId) && (a.status === 'Completed' || a.status === 'Confirmed'))
      .sort((a, b) => b.date.localeCompare(a.date));
  }

  /** Reads the deep-link once, clears it from the URL, returns prefill values or null. */
  consumeDeepLink(): { patientId: string; doctorId: string; appointmentId: string; date: string } | null {
    const qp = this.route.snapshot.queryParamMap;
    if (!qp.get('new')) return null;
    this.router.navigate([], { queryParams: {}, replaceUrl: true });
    const appt = this.h.appointments.byId(qp.get('appointment'));
    return {
      patientId: appt?.patientId ?? qp.get('patient') ?? '',
      doctorId: appt?.doctorId ?? this.myDoctorId(),
      appointmentId: appt?.id ?? '',
      date: appt?.date ?? ''
    };
  }
}

export type Sig<T> = Signal<T>;
