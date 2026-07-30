import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VesselPlanningComponent } from './vessel-planning.component';

const routes: Routes =[{
  path:"",
  component: VesselPlanningComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselPlanningRoutingModule { }
