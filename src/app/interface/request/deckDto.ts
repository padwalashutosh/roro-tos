import { AuditEntity } from "./audit-entity";
import { VesselsDto } from "./vesselsDto";

export class DeckDto extends AuditEntity {
  deckId?: number;
  deckNumber?: number;
  deckCapacity?: number;
  vessel?: VesselsDto;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    deckId?: number,
    deckNumber?: number,
    deckCapacity?: number,
    vessel?: VesselsDto,
    isActive?: boolean,
    isDeleted?: boolean,
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);
    
    this.deckId = deckId;
    this.deckNumber = deckNumber;
    this.deckCapacity = deckCapacity;
    this.vessel = vessel;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}