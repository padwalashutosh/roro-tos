import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class VesselCategoryService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addVesselCategory(data: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/vessel-category/add`, data)
      .pipe(catchError(this.handleError));
  }

  updateVesselCategory(data: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/vessel-category/update`, data)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationVesselCategoryData(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/vessel-category/get-by-pagination`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteVesselCategory(vesselCategoryId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/vessel-category/delete/${vesselCategoryId}`)
      .pipe(catchError(this.handleError));
  }

  getVesselPrefixMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get/27`)
      .pipe(catchError(this.handleError));
  }

  getVesselTypeMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get/26`)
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