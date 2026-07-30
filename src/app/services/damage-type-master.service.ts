import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class DamageTypeMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addDamageType(damageData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/damage-types/add`, damageData)
      .pipe(catchError(this.handleError));
  }

  updateDamageType(damageData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/damage-types/update`, damageData)
      .pipe(catchError(this.handleError));
  }

  searchDamageTypes(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/damage-types/search`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteDamageType(damageTypeId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/damage-types/delete/${damageTypeId}`)
      .pipe(catchError(this.handleError));
  }

  getDamageTypeById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/damage-types/${id}`)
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