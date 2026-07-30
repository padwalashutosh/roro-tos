import { ComponentFixture, TestBed } from '@angular/core/testing';

import { TransporterBookingComponent } from './transporter-booking.component';

describe('TransporterBookingComponent', () => {
  let component: TransporterBookingComponent;
  let fixture: ComponentFixture<TransporterBookingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [TransporterBookingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(TransporterBookingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
