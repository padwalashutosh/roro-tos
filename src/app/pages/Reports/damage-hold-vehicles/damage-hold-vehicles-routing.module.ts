import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DamageHoldReportComponent } from './damage-hold-vehicles.component';

const routes: Routes = [{
  path:"",
  component:DamageHoldReportComponent
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DamageHOLDVehiclesRoutingModule { }
