import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { map } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class JettyMovementControlService {

  private collectionName = 'jettyMovementControl';

  constructor(private firestore: AngularFirestore) { }

  get() {
    return this.firestore.collection(this.collectionName, ref =>
      ref.orderBy('createdDate', 'desc')
    )
      .snapshotChanges()
      .pipe(
        map(actions =>
          actions.map(a => {
            const data: any = a.payload.doc.data();
            const id = a.payload.doc.id;
            return { id, ...data };
          })
        )
      );
  }

  add(data: any) {
    return this.firestore.collection(this.collectionName).add(data);
  }

  update(id: string, data: any) {
    return this.firestore.collection(this.collectionName).doc(id).update(data);
  }

  delete(id: string) {
    return this.firestore.collection(this.collectionName).doc(id).delete();
  }
}
