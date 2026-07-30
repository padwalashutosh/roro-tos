import { User } from './../user';
import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class TagMasterDto extends AuditEntity {
  tagMasterId?: number;
  tagId?: string;
  assignedVin?: string;
  tagStatus?: ConfigurationDataSetDto;
  tagType?: ConfigurationDataSetDto;
  isActive?: boolean;
  isDeleted?: boolean;


  constructor(
    tagMasterId?: number,
    tagId?: string,
    assignedVin?: string,
    tagStatus?: ConfigurationDataSetDto,
    tagType?: ConfigurationDataSetDto,
    isActive?: boolean,
    isDeleted?: boolean,
    createdBy?: any,
    modifiedBy?: any,
    createdOn?: any,
    modifiedOn?: any
  ) {
    super(createdBy, modifiedBy, createdOn, modifiedOn);

    this.tagMasterId = tagMasterId;
    this.tagId = tagId;
    this.assignedVin = assignedVin;
    this.tagStatus = tagStatus;
    this.tagType = tagType;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
    this.createdBy = createdBy;
    this.modifiedBy = modifiedBy;
  }
}