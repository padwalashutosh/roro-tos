import { TestBed } from '@angular/core/testing';

import { YardMasterService } from './yard-master.service';

describe('YardMasterService', () => {
  let service: YardMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(YardMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
