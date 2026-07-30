import { AuditEntity } from "./audit-entity";
import { WorkflowInstanceDto } from "./workflowInstanceDto";
import { WorkflowStepsDto } from "./workflowStepsDto";
import { User } from "../user";

export class WorkflowActionDto extends AuditEntity {
  workflowActionId?: number;
  workflowInstance?: WorkflowInstanceDto;
  workflowStep?: WorkflowStepsDto;
  user?: User;
  action?: number;
  comments?: string;
  actionTime?: any;

  constructor(
    workflowActionId?: number,
    workflowInstance?: WorkflowInstanceDto,
    workflowStep?: WorkflowStepsDto,
    user?: User,
    action?: number,
    comments?: string,
    actionTime?: any,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.workflowActionId = workflowActionId;
    this.workflowInstance = workflowInstance;
    this.workflowStep = workflowStep;
    this.user = user;
    this.action = action;
    this.comments = comments;
    this.actionTime = actionTime;
  }
}