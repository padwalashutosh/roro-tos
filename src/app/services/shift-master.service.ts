import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class ShiftMasterService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addShift(shiftData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/v1/shift/add`, shiftData)
      .pipe(catchError(this.handleError));
  }

  updateShift(shiftData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/v1/shift/update`, shiftData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationShiftTableData(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/v1/shift/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteShift(shiftId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/api/v1/shift/delete/${shiftId}`)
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