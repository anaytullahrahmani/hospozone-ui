import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Department } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { SHARED, toneFor } from '../../shared';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-departments-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, RouterLink, ...SHARED],
  templateUrl: './departments-admin.component.html',
  styleUrls: ['./admin-pages.scss'],
  styles: [`.ico-prev { width: 44px; height: 38px; border-radius: 10px; background: var(--mn-primary-soft); color: var(--mn-primary); display: inline-flex; align-items: center; justify-content: center; font-size: 1.2rem; } .min-w-0 { min-width: 0; }`]
})
export class DepartmentsAdminComponent {
  h = inject(HospitalFacade);
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  tone = toneFor;
  icons = ['heart-pulse', 'activity', 'person-walking', 'balloon-heart', 'gender-female', 'droplet-half', 'ear', 'clipboard2-pulse', 'emoji-smile', 'radioactive', 'truck-front', 'bandaid', 'eye', 'lungs', 'capsule', 'hospital', 'virus'];
  q = signal(''); status = signal('');
  formOpen = signal(false); editing = signal<Department | null>(null); saving = signal(false);
  services = signal<string[]>([]); facilities = signal<string[]>([]);
  newService = ''; newFacility = '';
  manage = signal<Department | null>(null);
  assignId = '';

  list = computed(() => this.h.departments.items().filter(d =>
    (!this.q() || d.name.toLowerCase().includes(this.q().toLowerCase())) && (!this.status() || d.status === this.status())));
  doctorsIn = (id: string) => this.h.doctors.items().filter(d => d.departmentId === id);
  others = (id: string) => this.h.doctors.items().filter(d => d.departmentId !== id);
  apptCount = (id: string) => this.h.appointments.items().filter(a => a.departmentId === id).length;

  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.minLength(2)]], icon: ['hospital'], floor: ['', Validators.required],
    headDoctorId: [''], shortDescription: ['', Validators.required], description: ['', [Validators.required, Validators.minLength(20)]]
  });
  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  openForm(d: Department | null) {
    this.editing.set(d);
    this.form.reset(d ? { ...d, headDoctorId: d.headDoctorId ?? '' } : undefined);
    this.services.set(d ? [...d.services] : []); this.facilities.set(d ? [...d.facilities] : []);
    this.formOpen.set(true);
  }
  addItem(k: 'services' | 'facilities') {
    const v = (k === 'services' ? this.newService : this.newFacility).trim();
    if (!v) return;
    this[k].update(l => [...l, v]);
    if (k === 'services') this.newService = ''; else this.newFacility = '';
  }
  removeItem(k: 'services' | 'facilities', i: number) { this[k].update(l => l.filter((_, j) => j !== i)); }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please complete required fields'); return; }
    const v = this.form.getRawValue();
    const slug = v.name.toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
    if (this.h.departments.items().some(d => d.slug === slug && d.id !== this.editing()?.id)) { this.toast.error('A department with this name already exists'); return; }
    const data = { ...v, slug, headDoctorId: v.headDoctorId || undefined, services: this.services(), facilities: this.facilities() };
    this.saving.set(true);
    const e = this.editing();
    const req = e ? this.h.departments.update(e.id, data) : this.h.departments.create({ ...data, image: slug, status: 'Active' } as Omit<Department, 'id' | 'createdAt'>);
    req.pipe(stopSpinnerOnError(this.saving)).subscribe(d => { this.saving.set(false); this.formOpen.set(false); this.toast.success(e ? 'Department updated' : 'Department created', d.name); });
  }

  async toggle(d: Department) {
    const deact = d.status === 'Active';
    if (deact && !(await this.confirm.ask({ title: 'Deactivate department?', message: `${d.name} and its doctors will be hidden from the website and online booking.`, confirmText: 'Deactivate', tone: 'warning' }))) return;
    this.h.departments.update(d.id, { status: deact ? 'Inactive' : 'Active' }).subscribe(() => this.toast.success(`Department ${deact ? 'deactivated' : 'activated'}`));
  }

  async remove(d: Department) {
    if (this.doctorsIn(d.id).length || this.apptCount(d.id)) { this.toast.warning('Cannot delete', 'Move its doctors and keep appointment history — deactivate instead.'); return; }
    if (!(await this.confirm.ask({ title: 'Delete department?', message: `${d.name} will be permanently removed.`, confirmText: 'Delete', tone: 'danger' }))) return;
    this.h.departments.remove(d.id).subscribe(() => this.toast.success('Department deleted'));
  }

  assign(m: Department) {
    const doc = this.h.doctor(this.assignId);
    if (!doc) return;
    this.h.doctors.update(doc.id, { departmentId: m.id }).subscribe(() => { this.toast.success(`${doc.name} assigned to ${m.name}`); this.assignId = ''; });
  }
}
