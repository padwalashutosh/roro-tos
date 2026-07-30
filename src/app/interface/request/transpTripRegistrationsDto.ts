import { AuditEntity } from "./audit-entity";
import { TrailerDto } from "./trailerDto";
import { DriverDto } from "./driverDto";
import { TransporterDto } from "./transporterDto";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class TranspTripRegistrationsDto extends AuditEntity {
  transpTripId?: number;
  trailer?: TrailerDto;
  driver?: DriverDto;
  helperName?: string;
  vehiclePortEnteringDateTime?: any;
  totalNosOfVehicles?: number;
  isTripCancelled?: boolean;
  vehicleBlockForTrip?: number;
  remark?: string;
  transporters?: TransporterDto;
  tripStatus?: ConfigurationDataSetDto;
  isParent?: boolean;
  parentId?: number;
  isDeleted?: boolean;
  isActive?: boolean;

  constructor(
    transpTripId?: number,
    trailer?: TrailerDto,
    driver?: DriverDto,
    helperName?: string,
    vehiclePortEnteringDateTime?: any,
    totalNosOfVehicles?: number,
    isTripCancelled?: boolean,
    vehicleBlockForTrip?: number,
    remark?: string,
    transporters?: TransporterDto,
    tripStatus?: ConfigurationDataSetDto,
    isParent?: boolean,
    parentId?: number,
    isDeleted?: boolean,
    isActive?: boolean,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.transpTripId = transpTripId;
    this.trailer = trailer;
    this.driver = driver;
    this.helperName = helperName;
    this.vehiclePortEnteringDateTime = vehiclePortEnteringDateTime;
    this.totalNosOfVehicles = totalNosOfVehicles;
    this.isTripCancelled = isTripCancelled;
    this.vehicleBlockForTrip = vehicleBlockForTrip;
    this.remark = remark;
    this.transporters = transporters;
    this.tripStatus = tripStatus;
    this.isParent = isParent;
    this.parentId = parentId;
    this.isDeleted = isDeleted;
    this.isActive = isActive;
  }
}