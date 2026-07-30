import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class CheckListDto extends AuditEntity {
  checkListId?: number;
  checkListName?: string;
  sequenceId?: number;
  checkpointType?: ConfigurationDataSetDto;
  isDocRequired?: boolean;
  checklistRemark?: string;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    checkListId?: number,
    checkListName?: string,
    sequenceId?: number,
    checkpointType?: ConfigurationDataSetDto,
    isDocRequired?: boolean,
    checklistRemark?: string,
    isActive?: boolean,
    isDeleted?: boolean,
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.checkListId = checkListId;
    this.checkListName = checkListName;
    this.sequenceId = sequenceId;
    this.checkpointType = checkpointType;
    this.isDocRequired = isDocRequired;
    this.checklistRemark = checklistRemark;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}