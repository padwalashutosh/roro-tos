import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import Swal from 'sweetalert2';
import { EnvService } from '../env.service';
import { TypeCodes } from 'src/type-codes';

@Injectable({
  providedIn: 'root'
})
export class StockyardAllocationService {

  constructor(private http: HttpClient, public env: EnvService) { }
  baseUrl = this.env.apiUrl + 'pms-masters/';

  getStockyardDataByPagination(filter): Observable<any> {
    const url = `${this.baseUrl}stockyard-allocations/pagination`;
    return this.http.post<any>(url, filter)
      .pipe(catchError(this.handleError));
  }

  getAllPortNumber(): Observable<any> {
    const url = this.baseUrl + 'stockyard-allocations/port-call-no';
    return this.http.get<any>(url, {}).pipe(
      catchError(this.handleError)
    );
  }


  getAllCartingOrderNo(): Observable<any> {
    const url = this.baseUrl + 'carting-order/get-all-cartingOrder-cartingOrderNo';
    return this.http.get<any>(url, {}).pipe(
      catchError(this.handleError)
    );
  }

getAgentCargoByIgmVesselId(igmVesselId: number): Observable<any> {
  const url = `${this.baseUrl}stockyard-allocations/get/agent-cargo/${igmVesselId}`;
  return this.http.get<any>(url).pipe(
    catchError(this.handleError)
  );
}

getPackageListByIgmVesselId(igmVesselId: number): Observable<any> {
  const url = `${this.baseUrl}stockyard-allocations/get/package-list/${igmVesselId}`;
  return this.http.get<any>(url).pipe(
    catchError(this.handleError)
  );
}

  getAllStockyardCode(): Observable<any> {
    const url = this.baseUrl + 'yards/get-all';
    return this.http.get<any>(url, {}).pipe(
      catchError(this.handleError)
    );
  }

  getAllTypeofWarehouse(): Observable<any> {
    return this.http.get(`${this.env.apiUrl}pms-masters/api/master-data/get-by-type-code/${TypeCodes.StockYardAllocation_TypesOfWareHouse}`)
      .pipe(catchError(this.handleError));
  }

  getAllVoyageType(): Observable<any> {
    return this.http.get(`${this.env.apiUrl}pms-masters/api/master-data/get-by-type-code/${TypeCodes.StockYardAllocation_VoyageType}`)
      .pipe(catchError(this.handleError));
  }


  getDetailsByIVoyageId(voyageId: string): Observable<any> {
    const url = `${this.baseUrl}voyage/get-by/${voyageId}`;
    return this.http.get<any>(url).pipe(
      catchError(this.handleError)
    );
  }

getIGMByVesselId(igmVesselId: string | number): Observable<any> {
  const url = `${this.baseUrl}stockyard-allocations/igm-vessel/${igmVesselId}`;
  return this.http.get<any>(url).pipe(
    catchError(this.handleError)
  );
}

  getPackagesByVesselId(igmVesselId: string): Observable<any> {
    const url = `${this.baseUrl}stockyard-allocations/igm-vessel/${igmVesselId}`;
    return this.http.get<any>(url).pipe(
      catchError(this.handleError)
    );
  }

  getAgentByVesselId(igmVesselId: string): Observable<any> {
    const url = `${this.baseUrl}stockyard-allocations/igm-vessel/${igmVesselId}`;
    return this.http.get<any>(url).pipe(
      catchError(this.handleError)
    );
  }

  getCustomIgmDcmStowageData(serviceType, voyageId): Observable<any> {
    return this.http.get(`${this.baseUrl}api/stowage-planning/igm-dcm-stowage/custom?serviceType=` + serviceType + '&voyageId=' + voyageId)
      .pipe(catchError(this.handleError));
  }

  addStockYardDetails(dto): Observable<any> {
    const url = this.baseUrl + 'stockyard-allocations/add'
    return this.http.post<any>(url, dto).pipe(catchError(this.handleError));
  }

  getCustomPlotDetails(requestDto): Observable<any> {
    const url = this.baseUrl + 'stockyard-allocations/custom-plot'
    return this.http.post<any>(url, requestDto).pipe(catchError(this.handleError));
  }

  updateStockyardDetails(dto): Observable<any> {
    return this.http.put(`${this.baseUrl}stockyard-allocations/update`, dto)
      .pipe(catchError(this.handleError));
  }

  // -----------------------------------------------------------------------//

  private handleError(error) {
    let errorMessage = `Error: ${error.error.message}`;
    Swal.fire({
      position: 'top',
      icon: 'error',
      title: 'Oops...',
      text: errorMessage,
      allowOutsideClick: false,
    });
    return throwError(errorMessage);
  }


}
