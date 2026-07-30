import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';

@Injectable({
  providedIn: 'root'
})
export class YardMasterService {

  constructor(private firestore: AngularFirestore) {}

  // CREATE
  addYard(data: any) {
    return this.firestore.collection('yardMaster').add(data);
  }

  // READ
  getYardList() {
    return this.firestore.collection('yardMaster')
      .valueChanges({ idField: 'id' });
  }

  // UPDATE
  updateYard(id: string, data: any) {
    return this.firestore.collection('yardMaster')
      .doc(id)
      .update(data);
  }

  // DELETE
  deleteYard(id: string) {
    return this.firestore.collection('yardMaster')
      .doc(id)
      .delete();
  }
}