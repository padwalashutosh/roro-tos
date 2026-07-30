import { ComponentFixture, TestBed } from '@angular/core/testing';

import { RfidMasterComponent } from './rfid-master.component';

describe('RfidMasterComponent', () => {
  let component: RfidMasterComponent;
  let fixture: ComponentFixture<RfidMasterComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [RfidMasterComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(RfidMasterComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
