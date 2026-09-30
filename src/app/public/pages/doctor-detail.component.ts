import { Component, Input, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { AppointmentService, DepartmentService, DoctorService } from '../../core/services/hospital-data.service';
import { Weekday } from '../../core/models';
import { addDays, today, weekdayOf } from '../../core/utils/date.utils';
import { SHARED } from '../../shared';

@Component({
  selector: 'app-doctor-detail',
  standalone: true,
  imports: [NgIf, NgFor, RouterLink, ...SHARED],
  templateUrl: './doctor-detail.component.html',
  styles: [`
    .week { display: grid; grid-template-columns: repeat(7, 1fr); gap: 6px; }
    .wk { text-align: center; padding: 10px 4px; border-radius: 10px; background: var(--mn-canvas); color: var(--mn-muted); font-size: .8rem; }
    .wk b { display: block; } .wk small { font-size: .68rem; }
    .wk.on { background: var(--mn-primary-soft); color: var(--mn-primary); }
    @media (max-width: 575px) { .week { grid-template-columns: repeat(4, 1fr); } }
    .day-btn { min-width: 54px; line-height: 1.2; }
    .slots { display: grid; grid-template-columns: repeat(3, 1fr); gap: 6px; max-height: 220px; overflow-y: auto; }
    .slot { text-align: center; font-size: .78rem; font-weight: 600; padding: 7px 4px; border-radius: 8px; border: 1px solid var(--mn-line); color: var(--mn-primary); }
    .slot:hover { border-color: var(--mn-primary); background: var(--mn-primary-soft); }
    .slot.disabled { color: #b0b7c3; text-decoration: line-through; pointer-events: none; background: var(--mn-canvas); }
  `]
})
export class DoctorDetailComponent {
  private doctors = inject(DoctorService);
  private departments = inject(DepartmentService);
  private appointments = inject(AppointmentService);
  week: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  private idSig = signal('');
  @Input() set id(v: string) { this.idSig.set(v); this.selDate.set(this.nextDays().find(d => d.open)?.date ?? today()); }

  doctor = computed(() => this.doctors.byId(this.idSig()));
  dept = computed(() => this.departments.byId(this.doctor()?.departmentId));
  selDate = signal(today());

  nextDays = computed(() => {
    const d = this.doctor();
    return Array.from({ length: 10 }, (_, i) => {
      const date = addDays(today(), i);
      const dt = new Date(date + 'T00:00:00');
      return { date, wk: weekdayOf(date), num: dt.getDate(), open: !!d && d.availableDays.includes(weekdayOf(date)) };
    });
  });

  slots = computed(() => {
    this.appointments.items();
    const d = this.doctor();
    return d ? this.appointments.slotsFor(d.id, this.selDate()) : [];
  });
}
