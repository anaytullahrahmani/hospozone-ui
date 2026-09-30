import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Patient } from '../../core/models';
import { AuthService } from '../../core/services/auth.service';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { ageFrom } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { PatientFormComponent } from './patient-form.component';

@Component({
  selector: 'app-patients',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, RouterLink, PatientFormComponent, ...SHARED],
  templateUrl: './patients.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class PatientsComponent implements OnInit {
  h = inject(HospitalFacade);
  private auth = inject(AuthService);
  private confirm = inject(ConfirmService);
  private toast = inject(ToastService);
  bloods = ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-'];
  isAdmin = computed(() => this.auth.role() === 'admin');
  isDoctor = computed(() => this.auth.role() === 'doctor');
  canEdit = computed(() => this.auth.hasRole('admin', 'receptionist'));
  formOpen = signal(false);
  editing = signal<Patient | null>(null);
  age = (p: Patient) => ageFrom(p.dob);

  t = new TableState<Patient>(this.h.myPatients, {
    searchIn: p => [p.id, p.name, p.phone, p.email, p.city].join(' '),
    filterFns: { gender: (p, v) => p.gender === v, blood: (p, v) => p.bloodGroup === v, status: (p, v) => p.status === v },
    sortValue: (p, k) => k === 'age' ? ageFrom(p.dob) : (p as never)[k],
    defaultSort: { key: 'createdAt', dir: 'desc' }
  });

  ngOnInit() { this.h.patients.list().subscribe(); }
  openForm(p: Patient | null) { this.editing.set(p); this.formOpen.set(true); }

  async toggle(p: Patient) {
    const deact = p.status === 'Active';
    if (deact && !(await this.confirm.ask({ title: 'Deactivate patient?', message: `${p.name} won't be able to log in or book online until reactivated. History is kept.`, confirmText: 'Deactivate', tone: 'warning' }))) return;
    this.h.patients.update(p.id, { status: deact ? 'Inactive' : 'Active' }).subscribe(() => this.toast.success(deact ? 'Patient deactivated' : 'Patient activated'));
  }

  async remove(p: Patient) {
    const linked = this.h.appointments.items().some(a => a.patientId === p.id) || this.h.invoices.items().some(i => i.patientId === p.id);
    if (linked) {
      this.toast.warning('Cannot delete', 'This patient has appointments or bills. Deactivate the record instead to preserve medical history.');
      return;
    }
    if (!(await this.confirm.ask({ title: 'Delete patient?', message: `${p.name} (${p.id}) will be permanently removed. This cannot be undone.`, confirmText: 'Delete', tone: 'danger' }))) return;
    this.h.patients.remove(p.id).subscribe(() => this.toast.success('Patient deleted'));
  }
}
