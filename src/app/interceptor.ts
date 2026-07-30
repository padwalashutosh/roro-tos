import { HttpEvent, HttpErrorResponse, HttpHandler, HttpInterceptor, HttpRequest, HttpResponse } from "@angular/common/http";
import { Injectable } from "@angular/core";
import { NgxSpinnerService } from "ngx-spinner";
import { Observable, throwError } from "rxjs";
import { finalize, tap } from "rxjs/operators";
import { AuthService } from "./auth/auth.service";
import { TokenStorage } from "./token.storage";
import { catchError } from 'rxjs/operators'
import { EnvService } from "./env.service";
import { MatSnackBar } from "@angular/material/snack-bar";
import Swal from "sweetalert2";
const TOKEN_HEADER_KEY = 'Authorization';
@Injectable()
export class Interceptor implements HttpInterceptor {

  constructor(
    private snackBar: MatSnackBar,
    private spinner: NgxSpinnerService,
    private token: TokenStorage,
    private authService: AuthService,
    public env: EnvService
  ) { }

  intercept(request: HttpRequest<unknown>, next: HttpHandler): Observable<HttpEvent<unknown>> {
    let authReq = request.clone();
    const token = this.token.getToken();

    // Attach token only if the URL is not excluded
    if (token) {
      authReq = request.clone({ headers: request.headers.set('Authorization', `Bearer ${token}`) });
    }

    // Show the spinner
    this.spinner.show();

    return next.handle(authReq).pipe(
      finalize(() => this.spinner.hide()),
      catchError((error: HttpErrorResponse) => {
        this.spinner.hide();
        console.error('HTTP error occurred:', error);
        let errorMessage = 'An unexpected error occurred. Please try again later.';

        if (error.status === 401) {
          this.authService.logout();
          errorMessage = 'Your session has expired. Please log in again.';
        } else if (error.status === 404) {
          errorMessage = 'The requested resource was not found. Please check the URL.';
        } else if (error.status === 500) {
          errorMessage = 'Internal server error. Please contact support.';
          return [new HttpResponse({ body: error.error, status: 200 })];
        } else if (error.status === 0) {
          errorMessage = 'Network error occurred. Please check your internet connection.';
        } else if (error.status === 409) {
          return [new HttpResponse({ body: error.error, status: 200 })];
        } else if (error.status === 400) {
          return [new HttpResponse({ body: error.error, status: 200 })];
        }

        Swal.fire({
          position: 'top',
          icon: 'error',
          title: 'Error',
          text: error.message,
        });
        return throwError(error);
      })
    );
  }

}
