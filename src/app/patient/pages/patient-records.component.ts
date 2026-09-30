import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { MedicalRecord } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { SHARED } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';

@Component({
  selector: 'app-patient-records',
  standalone: true,
  imports: [NgIf, NgFor, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './patient-records.component.html'
})
export class PatientRecordsComponent {
  h = inject(HospitalFacade);
  sel = signal<MedicalRecord | null>(null);
  records = computed(() => [...this.h.myRecords()].sort((a, b) => b.visitDate.localeCompare(a.visitDate)));
}
