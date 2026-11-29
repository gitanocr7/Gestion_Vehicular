import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const authService = inject(AuthService);
  const router = inject(Router);
  const token = authService.getToken();

  if (
    !token ||
    req.url.includes('/login/') ||
    req.url.includes('/registro/')
  ) {
    return next(req);
  }

  const requestAutenticada = req.clone({
    setHeaders: {
      Authorization: `Token ${token}`
    }
  });

  return next(requestAutenticada).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status !== 401) {
        return throwError(() => error);
      }

      // Token vencido o inválido: se cierra la sesión.
      authService.logout();

      // Se reintenta sin token. Si el endpoint es público (vehículos,
      // mapa) la página sigue funcionando; si es privado, se manda al login.
      return next(req).pipe(
        catchError((errorReintento: HttpErrorResponse) => {
          if (errorReintento.status === 401) {
            router.navigate(['/login']);
          }
          return throwError(() => errorReintento);
        })
      );
    })
  );
};