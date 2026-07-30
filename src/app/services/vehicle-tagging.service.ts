import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, throwError } from 'rxjs';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class VehicleTaggingService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  // ── Validate VIN ────────────────────────────────────────────────
  validateVin(vin: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/vehicle-tag-mapping/vin/validate/${vin}`)
      .pipe(catchError(this.handleError));
  }

  // ── Validate Tag ID ─────────────────────────────────────────────
  validateTag(tag: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/vehicle-tag-mapping/tag/validate/${tag}`)
      .pipe(catchError(this.handleError));
  }

  // ── Add ─────────────────────────────────────────────────────────
  addVehicleTagging(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/vehicle-tag-mapping/add`, payload)
      .pipe(catchError(this.handleError));
  }

  // ── Search / Pagination ─────────────────────────────────────────
  searchVehicleTagging(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/vehicle-tag-mapping/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  // ── Update ──────────────────────────────────────────────────────
  updateVehicleTagging(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/vehicle-tag-mapping/update`, payload)
      .pipe(catchError(this.handleError));
  }

  // ── Delete ──────────────────────────────────────────────────────
  deleteVehicleTagging(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/vehicle-tag-mapping/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ── Error Handler ───────────────────────────────────────────────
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