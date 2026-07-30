import { ApplicationConfig } from '@angular/core';
import { provideAnimations } from '@angular/platform-browser/animations';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS } from '@angular/material/form-field';
import { AppConfig } from 'src/app/config/app.config';

export const appConfig: ApplicationConfig = {
  providers: [
    provideAnimations(),
    { 
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS, 
      useValue: AppConfig.matFormFieldDefaults 
    },
    { 
      provide: 'APP_CONFIG', 
      useValue: AppConfig 
    }
  ]
};