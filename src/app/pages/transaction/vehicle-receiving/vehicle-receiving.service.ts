import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { map } from 'rxjs';
import { Observable } from 'rxjs/internal/Observable';

@Injectable({
  providedIn: 'root'
})
export class VehicleReceivingService {
  constructor(private firestore: AngularFirestore) { }

  // CREATE
  addVehicle(data: any) {
    return this.firestore.collection('vehicleReceiving').add(data);
  }

  // READ
  getVehicleList() {
    return this.firestore.collection('vehicleReceiving')
      .valueChanges({ idField: 'id' });
  }

  // UPDATE
  updateVehicle(id: string, data: any) {
    return this.firestore.collection('vehicleReceiving')
      .doc(id)
      .update(data);
  }

  // DELETE
  deleteVehicle(id: string) {
    return this.firestore.collection('vehicleReceiving')
      .doc(id)
      .delete();
  }

  getActiveTrailers(): Observable<any[]> {
    return this.firestore.collection('trailers', ref =>
      ref.where('status', '==', true)
    ).valueChanges({ idField: 'id' });
  }

  getActiveVin(): Observable<any[]> {
    return this.firestore.collection('vehicles', ref =>
      ref.where('status', '==', true)
    ).valueChanges({ idField: 'id' });
  }

  getVehicleByVin(vinNumber: string): Observable<any | null> {
    return this.firestore.collection('vehicles', ref =>
      ref.where('vinNumber', '==', vinNumber).limit(1)
    ).valueChanges({ idField: 'id' }).pipe(
      map((results: any[]) => results.length > 0 ? results[0] : null)
    );
  }
}