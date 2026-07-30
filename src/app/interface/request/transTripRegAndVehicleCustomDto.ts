import { TranspTripRegistrationsDto } from "./TranspTripRegistrationsDto";
import { VehicleMasterDto } from "./vehicleMasterDto";

export class TransTripRegAndVehicleCustomDto {
  transpTripRegistrationsDto?: TranspTripRegistrationsDto;
  vehicles?: VehicleMasterDto[];
  isExcelUpload?: boolean;

  constructor(
    transpTripRegistrationsDto?: TranspTripRegistrationsDto,
    vehicles?: VehicleMasterDto[],
    isExcelUpload?: boolean
  ) {
    this.transpTripRegistrationsDto = transpTripRegistrationsDto;
    this.vehicles = vehicles;
    this.isExcelUpload = isExcelUpload;
  }
}