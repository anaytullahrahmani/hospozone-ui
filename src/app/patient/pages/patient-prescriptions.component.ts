import { Component, computed, inject, signal } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { Prescription } from '../../core/models';
import { HospitalFacade } from '../../core/services/hospital.facade';
import { SHARED } from '../../shared';
import { CLINICAL_VIEWS } from '../../shared/components/clinical-views.components';

@Component({
  selector: 'app-patient-prescriptions',
  standalone: true,
  imports: [NgIf, NgFor, ...SHARED, ...CLINICAL_VIEWS],
  templateUrl: './patient-prescriptions.component.html',
  styleUrls: ['./patient-pages.scss']
})
export class PatientPrescriptionsComponent {
  h = inject(HospitalFacade);
  sel = signal<Prescription | null>(null);
  list = computed(() => [...this.h.myPrescriptions()].sort((a, b) => b.date.localeCompare(a.date)));
  print() { window.print(); }
}
