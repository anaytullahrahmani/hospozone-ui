import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  imports: [NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './stat-card.component.html',
  styleUrls: ['./stat-card.component.scss']
})
export class StatCardComponent {
  @Input() label = '';
  @Input() value: string | number = '';
  @Input() hint = '';
  @Input() icon = 'bar-chart';
  @Input() tone: 'teal' | 'indigo' | 'amber' | 'green' | 'red' | 'blue' = 'teal';
  @Input() accent = false;
  private tones = {
    teal: ['#e6f4f3', '#0d7c7a'], indigo: ['#eef0ff', '#3f3cbb'], amber: ['#fff4e0', '#b45309'],
    green: ['#e7f6ec', '#15803d'], red: ['#fdecec', '#b42318'], blue: ['#e8f0fe', '#1d4ed8']
  };
  get bg() { return this.tones[this.tone][0]; }
  get fg() { return this.tones[this.tone][1]; }
}
