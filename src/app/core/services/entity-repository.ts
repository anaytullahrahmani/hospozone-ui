import { inject, signal } from '@angular/core';
import { Observable, of, throwError } from 'rxjs';
import { catchError, delay, finalize, map, tap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { BaseEntity, Role } from '../models';
import { ApiError, ApiService } from './api.service';
import { StorageService } from './storage.service';
import { ToastService } from './toast.service';

/** How a repository talks to the backend. */
export interface ApiOptions {
  /** REST path, e.g. '/patients'  →  GET/POST {apiUrl}/patients, PUT/DELETE {apiUrl}/patients/:id */
  path: string;
  /** true if visitors (not logged in) may read it — doctors & departments on the website */
  publicRead?: boolean;
  /** roles allowed to read the list. Omit = any logged-in user. */
  readRoles?: Role[];
}

/**
 * Generic repository used by every data service (patients, doctors, appointments …).
 *
 * It works in TWO modes, chosen by `environment.useApi`:
 *
 *  • API mode  (useApi: true)  → data comes from the Node.js/Express backend via ApiService
 *  • Demo mode (useApi: false) → data lives in the browser (localStorage), seeded with dummy data
 *
 * Components never know which mode is active: they call list/create/update/remove
 * and read the `items()` signal. Every screen that reads `items()` updates instantly.
 */
export abstract class EntityRepository<T extends BaseEntity> {
  protected readonly storage = inject(StorageService);
  private readonly apiClient = inject(ApiService);
  private readonly toast = inject(ToastService);
  protected latency = 280;

  private readonly _items = signal<T[]>([]);
  readonly items = this._items.asReadonly();
  readonly loading = signal(false);

  /** true when this repository reads/writes through the backend */
  protected readonly useApi: boolean;

  // ── Registry so AuthService can reload every repository after login / logout ──
  private static registry: EntityRepository<BaseEntity>[] = [];
  private static currentRole: Role | null = null;

  /** Called by AuthService whenever the signed-in user changes. */
  static reloadAll(role: Role | null): void {
    EntityRepository.currentRole = role;
    EntityRepository.registry.forEach(repo => repo.reload());
  }

  constructor(
    protected readonly storageKey: string,
    protected readonly idPrefix: string,
    seed: () => T[],
    private readonly apiOptions?: ApiOptions
  ) {
    this.useApi = environment.useApi && !!apiOptions;

    if (this.useApi) {
      EntityRepository.registry.push(this as unknown as EntityRepository<BaseEntity>);
      this.reload();
    } else {
      // Demo mode: hydrate from localStorage, else from the seed data
      this._items.set(this.storage.read<T[]>(storageKey) ?? seed());
    }
  }

  all(): T[] {
    return this._items();
  }

  byId(id: string | undefined | null): T | undefined {
    if (!id) return undefined;
    return this.all().find(x => x.id === id);
  }

  // ─────────────────────────── READ ───────────────────────────

  /** GET the whole collection (drives loading skeletons). */
  list(): Observable<T[]> {
    this.loading.set(true);
    if (!this.useApi) {
      return of(this._items()).pipe(delay(this.latency), tap(() => this.loading.set(false)));
    }
    if (!this.canRead()) {
      this.loading.set(false);
      return of(this._items());
    }
    return this.apiClient.get<T[]>(this.apiOptions!.path).pipe(
      tap(list => this._items.set(list)),
      catchError(error => this.fail(error, [] as T[])),
      finalize(() => this.loading.set(false))
    );
  }

  /** Re-fetch (API mode) — e.g. after login, so a patient only sees their own data. */
  reload(): void {
    if (!this.useApi) return;
    if (!this.canRead()) {
      this._items.set([]);
      return;
    }
    this.list().subscribe();
  }

  // ─────────────────────────── WRITE ──────────────────────────

  create(data: Omit<T, 'id' | 'createdAt'> & Partial<Pick<T, 'id'>>): Observable<T> {
    if (this.useApi) {
      // The server generates the real id (PAT-1023 …), so we don't send ours
      const body = { ...data } as Partial<T>;
      delete body.id;
      return this.apiClient.post<T>(this.apiOptions!.path, body).pipe(
        tap(saved => this.setItems([saved, ...this._items()])),
        catchError(error => this.fail<T>(error))
      );
    }
    const entity = { ...data, id: data.id ?? this.nextId(), createdAt: new Date().toISOString() } as T;
    return of(entity).pipe(delay(this.latency), tap(e => this.setItems([e, ...this._items()])));
  }

  update(id: string, patch: Partial<T>): Observable<T> {
    const existing = this.byId(id);
    if (!existing) return throwError(() => new Error('Record not found'));

    if (this.useApi) {
      return this.apiClient.put<T>(`${this.apiOptions!.path}/${id}`, patch).pipe(
        tap(saved => this.setItems(this._items().map(x => (x.id === id ? saved : x)))),
        catchError(error => this.fail<T>(error))
      );
    }
    const updated = { ...existing, ...patch, id } as T;
    return of(updated).pipe(delay(this.latency), tap(u => this.setItems(this._items().map(x => (x.id === id ? u : x)))));
  }

  remove(id: string): Observable<void> {
    if (this.useApi) {
      return this.apiClient.delete<unknown>(`${this.apiOptions!.path}/${id}`).pipe(
        map(() => void 0),
        tap(() => this.setItems(this._items().filter(x => x.id !== id))),
        catchError(error => this.fail<void>(error))
      );
    }
    return of(void 0).pipe(delay(this.latency), tap(() => this.setItems(this._items().filter(x => x.id !== id))));
  }

  // ─────────────── Side-effect writes used by other services ───────────────
  // (e.g. "appointment completed → generate invoice", "push a notification")
  // They update the screen immediately; in API mode the save runs in the background.

  protected patchLocal(id: string, patch: Partial<T>): void {
    this.setItems(this.all().map(x => (x.id === id ? ({ ...x, ...patch } as T) : x)));
    if (this.useApi) {
      this.apiClient.put<T>(`${this.apiOptions!.path}/${id}`, patch).subscribe({
        next: saved => this.setItems(this.all().map(x => (x.id === id ? saved : x))),
        error: error => this.fail(error).subscribe({ error: () => undefined })
      });
    }
  }

  protected insertLocal(entity: T): void {
    this.setItems([entity, ...this.all()]);
    if (this.useApi) {
      const body = { ...entity } as Partial<T>;
      delete body.id;
      this.apiClient.post<T>(this.apiOptions!.path, body).subscribe({
        // swap the temporary local copy for the saved one (with the server's id)
        next: saved => this.setItems(this.all().map(x => (x === entity ? saved : x))),
        error: error => this.fail(error).subscribe({ error: () => undefined })
      });
    }
  }

  /** Put a record the server already saved into the local list (no extra request). */
  protected addToCache(entity: T): void {
    if (!this.byId(entity.id)) this.setItems([entity, ...this.all()]);
  }

  protected nextId(): string {
    const nums = this.all().map(x => parseInt(x.id.replace(/\D/g, ''), 10)).filter(n => !isNaN(n));
    const next = (nums.length ? Math.max(...nums) : 1000) + 1;
    return `${this.idPrefix}-${next}`;
  }

  // ─────────────────────────── helpers ─────────────────────────

  private canRead(): boolean {
    const opts = this.apiOptions!;
    if (opts.publicRead) return true;
    const role = EntityRepository.currentRole;
    if (!role) return false;
    return !opts.readRoles || opts.readRoles.includes(role);
  }

  /** Show the error once as a toast, then pass it on (or return a fallback value). */
  private fail<R>(error: unknown, fallback?: R): Observable<R> {
    const message = error instanceof Error ? error.message : 'Request failed';
    if (error instanceof ApiError) {
      // 401 = not logged in / session expired → AuthService sends the user to the login page
      if (!error.shown && error.status !== 401) this.toast.error('Server error', message);
      error.shown = true;
    } else {
      this.toast.error('Error', message);
    }
    return fallback !== undefined ? of(fallback) : throwError(() => error);
  }

  private setItems(items: T[]): void {
    this._items.set(items);
    if (!this.useApi) this.storage.write(this.storageKey, items); // demo mode persists in the browser
  }
}
