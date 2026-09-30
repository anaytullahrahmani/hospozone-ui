import { Component, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { AbstractControl, FormBuilder, ReactiveFormsModule, ValidationErrors, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../core/services/auth.service';
import { ToastService } from '../core/services/toast.service';
import { today } from '../core/utils/date.utils';
import { APP_CONFIG } from '../core/config/app-config';
import { AppCreditComponent } from '../shared/components/app-credit.component';

const match = (g: AbstractControl): ValidationErrors | null =>
  g.get('password')?.value === g.get('confirm')?.value ? null : { mismatch: true };

@Component({
  selector: 'app-register',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink, AppCreditComponent],
  templateUrl: './register.component.html',
  styleUrls: ['./auth.scss']
})
export class RegisterComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private toast = inject(ToastService);
  app = APP_CONFIG;
  max = today();
  loading = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    dob: ['', Validators.required],
    gender: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern(/^(\+91[\s-]?)?[6-9]\d{9}$/)]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    confirm: ['', Validators.required]
  }, { validators: match });

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && x.touched; }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const v = this.form.getRawValue();
    this.loading.set(true);
    this.auth.register({ name: v.name.trim(), email: v.email, phone: v.phone, password: v.password, gender: v.gender as 'Male' | 'Female' | 'Other', dob: v.dob }).subscribe({
      next: () => { this.toast.success('Account created', 'Complete your profile to speed up future bookings.'); this.router.navigateByUrl('/patient/profile'); },
      error: (e: Error) => { this.loading.set(false); this.error.set(e.message); }
    });
  }
}
