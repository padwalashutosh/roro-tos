import { TestBed } from '@angular/core/testing';

import { ExternalParkingService } from './external-parking.service';

describe('ExternalParkingService', () => {
  let service: ExternalParkingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(ExternalParkingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
