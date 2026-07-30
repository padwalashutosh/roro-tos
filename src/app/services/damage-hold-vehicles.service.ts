import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

export interface DamageHoldVehicleDto {
  vin:                string;
  damageCode:         string;
  damageDescription:  string;
  severityLevel:      string;
  holdReason:         string;
  inspectionDate:     Date;
  inspector:          string;
  currentLocation:    string;
  daysInHold:         number;
  zone:               string;
  vessel:             string;
  createdAt?:         Date;
  updatedAt?:         Date;
}

@Injectable({ providedIn: 'root' })
export class DamageHOLDVehiclesService {

  private readonly COLLECTION = 'damageHoldVehicles';

  constructor(private firestore: AngularFirestore) {}

  // ── READ (realtime stream) ────────────────────────────────
  getReportList(): Observable<any[]> {
    return this.firestore
      .collection(this.COLLECTION, ref => ref.orderBy('inspectionDate', 'desc'))
      .valueChanges({ idField: 'id' });
  }

  // ── CREATE ────────────────────────────────────────────────
  addRecord(dto: DamageHoldVehicleDto): Promise<any> {
    return this.firestore.collection(this.COLLECTION).add({
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ── UPDATE ────────────────────────────────────────────────
  updateRecord(id: string, dto: Partial<DamageHoldVehicleDto>): Promise<void> {
    return this.firestore.collection(this.COLLECTION)
      .doc(id)
      .update({ ...dto, updatedAt: new Date() });
  }

  // ── DELETE ────────────────────────────────────────────────
  deleteRecord(id: string): Promise<void> {
    return this.firestore.collection(this.COLLECTION)
      .doc(id)
      .delete();
  }
}