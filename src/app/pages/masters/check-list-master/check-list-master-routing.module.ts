import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { CheckListMasterComponent } from './check-list-master.component';

const routes: Routes = [{
  path: "",
  component: CheckListMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CheckListMasterRoutingModule { }
