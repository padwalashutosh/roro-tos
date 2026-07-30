import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { RfidMasterComponent } from './rfid-master.component';

const routes: Routes = [{
  path:"",
  component: RfidMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class RfidMasterRoutingModule { }
