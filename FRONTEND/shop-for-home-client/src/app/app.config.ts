import { ApplicationConfig } from '@angular/core';
import { provideRouter } from '@angular/router';
import { provideHttpClient, withInterceptorsFromDi } from '@angular/common/http'; // <-- Import this
import { HTTP_INTERCEPTORS } from '@angular/common/http'; // <-- Import this

import { appRoutes } from './app.routes';
import { AuthInterceptor } from './interceptors/auth-interceptor';// <-- Import your interceptor

export const appConfig: ApplicationConfig = {
  providers: [
    provideRouter(appRoutes),
    // This line registers your interceptor
    { provide: HTTP_INTERCEPTORS, useClass: AuthInterceptor, multi: true }, 
    provideHttpClient(withInterceptorsFromDi()) // <-- Add this
  ]
};
