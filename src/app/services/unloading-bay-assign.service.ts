import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class UnloadingBayAssignService {


  constructor(private firestore: AngularFirestore) { }


  getActiveRecords(): Observable<any[]> {
    return this.firestore.collection('externalParking', ref =>
      ref.where('status', '==', 'COMPLETED')
    ).valueChanges({ idField: 'id' });
  }
}
