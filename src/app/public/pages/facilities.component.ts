import { Component } from '@angular/core';
import { NgFor } from '@angular/common';
import { RouterLink } from '@angular/router';
import { FACILITIES } from '../../core/data/seed-data';
import { toneFor } from '../../shared';

@Component({
  selector: 'app-facilities',
  standalone: true,
  imports: [NgFor, RouterLink],
  templateUrl: './facilities.component.html',
  styles: [`.art { height: 140px; display: flex; align-items: center; justify-content: center; font-size: 3rem; }`]
})
export class FacilitiesComponent {
  facilities = FACILITIES;
  tone = toneFor;
  amenities = [
    { icon: 'p-circle', title: 'Parking for 400 cars', text: 'Valet at main entrance; free for first 2 hours.' },
    { icon: 'cup-hot', title: 'Cafeteria & dietetics', text: 'Hygienic, doctor-approved meals for patients and families.' },
    { icon: 'universal-access', title: 'Accessible campus', text: 'Ramps, wheelchairs and help desks on every floor.' },
    { icon: 'wifi', title: 'Free Wi-Fi', text: 'Across waiting areas and patient rooms.' },
    { icon: 'bank', title: 'Insurance desk', text: 'Cashless treatment with 30+ TPAs and insurers.' },
    { icon: 'translate', title: 'Language support', text: 'Hindi, English, Bengali, Urdu, Tamil and more.' }
  ];
}
