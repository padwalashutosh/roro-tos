import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkflowActionComponent } from './workflow-action.component';

const routes: Routes = [{
  path: "",
  component: WorkflowActionComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkflowActionRoutingModule { }
