import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DamageTypeMasterComponent } from './damage-type-master.component';

const routes: Routes = [{
  path: "",
  component: DamageTypeMasterComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DamageTypeMasterRoutingModule { }
