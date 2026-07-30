import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WashingOperationsComponent } from './washing-operations.component';

const routes: Routes =[{
  path:"",
  component: WashingOperationsComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WashingOperationsRoutingModule { }
