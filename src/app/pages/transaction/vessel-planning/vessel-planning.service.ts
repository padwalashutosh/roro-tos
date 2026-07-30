import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { EnvService } from 'src/app/env.service';

@Injectable({
  providedIn: 'root'
})
export class VesselPlanningService {

  constructor(private http: HttpClient, public env: EnvService) { }

  baseUrl = this.env.apiUrl + 'ro-ro-tos/';

    getAllVessels(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}vessels/get-all`)
      .pipe(catchError(this.handleError));
  }

  // ─── Vessel lookup by IMO Number ────────────────────────────────────────────
  getVesselByImoNumber(imoNumber: string): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}vessels/get-by/${imoNumber}`)
      .pipe(catchError(this.handleError));
  }

  // ─── Upload Excel with vesselId ──────────────────────────────────────────────
  uploadVesselPlanningFile(file: File, vesselId: number): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(
      `${this.baseUrl}vessel-planning/upload?vesselId=${vesselId}`,
      formData
    ).pipe(catchError(this.handleError));
  }

  // ─── CRUD ────────────────────────────────────────────────────────────────────
  addVesselPlanning(dto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}vessel-planning/save`, dto)
      .pipe(catchError(this.handleError));
  }

  updateVesselPlanning(dto: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}vessel-planning/update`, dto)
      .pipe(catchError(this.handleError));
  }

  searchVesselPlanning(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}vessel-planning/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteVesselPlanning(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}vessel-planning/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─── Active vehicles for VIN popup ──────────────────────────────────────────
  getActiveVehicles(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}vehicles/active`)
      .pipe(catchError(this.handleError));
  }

   downloadTemplate(): Observable<Blob> {
  return this.http.get(
    `${this.baseUrl}vessel-planning/download-template`,
    {
      responseType: 'blob'
    }
  );
}

  private handleError(error: any) {
    let errorMessage = 'An unknown error occurred!';

    if (error.error && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Operation Failed',
      text: errorMessage,
      allowOutsideClick: false,
      showConfirmButton: true,
      confirmButtonText: 'OK',
      confirmButtonColor: '#3085d6'
    });

    return throwError(() => new Error(errorMessage));
  }
}