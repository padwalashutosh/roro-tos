import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class RfidMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  // Dropdown endpoints
  getTagTypeMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get/4`)
      .pipe(catchError(this.handleError));
  }

  getTagStatusMaster(): Observable<any> {
    return this.http.get(`${this.baseUrl}/api/master-data/get/5`)
      .pipe(catchError(this.handleError));
  }

  // CRUD endpoints
  addRfidTag(tagData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/tag/add`, tagData)
      .pipe(catchError(this.handleError));
  }

  updateRfidTag(tagData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/tag/update`, tagData)
      .pipe(catchError(this.handleError));
  }

  searchRfidTags(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/tag/search`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteRfidTag(tagId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/tag/delete/${tagId}`)
      .pipe(catchError(this.handleError));
  }

  getRfidTagById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/tag/${id}`)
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