import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";

export class VesselCategoryDto extends AuditEntity {
  vesselCategoryId?: number;
  categoryCode?: string;
  categoryName?: string;
  vesselPrefix?: ConfigurationDataSetDto;
  vesselType?: ConfigurationDataSetDto;
  isDeleted?: boolean;
  remarks?: string;
  status?: boolean;

  constructor(
    vesselCategoryId?: number,
    categoryCode?: string,
    categoryName?: string,
    vesselPrefix?: ConfigurationDataSetDto,
    vesselType?: ConfigurationDataSetDto,
    isDeleted?: boolean,
    remarks?: string,
    status?: boolean,
    // Audit fields
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.vesselCategoryId = vesselCategoryId;
    this.categoryCode = categoryCode;
    this.categoryName = categoryName;
    this.vesselPrefix = vesselPrefix;
    this.vesselType = vesselType;
    this.isDeleted = isDeleted;
    this.remarks = remarks;
    this.status = status;
  }
}