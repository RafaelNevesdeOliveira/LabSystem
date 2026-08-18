import { HttpContextToken, HttpErrorResponse, type HttpInterceptorFn } from '@angular/common/http';
import { retry, throwError, timer, timeout } from 'rxjs';

export const HTTP_RETRY_ENABLED = new HttpContextToken<boolean>(() => true);
const TRANSIENT_STATUSES = new Set([0, 408, 429, 502, 503, 504]);

export const resilienceInterceptor: HttpInterceptorFn = (request, next) =>
  next(request).pipe(
    timeout(request.method === 'GET' ? 30_000 : 45_000),
    retry({
      count: 2,
      delay: (error: HttpErrorResponse, attempt) => {
        const idempotent = ['GET', 'HEAD', 'OPTIONS'].includes(request.method);
        if (!idempotent || !request.context.get(HTTP_RETRY_ENABLED) || !TRANSIENT_STATUSES.has(error.status)) {
          return throwError(() => error);
        }
        return timer(350 * attempt);
      },
    }),
  );
