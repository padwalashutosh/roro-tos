import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { WorkflowNotificationComponent } from './workflow-notification.component';

const routes: Routes = [{
  path: "",
  component: WorkflowNotificationComponent
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class WorkflowNotificationRoutingModule { }
