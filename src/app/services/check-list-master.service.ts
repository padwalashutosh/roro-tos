import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class CheckListMasterService {

  private baseUrl: string;

  constructor(private http: HttpClient, public env: EnvService) {
    this.baseUrl = this.env.apiUrl + 'ro-ro-tos';
  }

  // ─── Checklist ───────────────────────────────────────────────────────────────

  getChecklistByPagination(searchFilterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/v1/checklist/search`, searchFilterDto)
      .pipe(catchError(this.handleError));
  }

  addChecklist(checkListDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/v1/checklist/add`, checkListDto)
      .pipe(catchError(this.handleError));
  }

  updateChecklist(checkListDto: any): Observable<any> {
    return this.http.put<any>(`${this.baseUrl}/api/v1/checklist/update`, checkListDto)
      .pipe(catchError(this.handleError));
  }

  deleteChecklist(id: number): Observable<any> {
    return this.http.delete<any>(`${this.baseUrl}/api/v1/checklist/delete/${id}`)
      .pipe(catchError(this.handleError));
  }

  // ─── Checkpoint Types ─────────────────────────────────────────────────────────

  getCheckpointTypes(): Observable<any> {
    return this.http.get<any>(`${this.env.apiUrl}ro-ro-tos/api/master-data/get-by-type-code/CheckPoint_Type`)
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