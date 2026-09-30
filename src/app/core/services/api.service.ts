import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';

/** Every backend response looks like this (see backend controllers). */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

/** Error thrown by ApiService — carries the HTTP status and the backend's message. */
export class ApiError extends Error {
  /** set to true once a toast has shown this error, so components don't show it twice */
  shown = false;
  constructor(message: string, public status: number) {
    super(message);
  }
}

/** True if a toast for this error was already displayed. */
export const alreadyShown = (error: unknown): boolean => error instanceof ApiError && error.shown;

/**
 * The ONLY place that talks to the Node.js backend.
 *
 *   Angular component → Angular service → ApiService → HTTP → Express → Mongoose → MongoDB
 *
 * It unwraps `{ success, message, data }` so callers receive just `data`,
 * and turns HTTP errors into a readable ApiError.
 * The login token is added automatically by core/interceptors/auth.interceptor.ts.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private baseUrl = environment.apiUrl;

  get<T>(path: string): Observable<T> {
    return this.http.get<ApiResponse<T>>(this.baseUrl + path).pipe(map(res => res.data), catchError(this.toApiError));
  }

  post<T>(path: string, body: unknown): Observable<T> {
    return this.http.post<ApiResponse<T>>(this.baseUrl + path, body).pipe(map(res => res.data), catchError(this.toApiError));
  }

  put<T>(path: string, body: unknown): Observable<T> {
    return this.http.put<ApiResponse<T>>(this.baseUrl + path, body).pipe(map(res => res.data), catchError(this.toApiError));
  }

  delete<T>(path: string): Observable<T> {
    return this.http.delete<ApiResponse<T>>(this.baseUrl + path).pipe(map(res => res.data), catchError(this.toApiError));
  }

  private toApiError = (error: HttpErrorResponse) => {
    const message = error.status === 0
      ? `Cannot reach the server at ${this.baseUrl}. Is the backend running?`
      : error.error?.message || error.message;
    return throwError(() => new ApiError(message, error.status));
  };
}
