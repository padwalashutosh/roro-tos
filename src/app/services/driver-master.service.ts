import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class DriverMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addDriver(driverData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/driver/add`, driverData)
      .pipe(catchError(this.handleError));
  }

  updateDriver(driverData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/driver/update`, driverData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationDriverTableData(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/driver/pagination`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteDriver(driverId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/driver/delete/${driverId}`)
      .pipe(catchError(this.handleError));
  }

  getDriverById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/driver/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    let errorMessage = error.error?.message || error.message || 'An error occurred';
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