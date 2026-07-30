import { TestBed } from '@angular/core/testing';

import { YardAuditReconciliationService } from './services/yard-audit-reconciliation.service';

describe('YardAuditReconciliationService', () => {
  let service: YardAuditReconciliationService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(YardAuditReconciliationService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
