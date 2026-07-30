import { UsersDto } from "./userDto";

export class ConfigurationDataSetDto {
  configurationDataId?: number;
  code?: string;
  name?: string;
  status?: boolean;
  isDeleted?: boolean;
  createdBy?: UsersDto;
  modifiedBy?: UsersDto;
  createdOn?: string; // date-time string
  modifiedOn?: string; // date-time string

  constructor(
    configurationDataId?: number,
    code?: string,
    name?: string,
    status?: boolean,
    isDeleted?: boolean,
    createdBy?: UsersDto,
    modifiedBy?: UsersDto,
    createdOn?: string,
    modifiedOn?: string
  ) {
    this.configurationDataId = configurationDataId;
    this.code = code;
    this.name = name;
    this.status = status;
    this.isDeleted = isDeleted;
    this.createdBy = createdBy;
    this.modifiedBy = modifiedBy;
    this.createdOn = createdOn;
    this.modifiedOn = modifiedOn;
  }
}