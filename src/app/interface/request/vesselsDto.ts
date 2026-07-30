import { AuditEntity } from "./audit-entity";
import { ConfigurationDataSetDto } from "./configurationDataSetDto";
import { VesselCategoryDto } from "./vesselCategoryDto";

export class VesselsDto extends AuditEntity {
  vesselId?: number;
  vesselName?: string;
  imoNumber?: string;
  vesselCapacity?: number;
  remarks?: string;
  isActive?: boolean;
  isDeleted?: boolean;

  vesselPrefix?: ConfigurationDataSetDto;
  vesselType?: ConfigurationDataSetDto;
  vesselCategory?: VesselCategoryDto;

  callSign?: string;
  builtPlace?: string;
  noOfDeck?: number;

  shipRegistryCertNo?: string;
  shipRegistryCertValidity?: any;

  safetyMgmtCertNo?: string;
  safetyMgmtCertValidity?: any;

  ispsCompliance?: boolean;

  lengthOverall?: number;
  beam?: number;
  lbp?: number;

  teuCapacity?: number;

  grossTonnage?: number;
  netTonnage?: number;
  deadWeightTonnage?: number;

  maxSpeed?: number;

  ownerName?: string;
  contactPerson?: string;

  noOfEngines?: number;
  mmsiNo?: string;

  builtYear?: any;
  status?: boolean;

  constructor(
    vesselId?: number,
    vesselName?: string,
    imoNumber?: string,
    vesselCapacity?: number,
    remarks?: string,
    isActive?: boolean,
    isDeleted?: boolean,

    vesselPrefix?: ConfigurationDataSetDto,
    vesselType?: ConfigurationDataSetDto,
    vesselCategory?: VesselCategoryDto,

    callSign?: string,
    builtPlace?: string,
    noOfDeck?: number,

    shipRegistryCertNo?: string,
    shipRegistryCertValidity?: any,

    safetyMgmtCertNo?: string,
    safetyMgmtCertValidity?: any,

    ispsCompliance?: boolean,

    lengthOverall?: number,
    beam?: number,
    lbp?: number,

    teuCapacity?: number,

    grossTonnage?: number,
    netTonnage?: number,
    deadWeightTonnage?: number,

    maxSpeed?: number,

    ownerName?: string,
    contactPerson?: string,

    noOfEngines?: number,
    mmsiNo?: string,

    builtYear?: any,
    status?: boolean,

    createdBy?: any,
    modifiedBy?: any,
    createdTime?: any,
    modifiedTime?: any
  ) {
    super(createdBy, modifiedBy, createdTime, modifiedTime);

    this.vesselId = vesselId;
    this.vesselName = vesselName;
    this.imoNumber = imoNumber;
    this.vesselCapacity = vesselCapacity;
    this.remarks = remarks;
    this.isActive = isActive;
    this.isDeleted = isDeleted;

    this.vesselPrefix = vesselPrefix;
    this.vesselType = vesselType;
    this.vesselCategory = vesselCategory;

    this.callSign = callSign;
    this.builtPlace = builtPlace;
    this.noOfDeck = noOfDeck;

    this.shipRegistryCertNo = shipRegistryCertNo;
    this.shipRegistryCertValidity = shipRegistryCertValidity;

    this.safetyMgmtCertNo = safetyMgmtCertNo;
    this.safetyMgmtCertValidity = safetyMgmtCertValidity;

    this.ispsCompliance = ispsCompliance;

    this.lengthOverall = lengthOverall;
    this.beam = beam;
    this.lbp = lbp;

    this.teuCapacity = teuCapacity;

    this.grossTonnage = grossTonnage;
    this.netTonnage = netTonnage;
    this.deadWeightTonnage = deadWeightTonnage;

    this.maxSpeed = maxSpeed;

    this.ownerName = ownerName;
    this.contactPerson = contactPerson;

    this.noOfEngines = noOfEngines;
    this.mmsiNo = mmsiNo;

    this.builtYear = builtYear;
    this.status = status;
  }
}