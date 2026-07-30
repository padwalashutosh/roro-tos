import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrailerProductivityComponent } from './trailer-productivity.component';

const routes: Routes = [{
  path:"",
  component:TrailerProductivityComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TrailerProductivityRoutingModule { }
