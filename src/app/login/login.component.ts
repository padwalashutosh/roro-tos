import { AfterViewInit, Component, OnDestroy, OnInit, Renderer2 } from '@angular/core';
import { FormBuilder, FormGroup, Validators, AbstractControl, ValidationErrors } from '@angular/forms';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AuthService } from '../auth/auth.service';
import { TokenStorage } from '../token.storage';
import { EnvService } from '../env.service';
import { LoginService } from './login.component.service';
import { VerifiyOtpRequestDto } from '../interface/request/VerifiyOtpRequestDto';

// ─── View states ─────────────────────────────────────────────────────────────
type ViewState = 'login' | 'forgot-step1' | 'forgot-step2' | 'reset-password';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
})

export class LoginComponent implements AfterViewInit, OnInit, OnDestroy {

  // ── Existing ──────────────────────────────────────────────────────────────
  loginForm: FormGroup;
  hidePassword  = true;
  isLoading     = false;
  version       = this.env.version;

  // ── Forgot-password state ─────────────────────────────────────────────────
  currentView: ViewState = 'login';

  forgotStep1Form!: FormGroup;
  forgotStep2Form!: FormGroup;
  resetPasswordForm!: FormGroup;

  otpSending    = false;
  otpCountdown  = 0;

  private otpVerificationId: number | null = null;
  private otpEmailId: string | null        = null;
  private verifiedUserId: number | null    = null;

  private countdownInterval: ReturnType<typeof setInterval> | null = null;

  // ─────────────────────────────────────────────────────────────────────────
  constructor(
    private fb: FormBuilder,
    private route: Router,
    private authService: AuthService,
    private tokenStorage: TokenStorage,
    private loginService: LoginService,
    private renderer: Renderer2,
    public  env: EnvService
  ) {
    this.loginForm = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });
  }

  // ── Getters ───────────────────────────────────────────────────────────────
  get f()   { return this.loginForm.controls; }
  get fp1() { return this.forgotStep1Form.controls; }
  get fp2() { return this.forgotStep2Form.controls; }
  get rp()  { return this.resetPasswordForm.controls; }

  // ─────────────────────────────────────────────────────────────────────────
  ngOnInit(): void {
    this.forgotStep1Form = this.fb.group({
      fpUsername: ['', Validators.required],
    });

    this.forgotStep2Form = this.fb.group({
      otp: ['', [Validators.required, Validators.minLength(4)]],
    });

    this.resetPasswordForm = this.fb.group(
      {
        newPassword:     ['', [Validators.required, Validators.minLength(6)]],
        confirmPassword: ['', Validators.required],
      },
      { validators: this.passwordMatchValidator }
    );
  }

  ngAfterViewInit(): void {
    this.disableAutocomplete();
  }

  ngOnDestroy(): void {
    this._clearCountdown();
  }

  // ── Existing methods — UNCHANGED ──────────────────────────────────────────
  disableAutocomplete(): void {
    setTimeout(() => {
      ['username', 'password'].forEach(field => {
        const el = document.getElementById(field);
        if (el) {
          this.renderer.setAttribute(el, 'autocomplete', 'new-' + field);
          this.renderer.setAttribute(el, 'autocorrect', 'off');
          this.renderer.setAttribute(el, 'autocapitalize', 'none');
          this.renderer.setProperty(el, 'autocomplete', 'off');
        }
      });
    }, 300);
  }

  onLogin(): void {
    if (this.loginForm.invalid) {
      this.loginForm.markAllAsTouched();
      return;
    }

    this.isLoading = true;
    const { username, password } = this.loginForm.value;

    this.loginService.login(username, password).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.httpStatus === 'OK') {
          const userDto = response.userDetailsWithMenuApiListDTO.user;

          this.tokenStorage.saveToken(userDto.token);
          this.tokenStorage.saveUserId(userDto.id);

          this.authService.userDetailsWithMenuApiListDto =
            response.userDetailsWithMenuApiListDTO;
          this.authService.storeUserData(response);
          this.authService.userForm = this.loginForm.value;
          this.authService.login(this.loginForm.value);

          this.route.navigate(['/home']);
        } else {
          this.showErrorMessage(response.message || 'Login failed. Please check your credentials.');
        }
      },
      error: (error) => {
        this.isLoading = false;
        let msg = 'An unexpected error occurred. Please try again.';
        if (error.status === 401)       msg = 'Invalid username or password.';
        else if (error.status === 0)    msg = 'Unable to connect to server. Please check your network.';
        else if (error.error?.message)  msg = error.error.message;
        this.showErrorMessage(msg);
      }
    });
  }

  togglePasswordVisibility(): void {
    this.hidePassword = !this.hidePassword;
  }

  showErrorMessage(message: string): void {
    Swal.fire({
      icon: 'error',
      title: 'Login Failed',
      text: message,
      allowOutsideClick: false,
      width: '500px'
    });
  }

  // ── NEW: Forgot-password methods ──────────────────────────────────────────

  showForgotPassword(event: Event): void {
    event.preventDefault();
    this._resetForgotState();
    this.currentView = 'forgot-step1';
  }

  // ─── Step 1: Send OTP ────────────────────────────────────────────────────
  onSendOtp(): void {
    if (this.forgotStep1Form.invalid) {
      this.forgotStep1Form.markAllAsTouched();
      return;
    }

    const username = this.forgotStep1Form.value.fpUsername.trim();
    this.otpSending = true;

    this.loginService.sendOtp(username).subscribe({
      next: (response) => {
        this.otpSending = false;

        if (response.error === false && response.data) {
          this.otpVerificationId = response.data.otpVerificationId;
          this.otpEmailId        = response.data.emailId;

          this.forgotStep2Form.reset();
          this._startCountdown(60);

          // ── OK button shown, user clicks OK then moves to step 2 ──
          Swal.fire({
            icon: 'success',
            title: 'OTP Sent',
            text: response.message || 'OTP has been sent to your registered email.',
            allowOutsideClick: false,
            confirmButtonText: 'OK',
            width: '500px'
          }).then(() => {
            this.currentView = 'forgot-step2';
          });

        } else {
          this._showForgotError('Send OTP Failed', response.message || 'Failed to send OTP. Please try again.');
        }
      },
      error: (err) => {
        this.otpSending = false;
        this._showForgotError('Send OTP Failed', err.message || 'Failed to send OTP. Please try again.');
      }
    });
  }

  // ─── Step 2: Validate OTP ────────────────────────────────────────────────
  onValidateOtp(): void {
    if (this.forgotStep2Form.invalid) {
      this.forgotStep2Form.markAllAsTouched();
      return;
    }

    if (!this.otpVerificationId || !this.otpEmailId) {
      this._showForgotError('Session Error', 'OTP session data is missing. Please go back and resend OTP.');
      return;
    }

    const payload = new VerifiyOtpRequestDto(
      this.otpVerificationId,
      this.otpEmailId,
      this.forgotStep2Form.value.otp.trim()
    );

    this.isLoading = true;

    this.loginService.validateOtp(payload).subscribe({
      next: (response) => {
        this.isLoading = false;

        if (response.error === false && response.data) {
          this.verifiedUserId = response.data.id;
          this._clearCountdown();

          Swal.fire({
            icon: 'success',
            title: 'OTP Verified',
            text: response.message || 'Your identity has been verified. Please set a new password.',
            allowOutsideClick: false,
            confirmButtonText: 'OK',
            width: '500px'
          }).then(() => {
            this.resetPasswordForm.reset();
            this.currentView = 'reset-password';
          });
        } else {
          this._showForgotError('Invalid OTP', response.message || 'The OTP you entered is incorrect. Please try again.');
        }
      },
      error: (err) => {
        this.isLoading = false;
        this._showForgotError('Invalid OTP', err.message || 'The OTP you entered is incorrect. Please try again.');
      }
    });
  }

  // ─── Resend OTP ──────────────────────────────────────────────────────────
  onResendOtp(event?: Event): void {
    if (event) event.preventDefault();
    if (this.otpCountdown > 0) return;

    const username = this.forgotStep1Form.value.fpUsername?.trim();
    if (!username) return;

    this.otpSending = true;

    this.loginService.sendOtp(username).subscribe({
      next: (response) => {
        this.otpSending = false;

        if (response.error === false && response.data) {
          this.otpVerificationId = response.data.otpVerificationId;
          this.otpEmailId        = response.data.emailId;

          this.forgotStep2Form.reset();
          this._startCountdown(60);

          Swal.fire({
            icon: 'success',
            title: 'OTP Resent',
            text: response.message || 'A new OTP has been sent to your registered email.',
            allowOutsideClick: false,
            confirmButtonText: 'OK',
            width: '500px'
          });
        } else {
          this._showForgotError('Resend Failed', response.message || 'Failed to resend OTP. Please try again.');
        }
      },
      error: (err) => {
        this.otpSending = false;
        this._showForgotError('Resend Failed', err.message || 'Failed to resend OTP. Please try again.');
      }
    });
  }

  // ─── Step 3: Reset Password ───────────────────────────────────────────────
  onResetPassword(): void {
    if (this.resetPasswordForm.invalid) {
      this.resetPasswordForm.markAllAsTouched();
      return;
    }

    if (!this.verifiedUserId) {
      this._showForgotError('Session Error', 'User session is missing. Please restart the forgot-password process.');
      return;
    }

    this.isLoading = true;
    const newPassword = this.resetPasswordForm.value.newPassword;

    this.loginService.updatePassword(this.verifiedUserId, newPassword).subscribe({
      next: (response) => {
        this.isLoading = false;

        const isSuccess =
          response?.error === false ||
          response?.status === 'OK' ||
          response?.httpStatus === 'OK';

        if (isSuccess) {
          Swal.fire({
            icon: 'success',
            title: 'Password Reset Successful',
            text: response?.message || 'Your password has been reset. Please log in with your new password.',
            allowOutsideClick: false,
            confirmButtonText: 'OK',
            width: '500px'
          }).then(() => {
            this.goToLogin();
          });
        } else {
          this._showForgotError('Reset Failed', response?.message || 'Failed to reset password. Please try again.');
        }
      },
      error: (err) => {
        this.isLoading = false;
        this._showForgotError('Reset Failed', err.message || 'Failed to reset password. Please try again.');
      }
    });
  }

  // ─── Return to login ──────────────────────────────────────────────────────
  goToLogin(event?: Event): void {
    if (event) event.preventDefault();
    this._resetForgotState();
    this.currentView = 'login';
  }

  // ── Private helpers ───────────────────────────────────────────────────────
  private passwordMatchValidator(control: AbstractControl): ValidationErrors | null {
    const newPassword     = control.get('newPassword')?.value;
    const confirmPassword = control.get('confirmPassword')?.value;
    return newPassword === confirmPassword ? null : { mismatch: true };
  }

  private _startCountdown(seconds: number): void {
    this._clearCountdown();
    this.otpCountdown = seconds;
    this.countdownInterval = setInterval(() => {
      this.otpCountdown--;
      if (this.otpCountdown <= 0) {
        this.otpCountdown = 0;
        this._clearCountdown();
      }
    }, 1000);
  }

  private _clearCountdown(): void {
    if (this.countdownInterval !== null) {
      clearInterval(this.countdownInterval);
      this.countdownInterval = null;
    }
  }

  private _resetForgotState(): void {
    this._clearCountdown();
    this.forgotStep1Form?.reset();
    this.forgotStep2Form?.reset();
    this.resetPasswordForm?.reset();
    this.otpVerificationId = null;
    this.otpEmailId        = null;
    this.verifiedUserId    = null;
    this.otpSending        = false;
    this.isLoading         = false;
  }

  private _showForgotError(title: string, message: string): void {
    Swal.fire({
      icon: 'error',
      title,
      text: message,
      allowOutsideClick: false,
      width: '500px'
    });
  }
}