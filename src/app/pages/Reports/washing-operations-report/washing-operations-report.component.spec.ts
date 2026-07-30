import { ComponentFixture, TestBed } from '@angular/core/testing';

import { WashingOperationsReportComponent } from './washing-operations-report.component';

describe('WashingOperationsReportComponent', () => {
  let component: WashingOperationsReportComponent;
  let fixture: ComponentFixture<WashingOperationsReportComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [WashingOperationsReportComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(WashingOperationsReportComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
