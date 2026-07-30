import { AuditEntity } from "./audit-entity";

export class ProcessStepRequestDto extends AuditEntity {

  trailerNumber?: string;
  remark?: string;
  bayId?: number;
  isTripCancelled?: boolean;

  constructor(
    trailerNumber?: string,
    remark?: string,
    bayId?: number,
    isTripCancelled?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {

    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.trailerNumber = trailerNumber;
    this.remark = remark;
    this.bayId = bayId;
    this.isTripCancelled = isTripCancelled;
  }
}