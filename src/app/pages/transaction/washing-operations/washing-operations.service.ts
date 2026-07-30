import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class WashingOperationsService {

  constructor(private firestore: AngularFirestore) { }

  add(data: any) {
    return this.firestore.collection('washing_operations').add(data);
  }

  get(): Observable<any[]> {
    return this.firestore.collection('washing_operations')
      .valueChanges({ idField: 'id' });
  }

  update(id: string, data: any) {
    return this.firestore.collection('washing_operations')
      .doc(id)
      .update(data);
  }

  delete(id: string) {
    return this.firestore.collection('washing_operations')
      .doc(id)
      .delete();
  }

  getActiveVin(): Observable<any[]> {
    return this.firestore.collection('vehicles', ref =>
      ref.where('status', '==', true)
    ).valueChanges({ idField: 'id' });
  }
}
