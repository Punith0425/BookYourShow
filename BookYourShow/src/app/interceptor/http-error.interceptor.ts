import { Injectable } from '@angular/core';
import { HttpInterceptor, HttpRequest, HttpHandler, HttpEvent, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';

@Injectable()
export class HttpErrorInterceptor implements HttpInterceptor {

  constructor() {}

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    return next.handle(request).pipe(
      catchError((error: HttpErrorResponse) => {
        let errorMessage = 'An unknown error occurred';
        
        if (error.error && typeof error.error === 'object' && 'message' in error.error) {
          // Client-side error
          errorMessage = `Client Error: ${error.error.message}`;
        } else {
          // Server-side error
          switch (error.status) {
            case 0:
              errorMessage = 'Network Error: Unable to connect to server';
              break;
            case 400:
              errorMessage = 'Bad Request: Invalid data sent to server';
              break;
            case 401:
              errorMessage = 'Unauthorized: Authentication required';
              break;
            case 403:
              errorMessage = 'Forbidden: Access denied';
              break;
            case 404:
              errorMessage = 'Not Found: Resource not available';
              break;
            case 500:
              errorMessage = 'Internal Server Error: Server encountered an error';
              break;
            case 503:
              errorMessage = 'Service Unavailable: Server is temporarily unavailable';
              break;
            default:
              errorMessage = `Server Error: ${error.status} - ${error.statusText}`;
          }
        }

        console.error('HTTP Error:', {
          url: request.url,
          method: request.method,
          status: error.status,
          message: errorMessage,
          error: error.error
        });

        return throwError(() => new Error(errorMessage));
      })
    );
  }
}
