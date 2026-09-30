import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './empty-state.component.html',
  styles: [`
    .empty { padding: 40px 16px; }
    .ico { width: 64px; height: 64px; margin: 0 auto; border-radius: 50%; background: var(--mn-primary-soft); color: var(--mn-primary); display: flex; align-items: center; justify-content: center; font-size: 1.6rem; }
  `]
})
export class EmptyStateComponent {
  @Input() icon = 'inbox';
  @Input() title = 'Nothing here yet';
  @Input() message = '';
}

@Component({
  selector: 'app-skeleton',
  standalone: true,
  imports: [NgFor, NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './skeleton.component.html'
})
export class SkeletonComponent {
  @Input() variant: 'table' | 'cards' = 'table';
  @Input() rows = 6;
  get rowsArr() { return Array.from({ length: this.rows }); }
}
