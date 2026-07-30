import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { DeckMasterComponent } from './deck-master.component';

const routes: Routes = [{
  path: "",
  component: DeckMasterComponent
}];
@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DeckMasterRoutingModule { }
