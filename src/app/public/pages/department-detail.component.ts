import { Component, Input, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { DepartmentService, DoctorService } from '../../core/services/hospital-data.service';
import { SHARED, toneFor } from '../../shared';

@Component({
  selector: 'app-department-detail',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ...SHARED],
  templateUrl: './department-detail.component.html',
  styles: [`
    .dep-ico { width: 52px; height: 52px; border-radius: 14px; display: inline-flex; align-items: center; justify-content: center; font-size: 1.5rem; }
    .badge-floor { display: inline-flex; align-items: center; padding: 6px 14px; border-radius: 50rem; background: rgba(255,255,255,.15); font-size: .85rem; }
    .check { list-style: none; padding: 0; margin: 0; display: grid; gap: 8px; font-size: .9rem; }
    .check i { color: var(--mn-primary); margin-right: 8px; }
    .cta-side { background: linear-gradient(180deg, var(--mn-primary-soft), #fff); }
  `]
})
export class DepartmentDetailComponent {
  private departments = inject(DepartmentService);
  private docs = inject(DoctorService);
  private slugSig = signal('');
  @Input() set slug(v: string) { this.slugSig.set(v); }
  dep = computed(() => this.departments.items().find(d => d.slug === this.slugSig() && d.status === 'Active'));
  doctors = computed(() => { const d = this.dep(); return d ? this.docs.byDepartment(d.id) : []; });
  tone = computed(() => toneFor(this.dep()?.slug ?? ''));
}
