import { TestBed } from '@angular/core/testing';

import { VehicleReceivingService } from './vehicle-receiving.service';

describe('VehicleReceivingService', () => {
  let service: VehicleReceivingService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VehicleReceivingService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
