import { TestBed } from '@angular/core/testing';

import { RFIDTaggingService } from './pages/transaction/rfid-tagging/rfid-tagging.service';

describe('RFIDTaggingService', () => {
  let service: RFIDTaggingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(RFIDTaggingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
