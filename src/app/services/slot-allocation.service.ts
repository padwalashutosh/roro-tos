import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { catchError, throwError } from 'rxjs';
import { EnvService } from 'src/app/env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class SlotAllocationService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos/api/v1/slot/allocation';
  masterUrl  = this.env.apiUrl + 'ro-ro-tos/api/master-data/get';

  constructor(private http: HttpClient, public env: EnvService) { }

   getSlotAllocationStatuses(): Observable<any> {
    return this.http.get<any>(`${this.masterUrl}/23`)
      .pipe(catchError(this.handleError));
  }

  // ── Search / Pagination ─────────────────────────────────────────
  searchSlotAllocations(filterDto: any): Observable<any> {
    return this.http.post<any>(`${this.baseUrl}/search`, filterDto)
      .pipe(catchError(this.handleError));
  }

  // ── Error Handler ───────────────────────────────────────────────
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