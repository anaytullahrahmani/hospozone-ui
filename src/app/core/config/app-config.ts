/**
 * ───────────────────────────────────────────────────────────────
 *  APPLICATION-WIDE CONSTANTS  (single source of truth)
 * ───────────────────────────────────────────────────────────────
 * Change a value here and it changes everywhere in the app:
 * header, sidebar, login pages, footer, browser tab title,
 * documents (prescriptions / invoices), seed data e-mails, etc.
 *
 *   name: 'Hospozone'  →  name: 'My Hospital'   … and you're done.
 *
 * Environment-specific values (API URL, useApi flag) live in
 * src/environments/ instead, because they differ between dev and prod.
 */
export const APP_CONFIG = {
  /** Product / hospital name shown in the UI */
  name: 'Hospozone',

  /** Short line used on the home page and in the default <title> */
  tagline: 'Multispeciality care, closer to you',

  /** Used for demo e-mail addresses: admin@hospozone.in, dr.arjun@hospozone.in … */
  emailDomain: 'hospozone.in',

  /** Prefix for browser localStorage keys (keeps this app's data separate) */
  storagePrefix: 'hospozone',

  /** Shown in the footer of every layout */
  developer: 'Anaytullah Rahmani'
} as const;

// ── Values built from the name (so they follow automatically when the name changes) ──

/** "Hospozone Hospital" — for places that need the full hospital name */
export const HOSPITAL_NAME = `${APP_CONFIG.name} Hospital`;

/** "Hospozone Healthcare Pvt. Ltd." — used in the copyright line */
export const LEGAL_NAME = `${APP_CONFIG.name} Healthcare Pvt. Ltd.`;
