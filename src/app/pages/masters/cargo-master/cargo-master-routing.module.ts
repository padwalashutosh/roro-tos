import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CargoMasterComponent } from './cargo-master.component';

const routes: Routes = [{
  path:"",
  component:CargoMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CargoMasterRoutingModule { }
