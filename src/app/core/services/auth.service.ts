import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, of, throwError, timer } from 'rxjs';
import { catchError, delay, map, switchMap } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { SEED_PATIENTS } from '../data/seed-data';
import { Role, User } from '../models';
import { DoctorService, PatientService } from './hospital-data.service';
import { StorageService } from './storage.service';
import { ApiError, ApiService } from './api.service';
import { EntityRepository } from './entity-repository';
import { APP_CONFIG } from '../config/app-config';

/** Demo staff accounts. In production this would be an /auth/login endpoint returning a JWT. */
export const DEMO_ACCOUNTS = {
  admin: { email: `admin@${APP_CONFIG.emailDomain}`, password: 'admin123', name: 'Kunal Bhatia', role: 'admin' as Role },
  receptionist: { email: `reception@${APP_CONFIG.emailDomain}`, password: 'reception123', name: 'Ritika Sharma', role: 'receptionist' as Role },
  doctor: { email: `dr.arjun@${APP_CONFIG.emailDomain}`, password: 'doctor123' },
  patient: { email: SEED_PATIENTS[0].email, password: 'patient123' }
};

/** What we keep in localStorage. In API mode it also holds the JWT from the backend. */
interface StoredSession {
  user: User;
  expiresAt: number; // epoch milliseconds
  token?: string;    // JWT (API mode only) — sent by core/interceptors/auth.interceptor.ts
}

/** What POST /api/auth/login and /api/auth/register return */
interface AuthResponse {
  token: string;
  expiresAt: number;
  user: User;
}

/** How long a login lasts. Matches the JWT lifetime we'll use on the backend. */
const SESSION_HOURS = 8;

@Injectable({ providedIn: 'root' })
export class AuthService {
  private storage = inject(StorageService);
  private patients = inject(PatientService);
  private doctors = inject(DoctorService);
  private router = inject(Router);
  private api = inject(ApiService);
  private readonly useApi = environment.useApi;

  /**
   * On page load / refresh we restore the saved session — but only if it is still valid.
   * A valid session keeps the user signed in, so the correct sidebar appears again after refresh.
   */
  private readonly _user = signal<User | null>(this.restoreSession());
  readonly user = this._user.asReadonly();
  readonly isLoggedIn = computed(() => !!this._user());
  readonly role = computed(() => this._user()?.role ?? null);
  readonly isStaff = computed(() => ['admin', 'doctor', 'receptionist'].includes(this._user()?.role ?? ''));

  private expiryTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    const session = this.storage.read<StoredSession>('session');
    if (this._user() && session) this.scheduleExpiry(session.expiresAt);

    // Tell every data service who is signed in (API mode loads only what this role may see)
    EntityRepository.reloadAll(this.role());

    // API mode: double-check the saved token with the backend after a page refresh
    if (this.useApi && this._user()) this.verifyWithServer();
  }

  /** Where each role lands after login */
  homeFor(role: Role): string {
    return { admin: '/admin/dashboard', doctor: '/admin/dashboard', receptionist: '/admin/appointments', patient: '/patient/dashboard' }[role];
  }

  loginPatient(email: string, password: string): Observable<User> {
    if (this.useApi) return this.apiLogin(email, password, 'patient');
    const e = email.trim().toLowerCase();
    const creds = this.storage.read<Record<string, string>>('credentials') ?? {};
    const patient = this.patients.all().find(p => p.email.toLowerCase() === e);
    const expected = creds[e] ?? 'patient123';
    if (!patient || password !== expected) return this.fail('Invalid email or password.');
    if (patient.status === 'Inactive') return this.fail('This account is inactive. Please contact the front desk.');
    return this.succeed({ id: 'U-' + patient.id, name: patient.name, email: patient.email, role: 'patient', refId: patient.id, avatar: patient.avatar });
  }

  loginStaff(email: string, password: string): Observable<User> {
    if (this.useApi) return this.apiLogin(email, password, 'staff');
    const e = email.trim().toLowerCase();
    const { admin, receptionist } = DEMO_ACCOUNTS;
    for (const acc of [admin, receptionist]) {
      if (acc.email === e) {
        return password === acc.password
          ? this.succeed({ id: 'U-' + acc.role, name: acc.name, email: acc.email, role: acc.role })
          : this.fail('Invalid email or password.');
      }
    }
    const doctor = this.doctors.all().find(d => d.email.toLowerCase() === e);
    if (doctor && password === 'doctor123') {
      if (doctor.status === 'Inactive') return this.fail('This doctor account is deactivated.');
      return this.succeed({ id: 'U-' + doctor.id, name: doctor.name, email: doctor.email, role: 'doctor', refId: doctor.id, avatar: doctor.photo });
    }
    return this.fail('Invalid staff credentials.');
  }

  /** Register creates a Patient record — the same record admins see in Patient Management. */
  register(data: { name: string; email: string; phone: string; password: string; gender: 'Male' | 'Female' | 'Other'; dob: string }): Observable<User> {
    if (this.useApi) {
      return this.api.post<AuthResponse>('/auth/register', data).pipe(map(res => this.startSession(res.user, res.expiresAt, res.token)));
    }
    const e = data.email.trim().toLowerCase();
    if (this.patients.all().some(p => p.email.toLowerCase() === e)) return this.fail('An account with this email already exists.');
    const creds = this.storage.read<Record<string, string>>('credentials') ?? {};
    creds[e] = data.password;
    this.storage.write('credentials', creds);
    const patient = this.patients.registerLocal({ name: data.name, email: e, phone: data.phone, gender: data.gender, dob: data.dob });
    return this.succeed({ id: 'U-' + patient.id, name: patient.name, email: patient.email, role: 'patient', refId: patient.id });
  }

  logout(): void {
    clearTimeout(this.expiryTimer);
    this._user.set(null);
    this.storage.remove('session');
    EntityRepository.reloadAll(null); // clear private data from memory
  }

  hasRole(...roles: Role[]): boolean {
    const r = this._user()?.role;
    return !!r && roles.includes(r);
  }

  // ─── Session helpers ─────────────────────────────────────────────

  /**
   * Reads the saved session and returns the user ONLY if:
   *  1. a session exists and has not expired, and
   *  2. the linked patient/doctor still exists and is Active.
   * Otherwise the stale session is removed and the user must log in again.
   */
  private restoreSession(): User | null {
    const session = this.storage.read<StoredSession>('session');
    if (!session || !session.user || !session.expiresAt) {
      this.storage.remove('session');
      return null;
    }
    const expired = Date.now() >= session.expiresAt;
    // In API mode the backend checks the account (see verifyWithServer); in demo mode we check locally
    const inactive = !environment.useApi && !this.accountStillActive(session.user);
    if (expired || inactive || (environment.useApi && !session.token)) {
      this.storage.remove('session');
      return null;
    }
    return session.user;
  }

  private accountStillActive(user: User): boolean {
    if (user.role === 'patient') return this.patients.byId(user.refId)?.status === 'Active';
    if (user.role === 'doctor') return this.doctors.byId(user.refId)?.status === 'Active';
    return true; // admin & receptionist are fixed demo accounts for now
  }

  /** Signs the user out automatically when the session time is over. */
  private scheduleExpiry(expiresAt: number): void {
    clearTimeout(this.expiryTimer);
    this.expiryTimer = setTimeout(() => this.expireNow(), Math.max(0, expiresAt - Date.now()));
  }

  /** Demo mode login success */
  private succeed(user: User): Observable<User> {
    return of(user).pipe(delay(450), map(u => this.startSession(u, Date.now() + SESSION_HOURS * 60 * 60 * 1000)));
  }

  /** Saves the session, starts the expiry timer and reloads data for the new role. */
  private startSession(user: User, expiresAt: number, token?: string): User {
    this.storage.write<StoredSession>('session', { user, expiresAt, token });
    this._user.set(user);
    this.scheduleExpiry(expiresAt);
    EntityRepository.reloadAll(user.role);
    return user;
  }

  /** API mode: POST /api/auth/login */
  private apiLogin(email: string, password: string, portal: 'patient' | 'staff'): Observable<User> {
    return this.api.post<AuthResponse>('/auth/login', { email: email.trim(), password, portal }).pipe(
      map(res => this.startSession(res.user, res.expiresAt, res.token))
    );
  }

  /** API mode: GET /api/auth/me — logs out if the token is no longer accepted. */
  private verifyWithServer(): void {
    this.api.get<User>('/auth/me').pipe(catchError(error => of(error))).subscribe(result => {
      const rejected = result instanceof ApiError && result.status === 401;
      if (!rejected) return;
      this.expireNow();
    });
  }

  /** Log out and, if the user is on a protected page, send them to the right login page. */
  private expireNow(): void {
    const wasStaff = this.isStaff();
    this.logout();
    // router.url can still be '/' while the first navigation is running, so also check the browser path
    const url = this.router.url !== '/' ? this.router.url : window.location.pathname;
    if (url.startsWith('/admin') || url.startsWith('/patient')) {
      this.router.navigate([wasStaff ? '/auth/staff-login' : '/auth/login'], { queryParams: { returnUrl: url } });
    }
  }

  private fail(message: string): Observable<never> {
    return timer(450).pipe(switchMap(() => throwError(() => new Error(message))));
  }
}
