import { AuditEntity } from "./audit-entity";

export class ShiftDto extends AuditEntity {
  shiftId?: number;
  shiftCode?: string;
  shiftName?: string;
  startTime?: string;  // LocalTime → string (HH:mm:ss)
  endTime?: string;    // LocalTime → string (HH:mm:ss)
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    shiftId?: number,
    shiftCode?: string,
    shiftName?: string,
    startTime?: string,
    endTime?: string,
    isActive?: boolean,
    isDeleted?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.shiftId = shiftId;
    this.shiftCode = shiftCode;
    this.shiftName = shiftName;
    this.startTime = startTime;
    this.endTime = endTime;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}