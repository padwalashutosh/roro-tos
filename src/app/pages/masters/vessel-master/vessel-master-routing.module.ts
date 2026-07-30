import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VesselMasterComponent } from './vessel-master.component';

const routes: Routes = [{
  path:"",
  component:VesselMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselMasterRoutingModule { }
