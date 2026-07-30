import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TrailerTurnaroundTimeComponent } from './trailer-turnaround-time.component';

const routes: Routes = [{
  path:"",
  component:TrailerTurnaroundTimeComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TrailerTurnaroundTimeRoutingModule { }
