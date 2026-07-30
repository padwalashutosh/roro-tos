import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class PdiInspectionReportService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  searchPdi(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/pre-delivery-inspection/search`, filterDto)
      .pipe(catchError(this.handleError));
  }
  
  getPdiStatus(): Observable<any> {
  return this.http.get<any>(`${this.baseUrl}/pre-delivery-inspection/get-pdi-status`)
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