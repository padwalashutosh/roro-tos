import { AuditEntity } from "./audit-entity";
import { VehicleMasterDto } from "./vehicleMasterDto";
import { DriverOnDutyDto } from "./driverOnDutyDto";
import { VesselsDto } from "./vesselsDto";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class VesselVehicleDriverAssignmentDto extends AuditEntity {
  vesselVehicledriverAssignmentId?: number;
  vehicle?: VehicleMasterDto;
  driverOnDuty?: DriverOnDutyDto;
  vessel?: VesselsDto;
  assignmentStatus?: ConfigurationDataSetDto;
  tripStartTime?: any;
  tripCompletedTime?: any;
  assignedTime?: any;
  isActive?: boolean;
  isDeleted?: boolean;

  constructor(
    vesselVehicledriverAssignmentId?: number,
    vehicle?: VehicleMasterDto,
    driverOnDuty?: DriverOnDutyDto,
    vessel?: VesselsDto,
    assignmentStatus?: ConfigurationDataSetDto,
    tripStartTime?: any,
    tripCompletedTime?: any,
    assignedTime?: any,
    isActive?: boolean,
    isDeleted?: boolean,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.vesselVehicledriverAssignmentId = vesselVehicledriverAssignmentId;
    this.vehicle = vehicle;
    this.driverOnDuty = driverOnDuty;
    this.vessel = vessel;
    this.assignmentStatus = assignmentStatus;
    this.tripStartTime = tripStartTime;
    this.tripCompletedTime = tripCompletedTime;
    this.assignedTime = assignedTime;
    this.isActive = isActive;
    this.isDeleted = isDeleted;
  }
}