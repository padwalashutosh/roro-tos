import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

export interface YardAuditDto {
  auditId?:       string;
  auditDate?:     Date;
  auditType:      string;
  expectedCount:  number;
  actualCount:    number;
  mismatchCount:  number;
  status:         boolean;
  remarks?:       string;
  createdAt?:     Date;
  updatedAt?:     Date;
}

@Injectable({ providedIn: 'root' })
export class YardAuditService {

  private readonly COLLECTION = 'yardAudit';

  constructor(private firestore: AngularFirestore) {}

  // ── CREATE ────────────────────────────────────────────────
  addAudit(dto: YardAuditDto): Promise<any> {
    return this.firestore.collection(this.COLLECTION).add({
      ...dto,
      status:    dto.status ?? true,
      createdAt: new Date(),
      updatedAt: new Date(),
    });
  }

  // ── READ (realtime stream) ────────────────────────────────
  getAuditList(): Observable<any[]> {
    return this.firestore
      .collection(this.COLLECTION, ref => ref.orderBy('createdAt', 'desc'))
      .valueChanges({ idField: 'id' });
  }

  // ── UPDATE ────────────────────────────────────────────────
  updateAudit(id: string, dto: Partial<YardAuditDto>): Promise<void> {
    return this.firestore.collection(this.COLLECTION)
      .doc(id)
      .update({ ...dto, updatedAt: new Date() });
  }

  // ── DELETE ────────────────────────────────────────────────
  deleteAudit(id: string): Promise<void> {
    return this.firestore.collection(this.COLLECTION)
      .doc(id)
      .delete();
  }
}