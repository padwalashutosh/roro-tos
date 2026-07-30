import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VehicleTaggingComponent } from './vehicle-tagging.component';

const routes: Routes = [{
  path: "",
  component: VehicleTaggingComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VehicleTaggingRoutingModule { }
