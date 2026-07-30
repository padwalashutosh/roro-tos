import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SlotMasterComponent } from './slot-master.component';

const routes: Routes = [{
  path:"",
  component:SlotMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SlotMasterRoutingModule { }
