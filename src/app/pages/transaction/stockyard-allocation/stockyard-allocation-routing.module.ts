import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { StockyardAllocationComponent } from './stockyard-allocation.component';

const routes: Routes = [{
  path:"",
  component:StockyardAllocationComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class StockyardAllocationRoutingModule { }
