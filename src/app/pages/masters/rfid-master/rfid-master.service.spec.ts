import { TestBed } from '@angular/core/testing';

import { RfidMasterService } from './rfid-master.service';

describe('RfidMasterService', () => {
  let service: RfidMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RfidMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
