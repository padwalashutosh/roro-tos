import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

export interface YardAuditReconciliationDto {
  auditId:           string;
  zone:              string;
  vin:               string;
  expectedLocation:  string;
  actualLocation:    string | null;
  rfidScanStatus:    string;
  mismatchFlag:      string;
  remarks?:          string;
  auditConductedBy:  string;
  auditDate:         Date;
  createdAt?:        Date;
  updatedAt?:        Date;
}

@Injectable({ providedIn: 'root' })
export class YardAuditReconciliationService {

  private readonly COLLECTION = 'yardAuditReconciliation';

  constructor(private firestore: AngularFirestore) {}

  // ── READ (realtime stream) ────────────────────────────────
  getReconciliationList(): Observable<any[]> {
    return this.firestore
      .collection(this.COLLECTION, ref => ref.orderBy('auditDate', 'desc'))
      .valueChanges({ idField: 'id' });
  }

  // ── CREATE ────────────────────────────────────────────────
  addRecord(dto: YardAuditReconciliationDto): Promise<any> {
    return this.firestore.collection(this.COLLECTION).add({
      ...dto,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ── UPDATE ────────────────────────────────────────────────
  updateRecord(id: string, dto: Partial<YardAuditReconciliationDto>): Promise<void> {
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