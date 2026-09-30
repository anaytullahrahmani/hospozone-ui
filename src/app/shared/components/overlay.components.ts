import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { NgClass, NgFor, NgIf } from '@angular/common';
import { ConfirmService } from '../../core/services/confirm.service';
import { ToastService } from '../../core/services/toast.service';
import { ModalComponent } from './modal.component';

@Component({
  selector: 'app-confirm-dialog',
  standalone: true,
  imports: [NgIf, ModalComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './confirm-dialog.component.html',
  styles: [`.ico { width: 42px; height: 42px; border-radius: 50%; background: var(--mn-primary-soft); color: var(--mn-primary); display: flex; align-items: center; justify-content: center; font-size: 1.2rem; }
    .ico.danger { background: #fdecec; color: #b42318; } .ico.warn { background: #fff4e0; color: #9a5b00; }`]
})
export class ConfirmDialogComponent {
  c = inject(ConfirmService);
}

@Component({
  selector: 'app-toast-container',
  standalone: true,
  imports: [NgFor, NgIf, NgClass],
  changeDetection: ChangeDetectionStrategy.OnPush,
  templateUrl: './toast-container.component.html',
  styles: [`
    .toast-stack { position: fixed; top: 16px; right: 16px; z-index: 2000; display: flex; flex-direction: column; gap: 10px; width: min(360px, calc(100vw - 32px)); }
    .mn-toast { display: flex; gap: 12px; align-items: flex-start; background: #fff; border-radius: 12px; padding: 12px 14px; box-shadow: 0 12px 32px rgba(16,24,40,.16); border-left: 4px solid; font-size: .9rem; }
    .mn-toast > i { font-size: 1.15rem; margin-top: 1px; }
    .k-success { border-color: #16a34a; } .k-success > i { color: #16a34a; }
    .k-error { border-color: #dc2626; } .k-error > i { color: #dc2626; }
    .k-info { border-color: #2563eb; } .k-info > i { color: #2563eb; }
    .k-warning { border-color: #d97706; } .k-warning > i { color: #d97706; }
  `]
})
export class ToastContainerComponent {
  toast = inject(ToastService);
  icon(k: string) {
    return { success: 'bi-check-circle-fill', error: 'bi-x-octagon-fill', info: 'bi-info-circle-fill', warning: 'bi-exclamation-triangle-fill' }[k];
  }
}

