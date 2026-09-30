import { Injectable, signal } from '@angular/core';

export interface ConfirmOptions {
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  tone?: 'danger' | 'primary' | 'warning';
}

interface ConfirmState extends ConfirmOptions { resolve: (ok: boolean) => void; }

/** Promise-based confirmation dialog: `if (await confirm.ask({...})) { ... }` */
@Injectable({ providedIn: 'root' })
export class ConfirmService {
  readonly state = signal<ConfirmState | null>(null);

  ask(options: ConfirmOptions): Promise<boolean> {
    return new Promise(resolve => this.state.set({ confirmText: 'Confirm', cancelText: 'Cancel', tone: 'primary', ...options, resolve }));
  }

  close(result: boolean): void {
    const s = this.state();
    this.state.set(null);
    s?.resolve(result);
  }
}
