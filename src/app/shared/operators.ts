import { WritableSignal } from '@angular/core';
import { EMPTY, MonoTypeOperatorFunction } from 'rxjs';
import { catchError } from 'rxjs/operators';

/**
 * Use on form "save" requests:
 *   this.saving.set(true);
 *   request$.pipe(stopSpinnerOnError(this.saving)).subscribe(saved => { … });
 *
 * If the request fails, the spinner is switched off and the error is swallowed
 * (the repository has already shown it as a toast), so the form stays usable.
 */
export function stopSpinnerOnError<T>(spinner: WritableSignal<boolean>): MonoTypeOperatorFunction<T> {
  return catchError(() => {
    spinner.set(false);
    return EMPTY;
  });
}
