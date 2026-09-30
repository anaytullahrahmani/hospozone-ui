import { Component, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { Staff, StaffRole } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { StaffService } from '../../core/services/hospital-data.service';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-staff-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, ...SHARED],
  templateUrl: './staff-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class StaffAdminComponent {
  h = inject(HospitalFacade);
  private svc = inject(StaffService);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  today = today();
  roles: StaffRole[] = ['Receptionist', 'Nurse', 'Lab Technician', 'Pharmacist', 'Administrator', 'Support Staff'];
  formOpen = signal(false); editing = signal<Staff | null>(null); saving = signal(false);

  t = new TableState<Staff>(this.svc.items, {
    searchIn: s => [s.name, s.email, s.phone, s.id].join(' '),
    filterFns: { role: (s, v) => s.role === v, dep: (s, v) => s.departmentId === v, status: (s, v) => s.status === v },
    defaultSort: { key: 'name', dir: 'asc' }
  });
  countRole = (r: string) => this.svc.items().filter(s => s.role === r).length;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(3)]], role: ['Nurse' as StaffRole], departmentId: [''],
    email: ['', [Validators.required, Validators.email]], phone: ['', [Validators.required, Validators.pattern(/^(\+91[\s-]?)?[6-9]\d{4}\s?\d{5}$/)]],
    shift: ['Morning' as Staff['shift']], joinedOn: [today()]
  });
  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  openForm(s: Staff | null) {
    this.editing.set(s);
    this.form.reset(s ? { ...s, departmentId: s.departmentId ?? '' } : { role: 'Nurse', shift: 'Morning', joinedOn: today() });
    this.formOpen.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please fix the highlighted fields'); return; }
    const v = this.form.getRawValue();
    const data = { ...v, departmentId: v.departmentId || undefined };
    this.saving.set(true);
    const e = this.editing();
    (e ? this.svc.update(e.id, data) : this.svc.create({ ...data, status: 'Active' })).pipe(stopSpinnerOnError(this.saving)).subscribe(s => {
      this.saving.set(false); this.formOpen.set(false); this.toast.success(e ? 'Staff updated' : 'Staff added', `${s.name} · ${s.role}`);
    });
  }

  toggle(s: Staff) {
    const next = s.status === 'Active' ? 'Inactive' : 'Active';
    this.svc.update(s.id, { status: next }).subscribe(() => this.toast.success(`${s.name} ${next === 'Active' ? 'activated' : 'deactivated'}`));
  }

  async remove(s: Staff) {
    if (!(await this.confirm.ask({ title: 'Remove staff member?', message: `${s.name} will be permanently removed from the directory.`, confirmText: 'Remove', tone: 'danger' }))) return;
    this.svc.remove(s.id).subscribe(() => this.toast.success('Staff removed'));
  }
}
