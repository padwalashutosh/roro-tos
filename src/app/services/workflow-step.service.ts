import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { EnvService } from '../env.service';

@Injectable({
  providedIn: 'root'
})
export class WorkflowStepService {

  constructor(private http: HttpClient, public env: EnvService) { }

  baseUrl = this.env.apiUrl + 'ro-ro-tos/';
  rbacBaseUrl = this.env.apiUrl + 'ro-ro-tos-rbac/';

  getAllWorkflowDefinitions(): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}api/v1/workflow-definition/all`)
      .pipe(catchError(this.handleError));
  }

  getAllRoles(): Observable<any> {
    return this.http.get<any>(`${this.rbacBaseUrl}rbacUserRole/find/all?unpaginated=false`)
      .pipe(catchError(this.handleError));
  }

  addWorkflowStep(dto): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}api/v1/workflow-step/save`, dto)
      .pipe(catchError(this.handleError));
  }

  updateWorkflowStep(dto): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}api/v1/workflow-step/update`, dto)
      .pipe(catchError(this.handleError));
  }

  searchWorkflowSteps(filterDto): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}api/v1/workflow-step/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteWorkflowStep(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}api/v1/workflow-step/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  private handleError(error: any) {
    let errorMessage = 'An unknown error occurred!';

    if (error.error && error.error.message) {
      errorMessage = error.error.message;
    } else if (error.message) {
      errorMessage = error.message;
    }

    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Operation Failed',
      text: errorMessage,
      allowOutsideClick: false,
      showConfirmButton: true,
      confirmButtonText: 'OK',
      confirmButtonColor: '#3085d6'
    });

    return throwError(() => new Error(errorMessage));
  }
}