import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { UnloadingBayComponent } from './unloading-bay.component';

const routes: Routes = [{
  path:"",
  component:UnloadingBayComponent
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class UnloadingBayRoutingModule { }
