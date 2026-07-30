import { TestBed } from '@angular/core/testing';

import { WashingOperationsService } from './washing-operations.service';

describe('WashingOperationsService', () => {
  let service: WashingOperationsService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(WashingOperationsService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
