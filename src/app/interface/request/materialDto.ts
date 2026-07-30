import { ConfigurationDataSetDto } from "./configurationDataSetDto";
import { DictionaryDataSetDto } from "./DictionaryDataSetDto";

export class MaterialDto {
  materialId?: number;
  materialCode?: string;
  materialName?: string;
  category?: DictionaryDataSetDto;
  hsnCode?: string;
  materialType?: ConfigurationDataSetDto;
  remarks?: string;
  status?: boolean;
  umo?: DictionaryDataSetDto;
  isDeleted?: boolean;
  createdBy?: string;
  modifiedBy?: string;
  createdTime?: any;
  modifiedTime?: any;
}
