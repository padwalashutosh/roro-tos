import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BayMasterComponent } from './bay-master.component';

const routes: Routes = [{
  path:"",
  component:BayMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BayMasterRoutingModule { }
