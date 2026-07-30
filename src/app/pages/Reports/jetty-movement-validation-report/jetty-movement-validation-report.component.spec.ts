import { ComponentFixture, TestBed } from '@angular/core/testing';

import { JettyMovementValidationReportComponent } from './jetty-movement-validation-report.component';

describe('JettyMovementValidationReportComponent', () => {
  let component: JettyMovementValidationReportComponent;
  let fixture: ComponentFixture<JettyMovementValidationReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [JettyMovementValidationReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(JettyMovementValidationReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
