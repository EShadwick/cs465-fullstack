import { Injectable, Provider } from '@angular/core';
import { HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { HttpInterceptor, HTTP_INTERCEPTORS } from '@angular/common/http';
import { Router } from '@angular/router';
import { Observable, catchError, throwError } from 'rxjs';

import { AuthenticationService } from '../services/authentication.service';

// Adds "Authorization: Bearer <JWT>" to every outgoing API call while the
// user is logged in, so the trip-data service does not have to handle the
// token itself.
@Injectable()
export class JwtInterceptor implements HttpInterceptor {

  constructor(
    private authenticationService: AuthenticationService,
    private router: Router
  ) {}

  intercept(request: HttpRequest<any>, next: HttpHandler): Observable<HttpEvent<any>> {
    var isAuthAPI: boolean;

    // console.log('Interceptor::URL' + request.url);
    // The login and register calls go out without a token.
    // The URLs are absolute (http://localhost:3000/api/login), so check
    // the end of the URL rather than the start.
    if (request.url.endsWith('/login') ||
        request.url.endsWith('/register')) {
      isAuthAPI = true;
    }
    else {
      isAuthAPI = false;
    }

    if (this.authenticationService.isLoggedIn() && !isAuthAPI) {
      let token = this.authenticationService.getToken();
      // console.log(token);
      const authReq = request.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`
        }
      });
      return next.handle(authReq).pipe(
        catchError((error: HttpErrorResponse) => {
          // The server rejected our token (expired, or signed with a
          // different secret). Clear it and send the user back to login.
          if (error.status === 401) {
            this.authenticationService.logout();
            this.router.navigate(['login']);
          }
          return throwError(() => error);
        })
      );
    }
    return next.handle(request);
  }
}

// Provider that registers the interceptor in app.config.ts
export const authInterceptProvider: Provider =
  { provide: HTTP_INTERCEPTORS,
    useClass: JwtInterceptor, multi: true };
