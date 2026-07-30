import { AuditEntity } from "./audit-entity";

export class TransporterDto extends AuditEntity {
  transporterId?: number;
  transporterCode?: string;
  companyName?: string;
  contactPersonName?: string;
  mobileNumber?: string;
  emailId?: string;
  address?: string;
  blacklistFlag?: boolean;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    // Transporter properties
    transporterId?: number,
    transporterCode?: string,
    companyName?: string,
    contactPersonName?: string,
    mobileNumber?: string,
    emailId?: string,
    address?: string,
    blacklistFlag?: boolean,
    isActive?: boolean,
    isDeleted?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    // Call AuditEntity constructor
    super(createdBy, modifiedBy, createdTime, modifiedTime);
    
    this.transporterId = transporterId;
    this.transporterCode = transporterCode;
    this.companyName = companyName;
    this.contactPersonName = contactPersonName;
    this.mobileNumber = mobileNumber;
    this.emailId = emailId;
    this.address = address;
    this.blacklistFlag = blacklistFlag;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}