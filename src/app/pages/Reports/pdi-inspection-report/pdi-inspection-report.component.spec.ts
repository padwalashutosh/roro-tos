import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PdiInspectionReportComponent } from './pdi-inspection-report.component';

describe('PdiInspectionReportComponent', () => {
  let component: PdiInspectionReportComponent;
  let fixture: ComponentFixture<PdiInspectionReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PdiInspectionReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PdiInspectionReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
