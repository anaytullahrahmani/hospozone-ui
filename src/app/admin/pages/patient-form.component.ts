import { Component, EventEmitter, Input, OnChanges, Output, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BloodGroup, Patient } from '../../core/models';
import { PatientService } from '../../core/services/hospital-data.service';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { ModalComponent } from '../../shared/components/modal.component';
import { stopSpinnerOnError } from '../../shared/operators';

const PHONE = /^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/;

/** Add / edit patient modal — used by Patients list and Patient details. */
@Component({
  selector: 'app-patient-form',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, ModalComponent],
  templateUrl: './patient-form.component.html'
})
export class PatientFormComponent implements OnChanges {
  @Input() open = false;
  @Input() patient: Patient | null = null;
  @Output() closed = new EventEmitter<void>();
  @Output() saved = new EventEmitter<Patient>();

  private fb = inject(FormBuilder);
  private svc = inject(PatientService);
  private toast = inject(ToastService);
  saving = signal(false);
  max = today();
  groups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    dob: ['', Validators.required],
    gender: ['Male'],
    bloodGroup: ['O+' as BloodGroup],
    status: ['Active'],
    heightCm: [null as number | null], weightKg: [null as number | null],
    phone: ['', [Validators.required, Validators.pattern(PHONE)]],
    email: ['', [Validators.required, Validators.email]],
    address: [''], city: [''],
    emergencyContact: this.fb.nonNullable.group({ name: [''], relation: [''], phone: [''] }),
    allergies: [''], chronicConditions: ['']
  });

  ngOnChanges() {
    if (!this.open) return;
    const p = this.patient;
    this.form.reset(p
      ? { ...p, heightCm: p.heightCm ?? null, weightKg: p.weightKg ?? null, allergies: p.allergies.join(', '), chronicConditions: p.chronicConditions.join(', ') } as never
      : { gender: 'Male', bloodGroup: 'O+', status: 'Active' } as never);
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  save() {
    const email = this.form.controls.email.value.trim().toLowerCase();
    if (this.svc.items().some(p => p.email.toLowerCase() === email && p.id !== this.patient?.id)) this.form.controls.email.setErrors({ taken: true });
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please fix the highlighted fields'); return; }
    const v = this.form.getRawValue();
    const split = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean);
    const data = { ...v, email, gender: v.gender as Patient['gender'], status: v.status as Patient['status'], heightCm: v.heightCm ?? undefined, weightKg: v.weightKg ?? undefined, allergies: split(v.allergies), chronicConditions: split(v.chronicConditions) };
    this.saving.set(true);
    const req = this.patient ? this.svc.update(this.patient.id, data) : this.svc.create(data as Omit<Patient, 'id' | 'createdAt'>);
    req.pipe(stopSpinnerOnError(this.saving)).subscribe(p => {
      this.saving.set(false);
      this.toast.success(this.patient ? 'Patient updated' : 'Patient registered', `${p.name} · ${p.id}`);
      this.saved.emit(p); this.closed.emit();
    });
  }
}
