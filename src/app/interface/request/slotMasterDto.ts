import { AuditEntity } from "./audit-entity";
import { ZoneMasterDto } from "./zoneMasterDto";

export class SlotMasterDto extends AuditEntity {
  slotId?: number;
  slotCode?: string;
  zone?: ZoneMasterDto;
  isOccupied?: boolean;
  isActive?: boolean;

  constructor(
    slotId?: number,
    slotCode?: string,
    zone?: ZoneMasterDto,
    isOccupied?: boolean,
    isActive?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.slotId = slotId;
    this.slotCode = slotCode;
    this.zone = zone;
    this.isOccupied = isOccupied;
    this.isActive = isActive;
  }
}