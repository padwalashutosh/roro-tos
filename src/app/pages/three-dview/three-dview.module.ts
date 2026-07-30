import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ThreeDViewRoutingModule } from './three-dview-routing.module';
import { ThreeDViewComponent } from './three-dview.component';
import { ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatIconModule } from '@angular/material/icon';
import { MatRadioModule } from '@angular/material/radio';
import { MatSelectModule } from '@angular/material/select';


@NgModule({
  declarations: [ThreeDViewComponent],
  imports: [
    CommonModule,
    ThreeDViewRoutingModule,
     ReactiveFormsModule,

    // 🔥 Angular Material
    MatRadioModule,
    MatSelectModule,
    MatFormFieldModule,
    MatButtonModule,
    MatIconModule,
  ]
})
export class ThreeDViewModule { }
