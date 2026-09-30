import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Appointment } from '../../../core/models';
import { AuthService } from '../../../core/services/auth.service';
import { HospitalFacade } from '../../../core/services/hospital.facade';
import { ToastService } from '../../../core/services/toast.service';
import { addDays, today, weekdayOf } from '../../../core/utils/date.utils';
import { SHARED, toneFor } from '../../../shared';
import { alreadyShown } from '../../../core/services/api.service';
import { environment } from '../../../../environments/environment';

@Component({
  selector: 'app-book-appointment',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, ReactiveFormsModule, RouterLink, ...SHARED],
  templateUrl: './book-appointment.component.html',
  styleUrls: ['./book-appointment.component.scss']
})
export class BookAppointmentComponent implements OnInit {
  h = inject(HospitalFacade);
  auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);
  toneFor = toneFor;

  steps = ['Department', 'Doctor', 'Date', 'Time', 'Your details', 'Confirm'];
  step = signal(0);
  depId = signal('');
  docId = signal('');
  date = signal('');
  time = signal('');
  submitting = signal(false);
  agreed = signal(false);
  booked = signal<Appointment | null>(null);

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    phone: ['', [Validators.required, Validators.pattern(/^(\+91[\s-]?)?[6-9]\d{9}$/)]],
    email: ['', [Validators.required, Validators.email]],
    age: [null as number | null, [Validators.required, Validators.min(0), Validators.max(120)]],
    gender: ['', Validators.required],
    reason: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(300)]],
    type: ['New Consultation' as Appointment['type']]
  });

  dept = computed(() => this.h.department(this.depId()));
  doctor = computed(() => this.h.doctor(this.docId()));
  doctorsInDept = computed(() => this.h.doctors.byDepartment(this.depId()));
  days = computed(() => {
    const d = this.doctor();
    return Array.from({ length: 14 }, (_, i) => {
      const date = addDays(today(), i);
      const dt = new Date(date + 'T00:00:00');
      const open = !!d && d.availableDays.includes(weekdayOf(date));
      const free = open ? this.h.appointments.slotsFor(d!.id, date).filter(s => s.available).length : 0;
      return { date, wk: weekdayOf(date), num: dt.getDate(), month: dt.toLocaleString('en-IN', { month: 'short' }), open: open && free > 0, free };
    });
  });
  slots = computed(() => { this.h.appointments.items(); return this.doctor() ? this.h.appointments.slotsFor(this.docId(), this.date()) : []; });
  slotGroups = computed(() => {
    const s = this.slots();
    return [
      { label: 'Morning', icon: 'sunrise', items: s.filter(x => x.time < '12:00') },
      { label: 'Afternoon', icon: 'sun', items: s.filter(x => x.time >= '12:00' && x.time < '16:00') },
      { label: 'Evening', icon: 'sunset', items: s.filter(x => x.time >= '16:00') }
    ].filter(g => g.items.length);
  });

  ngOnInit() {
    this.h.departments.list().subscribe();
    const qp = this.route.snapshot.queryParamMap;
    const dep = qp.get('department'), doc = qp.get('doctor'), date = qp.get('date'), time = qp.get('time');
    if (dep && this.h.department(dep)) { this.depId.set(dep); this.step.set(1); }
    if (doc && this.h.doctor(doc)) { this.depId.set(this.h.doctor(doc)!.departmentId); this.docId.set(doc); this.step.set(2); }
    if (date && this.docId()) { this.date.set(date); this.step.set(3); }
    if (time && this.date() && this.slots().some(s => s.time === time && s.available)) { this.time.set(time); this.step.set(4); }

    const p = this.h.currentPatient();
    if (p) {
      this.form.patchValue({ name: p.name, phone: p.phone, email: p.email, age: this.h.age(p), gender: p.gender });
      ['name', 'email'].forEach(c => this.form.get(c)!.disable());
    }
  }

  canGo(i: number): boolean {
    return [true, !!this.depId(), !!this.docId(), !!this.date(), !!this.time(), this.form.valid][i];
  }

  go(i: number) { if (i <= this.step() || this.canGo(i)) this.step.set(i); }

  pickDept(id: string) { if (id !== this.depId()) { this.docId.set(''); this.date.set(''); this.time.set(''); } this.depId.set(id); this.step.set(1); }
  pickDoctor(id: string) { if (id !== this.docId()) { this.date.set(''); this.time.set(''); } this.docId.set(id); this.step.set(2); }
  pickDate(d: string) { if (d !== this.date()) this.time.set(''); this.date.set(d); this.step.set(3); }
  pickTime(t: string) { this.time.set(t); this.step.set(4); }

  toReview() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please complete your details'); return; }
    this.step.set(5);
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  confirm() {
    const v = this.form.getRawValue();
    const user = this.auth.user();
    const isPatient = user?.role === 'patient' && !!user.refId;
    const booking = {
      doctorId: this.docId(), departmentId: this.depId(), date: this.date(), time: this.time(),
      reason: v.reason.trim(), type: v.type
    };

    let request$;
    if (isPatient) {
      // Signed-in patient books for themselves
      request$ = this.h.appointments.book({ ...booking, patientId: user!.refId!, bookedBy: 'patient' });
    } else if (environment.useApi) {
      // Visitor (not logged in): the backend finds/creates the patient record
      request$ = this.h.appointments.bookAsGuest(
        { name: v.name.trim(), email: v.email.trim().toLowerCase(), phone: v.phone.trim(), gender: v.gender, age: v.age }, booking);
    } else {
      // Demo mode: create the patient locally, then book
      const patient = this.h.patients.findOrCreate({ name: v.name.trim(), email: v.email.trim().toLowerCase(), phone: v.phone.trim(), gender: v.gender as 'Male' | 'Female' | 'Other', dob: `${new Date().getFullYear() - (v.age ?? 30)}-01-01` });
      request$ = this.h.appointments.book({ ...booking, patientId: patient.id, bookedBy: 'online' });
    }

    this.submitting.set(true);
    request$.subscribe({
      next: a => { this.submitting.set(false); this.booked.set(a); this.toast.success('Appointment requested', `Your appointment ID is ${a.code}`); window.scrollTo({ top: 0 }); },
      error: (e: Error) => {
        this.submitting.set(false);
        if (!alreadyShown(e)) this.toast.error('Could not book', e.message);
        this.step.set(3);
      }
    });
  }


  restart() {
    this.booked.set(null); this.depId.set(''); this.docId.set(''); this.date.set(''); this.time.set(''); this.step.set(0);
    this.form.controls.reason.reset('');
  }
}
