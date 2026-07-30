import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { map, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class PdiInspectionService {
  constructor(private firestore: AngularFirestore) { }

  // CREATE
  addPdiInspection(data: any) {
    return this.firestore.collection('pdiInspection').add(data);
  }

  // READ
  getPdiInspectionList() {
    return this.firestore.collection('pdiInspection')
      .valueChanges({ idField: 'id' });
  }

  // UPDATE
  updatePdiInspection(id: string, data: any) {
    return this.firestore.collection('pdiInspection')
      .doc(id)
      .update(data);
  }

  // DELETE
  deletePdiInspection(id: string) {
    return this.firestore.collection('pdiInspection')
      .doc(id)
      .delete();
  }

  getVehicleByVin(vinNumber: string): Observable<any | null> {
    return this.firestore.collection('vehicles', ref =>
      ref.where('vinNumber', '==', vinNumber).limit(1)
    ).valueChanges({ idField: 'id' }).pipe(
      map((results: any[]) => results.length > 0 ? results[0] : null)
    );
  }

  getActiveVin(): Observable<any[]> {
    return this.firestore.collection('vehicles', ref =>
      ref.where('status', '==', true)
    ).valueChanges({ idField: 'id' });
  }
}