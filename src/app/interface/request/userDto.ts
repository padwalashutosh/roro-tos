import { TransporterDto } from "./transporterDto";

export class UsersDto {
  id?: number;
  userName?: string;
  password?: string;

  firstName?: string;
  middleName?: string;
  lastName?: string;

  email?: string;
  phoneNumber?: string;
  dob?: string;

  isActive?: boolean;
  isDeleted?: boolean;
  isBlocked?: boolean;

  emailVerified?: boolean;
  otpVerified?: boolean;

  otp?: string;
  otpGeneratedTime?: string;

  wrongOtpAttempts?: number;
  wrongPasswordAttempts?: number;

  blockedUntil?: string;
  unBlockTime?: string;

  companyName?: string;

  transporter?: TransporterDto; // Replace with TransporterDto if created

  constructor(
    id?: number,
    userName?: string,
    password?: string,
    firstName?: string,
    middleName?: string,
    lastName?: string,
    email?: string,
    phoneNumber?: string,
    dob?: string,
    isActive?: boolean,
    isDeleted?: boolean,
    isBlocked?: boolean,
    emailVerified?: boolean,
    otpVerified?: boolean,
    otp?: string,
    otpGeneratedTime?: string,
    wrongOtpAttempts?: number,
    wrongPasswordAttempts?: number,
    blockedUntil?: string,
    unBlockTime?: string,
    companyName?: string,
    transporter?: TransporterDto
  ) {
    this.id = id;
    this.userName = userName;
    this.password = password;

    this.firstName = firstName;
    this.middleName = middleName;
    this.lastName = lastName;

    this.email = email;
    this.phoneNumber = phoneNumber;
    this.dob = dob;

    this.isActive = isActive;
    this.isDeleted = isDeleted;
    this.isBlocked = isBlocked;

    this.emailVerified = emailVerified;
    this.otpVerified = otpVerified;

    this.otp = otp;
    this.otpGeneratedTime = otpGeneratedTime;

    this.wrongOtpAttempts = wrongOtpAttempts;
    this.wrongPasswordAttempts = wrongPasswordAttempts;

    this.blockedUntil = blockedUntil;
    this.unBlockTime = unBlockTime;

    this.companyName = companyName;
    this.transporter = transporter;
  }
}