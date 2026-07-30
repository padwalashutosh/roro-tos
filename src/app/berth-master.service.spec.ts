import { TestBed } from '@angular/core/testing';

import { BerthMasterService } from './masters/berth-master/berth-master.service';

describe('BerthMasterService', () => {
  let service: BerthMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BerthMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
