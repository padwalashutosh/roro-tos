import { AuditEntity } from "./audit-entity";
import { ShiftDto } from "./shiftDto";
import { User } from "../user";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class DriverOnDutyDto extends AuditEntity {
  driverOnDutyId?: number;
  dutyDate?: string; // LocalDate → string (yyyy-MM-dd)
  shift?: ShiftDto;
  movementCategory?: ConfigurationDataSetDto;
  driver?: User;
  isActive?: boolean;
  isDelete?: boolean;

  constructor(
    driverOnDutyId?: number,
    dutyDate?: string,
    shift?: ShiftDto,
    movementCategory?: ConfigurationDataSetDto,
    driver?: User,
    isActive?: boolean,
    isDelete?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.driverOnDutyId = driverOnDutyId;
    this.dutyDate = dutyDate;
    this.shift = shift;
    this.movementCategory = movementCategory;
    this.driver = driver;
    this.isActive = isActive;
    this.isDelete = isDelete;
  }
}