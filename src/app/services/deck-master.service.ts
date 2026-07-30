import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from '../env.service';
import Swal from 'sweetalert2';

@Injectable({
  providedIn: 'root'
})
export class DeckMasterService {
  baseUrl = this.env.apiUrl + 'ro-ro-tos';

  constructor(private http: HttpClient, public env: EnvService) { }

  // Get all vessels for dropdown
  getAllVessels(): Observable<any> {
    return this.http.get(`${this.baseUrl}/vessels/get-all`)
      .pipe(catchError(this.handleError));
  }

  addDeck(deckData: any): Observable<any> {
    return this.http.post(`${this.baseUrl}/decks/add`, deckData)
      .pipe(catchError(this.handleError));
  }

  updateDeck(deckData: any): Observable<any> {
    return this.http.put(`${this.baseUrl}/decks/update`, deckData)
      .pipe(catchError(this.handleError));
  }

  searchDecks(filterDto: any): Observable<any> {
    const url = `${this.baseUrl}/decks/search`;
    return this.http.post<any>(url, filterDto)
      .pipe(catchError(this.handleError));
  }

  deleteDeck(deckId: number): Observable<any> {
    return this.http.delete(`${this.baseUrl}/decks/delete/${deckId}`)
      .pipe(catchError(this.handleError));
  }

  getDeckById(id: number): Observable<any> {
    return this.http.get(`${this.baseUrl}/decks/${id}`)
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