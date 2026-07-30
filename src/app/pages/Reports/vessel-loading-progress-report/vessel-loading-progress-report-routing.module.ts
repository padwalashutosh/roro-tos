import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VesselLoadingProgressReportComponent } from './vessel-loading-progress-report.component';

const routes: Routes = [{
  path:"",
  component:VesselLoadingProgressReportComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselLoadingProgressReportRoutingModule { }
