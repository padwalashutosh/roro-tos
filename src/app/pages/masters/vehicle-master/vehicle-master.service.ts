import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { EnvService } from 'src/app/env.service';

@Injectable({
  providedIn: 'root'
})
export class VehicleMasterService {

  constructor(private http: HttpClient, public env: EnvService) { }

  baseUrl = this.env.apiUrl + 'ro-ro-tos/';

  // ─── Upload Excel ────────────────────────────────────────────────────────────
  uploadVehicleExcel(file: File): Observable<any> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(`${this.baseUrl}vehicle/upload`, formData)
      .pipe(catchError(this.handleError));
  }

  downloadTemplate(): Observable<Blob> {
  return this.http.get(
    `${this.baseUrl}vehicle/download-template`,
    {
      responseType: 'blob'
    }
  );
}

  // ─── Search Vehicles ─────────────────────────────────────────────────────────
  searchVehicles(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}vehicle/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  // ─── Error Handler ───────────────────────────────────────────────────────────
  private handleError(error: any) {
    const errorMessage = error.error?.message || error.message || 'An unknown error occurred!';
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