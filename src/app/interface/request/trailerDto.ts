import { AuditEntity } from "./audit-entity";
import { TransporterDto } from "./transporterDto";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class TrailerDto extends AuditEntity {
  trailerId?: number;
  trailerCode?: string;
  transporter?: TransporterDto;
  trailerType?: ConfigurationDataSetDto;
  vehicleCapacity?: number;
  fasTagId?: string;
  gpsDeviceId?: string;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    // Trailer properties
    trailerId?: number,
    trailerCode?: string,
    transporter?: TransporterDto,
    trailerType?: ConfigurationDataSetDto,
    vehicleCapacity?: number,
    fasTagId?: string,
    gpsDeviceId?: string,
    isActive?: boolean,
    isDeleted?: boolean,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    // Call AuditEntity constructor
    super(createdBy, modifiedBy, createdTime, modifiedTime);
    
    this.trailerId = trailerId;
    this.trailerCode = trailerCode;
    this.transporter = transporter;
    this.trailerType = trailerType;
    this.vehicleCapacity = vehicleCapacity;
    this.fasTagId = fasTagId;
    this.gpsDeviceId = gpsDeviceId;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}