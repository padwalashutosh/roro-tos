import { TestBed } from '@angular/core/testing';

import { WashingOperationsReportService } from './washing-operations-report.service';

describe('WashingOperationsReportService', () => {
  let service: WashingOperationsReportService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WashingOperationsReportService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
