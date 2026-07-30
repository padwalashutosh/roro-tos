import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VehicleReceivingComponent } from './vehicle-receiving.component';

const routes: Routes = [{
  path:"",
  component:VehicleReceivingComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VehicleReceivingRoutingModule { }
