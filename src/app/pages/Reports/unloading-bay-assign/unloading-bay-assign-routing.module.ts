import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UnloadingBayAssignComponent } from './unloading-bay-assign.component';

const routes: Routes = [{
  path: "",
  component: UnloadingBayAssignComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UnloadingBayAssignRoutingModule { }
