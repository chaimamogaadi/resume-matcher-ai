import { HttpInterceptorFn } from '@angular/common/http';

// Functional interceptor — reads token fresh from localStorage on every request
export const authInterceptor: HttpInterceptorFn = (req, next) => {
  // Read directly from localStorage — no service needed, avoids injection timing issues
  const token = localStorage.getItem('token');

  if (token) {
    const authReq = req.clone({
      headers: req.headers.set('Authorization', `Bearer ${token}`)
    });
    return next(authReq);
  }

  return next(req);
};