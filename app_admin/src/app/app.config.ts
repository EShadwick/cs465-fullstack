import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http';

import { routes } from './app.routes';
import { authInterceptProvider } from './utils/jwt.interceptor';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(routes),
    // withInterceptorsFromDi() lets provideHttpClient use class-based
    // interceptors registered under HTTP_INTERCEPTORS. It replaces the
    // guide's importProvidersFrom(HttpClientModule), which is deprecated.
    provideHttpClient(withInterceptorsFromDi()),
    authInterceptProvider
  ]
};
