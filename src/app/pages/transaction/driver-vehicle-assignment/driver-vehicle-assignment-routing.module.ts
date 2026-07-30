import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DriverVehicleAssignmentComponent } from './driver-vehicle-assignment.component';

const routes: Routes = [{
  path: "",
  component: DriverVehicleAssignmentComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DriverVehicleAssignmentRoutingModule { }
