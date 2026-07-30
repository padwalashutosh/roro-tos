import { AuditEntity } from "./audit-entity";
import { TransporterDto } from "./transporterDto";

export class DriverDto extends AuditEntity {
  driverId?: number;
  driverName?: string;
  licenseNumber?: string;
  licenseExpiryDate?: string; // LocalDate from backend becomes string in TS
  mobileNumber?: string;
  remarks?: string;
  transporter?: TransporterDto;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    // Driver properties
    driverId?: number,
    driverName?: string,
    licenseNumber?: string,
    licenseExpiryDate?: string,
    mobileNumber?: string,
    remarks?: string,
    transporter?: TransporterDto,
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
    
    this.driverId = driverId;
    this.driverName = driverName;
    this.licenseNumber = licenseNumber;
    this.licenseExpiryDate = licenseExpiryDate;
    this.mobileNumber = mobileNumber;
    this.remarks = remarks;
    this.transporter = transporter;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}