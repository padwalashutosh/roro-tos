import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";
import { YardDto } from "./yardDto";

export class ZoneMasterDto extends AuditEntity {
  zoneId?: number;
  zoneCode?: string;
  zoneName?: string;
  zoneType?: ConfigurationDataSetDto;
  capacity?: number;
  activeStatus?: boolean;
  isDeleted?: boolean;
  yard?: YardDto;

  constructor(
    zoneId?: number,
    zoneCode?: string,
    zoneName?: string,
    zoneType?: ConfigurationDataSetDto,
    capacity?: number,
    activeStatus?: boolean,
    isDeleted?: boolean,
    yard?: YardDto,
    // AuditEntity properties
    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.zoneId = zoneId;
    this.zoneCode = zoneCode;
    this.zoneName = zoneName;
    this.zoneType = zoneType;
    this.capacity = capacity;
    this.activeStatus = activeStatus;
    this.isDeleted = isDeleted;
    this.yard = yard;
  }
}