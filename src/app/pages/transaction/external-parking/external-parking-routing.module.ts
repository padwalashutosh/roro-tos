import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ExternalParkingComponent } from './external-parking.component';

const routes: Routes = [{
  path: "",
  component: ExternalParkingComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ExternalParkingRoutingModule { }
