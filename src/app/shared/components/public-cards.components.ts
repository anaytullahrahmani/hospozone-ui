import { ChangeDetectionStrategy, Component, Input, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Department, Doctor } from '../../core/models';
import { DepartmentService, DoctorService } from '../../core/services/hospital-data.service';
import { AvatarComponent } from './avatar.component';
import { InrPipe } from '../pipes/format.pipes';

/** Gradient pairs per department — our original "photo" treatment instead of stock imagery. */
export const DEPT_TONES: Record<string, [string, string]> = {
  cardiology: ['#fde2e4', '#e11d48'], neurology: ['#ede9fe', '#6d28d9'], orthopedics: ['#e0f2fe', '#0369a1'],
  pediatrics: ['#fef3c7', '#b45309'], gynecology: ['#fce7f3', '#be185d'], dermatology: ['#ffedd5', '#c2410c'],
  ent: ['#dcfce7', '#15803d'], 'general-medicine': ['#e6f4f3', '#0d7c7a'], dentistry: ['#e0e7ff', '#4338ca'],
  radiology: ['#f1f5f9', '#334155'], emergency: ['#fee2e2', '#b91c1c'], 'general-surgery': ['#ccfbf1', '#0f766e']
};
export const toneFor = (key: string): [string, string] => DEPT_TONES[key] ?? ['#e6f4f3', '#0d7c7a'];

/** Two-line heading used across public sections (title + muted subtitle + optional link). */
@Component({
  selector: 'app-section-header',
  standalone: true,
  imports: [NgIf, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './section-header.component.html',
  styles: [`
    .eyebrow { display: inline-block; font-size: .75rem; font-weight: 700; color: var(--mn-primary); text-transform: uppercase; letter-spacing: .08em; margin-bottom: 6px; }
    .sec-title { font-size: clamp(1.35rem, 2.4vw, 1.75rem); margin-bottom: 4px; }
  `]
})
export class SectionHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
  @Input() eyebrow = '';
  @Input() link?: string;
  @Input() linkText = 'See all';
}

@Component({
  selector: 'app-doctor-card',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, AvatarComponent, InrPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './doctor-card.component.html',
  styleUrls: ['./cards.scss']
})
export class DoctorCardComponent {
  @Input({ required: true }) doctor!: Doctor;
  @Input() compact = false;
  private deps = inject(DepartmentService);
  get dept() { return this.deps.byId(this.doctor.departmentId); }
}

@Component({
  selector: 'app-department-card',
  standalone: true,
  imports: [NgIf, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './department-card.component.html',
  styleUrls: ['./cards.scss']
})
export class DepartmentCardComponent {
  @Input({ required: true }) department!: Department;
  @Input() showCount = true;
  private docs = inject(DoctorService);
  get tone() { return toneFor(this.department.slug); }
  get doctorCount() { return this.docs.byDepartment(this.department.id).length; }
}
