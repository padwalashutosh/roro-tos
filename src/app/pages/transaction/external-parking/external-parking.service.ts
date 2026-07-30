import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ExternalParkingService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  // ── Dropdowns ──────────────────────────────────────────────────
  getTrailers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/trailer/trailers/bay-operation`)
      .pipe(catchError(this.handleError));
  }

  getBays(): Observable<any> {
    return this.http.get(`${this.baseUrl}/bay-masters/available`)
      .pipe(catchError(this.handleError));
  }

  // ── CRUD ────────────────────────────────────────────────────────
  addParking(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/transaction/epa/operations`, payload)
      .pipe(catchError(this.handleError));
  }

  searchParking(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/transTripRegistration/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  updateParking(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/transaction/epa/operations`, payload)
      .pipe(catchError(this.handleError));
  }

  deleteParking(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/transaction/epa/operations/${id}`)
      .pipe(catchError(this.handleError));
  }

  getTrailerTripDetails(trailerNumber: string): Observable<any> {
    return this.http.get(`${this.baseUrl}/transTripRegistration/by-trailer/${trailerNumber}`)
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