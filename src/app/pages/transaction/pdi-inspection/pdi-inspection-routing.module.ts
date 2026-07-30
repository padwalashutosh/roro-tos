import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PdiInspectionComponent } from './pdi-inspection.component';

const routes: Routes = [{
  path:"",
  component:PdiInspectionComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PdiInspectionRoutingModule { }
