import { TestBed } from '@angular/core/testing';

import { JettyMovementControlService } from './jetty-movement-control.service';

describe('JettyMovementControlService', () => {
  let service: JettyMovementControlService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(JettyMovementControlService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
