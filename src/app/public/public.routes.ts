import { Routes } from '@angular/router';
import { PublicLayoutComponent } from './public-layout.component';

export const PUBLIC_ROUTES: Routes = [
  {
    path: '',
    component: PublicLayoutComponent,
    children: [
      { path: '', loadComponent: () => import('./pages/home/home.component').then(m => m.HomeComponent) },
      { path: 'about', title: 'About Us', loadComponent: () => import('./pages/about.component').then(m => m.AboutComponent) },
      { path: 'departments', title: 'Departments', loadComponent: () => import('./pages/departments.component').then(m => m.DepartmentsComponent) },
      { path: 'departments/:slug', title: 'Department', loadComponent: () => import('./pages/department-detail.component').then(m => m.DepartmentDetailComponent) },
      { path: 'doctors', title: 'Find a Doctor', loadComponent: () => import('./pages/doctors.component').then(m => m.DoctorsComponent) },
      { path: 'doctors/:id', title: 'Doctor Profile', loadComponent: () => import('./pages/doctor-detail.component').then(m => m.DoctorDetailComponent) },
      { path: 'services', title: 'Services', loadComponent: () => import('./pages/services.component').then(m => m.ServicesComponent) },
      { path: 'facilities', title: 'Facilities', loadComponent: () => import('./pages/facilities.component').then(m => m.FacilitiesComponent) },
      { path: 'book-appointment', title: 'Book Appointment', loadComponent: () => import('./pages/booking/book-appointment.component').then(m => m.BookAppointmentComponent) },
      { path: 'contact', title: 'Contact', loadComponent: () => import('./pages/contact.component').then(m => m.ContactComponent) },
      { path: 'emergency', title: 'Emergency', loadComponent: () => import('./pages/emergency.component').then(m => m.EmergencyComponent) }
    ]
  }
];
