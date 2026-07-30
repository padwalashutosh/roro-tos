export class AuditEntity {
  createdBy?: any;
  modifiedBy?: any;
  createdTime?: any;     // or Date
  modifiedTime?: any;    // or Date

  constructor(
    createdBy?: number,
    modifiedBy?: number,
    createdTime?: any,
    modifiedTime?: any
  ) {
    this.createdBy = createdBy;
    this.modifiedBy = modifiedBy;
    this.createdTime = createdTime;
    this.modifiedTime = modifiedTime;
  }
}
