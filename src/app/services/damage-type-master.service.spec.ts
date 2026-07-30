import { TestBed } from '@angular/core/testing';

import { DamageTypeMasterService } from './damage-type-master.service';

describe('DamageTypeMasterService', () => {
  let service: DamageTypeMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(DamageTypeMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
