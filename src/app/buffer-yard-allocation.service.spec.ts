import { TestBed } from '@angular/core/testing';

import { BufferYardAllocationService } from './services/buffer-yard-allocation.service';

describe('BufferYardAllocationService', () => {
  let service: BufferYardAllocationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(BufferYardAllocationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
