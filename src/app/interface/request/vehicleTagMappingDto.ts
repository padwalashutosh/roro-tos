import { AuditEntity } from "./audit-entity";
import { VehicleMasterDto } from "./vehicleMasterDto";
import { TagMasterDto } from "./tagMasterDto";
import { User } from "../user";

export class VehicleTagMappingDto extends AuditEntity {
  vehicleTaggingId?: number;
  vehicleId?: number;
  tagMasterId?: number;
  taggedTime?: string; // LocalDateTime → string (yyyy-MM-dd HH:mm:ss)
  taggedBy?: User;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    vehicleTaggingId?: number,
    vehicleId?: number,
    tagMasterId?: number,
    taggedTime?: string,
    taggedBy?: User,
    isActive?: boolean,
    isDeleted?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.vehicleTaggingId = vehicleTaggingId;
    this.vehicleId = vehicleId;
    this.tagMasterId = tagMasterId;
    this.taggedTime = taggedTime;
    this.taggedBy = taggedBy;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}