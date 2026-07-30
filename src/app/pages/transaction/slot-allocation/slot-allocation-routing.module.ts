import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SlotAllocationComponent } from './slot-allocation.component';

const routes: Routes = [{
  path: "",
  component: SlotAllocationComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SlotAllocationRoutingModule { }
