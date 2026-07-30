import { AuditEntity } from "./audit-entity";

export class WorkFlowDefinitionDto extends AuditEntity {
  workFlowDefinitionId?: number;
  name?: string;
  entityType?: string;
  isActive?: boolean;

  constructor(
    workFlowDefinitionId?: number,
    name?: string,
    entityType?: string,
    isActive?: boolean,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.workFlowDefinitionId = workFlowDefinitionId;
    this.name = name;
    this.entityType = entityType;
    this.isActive = isActive;
  }
}