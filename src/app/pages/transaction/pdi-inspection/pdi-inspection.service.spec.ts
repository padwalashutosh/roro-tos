import { TestBed } from '@angular/core/testing';

import { PdiInspectionService } from './pdi-inspection.service';

describe('PdiInspectionService', () => {
  let service: PdiInspectionService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(PdiInspectionService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
