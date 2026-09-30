import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { AuthService, DEMO_ACCOUNTS } from '../core/services/auth.service';
import { ToastService } from '../core/services/toast.service';
import { User } from '../core/models';
import { APP_CONFIG } from '../core/config/app-config';
import { AppCreditComponent } from '../shared/components/app-credit.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [NgIf, NgFor, ReactiveFormsModule, RouterLink, AppCreditComponent],
  templateUrl: './login.component.html',
  styleUrls: ['./auth.scss']
})
export class LoginComponent implements OnInit {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private toast = inject(ToastService);

  app = APP_CONFIG;
  isStaff = false;
  loading = signal(false);
  error = signal('');
  showPw = signal(false);
  demos: { label: string; email: string; password: string }[] = [];
  feats: { icon: string; t: string; d: string }[] = [];

  form = this.fb.nonNullable.group({ email: ['', [Validators.required, Validators.email]], password: ['', Validators.required] });

  ngOnInit() {
    this.route.data.subscribe(d => {
      this.isStaff = d['portal'] === 'staff';
      this.error.set('');
      this.form.reset();
      this.demos = this.isStaff
        ? [{ label: 'Administrator', ...DEMO_ACCOUNTS.admin }, { label: 'Doctor (Dr. Arjun Mehta)', ...DEMO_ACCOUNTS.doctor }, { label: 'Receptionist', ...DEMO_ACCOUNTS.receptionist }]
        : [{ label: 'Patient (Aarav Sharma)', ...DEMO_ACCOUNTS.patient }];
      this.feats = this.isStaff
        ? [{ icon: 'speedometer2', t: 'Live dashboard', d: 'Appointments, revenue and occupancy at a glance' }, { icon: 'shield-check', t: 'Role-based access', d: 'Everyone sees exactly what they need' }, { icon: 'lightning', t: 'Connected workflow', d: 'Booking → consult → prescription → bill' }]
        : [{ icon: 'calendar-check', t: 'Manage appointments', d: 'Book, track and cancel visits' }, { icon: 'file-earmark-medical', t: 'Reports & prescriptions', d: 'Available the moment they are ready' }, { icon: 'wallet2', t: 'Bills & payments', d: 'Itemised invoices and payment history' }];
    });
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && x.touched; }
  fill(email: string, password: string) { this.form.setValue({ email, password }); this.error.set(''); }
  forgot() { this.toast.info('Password reset', 'In the demo, use the accounts listed below the form.'); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { email, password } = this.form.getRawValue();
    this.loading.set(true); this.error.set('');
    const req = this.isStaff ? this.auth.loginStaff(email, password) : this.auth.loginPatient(email, password);
    req.subscribe({
      next: (u: User) => {
        this.loading.set(false);
        this.toast.success(`Welcome, ${u.name.split(' ')[0]}!`);
        const ret = this.route.snapshot.queryParamMap.get('returnUrl');
        const allowed = ret && (u.role === 'patient' ? !ret.startsWith('/admin') : !ret.startsWith('/patient'));
        this.router.navigateByUrl(allowed ? ret! : this.auth.homeFor(u.role));
      },
      error: (e: Error) => { this.loading.set(false); this.error.set(e.message); }
    });
  }
}
