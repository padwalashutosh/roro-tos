import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class YardMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos/api/v1';
  baseUrl1 = this.env.apiUrl + 'ro-ro-tos/api';
  constructor(private http: HttpClient, public env: EnvService) { }

  // Dropdown endpoints
  getYardTypeMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl1}/master-data/get/15`)
      .pipe(catchError(this.handleError));
  }

  getVehicleTypeMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl1}/master-data/get/16`)
      .pipe(catchError(this.handleError));
  }

  // CRUD endpoints
  addYard(yardData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/yard/add`, yardData)
      .pipe(catchError(this.handleError));
  }

  updateYard(yardData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/yard/update`, yardData)
      .pipe(catchError(this.handleError));
  }

  searchYards(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/yard/search`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteYard(yardId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/yard/delete/${yardId}`)
      .pipe(catchError(this.handleError));
  }

  getYardById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/yard/${id}`)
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