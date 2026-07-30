import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ZoneMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addZone(zoneData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/zone-masters/add`, zoneData)
      .pipe(catchError(this.handleError));
  }

  updateZone(zoneData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/zone-masters/update`, zoneData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationZoneTableData(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/zone-masters/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteZone(zoneId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/zone-masters/delete/${zoneId}`)
      .pipe(catchError(this.handleError));
  }

  getZoneById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/zone-masters/${id}`)
      .pipe(catchError(this.handleError));
  }

  getZoneTypes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get-by-type-code/ZONE_TYPE`)
      .pipe(catchError(this.handleError));
  }

  // ── NEW: Yard dropdown ───────────────────────────────────────────
  getYards(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/v1/yard/get-all`)
      .pipe(catchError(this.handleError));
  }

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