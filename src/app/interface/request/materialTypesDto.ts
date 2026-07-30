export class MaterialTypesDto {
  materialTypeId?: number;
  materialTypeName?: string;
  description?: string;
  createdBy?: string;
  createdTime?: string;   // ISO date-time string
  modifiedBy?: string;
  modifiedTime?: string;  // ISO date-time string

  constructor(
    materialTypeId?: number,
    materialTypeName?: string,
    description?: string,
    createdBy?: string,
    createdTime?: string,
    modifiedBy?: string,
    modifiedTime?: string
  ) {
    this.materialTypeId = materialTypeId;
    this.materialTypeName = materialTypeName;
    this.description = description;
    this.createdBy = createdBy;
    this.createdTime = createdTime;
    this.modifiedBy = modifiedBy;
    this.modifiedTime = modifiedTime;
  }
}
