import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import Swal from 'sweetalert2';
import { EnvService } from '../env.service';

@Injectable({
  providedIn: 'root'
})
export class ThreeDviewTwoService {

  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(
    private http: HttpClient,
    public env: EnvService
  ) {}

  getAllSlots(filterDto: any): Observable<any> {

    return this.http.post<any>(
      `${this.baseUrl}/api/v1/slot/search`,
      filterDto
    ).pipe(
      catchError(this.handleError)
    );

  }

  private handleError(error: any) {

    const errorMessage =
      error.error?.message ||
      error.message ||
      'An error occurred';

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