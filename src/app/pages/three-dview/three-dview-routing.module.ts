import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { ThreeDViewComponent } from './three-dview.component';

const routes: Routes = [{
  path:"",
  component:ThreeDViewComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class ThreeDViewRoutingModule { }
