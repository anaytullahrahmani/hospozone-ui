import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { APP_CONFIG } from '../../core/config/app-config';

/**
 * "Developed by …" credit line.
 * The name comes from APP_CONFIG.developer and this is the ONLY place that renders it.
 * It's dropped into each layout's footer (public site, portal shell, login pages).
 */
@Component({
  selector: 'app-credit',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './app-credit.component.html',
  styles: [`
    .credit { display: inline-flex; align-items: center; gap: 6px; font-size: 0.8rem; color: var(--mn-muted); }
    .credit b { color: var(--mn-ink); font-weight: 600; }
    .credit.on-dark { color: rgba(255, 255, 255, 0.65); }
    .credit.on-dark b { color: #fff; }
  `]
})
export class AppCreditComponent {
  /** 'dark' when placed on a dark background (public footer) */
  @Input() tone: 'light' | 'dark' = 'light';
  developer = APP_CONFIG.developer;
}
