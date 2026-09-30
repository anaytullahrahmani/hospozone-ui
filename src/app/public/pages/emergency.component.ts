import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { HOSPITAL_INFO } from '../../core/data/seed-data';

@Component({
  selector: 'app-emergency',
  standalone: true,
  imports: [NgFor, RouterLink],
  templateUrl: './emergency.component.html',
  styles: [`
    .em-hero { background: linear-gradient(120deg, #7f1d1d, #dc2626); color: #fff; padding: 56px 0; }
    .em-hero h1 { color: #fff; font-size: clamp(1.8rem, 4vw, 2.6rem); }
    .em-hero p { max-width: 640px; color: rgba(255,255,255,.88); }
    .tag { display: inline-flex; align-items: center; gap: 6px; background: rgba(255,255,255,.15); padding: 5px 14px; border-radius: 50rem; font-size: .8rem; font-weight: 600; margin-bottom: 14px; }
    .tag i { font-size: 7px; color: #86efac; }
    .big-call { display: inline-flex; align-items: center; gap: 14px; background: #fff; color: #b91c1c; padding: 14px 22px; border-radius: 14px; font-size: 1.4rem; font-weight: 800; }
    .big-call small { display: block; font-size: .72rem; font-weight: 600; color: #667085; }
    .big-call i { font-size: 1.6rem; }
    .big-call.alt { background: rgba(255,255,255,.12); color: #fff; border: 1px solid rgba(255,255,255,.35); }
    .big-call.alt small { color: rgba(255,255,255,.75); }
  `]
})
export class EmergencyComponent {
  info = HOSPITAL_INFO;
  signs = [
    { icon: 'heart-pulse', title: 'Chest pain', text: 'Pressure or pain spreading to arm, jaw or back, with sweating.' },
    { icon: 'activity', title: 'Stroke signs (BE-FAST)', text: 'Face drooping, arm weakness, slurred speech — note the time.' },
    { icon: 'lungs', title: 'Difficulty breathing', text: 'Severe breathlessness, blue lips, or choking.' },
    { icon: 'droplet', title: 'Heavy bleeding', text: 'Bleeding that does not stop with 10 minutes of pressure.' },
    { icon: 'thermometer-high', title: 'High fever in infants', text: 'Any fever in babies under 3 months or with a seizure.' },
    { icon: 'exclamation-octagon', title: 'Poisoning or overdose', text: 'Bring the container or packet with you.' }
  ];
}
