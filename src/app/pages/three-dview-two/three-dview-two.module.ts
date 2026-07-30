import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ThreeDviewTwoRoutingModule } from './three-dview-two-routing.module';
import { ThreeDviewTwoComponent } from './three-dview-two.component';


@NgModule({
  declarations: [ThreeDviewTwoComponent],
  imports: [
    CommonModule,
    ThreeDviewTwoRoutingModule
  ]
})
export class ThreeDviewTwoModule { }
