import { Component, inject, signal } from '@angular/core';
import { NgIf } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { HOSPITAL_INFO } from '../../core/data/seed-data';
import { ToastService } from '../../core/services/toast.service';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [NgIf, ReactiveFormsModule, RouterLink],
  templateUrl: './contact.component.html',
  styles: [`
    .ci { display: flex; gap: 14px; margin-bottom: 16px; font-size: .9rem; }
    .ci i { font-size: 1.2rem; color: var(--mn-primary); }
    .ci b { display: block; font-size: .78rem; color: var(--mn-muted); font-weight: 600; }
    .map-ph { height: 200px; border-radius: 12px; background: repeating-linear-gradient(45deg, #eef1f5 0 10px, #f6f7f9 10px 20px); display: flex; flex-direction: column; align-items: center; justify-content: center; color: var(--mn-muted); font-size: .85rem; gap: 4px; }
    .map-ph i { color: var(--mn-emergency); font-size: 2rem; }
  `]
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  info = HOSPITAL_INFO;
  sending = signal(false);
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]],
    phone: ['', [Validators.required, Validators.pattern(/^(\+91[\s-]?)?[6-9]\d{9}$/)]],
    email: ['', [Validators.required, Validators.email]],
    topic: ['General enquiry'],
    message: ['', [Validators.required, Validators.minLength(15)]]
  });
  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }
  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please fix the highlighted fields'); return; }
    this.sending.set(true);
    setTimeout(() => {
      this.sending.set(false);
      this.toast.success('Message sent', 'Our team will get back to you within one working day.');
      this.form.reset({ topic: 'General enquiry' });
    }, 700);
  }
}
