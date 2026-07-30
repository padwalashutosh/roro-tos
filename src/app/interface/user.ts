import { Role } from "./request/role";

export class User {
  contactNumber?: string;
  createdBy?: string;
  creationTime?: string;
  emailId?: string;
  fullName?: string;
  id?: number;
  isActive?: boolean;
  isDeleted?: boolean;
  lastLoggedInTime?: string;
  mobileNumber?: number;
  modifiedBy?: string;
  modifiedTime?: string;
  password?: string;
  role?: Role;
  userId?: string;
}