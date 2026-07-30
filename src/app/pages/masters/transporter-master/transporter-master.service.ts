import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class TransporterMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addTransporter(transporterData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/transporter/add`, transporterData)
      .pipe(catchError(this.handleError));
  }

  updateTransporter(transporterData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/transporter/update`, transporterData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationTransporterTableData(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/transporter/pagination`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteTransporter(transporterId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/transporter/delete/${transporterId}`)
      .pipe(catchError(this.handleError));
  }

  getTransporterById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/transporter/${id}`)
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