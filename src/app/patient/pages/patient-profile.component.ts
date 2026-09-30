import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { BloodGroup, Patient } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { SHARED } from '../../shared';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-patient-profile',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, ...SHARED],
  templateUrl: './patient-profile.component.html'
})
export class PatientProfileComponent implements OnInit {
  h = inject(HospitalFacade);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  max = today();
  saving = signal(false);
  groups: BloodGroup[] = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    dob: ['', Validators.required],
    gender: ['Male'],
    phone: ['', [Validators.required, Validators.pattern(/^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/)]],
    email: [{ value: '', disabled: true }],
    address: [''], city: [''],
    emergencyContact: this.fb.nonNullable.group({ name: [''], relation: [''], phone: [''] }),
    bloodGroup: ['O+' as BloodGroup], heightCm: [null as number | null], weightKg: [null as number | null],
    allergies: [''], chronicConditions: ['']
  });

  ngOnInit() { this.load(); }

  load() {
    const p = this.h.currentPatient();
    if (!p) return;
    this.form.reset({ ...p, heightCm: p.heightCm ?? null, weightKg: p.weightKg ?? null, allergies: p.allergies.join(', '), chronicConditions: p.chronicConditions.join(', ') } as never);
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please fix the highlighted fields'); return; }
    const v = this.form.getRawValue();
    const split = (s: string) => s.split(',').map(x => x.trim()).filter(Boolean);
    this.saving.set(true);
    const patch: Partial<Patient> = { ...v, gender: v.gender as Patient['gender'], heightCm: v.heightCm ?? undefined, weightKg: v.weightKg ?? undefined, allergies: split(v.allergies), chronicConditions: split(v.chronicConditions) };
    delete (patch as { email?: string }).email;
    this.h.patients.update(this.h.currentPatient()!.id, patch).pipe(stopSpinnerOnError(this.saving)).subscribe(() => {
      this.saving.set(false); this.form.markAsPristine(); this.toast.success('Profile updated');
    });
  }
}
