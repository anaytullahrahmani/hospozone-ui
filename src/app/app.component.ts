import { Component, inject } from '@angular/core';
import { Meta } from '@angular/platform-browser';
import { RouterOutlet } from '@angular/router';
import { ConfirmDialogComponent, ToastContainerComponent } from './shared/components/overlay.components';
import { APP_CONFIG } from './core/config/app-config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastContainerComponent, ConfirmDialogComponent],
  templateUrl: './app.component.html'
})
export class AppComponent {
  constructor() {
    // SEO description is built from APP_CONFIG so the name is never hard-coded in index.html
    inject(Meta).updateTag({
      name: 'description',
      content: `${APP_CONFIG.name} — ${APP_CONFIG.tagline}. Online appointments, patient portal and hospital management.`
    });
  }
}
