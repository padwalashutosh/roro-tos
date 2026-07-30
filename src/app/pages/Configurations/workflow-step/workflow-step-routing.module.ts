import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkflowStepComponent } from './workflow-step.component';

const routes: Routes = [{
  path: "",
  component: WorkflowStepComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkflowStepRoutingModule { }
