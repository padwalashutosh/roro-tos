import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import { UserRequestDto } from '../interface/request/userRequestDto';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class UserMasterService {

  private rbacBase: string;

  constructor(private http: HttpClient, public env: EnvService) {
    this.rbacBase = this.env.apiUrl + 'ro-ro-tos-rbac';
  }

  // ─── Users ──────────────────────────────────────────────────────────────────

  getUserByPagination(searchFilterDto: any): Observable<any> {
    return this.http.post<any>(`${this.rbacBase}/users/search`, searchFilterDto)
      .pipe(catchError(this.handleError));
  }

  addUser(userRequestDto: UserRequestDto): Observable<any> {
    return this.http.post<any>(`${this.rbacBase}/users/save`, userRequestDto)
      .pipe(catchError(this.handleError));
  }

  updateUser(userRequestDto: UserRequestDto, id: number): Observable<any> {
    return this.http.put<any>(`${this.rbacBase}/users/update/${id}`, userRequestDto)
      .pipe(catchError(this.handleError));
  }

  deleteUser(id: number): Observable<any> {
    return this.http.delete<any>(`${this.rbacBase}/users/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─── Roles ───────────────────────────────────────────────────────────────────

  getAllRoles(): Observable<any> {
    return this.http.get<any>(`${this.rbacBase}/rbacUserRole/find/all/active?unpaginated=false`)
      .pipe(catchError(this.handleError));
  }

  // ─── Error Handler ───────────────────────────────────────────────────────────

  private handleError(error: any) {
    const errorMessage = error?.error?.message || 'An unexpected error occurred';
    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Oops...',
      text: errorMessage,
      allowOutsideClick: false,
    });
    return throwError(() => new Error(errorMessage));
  }
}