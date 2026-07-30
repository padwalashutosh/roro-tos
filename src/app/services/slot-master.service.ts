import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SlotMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  addSlot(slotData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/api/v1/slot/add`, slotData)
      .pipe(catchError(this.handleError));
  }

  updateSlot(slotData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/api/v1/slot/update`, slotData)
      .pipe(catchError(this.handleError));
  }

  getAllPaginationSlotTableData(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/api/v1/slot/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteSlot(slotId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/api/v1/slot/delete/${slotId}`)
      .pipe(catchError(this.handleError));
  }

  getSlotById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/slot-masters/${id}`)
      .pipe(catchError(this.handleError));
  }

  getAllZones(): Observable<any> {
    return this.http.get(`${this.baseUrl}/zone-masters/get-all`)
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