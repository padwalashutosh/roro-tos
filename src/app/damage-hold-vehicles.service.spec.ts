import { TestBed } from '@angular/core/testing';

import { DamageHOLDVehiclesService } from './services/damage-hold-vehicles.service';

describe('DamageHOLDVehiclesService', () => {
  let service: DamageHOLDVehiclesService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DamageHOLDVehiclesService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
