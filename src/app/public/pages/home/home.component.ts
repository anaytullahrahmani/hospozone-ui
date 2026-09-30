import { Component, computed, inject, signal } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { FACILITIES, HOSPITAL_INFO, NEWS, TESTIMONIALS } from '../../../core/data/seed-data';
import { AppointmentService, DepartmentService, DoctorService } from '../../../core/services/hospital-data.service';
import { addDays, today } from '../../../core/utils/date.utils';
import { SHARED, toneFor } from '../../../shared';
import { APP_CONFIG } from '../../../core/config/app-config';

type SearchTab = 'doctors' | 'departments' | 'services';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [NgIf, NgFor, NgClass, FormsModule, RouterLink, ...SHARED],
  templateUrl: './home.component.html',
  styleUrls: ['./home.component.scss']
})
export class HomeComponent {
  private router = inject(Router);
  departments = inject(DepartmentService);
  doctors = inject(DoctorService);
  private appointments = inject(AppointmentService);

  info = HOSPITAL_INFO;
  app = APP_CONFIG;
  facilities = FACILITIES;
  testimonials = TESTIMONIALS;
  news = NEWS;
  toneFor = toneFor;

  tab = signal<SearchTab>('doctors');
  query = '';
  browseTab = signal<'department' | 'specialist'>('department');
  tabs: { key: SearchTab; label: string; icon: string; placeholder: string }[] = [
    { key: 'doctors', label: 'Doctors', icon: 'person-badge', placeholder: 'Search by doctor name or specialty, e.g. "cardiologist"' },
    { key: 'departments', label: 'Departments', icon: 'buildings', placeholder: 'Search departments, e.g. "orthopedics"' },
    { key: 'services', label: 'Services', icon: 'clipboard2-pulse', placeholder: 'Search services, e.g. "MRI", "vaccination"' }
  ];
  quickChips = ['Cardiology', 'Pediatrics', 'Orthopedics', 'Dermatology', 'Gynecology'];

  featuredDoctors = computed(() => [...this.doctors.bookable()].sort((a, b) => b.rating - a.rating).slice(0, 8));

  stats = computed(() => [
    { value: new Date().getFullYear() - this.info.founded + '+', label: 'Years of care', icon: 'award' },
    { value: this.doctors.activeDoctors().length + '', label: 'Specialist doctors', icon: 'person-badge' },
    { value: this.departments.active().length + '', label: 'Departments', icon: 'buildings' },
    { value: '1.2 L+', label: 'Patients treated', icon: 'people' },
    { value: this.info.beds + '', label: 'Beds · 60 ICU', icon: 'hospital' }
  ]);

  /** Live "next available slot" pulled from the same scheduling engine as booking. */
  nextSlot = computed(() => {
    this.appointments.items(); // re-evaluate when bookings change
    for (let d = 0; d < 7; d++) {
      const date = addDays(today(), d);
      for (const doc of this.featuredDoctors()) {
        const slot = this.appointments.slotsFor(doc.id, date).find(s => s.available);
        if (slot) return { doctor: doc, date, slot, dayLabel: d === 0 ? 'Today' : d === 1 ? 'Tomorrow' : new Date(date).toLocaleDateString('en-IN', { weekday: 'long' }) };
      }
    }
    return null;
  });

  quickActions = [
    { icon: 'calendar-plus', title: 'Book an appointment', text: 'Pick a doctor and slot in 6 simple steps', link: '/book-appointment' },
    { icon: 'search-heart', title: 'Find a doctor', text: 'Filter by specialty, day and language', link: '/doctors' },
    { icon: 'file-earmark-medical', title: 'Download lab reports', text: 'Secure access in your patient portal', link: '/auth/login' },
    { icon: 'wallet2', title: 'Pay hospital bills', text: 'View invoices and payment history', link: '/auth/login' }
  ];

  whyUs = [
    { icon: 'shield-check', title: 'NABH & NABL accredited', text: 'Audited safety and lab quality standards.' },
    { icon: 'clock-history', title: '24×7 emergency', text: 'Door-to-doctor in under 10 minutes on average.' },
    { icon: 'receipt-cutoff', title: 'Transparent billing', text: 'Itemised invoices and package pricing up front.' },
    { icon: 'phone', title: 'Digital-first', text: 'Book, pay and get reports without standing in line.' }
  ];

  get activeTab() { return this.tabs.find(t => t.key === this.tab())!; }

  search() {
    const q = this.query.trim();
    this.router.navigate(['/' + this.tab()], { queryParams: q ? { q } : {} });
  }

  chip(name: string) {
    const dep = this.departments.active().find(d => d.name.startsWith(name));
    if (dep) this.router.navigate(['/departments', dep.slug]);
  }

  newsIcon(key: string): string {
    const map: Record<string, string> = { heart: 'bi-heart-pulse', virus: 'bi-virus', hospital: 'bi-hospital', walk: 'bi-person-walking', child: 'bi-balloon-heart', bone: 'bi-person-arms-up' };
    return map[key] ?? 'bi-newspaper';
  }

  stars(n: number) { return Array.from({ length: 5 }, (_, i) => i < n); }
}
