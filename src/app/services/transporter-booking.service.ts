import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class TransporterBookingService {

  baseUrl1 = this.env.apiUrl + 'ro-ro-tos';
  baseUrl2 = this.env.apiUrl + 'ro-ro-tos/api';

  constructor(private http: HttpClient, public env: EnvService) { }

  // ── Dropdown endpoints ─────────────────────────────

  getTransporters(): Observable<any> {
    return this.http.get(`${this.baseUrl1}/transporter/get-all`)
      .pipe(catchError(this.handleError));
  }

  getTrailers(): Observable<any> {
    return this.http.get(`${this.baseUrl1}/trailer/trailers/available`)
      .pipe(catchError(this.handleError));
  }

  getDrivers(): Observable<any> {
    return this.http.get(`${this.baseUrl1}/driver/available`)
      .pipe(catchError(this.handleError));
  }

  getTripStatus(): Observable<any> {
    return this.http.get(`${this.baseUrl2}/master-data/get-by-type-code/TRIP_STATUS`)
      .pipe(catchError(this.handleError));
  }

  getVehicles(): Observable<any> {
    return this.http.get(`${this.baseUrl1}/vehicle/get-unassigned-vehicles`)
      .pipe(catchError(this.handleError));
  }

  getVehicleById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl1}/vehicle/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ── CRUD endpoints ─────────────────────────────────

  /** Manual entry — sends JSON payload */
  addBooking(bookingData: any): Observable<any> {
    return this.http.post(`${this.baseUrl1}/transTripRegistration/add`, bookingData)
      .pipe(catchError(this.handleError));
  }

  /**
   * Excel upload — sends multipart/form-data.
   * FormData must contain:
   *   - 'file'  → the Excel file (File object)
   *   - 'data'  → the JSON payload as a Blob with type 'application/json'
   *
   * Example (component side):
   *   const fd = new FormData();
   *   fd.append('file', this.selectedExcelFile);
   *   fd.append('data', new Blob([JSON.stringify(payload)], { type: 'application/json' }));
   *   this.bookingService.addBookingWithExcel(fd).subscribe(...)
   *
   * NOTE: Do NOT set Content-Type header manually — the browser sets the correct
   *       multipart boundary automatically when you pass a FormData object.
   */
  addBookingWithExcel(formData: FormData): Observable<any> {
    return this.http.post(`${this.baseUrl1}/transTripRegistration/add-excel`, formData)
      .pipe(catchError(this.handleError));
  }

  updateBooking(bookingData: any): Observable<any> {
    return this.http.post(`${this.baseUrl1}/transTripRegistration/update`, bookingData)
      .pipe(catchError(this.handleError));
  }

  searchBookings(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl1}/transTripRegistration/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteBooking(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl1}/transTripRegistration/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  getBookingById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl1}/transTripRegistration/${id}`)
      .pipe(catchError(this.handleError));
  }

  downloadTemplate(): Observable<Blob> {
  return this.http.get(
    `${this.baseUrl1}/transTripRegistration/download-template`,
    {
      responseType: 'blob'
    }
  );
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