import { TestBed } from '@angular/core/testing';

import { YardAuditService } from './services/yard-audit.service';

describe('YardAuditService', () => {
  let service: YardAuditService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(YardAuditService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
