import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrailerMasterComponent } from './trailer-master.component';

const routes: Routes = [{
  path:"",
  component:TrailerMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TrailerMasterRoutingModule { }
