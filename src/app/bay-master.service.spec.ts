import { TestBed } from '@angular/core/testing';

import { BayMasterService } from './pages/masters/bay-master/bay-master.service';

describe('BayMasterService', () => {
  let service: BayMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BayMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
