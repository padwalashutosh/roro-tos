import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { JettyMovementControlComponent } from './jetty-movement-control.component';

const routes: Routes = [{
  path:"",
  component: JettyMovementControlComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class JettyMovementControlRoutingModule { }
