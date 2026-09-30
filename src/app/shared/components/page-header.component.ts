import { ChangeDetectionStrategy, Component, Input } from '@angular/core';
import { NgIf } from '@angular/common';

/** Title row for portal/admin pages with a projected actions slot. */
@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [NgIf],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './page-header.component.html'
})
export class PageHeaderComponent {
  @Input() title = '';
  @Input() subtitle = '';
}
