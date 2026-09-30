import { Component, OnInit, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { FormBuilder, FormsModule, ReactiveFormsModule, Validators } from '@angular/forms';
import { LabReport, LabStatus } from '../../core/models';
import { ConfirmService } from '../../core/services/confirm.service';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { ToastService } from '../../core/services/toast.service';
import { today } from '../../core/utils/date.utils';
import { SHARED, TableState } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';
import { ClinicalContext } from './clinical-form.helpers';
import { stopSpinnerOnError } from '../../shared/operators';

/** Common test catalogue with reference ranges and prices. */
const TESTS = [
  { name: 'Complete Blood Count', range: 'Hb 12–16 g/dL; WBC 4,000–11,000 /µL', charge: 400 },
  { name: 'HbA1c', range: '< 5.7 %', charge: 550 },
  { name: 'Lipid Profile', range: 'LDL < 100 mg/dL', charge: 900 },
  { name: 'Thyroid Profile (TSH)', range: '0.4 – 4.0 mIU/L', charge: 650 },
  { name: 'Liver Function Test', range: 'ALT 7 – 56 U/L', charge: 750 },
  { name: 'Kidney Function Test', range: 'Creatinine 0.6 – 1.2 mg/dL', charge: 700 },
  { name: 'Vitamin D (25-OH)', range: '30 – 100 ng/mL', charge: 1400 },
  { name: 'Ultrasound Abdomen', range: 'Normal study', charge: 1500 },
  { name: 'MRI Brain (Plain)', range: 'Normal study', charge: 6500 },
  { name: 'Chest X-ray', range: 'Normal study', charge: 450 },
  { name: 'Urine Routine', range: 'No abnormality', charge: 250 }
];

@Component({
  selector: 'app-labs-admin',
  standalone: true,
  imports: [NgIf, NgFor, FormsModule, ReactiveFormsModule, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './labs-admin.component.html',
  styleUrls: ['./admin-pages.scss']
})
export class LabsAdminComponent implements OnInit {
  h = inject(HospitalFacade);
  ctx = new ClinicalContext();
  private fb = inject(FormBuilder);
  private toast = inject(ToastService);
  private confirm = inject(ConfirmService);
  tests = TESTS;
  statuses: LabStatus[] = ['Pending', 'Processing', 'Completed'];
  view = signal<LabReport | null>(null);
  formOpen = signal(false);
  editing = signal<LabReport | null>(null);
  resultMode = signal(false);
  saving = signal(false);

  t = new TableState<LabReport>(this.h.myLabs, {
    searchIn: l => [l.code, this.h.patientName(l.patientId), l.testName].join(' '),
    filterFns: { status: (l, v) => l.status === v, dep: (l, v) => l.departmentId === v },
    defaultSort: { key: 'testDate', dir: 'desc' }
  });
  cnt = (s: string) => this.h.myLabs().filter(l => !s || l.status === s).length;

  form = this.fb.nonNullable.group({
    patientId: ['', Validators.required], doctorId: ['', Validators.required], testName: ['', Validators.required],
    testDate: [today(), Validators.required], charge: [500, [Validators.required, Validators.min(0)]],
    referenceRange: ['', Validators.required], result: [''], flag: [''], status: ['Pending' as LabStatus]
  });

  ngOnInit() {
    const link = this.ctx.consumeDeepLink();
    if (link) { this.openForm(null); this.form.patchValue({ patientId: link.patientId, doctorId: link.doctorId || this.ctx.myDoctorId(), testDate: link.date || today() }); }
  }

  bad(c: string) { const x = this.form.get(c)!; return x.invalid && (x.touched || x.dirty); }
  pickTest() {
    const x = TESTS.find(t => t.name === this.form.controls.testName.value);
    if (x) this.form.patchValue({ referenceRange: x.range, charge: x.charge });
  }

  openForm(l: LabReport | null, resultMode = false) {
    this.editing.set(l);
    this.resultMode.set(resultMode);
    this.form.reset(l
      ? { ...l, result: l.result === '—' ? '' : l.result, flag: l.flag ?? '', status: resultMode ? 'Completed' : l.status }
      : { doctorId: this.ctx.myDoctorId(), testDate: today(), status: 'Pending', charge: 500 });
    if (this.ctx.isDoctor()) this.form.controls.doctorId.disable(); else this.form.controls.doctorId.enable();
    this.formOpen.set(true);
  }

  save() {
    if (this.form.invalid) { this.form.markAllAsTouched(); this.toast.error('Please complete required fields'); return; }
    const v = this.form.getRawValue();
    if (v.status === 'Completed' && !v.result.trim()) { this.toast.error('Enter a result before completing the report'); return; }
    const data: Partial<LabReport> = { ...v, result: v.result.trim() || '—', flag: (v.flag || undefined) as LabReport['flag'], departmentId: this.h.doctor(v.doctorId)?.departmentId ?? '' };
    this.saving.set(true);
    const e = this.editing();
    const req = e ? this.h.labs.setStatus(e.id, v.status, data) : this.h.labs.add(data as Omit<LabReport, 'id' | 'createdAt' | 'code'>);
    req.pipe(stopSpinnerOnError(this.saving)).subscribe(l => {
      this.saving.set(false); this.formOpen.set(false);
      this.toast.success(e ? (l.status === 'Completed' ? 'Report released' : 'Lab report updated') : 'Lab test ordered', l.code);
    });
  }

  advance(l: LabReport, s: LabStatus) { this.h.labs.setStatus(l.id, s).subscribe(() => this.toast.info(`${l.code} is now ${s.toLowerCase()}`)); }

  async remove(l: LabReport) {
    if (!(await this.confirm.ask({ title: 'Delete lab report?', message: `${l.code} (${l.testName}) will be deleted.`, confirmText: 'Delete', tone: 'danger' }))) return;
    this.h.labs.remove(l.id).subscribe(() => this.toast.success('Lab report deleted'));
  }
}
