import { TestBed } from '@angular/core/testing';

import { PdiInspectionReportService } from './pdi-inspection-report.service';

describe('PdiInspectionReportService', () => {
  let service: PdiInspectionReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdiInspectionReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
