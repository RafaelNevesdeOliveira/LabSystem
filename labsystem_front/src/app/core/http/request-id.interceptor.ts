import type { HttpInterceptorFn } from '@angular/common/http';

export const requestIdInterceptor: HttpInterceptorFn = (request, next) => {
  if (request.headers.has('X-Request-Id')) return next(request);
  return next(
    request.clone({ setHeaders: { 'X-Request-Id': crypto.randomUUID() } }),
  );
};
