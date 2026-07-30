import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RFIDTaggingComponent } from './rfid-tagging.component';

const routes: Routes = [{
  path:"",
  component: RFIDTaggingComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RFIDTaggingRoutingModule { }
