import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class YardDto extends AuditEntity {
  yardId?: number;
  yardCode?: string;
  yardName?: string;
  yardType?: ConfigurationDataSetDto;
  vehicleType?: ConfigurationDataSetDto;
  locationDescription?: string;
  totalCapacity?: number;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    yardId?: number,
    yardCode?: string,
    yardName?: string,
    yardType?: ConfigurationDataSetDto,
    vehicleType?: ConfigurationDataSetDto,
    locationDescription?: string,
    totalCapacity?: number,
    isActive?: boolean,
    isDeleted?: boolean,
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);
    
    this.yardId = yardId;
    this.yardCode = yardCode;
    this.yardName = yardName;
    this.yardType = yardType;
    this.vehicleType = vehicleType;
    this.locationDescription = locationDescription;
    this.totalCapacity = totalCapacity;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}