import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class VehicleMasterDto extends AuditEntity {
  vehicleId?: number;
  vin?: string;
  make?: ConfigurationDataSetDto;
  model?: ConfigurationDataSetDto;
  variant?: ConfigurationDataSetDto;
  fuelType?: ConfigurationDataSetDto;
  transmission?: ConfigurationDataSetDto;
  color?: string;
  isActive?: boolean;
  remarks?: string;
  isDeleted?: boolean;

  constructor(
    vehicleId?: number,
    vin?: string,
    make?: ConfigurationDataSetDto,
    model?: ConfigurationDataSetDto,
    variant?: ConfigurationDataSetDto,
    fuelType?: ConfigurationDataSetDto,
    transmission?: ConfigurationDataSetDto,
    color?: string,
    isActive?: boolean,
    remarks?: string,
    isDeleted?: boolean,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.vehicleId = vehicleId;
    this.vin = vin;
    this.make = make;
    this.model = model;
    this.variant = variant;
    this.fuelType = fuelType;
    this.transmission = transmission;
    this.color = color;
    this.isActive = isActive;
    this.remarks = remarks;
    this.isDeleted = isDeleted;
  }
}