import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ThreeDviewTwoComponent } from './three-dview-two.component';

const routes: Routes = [{
  path:"",
  component:ThreeDviewTwoComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ThreeDviewTwoRoutingModule { }
