import { Injectable } from '@angular/core';
import { APP_CONFIG } from '../config/app-config';

/** Thin, fault-tolerant wrapper around localStorage (private mode / quota safe). */
@Injectable({ providedIn: 'root' })
export class StorageService {
  private readonly prefix = `${APP_CONFIG.storagePrefix}:v1:`;

  read<T>(key: string): T | null {
    try {
      const raw = localStorage.getItem(this.prefix + key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  write<T>(key: string, value: T): void {
    try {
      localStorage.setItem(this.prefix + key, JSON.stringify(value));
    } catch {
      /* storage unavailable — app keeps working in memory */
    }
  }

  remove(key: string): void {
    try { localStorage.removeItem(this.prefix + key); } catch { /* ignore */ }
  }

  /** Wipes every persisted collection so seed data is restored on reload. */
  resetAll(): void {
    try {
      Object.keys(localStorage).filter(k => k.startsWith(this.prefix)).forEach(k => localStorage.removeItem(k));
    } catch { /* ignore */ }
  }
}
