import { Component, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { HOSPITAL_INFO } from '../../core/data/seed-data';
import { ConfirmService } from '../../core/services/confirm.service';
import { StorageService } from '../../core/services/storage.service';
import { ToastService } from '../../core/services/toast.service';
import { SHARED } from '../../shared';
import { environment } from '../../../environments/environment';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, ...SHARED],
  templateUrl: './settings.component.html'
})
export class SettingsComponent {
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  private storage = inject(StorageService);
  form = this.fb.nonNullable.group({
    name: [HOSPITAL_INFO.name, Validators.required], email: [HOSPITAL_INFO.email], phone: [HOSPITAL_INFO.phone],
    emergency: [HOSPITAL_INFO.emergency], address: [HOSPITAL_INFO.address],
    window: [30], cancelHours: [2], tax: [5], autoConfirm: [false], sms: [true], email2: [true]
  });
  useApi = environment.useApi;
  perms = [
    { role: 'Admin', access: 'Full access to every module' },
    { role: 'Doctor', access: 'Dashboard, own patients, appointments, records, prescriptions, labs' },
    { role: 'Receptionist', access: 'Patients, doctors, appointments, billing, payments' },
    { role: 'Patient', access: 'Own profile, appointments, records, prescriptions, labs, bills' }
  ];

  constructor() {
    const saved = this.storage.read<Record<string, unknown>>('settings');
    if (saved) this.form.patchValue(saved);
  }

  save() {
    this.storage.write('settings', this.form.getRawValue());
    this.form.markAsPristine();
    this.toast.success('Settings saved');
  }

  async reset() {
    if (!(await this.confirm.ask({ title: 'Reset all demo data?', message: 'Every change made in this browser will be lost and you will be signed out.', confirmText: 'Reset everything', tone: 'danger' }))) return;
    this.storage.resetAll();
    location.href = '/';
  }
}
