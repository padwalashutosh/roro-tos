import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VesselVehicleDriverAssignmentComponent } from './vessel-vehicle-driver-assignment.component';

const routes: Routes = [{
  path: "",
  component: VesselVehicleDriverAssignmentComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselVehicleDriverAssignmentRoutingModule { }
