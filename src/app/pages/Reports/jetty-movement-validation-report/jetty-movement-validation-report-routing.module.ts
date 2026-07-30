import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JettyMovementValidationReportComponent } from './jetty-movement-validation-report.component';

const routes: Routes = [{
  path: "",
  component: JettyMovementValidationReportComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JettyMovementValidationReportRoutingModule { }
