import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DriverOnDutyMasterComponent } from './driver-on-duty-master.component';

const routes: Routes = [{
  path:"",
  component:DriverOnDutyMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DriverOnDutyMasterRoutingModule { }
