import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, provideBrowserGlobalErrorListeners } from '@angular/core';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './core/http/auth.interceptor';
import { apiErrorInterceptor } from './core/http/api-error.interceptor';
import { loadingInterceptor } from './core/http/loading.interceptor';
import { requestIdInterceptor } from './core/http/request-id.interceptor';
import { resilienceInterceptor } from './core/http/resilience.interceptor';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideRouter(routes),
    provideHttpClient(
      withInterceptors([
        requestIdInterceptor,
        authInterceptor,
        apiErrorInterceptor,
        resilienceInterceptor,
        loadingInterceptor,
      ]),
    ),
    { provide: LOCALE_ID, useValue: 'pt-BR' },
  ],
};
