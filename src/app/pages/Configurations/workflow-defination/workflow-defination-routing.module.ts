import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkflowDefinationComponent } from './workflow-defination.component';

const routes: Routes = [{
  path: "",
  component: WorkflowDefinationComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkflowDefinationRoutingModule { }
