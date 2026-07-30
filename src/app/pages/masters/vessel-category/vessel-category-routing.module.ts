import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { VesselCategoryComponent } from './vessel-category.component';

const routes: Routes = [{
  path: "",
  component: VesselCategoryComponent
}];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class VesselCategoryRoutingModule { }
