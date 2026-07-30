import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ZoneMasterComponent } from './zone-master.component';

const routes: Routes = [{
  path:"",
  component: ZoneMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ZoneMasterRoutingModule { }
