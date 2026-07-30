import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class DriverVehicleAssignmentService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos/api/v1/driver/assignments';

  constructor(private http: HttpClient, public env: EnvService) { }

  // ── Search / Pagination ─────────────────────────────────────────
  searchAssignments(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  getAllZones(): Observable<any> {
  return this.http.get<any>(`${this.env.apiUrl}ro-ro-tos/zone-masters/get-all`)
    .pipe(catchError(this.handleError));
}

getStatusByTypeCode(typeCode: string): Observable<any> {
  return this.http.get<any>(`${this.env.apiUrl}ro-ro-tos/api/master-data/get-by-type-code/${typeCode}`)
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