import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ExternalParkingComponent } from './external-parking.component';

describe('ExternalParkingComponent', () => {
  let component: ExternalParkingComponent;
  let fixture: ComponentFixture<ExternalParkingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ExternalParkingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ExternalParkingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
