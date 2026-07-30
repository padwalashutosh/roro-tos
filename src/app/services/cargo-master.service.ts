import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';
import { SearchFilter } from '../interface/request/searchFilter';
import { TypeCodes } from 'src/type-codes';

@Injectable({
  providedIn: 'root'
})
export class CargoMasterService {
  baseUrl = this.env.apiUrl + 'pms-masters';
  baseUrl3 = this.env.apiUrl + "pms-masters/api/master-dictionary";
  baseUrl4 = this.env.apiUrl + "pms-masters/api/master-data";

  constructor(private http: HttpClient, public env: EnvService) { }

  addMaterial(materialDto: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/material/add`, materialDto);
  }

  updateMaterial(materialDto: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/material/update`, materialDto);
  }

  deleteMaterial(materialId: number): Observable<any> {
    const url = `${this.baseUrl}/material/delete/${materialId}`;
    return this.http.delete(url).pipe(catchError(this.handleError));
  }

  getAllMaterials(searchFilterDto): Observable<any> {
    const url = this.baseUrl + '/material/search-filter';
    return this.http.post<any>(url, searchFilterDto)
      .pipe(catchError(this.handleError));
  }

  getMaterialCategories(): Observable<any> {
    return this.http.get(`${this.baseUrl3}/get-by-type-code/${TypeCodes.MATERIAL_MaterialCategories}`)
      .pipe(catchError(this.handleError));
  }

  getMaterialType(): Observable<any> {
    return this.http.get(`${this.baseUrl4}/get-by-type-code/${TypeCodes.MATERIAL_MaterialType}`)
      .pipe(catchError(this.handleError));
  }

  getAllUOMs(): Observable<any> {
    return this.http.get(`${this.baseUrl3}/get-by-type-code/${TypeCodes.MATERIAL_UOM}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error) {
    let errorMessage = `Error: ${error.error.message}`;
    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Oops...',
      text: errorMessage,
      allowOutsideClick: false,
    });
    return throwError(errorMessage);
  }
}