import { Component, computed, inject } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HOSPITAL_INFO } from '../../core/data/seed-data';
import { DoctorService } from '../../core/services/hospital-data.service';
import { SHARED } from '../../shared';
import { APP_CONFIG, HOSPITAL_NAME } from '../../core/config/app-config';

@Component({
  selector: 'app-about',
  standalone: true,
  imports: [NgFor, NgIf, RouterLink, ...SHARED],
  templateUrl: './about.component.html',
  styles: [`.eyebrow { font-size: .75rem; font-weight: 700; color: var(--mn-primary); text-transform: uppercase; letter-spacing: .08em; }`]
})
export class AboutComponent {
  private doctors = inject(DoctorService);
  info = HOSPITAL_INFO;
  app = APP_CONFIG;
  hospitalName = HOSPITAL_NAME;
  leaders = computed(() => this.doctors.activeDoctors().filter(d => d.experienceYears >= 14));
  values = [
    { icon: 'heart', title: 'Patient first', text: 'Clear explanations and shared decisions.' },
    { icon: 'shield-check', title: 'Safety always', text: 'NABH protocols, audited every quarter.' },
    { icon: 'lightbulb', title: 'Keep learning', text: 'Weekly case reviews and CME for all staff.' },
    { icon: 'people', title: 'Community', text: 'Free screening camps in 40+ villages each year.' }
  ];
  milestones = [
    { year: '2008', text: 'Founded as a 60-bed nursing home in Noida' },
    { year: '2013', text: 'NABH accreditation; Heart Institute & cath lab launched' },
    { year: '2018', text: 'NABL-accredited laboratory; 300-bed expansion' },
    { year: '2022', text: 'Digital patient portal and online appointments' },
    { year: '2026', text: 'Level-III NICU with 18 new beds' }
  ];
}
