import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { YardMasterComponent } from './yard-master.component';

const routes: Routes = [{
  path:"",
  component:YardMasterComponent
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class YardMasterRoutingModule { }
