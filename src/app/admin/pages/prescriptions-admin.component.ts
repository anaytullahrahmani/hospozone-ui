import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormArray, FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { MedicineLine, Prescription } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';
import { ClinicalContext } from './clinical-form.helpers';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-prescriptions-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './prescriptions-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class PrescriptionsAdminComponent implements OnInit {
  h = inject(HospitalFacade);
  ctx = new ClinicalContext();
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  view = signal<Prescription | null>(null);
  formOpen = signal(false);
  editing = signal<Prescription | null>(null);
  saving = signal(false);

  t = new TableState<Prescription>(this.h.myPrescriptions, {
    searchIn: r => [r.code, this.h.patientName(r.patientId), r.diagnosis, ...r.medicines.map(m => m.medicine)].join(' '),
    filterFns: { doc: (r, v) => r.doctorId === v },
    defaultSort: { key: 'date', dir: 'desc' }
  });

  medGroup = (m?: Partial<MedicineLine>) => this.fb.nonNullable.group({
    medicine: [m?.medicine ?? '', Validators.required], dosage: [m?.dosage ?? '1 tablet', Validators.required],
    frequency: [m?.frequency ?? 'Twice daily', Validators.required], duration: [m?.duration ?? '5 days', Validators.required], instructions: [m?.instructions ?? '']
  });
  form = this.fb.nonNullable.group({
    patientId: ['', Validators.required], doctorId: ['', Validators.required], date: [today(), Validators.required],
    appointmentId: [''], diagnosis: ['', Validators.required], advice: [''],
    medicines: this.fb.array([this.medGroup()])
  });
  get meds() { return this.form.controls.medicines as FormArray; }

  private pid = signal('');
  visits = computed(() => this.ctx.visitsFor(this.pid()));
  allergies = computed(() => this.h.patient(this.pid())?.allergies ?? []);

  constructor() { this.form.controls.patientId.valueChanges.subscribe(v => this.pid.set(v)); }

  ngOnInit() {
    const link = this.ctx.consumeDeepLink();
    if (link) this.openForm(null, link);
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }
  addMed() { this.meds.push(this.medGroup()); }

  openForm(r: Prescription | null, link?: { patientId: string; doctorId: string; appointmentId: string; date: string }) {
    this.editing.set(r);
    this.meds.clear();
    (r?.medicines.length ? r.medicines : [undefined]).forEach(m => this.meds.push(this.medGroup(m)));
    const rec = link?.appointmentId ? this.h.records.items().find(x => x.appointmentId === link.appointmentId) : undefined;
    this.form.patchValue(r
      ? { ...r, appointmentId: r.appointmentId ?? '', advice: r.advice ?? '' }
      : { patientId: link?.patientId ?? '', doctorId: link?.doctorId || this.ctx.myDoctorId(), date: link?.date || today(), appointmentId: link?.appointmentId ?? '', diagnosis: rec?.diagnosis ?? '', advice: '' });
    this.form.markAsUntouched();
    if (this.ctx.isDoctor()) this.form.controls.doctorId.disable(); else this.form.controls.doctorId.enable();
    this.pid.set(this.form.controls.patientId.value);
    this.formOpen.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please complete every medicine row'); return; }
    const v = this.form.getRawValue();
    const data = { ...v, appointmentId: v.appointmentId || undefined, medicines: v.medicines as MedicineLine[] };
    this.saving.set(true);
    const e = this.editing();
    (e ? this.h.prescriptions.update(e.id, data) : this.h.prescriptions.add(data)).pipe(stopSpinnerOnError(this.saving)).subscribe(rx => {
      this.saving.set(false); this.formOpen.set(false);
      this.toast.success(e ? 'Prescription updated' : 'Prescription issued', `${rx.code} sent to ${this.h.patientName(rx.patientId)}'s portal`);
    });
  }

  async remove(r: Prescription) {
    if (!(await this.confirm.ask({ title: 'Delete prescription?', message: `${r.code} will be removed from the patient's portal.`, confirmText: 'Delete', tone: 'danger' }))) return;
    this.h.prescriptions.remove(r.id).subscribe(() => this.toast.success('Prescription deleted'));
  }
  print() { window.print(); }
}
