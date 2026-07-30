import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import { VerifiyOtpRequestDto } from '../interface/request/VerifiyOtpRequestDto';
import { UsersDto } from '../interface/request/userDto';

@Injectable({ providedIn: 'root' })
export class LoginService {

  constructor(private http: HttpClient, private env: EnvService) {}

  // ── Existing ──────────────────────────────────────────────────────────────
  login(username: string, password: string): Observable<any> {
    const url = `${this.env.loginUrl}ro-ro-tos-rbac/api/v1/token/generate`;
    return this.http.post<any>(url, { username, password });
  }

  // ── Forgot Password – Step 1: Send OTP ───────────────────────────────────
  /**
   * Sends OTP to the registered email/mobile for the given username.
   * GET /ro-ro-tos/api/v1/notification/send-otp/{username}
   *
   * Success response shape:
   * {
   *   data: { otpVerificationId: number; emailId: string; mobileNumber: string | null },
   *   status: string; message: string; error: boolean; timestamp: string;
   * }
   */
  sendOtp(username: string): Observable<any> {
    const url = `${this.env.loginUrl}ro-ro-tos/api/v1/notification/send-otp/${username}`;
    return this.http.get<any>(url).pipe(catchError(this.handleError));
  }

  // ── Forgot Password – Step 2: Validate OTP ───────────────────────────────
  /**
   * Validates the OTP entered by the user.
   * POST /ro-ro-tos/api/v1/notification/validate-otp
   *
   * Request body: VerifiyOtpRequestDto { otpVerificationId, emailId, emailOtp }
   * Success response shape:
   * {
   *   data: { id: number; firstName: string; userName: string; ... },
   *   status: string; message: string; error: boolean; timestamp: string;
   * }
   */
  validateOtp(payload: VerifiyOtpRequestDto): Observable<any> {
    const url = `${this.env.loginUrl}ro-ro-tos/api/v1/notification/validate-otp`;
    return this.http.post<any>(url, payload).pipe(catchError(this.handleError));
  }

  // ── Forgot Password – Step 3: Reset Password ─────────────────────────────
  /**
   * Updates the user's password.
   * PUT /ro-ro-tos-rbac/users/update/{id}
   *
   * Passes id in URL and { id, password } in body via UsersDto.
   */
  updatePassword(id: number, password: string): Observable<any> {
    const url = `${this.env.loginUrl}ro-ro-tos-rbac/users/update/${id}`;
    const payload: UsersDto = {  password };
    return this.http.put<any>(url, payload).pipe(catchError(this.handleError));
  }

  // ── Private error handler ─────────────────────────────────────────────────
  private handleError(error: HttpErrorResponse) {
    let message = 'An unexpected error occurred. Please try again.';
    if (error.status === 0) {
      message = 'Unable to connect to server. Please check your network.';
    } else if (error.error?.message) {
      message = error.error.message;
    } else if (error.message) {
      message = error.message;
    }
    return throwError(() => new Error(message));
  }
}