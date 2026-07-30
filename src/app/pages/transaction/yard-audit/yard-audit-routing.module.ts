import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { YardAuditComponent } from './yard-audit.component';

const routes: Routes = [{
  path:"",
  component: YardAuditComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class YardAuditRoutingModule { }
