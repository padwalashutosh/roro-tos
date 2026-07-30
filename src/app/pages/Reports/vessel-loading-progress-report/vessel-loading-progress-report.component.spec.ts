import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VesselLoadingProgressReportComponent } from './vessel-loading-progress-report.component';

describe('VesselLoadingProgressReportComponent', () => {
  let component: VesselLoadingProgressReportComponent;
  let fixture: ComponentFixture<VesselLoadingProgressReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VesselLoadingProgressReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VesselLoadingProgressReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
