import { AuditEntity } from "./audit-entity";
import { WorkFlowDefinitionDto } from "./workFlowDefinitionDto";
import { WorkflowStepsDto } from "./workflowStepsDto";
import { User } from "../user";

export class WorkflowInstanceDto extends AuditEntity {
  workflowInstanceId?: number;
  workflow?: WorkFlowDefinitionDto;
  entityId?: number;
  entityType?: string;
  currentStep?: WorkflowStepsDto;
  workFlowStatus?: number;
  startedAt?: any;
  completedAt?: any;
  reason?: string;
  actionBy?: User;
  assignedUser?: User;

  constructor(
    workflowInstanceId?: number,
    workflow?: WorkFlowDefinitionDto,
    entityId?: number,
    entityType?: string,
    currentStep?: WorkflowStepsDto,
    workFlowStatus?: number,
    startedAt?: any,
    completedAt?: any,
    reason?: string,
    actionBy?: User,
    assignedUser?: User,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.workflowInstanceId = workflowInstanceId;
    this.workflow = workflow;
    this.entityId = entityId;
    this.entityType = entityType;
    this.currentStep = currentStep;
    this.workFlowStatus = workFlowStatus;
    this.startedAt = startedAt;
    this.completedAt = completedAt;
    this.reason = reason;
    this.actionBy = actionBy;
    this.assignedUser = assignedUser;
  }
}