import { TestBed } from '@angular/core/testing';

import { VesselPlanningService } from './vessel-planning.service';

describe('VesselPlanningService', () => {
  let service: VesselPlanningService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(VesselPlanningService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
