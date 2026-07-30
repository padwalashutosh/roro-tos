export class VerifiyOtpRequestDto {
  otpVerificationId?: number;
  emailId?: string;
  emailOtp?: string;
  mobileNumber?: number;
  mobileOtp?: string;

  constructor(
    otpVerificationId?: number,
    emailId?: string,
    emailOtp?: string,
    mobileNumber?: number,
    mobileOtp?: string
  ) {
    this.otpVerificationId = otpVerificationId;
    this.emailId = emailId;
    this.emailOtp = emailOtp;
    this.mobileNumber = mobileNumber;
    this.mobileOtp = mobileOtp;
  }
}