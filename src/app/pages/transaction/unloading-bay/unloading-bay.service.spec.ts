import { TestBed } from '@angular/core/testing';

import { UnloadingBayService } from './unloading-bay.service';

describe('UnloadingBayService', () => {
  let service: UnloadingBayService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(UnloadingBayService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
