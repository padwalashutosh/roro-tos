import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import { VesselsDto } from '../interface/request/vesselsDto';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class VesselMasterService {

  private baseUrl: string;
  private masterDataUrl: string;

  constructor(private http: HttpClient, public env: EnvService) {
    this.baseUrl = this.env.apiUrl + 'ro-ro-tos';
    this.masterDataUrl = this.env.apiUrl + 'ro-ro-tos/api/master-data';
  }

  // ─────────────────────────────────────────────────────────────
  //  Dropdown Endpoints
  // ─────────────────────────────────────────────────────────────

  /** GET vessel prefix list — ro-ro-tos/api/master-data/get-by-type-code/vessel_prefix */
  getVesselPrefixes(): Observable<any> {
    return this.http.get(`${this.masterDataUrl}/get-by-type-code/vessel_prefix`)
      .pipe(catchError(this.handleError));
  }

  /** GET vessel type list — ro-ro-tos/api/master-data/get-by-type-code/vessel_type */
  getVesselTypes(): Observable<any> {
    return this.http.get(`${this.masterDataUrl}/get-by-type-code/vessel_type`)
      .pipe(catchError(this.handleError));
  }

  /** GET vessel category list — ro-ro-tos/vessel-category/get-all */
  getVesselCategories(): Observable<any> {
    return this.http.get(`${this.baseUrl}/vessel-category/get-all`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────────────
  //  CRUD Endpoints
  // ─────────────────────────────────────────────────────────────

  addVessel(vesselData: VesselsDto): Observable<any> {
    return this.http.post(`${this.baseUrl}/vessels/add`, vesselData)
      .pipe(catchError(this.handleError));
  }

  updateVessel(vesselData: VesselsDto): Observable<any> {
    return this.http.put(`${this.baseUrl}/vessels/update`, vesselData)
      .pipe(catchError(this.handleError));
  }

  searchVessels(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/vessels/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteVessel(vesselId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/vessels/delete/${vesselId}`)
      .pipe(catchError(this.handleError));
  }

  getVesselById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/vessels/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─────────────────────────────────────────────────────────────
  //  Error Handler
  // ─────────────────────────────────────────────────────────────

  private handleError(error: any) {
    const errorMessage = error.error?.message || error.message || 'An error occurred';
    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Oops...',
      text: errorMessage,
      allowOutsideClick: false,
    });
    return throwError(() => error);
  }
}