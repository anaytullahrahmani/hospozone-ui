import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Weekday } from '../../core/models';
import { DepartmentService, DoctorService } from '../../core/services/hospital-data.service';
import { SHARED } from '../../shared';

@Component({
  selector: 'app-doctors',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, RouterLink, ...SHARED],
  templateUrl: './doctors.component.html'
})
export class DoctorsComponent implements OnInit {
  doctors = inject(DoctorService);
  departments = inject(DepartmentService);
  private route = inject(ActivatedRoute);
  days: Weekday[] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

  q = signal('');
  dep = signal('');
  day = signal('');
  gender = signal('');
  sort = signal('rating');

  results = computed(() => {
    const q = this.q().toLowerCase().trim();
    const deps = new Map(this.departments.items().map(d => [d.id, d.name.toLowerCase()]));
    let list = this.doctors.activeDoctors().filter(d =>
      (!q || [d.name, d.specialization, d.qualification, deps.get(d.departmentId) ?? ''].join(' ').toLowerCase().includes(q)) &&
      (!this.dep() || d.departmentId === this.dep()) &&
      (!this.day() || d.availableDays.includes(this.day() as Weekday)) &&
      (!this.gender() || d.gender === this.gender()));
    const s = this.sort();
    list = [...list].sort((a, b) => s === 'exp' ? b.experienceYears - a.experienceYears : s === 'feeAsc' ? a.consultationFee - b.consultationFee : s === 'feeDesc' ? b.consultationFee - a.consultationFee : b.rating - a.rating);
    return list;
  });

  ngOnInit() {
    const qp = this.route.snapshot.queryParamMap;
    this.q.set(qp.get('q') ?? '');
    this.dep.set(qp.get('department') ?? '');
    this.doctors.list().subscribe();
  }

  reset() { this.q.set(''); this.dep.set(''); this.day.set(''); this.gender.set(''); }
}
