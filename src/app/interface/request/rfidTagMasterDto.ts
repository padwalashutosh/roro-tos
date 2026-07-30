import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class RfidTagMasterDto extends AuditEntity {
  tagMasterId?: number;
  tagId?: string;
  tagType?: ConfigurationDataSetDto;
  tagStatus?: ConfigurationDataSetDto;
  assignedVin?: string;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    // RFID Tag properties
    tagMasterId?: number,
    tagId?: string,
    tagType?: ConfigurationDataSetDto,
    tagStatus?: ConfigurationDataSetDto,
    assignedVin?: string,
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
    
    this.tagMasterId = tagMasterId;
    this.tagId = tagId;
    this.tagType = tagType;
    this.tagStatus = tagStatus;
    this.assignedVin = assignedVin;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}

