import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { LabReport } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { SHARED } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';

@Component({
  selector: 'app-patient-labs',
  standalone: true,
  imports: [NgIf, NgFor, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './patient-labs.component.html'
})
export class PatientLabsComponent {
  h = inject(HospitalFacade);
  sel = signal<LabReport | null>(null);
  list = computed(() => [...this.h.myLabs()].sort((a, b) => b.testDate.localeCompare(a.testDate)));
  print() { window.print(); }
}
