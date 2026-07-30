import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { TransporterBookingComponent } from './transporter-booking.component';

const routes: Routes = [{
  path: "",
  component: TransporterBookingComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class TransporterBookingRoutingModule { }
