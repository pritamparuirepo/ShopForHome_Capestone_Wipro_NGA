import { Injectable } from '@angular/core';
import {
  HttpRequest,
  HttpHandler,
  HttpEvent,
  HttpInterceptor
} from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable()
export class AuthInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    // 1. Get the authentication token from localStorage.
    //    Make sure you are saving the token here after a successful login!
    const authToken = localStorage.getItem('authToken');

    // 2. If a token exists, clone the request and add the Authorization header.
    if (authToken) {
      const authReq = request.clone({
        headers: request.headers.set('Authorization', `Bearer ${authToken}`)
      });
      
      // 3. Pass the cloned, authorized request to the next handler.
      return next.handle(authReq);
    }

    // 4. If no token exists, pass the original request without modification.
    return next.handle(request);
  }
}
