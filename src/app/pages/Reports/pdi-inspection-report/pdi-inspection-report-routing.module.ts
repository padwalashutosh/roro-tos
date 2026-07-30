import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { PdiInspectionReportComponent } from './pdi-inspection-report.component';

const routes: Routes = [{
  path:"",
  component: PdiInspectionReportComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class PdiInspectionReportRoutingModule { }
