import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

export interface RfidTaggingDto {
  rfidTagCode: string;
  vinId?:      number | null;
  vinName:     string;
  tagType:     string;
  placement:   string;
  status:      boolean;
  remarks?:    string;
  createdAt?:  Date;
  updatedAt?:  Date;
}

@Injectable({ providedIn: 'root' })
export class RFIDTaggingService {

  private readonly COLLECTION = 'rfidTagging';

  constructor(private firestore: AngularFirestore) {}

  // ── CREATE ────────────────────────────────────────────────
  addRfidTagging(dto: RfidTaggingDto): Promise<any> {
    return this.firestore.collection(this.COLLECTION).add({
      ...dto,
      status:    dto.status ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ── READ (realtime stream) ────────────────────────────────
  getRfidTagList(): Observable<any[]> {
    return this.firestore
      .collection(this.COLLECTION, ref => ref.orderBy('createdAt', 'desc'))
      .valueChanges({ idField: 'id' });
  }

  // ── UPDATE ────────────────────────────────────────────────
  updateRfidTagging(id: string, dto: Partial<RfidTaggingDto>): Promise<void> {
    return this.firestore.collection(this.COLLECTION)
      .doc(id)
      .update({ ...dto, updatedAt: new Date() });
  }

  // ── DELETE ────────────────────────────────────────────────
  deleteRfidTagging(id: string): Promise<void> {
    return this.firestore.collection(this.COLLECTION)
      .doc(id)
      .delete();
  }

    getActiveRFID(): Observable<any[]> {
    return this.firestore.collection('rfid_master', ref =>
      ref.where('status', '==', true)
    ).valueChanges({ idField: 'id' });
  }
}