import { CUSTOM_ELEMENTS_SCHEMA, ErrorHandler, forwardRef, NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { AppRoutingModule } from './app-routing.module';
import { AppComponent } from './app.component';
import { BrowserAnimationsModule } from '@angular/platform-browser/animations';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CommonModule, DatePipe } from '@angular/common';
import { LoginComponent } from './login/login.component';
import { Interceptor } from './interceptor';
import { HTTP_INTERCEPTORS, HttpClientModule } from '@angular/common/http';
import { AuthGuard } from './auth/auth.guard';
import { AuthService } from './auth/auth.service';
import { EnvServiceProvider } from './env.service.provider';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { TokenStorage } from './token.storage';
import { FooterComponent } from './common-components/footer/footer.component';
import { FullNavBarComponent } from './common-components/full-nav-bar.component';
import { NavbarComponent } from './common-components/navbar/navbar.component';
import { SidebarComponent } from './common-components/sidebar/sidebar.component';
import { MAT_FORM_FIELD_DEFAULT_OPTIONS, MatFormFieldModule } from '@angular/material/form-field';
import { MAT_DATEPICKER_SCROLL_STRATEGY, MatDatepickerInput, MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MAT_DATE_FORMATS, MAT_DATE_LOCALE, MatNativeDateModule } from '@angular/material/core';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatToolbarModule } from '@angular/material/toolbar';
import { NgxSpinnerModule } from 'ngx-spinner';
import { MatStepperModule } from '@angular/material/stepper';
import { MatRadioModule } from '@angular/material/radio';
import { HomeComponent } from './common-components/home/home.component';
import { CUSTOM_DATE_FORMATS } from './common-components/Custom Date/CUSTOM_DATE_FORMATS';
import { LocalStorageService } from './local-storage-service';

import { MatTabsModule } from '@angular/material/tabs';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { BreadcrumbComponent } from './common-components/breadcrumb/breadcrumb.component';
import { WebSocketService } from './websocket.service';
import { MatDialogModule } from '@angular/material/dialog';
import { AppConfig } from './config/app.config';
import { MatPaginatorModule } from '@angular/material/paginator';
import { AngularFireModule } from '@angular/fire/compat';
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { AngularFirestoreModule } from '@angular/fire/compat/firestore';
import { HashLocationStrategy, LocationStrategy } from '@angular/common';
declare const window: any;

@NgModule({
  declarations: [
    AppComponent,
    LoginComponent,
    SidebarComponent,
    FooterComponent,
    NavbarComponent,
    FullNavBarComponent,
    HomeComponent,
    BreadcrumbComponent,
  ],
  imports: [
    CommonModule,
    BrowserAnimationsModule,
    MatIconModule,
    FormsModule,
    HttpClientModule,
    MatFormFieldModule,
    MatDatepickerModule,
    MatAutocompleteModule,
    MatButtonModule,
    FormsModule,
    ReactiveFormsModule,
    MatInputModule,
    MatNativeDateModule,
    MatSelectModule,
    MatTableModule,
    MatToolbarModule,
    MatCardModule,
    ReactiveFormsModule,
    MatSnackBarModule,
    BrowserModule,
    AppRoutingModule,
    NgxSpinnerModule,
    MatStepperModule,
    MatRadioModule,
    MatCheckboxModule,
    MatPaginatorModule,
    MatTabsModule,
    MatDialogModule,
    ReactiveFormsModule,
    AngularFireModule.initializeApp({
      apiKey: "AIzaSyA1c8XBRvYYomfxaukLCNrfG9ls7Ld6Fco",
      authDomain: "ro-ro-ui.firebaseapp.com",
      projectId: "ro-ro-ui",
      storageBucket: "ro-ro-ui.firebasestorage.app",
      messagingSenderId: "904770910253",
      appId: "1:904770910253:web:e21c07ff622950f28560a4",
      measurementId: "G-VWEE66NWL5"
    }),
    AngularFireAuthModule,
    AngularFirestoreModule,
  ],

  schemas: [CUSTOM_ELEMENTS_SCHEMA],
  providers: [AuthService,
    AuthGuard,
    EnvServiceProvider,
    TokenStorage,
    LocalStorageService,
    DatePipe,
    WebSocketService,
    {
      provide: MAT_FORM_FIELD_DEFAULT_OPTIONS,
      useValue: AppConfig.matFormFieldDefaults
    },
    { provide: HTTP_INTERCEPTORS, useClass: Interceptor, multi: true },
    { provide: MAT_DATE_FORMATS, useValue: CUSTOM_DATE_FORMATS },
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' }, // Locale for the date format

     { provide: LocationStrategy, useClass: HashLocationStrategy },
  ],
  bootstrap: [AppComponent]
})
export class AppModule { }
