import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { APP_CONFIG } from './app-config';

/**
 * Builds the browser-tab title for every page from APP_CONFIG.
 *
 *   route title 'Doctors'   →  "Doctors · Hospozone"
 *   no route title (home)   →  "Hospozone — Multispeciality care, closer to you"
 *
 * Routes therefore only contain the page name, never the app name.
 */
@Injectable({ providedIn: 'root' })
export class AppTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(snapshot);
    this.title.setTitle(pageTitle ? `${pageTitle} · ${APP_CONFIG.name}` : `${APP_CONFIG.name} — ${APP_CONFIG.tagline}`);
  }
}
