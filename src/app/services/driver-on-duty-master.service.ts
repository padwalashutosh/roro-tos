import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class DriverOnDutyMasterService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addDriverOnDuty(payload: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/driver-on-duty/add`, payload)
      .pipe(catchError(this.handleError));
  }

  updateDriverOnDuty(payload: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/driver-on-duty/update`, payload)
      .pipe(catchError(this.handleError));
  }

  searchDriverOnDuty(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/driver-on-duty/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteDriverOnDuty(id: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/driver-on-duty/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  getAllShifts(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/v1/shift/get-all`)
      .pipe(catchError(this.handleError));
  }

  getAllDrivers(): Observable<any> {
    return this.http.get(`${this.baseUrl}/driver-on-duty/get-all-drivers`)
      .pipe(catchError(this.handleError));
  }
  
    getMovementCategories(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get-by-type-code/MOVEMENT_CATEGORY`)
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