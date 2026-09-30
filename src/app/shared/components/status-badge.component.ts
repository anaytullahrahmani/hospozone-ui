import { ChangeDetectionStrategy, Component, Input } from '@angular/core';

const MAP: Record<string, { cls: string; icon: string }> = {
  Pending: { cls: 'warn', icon: 'hourglass-split' },
  Confirmed: { cls: 'info', icon: 'check2-circle' },
  Completed: { cls: 'ok', icon: 'check-circle-fill' },
  Cancelled: { cls: 'bad', icon: 'x-circle' },
  Processing: { cls: 'info', icon: 'arrow-repeat' },
  Paid: { cls: 'ok', icon: 'check-circle-fill' },
  'Partially Paid': { cls: 'info', icon: 'pie-chart' },
  Refunded: { cls: 'muted', icon: 'arrow-counterclockwise' },
  Active: { cls: 'ok', icon: 'dot' },
  Inactive: { cls: 'muted', icon: 'dot' },
  High: { cls: 'bad', icon: 'arrow-up' },
  Low: { cls: 'warn', icon: 'arrow-down' },
  Normal: { cls: 'ok', icon: 'check' }
};

/** Status pill — always icon + label, never color alone. */
@Component({
  selector: 'app-status-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './status-badge.component.html',
  styles: [`
    .sb { display: inline-flex; align-items: center; gap: 4px; padding: 3px 10px 3px 8px; border-radius: 50rem; font-size: 0.75rem; font-weight: 600; white-space: nowrap; }
    .sb i { font-size: 0.8rem; }
    .sb-ok { background: #e7f6ec; color: #13733a; }
    .sb-warn { background: #fff4e0; color: #9a5b00; }
    .sb-info { background: #e8f0fe; color: #1d4ed8; }
    .sb-bad { background: #fdecec; color: #b42318; }
    .sb-muted { background: #f0f2f5; color: #475467; }
  `]
})
export class StatusBadgeComponent {
  @Input({ required: true }) status = '';
  get cfg() { return MAP[this.status] ?? { cls: 'muted', icon: 'circle' }; }
}
