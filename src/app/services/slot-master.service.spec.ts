import { TestBed } from '@angular/core/testing';

import { SlotMasterService } from './slot-master.service';

describe('SlotMasterService', () => {
  let service: SlotMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(SlotMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
