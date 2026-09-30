import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Doctor, Weekday } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { HOSPITAL_NAME } from '../../core/config/app-config';
import { stopSpinnerOnError } from '../../shared/operators';

const DAYS: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

@Component({
  selector: 'app-doctors-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, RouterLink, ...SHARED],
  templateUrl: './doctors-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class DoctorsAdminComponent implements OnInit {
  h = inject(HospitalFacade);
  private auth = inject(AuthService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  days = DAYS;
  isAdmin = computed(() => this.auth.role() === 'admin');
  formOpen = signal(false);
  editing = signal<Doctor | null>(null);
  saving = signal(false);
  triedSave = signal(false);
  selDays = signal<Weekday[]>([]);
  viewAppts = signal<Doctor | null>(null);
  docAppts = computed(() => {
    const d = this.viewAppts();
    return d ? this.h.appointments.items().filter(a => a.doctorId === d.id).sort((a, b) => b.date.localeCompare(a.date)) : [];
  });

  t = new TableState<Doctor>(this.h.doctors.items, {
    searchIn: d => [d.name, d.specialization, d.qualification, d.id].join(' '),
    filterFns: { dep: (d, v) => d.departmentId === v, status: (d, v) => d.status === v, day: (d, v) => d.availableDays.includes(v as Weekday) },
    defaultSort: { key: 'name', dir: 'asc' }
  });

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.pattern(/^Dr\.\s.{3,}/)]],
    gender: ['Male'],
    departmentId: ['', Validators.required],
    qualification: ['', Validators.required],
    specialization: ['', Validators.required],
    experienceYears: [5, [Validators.required, Validators.min(0), Validators.max(60)]],
    consultationFee: [800, [Validators.required, Validators.min(100), Validators.max(10000)]],
    room: ['', Validators.required],
    slotMinutes: [20],
    email: ['', [Validators.required, Validators.email]],
    phone: [''],
    startTime: ['09:00', Validators.required],
    endTime: ['14:00', Validators.required],
    acceptingAppointments: [true],
    active: [true],
    about: [''], languages: ['English, Hindi'], photo: ['']
  }, { validators: g => (g.get('startTime')!.value < g.get('endTime')!.value ? null : { timeOrder: true }) });

  ngOnInit() { this.h.doctors.list().subscribe(); }
  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }
  toggleDay(d: Weekday) { this.selDays.update(s => (s.includes(d) ? s.filter(x => x !== d) : DAYS.filter(x => x === d || s.includes(x)))); }

  openForm(d: Doctor | null) {
    this.editing.set(d);
    this.triedSave.set(false);
    this.selDays.set(d ? [...d.availableDays] : ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
    this.form.reset(d ? { ...d, active: d.status === 'Active', languages: d.languages.join(', ') } as never : undefined);
    this.formOpen.set(true);
  }

  save() {
    this.triedSave.set(true);
    if (this.form.invalid || !this.selDays().length) { this.form.markAllAsTouched(); this.toast.error('Please complete the required fields'); return; }
    const v = this.form.getRawValue();
    const email = v.email.trim().toLowerCase();
    if (this.h.doctors.items().some(d => d.email.toLowerCase() === email && d.id !== this.editing()?.id)) { this.toast.error('Email already used by another doctor'); return; }
    const { active, languages, ...rest } = v;
    const data: Partial<Doctor> = {
      ...rest, email, status: active ? 'Active' : 'Inactive', availableDays: this.selDays(),
      languages: languages.split(',').map(s => s.trim()).filter(Boolean), photo: v.photo.trim(),
      gender: v.gender as Doctor['gender']
    };
    this.saving.set(true);
    const e = this.editing();
    const req = e ? this.h.doctors.update(e.id, data) : this.h.doctors.create({
      ...data, about: data.about || `${data.name} is a ${data.specialization} at ${HOSPITAL_NAME}.`,
      education: [{ degree: data.qualification!, institute: '—', year: new Date().getFullYear() - (data.experienceYears ?? 0) }],
      experience: [{ role: data.specialization!, place: HOSPITAL_NAME, years: `${new Date().getFullYear()} – Present` }],
      rating: 4.5, createdAt: today()
    } as Omit<Doctor, 'id' | 'createdAt'>);
    req.pipe(stopSpinnerOnError(this.saving)).subscribe(d => {
      this.saving.set(false); this.formOpen.set(false);
      this.toast.success(e ? 'Doctor updated' : 'Doctor added', e ? d.name : `${d.name} is now listed on the website and bookable.`);
    });
  }

  async toggle(d: Doctor) {
    const deact = d.status === 'Active';
    if (deact) {
      const future = this.h.appointments.items().filter(a => a.doctorId === d.id && a.date >= today() && (a.status === 'Pending' || a.status === 'Confirmed')).length;
      const ok = await this.confirm.ask({ title: 'Deactivate doctor?', message: `${d.name} will be hidden from the website and online booking.${future ? ` They have ${future} upcoming appointment(s) that should be reassigned.` : ''}`, confirmText: 'Deactivate', tone: 'warning' });
      if (!ok) return;
    }
    this.h.doctors.update(d.id, { status: deact ? 'Inactive' : 'Active' }).subscribe(() => this.toast.success(deact ? 'Doctor deactivated' : 'Doctor activated'));
  }
}
