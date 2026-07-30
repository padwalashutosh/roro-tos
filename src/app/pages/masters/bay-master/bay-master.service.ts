import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class BayMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addBay(bayData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/bay-masters/add`, bayData)
      .pipe(catchError(this.handleError));
  }

  updateBay(bayData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/bay-masters/update`, bayData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationBayTableData(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/bay-masters/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteBay(bayId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/bay-masters/delete/${bayId}`)
      .pipe(catchError(this.handleError));
  }

  getBayById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/bay-masters/${id}`)
      .pipe(catchError(this.handleError));
  }

  getBayTypes(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get-by-type-code/BAY_TYPE`)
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