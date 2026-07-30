import { ComponentFixture, TestBed } from '@angular/core/testing';

import { VehicleReceivingComponent } from './vehicle-receiving.component';

describe('VehicleReceivingComponent', () => {
  let component: VehicleReceivingComponent;
  let fixture: ComponentFixture<VehicleReceivingComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [VehicleReceivingComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(VehicleReceivingComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});
