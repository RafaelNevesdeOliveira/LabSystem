import { HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthStorageService } from '../auth/auth-storage.service';
import { ApiErrorService } from '../services/api-error.service';

export const apiErrorInterceptor: HttpInterceptorFn = (request, next) => {
  const errors = inject(ApiErrorService);
  const storage = inject(AuthStorageService);
  const router = inject(Router);
  return next(request).pipe(
    catchError((error: HttpErrorResponse) => {
      let message =
        typeof error.error?.error?.message === 'string'
          ? error.error.error.message
          : 'Não foi possível concluir a operação.';
      const firstDetail = error.error?.error?.details?.[0];
      if (typeof firstDetail?.message === 'string') {
        message = `${message}: ${firstDetail.message}`;
      }
      errors.show(message);
      if (error.status === 401 && !request.url.endsWith('/auth/login')) {
        storage.clear();
        void router.navigate(['/login'], { queryParams: { sessionExpired: true } });
      }
      return throwError(() => error);
    }),
  );
};
