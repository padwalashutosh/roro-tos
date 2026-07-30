import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';

@Injectable({
  providedIn: 'root'
})
export class UnloadingBayService {
  constructor(private firestore: AngularFirestore) { }

  // CREATE
  addUnloadingBay(data: any) {
    return this.firestore.collection('unloadingBay').add(data);
  }

  // READ
  getUnloadingBayList() {
    return this.firestore.collection('unloadingBay')
      .valueChanges({ idField: 'id' });
  }

  // UPDATE
  updateUnloadingBay(id: string, data: any) {
    return this.firestore.collection('unloadingBay')
      .doc(id)
      .update(data);
  }

  // DELETE
  deleteUnloadingBay(id: string) {
    return this.firestore.collection('unloadingBay')
      .doc(id)
      .delete();
  }

  getActiveTrailers() {
    return this.firestore.collection('transporter_bookings')
      .valueChanges({ idField: 'id' });
  }
}