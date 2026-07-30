import { AuditEntity } from "./audit-entity";
export class DamageTypesDto extends AuditEntity {

  damageTypeId?: number;
  damageCode?: string;
  damageDescription?: string;
  severityLevel?: number;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    damageTypeId?: number,
    damageCode?: string,
    damageDescription?: string,
    severityLevel?: number,
    isActive?: boolean,
    isDeleted?: boolean,
    // AuditEntityResponseDto properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {

    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.damageTypeId = damageTypeId;
    this.damageCode = damageCode;
    this.damageDescription = damageDescription;
    this.severityLevel = severityLevel;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}