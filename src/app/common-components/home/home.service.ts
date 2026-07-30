import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { EnvService } from 'src/app/env.service';

@Injectable({ providedIn: 'root' })
export class homeService {

    constructor(private http: HttpClient, private env: EnvService) { }

    getDashboardStats(): Observable<any> {
        return this.http
            .get(`${this.env.loginUrl}ro-ro-tos/dashboard/stats`)
            .pipe(catchError(this.handleError));
    }

    // Driver performance is now date-driven — same URL pattern as the other stat endpoints
    getDriverPerformance(fromDate: string, toDate: string): Observable<any> {
        return this.http
            .get(`${this.env.loginUrl}ro-ro-tos/dashboard/driver-performance/${encodeURIComponent(fromDate)}/${encodeURIComponent(toDate)}`)
            .pipe(catchError(this.handleError));
    }

    trackVehicleStatus(search: string): Observable<any> {
        return this.http
            .get(`${this.env.loginUrl}ro-ro-tos/dashboard/track-status?search=${search}`)
            .pipe(catchError(this.handleError));
    }

    getGateTrailerStats(fromDate: string, toDate: string): Observable<any> {
        return this.http
            .get(`${this.env.loginUrl}ro-ro-tos/dashboard/gate-trailer-stats/${encodeURIComponent(fromDate)}/${encodeURIComponent(toDate)}`)
            .pipe(catchError(this.handleError));
    }

    getVinStats(fromDate: string, toDate: string): Observable<any> {
        return this.http
            .get(`${this.env.loginUrl}ro-ro-tos/dashboard/vin-stats/${encodeURIComponent(fromDate)}/${encodeURIComponent(toDate)}`)
            .pipe(catchError(this.handleError));
    }

    getYardWashStats(fromDate: string, toDate: string): Observable<any> {
        return this.http
            .get(`${this.env.loginUrl}ro-ro-tos/dashboard/yard-operations-stats/${encodeURIComponent(fromDate)}/${encodeURIComponent(toDate)}`)
            .pipe(catchError(this.handleError));
    }

    // Damaged vehicles — paginated. Backend takes a JSON body { fromDate, toDate, page, size }.
    // fromDate / toDate here are date-only strings (yyyy-MM-dd), per the sample payload.
    getDamagedVehicles(fromDate: string, toDate: string, page: number, size: number): Observable<any> {
        const body = { fromDate, toDate, page, size };
        return this.http
            .post(`${this.env.loginUrl}ro-ro-tos/dashboard/damaged-vehicles`, body)
            .pipe(catchError(this.handleError));
    }

    private handleError(error: HttpErrorResponse) {
        let message = 'An unexpected error occurred. Please try again.';
        if (error.status === 0) {
            message = 'Unable to connect to server. Please check your network.';
        } else if (error.error?.message) {
            message = error.error.message;
        } else if (error.message) {
            message = error.message;
        }
        return throwError(() => new Error(message));
    }
}