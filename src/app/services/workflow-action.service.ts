import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, catchError, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { EnvService } from '../env.service';

@Injectable({
  providedIn: 'root'
})
export class WorkflowActionService {

  constructor(private http: HttpClient, public env: EnvService) { }

  baseUrl = this.env.apiUrl + 'ro-ro-tos/';

  searchWorkflowInstances(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}api/v1/workflow-instance/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  processWorkflowAction(dto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}api/v1/workflow-action/process`, dto)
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