import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BufferYardAllocationComponent } from './buffer-yard-allocation.component';

const routes: Routes = [{
  path:"",
  component: BufferYardAllocationComponent
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class BufferYardAllocationRoutingModule { }
