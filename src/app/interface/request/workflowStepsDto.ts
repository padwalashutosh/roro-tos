import { AuditEntity } from "./audit-entity";
import { WorkFlowDefinitionDto } from "./workFlowDefinitionDto";

export class WorkflowStepsDto extends AuditEntity {
  workFlowStepsId?: number;
  workflowDefinition?: WorkFlowDefinitionDto;
  stepOrder?: number;
  assignmentMode?: number;
  stepName?: string;
  roleId?: number;
  roleName?: string;
  minAmount?: number;
  maxAmount?: number;
  isFinalApprover?: boolean;

  constructor(
    workFlowStepsId?: number,
    workflowDefinition?: WorkFlowDefinitionDto,
    stepOrder?: number,
    assignmentMode?: number,
    stepName?: string,
    roleId?: number,
    roleName?: string,
    minAmount?: number,
    maxAmount?: number,
    isFinalApprover?: boolean,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.workFlowStepsId = workFlowStepsId;
    this.workflowDefinition = workflowDefinition;
    this.stepOrder = stepOrder;
    this.assignmentMode = assignmentMode;
    this.stepName = stepName;
    this.roleId = roleId;
    this.roleName = roleName;
    this.minAmount = minAmount;
    this.maxAmount = maxAmount;
    this.isFinalApprover = isFinalApprover;
  }
}