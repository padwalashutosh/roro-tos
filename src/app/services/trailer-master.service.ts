import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class TrailerMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addTrailer(trailerData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/trailer/add`, trailerData)
      .pipe(catchError(this.handleError));
  }

  updateTrailer(trailerData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/trailer/update`, trailerData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationTrailerTableData(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/trailer/pagination`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteTrailer(trailerId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/trailer/delete/${trailerId}`)
      .pipe(catchError(this.handleError));
  }

  getTrailerById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/trailer/${id}`)
      .pipe(catchError(this.handleError));
  }

  getAllTransporters(): Observable<any> {
    return this.http.get(`${this.baseUrl}/transporter/get-all`)
      .pipe(catchError(this.handleError));
  }

  getTrailerTypeMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get/6`)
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