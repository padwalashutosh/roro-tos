import { TestBed } from '@angular/core/testing';

import { TransporterMasterService } from './transporter-master.service';

describe('TransporterMasterService', () => {
  let service: TransporterMasterService;

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TransporterMasterService);
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });
});
