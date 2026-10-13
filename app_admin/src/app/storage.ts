import { InjectionToken } from '@angular/core';

// Injection token for the browser's localStorage.
// Components and services ask for BROWSER_STORAGE instead of touching the
// global localStorage directly, which keeps them easy to test.
export const BROWSER_STORAGE = new InjectionToken<Storage>('Browser Storage', {
  providedIn: 'root',
  factory: () => localStorage
});
