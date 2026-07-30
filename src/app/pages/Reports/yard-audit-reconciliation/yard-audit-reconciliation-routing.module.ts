import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { YardAuditReconciliationComponent } from './yard-audit-reconciliation.component';

const routes: Routes = [{
  path:"",
  component:YardAuditReconciliationComponent
}];


@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class YardAuditReconciliationRoutingModule { }
