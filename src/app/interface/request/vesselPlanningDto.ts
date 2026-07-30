import { AuditEntity } from "./audit-entity";
import { VesselsDto } from "./vesselsDto";

export class VesselPlanningDto extends AuditEntity {
  vesselPlanningId?: number;
  vinNo?: string;
  deckNumber?: number;
  slotCode?: string;
  vessel?: VesselsDto;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    vesselPlanningId?: number,
    vinNo?: string,
    deckNumber?: number,
    slotCode?: string,
    vessel?: VesselsDto,
    isActive?: boolean,
    isDeleted?: boolean,
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.vesselPlanningId = vesselPlanningId;
    this.vinNo = vinNo;
    this.deckNumber = deckNumber;
    this.slotCode = slotCode;
    this.vessel = vessel;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}