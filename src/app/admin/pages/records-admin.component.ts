import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MedicalRecord } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { addDays, today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';
import { ClinicalContext } from './clinical-form.helpers';
import { stopSpinnerOnError } from '../../shared/operators';

@Component({
  selector: 'app-records-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, RouterLink, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './records-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class RecordsAdminComponent implements OnInit {
  h = inject(HospitalFacade);
  ctx = new ClinicalContext();
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  today = today();
  sel = signal<MedicalRecord | null>(null);
  formOpen = signal(false);
  editing = signal<MedicalRecord | null>(null);
  saving = signal(false);

  t = new TableState<MedicalRecord>(this.h.myRecords, {
    searchIn: r => [this.h.patientName(r.patientId), r.diagnosis, r.symptoms.join(' '), r.id].join(' '),
    filterFns: { doc: (r, v) => r.doctorId === v },
    defaultSort: { key: 'visitDate', dir: 'desc' }
  });
  history = computed(() => {
    const s = this.sel();
    return s ? this.h.myRecords().filter(r => r.patientId === s.patientId).sort((a, b) => b.visitDate.localeCompare(a.visitDate)) : [];
  });

  form = this.fb.nonNullable.group({
    patientId: ['', Validators.required], doctorId: ['', Validators.required], appointmentId: [''],
    visitDate: [today(), Validators.required], followUpDate: [''],
    symptoms: ['', Validators.required], diagnosis: ['', [Validators.required, Validators.minLength(3)]],
    bp: [''], pulse: [null as number | null], tempF: [null as number | null], spo2: [null as number | null],
    medicalHistory: [''], doctorNotes: [''], treatment: ['', Validators.required]
  });
  private pid = signal('');
  visits = computed(() => this.ctx.visitsFor(this.pid()));

  constructor() { this.form.controls.patientId.valueChanges.subscribe(v => this.pid.set(v)); }

  ngOnInit() {
    const link = this.ctx.consumeDeepLink();
    if (link) this.openForm(null, link);
    else this.sel.set([...this.h.myRecords()].sort((a, b) => b.visitDate.localeCompare(a.visitDate))[0] ?? null);
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }

  openForm(r: MedicalRecord | null, link?: { patientId: string; doctorId: string; appointmentId: string; date: string }) {
    this.editing.set(r);
    if (r) {
      this.form.reset({ ...r, appointmentId: r.appointmentId ?? '', followUpDate: r.followUpDate ?? '', symptoms: r.symptoms.join(', '), bp: r.vitals?.bp ?? '', pulse: r.vitals?.pulse ?? null, tempF: r.vitals?.tempF ?? null, spo2: r.vitals?.spo2 ?? null });
    } else {
      this.form.reset({ patientId: link?.patientId ?? '', doctorId: link?.doctorId || this.ctx.myDoctorId(), appointmentId: link?.appointmentId ?? '', visitDate: link?.date || today(), followUpDate: addDays(today(), 21) });
    }
    if (this.ctx.isDoctor()) this.form.controls.doctorId.disable(); else this.form.controls.doctorId.enable();
    this.pid.set(this.form.controls.patientId.value);
    this.formOpen.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please complete required fields'); return; }
    const v = this.form.getRawValue();
    const data: Omit<MedicalRecord, 'id' | 'createdAt'> = {
      patientId: v.patientId, doctorId: v.doctorId, appointmentId: v.appointmentId || undefined, visitDate: v.visitDate,
      followUpDate: v.followUpDate || undefined, symptoms: v.symptoms.split(',').map(s => s.trim()).filter(Boolean),
      diagnosis: v.diagnosis, medicalHistory: v.medicalHistory, doctorNotes: v.doctorNotes, treatment: v.treatment,
      vitals: v.bp ? { bp: v.bp, pulse: v.pulse ?? 0, tempF: v.tempF ?? 98.6, spo2: v.spo2 ?? 98 } : undefined
    };
    this.saving.set(true);
    const e = this.editing();
    (e ? this.h.records.update(e.id, data) : this.h.records.add(data)).pipe(stopSpinnerOnError(this.saving)).subscribe(r => {
      this.saving.set(false); this.formOpen.set(false); this.sel.set(r);
      this.toast.success(e ? 'Record updated' : 'Medical record added', `Visible in ${this.h.patientName(r.patientId)}'s portal`);
    });
  }

  async remove(r: MedicalRecord) {
    if (!(await this.confirm.ask({ title: 'Delete record?', message: 'Medical records should normally be amended, not deleted. Delete anyway?', confirmText: 'Delete', tone: 'danger' }))) return;
    this.h.records.remove(r.id).subscribe(() => { this.sel.set(null); this.toast.success('Record deleted'); });
  }
}
